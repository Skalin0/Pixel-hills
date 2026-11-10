import type { StudyGroup } from '../../shared/domain.ts'
import type { Sqlite } from './db.ts'
import { listTimeOnTask } from './events.ts'
import { asRecord } from './rows.ts'
import { listResearchParticipants } from './study.ts'

// Spreadsheet programs treat a cell that starts with one of these as a formula.
const FORMULA_START = /^[=+\-@]/

export function csvCell(value: string): string {
  const safe = FORMULA_START.test(value) ? `'${value}` : value
  if (/[",\n\r]/.test(safe)) return `"${safe.replace(/"/g, '""')}"`
  return safe
}

export function toCsv(rows: string[][]): string {
  return `${rows.map((row) => row.map(csvCell).join(',')).join('\n')}\n`
}

function blank(value: number | null): string {
  return value === null ? '' : String(value)
}

interface FormalScore {
  score: number
  max: number
  durationMs: number | null
}

function formalScores(db: Sqlite, participantId: string): { pre: FormalScore | null; post: FormalScore | null } {
  const rows = db
    .prepare(
      `SELECT kind, score, score_max, duration_ms
       FROM test_attempts
       WHERE participant_id = ? AND kind IN ('pre', 'post') AND submitted_at IS NOT NULL`,
    )
    .all(participantId)
  const found: { pre: FormalScore | null; post: FormalScore | null } = { pre: null, post: null }
  for (const value of rows) {
    const row = asRecord(value)
    const kind = row.kind
    if ((kind !== 'pre' && kind !== 'post') || typeof row.score !== 'number' || typeof row.score_max !== 'number') continue
    const duration = row.duration_ms
    found[kind] = {
      score: row.score,
      max: row.score_max,
      durationMs: typeof duration === 'number' ? duration : null,
    }
  }
  return found
}

export function participantsCsv(db: Sqlite): string {
  const rows = [['participant_id', 'group']]
  for (const participant of listResearchParticipants(db)) {
    rows.push([participant.participantId, participant.group])
  }
  return toCsv(rows)
}

export function testsCsv(db: Sqlite): string {
  const rows = [[
    'participant_id',
    'group',
    'pre_score',
    'pre_max',
    'pre_duration_ms',
    'post_score',
    'post_max',
    'post_duration_ms',
    'gain',
  ]]
  for (const participant of listResearchParticipants(db)) {
    const scores = formalScores(db, participant.participantId)
    const gain = scores.pre && scores.post ? scores.post.score - scores.pre.score : null
    rows.push([
      participant.participantId,
      participant.group,
      blank(scores.pre?.score ?? null),
      blank(scores.pre?.max ?? null),
      blank(scores.pre?.durationMs ?? null),
      blank(scores.post?.score ?? null),
      blank(scores.post?.max ?? null),
      blank(scores.post?.durationMs ?? null),
      blank(gain),
    ])
  }
  return toCsv(rows)
}

export function responsesCsv(db: Sqlite): string {
  const rows = [['participant_id', 'group', 'test', 'question_id', 'selected_index', 'correct']]
  const stored = db
    .prepare(
      `SELECT p.id AS participant_id, p.study_group AS study_group, a.kind AS kind,
              ans.question_id AS question_id, ans.selected_index AS selected_index, ans.correct AS correct
       FROM test_answers ans
       JOIN test_attempts a ON a.id = ans.attempt_id
       JOIN participants p ON p.id = a.participant_id
       WHERE a.kind IN ('pre', 'post') AND a.submitted_at IS NOT NULL
       ORDER BY p.id, a.kind, ans.question_id`,
    )
    .all()
  for (const value of stored) {
    const row = asRecord(value)
    if (typeof row.participant_id !== 'string' || (row.study_group !== 'lab' && row.study_group !== 'control')) continue
    if ((row.kind !== 'pre' && row.kind !== 'post') || typeof row.question_id !== 'string') continue
    if (typeof row.selected_index !== 'number') continue
    rows.push([
      row.participant_id,
      row.study_group,
      row.kind,
      row.question_id,
      String(row.selected_index),
      typeof row.correct === 'number' ? String(row.correct) : '',
    ])
  }
  return toCsv(rows)
}

const ACTION_COLUMNS = ['element_selected', 'reaction_run', 'projectile_run', 'organ_clicked', 'system_selected'] as const

export function eventsCsv(db: Sqlite): string {
  const rows = [[
    'participant_id',
    'group',
    'reaction_lab_ms',
    'biology_ms',
    'physics_ms',
    'study_materials_ms',
    'total_active_ms',
    'elements_selected',
    'reactions_run',
    'projectiles_run',
    'organs_clicked',
    'systems_selected',
  ]]
  const counts = new Map<string, Record<string, number>>()
  const stored = db
    .prepare(
      `SELECT participant_id, type, COUNT(*) AS count
       FROM events
       WHERE type IN ('element_selected', 'reaction_run', 'projectile_run', 'organ_clicked', 'system_selected')
       GROUP BY participant_id, type`,
    )
    .all()
  for (const value of stored) {
    const row = asRecord(value)
    if (typeof row.participant_id !== 'string' || typeof row.type !== 'string' || typeof row.count !== 'number') continue
    const current = counts.get(row.participant_id) ?? {}
    current[row.type] = row.count
    counts.set(row.participant_id, current)
  }
  for (const participant of listTimeOnTask(db)) {
    const tally = counts.get(participant.participantId) ?? {}
    rows.push([
      participant.participantId,
      participant.group,
      String(participant.modules['reaction-lab']),
      String(participant.modules.biology),
      String(participant.modules.physics),
      String(participant.modules['study-materials']),
      String(participant.totalMs),
      ...ACTION_COLUMNS.map((type) => String(tally[type] ?? 0)),
    ])
  }
  return toCsv(rows)
}

// Column order is fixed so a later export can be compared with an earlier one.
const SURVEY_COLUMNS = [
  'sus-01', 'sus-02', 'sus-03', 'sus-04', 'sus-05', 'sus-06', 'sus-07', 'sus-08', 'sus-09', 'sus-10',
  'lab-engagement', 'lab-confidence', 'lab-learning', 'lab-helpful', 'lab-confusing', 'lab-other',
  'control-clear', 'control-engaged', 'control-confidence', 'control-learning', 'control-comment',
]

export function surveysCsv(db: Sqlite): string {
  const rows = [['participant_id', 'group', 'form', 'sus_score', 'submitted_at', ...SURVEY_COLUMNS]]
  const saved = new Map<string, { form: string; score: number | null; submittedAt: number; answers: Record<string, string> }>()
  const stored = db.prepare('SELECT participant_id, form, sus_score, submitted_at, answers_json FROM survey_responses').all()
  for (const value of stored) {
    const row = asRecord(value)
    if (typeof row.participant_id !== 'string' || typeof row.form !== 'string' || typeof row.submitted_at !== 'number') continue
    if (typeof row.answers_json !== 'string') continue
    const parsed = JSON.parse(row.answers_json) as unknown
    const answers: Record<string, string> = {}
    if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
      for (const [key, item] of Object.entries(parsed)) {
        if (typeof item === 'number' || typeof item === 'string') answers[key] = String(item)
      }
    }
    saved.set(row.participant_id, {
      form: row.form,
      score: typeof row.sus_score === 'number' ? row.sus_score : null,
      submittedAt: row.submitted_at,
      answers,
    })
  }
  for (const participant of listResearchParticipants(db)) {
    const survey = saved.get(participant.participantId)
    rows.push([
      participant.participantId,
      participant.group,
      survey?.form ?? '',
      blank(survey?.score ?? null),
      survey ? String(survey.submittedAt) : '',
      ...SURVEY_COLUMNS.map((column) => survey?.answers[column] ?? ''),
    ])
  }
  return toCsv(rows)
}

export interface ScoreStats {
  n: number
  mean: number | null
  sd: number | null
}

export interface GroupSummary {
  group: StudyGroup
  size: number
  pre: ScoreStats
  post: ScoreStats
  gain: ScoreStats
}

function stats(values: number[]): ScoreStats {
  if (values.length === 0) return { n: 0, mean: null, sd: null }
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length
  if (values.length < 2) return { n: values.length, mean, sd: null }
  const square = values.reduce((sum, value) => sum + (value - mean) ** 2, 0)
  // Divide by n − 1. That is the sample standard deviation used with a t-test.
  return { n: values.length, mean, sd: Math.sqrt(square / (values.length - 1)) }
}

export function studySummary(db: Sqlite): GroupSummary[] {
  const grouped: Record<StudyGroup, { pre: number[]; post: number[]; gain: number[]; size: number }> = {
    lab: { pre: [], post: [], gain: [], size: 0 },
    control: { pre: [], post: [], gain: [], size: 0 },
  }
  for (const participant of listResearchParticipants(db)) {
    const arm = grouped[participant.group]
    arm.size += 1
    const scores = formalScores(db, participant.participantId)
    if (scores.pre) arm.pre.push(scores.pre.score)
    if (scores.post) arm.post.push(scores.post.score)
    if (scores.pre && scores.post) arm.gain.push(scores.post.score - scores.pre.score)
  }
  return (['lab', 'control'] as const).map((group) => ({
    group,
    size: grouped[group].size,
    pre: stats(grouped[group].pre),
    post: stats(grouped[group].post),
    gain: stats(grouped[group].gain),
  }))
}

export function researchCsv(db: Sqlite, file: 'participants' | 'tests' | 'responses' | 'events' | 'surveys'): string {
  if (file === 'participants') return participantsCsv(db)
  if (file === 'tests') return testsCsv(db)
  if (file === 'responses') return responsesCsv(db)
  if (file === 'events') return eventsCsv(db)
  return surveysCsv(db)
}

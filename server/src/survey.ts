import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import type { StudyGroup, StudyStatus } from '../../shared/domain.ts'
import { findFormalAttempt } from './attempts.ts'
import { ContentError } from './content.ts'
import type { Sqlite } from './db.ts'
import { asRecord } from './rows.ts'
import { listResearchParticipants, type ParticipantRow } from './study.ts'
import { susScore } from './surveyScore.ts'

const itemSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/).max(40),
  prompt: z.string().trim().min(1).max(400),
})

const surveyFileSchema = z
  .object({
    likert: z
      .array(
        z.object({
          value: z.number().int().min(1).max(5),
          label: z.string().trim().min(1).max(40),
        }),
      )
      .length(5),
    lab: z.object({
      title: z.string().trim().min(1).max(160),
      intro: z.string().trim().min(1).max(2000),
      sus: z.array(itemSchema).length(10),
      extra: z.array(itemSchema).length(3),
      comments: z.array(itemSchema).length(3),
    }),
    control: z.object({
      title: z.string().trim().min(1).max(160),
      intro: z.string().trim().min(1).max(2000),
      items: z.array(itemSchema).length(4),
      comments: z.array(itemSchema).length(1),
    }),
  })
  .superRefine((file, ctx) => {
    const expectIds = (actual: string[], expected: string[], label: string) => {
      if (actual.join() !== expected.join()) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: `${label} ids must stay ${expected.join(', ')}.` })
      }
    }
    expectIds(
      file.lab.sus.map((item) => item.id),
      Array.from({ length: 10 }, (_, index) => `sus-${String(index + 1).padStart(2, '0')}`),
      'SUS',
    )
    expectIds(
      file.lab.extra.map((item) => item.id),
      ['lab-engagement', 'lab-confidence', 'lab-learning'],
      'Extra lab',
    )
    expectIds(
      file.lab.comments.map((item) => item.id),
      ['lab-helpful', 'lab-confusing', 'lab-other'],
      'Lab comment',
    )
    expectIds(
      file.control.items.map((item) => item.id),
      ['control-clear', 'control-engaged', 'control-confidence', 'control-learning'],
      'Control',
    )
    expectIds(file.control.comments.map((item) => item.id), ['control-comment'], 'Control comment')
    if (file.likert.map((item) => item.value).join() !== '1,2,3,4,5') {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Likert values must be 1 through 5 in order.' })
    }
  })

export type SurveyFile = z.infer<typeof surveyFileSchema>

export interface SurveyItem {
  id: string
  prompt: string
  kind: 'likert' | 'text'
  section: 'sus' | 'experience' | 'comment' | 'materials'
}

export interface SurveyView {
  state: 'locked' | 'ready' | 'submitted'
  form: StudyGroup
  title?: string
  intro?: string
  likert?: SurveyFile['likert']
  items?: SurveyItem[]
  submittedAt?: number
}

export class SurveyRuleError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'SurveyRuleError'
    this.status = status
    this.code = code
  }
}

function readJson(path: string): unknown {
  try {
    return JSON.parse(readFileSync(path, 'utf8')) as unknown
  } catch {
    throw new ContentError('The survey file could not be read.')
  }
}

export function readSurveyFile(contentDir: string): SurveyFile {
  const parsed = surveyFileSchema.safeParse(readJson(join(contentDir, 'survey.json')))
  if (!parsed.success) throw new ContentError('content/survey.json does not match the survey shape.')
  return parsed.data
}

interface SavedSurvey {
  form: StudyGroup
  submittedAt: number
  susScore: number | null
}

function savedSurvey(db: Sqlite, participantId: string): SavedSurvey | null {
  const row = db
    .prepare('SELECT form, submitted_at, sus_score FROM survey_responses WHERE participant_id = ?')
    .get(participantId)
  if (row === undefined) return null
  const record = asRecord(row)
  const form = record.form
  if (form !== 'lab' && form !== 'control') throw new Error('Stored survey form is not valid.')
  const submittedAt = record.submitted_at
  if (typeof submittedAt !== 'number') throw new Error('Stored survey time is not valid.')
  const score = record.sus_score
  return {
    form,
    submittedAt,
    susScore: typeof score === 'number' ? score : null,
  }
}

function itemsFor(file: SurveyFile, group: StudyGroup): SurveyItem[] {
  if (group === 'lab') {
    return [
      ...file.lab.sus.map((item) => ({ ...item, kind: 'likert' as const, section: 'sus' as const })),
      ...file.lab.extra.map((item) => ({ ...item, kind: 'likert' as const, section: 'experience' as const })),
      ...file.lab.comments.map((item) => ({ ...item, kind: 'text' as const, section: 'comment' as const })),
    ]
  }
  return [
    ...file.control.items.map((item) => ({ ...item, kind: 'likert' as const, section: 'materials' as const })),
    ...file.control.comments.map((item) => ({ ...item, kind: 'text' as const, section: 'comment' as const })),
  ]
}

export function surveyView(db: Sqlite, participant: ParticipantRow, contentDir: string): SurveyView {
  const saved = savedSurvey(db, participant.id)
  if (saved) return { state: 'submitted', form: saved.form, submittedAt: saved.submittedAt }
  const post = findFormalAttempt(db, participant.id, 'post')
  if (!post?.submittedAt) return { state: 'locked', form: participant.group }
  const file = readSurveyFile(contentDir)
  const section = participant.group === 'lab' ? file.lab : file.control
  return {
    state: 'ready',
    form: participant.group,
    title: section.title,
    intro: section.intro,
    likert: file.likert,
    items: itemsFor(file, participant.group),
  }
}

function isUniqueConstraint(err: unknown): boolean {
  return typeof err === 'object' && err !== null && 'code' in err && err.code === 'SQLITE_CONSTRAINT_UNIQUE'
}

export function submitSurvey(db: Sqlite, participant: ParticipantRow, contentDir: string, body: unknown): void {
  if (savedSurvey(db, participant.id)) {
    throw new SurveyRuleError(409, 'already_submitted', 'This survey has already been submitted.')
  }
  const post = findFormalAttempt(db, participant.id, 'post')
  if (!post?.submittedAt) {
    throw new SurveyRuleError(403, 'survey_locked', 'Submit the post-test before the survey.')
  }
  const file = readSurveyFile(contentDir)
  const parsed = z.object({ answers: z.record(z.union([z.number(), z.string()])) }).safeParse(body)
  if (!parsed.success) throw new SurveyRuleError(400, 'bad_survey', 'Choose an answer for every required question.')

  const items = itemsFor(file, participant.group)
  const answers = parsed.data.answers
  const clean: Record<string, number | string> = {}
  const known = new Set(items.map((item) => item.id))
  for (const key of Object.keys(answers)) {
    if (!known.has(key)) throw new SurveyRuleError(400, 'bad_survey', 'The survey contained an unknown question.')
  }
  const susValues: number[] = []
  for (const item of items) {
    const value = answers[item.id]
    if (item.kind === 'likert') {
      if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > 5) {
        throw new SurveyRuleError(400, 'bad_survey', 'Choose an answer from 1 to 5 for every statement.')
      }
      clean[item.id] = value
      if (item.section === 'sus') susValues.push(value)
      continue
    }
    if (value === undefined || value === '') continue
    if (typeof value !== 'string') throw new SurveyRuleError(400, 'bad_survey', 'Comments must be text.')
    const text = value.trim()
    if (text.length > 1000) throw new SurveyRuleError(400, 'bad_survey', 'A comment is too long.')
    if (text) clean[item.id] = text
  }

  const score = participant.group === 'lab' ? susScore(susValues) : null
  const ordered = Object.fromEntries(Object.entries(clean).sort(([left], [right]) => left.localeCompare(right)))
  const run = db.transaction(() => {
    db.prepare(
      `INSERT INTO survey_responses (id, participant_id, form, answers_json, sus_score, submitted_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(randomUUID(), participant.id, participant.group, JSON.stringify(ordered), score, Date.now())
    db.prepare(`UPDATE participants SET status = 'completed' WHERE id = ?`).run(participant.id)
  })
  try {
    run.immediate()
  } catch (err) {
    if (isUniqueConstraint(err)) {
      throw new SurveyRuleError(409, 'already_submitted', 'This survey has already been submitted.')
    }
    throw err
  }
}

export interface SurveySummary {
  participantId: string
  group: StudyGroup
  status: StudyStatus
  form: StudyGroup | null
  susScore: number | null
  submittedAt: number | null
}

export function listSurveySummaries(db: Sqlite): SurveySummary[] {
  return listResearchParticipants(db).map((participant) => {
    const saved = savedSurvey(db, participant.participantId)
    return {
      participantId: participant.participantId,
      group: participant.group,
      status: participant.status,
      form: saved?.form ?? null,
      susScore: saved?.susScore ?? null,
      submittedAt: saved?.submittedAt ?? null,
    }
  })
}

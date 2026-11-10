import { randomInt, randomUUID } from 'node:crypto'
import type { AssignmentMethod, StudyGroup, StudyStatus, User } from '../../shared/domain.ts'
import type { Sqlite } from './db.ts'
import { asRecord } from './rows.ts'

export interface ParticipantRow {
  id: string
  group: StudyGroup
  assignmentMethod: AssignmentMethod
  assignedAt: number
  status: StudyStatus
}

export interface ConsentRow {
  version: string
  acceptedAt: number
}

export interface AssignmentPolicy {
  mode: 'random' | 'manual'
  manualGroup: StudyGroup | null
  updatedAt: number
}

export interface ResearcherParticipant {
  participantId: string
  group: StudyGroup
  assignmentMethod: AssignmentMethod
  assignedAt: number
  status: StudyStatus
  consent: ConsentRow | null
}

function text(row: Record<string, unknown>, key: string): string {
  const value = row[key]
  if (typeof value !== 'string') throw new Error(`Expected text in column ${key}.`)
  return value
}

function integer(row: Record<string, unknown>, key: string): number {
  const value = row[key]
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`Expected a number in column ${key}.`)
  }
  return value
}

function asGroup(value: unknown): StudyGroup {
  if (value === 'lab' || value === 'control') return value
  throw new Error('Stored study group is not valid.')
}

function asMethod(value: unknown): AssignmentMethod {
  if (value === 'random' || value === 'manual') return value
  throw new Error('Stored assignment method is not valid.')
}

function asStatus(value: unknown): StudyStatus {
  if (value === 'in_progress' || value === 'completed') return value
  throw new Error('Stored study status is not valid.')
}

function rowToParticipant(value: unknown): ParticipantRow {
  const row = asRecord(value)
  return {
    id: text(row, 'id'),
    group: asGroup(row.study_group),
    assignmentMethod: asMethod(row.assignment_method),
    assignedAt: integer(row, 'assigned_at'),
    status: asStatus(row.status),
  }
}

export function getPolicy(db: Sqlite): AssignmentPolicy {
  const row = db.prepare('SELECT mode, manual_group, updated_at FROM assignment_policy WHERE id = 1').get()
  if (row === undefined) throw new Error('Assignment policy is missing.')
  const record = asRecord(row)
  const mode = record.mode
  if (mode !== 'random' && mode !== 'manual') throw new Error('Assignment policy mode is not valid.')
  const manual = record.manual_group
  return {
    mode,
    manualGroup: manual === null ? null : asGroup(manual),
    updatedAt: integer(record, 'updated_at'),
  }
}

export function setPolicy(db: Sqlite, mode: 'random' | 'manual', manualGroup: StudyGroup | null): AssignmentPolicy {
  db.prepare('UPDATE assignment_policy SET mode = ?, manual_group = ?, updated_at = ? WHERE id = 1').run(
    mode,
    mode === 'manual' ? manualGroup : null,
    Date.now(),
  )
  return getPolicy(db)
}

export function findParticipantByUser(db: Sqlite, userId: string): ParticipantRow | null {
  const row = db
    .prepare(
      'SELECT id, study_group, assignment_method, assigned_at, status FROM participants WHERE user_id = ?',
    )
    .get(userId)
  return row === undefined ? null : rowToParticipant(row)
}

export function latestConsent(db: Sqlite, participantId: string): ConsentRow | null {
  const row = db
    .prepare(
      'SELECT version, accepted_at FROM consent_records WHERE participant_id = ? ORDER BY accepted_at DESC LIMIT 1',
    )
    .get(participantId)
  if (row === undefined) return null
  const record = asRecord(row)
  return { version: text(record, 'version'), acceptedAt: integer(record, 'accepted_at') }
}

function countGroup(db: Sqlite, group: StudyGroup): number {
  const row = db.prepare('SELECT COUNT(*) AS count FROM participants WHERE study_group = ?').get(group)
  if (row === undefined) return 0
  const count = asRecord(row).count
  return typeof count === 'number' ? count : 0
}

function nextParticipantId(db: Sqlite): string {
  const row = db
    .prepare(`SELECT id FROM participants ORDER BY CAST(substr(id, 3) AS INTEGER) DESC LIMIT 1`)
    .get()
  const current = row === undefined ? 0 : Number(text(asRecord(row), 'id').slice(2))
  const next = Number.isFinite(current) ? current + 1 : 1
  return `P-${String(next).padStart(4, '0')}`
}

/**
 * Picks the study arm. Manual mode uses the class group. Random mode fills the
 * smaller arm, and a tie is broken by tieBreak (0 lab, 1 control).
 */
export function assignGroup(input: {
  mode: 'random' | 'manual'
  manualGroup: StudyGroup | null
  labCount: number
  controlCount: number
  tieBreak: 0 | 1
}): { group: StudyGroup; method: AssignmentMethod } {
  if (input.mode === 'manual') {
    if (!input.manualGroup) throw new Error('Manual assignment has no group.')
    return { group: input.manualGroup, method: 'manual' }
  }
  if (input.labCount < input.controlCount) return { group: 'lab', method: 'random' }
  if (input.controlCount < input.labCount) return { group: 'control', method: 'random' }
  return { group: input.tieBreak === 0 ? 'lab' : 'control', method: 'random' }
}

function chooseGroup(db: Sqlite, policy: AssignmentPolicy): { group: StudyGroup; method: AssignmentMethod } {
  return assignGroup({
    mode: policy.mode,
    manualGroup: policy.manualGroup,
    labCount: countGroup(db, 'lab'),
    controlCount: countGroup(db, 'control'),
    tieBreak: randomInt(2) === 0 ? 0 : 1,
  })
}

export class ConsentVersionError extends Error {
  constructor() {
    super('The consent form has changed. Read the new version and accept it again.')
    this.name = 'ConsentVersionError'
  }
}

/**
 * Records acceptance of the current form. The first acceptance also creates
 * the anonymous participant and assigns a group. Later acceptances of a new
 * version do not change the group.
 */
export function acceptConsent(db: Sqlite, userId: string, submittedVersion: string, currentVersion: string): ParticipantRow {
  if (submittedVersion !== currentVersion) throw new ConsentVersionError()

  const run = db.transaction(() => {
    let participant = findParticipantByUser(db, userId)
    if (!participant) {
      const choice = chooseGroup(db, getPolicy(db))
      const id = nextParticipantId(db)
      const assignedAt = Date.now()
      db.prepare(
        `INSERT INTO participants (id, user_id, study_group, assignment_method, assigned_at, status)
         VALUES (?, ?, ?, ?, ?, 'in_progress')`,
      ).run(id, userId, choice.group, choice.method, assignedAt)
      participant = findParticipantByUser(db, userId)
      if (!participant) throw new Error('Participant insert did not persist.')
    }
    const latest = latestConsent(db, participant.id)
    if (!latest || latest.version !== currentVersion) {
      db.prepare(
        `INSERT INTO consent_records (id, user_id, participant_id, version, accepted_at)
         VALUES (?, ?, ?, ?, ?)`,
      ).run(randomUUID(), userId, participant.id, currentVersion, Date.now())
    }
    return participant
  })

  return run.immediate()
}

export function reassignParticipant(db: Sqlite, participantId: string, group: StudyGroup): ParticipantRow | null {
  const result = db
    .prepare(
      `UPDATE participants
       SET study_group = ?, assignment_method = 'manual', assigned_at = ?
       WHERE id = ?`,
    )
    .run(group, Date.now(), participantId)
  if (result.changes === 0) return null
  const row = db
    .prepare('SELECT id, study_group, assignment_method, assigned_at, status FROM participants WHERE id = ?')
    .get(participantId)
  return row === undefined ? null : rowToParticipant(row)
}

export function listResearchParticipants(db: Sqlite): ResearcherParticipant[] {
  const rows = db
    .prepare(
      `SELECT
         p.id, p.study_group, p.assignment_method, p.assigned_at, p.status,
         c.version AS consent_version, c.accepted_at
       FROM participants p
       LEFT JOIN consent_records c ON c.id = (
         SELECT id FROM consent_records
         WHERE participant_id = p.id
         ORDER BY accepted_at DESC
         LIMIT 1
       )
       ORDER BY p.assigned_at ASC, p.id ASC`,
    )
    .all()

  return rows.map((value) => {
    const row = asRecord(value)
    const version = row.consent_version
    const accepted = row.accepted_at
    const consent =
      typeof version === 'string' && typeof accepted === 'number'
        ? { version, acceptedAt: accepted }
        : null
    return {
      participantId: text(row, 'id'),
      group: asGroup(row.study_group),
      assignmentMethod: asMethod(row.assignment_method),
      assignedAt: integer(row, 'assigned_at'),
      status: asStatus(row.status),
      consent,
    }
  })
}

export type ModuleDecision = 'anonymous' | 'allowed' | 'consent_required' | 'control_group'

export function moduleDecision(db: Sqlite, user: User | null, currentVersion: string): ModuleDecision {
  if (!user) return 'anonymous'
  if (user.role === 'teacher' || user.role === 'researcher') return 'allowed'
  const participant = findParticipantByUser(db, user.id)
  if (!participant) return 'consent_required'
  const consent = latestConsent(db, participant.id)
  if (!consent || consent.version !== currentVersion) return 'consent_required'
  if (participant.group === 'control') return 'control_group'
  return 'allowed'
}

export function needsConsent(db: Sqlite, user: User, currentVersion: string): boolean {
  if (user.role !== 'student') return false
  return moduleDecision(db, user, currentVersion) === 'consent_required'
}

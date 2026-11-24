import { z } from 'zod'
import {
  ACTIVITY_MODULES,
  BODY_SYSTEMS,
  EVENT_TYPES,
  isActivityModule,
  type ActivityModule,
  type EventType,
  type StudyGroup,
} from '../../shared/domain.ts'
import type { Sqlite } from './db.ts'
import { asRecord } from './rows.ts'
import { listResearchParticipants } from './study.ts'

const moduleSchema = z.enum(ACTIVITY_MODULES)
const systemSchema = z.enum(BODY_SYSTEMS)

// Each event type has its own small payload. Unknown fields are dropped,
// so a name or email cannot be stored by adding an extra field.
const payloadByType: Record<EventType, z.ZodTypeAny> = {
  module_opened: z.object({ module: moduleSchema }),
  module_closed: z.object({ module: moduleSchema }),
  module_time: z.object({
    module: moduleSchema,
    // One slice is at most two minutes. Longer visits are sent as several slices.
    activeMs: z.number().int().min(1).max(120_000),
  }),
  element_selected: z.object({
    symbol: z.string().regex(/^[A-Z][a-z]{0,2}$/),
    atomicNumber: z.number().int().min(1).max(118),
  }),
  reaction_run: z.object({
    equation: z.string().trim().min(1).max(160),
    pair: z.string().regex(/^[A-Z][A-Za-z0-9()]{0,16}\+[A-Z][A-Za-z0-9()]{0,16}$/),
  }),
  projectile_run: z.object({
    angle: z.number().min(0).max(90),
    speed: z.number().min(0).max(100),
    gravity: z.number().min(0.1).max(40),
  }),
  organ_clicked: z.object({
    system: systemSchema,
    organ: z.string().regex(/^[A-Za-z]+$/).max(40),
  }),
  system_selected: z.object({ system: systemSchema }),
}

const incomingSchema = z.object({
  id: z.string().uuid(),
  type: z.enum(EVENT_TYPES),
  payload: z.unknown(),
  timestamp: z.number().int(),
})

export interface IngestResult {
  acceptedIds: string[]
  rejectedIds: string[]
}

const MAX_FUTURE_MS = 5 * 60 * 1000
const MAX_PAST_MS = 14 * 24 * 60 * 60 * 1000

function eventTime(timestamp: number, now: number): number {
  if (timestamp > now + MAX_FUTURE_MS || timestamp < now - MAX_PAST_MS) return now
  return timestamp
}

export function countParticipantEvents(db: Sqlite, participantId: string): number {
  const row = asRecord(db.prepare('SELECT COUNT(*) AS count FROM events WHERE participant_id = ?').get(participantId))
  return typeof row.count === 'number' ? row.count : 0
}

/**
 * `room` is how many more rows this participant may store. Events past it are
 * reported as rejected, so the browser drops them instead of retrying forever.
 */
export function ingestEvents(
  db: Sqlite,
  participantId: string,
  body: unknown,
  now = Date.now(),
  room = Number.POSITIVE_INFINITY,
): IngestResult {
  const batch = z.object({ events: z.array(incomingSchema).min(1).max(40) }).parse(body)
  const insert = db.prepare(
    `INSERT OR IGNORE INTO events (id, participant_id, type, payload_json, timestamp)
     VALUES (?, ?, ?, ?, ?)`,
  )
  const acceptedIds: string[] = []
  const rejectedIds: string[] = []

  let left = room
  const run = db.transaction(() => {
    for (const event of batch.events) {
      const payloadSchema = payloadByType[event.type]
      const payload = payloadSchema.safeParse(event.payload)
      if (!payload.success || left <= 0) {
        rejectedIds.push(event.id)
        continue
      }
      left -= 1
      insert.run(
        event.id,
        participantId,
        event.type,
        JSON.stringify(payload.data),
        eventTime(event.timestamp, now),
      )
      // A repeated id is ignored by the database and still counted as accepted,
      // so the browser can drop it instead of sending it forever.
      acceptedIds.push(event.id)
    }
  })
  run()
  return { acceptedIds, rejectedIds }
}

export interface TimeOnTaskRow {
  participantId: string
  group: StudyGroup
  totalMs: number
  modules: Record<ActivityModule, number>
}

function emptyModules(): Record<ActivityModule, number> {
  return {
    'reaction-lab': 0,
    biology: 0,
    physics: 0,
    'study-materials': 0,
  }
}

export function listTimeOnTask(db: Sqlite): TimeOnTaskRow[] {
  const totals = new Map<string, Record<ActivityModule, number>>()
  const rows = db.prepare(`SELECT participant_id, payload_json FROM events WHERE type = 'module_time'`).all()
  for (const value of rows) {
    const row = asRecord(value)
    const participantId = row.participant_id
    if (typeof participantId !== 'string' || typeof row.payload_json !== 'string') continue
    const parsed = JSON.parse(row.payload_json) as unknown
    if (typeof parsed !== 'object' || parsed === null) continue
    const record = parsed as Record<string, unknown>
    const moduleName = record.module
    const activeMs = record.activeMs
    if (!isActivityModule(moduleName) || typeof activeMs !== 'number' || activeMs <= 0) continue
    const current = totals.get(participantId) ?? emptyModules()
    current[moduleName] += activeMs
    totals.set(participantId, current)
  }

  return listResearchParticipants(db).map((participant) => {
    const modules = totals.get(participant.participantId) ?? emptyModules()
    const totalMs = ACTIVITY_MODULES.reduce((sum, moduleName) => sum + modules[moduleName], 0)
    return {
      participantId: participant.participantId,
      group: participant.group,
      totalMs,
      modules,
    }
  })
}

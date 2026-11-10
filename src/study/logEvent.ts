import { EVENT_TYPES, type EventType } from '../../shared/domain'

const STORAGE_KEY = 'ph_event_queue_v1'
const BATCH_SIZE = 20
const QUEUE_LIMIT = 1000
const FLUSH_DELAY_MS = 2000

interface QueuedEvent {
  id: string
  participantId: string
  type: EventType
  payload: Record<string, string | number>
  timestamp: number
}

let currentParticipantId: string | null = null
let queue: QueuedEvent[] = readQueue()
let flushTimer = 0
let sending = false
let retryDelay = FLUSH_DELAY_MS

function isEventType(value: unknown): value is EventType {
  return EVENT_TYPES.some((type) => type === value)
}

function isPayload(value: unknown): value is Record<string, string | number> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  return Object.values(value).every((item) => typeof item === 'string' || typeof item === 'number')
}

function readQueue(): QueuedEvent[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    const events: QueuedEvent[] = []
    for (const item of parsed) {
      if (typeof item !== 'object' || item === null) continue
      const record = item as Record<string, unknown>
      if (typeof record.id !== 'string' || typeof record.participantId !== 'string') continue
      if (!isEventType(record.type) || typeof record.timestamp !== 'number' || !isPayload(record.payload)) continue
      events.push({
        id: record.id,
        participantId: record.participantId,
        type: record.type,
        payload: record.payload,
        timestamp: record.timestamp,
      })
    }
    return events
  } catch {
    return []
  }
}

function saveQueue(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(queue))
  } catch {
    // A full browser store must not break the lab.
  }
}

function newId(): string {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

// Called while rendering the signed-in student, before page effects log anything.
export function setEventParticipant(participantId: string | null): void {
  currentParticipantId = participantId
  if (participantId) scheduleFlush(FLUSH_DELAY_MS)
}

function scheduleFlush(delay: number): void {
  if (flushTimer) return
  flushTimer = window.setTimeout(() => {
    flushTimer = 0
    void flushEvents()
  }, delay)
}

export function logEvent(type: EventType, payload: Record<string, string | number>): void {
  try {
    if (!currentParticipantId) return
    queue.push({
      id: newId(),
      participantId: currentParticipantId,
      type,
      payload,
      timestamp: Date.now(),
    })
    if (queue.length > QUEUE_LIMIT) queue.splice(0, queue.length - QUEUE_LIMIT)
    saveQueue()
    scheduleFlush(queue.length >= 10 ? 200 : FLUSH_DELAY_MS)
  } catch {
    // Logging is best-effort. The lab keeps working if this fails.
  }
}

export async function flushEvents(): Promise<void> {
  if (sending || !currentParticipantId) return
  const participantId = currentParticipantId
  const batch = queue.filter((event) => event.participantId === participantId).slice(0, BATCH_SIZE)
  if (batch.length === 0) return
  sending = true
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 4000)
  try {
    const response = await fetch('/api/events', {
      method: 'POST',
      credentials: 'include',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        events: batch.map((event) => ({
          id: event.id,
          type: event.type,
          payload: event.payload,
          timestamp: event.timestamp,
        })),
      }),
      signal: controller.signal,
    })
    if (!response.ok) {
      retryDelay = Math.min(retryDelay * 2, 30_000)
      scheduleFlush(retryDelay)
      return
    }
    const data = (await response.json()) as unknown
    const done = new Set<string>()
    if (typeof data === 'object' && data !== null) {
      const record = data as Record<string, unknown>
      for (const key of ['acceptedIds', 'rejectedIds']) {
        const ids = record[key]
        if (!Array.isArray(ids)) continue
        for (const id of ids) {
          if (typeof id === 'string') done.add(id)
        }
      }
    }
    if (done.size > 0) {
      queue = queue.filter((event) => !done.has(event.id))
      saveQueue()
    }
    retryDelay = FLUSH_DELAY_MS
    if (queue.some((event) => event.participantId === participantId)) scheduleFlush(FLUSH_DELAY_MS)
  } catch {
    // The server was unreachable. The queue stays in localStorage.
    retryDelay = Math.min(retryDelay * 2, 30_000)
    scheduleFlush(retryDelay)
  } finally {
    window.clearTimeout(timer)
    sending = false
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    retryDelay = FLUSH_DELAY_MS
    if (flushTimer) {
      window.clearTimeout(flushTimer)
      flushTimer = 0
    }
    void flushEvents()
  })
}

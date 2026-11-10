import { ApiError } from '../api/client'
import { submitTest } from '../tests/api'

const QUEUE_KEY = 'ph_submission_queue_v1'
const DRAFT_KEY = 'ph_answer_draft_v1'
const ATTEMPT_KEY = 'ph_open_attempt_v1'

export interface PendingAnswer {
  questionId: string
  choicePosition: number
}

export interface PendingSubmission {
  attemptId: string
  answers: PendingAnswer[]
  queuedAt: number
}

interface Draft {
  attemptId: string
  answers: Record<string, number>
  updatedAt: number
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function parseAnswers(value: unknown): PendingAnswer[] | null {
  if (!Array.isArray(value)) return null
  const answers: PendingAnswer[] = []
  for (const item of value) {
    if (!isRecord(item) || typeof item.questionId !== 'string' || typeof item.choicePosition !== 'number') return null
    if (!Number.isInteger(item.choicePosition) || item.choicePosition < 0) return null
    answers.push({ questionId: item.questionId, choicePosition: item.choicePosition })
  }
  return answers
}

export function readSubmissions(): PendingSubmission[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    const items: PendingSubmission[] = []
    for (const item of parsed) {
      if (!isRecord(item) || typeof item.attemptId !== 'string' || typeof item.queuedAt !== 'number') continue
      const answers = parseAnswers(item.answers)
      if (!answers) continue
      items.push({ attemptId: item.attemptId, answers, queuedAt: item.queuedAt })
    }
    return items
  } catch {
    return []
  }
}

function writeSubmissions(items: PendingSubmission[]): void {
  localStorage.setItem(QUEUE_KEY, JSON.stringify(items))
}

/** One queued submit per attempt. A later save replaces the payload; it does not add a second test. */
export function upsertSubmission(queue: PendingSubmission[], next: PendingSubmission): PendingSubmission[] {
  return [...queue.filter((item) => item.attemptId !== next.attemptId), next]
}

/** A successful submit, or a repeat of one the server already stored, is finished. */
export function submissionSettled(status: number, code: string | null): boolean {
  if (status >= 200 && status < 300) return true
  return status === 409 && code === 'already_submitted'
}

export function enqueueSubmission(attemptId: string, answers: PendingAnswer[]): void {
  const next: PendingSubmission = { attemptId, answers, queuedAt: Date.now() }
  writeSubmissions(upsertSubmission(readSubmissions(), next))
}

export function dropSubmission(attemptId: string): void {
  writeSubmissions(readSubmissions().filter((item) => item.attemptId !== attemptId))
}

export function readDraft(attemptId: string): Record<string, number> {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as unknown
    if (!isRecord(parsed) || parsed.attemptId !== attemptId || !isRecord(parsed.answers)) return {}
    const answers: Record<string, number> = {}
    for (const [questionId, position] of Object.entries(parsed.answers)) {
      if (typeof position === 'number' && Number.isInteger(position) && position >= 0) answers[questionId] = position
    }
    return answers
  } catch {
    return {}
  }
}

export function writeDraft(attemptId: string, answers: Record<string, number>): void {
  const draft: Draft = { attemptId, answers, updatedAt: Date.now() }
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
  } catch {
    // A full store must not block the student from continuing the test.
  }
}

export interface CachedQuestion {
  id: string
  prompt: string
  choices: Array<{ position: number; text: string }>
}

export interface CachedAttempt {
  id: string
  kind: string
  questions: CachedQuestion[]
}

function parseCachedAttempt(value: unknown): CachedAttempt | null {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.kind !== 'string' || !Array.isArray(value.questions)) {
    return null
  }
  const questions: CachedQuestion[] = []
  for (const question of value.questions) {
    if (!isRecord(question) || typeof question.id !== 'string' || typeof question.prompt !== 'string' || !Array.isArray(question.choices)) {
      return null
    }
    const choices: Array<{ position: number; text: string }> = []
    for (const choice of question.choices) {
      if (!isRecord(choice) || typeof choice.position !== 'number' || typeof choice.text !== 'string') return null
      choices.push({ position: choice.position, text: choice.text })
    }
    questions.push({ id: question.id, prompt: question.prompt, choices })
  }
  return { id: value.id, kind: value.kind, questions }
}

/** Keep the open paper on this phone so a refresh without a network can still show it. */
export function cacheOpenAttempt(attempt: CachedAttempt): void {
  try {
    localStorage.setItem(ATTEMPT_KEY, JSON.stringify(attempt))
  } catch {
    // The live page still works if the browser refuses to store the paper.
  }
}

export function readCachedAttempt(attemptId: string): CachedAttempt | null {
  try {
    const raw = localStorage.getItem(ATTEMPT_KEY)
    if (!raw) return null
    const parsed = parseCachedAttempt(JSON.parse(raw) as unknown)
    if (!parsed || parsed.id !== attemptId) return null
    return parsed
  } catch {
    return null
  }
}

export function clearDraft(attemptId: string): void {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return
    const parsed = JSON.parse(raw) as unknown
    if (isRecord(parsed) && parsed.attemptId === attemptId) localStorage.removeItem(DRAFT_KEY)
  } catch {
    localStorage.removeItem(DRAFT_KEY)
  }
}

let syncing = false

/** Send each queued test once. A lost response that the server already stored is not sent again. */
export async function syncPendingSubmissions(): Promise<void> {
  if (syncing) return
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return
  syncing = true
  try {
    const pending = readSubmissions()
    for (const item of pending) {
      try {
        await submitTest(item.attemptId, item.answers)
        dropSubmission(item.attemptId)
        clearDraft(item.attemptId)
      } catch (err: unknown) {
        if (err instanceof ApiError && submissionSettled(err.status, err.code)) {
          dropSubmission(item.attemptId)
          clearDraft(item.attemptId)
          continue
        }
        if (err instanceof ApiError && err.status === 0) break
      }
    }
  } finally {
    syncing = false
  }
}

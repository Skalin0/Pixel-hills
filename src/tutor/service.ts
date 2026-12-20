import { z } from 'zod'
import { codesMatch } from '../../shared/codes'
import type { TutorFetch } from './gemini'
import type { FetchLike } from './lookup'
import { composeTutorReply, geminiTutorModel, type TutorModel, type TutorResult } from './model'

export const tutorRequestSchema = z.object({
  message: z.string().trim().min(1).max(600),
  page: z.enum(['home', 'chemistry', 'biology', 'physics', 'geography', 'other']),
  lang: z.enum(['en', 'rw']),
  previous: z
    .object({
      student: z.string().trim().max(500),
      tutor: z.string().trim().max(500),
    })
    .optional(),
  classCode: z.string().trim().max(64).optional(),
})

export type TutorRequest = z.infer<typeof tutorRequestSchema>

/** Whether this request may reach Gemini, and if not, why. */
export type GeminiAccess = 'on' | 'needs_code' | 'wrong_code' | 'off'

export interface TutorResponse extends TutorResult {
  gemini: GeminiAccess
}

export interface TutorVisitor {
  /** A signed-in user id or a client address. Used only for counting. */
  key: string
  /** A signed-in lab-group student, teacher, or researcher. Skips the class code. */
  trusted: boolean
}

export interface TutorServiceOptions {
  apiKey: string
  model: string
  classCode: string
  fetchImpl?: TutorFetch
  lookupFetch?: FetchLike
  perMinute?: number
  perVisitorHourly?: number
  hourlyCap?: number
  wrongCodesHourly?: number
  wrongCodesSiteHourly?: number
  now?: () => number
}

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const MAX_TRACKED = 5000

class Counter {
  private readonly hits = new Map<string, number[]>()

  constructor(private readonly windowMs: number) {}

  count(key: string, now: number): number {
    const kept = (this.hits.get(key) ?? []).filter((time) => now - time < this.windowMs)
    if (kept.length === 0) this.hits.delete(key)
    else this.hits.set(key, kept)
    return kept.length
  }

  add(key: string, now: number): void {
    if (!this.hits.has(key) && this.hits.size >= MAX_TRACKED) {
      const oldest = this.hits.keys().next().value
      if (oldest !== undefined) this.hits.delete(oldest)
    }
    const kept = (this.hits.get(key) ?? []).filter((time) => now - time < this.windowMs)
    kept.push(now)
    this.hits.set(key, kept)
  }
}

export type TutorService = (request: TutorRequest, visitor: TutorVisitor) => Promise<TutorResponse | 'rate_limited'>

export function createTutorService(options: TutorServiceOptions): TutorService {
  const now = options.now ?? Date.now
  const perMinute = options.perMinute ?? 20
  const perVisitorHourly = options.perVisitorHourly ?? 40
  const hourlyCap = options.hourlyCap ?? 240
  const sitePerMinute = 300
  const wrongCodesHourly = options.wrongCodesHourly ?? 10
  const wrongCodesSiteHourly = options.wrongCodesSiteHourly ?? 80
  const requests = new Counter(MINUTE)
  const visitorCalls = new Counter(HOUR)
  const allCalls = new Counter(HOUR)
  const wrongCodes = new Counter(HOUR)
  const gemini: TutorModel | null = options.apiKey ? geminiTutorModel(options.apiKey, options.model, options.fetchImpl) : null

  function access(request: TutorRequest, visitor: TutorVisitor, time: number): GeminiAccess {
    if (!gemini) return 'off'
    if (visitor.trusted) return 'on'
    // A short class code is treated as unset, so a guessable code cannot unlock Gemini.
    if (options.classCode.length < 6) return 'off'
    if (!request.classCode) return 'needs_code'
    const visitorWrong = wrongCodes.count(visitor.key, time)
    const siteWrong = wrongCodes.count('site', time)
    // A correct code still has to fit under the guess limits. Otherwise a new cookie
    // would let the same caller keep guessing until the paid model unlocks.
    if (visitorWrong >= wrongCodesHourly || siteWrong >= wrongCodesSiteHourly) return 'wrong_code'
    if (codesMatch(request.classCode, options.classCode)) return 'on'
    wrongCodes.add(visitor.key, time)
    wrongCodes.add('site', time)
    return 'wrong_code'
  }

  return async (request, visitor) => {
    const time = now()
    if (requests.count(visitor.key, time) >= perMinute) return 'rate_limited'
    if (requests.count('site', time) >= sitePerMinute) return 'rate_limited'
    requests.add(visitor.key, time)
    requests.add('site', time)

    const allowed = access(request, visitor, time)
    let model: TutorModel | null = null
    if (allowed === 'on' && gemini) {
      const underVisitor = visitorCalls.count(visitor.key, time) < perVisitorHourly
      const underAll = allCalls.count('all', time) < hourlyCap
      if (underVisitor && underAll) {
        model = {
          async answer(system, user) {
            visitorCalls.add(visitor.key, now())
            allCalls.add('all', now())
            return gemini.answer(system, user)
          },
        }
      }
    }
    const previous =
      request.previous && request.previous.student.length > 0 && request.previous.tutor.length > 0 ? request.previous : null
    const result = await composeTutorReply(request.message, request.page, request.lang, model, options.lookupFetch, previous)
    return { ...result, gemini: allowed }
  }
}

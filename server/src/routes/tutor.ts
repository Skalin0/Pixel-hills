import rateLimit from 'express-rate-limit'
import { Router } from 'express'
import type { TutorFetch } from '../../../src/tutor/gemini.ts'
import type { FetchLike } from '../../../src/tutor/lookup.ts'
import { controlTutorReply } from '../../../src/tutor/model.ts'
import { createTutorService, tutorRequestSchema } from '../../../src/tutor/service.ts'
import type { Sqlite } from '../db.ts'
import { asyncHandler } from '../http.ts'
import { findUserById } from '../queries.ts'
import { readSessionUserId, sessionToken } from '../session.ts'
import { findParticipantByUser } from '../study.ts'

export interface TutorRouteOptions {
  apiKey: string
  model: string
  classCode?: string
  fetchImpl?: TutorFetch
  lookupFetch?: FetchLike
  rateLimit?: number
  perVisitorHourly?: number
  hourlyCap?: number
}

export function tutorRouter(db: Sqlite, jwtSecret: string, options: TutorRouteOptions): Router {
  const router = Router()
  const limit = rateLimit({
    windowMs: 60 * 1000,
    limit: options.rateLimit ?? 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many tutor questions. Wait a minute and try again.' },
  })
  const service = createTutorService({
    apiKey: options.apiKey,
    model: options.model,
    classCode: options.classCode ?? '',
    fetchImpl: options.fetchImpl,
    lookupFetch: options.lookupFetch,
    perMinute: options.rateLimit ?? 20,
    perVisitorHourly: options.perVisitorHourly,
    hourlyCap: options.hourlyCap,
  })

  router.post(
    '/',
    limit,
    asyncHandler(async (req, res) => {
      const body = tutorRequestSchema.parse(req.body)
      const token = sessionToken(req)
      const userId = token ? readSessionUserId(token, jwtSecret) : null
      const user = userId ? findUserById(db, userId) : null
      let trusted = user?.role === 'teacher' || user?.role === 'researcher'
      if (user?.role === 'student') {
        const participant = findParticipantByUser(db, user.id)
        if (participant?.group === 'control') {
          res.json({ reply: controlTutorReply(body.lang), source: 'refused', gemini: 'off' })
          return
        }
        trusted = participant?.group === 'lab'
      }
      const result = await service(body, { key: user ? `user:${user.id}` : `ip:${req.ip ?? 'unknown'}`, trusted })
      if (result === 'rate_limited') {
        res.status(429).json({ error: 'Too many tutor questions. Wait a minute and try again.' })
        return
      }
      res.set('Cache-Control', 'no-store').json(result)
    }),
  )

  return router
}

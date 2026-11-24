import rateLimit from 'express-rate-limit'
import { Router } from 'express'
import { z } from 'zod'
import type { TutorFetch } from '../../../src/tutor/gemini.ts'
import { composeTutorReply, controlTutorReply, geminiTutorModel, type TutorTurn } from '../../../src/tutor/model.ts'
import type { Sqlite } from '../db.ts'
import { asyncHandler } from '../http.ts'
import { findUserById } from '../queries.ts'
import { readSessionUserId, sessionToken } from '../session.ts'
import { findParticipantByUser } from '../study.ts'

const bodySchema = z.object({
  message: z.string().trim().min(1).max(600),
  page: z.enum(['home', 'chemistry', 'biology', 'physics', 'geography', 'other']),
  lang: z.enum(['en', 'rw']),
  previous: z
    .object({
      student: z.string().trim().max(500),
      tutor: z.string().trim().max(500),
    })
    .optional(),
})

export interface TutorRouteOptions {
  apiKey: string
  model: string
  fetchImpl?: TutorFetch
  rateLimit?: number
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
  const cap = options.hourlyCap ?? 240
  const sentAt: number[] = []
  const inner = options.apiKey ? geminiTutorModel(options.apiKey, options.model, options.fetchImpl) : null
  const model = inner
    ? {
        async answer(system: string, user: string) {
          const now = Date.now()
          while (sentAt.length > 0 && now - sentAt[0] > 60 * 60 * 1000) sentAt.shift()
          if (sentAt.length >= cap) return null
          sentAt.push(now)
          return inner.answer(system, user)
        },
      }
    : null

  router.post(
    '/',
    limit,
    asyncHandler(async (req, res) => {
      const body = bodySchema.parse(req.body)
      const token = sessionToken(req)
      const userId = token ? readSessionUserId(token, jwtSecret) : null
      const user = userId ? findUserById(db, userId) : null
      if (user?.role === 'student') {
        const participant = findParticipantByUser(db, user.id)
        if (participant?.group === 'control') {
          res.json({ reply: controlTutorReply(body.lang), source: 'refused' })
          return
        }
      }
      const previous: TutorTurn | null =
        body.previous && body.previous.student.length > 0 && body.previous.tutor.length > 0 ? body.previous : null
      const result = await composeTutorReply(body.message, body.page, body.lang, model, options.fetchImpl, previous)
      res.json(result)
    }),
  )

  return router
}

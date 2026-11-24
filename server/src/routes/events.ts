import rateLimit from 'express-rate-limit'
import { Router } from 'express'
import type { Sqlite } from '../db.ts'
import { countParticipantEvents, ingestEvents } from '../events.ts'
import { asyncHandler, currentUser, requireAuth, requireRole } from '../http.ts'
import { findParticipantByUser } from '../study.ts'

export function eventsRouter(db: Sqlite, jwtSecret: string, eventRateLimit: number, capPerParticipant: number): Router {
  const router = Router()
  const limit = rateLimit({
    windowMs: 60 * 1000,
    limit: eventRateLimit,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => `user:${currentUser(req).id}`,
    message: { error: 'Too many event batches. They will be sent again shortly.' },
  })

  router.post(
    '/',
    requireAuth(db, jwtSecret),
    requireRole('student'),
    limit,
    asyncHandler(async (req, res) => {
      const participant = findParticipantByUser(db, currentUser(req).id)
      if (!participant) {
        res.status(403).json({ error: 'Accept the consent form before logging study activity.', code: 'consent_required' })
        return
      }
      const result = ingestEvents(db, participant.id, req.body, Date.now(), capPerParticipant - countParticipantEvents(db, participant.id))
      res.status(201).json(result)
    }),
  )

  return router
}

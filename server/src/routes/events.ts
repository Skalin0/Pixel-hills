import rateLimit from 'express-rate-limit'
import { Router } from 'express'
import type { Sqlite } from '../db.ts'
import { ingestEvents } from '../events.ts'
import { asyncHandler, currentUser, requireAuth, requireRole } from '../http.ts'
import { findParticipantByUser } from '../study.ts'

export function eventsRouter(db: Sqlite, jwtSecret: string, eventRateLimit: number): Router {
  const router = Router()
  const limit = rateLimit({
    windowMs: 60 * 1000,
    limit: eventRateLimit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many event batches. They will be sent again shortly.' },
  })

  router.post(
    '/',
    limit,
    requireAuth(db, jwtSecret),
    requireRole('student'),
    asyncHandler(async (req, res) => {
      const participant = findParticipantByUser(db, currentUser(req).id)
      if (!participant) {
        res.status(403).json({ error: 'Accept the consent form before logging study activity.', code: 'consent_required' })
        return
      }
      const result = ingestEvents(db, participant.id, req.body)
      res.status(201).json(result)
    }),
  )

  return router
}

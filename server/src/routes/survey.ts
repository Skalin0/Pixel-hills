import { Router } from 'express'
import type { Sqlite } from '../db.ts'
import { asyncHandler, currentUser, requireAuth, requireRole } from '../http.ts'
import { ContentError } from '../content.ts'
import { findParticipantByUser } from '../study.ts'
import { submitSurvey, surveyView, SurveyRuleError } from '../survey.ts'

function sendRule(res: { status: (code: number) => { json: (body: unknown) => void } }, err: unknown): boolean {
  if (err instanceof SurveyRuleError) {
    res.status(err.status).json({ error: err.message, code: err.code })
    return true
  }
  if (err instanceof ContentError) {
    res.status(500).json({ error: err.message })
    return true
  }
  return false
}

export function surveyRouter(db: Sqlite, jwtSecret: string, contentDir: string): Router {
  const router = Router()
  router.use(requireAuth(db, jwtSecret), requireRole('student'))

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const participant = findParticipantByUser(db, currentUser(req).id)
      if (!participant) {
        res.status(403).json({ error: 'Accept the consent form before the survey.', code: 'consent_required' })
        return
      }
      try {
        res.json(surveyView(db, participant, contentDir))
      } catch (err) {
        if (!sendRule(res, err)) throw err
      }
    }),
  )

  router.post(
    '/',
    asyncHandler(async (req, res) => {
      const participant = findParticipantByUser(db, currentUser(req).id)
      if (!participant) {
        res.status(403).json({ error: 'Accept the consent form before the survey.', code: 'consent_required' })
        return
      }
      try {
        submitSurvey(db, participant, contentDir, req.body)
        res.json({ submitted: true })
      } catch (err) {
        if (!sendRule(res, err)) throw err
      }
    }),
  )

  return router
}

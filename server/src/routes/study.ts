import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { codesMatch } from '../../../shared/codes.ts'
import type { Sqlite } from '../db.ts'
import { readConsentForm, readStudyMaterials, isStudyModule, ContentError } from '../content.ts'
import { asyncHandler, currentUser, requireAuth, requireRole, routeParam } from '../http.ts'
import { sessionToken, readSessionUserId } from '../session.ts'
import { findUserById } from '../queries.ts'
import {
  acceptConsent,
  ConsentVersionError,
  findParticipantByUser,
  latestConsent,
  moduleDecision,
  needsConsent,
} from '../study.ts'
import { z } from 'zod'

const acceptSchema = z.object({
  version: z.string().trim().min(1).max(40),
  joinCode: z.string().trim().max(64).optional(),
})

type JoinRule = 'none' | 'required' | 'closed'

function joinRule(joinCode: string | null | undefined): JoinRule {
  if (joinCode === undefined) return 'none'
  return joinCode === null ? 'closed' : 'required'
}

function contentFailure(res: { status: (code: number) => { json: (body: unknown) => void } }, err: unknown): boolean {
  if (err instanceof ContentError) {
    res.status(500).json({ error: err.message })
    return true
  }
  return false
}

export function studyRouter(
  db: Sqlite,
  jwtSecret: string,
  contentDir: string,
  joinCode?: string | null,
): Router {
  const router = Router()
  const consentLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => `user:${currentUser(req).id}`,
    message: { error: 'Too many tries. Wait a few minutes and try again.' },
  })

  router.get(
    '/consent-form',
    requireAuth(db, jwtSecret),
    (_req, res) => {
      try {
        res.json({ ...readConsentForm(contentDir), joinCode: joinRule(joinCode) })
      } catch (err) {
        if (!contentFailure(res, err)) throw err
      }
    },
  )

  router.get(
    '/me',
    requireAuth(db, jwtSecret),
    (req, res) => {
      const user = currentUser(req)
      let version: string
      try {
        version = readConsentForm(contentDir).version
      } catch (err) {
        if (!contentFailure(res, err)) throw err
        return
      }
      if (!needsConsent(db, user, version)) {
        const participant = user.role === 'student' ? findParticipantByUser(db, user.id) : null
        const consent = participant ? latestConsent(db, participant.id) : null
        res.json({
          consentRequired: false,
          participant:
            participant && consent
              ? {
                  id: participant.id,
                  group: participant.group,
                  status: participant.status,
                  consentVersion: consent.version,
                  acceptedAt: consent.acceptedAt,
                }
              : null,
        })
        return
      }
      res.json({ consentRequired: true, participant: null })
    },
  )

  router.post(
    '/consent',
    requireAuth(db, jwtSecret),
    requireRole('student'),
    consentLimit,
    asyncHandler(async (req, res) => {
      const body = acceptSchema.parse(req.body)
      // A student already in the study is re-accepting a new form version and keeps their place.
      if (!findParticipantByUser(db, currentUser(req).id)) {
        if (joinCode === null) {
          res.status(403).json({ error: 'The study is not open on this site.', code: 'study_closed' })
          return
        }
        if (joinCode !== undefined && !codesMatch(body.joinCode ?? '', joinCode)) {
          res.status(403).json({ error: 'That study code is not right. Ask your teacher for it.', code: 'join_code' })
          return
        }
      }
      let version: string
      try {
        version = readConsentForm(contentDir).version
      } catch (err) {
        if (!contentFailure(res, err)) throw err
        return
      }
      try {
        const participant = acceptConsent(db, currentUser(req).id, body.version, version)
        const consent = latestConsent(db, participant.id)
        res.status(201).json({
          participant: {
            id: participant.id,
            group: participant.group,
            status: participant.status,
            consentVersion: consent?.version ?? version,
            acceptedAt: consent?.acceptedAt ?? Date.now(),
          },
        })
      } catch (err) {
        if (err instanceof ConsentVersionError) {
          res.status(409).json({ error: err.message, code: 'consent_version' })
          return
        }
        throw err
      }
    }),
  )

  router.get(
    '/materials',
    requireAuth(db, jwtSecret),
    (_req, res) => {
      try {
        res.json(readStudyMaterials(contentDir))
      } catch (err) {
        if (!contentFailure(res, err)) throw err
      }
    },
  )

  // Logged-out visitors get 401 so the public lab can stay open.
  // A logged-in control student gets 403 and must not be shown the module.
  router.get('/modules/:module', (req, res) => {
    const name = routeParam(req.params.module)
    if (!isStudyModule(name)) {
      res.status(404).json({ error: 'Unknown module.' })
      return
    }
    const token = sessionToken(req)
    const userId = token ? readSessionUserId(token, jwtSecret) : null
    const user = userId ? findUserById(db, userId) : null
    if (!user) {
      res.status(401).json({ error: 'You need to log in.', code: 'anonymous' })
      return
    }
    let version: string
    try {
      version = readConsentForm(contentDir).version
    } catch (err) {
      if (!contentFailure(res, err)) throw err
      return
    }
    const decision = moduleDecision(db, user, version)
    if (decision === 'consent_required') {
      res.status(403).json({ error: 'Accept the consent form before continuing.', code: 'consent_required' })
      return
    }
    if (decision === 'control_group') {
      res.status(403).json({
        error: 'This module is not part of the textbook group.',
        code: 'control_group',
      })
      return
    }
    res.json({ allowed: true, module: name })
  })

  return router
}

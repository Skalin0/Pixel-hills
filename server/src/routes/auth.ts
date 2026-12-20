import { createHash, timingSafeEqual } from 'node:crypto'
import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import type { Sqlite } from '../db.ts'
import { asyncHandler } from '../http.ts'
import { requireAuth, currentUser } from '../http.ts'
import { findUserWithPassword, insertUser } from '../queries.ts'
import { hashPassword, verifyPassword } from '../passwords.ts'
import { clearSessionCookie, setSessionCookie, signSession } from '../session.ts'
import { loginSchema, registerSchema } from '../validation.ts'

const FAILED_LOGINS_PER_ACCOUNT = 8
const LOGIN_WINDOW_MS = 15 * 60 * 1000

interface AuthDeps {
  db: Sqlite
  jwtSecret: string
  bcryptRounds: number
  dummyHash: string
  secureCookies: boolean
  authRateLimit: number
  teacherSignupCode: string
}

function teacherCodeMatches(given: string, expected: string): boolean {
  const left = Buffer.from(given)
  const right = Buffer.from(expected)
  if (left.length !== right.length) return false
  return timingSafeEqual(left, right)
}

function accountKey(email: string): string {
  return createHash('sha256').update(email.trim().toLowerCase()).digest('hex')
}

export function authRouter(deps: AuthDeps): Router {
  const router = Router()
  const failedLogins = new Map<string, number[]>()
  const limit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: deps.authRateLimit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many attempts. Wait a few minutes and try again.' },
  })

  router.post(
    '/register',
    limit,
    asyncHandler(async (req, res) => {
      const body = registerSchema.parse(req.body)
      if (body.role === 'teacher') {
        if (deps.teacherSignupCode.length < 6) {
          res.status(403).json({ error: 'Teacher signup is closed.' })
          return
        }
        if (!teacherCodeMatches(body.teacherCode ?? '', deps.teacherSignupCode)) {
          res.status(403).json({ error: 'That teacher code is not right.' })
          return
        }
      }
      const passwordHash = await hashPassword(body.password, deps.bcryptRounds)
      const created = insertUser(deps.db, {
        name: body.name,
        email: body.email,
        passwordHash,
        role: body.role,
      })
      if (created === 'exists') {
        res.status(400).json({ error: 'Could not create that account. Check the details and try again.' })
        return
      }
      setSessionCookie(res, signSession(created.id, deps.jwtSecret), deps.secureCookies)
      res.status(201).json({ user: created })
    }),
  )

  router.post(
    '/login',
    limit,
    asyncHandler(async (req, res) => {
      const body = loginSchema.parse(req.body)
      const key = accountKey(body.email)
      const now = Date.now()
      const recent = (failedLogins.get(key) ?? []).filter((at) => at >= now - LOGIN_WINDOW_MS)
      const found = findUserWithPassword(deps.db, body.email)
      // Always run a compare so an unknown email is not obviously faster.
      const passwordHash = found?.passwordHash ?? deps.dummyHash
      const matches = await verifyPassword(body.password, passwordHash)
      if (!found || !matches) {
        if (recent.length >= FAILED_LOGINS_PER_ACCOUNT) {
          failedLogins.set(key, recent)
          res.status(429).json({ error: 'Too many attempts. Wait a few minutes and try again.' })
          return
        }
        recent.push(now)
        failedLogins.set(key, recent)
        res.status(401).json({ error: 'Incorrect email or password.' })
        return
      }
      failedLogins.delete(key)
      setSessionCookie(res, signSession(found.user.id, deps.jwtSecret), deps.secureCookies)
      res.json({ user: found.user })
    }),
  )

  router.post('/logout', (_req, res) => {
    clearSessionCookie(res, deps.secureCookies)
    res.json({ ok: true })
  })

  router.get(
    '/me',
    requireAuth(deps.db, deps.jwtSecret),
    (req, res) => {
      res.json({ user: currentUser(req) })
    },
  )

  return router
}

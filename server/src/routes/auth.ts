import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import type { Sqlite } from '../db.ts'
import { asyncHandler } from '../http.ts'
import { requireAuth, currentUser } from '../http.ts'
import { findUserWithPassword, insertUser } from '../queries.ts'
import { hashPassword, verifyPassword } from '../passwords.ts'
import { clearSessionCookie, setSessionCookie, signSession } from '../session.ts'
import { loginSchema, registerSchema } from '../validation.ts'

interface AuthDeps {
  db: Sqlite
  jwtSecret: string
  bcryptRounds: number
  dummyHash: string
  secureCookies: boolean
  authRateLimit: number
}

export function authRouter(deps: AuthDeps): Router {
  const router = Router()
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
      const passwordHash = await hashPassword(body.password, deps.bcryptRounds)
      const created = insertUser(deps.db, {
        name: body.name,
        email: body.email,
        passwordHash,
        role: body.role,
      })
      if (created === 'exists') {
        res.status(409).json({ error: 'An account with that email already exists.' })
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
      const found = findUserWithPassword(deps.db, body.email)
      // Always run a compare so an unknown email is not obviously faster.
      const passwordHash = found?.passwordHash ?? deps.dummyHash
      const matches = await verifyPassword(body.password, passwordHash)
      if (!found || !matches) {
        res.status(401).json({ error: 'Incorrect email or password.' })
        return
      }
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

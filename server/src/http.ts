import type { NextFunction, Request, Response } from 'express'
import { ZodError } from 'zod'
import type { Role, User } from '../../shared/domain.ts'
import type { Sqlite } from './db.ts'
import { findUserById } from './queries.ts'
import { readSessionUserId, sessionToken } from './session.ts'

export interface AuthedRequest extends Request {
  user: User
}

export function asyncHandler(fn: (req: Request, res: Response) => Promise<void>) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch((err: unknown) => {
      if (err instanceof ZodError) {
        res.status(400).json({ error: err.issues[0]?.message ?? 'Invalid input.' })
        return
      }
      next(err)
    })
  }
}

export function requireAuth(db: Sqlite, jwtSecret: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const token = sessionToken(req)
    if (!token) {
      res.status(401).json({ error: 'You need to log in.' })
      return
    }
    const userId = readSessionUserId(token, jwtSecret)
    const user = userId ? findUserById(db, userId) : null
    if (!user) {
      res.status(401).json({ error: 'You need to log in.' })
      return
    }
    ;(req as AuthedRequest).user = user
    next()
  }
}

export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as AuthedRequest).user
    if (!user || !roles.includes(user.role)) {
      res.status(403).json({ error: 'You do not have access to that.' })
      return
    }
    next()
  }
}

export function routeParam(value: string | string[]): string {
  const picked = Array.isArray(value) ? value[0] : value
  if (!picked) throw new Error('Missing route parameter.')
  return picked
}

export function currentUser(req: Request): User {
  const user = (req as AuthedRequest).user
  if (!user) throw new Error('requireAuth was not applied.')
  return user
}

import type { Request, Response } from 'express'
import jwt from 'jsonwebtoken'

export const SESSION_COOKIE = 'ph_session'

const WEEK_SECONDS = 60 * 60 * 24 * 7

export function signSession(userId: string, secret: string): string {
  // The cookie carries only the user id. The role is read from the database
  // on each request, so a role change applies without a stale token.
  return jwt.sign({ sub: userId }, secret, { expiresIn: WEEK_SECONDS })
}

export function readSessionUserId(token: string, secret: string): string | null {
  try {
    const payload = jwt.verify(token, secret)
    if (typeof payload !== 'object' || payload === null || !('sub' in payload)) return null
    return typeof payload.sub === 'string' ? payload.sub : null
  } catch {
    return null
  }
}

export function sessionToken(req: Request): string | null {
  // cookie-parser types this bag as any. Treat it as unknown and check.
  const bag: unknown = req.cookies
  if (typeof bag !== 'object' || bag === null || !(SESSION_COOKIE in bag)) return null
  const value = (bag as Record<string, unknown>)[SESSION_COOKIE]
  return typeof value === 'string' && value.length > 0 ? value : null
}

export function setSessionCookie(res: Response, token: string, secure: boolean): void {
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    // Lax blocks the cookie on cross-site POSTs, which is the basic CSRF defence.
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: WEEK_SECONDS * 1000,
  })
}

export function clearSessionCookie(res: Response, secure: boolean): void {
  res.clearCookie(SESSION_COOKIE, {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
  })
}

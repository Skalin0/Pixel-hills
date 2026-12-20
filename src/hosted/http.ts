const SESSION_COOKIE = 'ph_session'
const WEEK_SECONDS = 7 * 24 * 60 * 60
const MAX_BODY = 20_000

export class AccountError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'AccountError'
    this.status = status
  }
}

export function json(body: unknown, status = 200, headers?: Headers): Response {
  const next = headers ?? new Headers()
  next.set('content-type', 'application/json; charset=utf-8')
  next.set('cache-control', 'no-store')
  return new Response(JSON.stringify(body), { status, headers: next })
}

export function fail(err: unknown): Response {
  if (err instanceof AccountError) return json({ error: err.message }, err.status)
  const code =
    typeof err === 'object' && err !== null && 'code' in err ? String((err as { code: unknown }).code) : 'unknown'
  console.error(`account request failed (${code})`)
  return json({ error: 'The account service could not finish that request.' }, 500)
}

interface RuntimeRequest extends Request {
  /** Set by the host from the connection. A visitor cannot put this on the request. */
  ip?: unknown
  cf?: { connectingIP?: unknown }
}

function validAddress(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const address = value.trim()
  if (address.length < 3 || address.length > 45 || /[\s,]/.test(address)) return null
  if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(address)) {
    const parts = address.split('.')
    const ok = parts.every((part) => {
      if (part.length > 1 && part.startsWith('0')) return false
      return Number(part) <= 255
    })
    return ok ? address : null
  }
  if (!address.includes(':') || !/^[0-9a-fA-F:]+$/.test(address)) return null
  return address
}

const VISITOR_COOKIE = 'ph_visitor'
const VISITOR_MAX_AGE = 24 * 60 * 60

/** Address used only to count attempts. Forwarding headers are ignored. Null when the host set none. */
export function clientAddress(request: Request): string | null {
  const runtime = request as RuntimeRequest
  return validAddress(runtime.ip) ?? validAddress(runtime.cf?.connectingIP)
}

function newVisitorId(): string {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

/**
 * Key used to count one visitor.
 * A host address is preferred. When the host set none, a cookie keeps that visitor
 * off the shared counter, so one caller cannot use up everyone else's allowance.
 */
export function visitorLimit(request: Request): { key: string; freshId: string | null } {
  const address = clientAddress(request)
  if (address) return { key: address, freshId: null }
  const existing = readCookie(request, VISITOR_COOKIE)
  if (existing && /^[a-f0-9]{32}$/.test(existing)) return { key: `anon:${existing}`, freshId: null }
  const freshId = newVisitorId()
  return { key: `anon:${freshId}`, freshId }
}

export function withVisitorCookie(headers: Headers, freshId: string | null, request: Request): Headers {
  if (!freshId) return headers
  const parts = [`${VISITOR_COOKIE}=${freshId}`, 'HttpOnly', 'Path=/', 'SameSite=Lax', `Max-Age=${VISITOR_MAX_AGE}`]
  if (secureCookie(request)) parts.push('Secure')
  headers.append('set-cookie', parts.join('; '))
  return headers
}

export function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get('cookie')
  if (!header) return null
  for (const part of header.split(';')) {
    const eq = part.indexOf('=')
    if (eq === -1) continue
    if (part.slice(0, eq).trim() !== name) continue
    const value = part.slice(eq + 1).trim()
    return value.length > 0 && value.length <= 200 ? value : null
  }
  return null
}

export function sessionToken(request: Request): string | null {
  return readCookie(request, SESSION_COOKIE)
}

function secureCookie(request: Request): boolean {
  if (new URL(request.url).protocol === 'https:') return true
  return request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase() === 'https'
}

export function withSessionCookie(token: string, request: Request): Headers {
  const headers = new Headers()
  const parts = [
    `${SESSION_COOKIE}=${token}`,
    'HttpOnly',
    'Path=/',
    'SameSite=Lax',
    `Max-Age=${WEEK_SECONDS}`,
  ]
  if (secureCookie(request)) parts.push('Secure')
  headers.append('set-cookie', parts.join('; '))
  return headers
}

export function withClearedSession(request: Request): Headers {
  const headers = new Headers()
  const parts = [`${SESSION_COOKIE}=`, 'HttpOnly', 'Path=/', 'SameSite=Lax', 'Max-Age=0']
  if (secureCookie(request)) parts.push('Secure')
  headers.append('set-cookie', parts.join('; '))
  return headers
}

export async function readJson(request: Request): Promise<unknown> {
  const claimed = request.headers.get('content-length')
  if (claimed && Number(claimed) > MAX_BODY) throw new AccountError(413, 'That request is too large.')
  const text = await request.text()
  if (text.length > MAX_BODY) throw new AccountError(413, 'That request is too large.')
  if (!text) throw new AccountError(400, 'Invalid input.')
  try {
    return JSON.parse(text) as unknown
  } catch {
    throw new AccountError(400, 'Invalid input.')
  }
}

export function pathTail(request: Request, prefix: string): string | null {
  let pathname: string
  try {
    pathname = new URL(request.url).pathname
  } catch {
    return null
  }
  if (pathname.length > 1 && pathname.endsWith('/')) pathname = pathname.slice(0, -1)
  if (!pathname.startsWith(prefix)) return null
  const rest = pathname.slice(prefix.length)
  if (!rest || rest.includes('/')) return null
  let decoded: string
  try {
    decoded = decodeURIComponent(rest)
  } catch {
    return null
  }
  if (decoded.length < 1 || decoded.length > 80 || /[\u0000-\u001f]/.test(decoded)) return null
  return decoded
}

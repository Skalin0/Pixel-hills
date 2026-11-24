import { geminiModelName } from '../src/tutor/gemini'
import { createTutorService, tutorRequestSchema, type TutorService } from '../src/tutor/service'

export const config = { runtime: 'edge' }

const MAX_BODY = 16 * 1024

let service: TutorService | null = null

function tutorService(): TutorService {
  service ??= createTutorService({
    apiKey: process.env.GEMINI_API_KEY?.trim() ?? '',
    model: geminiModelName(process.env.GEMINI_MODEL),
    classCode: process.env.TUTOR_CLASS_CODE?.trim() ?? '',
  })
  return service
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })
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

/**
 * The address used only to count this visitor.
 * Forwarding headers are whatever the visitor sent, so they are ignored.
 * Without an address the host attached, every visitor shares one counter.
 */
function clientAddress(request: Request): string {
  const runtime = request as RuntimeRequest
  return validAddress(runtime.ip) ?? validAddress(runtime.cf?.connectingIP) ?? 'shared'
}

/** Hosted tutor. The pages are static there, so this is the only server code the live app runs. */
export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') return json({ error: 'Use POST.' }, 405)
  const text = await request.text()
  if (text.length > MAX_BODY) return json({ error: 'That question is too long.' }, 413)
  let body: unknown
  try {
    body = JSON.parse(text) as unknown
  } catch {
    return json({ error: 'Ask a question of up to 600 characters.' }, 400)
  }
  const parsed = tutorRequestSchema.safeParse(body)
  if (!parsed.success) return json({ error: 'Ask a question of up to 600 characters.' }, 400)
  const result = await tutorService()(parsed.data, { key: `ip:${clientAddress(request)}`, trusted: false })
  if (result === 'rate_limited') return json({ error: 'Too many tutor questions. Wait a minute and try again.' }, 429)
  return json(result)
}

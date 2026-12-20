import { visitorLimit, withVisitorCookie } from '../src/hosted/http'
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
  const visitor = visitorLimit(request)
  const result = await tutorService()(parsed.data, { key: `ip:${visitor.key}`, trusted: false })
  const response =
    result === 'rate_limited'
      ? json({ error: 'Too many tutor questions. Wait a minute and try again.' }, 429)
      : json(result)
  return new Response(response.body, {
    status: response.status,
    headers: withVisitorCookie(new Headers(response.headers), visitor.freshId, request),
  })
}

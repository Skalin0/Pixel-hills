import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

let handler: (request: Request) => Promise<Response>
const calls: string[] = []

beforeAll(async () => {
  process.env.GEMINI_API_KEY = 'hosted-key'
  process.env.TUTOR_CLASS_CODE = 'kivu-2026'
  vi.stubGlobal('fetch', async (url: string) => {
    calls.push(url)
    if (url.startsWith('https://generativelanguage.googleapis.com/')) {
      return new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      decision: 'answer',
                      text: 'Ice floats because solid water is less dense than liquid water. What happens to a pond in winter?',
                    }),
                  },
                ],
              },
            },
          ],
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      )
    }
    return new Response('{}', { status: 404 })
  })
  handler = (await import('../../api/tutor')).default
})

afterEach(() => {
  calls.length = 0
})

afterAll(() => {
  vi.unstubAllGlobals()
  delete process.env.GEMINI_API_KEY
  delete process.env.TUTOR_CLASS_CODE
})

function ask(body: unknown, ip = '203.0.113.7'): Request {
  const request = new Request('https://lab.test/api/tutor', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-real-ip': `9.9.9.${ip.length}`, 'x-forwarded-for': '198.51.100.9, 203.0.113.9' },
    body: JSON.stringify(body),
  })
  Object.defineProperty(request, 'ip', { value: ip })
  return request
}

describe('hosted tutor function', () => {
  it('uses Gemini only with the class code', async () => {
    const question = { message: 'Why does ice float?', page: 'chemistry', lang: 'en' }
    const without = (await (await handler(ask(question))).json()) as { gemini: string; source: string }
    expect(without.gemini).toBe('needs_code')
    expect(calls.some((url) => url.includes('generativelanguage'))).toBe(false)

    const response = await handler(ask({ ...question, classCode: 'kivu-2026' }))
    expect(response.headers.get('cache-control')).toBe('no-store')
    const withCode = (await response.json()) as { gemini: string; source: string; reply: string }
    expect(withCode.gemini).toBe('on')
    expect(withCode.source).toBe('model')
    expect(withCode.reply).toContain('less dense')
  })

  it('refuses a quiz answer before any model call', async () => {
    const body = (await (
      await handler(ask({ message: 'Which option is correct on the post-test?', page: 'physics', lang: 'en', classCode: 'kivu-2026' }))
    ).json()) as { source: string; reply: string }
    expect(body.source).toBe('refused')
    expect(body.reply).toContain('will not give a test answer')
    expect(calls).toHaveLength(0)
  })

  it('rejects other methods and bad bodies', async () => {
    expect((await handler(new Request('https://lab.test/api/tutor'))).status).toBe(405)
    expect((await handler(ask({ message: '', page: 'chemistry', lang: 'en' }))).status).toBe(400)
  })

  it('limits one address to twenty questions a minute', async () => {
    let last = 0
    for (let index = 0; index < 21; index += 1) {
      last = (await handler(ask({ message: 'Why is the heart on the left?', page: 'biology', lang: 'en' }, '198.51.100.4'))).status
    }
    expect(last).toBe(429)
    const other = (await handler(ask({ message: 'Why is the heart on the left?', page: 'biology', lang: 'en' }, '198.51.100.5'))).status
    expect(other).not.toBe(429)
  })

  it('does not give a new allowance to a forged forwarding header', async () => {
    const question = { message: 'Why does ice float?', page: 'chemistry', lang: 'en' }
    let cookie = ''
    let last = 0
    for (let index = 0; index < 21; index += 1) {
      const headers: Record<string, string> = {
        'content-type': 'application/json',
        'x-real-ip': `203.0.113.${index}`,
        'x-forwarded-for': `198.51.100.${index}, 10.0.0.1`,
      }
      if (cookie) headers.cookie = cookie
      const request = new Request('https://lab.test/api/tutor', {
        method: 'POST',
        headers,
        body: JSON.stringify(question),
      })
      const response = await handler(request)
      last = response.status
      const issued = response.headers.getSetCookie().find((value) => value.startsWith('ph_visitor='))
      if (issued) cookie = issued.split(';')[0] ?? ''
    }
    expect(cookie.startsWith('ph_visitor=')).toBe(true)
    expect(last).toBe(429)

    const other = new Request('https://lab.test/api/tutor', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-real-ip': '203.0.113.90',
        'x-forwarded-for': '198.51.100.90, 10.0.0.1',
      },
      body: JSON.stringify(question),
    })
    expect((await handler(other)).status).not.toBe(429)
  })
})

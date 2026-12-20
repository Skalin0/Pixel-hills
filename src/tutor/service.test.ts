import { describe, expect, it } from 'vitest'
import type { TutorFetch } from './gemini'
import { createTutorService } from './service'

const question = { message: 'Why does ice float?', page: 'chemistry' as const, lang: 'en' as const }

function geminiFetch(calls: { n: number }): TutorFetch {
  return async () => {
    calls.n += 1
    return {
      ok: true,
      json: async () => ({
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
    }
  }
}

describe('tutor service access', () => {
  it('does not unlock Gemini when the saved class code is shorter than 6 characters', async () => {
    const calls = { n: 0 }
    const service = createTutorService({
      apiKey: 'test-key',
      model: 'gemini-3.5-flash-lite',
      classCode: 'kivu',
      fetchImpl: geminiFetch(calls),
    })
    const result = await service({ ...question, classCode: 'kivu' }, { key: 'ip:203.0.113.8', trusted: false })
    expect(result).not.toBe('rate_limited')
    if (result === 'rate_limited') return
    expect(result.gemini).toBe('off')
    expect(calls.n).toBe(0)
  })

  it('lets a class code of at least 6 characters unlock Gemini', async () => {
    const calls = { n: 0 }
    const service = createTutorService({
      apiKey: 'test-key',
      model: 'gemini-3.5-flash-lite',
      classCode: 'kivu-2026',
      fetchImpl: geminiFetch(calls),
    })
    const result = await service({ ...question, classCode: 'kivu-2026' }, { key: 'ip:203.0.113.9', trusted: false })
    expect(result).not.toBe('rate_limited')
    if (result === 'rate_limited') return
    expect(result.gemini).toBe('on')
    expect(result.source).toBe('model')
    expect(calls.n).toBe(1)
  })
})

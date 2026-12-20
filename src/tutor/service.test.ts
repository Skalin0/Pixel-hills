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

  it('stops class-code guessing from unlocking Gemini after the visitor limit', async () => {
    const calls = { n: 0 }
    const service = createTutorService({
      apiKey: 'test-key',
      model: 'gemini-3.5-flash-lite',
      classCode: 'kivu-2026',
      fetchImpl: geminiFetch(calls),
      wrongCodesHourly: 2,
    })
    const visitor = { key: 'ip:203.0.113.10', trusted: false }
    expect(((await service({ ...question, classCode: 'wrong-one' }, visitor)) as { gemini: string }).gemini).toBe('wrong_code')
    expect(((await service({ ...question, classCode: 'wrong-two' }, visitor)) as { gemini: string }).gemini).toBe('wrong_code')
    const locked = await service({ ...question, classCode: 'kivu-2026' }, visitor)
    expect(locked).not.toBe('rate_limited')
    if (locked === 'rate_limited') return
    expect(locked.gemini).toBe('wrong_code')
    expect(calls.n).toBe(0)

    const other = await service({ ...question, classCode: 'kivu-2026' }, { key: 'ip:203.0.113.11', trusted: false })
    expect(other).not.toBe('rate_limited')
    if (other === 'rate_limited') return
    expect(other.gemini).toBe('on')
    expect(calls.n).toBe(1)
  })

  it('stops class-code guessing across visitors once the site limit is reached', async () => {
    const calls = { n: 0 }
    const service = createTutorService({
      apiKey: 'test-key',
      model: 'gemini-3.5-flash-lite',
      classCode: 'kivu-2026',
      fetchImpl: geminiFetch(calls),
      wrongCodesSiteHourly: 2,
    })
    await service({ ...question, classCode: 'guess-a' }, { key: 'ip:anon:one', trusted: false })
    await service({ ...question, classCode: 'guess-b' }, { key: 'ip:anon:two', trusted: false })
    const locked = await service({ ...question, classCode: 'kivu-2026' }, { key: 'ip:anon:three', trusted: false })
    expect(locked).not.toBe('rate_limited')
    if (locked === 'rate_limited') return
    expect(locked.gemini).toBe('wrong_code')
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

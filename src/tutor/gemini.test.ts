import { describe, expect, it } from 'vitest'
import { geminiModelName, geminiText, type TutorFetch } from './gemini'
import { parseDecision } from './model'

describe('Gemini client', () => {
  it('rejects a model id that could change the request path', () => {
    expect(() => geminiModelName('../other-host')).toThrow(/GEMINI_MODEL/)
    expect(geminiModelName(undefined)).toBe('gemini-3.5-flash-lite')
  })

  it('sends the key in a header and reads the answer part', async () => {
    let seen = ''
    let header = ''
    const fetchImpl: TutorFetch = async (url, init) => {
      seen = url
      header = init?.headers?.['x-goog-api-key'] ?? ''
      return {
        ok: true,
        json: async () => ({
          candidates: [
            {
              content: {
                parts: [
                  { thought: true, text: 'draft' },
                  { text: JSON.stringify({ decision: 'answer', text: 'Ice floats because solid water is less dense than liquid water.' }) },
                ],
              },
            },
          ],
        }),
      }
    }
    const raw = await geminiText('secret-key', 'gemini-3.5-flash-lite', 'rules', 'Why does ice float?', fetchImpl)
    expect(seen).toBe('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent')
    expect(seen).not.toContain('secret-key')
    expect(header).toBe('secret-key')
    expect(parseDecision(raw ?? '')?.text).toContain('less dense')
  })

  it('returns null when the service refuses the call', async () => {
    const fetchImpl: TutorFetch = async () => ({ ok: false, json: async () => ({ error: { message: 'quota' } }) })
    expect(await geminiText('secret-key', 'gemini-3.5-flash-lite', 'rules', 'question', fetchImpl)).toBeNull()
  })
})

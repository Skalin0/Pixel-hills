export interface TutorFetchInit {
  method?: string
  headers?: Record<string, string>
  body?: string
  signal?: AbortSignal
}

export type TutorFetch = (input: string, init?: TutorFetchInit) => Promise<{
  ok: boolean
  status?: number
  json: () => Promise<unknown>
}>

const HOST = 'generativelanguage.googleapis.com'
export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite'

export function geminiModelName(value: string | undefined): string {
  const name = value?.trim() || DEFAULT_GEMINI_MODEL
  if (!/^[a-z0-9.-]{1,80}$/.test(name)) {
    throw new Error('GEMINI_MODEL must be a model id such as gemini-3.5-flash-lite.')
  }
  return name
}

function textFrom(payload: unknown): string {
  if (!payload || typeof payload !== 'object') return ''
  const candidates = (payload as { candidates?: unknown }).candidates
  if (!Array.isArray(candidates) || candidates.length === 0) return ''
  const first = candidates[0]
  if (!first || typeof first !== 'object') return ''
  const content = (first as { content?: { parts?: unknown } }).content
  if (!content || !Array.isArray(content.parts)) return ''
  return content.parts
    .map((part) => {
      if (!part || typeof part !== 'object') return ''
      const record = part as { text?: unknown; thought?: unknown }
      if (record.thought === true) return ''
      return typeof record.text === 'string' ? record.text : ''
    })
    .join('')
    .trim()
}

/** One Gemini reply. Null when the call fails, is blocked, or is not JSON. */
export async function geminiText(
  apiKey: string,
  model: string,
  system: string,
  user: string,
  fetchImpl: TutorFetch = fetch,
): Promise<string | null> {
  const url = `https://${HOST}/v1beta/models/${model}:generateContent`
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 12000)
  try {
    const response = await fetchImpl(url, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: user }] }],
        generationConfig: {
          maxOutputTokens: 1024,
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              decision: { type: 'STRING', enum: ['answer', 'off_subject', 'test'] },
              text: { type: 'STRING' },
            },
            required: ['decision', 'text'],
          },
          thinkingConfig: { thinkingLevel: 'MINIMAL' },
        },
        safetySettings: [
          { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
          { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
          { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
          { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        ],
      }),
      signal: controller.signal,
    })
    if (!response.ok) {
      console.warn(`gemini request failed with status ${response.status ?? 'unknown'}`)
      return null
    }
    const text = textFrom(await response.json())
    if (text.length === 0) console.warn('gemini returned no text')
    return text.length > 0 ? text : null
  } catch (err) {
    console.warn(`gemini request failed: ${err instanceof Error ? err.name : 'unknown error'}`)
    return null
  } finally {
    clearTimeout(timer)
  }
}

import type { Subject } from './passages'
import { articleFits } from './subjects'
import { contentTokens, firstSentences, readableSnippet } from './text'

export interface ReferenceNote {
  title: string
  extract: string
  lang: 'en' | 'rw'
}

export type FetchLike = (input: string, init?: { headers?: Record<string, string>; signal?: AbortSignal }) => Promise<{
  ok: boolean
  json: () => Promise<unknown>
}>

const SCOPE: Record<Subject, string> = {
  biology: 'human biology',
  chemistry: 'chemistry',
  physics: 'physics',
  geography: 'Rwanda geography',
}

interface SearchHit {
  title?: string
  snippet?: string
}

interface Candidate {
  title: string
  snippet: string
}

function wikiHost(lang: 'en' | 'rw'): string {
  return lang === 'rw' ? 'rw.wikipedia.org' : 'en.wikipedia.org'
}

function searchUrl(lang: 'en' | 'rw', query: string): string {
  const params = new URLSearchParams({
    action: 'query',
    list: 'search',
    srsearch: query.slice(0, 180),
    srlimit: '8',
    utf8: '1',
    format: 'json',
    origin: '*',
  })
  return `https://${wikiHost(lang)}/w/api.php?${params}`
}

function summaryUrl(lang: 'en' | 'rw', title: string): string {
  return `https://${wikiHost(lang)}/api/rest_v1/page/summary/${encodeURIComponent(title)}`
}

async function readJson(url: string, fetchImpl: FetchLike, signal?: AbortSignal): Promise<unknown | null> {
  const host = new URL(url).host
  if (host !== 'en.wikipedia.org' && host !== 'rw.wikipedia.org') return null
  try {
    const response = await fetchImpl(url, { headers: { accept: 'application/json' }, signal })
    if (!response.ok) return null
    return await response.json()
  } catch {
    return null
  }
}

function candidatesFrom(payload: unknown): Candidate[] {
  if (!payload || typeof payload !== 'object') return []
  const search = (payload as { query?: { search?: SearchHit[] } }).query?.search
  if (!Array.isArray(search)) return []
  return search.flatMap((hit) => {
    const title = typeof hit.title === 'string' ? hit.title.trim() : ''
    if (!title || title.length > 180 || title.includes('\n')) return []
    if (/^(outline of|list of|index of|glossary of|timeline of)\b/i.test(title)) return []
    const snippet = typeof hit.snippet === 'string' ? hit.snippet.replace(/<[^>]+>/g, ' ') : ''
    return [{ title, snippet }]
  })
}

function overlap(question: string[], text: string): number {
  if (question.length === 0) return 0
  const tokens = new Set(contentTokens(text))
  return question.filter((token) => tokens.has(token)).length / question.length
}

function titlePrecision(question: string[], title: string): number {
  const tokens = contentTokens(title)
  if (tokens.length === 0) return 0
  return tokens.filter((token) => question.includes(token)).length / tokens.length
}

function rankCandidate(question: string[], item: Candidate, focus = '', defining = false): number {
  const precision = titlePrecision(question, item.title)
  const covered = overlap(question, `${item.title} ${item.snippet}`)
  const exact = precision === 1 && contentTokens(item.title).length <= 2 ? 1 : 0
  const named = defining && focus && new RegExp(`^${focus}( \\(|$)`, 'i').test(item.title) ? 3 : 0
  return covered * 3 + precision * 2 + exact + named
}

const SUBJECT_WORDS = new Set(['chemistry', 'physics', 'biology', 'geography', 'rwanda', 'kimiyu', 'fiziki', 'jeografi', 'ibinyabuzima'])

function focusToken(question: string[]): string {
  return question
    .filter((token) => !SUBJECT_WORDS.has(token))
    .sort((a, b) => b.length - a.length)[0] ?? ''
}

function summaryFrom(payload: unknown): { title: string; extract: string; type: string } | null {
  if (!payload || typeof payload !== 'object') return null
  const record = payload as { title?: unknown; extract?: unknown; type?: unknown; description?: unknown }
  if (typeof record.title !== 'string' || typeof record.extract !== 'string') return null
  const description = typeof record.description === 'string' ? record.description : ''
  return {
    title: record.title,
    extract: `${record.extract} ${description}`.trim(),
    type: typeof record.type === 'string' ? record.type : '',
  }
}

type SearchResult = { kind: 'hit'; note: ReferenceNote } | { kind: 'miss' } | { kind: 'error' }

async function searchLanguage(
  question: string,
  subject: Subject,
  lang: 'en' | 'rw',
  fetchImpl: FetchLike,
  signal?: AbortSignal,
): Promise<SearchResult> {
  const questionTokens = contentTokens(question)
  const focus = focusToken(questionTokens)
  const defining = /\b(what is|what are|what's|define|sobanura)\b/i.test(question)
  const queries = [lang === 'en' ? `${question} ${SCOPE[subject]}` : question]
  if (focus) queries.push(`intitle:${focus} ${SCOPE[subject]}`)
  const byTitle = new Map<string, Candidate>()
  let sawResponse = false
  for (const query of queries) {
    const payload = await readJson(searchUrl(lang, query), fetchImpl, signal)
    if (payload === null) continue
    sawResponse = true
    for (const item of candidatesFrom(payload)) {
      if (!byTitle.has(item.title)) byTitle.set(item.title, item)
    }
  }
  if (!sawResponse) return { kind: 'error' }
  const found = [...byTitle.values()]
    .map((item) => ({ item, snippet: readableSnippet(item.snippet) }))
    .filter(({ item, snippet }) => articleFits(`${item.title} ${snippet || item.snippet}`, subject))
    .sort((a, b) => rankCandidate(questionTokens, { title: b.item.title, snippet: b.snippet || b.item.snippet }, focus, defining) - rankCandidate(questionTokens, { title: a.item.title, snippet: a.snippet || a.item.snippet }, focus, defining))
    .slice(0, 3)
  let best: { note: ReferenceNote; score: number } | null = null
  for (const { item, snippet } of found) {
    const raw = await readJson(summaryUrl(lang, item.title), fetchImpl, signal)
    const summary = raw ? summaryFrom(raw) : null
    const lead = summary && summary.type !== 'disambiguation' ? firstSentences(summary.extract, 420) : ''
    const leadScore = lead.length >= 40 ? rankCandidate(questionTokens, { title: item.title, snippet: lead }, focus, defining) : -1
    const snippetScore = snippet.length >= 40 ? rankCandidate(questionTokens, { title: item.title, snippet }, focus, defining) : -1
    const useLead = leadScore >= snippetScore && leadScore >= 0
    const extract = useLead ? lead : snippet
    const score = useLead ? leadScore : snippetScore
    if (extract.length < 40 || score < 0) continue
    if (questionTokens.length > 0 && overlap(questionTokens, `${item.title} ${extract}`) === 0) continue
    if (!best || score > best.score) best = { note: { title: item.title, extract, lang }, score }
  }
  return best ? { kind: 'hit', note: best.note } : { kind: 'miss' }
}

export async function lookupSubject(
  question: string,
  subject: Subject,
  lang: 'en' | 'rw',
  fetchImpl: FetchLike = fetch,
): Promise<ReferenceNote | 'error' | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const order: Array<'en' | 'rw'> = lang === 'rw' ? ['rw', 'en'] : ['en']
    let missed = false
    for (const code of order) {
      const result = await searchLanguage(question, subject, code, fetchImpl, controller.signal)
      if (result.kind === 'hit') return result.note
      if (result.kind === 'miss') missed = true
    }
    return missed ? null : 'error'
  } catch {
    return 'error'
  } finally {
    clearTimeout(timer)
  }
}

export function speakReference(note: ReferenceNote, lang: 'en' | 'rw'): string {
  if (lang === 'rw' && note.lang === 'en') {
    return `Nta ngingo ya Kinyarwanda nabonye, ni yo mpamvu iki gice kiri mu Cyongereza. ${note.extract} Iyi nsobanuro iva ku ngingo rusange “${note.title}”. Ni ikihe kigice ushaka kurushaho?`
  }
  if (lang === 'rw') {
    return `${note.extract} Iyi nsobanuro iva ku ngingo rusange “${note.title}”. Ni ikihe kigice ushaka kurushaho?`
  }
  return `${note.extract} This note comes from the public article “${note.title}”. Which part should we look at more closely?`
}

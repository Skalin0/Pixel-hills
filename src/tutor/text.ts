const STOP = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'what', 'why', 'how', 'does', 'did', 'are', 'was', 'were',
  'you', 'your', 'about', 'when', 'where', 'which', 'who', 'into', 'onto', 'over', 'under', 'than', 'then',
  'them', 'they', 'have', 'has', 'had', 'not', 'but', 'can', 'could', 'would', 'should', 'will', 'just', 'its',
  'out', 'off', 'all', 'any', 'some', 'more', 'most', 'also', 'because', 'while', 'after', 'before', 'between',
  'through', 'there', 'here', 'explain', 'tell', 'please', 'work', 'make', 'used', 'using', 'called', 'mean', 'means',
  'sobanura', 'mbwira', 'niki', 'kuki', 'gute', 'iki',
  'iyo', 'kuri', 'cyangwa', 'cyane', 'baza', 'ikihe', 'ese',
])

/** Light plural folding so "floats" matches "float" without turning "osmosis" into something else. */
export function stem(word: string): string {
  if (word.length > 5 && word.endsWith('ies')) return `${word.slice(0, -3)}y`
  if (word.length > 4 && !/(ss|sis|us|ous|is)$/.test(word) && word.endsWith('s')) return word.slice(0, -1)
  return word
}

/** Words used to match a question to a lab note. Short element symbols are kept. */
export function contentTokens(text: string): string[] {
  const folded = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const words = folded
    .split(/[^a-z0-9]+/)
    .filter((word) => (word.length > 2 || word === 'ph') && !STOP.has(word))
    .map(stem)
  const symbols = text.match(/\b(H|He|Li|Be|B|C|N|O|F|Ne|Na|Mg|Al|Si|P|S|Cl|Ar|K|Ca|Fe|Cu|Zn|Ag|Au|Hg|Pb|U)\b/g) ?? []
  return [...new Set([...words, ...symbols.map((symbol) => symbol.toLowerCase())])]
}

export function plain(html: string): string {
  return html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
}

export function firstSentences(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  const parts = clean.split(/(?<=[.!?])\s+/)
  let out = ''
  for (const part of parts) {
    const next = out ? `${out} ${part}` : part
    if (out && next.length > max) break
    out = next
  }
  if (!out) return clean.slice(0, max)
  return /[.!?]$/.test(out) ? out : `${out}.`
}

function tidySentence(part: string): string {
  const trimmed = part.replace(/[,:;]\s+[^,.:;]+$/, '').trim()
  if (trimmed.length < 30) return ''
  const sentence = trimmed.charAt(0).toUpperCase() + trimmed.slice(1)
  return /[.!?]$/.test(sentence) ? sentence : `${sentence}.`
}

/** Turn a search fragment into the sentence that can stand on its own. */
export function readableSnippet(raw: string): string {
  const clean = raw
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&#\d+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  const parts = clean.split(/(?<=[.!?])\s+/).map((part) => part.trim()).filter((part) => part.length > 30)
  const finished = parts.filter((part) => /[.!?]$/.test(part)).map(tidySentence).filter(Boolean)
  const explained = parts
    .filter((part) => !/[.!?]$/.test(part) && /\b(because|reason|so that)\b/i.test(part))
    .map(tidySentence)
    .filter(Boolean)
  const chosen = explained.length > 0 ? explained : finished
  return chosen.join(' ').slice(0, 420).trim()
}

export function askSentence(text: string): string {
  const trimmed = text.trim()
  if (!trimmed) return 'What part of this is still unclear?'
  return trimmed.endsWith('?') ? trimmed : `${trimmed}?`
}

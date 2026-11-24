import { asksForTestAnswer } from './guard'
import type { FetchLike } from './lookup'
import { lookupSubject, speakReference } from './lookup'
import { labPassages, type Passage, type Subject } from './passages'
import { anchorHits, guessedSubject, otherSubject } from './subjects'
import { askSentence, contentTokens } from './text'

export type TutorPage = 'home' | 'chemistry' | 'biology' | 'physics' | 'geography' | 'other'

const PASSAGES = labPassages()

const SUBJECT_NAME: Record<Subject, { en: string; rw: string }> = {
  chemistry: { en: 'chemistry', rw: 'kimiyu' },
  biology: { en: 'biology', rw: 'ibinyabuzima' },
  physics: { en: 'physics', rw: 'fiziki' },
  geography: { en: 'geography', rw: 'jeografi' },
}

const PAGE_HINT: Record<TutorPage, { en: string; rw: string }> = {
  home: {
    en: 'Open chemistry, biology, physics, or the geography of Rwanda, then ask me anything about that subject. Which lab should we open?',
    rw: 'Fungura kimiyu, ibinyabuzima, fiziki, cyangwa jeografi ya Rwanda, hanyuma umbaze ikibazo cyose cy’iryo somo. Ni iyihe laboratwari dufungura?',
  },
  chemistry: {
    en: 'You are on chemistry, so ask me anything about atoms, elements, reactions, or the tools on the bench. What do you want to understand?',
    rw: 'Uri kuri kimiyu, rero mbaza ikibazo cyose cy’atome, ibinyabutabire, imvange, cyangwa ibikoresho. Ni iki ushaka gusobanukirwa?',
  },
  biology: {
    en: 'You are on biology, so ask me anything about the body, cells, or how a living system works. What do you want to understand?',
    rw: 'Uri ku binyabuzima, rero mbaza ikibazo cyose cy’umubiri, selile, cyangwa uko ubuzima bukora. Ni iki ushaka gusobanukirwa?',
  },
  physics: {
    en: 'You are on physics, so ask me anything about motion, forces, waves, light, or circuits. What do you want to understand?',
    rw: 'Uri kuri fiziki, rero mbaza ikibazo cyose cy’igenda, imbaraga, imyuzure, urumuri, cyangwa amashanyarazi. Ni iki ushaka gusobanukirwa?',
  },
  geography: {
    en: 'You are on the geography of Rwanda, so ask me anything about its land, provinces, climate, or water. What do you want to understand?',
    rw: 'Uri kuri jeografi ya Rwanda, rero mbaza ikibazo cyose cy’ubutaka, intara, ikirere, cyangwa amazi. Ni iki ushaka gusobanukirwa?',
  },
  other: {
    en: 'Ask me about chemistry, biology, physics, or the geography of Rwanda. Which of those are you studying?',
    rw: 'Mbaza kimiyu, ibinyabuzima, fiziki, cyangwa jeografi ya Rwanda. Ni ikihe urimo kwiga?',
  },
}

const OFF_SUBJECT: Record<Subject, { en: string; rw: string }> = {
  chemistry: {
    en: 'That does not look like a chemistry question. Ask about an atom, a reaction, an acid, or a tool on the bench. Which of those is it?',
    rw: 'Iki ntikigaragara n’ikibazo cya kimiyu. Baza ku atome, imvange, aside, cyangwa igikoresho. Ni ikihe muri ibyo?',
  },
  biology: {
    en: 'That does not look like a biology question. Ask about the body, a cell, or how a living system works. Which of those is it?',
    rw: 'Iki ntikigaragara n’ikibazo cy’ibinyabuzima. Baza ku mubiri, selile, cyangwa uko ubuzima bukora. Ni ikihe muri ibyo?',
  },
  physics: {
    en: 'That does not look like a physics question. Ask about motion, a force, a wave, light, or a circuit. Which of those is it?',
    rw: 'Iki ntikigaragara n’ikibazo cya fiziki. Baza ku genda, imbaraga, imyuzure, urumuri, cyangwa uruziga. Ni ikihe muri ibyo?',
  },
  geography: {
    en: 'That does not look like a question about the geography of Rwanda. Ask about the land, a province, the climate, or the water. Which of those is it?',
    rw: 'Iki ntikigaragara n’ikibazo cya jeografi ya Rwanda. Baza ku butaka, intara, ikirere, cyangwa amazi. Ni ikihe muri ibyo?',
  },
}

const LOOKUP_FAILED: Record<Subject, { en: string; rw: string }> = {
  chemistry: {
    en: 'I could not open a reference just now, and the lab notes do not use those words. Try the idea in simpler words. What should I explain?',
    rw: 'Sinshoboye gufungura inyandiko ubu, kandi inyandiko za laboratwari ntizikoresha ayo magambo. Gerageza amagambo yoroheje. Ni iki nakubwira?',
  },
  biology: {
    en: 'I could not open a reference just now, and the lab notes do not use those words. Try the idea in simpler words. What should I explain?',
    rw: 'Sinshoboye gufungura inyandiko ubu, kandi inyandiko za laboratwari ntizikoresha ayo magambo. Gerageza amagambo yoroheje. Ni iki nakubwira?',
  },
  physics: {
    en: 'I could not open a reference just now, and the lab notes do not use those words. Try the idea in simpler words. What should I explain?',
    rw: 'Sinshoboye gufungura inyandiko ubu, kandi inyandiko za laboratwari ntizikoresha ayo magambo. Gerageza amagambo yoroheje. Ni iki nakubwira?',
  },
  geography: {
    en: 'I could not open a reference just now, and the lab notes do not use those words. Try the idea in simpler words. What should I explain?',
    rw: 'Sinshoboye gufungura inyandiko ubu, kandi inyandiko za laboratwari ntizikoresha ayo magambo. Gerageza amagambo yoroheje. Ni iki nakubwira?',
  },
}

export function tutorPage(pathname: string): TutorPage {
  if (pathname.startsWith('/chemistry')) return 'chemistry'
  if (pathname.startsWith('/biology')) return 'biology'
  if (pathname.startsWith('/physics')) return 'physics'
  if (pathname.startsWith('/geography')) return 'geography'
  if (pathname === '/') return 'home'
  return 'other'
}

export function pageSubject(page: TutorPage): Subject | null {
  if (page === 'chemistry' || page === 'biology' || page === 'physics' || page === 'geography') return page
  return null
}

export type TutorBoundary =
  | { kind: 'hint' }
  | { kind: 'test' }
  | { kind: 'home' }
  | { kind: 'off'; subject: Subject; other: Subject }
  | { kind: 'open'; subject: Subject }

/** Decides whether a question may be answered on this page. */
export function tutorBoundary(message: string, page: TutorPage): TutorBoundary {
  const text = message.trim().toLowerCase()
  const subject = pageSubject(page)
  if (!text) return { kind: 'hint' }
  if (asksForTestAnswer(text)) return { kind: 'test' }
  if (!subject) return { kind: 'home' }
  const elsewhere = otherSubject(text, subject)
  if (elsewhere && anchorHits(text, subject) === 0) return { kind: 'off', subject, other: elsewhere }
  if (contentTokens(text).length === 0) return { kind: 'hint' }
  return { kind: 'open', subject }
}

function speak(passage: Passage, lang: 'en' | 'rw'): string {
  const title = lang === 'rw' ? passage.titleRw : passage.title
  const body = lang === 'rw' ? passage.bodyRw : passage.body
  const ask = askSentence(lang === 'rw' ? passage.askRw : passage.ask)
  return `${title}. ${body} ${ask}`
}

interface Score {
  titleHits: number
  hits: number
  value: number
}

function scorePassage(query: string[], passage: Passage): Score {
  const titleTokens = new Set(contentTokens(`${passage.title} ${passage.titleRw} ${passage.aliases.join(' ')}`))
  const bodyTokens = new Set(contentTokens(`${passage.body} ${passage.bodyRw}`))
  let titleHits = 0
  let hits = 0
  let value = 0
  for (const token of query) {
    if (titleTokens.has(token)) {
      titleHits += 1
      hits += 1
      value += 3
    } else if (bodyTokens.has(token)) {
      hits += 1
      value += 1
    }
  }
  return { titleHits, hits, value: query.length ? value / query.length : 0 }
}

function acceptable(score: Score): boolean {
  return score.titleHits > 0 || score.hits >= 2
}

function bestPassage(query: string[], subject: Subject | null): Passage | null {
  let best: Passage | null = null
  let bestValue = 0
  for (const passage of PASSAGES) {
    if (subject && passage.subject !== subject) continue
    const score = scorePassage(query, passage)
    if (!acceptable(score)) continue
    if (score.value > bestValue) {
      best = passage
      bestValue = score.value
    }
  }
  return best
}

function redirect(current: Subject, other: Subject, lang: 'en' | 'rw'): string {
  const here = SUBJECT_NAME[current][lang]
  const there = SUBJECT_NAME[other][lang]
  if (lang === 'rw') {
    return `Uri kuri ${here}, ni yo mpamvu nzansubiza ${here} gusa. Iki kibazo ni icya ${there}. Fungura ${there}, cyangwa umbaze ikibazo cya ${here}. Ni ikihe uzahitamo?`
  }
  return `You are on ${here}, so I will answer ${here} only. That question belongs with ${there}. Open ${there}, or ask me a ${here} question. Which will you do?`
}

function line(copy: { en: string; rw: string }, lang: 'en' | 'rw'): string {
  return lang === 'rw' ? copy.rw : copy.en
}

export function pageHint(page: TutorPage, lang: 'en' | 'rw'): string {
  return line(PAGE_HINT[page], lang)
}

type LocalReply = { kind: 'final'; text: string } | { kind: 'lookup'; subject: Subject }

export function testRefusal(lang: 'en' | 'rw'): string {
  return lang === 'rw'
    ? 'Sinza gutanga igisubizo cy’ikizamini. Mbwira icyo ushaka gusobanukirwa, nzagufashe utekereza. Ni ikihe gitekerezo gihari?'
    : 'I will not give a test answer. Tell me the idea you want to understand, and I will help you think it through. Which idea is it?'
}

/** Short lab notes the model may quote. Empty when the question shares no words with the notes. */
export function groundingNotes(message: string, subject: Subject, lang: 'en' | 'rw', limit = 4): string[] {
  const query = contentTokens(message)
  if (query.length === 0) return []
  return PASSAGES.filter((passage) => passage.subject === subject)
    .map((passage) => ({ passage, score: scorePassage(query, passage) }))
    .filter((item) => item.score.hits > 0)
    .sort((a, b) => b.score.value - a.score.value)
    .slice(0, limit)
    .map(({ passage }) => {
      const title = lang === 'rw' ? passage.titleRw : passage.title
      const body = lang === 'rw' ? passage.bodyRw : passage.body
      return `${title}. ${body}`.slice(0, 700)
    })
}

export function localReply(message: string, page: TutorPage, lang: 'en' | 'rw'): LocalReply {
  const boundary = tutorBoundary(message, page)
  if (boundary.kind === 'hint') return { kind: 'final', text: line(PAGE_HINT[page], lang) }
  if (boundary.kind === 'test') return { kind: 'final', text: testRefusal(lang) }
  if (boundary.kind === 'off') return { kind: 'final', text: redirect(boundary.subject, boundary.other, lang) }

  const text = message.trim().toLowerCase()
  const query = contentTokens(text)
  if (boundary.kind === 'home') {
    const guessed = guessedSubject(text)
    const passage = bestPassage(query, guessed)
    if (passage) return { kind: 'final', text: speak(passage, lang) }
    if (guessed && query.length > 0) return { kind: 'lookup', subject: guessed }
    return { kind: 'final', text: line(PAGE_HINT.home, lang) }
  }

  const passage = bestPassage(query, boundary.subject)
  if (passage) return { kind: 'final', text: speak(passage, lang) }
  return { kind: 'lookup', subject: boundary.subject }
}

export function tutorReply(message: string, page: TutorPage, lang: 'en' | 'rw'): string {
  const local = localReply(message, page, lang)
  if (local.kind === 'final') return local.text
  return line(OFF_SUBJECT[local.subject], lang)
}

export async function tutorAnswer(
  message: string,
  page: TutorPage,
  lang: 'en' | 'rw',
  fetchImpl?: FetchLike,
): Promise<string> {
  const local = localReply(message, page, lang)
  if (local.kind === 'final') return local.text
  const found = await lookupSubject(message, local.subject, lang, fetchImpl)
  if (found && found !== 'error') return speakReference(found, lang)
  if (found === 'error') return line(LOOKUP_FAILED[local.subject], lang)
  return line(OFF_SUBJECT[local.subject], lang)
}

import { FormEvent, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ApiError, apiRequest } from '../../api/client'
import { useI18n } from '../../i18n/LanguageContext'
import { tutorAnswer, tutorPage, type TutorPage } from '../../tutor/answer'
import './tutor.css'

type Source = 'model' | 'notes' | 'refused'
type GeminiAccess = 'on' | 'needs_code' | 'wrong_code' | 'off'
type Phase = 'closed' | 'open' | 'closing'

interface Note {
  id: number
  from: 'tutor' | 'student'
  text: string
  source?: Source
}

interface Reply {
  text: string
  source: Source
  gemini: GeminiAccess | null
}

const CODE_KEY = 'ph.tutor.classCode'
const CLOSE_MS = 180

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function readCode(): string {
  try {
    return window.localStorage.getItem(CODE_KEY) ?? ''
  } catch {
    return ''
  }
}

function writeCode(code: string): void {
  try {
    if (code) window.localStorage.setItem(CODE_KEY, code)
    else window.localStorage.removeItem(CODE_KEY)
  } catch {
    // Private browsing can refuse storage. The code then lasts for this page only.
  }
}

function reducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
}

function previousExchange(notes: Note[]): { student: string; tutor: string } | undefined {
  let student = ''
  let tutor = ''
  for (let index = notes.length - 1; index >= 0; index -= 1) {
    const note = notes[index]
    if (!tutor && note.from === 'tutor' && note.id !== 0) tutor = note.text
    else if (tutor && !student && note.from === 'student') student = note.text
    if (student && tutor) return { student: student.slice(0, 500), tutor: tutor.slice(0, 500) }
  }
  return undefined
}

function asSource(value: unknown): Source {
  return value === 'model' || value === 'refused' ? value : 'notes'
}

function asAccess(value: unknown): GeminiAccess | null {
  return value === 'on' || value === 'needs_code' || value === 'wrong_code' || value === 'off' ? value : null
}

async function requestTutor(
  message: string,
  page: TutorPage,
  lang: 'en' | 'rw',
  previous: { student: string; tutor: string } | undefined,
  classCode: string,
): Promise<Reply> {
  try {
    const data = await apiRequest('/api/tutor', {
      method: 'POST',
      body: JSON.stringify({ message, page, lang, previous, classCode: classCode || undefined }),
    })
    if (isRecord(data) && typeof data.reply === 'string' && data.reply.trim()) {
      return { text: data.reply, source: asSource(data.source), gemini: asAccess(data.gemini) }
    }
  } catch (err) {
    if (err instanceof ApiError && (err.status === 400 || err.status === 429)) {
      return { text: err.message, source: 'refused', gemini: null }
    }
  }
  return { text: await tutorAnswer(message, page, lang), source: 'notes', gemini: null }
}

export default function Tutor() {
  const { lang, t } = useI18n()
  const location = useLocation()
  const [phase, setPhase] = useState<Phase>('closed')
  const [draft, setDraft] = useState('')
  const [notes, setNotes] = useState<Note[]>([])
  const [busy, setBusy] = useState(false)
  const [classCode, setClassCode] = useState(readCode)
  const [codeDraft, setCodeDraft] = useState(readCode)
  const [codeOpen, setCodeOpen] = useState(false)
  const [codeSaved, setCodeSaved] = useState(false)
  const [gemini, setGemini] = useState<GeminiAccess | null>(null)
  const [opened, setOpened] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const closeTimer = useRef<number>(0)
  const page = tutorPage(location.pathname)
  const open = phase !== 'closed'

  useEffect(() => {
    setNotes([{ id: 0, from: 'tutor', text: t('tutor.intro') }])
  }, [lang, page, t])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: reducedMotion() ? 'auto' : 'smooth' })
  }, [notes, busy, open])

  useEffect(() => {
    if (phase === 'open') inputRef.current?.focus()
  }, [phase])

  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  const toggle = () => {
    window.clearTimeout(closeTimer.current)
    if (phase === 'open') {
      if (reducedMotion()) {
        setPhase('closed')
        return
      }
      setPhase('closing')
      closeTimer.current = window.setTimeout(() => setPhase('closed'), CLOSE_MS)
      return
    }
    setOpened(true)
    setPhase('open')
  }

  const send = (event: FormEvent) => {
    event.preventDefault()
    const message = draft.trim()
    if (!message || busy) return
    setDraft('')
    setBusy(true)
    setCodeSaved(false)
    const previous = previousExchange(notes)
    setNotes((current) => [...current, { id: current.length + 1, from: 'student', text: message }])
    void requestTutor(message, page, lang, previous, classCode).then((reply) => {
      setNotes((current) => [...current, { id: current.length + 1, from: 'tutor', text: reply.text, source: reply.source }])
      if (reply.gemini) setGemini(reply.gemini)
      if (reply.gemini === 'needs_code' || reply.gemini === 'wrong_code') setCodeOpen(true)
      setBusy(false)
    })
  }

  const saveCode = (event: FormEvent) => {
    event.preventDefault()
    const next = codeDraft.trim().slice(0, 64)
    setClassCode(next)
    setCodeDraft(next)
    writeCode(next)
    setCodeSaved(Boolean(next))
    if (next) setGemini(null)
  }

  const clearCode = () => {
    setClassCode('')
    setCodeDraft('')
    writeCode('')
    setCodeSaved(false)
  }

  const showCodeButton = gemini === 'needs_code' || gemini === 'wrong_code' || classCode.length > 0
  let codeMessage = ''
  if (codeSaved) codeMessage = t('tutor.codeSaved')
  else if (gemini === 'wrong_code') codeMessage = t('tutor.codeWrong')
  else if (gemini === 'needs_code') codeMessage = t('tutor.codeNeeded')

  return (
    <div className={`tutor-dock${open ? ' open' : ''}`}>
      {open ? (
        <section className={`tutor-panel ${phase}`} aria-label={t('tutor.title')}>
          <header className="tutor-head">
            <h2>
              <span className="tutor-dot" aria-hidden />
              {t('tutor.title')}
            </h2>
            <div className="tutor-head-actions">
              {showCodeButton ? (
                <button
                  type="button"
                  className={`tutor-ghost${codeOpen ? ' on' : ''}`}
                  aria-expanded={codeOpen}
                  onClick={() => setCodeOpen((value) => !value)}
                >
                  {t('tutor.code')}
                </button>
              ) : null}
              <button type="button" className="tutor-close" onClick={toggle}>
                {t('tutor.close')}
              </button>
            </div>
          </header>
          {codeOpen ? (
            <form className="tutor-code" onSubmit={saveCode}>
              {codeMessage ? <p className={`tutor-code-note${gemini === 'wrong_code' && !codeSaved ? ' warn' : ''}`}>{codeMessage}</p> : null}
              <div className="tutor-code-row">
                <label className="sr-only" htmlFor="tutor-code">
                  {t('tutor.code')}
                </label>
                <input
                  id="tutor-code"
                  value={codeDraft}
                  onChange={(event) => setCodeDraft(event.target.value)}
                  placeholder={t('tutor.codeHint')}
                  autoComplete="off"
                  maxLength={64}
                />
                <button type="submit">{t('tutor.codeSave')}</button>
                {classCode ? (
                  <button type="button" className="tutor-ghost" onClick={clearCode}>
                    {t('tutor.codeClear')}
                  </button>
                ) : null}
              </div>
            </form>
          ) : null}
          <div className="tutor-log" ref={listRef} role="log" aria-live="polite">
            {notes.map((note) => (
              <div key={note.id} className={`tutor-note ${note.from}`}>
                <p>{note.text}</p>
                {note.from === 'tutor' && (note.source === 'model' || note.source === 'notes') ? (
                  <span className={`tutor-source ${note.source}`}>
                    {note.source === 'model' ? t('tutor.fromGemini') : t('tutor.fromNotes')}
                  </span>
                ) : null}
              </div>
            ))}
            {busy ? (
              <div className="tutor-note tutor tutor-typing">
                <span className="sr-only">{t('tutor.thinking')}</span>
                <span className="typing-dot" aria-hidden />
                <span className="typing-dot" aria-hidden />
                <span className="typing-dot" aria-hidden />
              </div>
            ) : null}
          </div>
          <form className="tutor-form" onSubmit={send}>
            <label className="sr-only" htmlFor="tutor-question">
              {t('tutor.placeholder')}
            </label>
            <input
              id="tutor-question"
              ref={inputRef}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={t('tutor.placeholder')}
              autoComplete="off"
              maxLength={600}
              disabled={busy}
            />
            <button type="submit" disabled={busy || draft.trim().length === 0}>
              {t('tutor.send')}
            </button>
          </form>
        </section>
      ) : null}
      <button
        type="button"
        className={`tutor-launch${open ? ' is-open' : ''}${opened ? '' : ' fresh'}`}
        aria-expanded={phase === 'open'}
        onClick={toggle}
      >
        <span className="tutor-launch-icon" aria-hidden>
          {open ? '×' : '?'}
        </span>
        <span className="tutor-launch-label">{phase === 'open' ? t('tutor.close') : t('tutor.open')}</span>
      </button>
    </div>
  )
}

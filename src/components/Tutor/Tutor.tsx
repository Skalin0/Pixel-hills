import { FormEvent, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useI18n } from '../../i18n/LanguageContext'
import { tutorAnswer, tutorPage } from '../../tutor/answer'
import './tutor.css'

interface Note {
  id: number
  from: 'tutor' | 'student'
  text: string
}

export default function Tutor() {
  const { lang, t } = useI18n()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [notes, setNotes] = useState<Note[]>([])
  const [busy, setBusy] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const page = tutorPage(location.pathname)

  useEffect(() => {
    setNotes([{ id: 0, from: 'tutor', text: t('tutor.intro') }])
  }, [lang, page, t])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [notes, open])

  const send = (event: FormEvent) => {
    event.preventDefault()
    const message = draft.trim()
    if (!message || busy) return
    setDraft('')
    setBusy(true)
    setNotes((current) => [...current, { id: current.length + 1, from: 'student', text: message }])
    void tutorAnswer(message, page, lang).then((reply) => {
      setNotes((current) => [...current, { id: current.length + 1, from: 'tutor', text: reply }])
      setBusy(false)
    })
  }

  return (
    <div className={`tutor-dock${open ? ' open' : ''}`}>
      {open ? (
        <section className="tutor-panel" aria-label={t('tutor.title')}>
          <header className="tutor-head">
            <h2>{t('tutor.title')}</h2>
            <button type="button" className="tutor-close" onClick={() => setOpen(false)}>
              {t('tutor.close')}
            </button>
          </header>
          <div className="tutor-log" ref={listRef}>
            {notes.map((note) => (
              <p key={note.id} className={`tutor-note ${note.from}`}>
                {note.text}
              </p>
            ))}
            {busy ? <p className="tutor-note tutor">{t('tutor.thinking')}</p> : null}
          </div>
          <form className="tutor-form" onSubmit={send}>
            <label className="sr-only" htmlFor="tutor-question">
              {t('tutor.placeholder')}
            </label>
            <input
              id="tutor-question"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={t('tutor.placeholder')}
              autoComplete="off"
              disabled={busy}
            />
            <button type="submit" disabled={busy}>
              {t('tutor.send')}
            </button>
          </form>
        </section>
      ) : null}
      <button type="button" className="tutor-launch" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        {open ? t('tutor.close') : t('tutor.open')}
      </button>
    </div>
  )
}

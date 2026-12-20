import { FormEvent, useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { useI18n } from '../../i18n/LanguageContext'
import type { MessageKey } from '../../i18n/locales/en'
import { fetchSurvey, submitSurvey, type ReadySurvey, type SurveyItem } from '../../survey/api'
import { ProgressButton } from '../../components/motion/ProgressButton'
import './survey.css'

const SECTION_KEY: Record<SurveyItem['section'], MessageKey> = {
  sus: 'survey.sus',
  experience: 'survey.experience',
  materials: 'survey.materials',
  comment: 'survey.comment',
}

export default function Survey() {
  const { user, study, reloadStudy } = useAuth()
  const { t } = useI18n()
  const [view, setView] = useState<
    | ReadySurvey
    | { state: 'locked'; form: string }
    | { state: 'submitted'; form: string }
    | null
  >(null)
  const [answers, setAnswers] = useState<Record<string, number | string>>({})
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const participantId = study.participant?.id ?? ''

  useEffect(() => {
    if (user?.role !== 'student') return
    let active = true
    fetchSurvey()
      .then((next) => {
        if (!active) return
        setView(next)
        if (next.state !== 'ready' || !participantId) return
        const saved = sessionStorage.getItem(`ph_survey_draft_${participantId}`)
        if (!saved) return
        const parsed = JSON.parse(saved) as unknown
        if (typeof parsed !== 'object' || parsed === null) return
        const restored: Record<string, number | string> = {}
        for (const item of next.items) {
          const value = (parsed as Record<string, unknown>)[item.id]
          if (item.kind === 'likert' && typeof value === 'number') restored[item.id] = value
          if (item.kind === 'text' && typeof value === 'string') restored[item.id] = value
        }
        setAnswers(restored)
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'The survey could not be loaded.')
      })
    return () => {
      active = false
    }
  }, [user, participantId])

  const choose = (id: string, value: number | string) => {
    setAnswers((current) => {
      const next = { ...current, [id]: value }
      if (participantId) sessionStorage.setItem(`ph_survey_draft_${participantId}`, JSON.stringify(next))
      return next
    })
  }

  if (user?.role !== 'student') {
    return (
      <div className="survey-page">
        <h1>{t('survey.title')}</h1>
        <p className="survey-lead">{t('survey.studentsOnly')}</p>
      </div>
    )
  }

  if (error && !view) {
    return (
      <div className="survey-page">
        <p className="form-error">{error}</p>
      </div>
    )
  }

  if (!view) {
    return (
      <div className="survey-page">
        <p className="survey-lead">{t('survey.loading')}</p>
      </div>
    )
  }

  if (view.state === 'locked') {
    return (
      <div className="survey-page">
        <h1>{t('survey.title')}</h1>
        <p className="survey-lead">{t('survey.locked')}</p>
      </div>
    )
  }

  if (view.state === 'submitted') {
    return (
      <div className="survey-page">
        <section className="survey-item">
          <h1>{t('test.done')}</h1>
          <p className="survey-lead">{t('survey.thanks')}</p>
        </section>
      </div>
    )
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    void submitSurvey(answers)
      .then(async () => {
        sessionStorage.removeItem(`ph_survey_draft_${participantId}`)
        await reloadStudy()
        setView({ state: 'submitted', form: view.form })
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'The survey could not be submitted.')
        setBusy(false)
      })
  }

  const required = view.items.filter((item) => item.kind === 'likert')
  const complete = required.every((item) => typeof answers[item.id] === 'number')
  let lastSection = ''

  return (
    <form className="survey-page" onSubmit={submit}>
      <h1>{view.title}</h1>
      <p className="survey-lead">{view.intro}</p>
      {view.items.map((item, index) => {
        const showSection = item.section !== lastSection
        lastSection = item.section
        const selected = answers[item.id]
        const selectedLabel = view.likert.find((choice) => choice.value === selected)?.label
        return (
          <div key={item.id}>
            {showSection && <p className="survey-section-label">{t(SECTION_KEY[item.section])}</p>}
            <fieldset className="survey-item">
              <legend>
                {index + 1}. {item.prompt}
              </legend>
              {item.kind === 'likert' ? (
                <>
                  <div className="likert-row" role="radiogroup" aria-label={item.prompt}>
                    {view.likert.map((choice) => (
                      <label key={choice.value} className={selected === choice.value ? 'likert-option selected' : 'likert-option'}>
                        <input
                          type="radio"
                          name={item.id}
                          value={choice.value}
                          checked={selected === choice.value}
                          aria-label={choice.label}
                          onChange={() => choose(item.id, choice.value)}
                        />
                        {choice.value}
                      </label>
                    ))}
                  </div>
                  <p className="likert-current">
                    {typeof selected === 'number' && selectedLabel ? `${selected} · ${selectedLabel}` : t('survey.choose')}
                  </p>
                </>
              ) : (
                <textarea
                  className="survey-comment"
                  maxLength={1000}
                  value={typeof selected === 'string' ? selected : ''}
                  aria-label={item.prompt}
                  onChange={(event) => choose(item.id, event.target.value)}
                />
              )}
            </fieldset>
          </div>
        )
      })}
      {error && <p className="form-error">{error}</p>}
      <ProgressButton type="submit" className="auth-submit" busy={busy} disabled={!complete}>
        {t('survey.submit')}
      </ProgressButton>
    </form>
  )
}

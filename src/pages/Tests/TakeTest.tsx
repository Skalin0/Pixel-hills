import { useEffect, useState } from 'react'
import { ProgressButton } from '../../components/motion/ProgressButton'
import { Link, useParams } from 'react-router-dom'
import { ApiError } from '../../api/client'
import { useI18n } from '../../i18n/LanguageContext'
import {
  cacheOpenAttempt,
  clearDraft,
  dropSubmission,
  enqueueSubmission,
  readCachedAttempt,
  readDraft,
  readSubmissions,
  submissionSettled,
  syncPendingSubmissions,
  writeDraft,
  type CachedAttempt,
} from '../../study/submissionQueue'
import { fetchAttempt, saveAnswer, submitTest, type OpenAttempt } from '../../tests/api'
import './tests.css'

export default function TakeTest() {
  const { attemptId = '' } = useParams()
  const { t } = useI18n()
  const [attempt, setAttempt] = useState<OpenAttempt | CachedAttempt | null>(null)
  const [closed, setClosed] = useState<{ kind: string; score?: number; max?: number; queued?: boolean } | null>(null)
  const [selections, setSelections] = useState<Record<string, number>>({})
  const [index, setIndex] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    // Send any earlier copy first, so a refresh does not open a test the phone already finished.
    void syncPendingSubmissions().finally(() => {
      if (!active) return
      fetchAttempt(attemptId)
        .then((view) => {
          if (!active) return
          if (view.submitted) {
            clearDraft(attemptId)
            setClosed({ kind: view.kind, score: view.score, max: view.max })
            return
          }
          if (readSubmissions().some((item) => item.attemptId === attemptId)) {
            setClosed({ kind: view.kind, queued: true })
            return
          }
          cacheOpenAttempt({
            id: view.id,
            kind: view.kind,
            questions: view.questions.map((question) => ({
              id: question.id,
              prompt: question.prompt,
              choices: question.choices.map((choice) => ({ position: choice.position, text: choice.text })),
            })),
          })
          setAttempt(view)
          const saved: Record<string, number> = {}
          for (const answer of view.answers) saved[answer.questionId] = answer.choicePosition
          setSelections({ ...saved, ...readDraft(attemptId) })
        })
        .catch((err: unknown) => {
          if (!active) return
          if (readSubmissions().some((item) => item.attemptId === attemptId)) {
            setClosed({ kind: 'practice', queued: true })
            return
          }
          const cached = readCachedAttempt(attemptId)
          if (cached) {
            setAttempt(cached)
            setSelections(readDraft(attemptId))
            return
          }
          setError(err instanceof Error ? err.message : 'The test could not be loaded.')
        })
    })
    return () => {
      active = false
    }
  }, [attemptId])

  useEffect(() => {
    if (!closed?.queued) return
    const onOnline = () => {
      void syncPendingSubmissions().then(() => fetchAttempt(attemptId)).then((view) => {
        if (view.submitted) {
          clearDraft(attemptId)
          setClosed({ kind: view.kind, score: view.score, max: view.max })
        }
      }).catch(() => {
        // Stay on the saved-on-this-phone message until a later try succeeds.
      })
    }
    window.addEventListener('online', onOnline)
    return () => window.removeEventListener('online', onOnline)
  }, [attemptId, closed?.queued])

  if (error) {
    return (
      <div className="tests-page">
        <p className="form-error">{error}</p>
        <Link to="/tests">{t('test.back')}</Link>
      </div>
    )
  }

  if (closed) {
    return (
      <div className="tests-page">
        <section className="test-card">
          <h1>{closed.queued ? t('test.saved') : closed.kind === 'practice' ? t('test.practice') : t('test.done')}</h1>
          {closed.queued ? (
            <p>{t('test.queued')}</p>
          ) : closed.kind === 'practice' && closed.score !== undefined && closed.max !== undefined ? (
            <p>{t('test.score', { score: closed.score, max: closed.max })}</p>
          ) : (
            <p>{t('test.submitted')}</p>
          )}
          <Link to="/tests">{t('test.back')}</Link>
        </section>
      </div>
    )
  }

  if (!attempt) {
    return (
      <div className="tests-page">
        <p className="tests-lead">{t('test.loading')}</p>
      </div>
    )
  }

  const question = attempt.questions[index]
  if (!question) {
    return (
      <div className="tests-page">
        <p className="form-error">This test has no questions.</p>
      </div>
    )
  }
  const selected = selections[question.id]
  const answeredCount = attempt.questions.filter((item) => selections[item.id] !== undefined).length
  const last = index === attempt.questions.length - 1

  const choose = (position: number) => {
    setSelections((current) => {
      const next = { ...current, [question.id]: position }
      writeDraft(attempt.id, next)
      return next
    })
    setError(null)
    void saveAnswer(attempt.id, question.id, position).catch((err: unknown) => {
      if (err instanceof ApiError && err.status === 0) {
        setNotice(t('test.savedOffline'))
        return
      }
      setNotice(null)
      setError(err instanceof Error ? err.message : 'The answer could not be saved.')
    })
  }

  const finish = () => {
    setBusy(true)
    setError(null)
    const answers = attempt.questions
      .map((item) => ({
        questionId: item.id,
        choicePosition: selections[item.id] ?? -1,
      }))
      .filter((item) => item.choicePosition >= 0)
    void submitTest(attempt.id, answers)
      .then((result) => {
        dropSubmission(attempt.id)
        clearDraft(attempt.id)
        setClosed({ kind: attempt.kind, score: result.score, max: result.max })
      })
      .catch((err: unknown) => {
        if (err instanceof ApiError && err.status === 0) {
          // One saved copy. A later reconnect sends it once; it does not start a new test.
          enqueueSubmission(attempt.id, answers)
          setClosed({ kind: attempt.kind, queued: true })
          return
        }
        if (err instanceof ApiError && submissionSettled(err.status, err.code)) {
          dropSubmission(attempt.id)
          clearDraft(attempt.id)
          setClosed({ kind: attempt.kind })
          return
        }
        setError(err instanceof Error ? err.message : 'The test could not be submitted.')
        setBusy(false)
      })
  }

  return (
    <div className="tests-page">
      <p className="question-progress">
        {t('test.question', { n: index + 1, total: attempt.questions.length, answered: answeredCount })}
      </p>
      <section className="question-card">
        <h1>{question.prompt}</h1>
        <div className="choice-list" role="radiogroup" aria-label={t('test.choices')}>
          {question.choices.map((choice) => (
            <button
              key={choice.position}
              type="button"
              role="radio"
              className="choice-btn"
              aria-checked={selected === choice.position}
              onClick={() => choose(choice.position)}
            >
              {choice.text}
            </button>
          ))}
        </div>
        {notice && !error && <p className="form-note">{notice}</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="question-nav">
          <button
            type="button"
            className="text-btn"
            disabled={index === 0}
            onClick={() => setIndex((current) => current - 1)}
          >
            {t('test.backBtn')}
          </button>
          {last ? (
            <ProgressButton
              type="button"
              className="auth-submit"
              busy={busy}
              disabled={answeredCount !== attempt.questions.length}
              onClick={finish}
            >
              {t('test.submit')}
            </ProgressButton>
          ) : (
            <button type="button" className="auth-submit" onClick={() => setIndex((current) => current + 1)}>
              {t('test.next')}
            </button>
          )}
        </div>
      </section>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { useI18n } from '../../i18n/LanguageContext'
import type { QuestionTopic } from '../../../shared/domain'
import { fetchTestStatus, startTest, type TestStatus } from '../../tests/api'
import './tests.css'

export default function Tests() {
  const { user } = useAuth()
  const { t } = useI18n()
  const navigate = useNavigate()
  const [status, setStatus] = useState<TestStatus | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [topic, setTopic] = useState<QuestionTopic | ''>('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (user?.role !== 'student') return
    let active = true
    fetchTestStatus()
      .then((next) => {
        if (active) setStatus(next)
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'The tests could not be loaded.')
      })
    return () => {
      active = false
    }
  }, [user])

  const open = (kind: 'pre' | 'post' | 'practice') => {
    setBusy(true)
    setError(null)
    const request = kind === 'practice' ? startTest('practice', topic || undefined) : startTest(kind)
    void request
      .then((attemptId) => navigate(`/tests/${attemptId}`))
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'The test could not be started.')
        setBusy(false)
      })
  }

  if (user?.role !== 'student') {
    return (
      <div className="tests-page">
        <h1>{t('tests.heading')}</h1>
        <p className="tests-lead">{t('tests.studentsOnly')}</p>
      </div>
    )
  }

  return (
    <div className="tests-page">
      <h1>{t('tests.heading')}</h1>
      <p className="tests-lead">{t('tests.lead')}</p>
      {error && <p className="form-error">{error}</p>}
      {!status ? (
        <p className="tests-lead">{t('tests.loading')}</p>
      ) : (
        <>
          <TestCard
            title={t('tests.pre')}
            detail={t('tests.preDetail', { count: status.allQuestionCount })}
            state={status.pre.state}
            busy={busy}
            onStart={() => open('pre')}
          />
          <TestCard
            title={t('tests.post')}
            detail={t('tests.postDetail')}
            state={status.post.state}
            busy={busy}
            onStart={() => open('post')}
          />
          <section className="test-card">
            <h2>{t('tests.practice')}</h2>
            <p>{t('tests.practiceHelp')}</p>
            <div className="test-actions">
              <select
                aria-label={t('tests.topic')}
                value={topic}
                onChange={(event) => setTopic(event.target.value as QuestionTopic | '')}
              >
                <option value="">{t('tests.allTopics', { count: status.allQuestionCount })}</option>
                {status.practiceTopics.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label} ({item.questionCount})
                  </option>
                ))}
              </select>
              <button type="button" className="auth-submit" disabled={busy} onClick={() => open('practice')}>
                {t('tests.startPractice')}
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  )
}

function TestCard({
  title,
  detail,
  state,
  busy,
  onStart,
}: {
  title: string
  detail: string
  state: string
  busy: boolean
  onStart: () => void
}) {
  const { t } = useI18n()
  const label =
    state === 'locked'
      ? t('tests.locked')
      : state === 'submitted'
        ? t('tests.submitted')
        : state === 'in_progress'
          ? t('tests.continue')
          : t('tests.start')
  return (
    <section className="test-card">
      <h2>{title}</h2>
      <p>{detail}</p>
      {state === 'submitted' ? (
        <p>{t('tests.submittedNote')}</p>
      ) : (
        <button type="button" className="auth-submit" disabled={busy || state === 'locked'} onClick={onStart}>
          {label}
        </button>
      )}
    </section>
  )
}

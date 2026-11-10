import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import type { QuestionTopic } from '../../../shared/domain'
import { fetchTestStatus, startTest, type TestStatus } from '../../tests/api'
import './tests.css'

export default function Tests() {
  const { user } = useAuth()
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
        <h1>Study tests</h1>
        <p className="tests-lead">These tests are for students who have joined the study.</p>
      </div>
    )
  }

  return (
    <div className="tests-page">
      <h1>Study tests</h1>
      <p className="tests-lead">
        The pre-test and the post-test use the same questions. You can submit each of them once. The post-test
        opens after the pre-test is submitted. Practice can be repeated, and only practice shows a score.
      </p>
      {error && <p className="form-error">{error}</p>}
      {!status ? (
        <p className="tests-lead">Loading tests…</p>
      ) : (
        <>
          <TestCard
            title="Pre-test"
            detail={`${status.allQuestionCount} questions. One attempt.`}
            state={status.pre.state}
            busy={busy}
            onStart={() => open('pre')}
          />
          <TestCard
            title="Post-test"
            detail="Same questions as the pre-test, in a new order. One attempt."
            state={status.post.state}
            busy={busy}
            onStart={() => open('post')}
          />
          <section className="test-card">
            <h2>Practice</h2>
            <p>Optional. You can take it more than once. Your score is shown at the end. The answers are not.</p>
            <div className="test-actions">
              <select
                aria-label="Practice topic"
                value={topic}
                onChange={(event) => setTopic(event.target.value as QuestionTopic | '')}
              >
                <option value="">All topics ({status.allQuestionCount})</option>
                {status.practiceTopics.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label} ({item.questionCount})
                  </option>
                ))}
              </select>
              <button type="button" className="auth-submit" disabled={busy} onClick={() => open('practice')}>
                Start practice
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
  const label =
    state === 'locked'
      ? 'Locked'
      : state === 'submitted'
        ? 'Submitted'
        : state === 'in_progress'
          ? 'Continue'
          : 'Start'
  return (
    <section className="test-card">
      <h2>{title}</h2>
      <p>{detail}</p>
      {state === 'submitted' ? (
        <p>Submitted. Your answers are not shown.</p>
      ) : (
        <button type="button" className="auth-submit" disabled={busy || state === 'locked'} onClick={onStart}>
          {label}
        </button>
      )}
    </section>
  )
}

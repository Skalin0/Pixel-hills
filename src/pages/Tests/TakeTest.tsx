import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchAttempt, saveAnswer, submitTest, type OpenAttempt } from '../../tests/api'
import './tests.css'

export default function TakeTest() {
  const { attemptId = '' } = useParams()
  const [attempt, setAttempt] = useState<OpenAttempt | null>(null)
  const [closed, setClosed] = useState<{ kind: string; score?: number; max?: number } | null>(null)
  const [selections, setSelections] = useState<Record<string, number>>({})
  const [index, setIndex] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    fetchAttempt(attemptId)
      .then((view) => {
        if (!active) return
        if (view.submitted) {
          setClosed({ kind: view.kind, score: view.score, max: view.max })
          return
        }
        setAttempt(view)
        const saved: Record<string, number> = {}
        for (const answer of view.answers) saved[answer.questionId] = answer.choicePosition
        setSelections(saved)
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'The test could not be loaded.')
      })
    return () => {
      active = false
    }
  }, [attemptId])

  if (error) {
    return (
      <div className="tests-page">
        <p className="form-error">{error}</p>
        <Link to="/tests">Back to tests</Link>
      </div>
    )
  }

  if (closed) {
    return (
      <div className="tests-page">
        <section className="test-card">
          <h1>{closed.kind === 'practice' ? 'Practice submitted' : 'Submitted'}</h1>
          {closed.kind === 'practice' && closed.score !== undefined && closed.max !== undefined ? (
            <p>
              You scored {closed.score} out of {closed.max}. The correct answers are not shown.
            </p>
          ) : (
            <p>Your responses have been submitted. The questions and answers are not shown.</p>
          )}
          <Link to="/tests">Back to tests</Link>
        </section>
      </div>
    )
  }

  if (!attempt) {
    return (
      <div className="tests-page">
        <p className="tests-lead">Loading the test…</p>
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
    setSelections((current) => ({ ...current, [question.id]: position }))
    setError(null)
    void saveAnswer(attempt.id, question.id, position).catch((err: unknown) => {
      setError(err instanceof Error ? err.message : 'The answer could not be saved.')
    })
  }

  const finish = () => {
    setBusy(true)
    setError(null)
    const answers = attempt.questions.map((item) => ({
      questionId: item.id,
      choicePosition: selections[item.id] ?? -1,
    }))
    void submitTest(attempt.id, answers)
      .then((result) => {
        setClosed({ kind: attempt.kind, score: result.score, max: result.max })
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'The test could not be submitted.')
        setBusy(false)
      })
  }

  return (
    <div className="tests-page">
      <p className="question-progress">
        Question {index + 1} of {attempt.questions.length}. {answeredCount} answered.
      </p>
      <section className="question-card">
        <h1>{question.prompt}</h1>
        <div className="choice-list" role="radiogroup" aria-label="Choices">
          {question.choices.map((choice) => (
            <button
              key={choice.position}
              type="button"
              className="choice-btn"
              aria-pressed={selected === choice.position}
              onClick={() => choose(choice.position)}
            >
              {choice.text}
            </button>
          ))}
        </div>
        {error && <p className="form-error">{error}</p>}
        <div className="question-nav">
          <button
            type="button"
            className="text-btn"
            disabled={index === 0}
            onClick={() => setIndex((current) => current - 1)}
          >
            Back
          </button>
          {last ? (
            <button
              type="button"
              className="auth-submit"
              disabled={busy || answeredCount !== attempt.questions.length}
              onClick={finish}
            >
              Submit
            </button>
          ) : (
            <button type="button" className="auth-submit" onClick={() => setIndex((current) => current + 1)}>
              Next
            </button>
          )}
        </div>
      </section>
    </div>
  )
}

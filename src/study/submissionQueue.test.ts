import { describe, expect, it } from 'vitest'
import { submissionSettled, upsertSubmission, type PendingSubmission } from './submissionQueue'

const sample = (attemptId: string, choice: number): PendingSubmission => ({
  attemptId,
  queuedAt: 1,
  answers: [{ questionId: 'q1', choicePosition: choice }],
})

describe('quiz submission queue', () => {
  it('keeps one submission per attempt and replaces the answers', () => {
    const first = upsertSubmission([], sample('attempt-1', 0))
    const second = upsertSubmission(first, sample('attempt-1', 2))
    expect(second).toHaveLength(1)
    expect(second[0]?.answers[0]?.choicePosition).toBe(2)
  })

  it('does not treat a stored submit as a reason to send the test twice', () => {
    expect(submissionSettled(200, null)).toBe(true)
    expect(submissionSettled(409, 'already_submitted')).toBe(true)
    expect(submissionSettled(0, null)).toBe(false)
    expect(submissionSettled(500, null)).toBe(false)
    expect(submissionSettled(409, 'other')).toBe(false)
  })
})

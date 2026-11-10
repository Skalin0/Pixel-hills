import { describe, expect, it } from 'vitest'
import { buildAttemptOrder, scoreAnswers, type ScorableQuestion } from './scoring.ts'

const questions: ScorableQuestion[] = [
  { id: 'a', choices: ['a0', 'a1', 'a2'], correctIndex: 1 },
  { id: 'b', choices: ['b0', 'b1'], correctIndex: 0 },
  { id: 'c', choices: ['c0', 'c1', 'c2', 'c3'], correctIndex: 3 },
]

describe('scoring and shuffle', () => {
  it('repeats the same order for the same seed', () => {
    const first = buildAttemptOrder(questions, 'seed-one')
    const second = buildAttemptOrder(questions, 'seed-one')
    expect(second).toEqual(first)
    expect(first.questionIds).toHaveLength(3)
    expect(new Set(first.questionIds)).toEqual(new Set(['a', 'b', 'c']))
    expect(first.optionOrders.a?.slice().sort()).toEqual([0, 1, 2])
  })

  it('scores from the shuffled position, not the original order', () => {
    const order = buildAttemptOrder(questions, 'seed-two')
    const responses = questions.map((question) => {
      const positions = order.optionOrders[question.id] ?? []
      return {
        questionId: question.id,
        choicePosition: positions.indexOf(question.correctIndex),
      }
    })
    const scored = scoreAnswers(questions, order.optionOrders, responses)
    expect(scored).toMatchObject({ score: 3, max: 3 })

    const wrong = scoreAnswers(
      questions,
      order.optionOrders,
      questions.map((question) => ({
        questionId: question.id,
        choicePosition: ((order.optionOrders[question.id]?.indexOf(question.correctIndex) ?? 0) + 1) %
          (order.optionOrders[question.id]?.length ?? 1),
      })),
    )
    expect(wrong.score).toBe(0)
  })

  it('rejects a partial answer set', () => {
    const order = buildAttemptOrder(questions, 'seed-three')
    expect(() =>
      scoreAnswers(questions, order.optionOrders, [{ questionId: 'a', choicePosition: 0 }]),
    ).toThrow(/every question/i)
  })

  it('counts only the correct choices and refuses a repeated or unknown question', () => {
    const order = buildAttemptOrder(questions, 'seed-four')
    const correct = (id: string) => {
      const positions = order.optionOrders[id] ?? []
      const question = questions.find((item) => item.id === id)
      return positions.indexOf(question?.correctIndex ?? -1)
    }
    const mixed = scoreAnswers(questions, order.optionOrders, [
      { questionId: 'a', choicePosition: correct('a') },
      { questionId: 'b', choicePosition: (correct('b') + 1) % 2 },
      { questionId: 'c', choicePosition: correct('c') },
    ])
    expect(mixed).toMatchObject({ score: 2, max: 3 })

    expect(() =>
      scoreAnswers(questions, order.optionOrders, [
        { questionId: 'a', choicePosition: 0 },
        { questionId: 'a', choicePosition: 1 },
        { questionId: 'b', choicePosition: 0 },
      ]),
    ).toThrow(/only once/i)
    expect(() =>
      scoreAnswers(questions, order.optionOrders, [
        { questionId: 'missing', choicePosition: 0 },
        { questionId: 'a', choicePosition: 0 },
        { questionId: 'b', choicePosition: 0 },
      ]),
    ).toThrow(/not part of this attempt/i)
    expect(() =>
      scoreAnswers(questions, order.optionOrders, questions.map((question) => ({ questionId: question.id, choicePosition: 99 }))),
    ).toThrow(/shown options/i)
  })
})

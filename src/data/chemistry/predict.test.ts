import { describe, expect, it } from 'vitest'
import { PREDICT_QUESTIONS, choiceIsCorrect } from './predict'

describe('reaction challenges', () => {
  it('points each question at one of its own choices', () => {
    for (const question of PREDICT_QUESTIONS) {
      expect(question.choices.some((choice) => choice.id === question.answer)).toBe(true)
      expect(choiceIsCorrect(question, question.answer)).toBe(true)
      expect(choiceIsCorrect(question, 'not-a-choice')).toBe(false)
    }
  })

  it('teaches that copper does not release hydrogen from dilute acid', () => {
    const copper = PREDICT_QUESTIONS.find((question) => question.id === 'copper-acid')
    expect(copper?.answer).toBe('none')
  })
})

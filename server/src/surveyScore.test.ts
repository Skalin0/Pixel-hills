import { describe, expect, it } from 'vitest'
import { susScore } from './surveyScore.ts'

describe('System Usability Scale score', () => {
  it('scores the best, worst, and neutral patterns', () => {
    expect(susScore([5, 1, 5, 1, 5, 1, 5, 1, 5, 1])).toBe(100)
    expect(susScore([1, 5, 1, 5, 1, 5, 1, 5, 1, 5])).toBe(0)
    expect(susScore([3, 3, 3, 3, 3, 3, 3, 3, 3, 3])).toBe(50)
    expect(susScore([5, 5, 5, 5, 5, 5, 5, 5, 5, 5])).toBe(50)
    expect(susScore([1, 1, 1, 1, 1, 1, 1, 1, 1, 1])).toBe(50)
  })

  it('rejects a partial scale', () => {
    expect(() => susScore([5, 1, 5])).toThrow(/10 items/)
  })
})

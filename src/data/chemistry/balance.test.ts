import { describe, expect, it } from 'vitest'
import { BALANCE_PUZZLES, elementOrder, equationBalanced, gcd, isSimplest, sideCounts } from './balance'

describe('equation balancing', () => {
  it('accepts every published solution, including a multiple', () => {
    for (const puzzle of BALANCE_PUZZLES) {
      expect(equationBalanced(puzzle, puzzle.solution)).toBe(true)
      expect(isSimplest(puzzle.solution)).toBe(true)
      expect(equationBalanced(puzzle, puzzle.solution.map((n) => n * 2))).toBe(true)
    }
  })

  it('rejects the unbalanced starting numbers for water', () => {
    const water = BALANCE_PUZZLES[0]
    expect(equationBalanced(water, [1, 1, 1])).toBe(false)
    expect(equationBalanced(water, [2, 1, 2])).toBe(true)
    expect(isSimplest([4, 2, 4])).toBe(false)
    expect(gcd([4, 2, 4])).toBe(2)
  })

  it('counts atoms with coefficients', () => {
    expect(sideCounts(['H2', 'O2'], [2, 1])).toEqual({ H: 4, O: 2 })
    expect(elementOrder(['CH4', 'O2', 'CO2', 'H2O'])).toEqual(['C', 'H', 'O'])
  })
})

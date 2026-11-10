import { describe, expect, it } from 'vitest'
import { formulaKey, getCompoundReaction } from './compounds'

describe('getCompoundReaction', () => {
  it('finds sulfuric acid neutralising sodium hydroxide in either order', () => {
    const forward = getCompoundReaction('H2SO4', 'NaOH')
    const reverse = getCompoundReaction('NaOH', 'H2SO4')
    expect(forward?.productFormula).toBe('Na2SO4')
    expect(forward?.kind).toBe('neutralisation')
    expect(reverse).toBe(forward)
    expect(forward?.equation).toContain('H\u2082SO\u2084')
  })

  it('finds zinc displacing copper from copper sulfate', () => {
    const reaction = getCompoundReaction('Zn', 'CuSO4')
    expect(reaction?.kind).toBe('displacement')
    expect(reaction?.productFormula).toBe('Cu')
  })

  it('returns nothing for a pair that is not in the school list', () => {
    expect(getCompoundReaction('H2SO4', 'H2SO4')).toBeUndefined()
    expect(getCompoundReaction('NaCl', 'H2O')).toBeUndefined()
  })

  it('builds the same key whichever formula is written first', () => {
    expect(formulaKey('Ca(OH)2', 'CO2')).toBe(formulaKey('CO2', 'Ca(OH)2'))
  })
})

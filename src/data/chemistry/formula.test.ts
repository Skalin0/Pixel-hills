import { describe, expect, it } from 'vitest'
import { addCounts, formulaParts, hillOrder, parseFormula, scaleCounts } from './formula'

describe('parseFormula', () => {
  it('counts atoms in simple formulas', () => {
    expect(parseFormula('H2O')).toEqual({ H: 2, O: 1 })
    expect(parseFormula('NaCl')).toEqual({ Na: 1, Cl: 1 })
    expect(parseFormula('O2')).toEqual({ O: 2 })
    expect(parseFormula('Fe')).toEqual({ Fe: 1 })
  })

  it('adds up an element that appears twice', () => {
    expect(parseFormula('C2H5OH')).toEqual({ C: 2, H: 6, O: 1 })
    expect(parseFormula('CH3COOH')).toEqual({ C: 2, H: 4, O: 2 })
  })

  it('multiplies groups in brackets', () => {
    expect(parseFormula('Ca(OH)2')).toEqual({ Ca: 1, O: 2, H: 2 })
    expect(parseFormula('Al2(SO4)3')).toEqual({ Al: 2, S: 3, O: 12 })
    expect(parseFormula('Ca(NO3)2')).toEqual({ Ca: 1, N: 2, O: 6 })
    expect(parseFormula('K4[Fe(CN)6]')).toEqual({ K: 4, Fe: 1, C: 6, N: 6 })
  })

  it('reads two-digit counts, hydrates and state symbols', () => {
    expect(parseFormula('C6H12O6')).toEqual({ C: 6, H: 12, O: 6 })
    expect(parseFormula('CuSO4·5H2O')).toEqual({ Cu: 1, S: 1, O: 9, H: 10 })
    expect(parseFormula('AgCl(s)')).toEqual({ Ag: 1, Cl: 1 })
    expect(parseFormula('NaCl(aq)')).toEqual({ Na: 1, Cl: 1 })
  })

  it('rejects broken formulas', () => {
    expect(() => parseFormula('')).toThrow()
    expect(() => parseFormula('Ca(OH')).toThrow()
    expect(() => parseFormula('CaOH)2')).toThrow()
    expect(() => parseFormula('h2o')).toThrow()
    expect(() => parseFormula('H0')).toThrow()
    expect(() => parseFormula('Ca(OH]2')).toThrow()
  })
})

describe('count helpers', () => {
  it('scales and adds counts', () => {
    expect(scaleCounts({ H: 2, O: 1 }, 3)).toEqual({ H: 6, O: 3 })
    expect(addCounts({ H: 2 }, { H: 1, Cl: 1 })).toEqual({ H: 3, Cl: 1 })
  })

  it('orders elements the Hill way', () => {
    expect(hillOrder(parseFormula('C2H5OH'))).toEqual(['C', 'H', 'O'])
    expect(hillOrder(parseFormula('C8H10N4O2'))).toEqual(['C', 'H', 'N', 'O'])
    expect(hillOrder(parseFormula('H2SO4'))).toEqual(['H', 'O', 'S'])
    expect(hillOrder(parseFormula('NaCl'))).toEqual(['Cl', 'Na'])
  })
})

describe('formulaParts', () => {
  it('marks counts as subscripts but leaves coefficients and state symbols alone', () => {
    expect(formulaParts('Al2(SO4)3')).toEqual([
      { text: 'Al', sub: false },
      { text: '2', sub: true },
      { text: '(SO', sub: false },
      { text: '4', sub: true },
      { text: ')', sub: false },
      { text: '3', sub: true },
    ])
    expect(formulaParts('C6H12O6')).toEqual([
      { text: 'C', sub: false },
      { text: '6', sub: true },
      { text: 'H', sub: false },
      { text: '12', sub: true },
      { text: 'O', sub: false },
      { text: '6', sub: true },
    ])
    expect(formulaParts('2H2O')[0]).toEqual({ text: '2H', sub: false })
    expect(formulaParts('AgCl(s)')).toEqual([{ text: 'AgCl(s)', sub: false }])
    expect(formulaParts('CuSO4·5H2O').map((p) => p.text)).toEqual(['CuSO', '4', '·5H', '2', 'O'])
  })
})

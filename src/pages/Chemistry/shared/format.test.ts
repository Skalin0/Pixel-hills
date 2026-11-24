import { describe, expect, it } from 'vitest'
import { fixed, sciNotation, sig, superscript } from './format'

describe('number formatting', () => {
  it('writes powers of ten the way students write them', () => {
    expect(sciNotation(0.001)).toBe('1.0 × 10⁻³')
    expect(sciNotation(1e-7)).toBe('1.0 × 10⁻⁷')
    expect(sciNotation(3.16e-3)).toBe('3.2 × 10⁻³')
    expect(sciNotation(9.96e-5)).toBe('1.0 × 10⁻⁴')
    expect(sciNotation(250)).toBe('2.5 × 10²')
    expect(sciNotation(0)).toBe('0')
  })

  it('uses superscript digits and a real minus sign', () => {
    expect(superscript('-14')).toBe('⁻¹⁴')
    expect(fixed(-38.83, 1)).toBe('−38.8')
    expect(fixed(2.5, 2)).toBe('2.50')
  })

  it('keeps a few significant figures', () => {
    expect(sig(0.0000899)).toBe('0.0000899')
    expect(sig(7.874)).toBe('7.87')
    expect(sig(22.59)).toBe('22.6')
    expect(sig(0.534)).toBe('0.534')
    expect(sig(1.5)).toBe('1.5')
    expect(sig(19.3)).toBe('19.3')
  })
})

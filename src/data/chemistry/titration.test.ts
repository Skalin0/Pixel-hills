import { describe, expect, it } from 'vitest'
import { equivalenceVolumeMl, titrationPh } from './titration'

describe('strong acid titration', () => {
  it('starts at the acid pH and lands on 7 at equal moles', () => {
    expect(titrationPh(25, 0.1, 0, 0.1)).toBeCloseTo(1)
    expect(titrationPh(25, 0.1, 25, 0.1)).toBe(7)
  })

  it('jumps alkaline once the base is in excess', () => {
    const ph = titrationPh(25, 0.1, 30, 0.1)
    expect(ph).toBeGreaterThan(11)
    expect(ph).toBeLessThan(13)
  })

  it('finds the equivalence volume from the two concentrations', () => {
    expect(equivalenceVolumeMl(25, 0.1, 0.2)).toBeCloseTo(12.5)
    expect(equivalenceVolumeMl(25, 0.1, 0)).toBeNull()
  })
})

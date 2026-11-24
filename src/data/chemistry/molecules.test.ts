import { describe, expect, it } from 'vitest'
import { parseFormula } from './formula'
import { MOLECULES } from './molecules'

describe('molecule models', () => {
  it('matches each formula and keeps bonds inside the atom list', () => {
    for (const model of MOLECULES) {
      const counts: Record<string, number> = {}
      for (const atom of model.atoms) counts[atom.symbol] = (counts[atom.symbol] ?? 0) + 1
      expect(counts).toEqual(parseFormula(model.formula))
      for (const bond of model.bonds) {
        expect(bond.a).toBeGreaterThanOrEqual(0)
        expect(bond.b).toBeGreaterThanOrEqual(0)
        expect(bond.a).toBeLessThan(model.atoms.length)
        expect(bond.b).toBeLessThan(model.atoms.length)
        expect(bond.a).not.toBe(bond.b)
      }
    }
  })

  it('draws salt as an attraction, not a covalent bond', () => {
    const salt = MOLECULES.find((model) => model.id === 'salt')
    expect(salt?.bonds[0].dashed).toBe(true)
  })
})

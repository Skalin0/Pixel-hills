import { describe, expect, it } from 'vitest'
import { acidityOf, hydrogenIonConcentration, nearestExample } from './phScale'

describe('pH scale', () => {
  it('classifies acid, neutral and alkali the school way', () => {
    expect(acidityOf(6.9)).toBe('acid')
    expect(acidityOf(7)).toBe('neutral')
    expect(acidityOf(7.1)).toBe('alkali')
  })

  it('turns pH into a hydrogen-ion concentration', () => {
    expect(hydrogenIonConcentration(7)).toBeCloseTo(1e-7)
    expect(hydrogenIonConcentration(3)).toBeCloseTo(1e-3)
  })

  it('picks the closest household example', () => {
    expect(nearestExample(7).id).toBe('water')
    expect(nearestExample(2.2).id).toBe('lemon')
    expect(nearestExample(13).id).toBe('drain')
  })
})

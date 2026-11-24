import { describe, expect, it } from 'vitest'
import { CROPS, districtProduction, nationalProduction, teaFactories } from './agriculture'
import { districtShapes } from '../../maps/rwandaBoundaries'

const districtNames = new Set(districtShapes.map((shape) => shape.name))

describe('Season A 2026 crop table', () => {
  it('stays within a few tonnes of the published national total for every crop', () => {
    // The district rows and the published national total differ by at most 4 tonnes, from rounding in the survey table.
    for (const crop of CROPS) {
      const sum = Object.values(districtProduction).reduce((total, row) => total + row[crop], 0)
      expect(Math.abs(sum - nationalProduction[crop])).toBeLessThanOrEqual(4)
    }
  })

  it('names only real districts, including every tea factory', () => {
    for (const name of Object.keys(districtProduction)) expect(districtNames.has(name)).toBe(true)
    for (const factory of teaFactories) expect(districtNames.has(factory.district)).toBe(true)
    expect(new Set(teaFactories.map((factory) => factory.name)).size).toBe(teaFactories.length)
  })
})

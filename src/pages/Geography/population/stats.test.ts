import { describe, expect, it } from 'vitest'
import { districtCensus } from '../../../data/geography/census'
import { districtShapes } from '../../../maps/rwandaBoundaries'
import { density, fastestGrowth, growthPercent, population, rankBy } from './stats'

describe('district population', () => {
  it('uses the same 30 district names as the map', () => {
    expect(districtCensus.map((row) => row.name).sort()).toEqual(districtShapes.map((shape) => shape.name).sort())
  })

  it('reads each census year and ranks Gasabo first for 2022 population', () => {
    const gasabo = districtCensus.find((row) => row.name === 'Gasabo')!
    expect(population(gasabo, 2002)).toBe(gasabo.pop2002)
    expect(population(gasabo, 2022)).toBe(879505)
    expect(rankBy(districtCensus, (row) => population(row, 2022), 'Gasabo')).toBe(1)
    expect(density(gasabo, 2022)).toBeGreaterThan(1000)
  })

  it('names one district as the fastest grower from 2012 to 2022', () => {
    const fastest = fastestGrowth(districtCensus)
    const best = Math.max(...districtCensus.map(growthPercent))
    expect(growthPercent(fastest)).toBe(best)
    expect(best).toBeGreaterThan(0)
  })
})

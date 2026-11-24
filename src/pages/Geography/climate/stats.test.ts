import { describe, expect, it } from 'vitest'
import { climateStations } from '../../../data/geography/climate'
import { annualRain, extremeMonth, meanTemperature, seasonOf } from './stats'

describe('climate normals', () => {
  it('puts July in the long dry season and April in the long rains', () => {
    expect(seasonOf(6).id).toBe('icyi')
    expect(seasonOf(3).id).toBe('itumba')
  })

  it('finds Kigali’s driest month in the long dry season, and skips temperature where none was published', () => {
    const kigali = climateStations.find((station) => station.id === 'kigali')!
    const kamembe = climateStations.find((station) => station.id === 'kamembe')!
    expect(seasonOf(extremeMonth(kigali.rainMm, 'min')).id).toBe('icyi')
    expect(annualRain(kigali)).toBeGreaterThan(800)
    expect(annualRain(kigali)).toBeLessThan(1200)
    expect(meanTemperature(kigali)).toBeGreaterThan(18)
    expect(meanTemperature(kigali)).toBeLessThan(24)
    expect(meanTemperature(kamembe)).toBeNull()
  })
})

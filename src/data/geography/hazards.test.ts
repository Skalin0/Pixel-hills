import { describe, expect, it } from 'vitest'
import { haversineKm } from '../../pages/Geography/terrain3d/profile'
import { KIVU_QUAKE, feelBand, volcanoes } from './hazards'

describe('Virunga volcanoes and the 2008 quake', () => {
  it('keeps Karisimbi the highest and Nyiragongo active', () => {
    const highest = volcanoes.reduce((best, volcano) => (volcano.metres > best.metres ? volcano : best))
    expect(highest.id).toBe('karisimbi')
    expect(volcanoes.find((volcano) => volcano.id === 'nyiragongo')?.lastEruption).toBe(2021)
    expect(volcanoes.find((volcano) => volcano.id === 'bisoke')?.lastEruption).toBe(1957)
  })

  it('places the 2008 epicentre about 20 km north of Rusizi and weakens shaking with distance', () => {
    const rusizi = haversineKm(KIVU_QUAKE, { lon: 28.91, lat: -2.48 })
    const kigali = haversineKm(KIVU_QUAKE, { lon: 30.06, lat: -1.95 })
    expect(rusizi).toBeGreaterThan(15)
    expect(rusizi).toBeLessThan(25)
    expect(kigali).toBeGreaterThan(100)
    expect(feelBand(rusizi, 5.9)).toBe('strong')
    expect(feelBand(kigali, 5.9)).not.toBe('strong')
    expect(feelBand(40, 5.9)).toBe('moderate')
    expect(feelBand(40, 6.9)).toBe('strong')
  })
})

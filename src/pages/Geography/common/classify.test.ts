import { describe, expect, it } from 'vitest'
import { PALETTES, classIndex, classRanges, paletteFor, quantileBreaks, roundNice } from './classify'
import { hashString, seededRandom } from './random'

describe('class breaks', () => {
  it('rounds edges to two significant figures', () => {
    expect(roundNice(358433)).toBe(360000)
    expect(roundNice(2812.4)).toBe(2800)
    expect(roundNice(8.05)).toBeCloseTo(8.1)
    expect(roundNice(0)).toBe(0)
  })

  it('splits 30 values into six classes of about five', () => {
    const values = Array.from({ length: 30 }, (_, i) => (i + 1) * 10)
    const breaks = quantileBreaks(values, 6)
    expect(breaks).toHaveLength(5)
    const counts = new Array(6).fill(0)
    for (const value of values) counts[classIndex(value, breaks)]++
    for (const count of counts) {
      expect(count).toBeGreaterThanOrEqual(4)
      expect(count).toBeLessThanOrEqual(6)
    }
  })

  it('keeps breaks strictly rising and every class in use when values repeat', () => {
    const values = [1, 1, 1, 1, 1, 1, 2, 2, 50, 900]
    const breaks = quantileBreaks(values, 5)
    for (let i = 1; i < breaks.length; i++) expect(breaks[i]).toBeGreaterThan(breaks[i - 1])
    const used = new Set(values.map((value) => classIndex(value, breaks)))
    expect(used.size).toBe(breaks.length + 1)
  })

  it('puts values on a break into the upper class', () => {
    expect(classIndex(99, [100, 200])).toBe(0)
    expect(classIndex(100, [100, 200])).toBe(1)
    expect(classIndex(500, [100, 200])).toBe(2)
  })

  it('describes the open first and last classes', () => {
    expect(classRanges([100, 200])).toEqual([
      { from: null, to: 100 },
      { from: 100, to: 200 },
      { from: 200, to: null },
    ])
  })

  it('spreads colours when there are fewer classes than colours', () => {
    const three = paletteFor(PALETTES.viridis, 3)
    expect(three).toEqual([PALETTES.viridis[0], PALETTES.viridis[3], PALETTES.viridis[5]])
    expect(paletteFor(PALETTES.viridis, 6)).toEqual([...PALETTES.viridis])
  })

  it('uses palettes whose lightness rises from class to class', () => {
    const lightness = (hex: string) => {
      const n = parseInt(hex.slice(1), 16)
      return 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)
    }
    for (const palette of Object.values(PALETTES)) {
      for (let i = 1; i < palette.length; i++) expect(lightness(palette[i])).toBeGreaterThan(lightness(palette[i - 1]))
    }
  })
})

describe('seeded random numbers', () => {
  it('repeats the same sequence for the same seed', () => {
    const a = seededRandom(42)
    const b = seededRandom(42)
    const first = [a(), a(), a()]
    expect([b(), b(), b()]).toEqual(first)
    for (const value of first) {
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThan(1)
    }
  })

  it('gives different districts different seeds', () => {
    expect(hashString('Gasabo')).not.toBe(hashString('Kicukiro'))
    expect(hashString('Gasabo')).toBe(hashString('Gasabo'))
  })
})

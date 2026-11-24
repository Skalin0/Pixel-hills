import { describe, expect, it } from 'vitest'
import { hashSeed, mulberry32, randomInt } from './random'

describe('seeded random numbers', () => {
  it('repeats the same sequence for the same seed', () => {
    const a = mulberry32(42)
    const b = mulberry32(42)
    const first = Array.from({ length: 5 }, () => a())
    expect(Array.from({ length: 5 }, () => b())).toEqual(first)
    expect(mulberry32(43)()).not.toBe(first[0])
  })

  it('stays between 0 and 1 and averages about one half', () => {
    const random = mulberry32(7)
    let sum = 0
    for (let i = 0; i < 5000; i += 1) {
      const value = random()
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThan(1)
      sum += value
    }
    expect(sum / 5000).toBeCloseTo(0.5, 1)
  })

  it('mixes tile coordinates into different seeds', () => {
    expect(hashSeed(1, 2, 3)).toBe(hashSeed(1, 2, 3))
    expect(hashSeed(1, 2, 3)).not.toBe(hashSeed(1, 3, 2))
    expect(hashSeed(-4, 9)).toBeGreaterThanOrEqual(0)
  })

  it('draws whole numbers inside the range', () => {
    const random = mulberry32(3)
    for (let i = 0; i < 200; i += 1) {
      const value = randomInt(random, 2, 5)
      expect(Number.isInteger(value)).toBe(true)
      expect(value).toBeGreaterThanOrEqual(2)
      expect(value).toBeLessThanOrEqual(5)
    }
  })
})

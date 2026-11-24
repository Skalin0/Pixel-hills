import { describe, expect, it } from 'vitest'
import { applianceKwh, residentialBill } from './electricity'
import { heatToWarmWater, kettleEfficiency, kineticEnergy, potentialEnergy, speedAfterFall } from './energy'
import { dropTimeSeconds, fallenMetres, impactSpeed, weightNewtons } from './gravity'
import { leverAdvantage, leverEffort, pulleyEffort, rampAdvantage, rampEffort } from './machines'
import { fieldSign, relativeField } from './magnet'
import { SPEED_OF_SOUND_AIR, travelSeconds, wavelengthMetres } from './sound'
import { G_EARTH } from './worlds'

describe('physics lab formulas', () => {
  it('compares a 1 kg drop on Earth', () => {
    expect(weightNewtons(1, G_EARTH)).toBeCloseTo(9.81)
    expect(dropTimeSeconds(2, G_EARTH)).toBeCloseTo(Math.sqrt(4 / G_EARTH))
    expect(impactSpeed(2, G_EARTH)).toBeCloseTo(Math.sqrt(2 * G_EARTH * 2))
    expect(fallenMetres(2, G_EARTH, 0)).toBe(0)
    expect(fallenMetres(2, G_EARTH, 100)).toBe(2)
  })

  it('keeps ideal machines honest', () => {
    expect(leverEffort(100, 0.5, 2)).toBe(25)
    expect(leverAdvantage(0.5, 2)).toBe(4)
    expect(rampEffort(200, 4, 1)).toBe(50)
    expect(rampAdvantage(4, 1)).toBe(4)
    expect(rampEffort(200, 2, 3)).toBeNull()
    expect(pulleyEffort(200, 4)).toBe(50)
  })

  it('splits a fall into potential and kinetic energy', () => {
    expect(potentialEnergy(2, G_EARTH, 2)).toBeCloseTo(39.24)
    expect(speedAfterFall(G_EARTH, 5, 2)).toBeCloseTo(Math.sqrt(2 * G_EARTH * 3))
    expect(kineticEnergy(2, speedAfterFall(G_EARTH, 5, 2))).toBeCloseTo(potentialEnergy(2, G_EARTH, 3))
  })

  it('bills a Rwandan residential meter in the October 2025 bands', () => {
    expect(residentialBill(0).totalFrancs).toBe(0)
    expect(residentialBill(20).totalFrancs).toBe(20 * 89)
    expect(residentialBill(30).totalFrancs).toBe(20 * 89 + 10 * 310)
    expect(residentialBill(60).totalFrancs).toBe(20 * 89 + 30 * 310 + 10 * 369)
    expect(applianceKwh(1000, 1, 1, 1)).toBe(1)
  })

  it('warms water only when the kettle has supplied the heat', () => {
    const heat = heatToWarmWater(1, 80)
    expect(heat).toBe(4180 * 80)
    expect(kettleEfficiency(heat, 360000)).toBeCloseTo(heat / 360000)
    expect(kettleEfficiency(heat, 1000)).toBeGreaterThan(1)
    expect(kettleEfficiency(heat, 0)).toBeNull()
  })

  it('delays sound and switches an electromagnet', () => {
    expect(travelSeconds(SPEED_OF_SOUND_AIR, SPEED_OF_SOUND_AIR)).toBe(1)
    expect(travelSeconds(10, null)).toBeNull()
    expect(wavelengthMetres(SPEED_OF_SOUND_AIR, 440)).toBeCloseTo(SPEED_OF_SOUND_AIR / 440)
    expect(relativeField(10, 2, false)).toBe(20)
    expect(relativeField(10, 2, true)).toBe(400)
    expect(fieldSign(-0.4)).toBe(-1)
    expect(fieldSign(0)).toBe(0)
  })
})

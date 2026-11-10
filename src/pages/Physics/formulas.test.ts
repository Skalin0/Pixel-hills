import { describe, expect, it } from 'vitest'
import {
  circuitCurrent,
  describeImage,
  imageDistanceCm,
  magnification,
  signedFocalLength,
  tickStep,
  waveSpeed,
} from './formulas'

describe('physics formulas', () => {
  it('picks a 1-2-5 grid step', () => {
    expect(tickStep(90)).toBe(20)
    expect(tickStep(8)).toBe(2)
    expect(tickStep(0)).toBe(1)
  })

  it('uses Ohm’s law and stops the current when the switch is open', () => {
    expect(circuitCurrent(6, 10, true)).toBeCloseTo(0.6)
    expect(circuitCurrent(6, 10, false)).toBe(0)
  })

  it('uses v = f λ for a wave', () => {
    expect(waveSpeed(0.8, 2)).toBeCloseTo(1.6)
  })

  it('places a real image for a convex lens and a concave mirror', () => {
    expect(imageDistanceCm(10, 30)).toBeCloseTo(15)
    expect(magnification(15, 30)).toBeCloseTo(-0.5)
    expect(describeImage('convex-lens', 15, 30)).toContain('Real')
    expect(describeImage('concave-mirror', 15, 30)).toContain('in front of the mirror')
  })

  it('places a virtual image inside the focal length and for a concave lens', () => {
    const inside = imageDistanceCm(10, 8)
    expect(inside).toBeCloseTo(-40)
    expect(describeImage('convex-lens', inside ?? 0, 8)).toContain('Virtual')
    expect(describeImage('convex-lens', inside ?? 0, 8)).toContain('upright')

    const diverging = imageDistanceCm(signedFocalLength('concave-lens', 10), 20)
    expect(diverging).toBeCloseTo(-20 / 3)
    expect(describeImage('concave-lens', diverging ?? 0, 20)).toContain('same side')
    expect(imageDistanceCm(10, 10)).toBeNull()
  })
})

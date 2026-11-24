import { describe, expect, it } from 'vitest'
import { districtShapes } from '../../../maps/rwandaBoundaries'
import { districtAt, districtGeometry, insideRwanda, rwandaViewBox } from './districts'
import { interiorPoint, parsePath, pointInShape, ringArea, ringsBox, ringsToPath, shapeArea } from './geometry'

const square = 'M0 0L10 0L10 10L0 10Z'
const withHole = `${square}M3 3L7 3L7 7L3 7Z`
const lShape = 'M0 0L10 0L10 2L2 2L2 10L0 10Z'

describe('path parsing', () => {
  it('reads absolute M, L and Z commands into rings', () => {
    const rings = parsePath('M320.0 238.6L313.6 237.7L310.4 235.3Z')
    expect(rings).toHaveLength(1)
    expect(rings[0]).toEqual([
      [320, 238.6],
      [313.6, 237.7],
      [310.4, 235.3],
    ])
  })

  it('starts a new ring at every M', () => {
    expect(parsePath(withHole)).toHaveLength(2)
  })

  it('reads negative and decimal-only numbers', () => {
    expect(parsePath('M-1.5 .5L4 -2L0 3Z')[0]).toEqual([
      [-1.5, 0.5],
      [4, -2],
      [0, 3],
    ])
  })

  it('refuses relative commands instead of misreading them', () => {
    expect(() => parsePath('m0 0l10 0l0 10z')).toThrow(/Relative/)
  })

  it('reads every district outline, all written in absolute commands', () => {
    for (const shape of districtShapes) {
      const rings = parsePath(shape.d)
      expect(rings.length).toBeGreaterThan(0)
      const [x0, y0, x1, y1] = ringsBox(rings)
      expect(x0).toBeCloseTo(shape.box[0], 0)
      expect(y0).toBeCloseTo(shape.box[1], 0)
      expect(x1).toBeCloseTo(shape.box[2], 0)
      expect(y1).toBeCloseTo(shape.box[3], 0)
    }
  })

  it('writes rings back to a path that reads the same', () => {
    const rings = parsePath(withHole)
    expect(parsePath(ringsToPath(rings))).toEqual(rings)
  })
})

describe('point in polygon', () => {
  it('finds points inside and outside a square', () => {
    const rings = parsePath(square)
    expect(pointInShape(5, 5, rings)).toBe(true)
    expect(pointInShape(15, 5, rings)).toBe(false)
    expect(pointInShape(-0.1, 5, rings)).toBe(false)
  })

  it('treats an inner ring as a hole', () => {
    const rings = parsePath(withHole)
    expect(pointInShape(5, 5, rings)).toBe(false)
    expect(pointInShape(1, 1, rings)).toBe(true)
  })

  it('measures areas with holes taken away', () => {
    expect(ringArea(parsePath(square)[0])).toBe(100)
    expect(shapeArea(parsePath(withHole))).toBe(84)
  })

  it('places an interior point inside a concave shape, away from its edges', () => {
    const rings = parsePath(lShape)
    const [x, y] = interiorPoint(rings)
    expect(pointInShape(x, y, rings)).toBe(true)
    // The middle of the bounding box, (5, 5), is outside this L.
    expect(pointInShape(5, 5, rings)).toBe(false)
  })
})

describe('district geometry', () => {
  it('has 30 districts, each with a point inside itself and no other district', () => {
    const districts = districtGeometry()
    expect(districts).toHaveLength(30)
    for (const district of districts) {
      const [x, y] = district.point
      expect(pointInShape(x, y, district.rings)).toBe(true)
      expect(districtAt(x, y)?.name).toBe(district.name)
      expect(insideRwanda(x, y)).toBe(true)
    }
  })

  it('finds Kigali’s districts near the middle of the map and none in the corner', () => {
    expect(districtAt(286, 268)?.province).toBe('kigali')
    expect(districtAt(2, 2)).toBeUndefined()
    expect(insideRwanda(2, 2)).toBe(false)
  })

  it('crops the map view to Rwanda', () => {
    const [x, y, w, h] = rwandaViewBox().split(' ').map(Number)
    expect(x).toBeGreaterThan(0)
    expect(y).toBeGreaterThan(40)
    expect(x + w).toBeLessThanOrEqual(480)
    expect(h).toBeLessThan(440)
  })
})

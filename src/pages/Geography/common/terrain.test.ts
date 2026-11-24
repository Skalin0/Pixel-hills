import { describe, expect, it } from 'vitest'
import { elevationGrid } from '../../../maps/elevation'
import { ringArea } from './geometry'
import {
  CONGO,
  NILE,
  WATER_RGB,
  basinAt,
  drainageBasins,
  enclosedHoles,
  floodLevel,
  hillShade,
  hypsometric,
  isWater,
  maskRings,
  maskSegments,
  reliefPixels,
  rwandaWater,
} from './terrain'

describe('lake detection', () => {
  it('floods only the flat cells joined to the seed', () => {
    // 5 × 3 grid: a flat lake on the left at 10 m, a hill, and another flat patch at 10 m that is not joined.
    const heights = new Float32Array([10, 10, 50, 10, 10, 10, 10, 50, 10, 10, 10, 30, 50, 10, 10])
    const lake = floodLevel({ nx: 5, ny: 3, heights }, 0, 10)
    expect([...lake]).toEqual([1, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 0, 0])
  })

  it('finds holes in the inside mask but not the open land around it', () => {
    const inside = new Uint8Array([0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0])
    const holes = enclosedHoles({ nx: 5, ny: 5, inside })
    expect([...holes].reduce((sum, value) => sum + value, 0)).toBe(1)
    expect(holes[12]).toBe(1)
  })

  it('finds Lake Kivu at 1,460 m and Lake Burera, and keeps Kigali and Karisimbi dry', () => {
    const water = rwandaWater()
    const kivuCells = water.kivu.reduce((sum, value) => sum + value, 0)
    // Lake Kivu covers about 2,700 km²; part of its northern and western shores lie off this grid's lake level.
    expect(kivuCells * 1.334 * 1.334).toBeGreaterThan(2000)
    expect(kivuCells * 1.334 * 1.334).toBeLessThan(2800)
    expect(isWater(29.15, -2.0)).toBe(true)
    expect(isWater(28.87, -2.45)).toBe(true)
    expect(isWater(29.07, -2.05)).toBe(false)
    expect(isWater(29.78, -1.44)).toBe(true)
    expect(isWater(30.06, -1.95)).toBe(false)
    expect(isWater(29.45, -1.51)).toBe(false)
  })
})

describe('drainage basins', () => {
  it('splits a ridge between the two edges it slopes towards', () => {
    const nx = 7
    const ny = 3
    const row = [100, 200, 300, 400, 300, 200, 100]
    const heights = new Float32Array([...row, ...row, ...row])
    const basin = drainageBasins({ nx, ny, heights }, (x) => (x < 3 ? CONGO : NILE))
    for (let y = 0; y < ny; y++) {
      expect(basin[y * nx + 1]).toBe(CONGO)
      expect(basin[y * nx + 5]).toBe(NILE)
    }
  })

  it('drains a closed hollow through its lowest rim', () => {
    const heights = new Float32Array([90, 90, 90, 90, 10, 50, 90, 90, 90])
    const basin = drainageBasins({ nx: 3, ny: 3, heights }, (x, y) => (x === 2 && y === 1 ? NILE : CONGO))
    expect(basin[4]).toBe(NILE)
  })

  it('sends Lake Kivu’s shore to the Congo and the centre and east of Rwanda to the Nile', () => {
    for (const [lon, lat] of [
      [29.26, -1.7],
      [29.35, -2.06],
      [28.91, -2.48],
      [29.15, -2.0],
    ]) {
      expect(basinAt(lon, lat)).toBe(CONGO)
    }
    for (const [lon, lat] of [
      [30.06, -1.95],
      [29.74, -2.6],
      [29.63, -1.5],
      [30.33, -1.3],
      [30.51, -1.9],
    ]) {
      expect(basinAt(lon, lat)).toBe(NILE)
    }
  })
})

describe('outlines', () => {
  it('traces a block of cells as one ring with cut corners', () => {
    const mask = new Uint8Array(25)
    for (const i of [6, 7, 8, 11, 12, 13, 16, 17, 18]) mask[i] = 1
    const rings = maskRings(mask, 5, 5)
    expect(rings).toHaveLength(1)
    expect(ringArea(rings[0])).toBeCloseTo(8.5)
  })

  it('traces two separate lakes as two rings', () => {
    const mask = new Uint8Array([1, 0, 0, 0, 1])
    expect(maskRings(mask, 5, 1)).toHaveLength(2)
  })

  it('draws a divide only where the field changes', () => {
    const field = new Uint8Array([0, 0, 1, 1, 0, 0, 1, 1])
    const segments = maskSegments(field, 4, 2, (x, y) => x >= 0 && y >= 0 && x < 3 && y < 1)
    expect(segments).toHaveLength(1)
    expect(segments[0][0][0]).toBeCloseTo(1.5)
  })
})

describe('colours and shading', () => {
  it('tints lowlands green, middle hills yellow-brown and peaks pale', () => {
    const [r1, g1, b1] = hypsometric(1300)
    expect(g1).toBeGreaterThan(r1)
    expect(g1).toBeGreaterThan(b1)
    const [r2, , b2] = hypsometric(2000)
    expect(r2).toBeGreaterThan(b2)
    const peak = hypsometric(4400)
    expect(Math.min(...peak)).toBeGreaterThan(230)
  })

  it('lights flat ground evenly and slopes that face the north-west more', () => {
    expect(hillShade(0, 0, 1)).toBeCloseTo(1)
    // Ground rising to the east and south faces north-west, towards the light.
    expect(hillShade(0.3, 0.3, 1)).toBeGreaterThan(1)
    expect(hillShade(-0.3, -0.3, 1)).toBeLessThan(1)
    expect(hillShade(-0.3, -0.3, 4)).toBeLessThan(hillShade(-0.3, -0.3, 1))
  })

  it('paints Lake Kivu blue in the relief image', () => {
    const grid = elevationGrid()
    const pixels = reliefPixels(grid, rwandaWater(), 1, 2)
    const x = Math.round((29.15 - grid.lon0) / grid.step)
    const y = Math.round((grid.lat1 - -2.0) / grid.step)
    const o = (y * grid.nx + x) * 4
    expect([pixels[o], pixels[o + 1], pixels[o + 2]]).toEqual(WATER_RGB)
    expect(pixels.length).toBe(grid.nx * grid.ny * 4)
  })
})

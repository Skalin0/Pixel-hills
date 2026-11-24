import { ElevationGrid, elevationGrid } from '../../../maps/elevation'
import type { Point, Ring } from './geometry'

/** Lake Kivu's surface in the elevation grid, which stores heights in 15 m steps. */
export const KIVU_LEVEL_M = 1460
/** Open water in the middle of Lake Kivu, west of Karongi. */
const KIVU_SEED = { lon: 29.15, lat: -2.0 }

type GridShape = Pick<ElevationGrid, 'nx' | 'ny'>

export function cellIndex(grid: ElevationGrid, lon: number, lat: number): number {
  const x = Math.round((lon - grid.lon0) / grid.step)
  const y = Math.round((grid.lat1 - lat) / grid.step)
  if (x < 0 || y < 0 || x >= grid.nx || y >= grid.ny) return -1
  return y * grid.nx + x
}

export function cellLonLat(grid: ElevationGrid, index: number): { lon: number; lat: number } {
  return { lon: grid.lon0 + (index % grid.nx) * grid.step, lat: grid.lat1 - Math.floor(index / grid.nx) * grid.step }
}

/** Cells at one flat level joined to the seed through any of their eight neighbours. */
export function floodLevel(grid: GridShape & { heights: Float32Array }, seed: number, level: number, tolerance = 1): Uint8Array {
  const { nx, ny, heights } = grid
  const out = new Uint8Array(nx * ny)
  const stack = [seed]
  while (stack.length > 0) {
    const i = stack.pop() as number
    if (out[i] || Math.abs(heights[i] - level) > tolerance) continue
    out[i] = 1
    const x = i % nx
    const y = (i - x) / nx
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx
        const yy = y + dy
        if ((dx || dy) && xx >= 0 && yy >= 0 && xx < nx && yy < ny) stack.push(yy * nx + xx)
      }
    }
  }
  return out
}

/** Cells outside the mask but enclosed by it. The boundary data leaves Rwanda's lakes out as holes. */
export function enclosedHoles(grid: GridShape & { inside: Uint8Array }): Uint8Array {
  const { nx, ny, inside } = grid
  const outside = new Uint8Array(nx * ny)
  const stack: number[] = []
  for (let x = 0; x < nx; x++) stack.push(x, (ny - 1) * nx + x)
  for (let y = 0; y < ny; y++) stack.push(y * nx, y * nx + nx - 1)
  while (stack.length > 0) {
    const i = stack.pop() as number
    if (outside[i] || inside[i]) continue
    outside[i] = 1
    const x = i % nx
    if (x > 0) stack.push(i - 1)
    if (x < nx - 1) stack.push(i + 1)
    if (i >= nx) stack.push(i - nx)
    if (i < (ny - 1) * nx) stack.push(i + nx)
  }
  const holes = new Uint8Array(nx * ny)
  for (let i = 0; i < holes.length; i++) holes[i] = !inside[i] && !outside[i] ? 1 : 0
  return holes
}

export interface WaterMask {
  /** Lake Kivu, including the part beyond the border. */
  kivu: Uint8Array
  /** Lakes inside Rwanda, such as Burera, Ruhondo, Muhazi and Mugesera. */
  lakes: Uint8Array
  water: Uint8Array
}

export function waterMask(grid: ElevationGrid): WaterMask {
  const kivu = floodLevel(grid, cellIndex(grid, KIVU_SEED.lon, KIVU_SEED.lat), KIVU_LEVEL_M)
  const lakes = enclosedHoles(grid)
  const water = new Uint8Array(kivu.length)
  for (let i = 0; i < water.length; i++) water[i] = kivu[i] || lakes[i] ? 1 : 0
  return { kivu, lakes, water }
}

let waterCache: WaterMask | null = null
export function rwandaWater(): WaterMask {
  if (!waterCache) waterCache = waterMask(elevationGrid())
  return waterCache
}

export function isWater(lon: number, lat: number): boolean {
  const grid = elevationGrid()
  const index = cellIndex(grid, lon, lat)
  return index >= 0 && rwandaWater().water[index] === 1
}

export const CONGO = 0
export const NILE = 1
export type Basin = typeof CONGO | typeof NILE

/** Binary heap of cell indices ordered by height, then by arrival, so floods spread evenly across flat ground. */
class CellQueue {
  private items: Int32Array
  private keys: Float64Array
  private order: Float64Array
  private size = 0
  private count = 0

  constructor(capacity: number) {
    this.items = new Int32Array(capacity)
    this.keys = new Float64Array(capacity)
    this.order = new Float64Array(capacity)
  }

  get length(): number {
    return this.size
  }

  private less(a: number, b: number): boolean {
    return this.keys[a] < this.keys[b] || (this.keys[a] === this.keys[b] && this.order[a] < this.order[b])
  }

  private swap(a: number, b: number): void {
    const item = this.items[a]
    const key = this.keys[a]
    const order = this.order[a]
    this.items[a] = this.items[b]
    this.keys[a] = this.keys[b]
    this.order[a] = this.order[b]
    this.items[b] = item
    this.keys[b] = key
    this.order[b] = order
  }

  push(item: number, key: number): void {
    let c = this.size++
    this.items[c] = item
    this.keys[c] = key
    this.order[c] = this.count++
    while (c > 0) {
      const parent = (c - 1) >> 1
      if (!this.less(c, parent)) break
      this.swap(c, parent)
      c = parent
    }
  }

  pop(): number {
    const top = this.items[0]
    this.size--
    if (this.size > 0) {
      this.swap(0, this.size)
      let c = 0
      for (;;) {
        const left = 2 * c + 1
        const right = left + 1
        let smallest = c
        if (left < this.size && this.less(left, smallest)) smallest = left
        if (right < this.size && this.less(right, smallest)) smallest = right
        if (smallest === c) break
        this.swap(c, smallest)
        c = smallest
      }
    }
    return top
  }
}

/**
 * Drainage basins by priority flood: water leaves the grid at its edges, and a cell drains to the
 * edge cell whose flood reaches it first, which is the lowest way out over the ridges between.
 */
export function drainageBasins(
  grid: GridShape & { heights: Float32Array },
  edgeBasin: (x: number, y: number) => Basin,
): Uint8Array {
  const { nx, ny, heights } = grid
  const basin = new Uint8Array(nx * ny)
  const level = new Float64Array(nx * ny)
  const done = new Uint8Array(nx * ny)
  const queue = new CellQueue(nx * ny)
  const seed = (x: number, y: number) => {
    const i = y * nx + x
    if (done[i]) return
    done[i] = 1
    basin[i] = edgeBasin(x, y)
    level[i] = heights[i]
    queue.push(i, heights[i])
  }
  for (let x = 0; x < nx; x++) {
    seed(x, 0)
    seed(x, ny - 1)
  }
  for (let y = 0; y < ny; y++) {
    seed(0, y)
    seed(nx - 1, y)
  }
  while (queue.length > 0) {
    const i = queue.pop()
    const x = i % nx
    const y = (i - x) / nx
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx
        const yy = y + dy
        if ((!dx && !dy) || xx < 0 || yy < 0 || xx >= nx || yy >= ny) continue
        const j = yy * nx + xx
        if (done[j]) continue
        done[j] = 1
        basin[j] = basin[i]
        level[j] = Math.max(heights[j], level[i])
        queue.push(j, level[j])
      }
    }
  }
  return basin
}

/**
 * Where water leaving each edge of the grid ends up. North and east of Rwanda it reaches the Nile through
 * Lake Edward or Lake Victoria. In the west, south of the Virunga volcanoes, it reaches Lake Kivu and the Congo.
 * In Burundi, along the southern edge, the Congo–Nile crest is near 29.35°E.
 */
export function rwandaEdgeBasin(grid: ElevationGrid): (x: number, y: number) => Basin {
  return (x, y) => {
    const lon = grid.lon0 + x * grid.step
    const lat = grid.lat1 - y * grid.step
    if (y === grid.ny - 1) return lon < 29.35 ? CONGO : NILE
    if (x === 0) return lat > -1.45 ? NILE : CONGO
    return NILE
  }
}

let basinCache: Uint8Array | null = null
export function rwandaBasins(): Uint8Array {
  if (!basinCache) {
    const grid = elevationGrid()
    basinCache = drainageBasins(grid, rwandaEdgeBasin(grid))
  }
  return basinCache
}

export function basinAt(lon: number, lat: number): Basin | null {
  const grid = elevationGrid()
  const index = cellIndex(grid, lon, lat)
  if (index < 0) return null
  return rwandaBasins()[index] === CONGO ? CONGO : NILE
}

// Marching squares through cell centres. Each entry lists edge pairs; edges are 0 top, 1 right, 2 bottom, 3 left.
const SQUARE_EDGES: number[][] = [
  [], [3, 2], [2, 1], [3, 1], [0, 1], [0, 1, 3, 2], [0, 2], [0, 3],
  [3, 0], [0, 2], [3, 0, 2, 1], [0, 1], [3, 1], [2, 1], [3, 2], [],
]

function edgePoint(x: number, y: number, edge: number): Point {
  if (edge === 0) return [x + 0.5, y]
  if (edge === 1) return [x + 1, y + 0.5]
  if (edge === 2) return [x + 0.5, y + 1]
  return [x, y + 0.5]
}

/** Segments where the field changes between 0 and 1, in grid units. `keep` limits them to some squares. */
export function maskSegments(
  field: Uint8Array,
  nx: number,
  ny: number,
  keep?: (x: number, y: number) => boolean,
): Array<[Point, Point]> {
  const at = (x: number, y: number) => (x >= 0 && y >= 0 && x < nx && y < ny ? field[y * nx + x] : 0)
  const segments: Array<[Point, Point]> = []
  for (let y = -1; y < ny; y++) {
    for (let x = -1; x < nx; x++) {
      const code = at(x, y) * 8 + at(x + 1, y) * 4 + at(x + 1, y + 1) * 2 + at(x, y + 1)
      const edges = SQUARE_EDGES[code]
      if (edges.length === 0 || (keep && !keep(x, y))) continue
      for (let k = 0; k < edges.length; k += 2) segments.push([edgePoint(x, y, edges[k]), edgePoint(x, y, edges[k + 1])])
    }
  }
  return segments
}

/** Joins closed marching-squares segments into rings, so a lake can be filled as one shape. */
export function maskRings(mask: Uint8Array, nx: number, ny: number): Ring[] {
  const segments = maskSegments(mask, nx, ny)
  const key = (p: Point) => `${p[0] * 2},${p[1] * 2}`
  const byPoint = new Map<string, number[]>()
  segments.forEach(([a, b], index) => {
    for (const p of [a, b]) {
      const list = byPoint.get(key(p))
      if (list) list.push(index)
      else byPoint.set(key(p), [index])
    }
  })
  const used = new Uint8Array(segments.length)
  const rings: Ring[] = []
  for (let start = 0; start < segments.length; start++) {
    if (used[start]) continue
    used[start] = 1
    const ring: Ring = [segments[start][0]]
    let current = segments[start][1]
    while (key(current) !== key(ring[0])) {
      ring.push(current)
      const next = (byPoint.get(key(current)) ?? []).find((index) => !used[index])
      if (next === undefined) break
      used[next] = 1
      const [a, b] = segments[next]
      current = key(a) === key(current) ? b : a
    }
    if (ring.length > 2) rings.push(ring)
  }
  return rings
}

const RAMP: Array<[number, [number, number, number]]> = [
  [900, [52, 112, 64]],
  [1300, [86, 150, 78]],
  [1550, [150, 172, 88]],
  [1800, [196, 176, 96]],
  [2100, [178, 136, 76]],
  [2500, [140, 98, 62]],
  [2900, [112, 82, 62]],
  [3300, [140, 134, 128]],
  [3900, [205, 202, 198]],
  [4400, [246, 246, 244]],
]

export const WATER_RGB: [number, number, number] = [54, 118, 178]

/** Hypsometric tint: green lowlands, yellow-brown hills, brown highlands, grey and white peaks. */
export function hypsometric(metres: number): [number, number, number] {
  if (metres <= RAMP[0][0]) return [...RAMP[0][1]]
  for (let i = 1; i < RAMP.length; i++) {
    const [h1, c1] = RAMP[i]
    if (metres <= h1) {
      const [h0, c0] = RAMP[i - 1]
      const t = (metres - h0) / (h1 - h0)
      return [0, 1, 2].map((k) => Math.round(c0[k] + (c1[k] - c0[k]) * t)) as [number, number, number]
    }
  }
  return [...RAMP[RAMP.length - 1][1]]
}

/** Land beyond Rwanda's border: greyer and darker so the country stands out. */
export function muted([r, g, b]: [number, number, number]): [number, number, number] {
  const grey = (r + g + b) / 3
  return [Math.round((r * 0.35 + grey * 0.65) * 0.55), Math.round((g * 0.35 + grey * 0.65) * 0.55), Math.round((b * 0.35 + grey * 0.65) * 0.6)]
}

/** Light from the north-west, 45° above the horizon, in (east, south, up) axes. */
export const LIGHT: [number, number, number] = [-0.5, -0.5, Math.SQRT1_2]
export const AMBIENT = 0.42
/** Scales diffuse light so flat ground has a brightness of exactly 1. */
export const DIFFUSE = (1 - AMBIENT) / Math.SQRT1_2

export function hillShade(slopeEast: number, slopeSouth: number, exaggeration: number): number {
  const nx = -slopeEast * exaggeration
  const ny = -slopeSouth * exaggeration
  const length = Math.hypot(nx, ny, 1)
  const dot = (nx * LIGHT[0] + ny * LIGHT[1] + LIGHT[2]) / length
  return AMBIENT + DIFFUSE * Math.max(0, dot)
}

export const CELL_KM = 0.012 * 111.2

function sampler(field: ArrayLike<number>, nx: number, ny: number) {
  return (gx: number, gy: number) => {
    const x = Math.max(0, Math.min(nx - 1.001, gx))
    const y = Math.max(0, Math.min(ny - 1.001, gy))
    const x0 = Math.floor(x)
    const y0 = Math.floor(y)
    const tx = x - x0
    const ty = y - y0
    const i = y0 * nx + x0
    return (
      field[i] * (1 - tx) * (1 - ty) + field[i + 1] * tx * (1 - ty) + field[i + nx] * (1 - tx) * ty + field[i + nx + 1] * tx * ty
    )
  }
}

/**
 * Shaded relief as RGBA pixels, `scale` pixels per grid cell. Lake and border edges are smoothed by
 * interpolating the masks, so they do not show the 1.3 km cells as steps.
 */
export function reliefPixels(grid: ElevationGrid, water: WaterMask, scale: number, exaggeration: number): Uint8ClampedArray {
  const width = grid.nx * scale
  const height = grid.ny * scale
  const pixels = new Uint8ClampedArray(width * height * 4)
  const h = sampler(grid.heights, grid.nx, grid.ny)
  const inRwanda = new Uint8Array(grid.inside.length)
  for (let i = 0; i < inRwanda.length; i++) inRwanda[i] = grid.inside[i] || water.lakes[i] ? 1 : 0
  const wet = sampler(water.water, grid.nx, grid.ny)
  const home = sampler(inRwanda, grid.nx, grid.ny)
  const metresPerCell = CELL_KM * 1000
  for (let py = 0; py < height; py++) {
    const gy = (py + 0.5) / scale - 0.5
    for (let px = 0; px < width; px++) {
      const gx = (px + 0.5) / scale - 0.5
      const o = (py * width + px) * 4
      let rgb: [number, number, number]
      if (wet(gx, gy) >= 0.5) {
        rgb = WATER_RGB
      } else {
        const slopeEast = (h(gx + 0.5, gy) - h(gx - 0.5, gy)) / metresPerCell
        const slopeSouth = (h(gx, gy + 0.5) - h(gx, gy - 0.5)) / metresPerCell
        const shade = hillShade(slopeEast, slopeSouth, exaggeration)
        const base = hypsometric(h(gx, gy))
        const tint = home(gx, gy) >= 0.5 ? base : muted(base)
        rgb = [tint[0] * shade, tint[1] * shade, tint[2] * shade]
      }
      pixels[o] = rgb[0]
      pixels[o + 1] = rgb[1]
      pixels[o + 2] = rgb[2]
      pixels[o + 3] = 255
    }
  }
  return pixels
}

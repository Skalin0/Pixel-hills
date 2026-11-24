import { ELEVATION } from './rwandaElevation'

export interface ElevationGrid {
  lon0: number
  lat1: number
  step: number
  nx: number
  ny: number
  /** Metres, row by row from north to south. */
  heights: Float32Array
  /** 1 where the cell lies inside Rwanda. */
  inside: Uint8Array
  min: number
  max: number
}

function decodeBase64(text: string): Uint8Array {
  const binary = atob(text)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

let cached: ElevationGrid | null = null

export function elevationGrid(): ElevationGrid {
  if (cached) return cached
  const { nx, ny, base, unit } = ELEVATION
  const raw = decodeBase64(ELEVATION.data)
  const bits = decodeBase64(ELEVATION.mask)
  const heights = new Float32Array(nx * ny)
  const inside = new Uint8Array(nx * ny)
  let min = Infinity
  let max = -Infinity
  for (let i = 0; i < nx * ny; i++) {
    const metres = base + raw[i] * unit
    heights[i] = metres
    if (metres < min) min = metres
    if (metres > max) max = metres
    inside[i] = (bits[i >> 3] >> (7 - (i & 7))) & 1
  }
  cached = { lon0: ELEVATION.lon0, lat1: ELEVATION.lat1, step: ELEVATION.step, nx, ny, heights, inside, min, max }
  return cached
}

/** Bilinear height in metres, or null outside the grid. */
export function heightAt(grid: ElevationGrid, lon: number, lat: number): number | null {
  const fx = (lon - grid.lon0) / grid.step
  const fy = (grid.lat1 - lat) / grid.step
  if (fx < 0 || fy < 0 || fx > grid.nx - 1 || fy > grid.ny - 1) return null
  const x0 = Math.min(Math.floor(fx), grid.nx - 2)
  const y0 = Math.min(Math.floor(fy), grid.ny - 2)
  const tx = fx - x0
  const ty = fy - y0
  const h = (x: number, y: number) => grid.heights[y * grid.nx + x]
  return (
    h(x0, y0) * (1 - tx) * (1 - ty) +
    h(x0 + 1, y0) * tx * (1 - ty) +
    h(x0, y0 + 1) * (1 - tx) * ty +
    h(x0 + 1, y0 + 1) * tx * ty
  )
}

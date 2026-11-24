import type { ElevationGrid } from '../../../maps/elevation'
import { CELL_KM, WATER_RGB, WaterMask, hypsometric, muted } from '../common/terrain'

/** Heights are measured from here, so the lowest valleys sit just above the model's floor. */
export const BASE_M = 800
const SKIRT_KM = -0.35
const SKIRT_RGB: [number, number, number] = [58, 46, 38]

export interface TerrainMesh {
  /** x east and z south in km from the grid's centre; y is km above BASE_M before exaggeration. */
  positions: Float32Array
  /** Ground slope east and south (km per km), so the shader can light any exaggeration. */
  slopes: Float32Array
  /** RGBA bytes. */
  colors: Uint8Array
  indices: Uint16Array
  vertexCount: number
  /** Width east–west and depth north–south in km. */
  width: number
  depth: number
}

export function gridCentre(grid: ElevationGrid): { lon: number; lat: number } {
  return { lon: grid.lon0 + ((grid.nx - 1) * grid.step) / 2, lat: grid.lat1 - ((grid.ny - 1) * grid.step) / 2 }
}

export function lonLatToWorld(grid: ElevationGrid, lon: number, lat: number): { x: number; z: number } {
  const centre = gridCentre(grid)
  return { x: ((lon - centre.lon) / grid.step) * CELL_KM, z: ((centre.lat - lat) / grid.step) * CELL_KM }
}

export function worldToLonLat(grid: ElevationGrid, x: number, z: number): { lon: number; lat: number } {
  const centre = gridCentre(grid)
  return { lon: centre.lon + (x / CELL_KM) * grid.step, lat: centre.lat - (z / CELL_KM) * grid.step }
}

/** Colour of one grid cell: water, Rwanda's hypsometric tint, or the muted tint of neighbouring land. */
export function cellColour(grid: ElevationGrid, water: WaterMask, index: number): [number, number, number] {
  if (water.water[index]) return WATER_RGB
  const tint = hypsometric(grid.heights[index])
  return grid.inside[index] ? tint : muted(tint)
}

/** Perimeter cells in order around the grid, used to hang the skirt that gives the model its sides. */
export function perimeter(nx: number, ny: number): number[] {
  const out: number[] = []
  for (let x = 0; x < nx; x++) out.push(x)
  for (let y = 1; y < ny; y++) out.push(y * nx + nx - 1)
  for (let x = nx - 2; x >= 0; x--) out.push((ny - 1) * nx + x)
  for (let y = ny - 2; y > 0; y--) out.push(y * nx)
  return out
}

/** One vertex per grid cell, two triangles per square, plus a skirt hanging down from the edge. */
export function buildTerrainMesh(grid: ElevationGrid, water: WaterMask): TerrainMesh {
  const { nx, ny, heights } = grid
  const ring = perimeter(nx, ny)
  const vertexCount = nx * ny + ring.length
  if (vertexCount > 65535) throw new Error('Grid too large for 16-bit indices')
  const positions = new Float32Array(vertexCount * 3)
  const slopes = new Float32Array(vertexCount * 2)
  const colors = new Uint8Array(vertexCount * 4)
  const centre = gridCentre(grid)
  const height = (x: number, y: number) => heights[Math.max(0, Math.min(ny - 1, y)) * nx + Math.max(0, Math.min(nx - 1, x))]
  for (let y = 0; y < ny; y++) {
    for (let x = 0; x < nx; x++) {
      const i = y * nx + x
      const lon = grid.lon0 + x * grid.step
      const lat = grid.lat1 - y * grid.step
      positions[i * 3] = ((lon - centre.lon) / grid.step) * CELL_KM
      positions[i * 3 + 1] = (heights[i] - BASE_M) / 1000
      positions[i * 3 + 2] = ((centre.lat - lat) / grid.step) * CELL_KM
      if (!water.water[i]) {
        const spanX = (Math.min(nx - 1, x + 1) - Math.max(0, x - 1)) * CELL_KM * 1000
        const spanY = (Math.min(ny - 1, y + 1) - Math.max(0, y - 1)) * CELL_KM * 1000
        slopes[i * 2] = (height(x + 1, y) - height(x - 1, y)) / spanX
        slopes[i * 2 + 1] = (height(x, y + 1) - height(x, y - 1)) / spanY
      }
      const [r, g, b] = cellColour(grid, water, i)
      colors.set([r, g, b, 255], i * 4)
    }
  }
  ring.forEach((cell, k) => {
    const v = nx * ny + k
    positions[v * 3] = positions[cell * 3]
    positions[v * 3 + 1] = SKIRT_KM
    positions[v * 3 + 2] = positions[cell * 3 + 2]
    colors.set([...SKIRT_RGB, 255], v * 4)
  })

  const quads = (nx - 1) * (ny - 1)
  const indices = new Uint16Array(quads * 6 + ring.length * 6)
  let o = 0
  for (let y = 0; y < ny - 1; y++) {
    for (let x = 0; x < nx - 1; x++) {
      const i = y * nx + x
      indices.set([i, i + nx, i + 1, i + 1, i + nx, i + nx + 1], o)
      o += 6
    }
  }
  for (let k = 0; k < ring.length; k++) {
    const a = ring[k]
    const b = ring[(k + 1) % ring.length]
    const a2 = nx * ny + k
    const b2 = nx * ny + ((k + 1) % ring.length)
    indices.set([a, a2, b, b, a2, b2], o)
    o += 6
  }
  return { positions, slopes, colors, indices, vertexCount, width: (nx - 1) * CELL_KM, depth: (ny - 1) * CELL_KM }
}

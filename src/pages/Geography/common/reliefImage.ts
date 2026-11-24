import { elevationGrid } from '../../../maps/elevation'
import { toMap } from '../../../maps/projection'
import { reliefPixels, rwandaWater } from './terrain'

const cache = new Map<string, string>()

/** Shaded relief as an image URL, drawn once per scale and exaggeration and kept for the visit. */
export function reliefImage(scale: number, exaggeration: number): string | null {
  const key = `${scale}:${exaggeration}`
  const cached = cache.get(key)
  if (cached) return cached
  const grid = elevationGrid()
  const canvas = document.createElement('canvas')
  canvas.width = grid.nx * scale
  canvas.height = grid.ny * scale
  const context = canvas.getContext('2d')
  if (!context) return null
  const pixels = reliefPixels(grid, rwandaWater(), scale, exaggeration)
  const image = new ImageData(canvas.width, canvas.height)
  image.data.set(pixels)
  context.putImageData(image, 0, 0)
  const url = canvas.toDataURL('image/png')
  cache.set(key, url)
  return url
}

/** The relief image's place in map units. Cell centres sit half a cell inside the image's edges. */
export function reliefBounds(): { x: number; y: number; width: number; height: number } {
  const grid = elevationGrid()
  const half = grid.step / 2
  const nw = toMap(grid.lon0 - half, grid.lat1 + half)
  const se = toMap(grid.lon0 + (grid.nx - 1) * grid.step + half, grid.lat1 - (grid.ny - 1) * grid.step - half)
  return { x: nw.x, y: nw.y, width: se.x - nw.x, height: se.y - nw.y }
}

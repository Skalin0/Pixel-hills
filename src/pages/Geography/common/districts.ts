import type { ProvinceId } from '../../../data/rwanda'
import { RWANDA_MAP_SIZE, districtShapes, provinceShapes } from '../../../maps/rwandaBoundaries'
import { Box, Point, Ring, interiorPoint, parsePath, pointInShape, ringsBox } from './geometry'

export interface DistrictGeometry {
  name: string
  province: ProvinceId
  d: string
  rings: Ring[]
  box: Box
  /** A point well inside the district, used for markers and labels. */
  point: Point
}

let districtCache: DistrictGeometry[] | null = null
let outlineCache: Ring[][] | null = null

export function districtGeometry(): DistrictGeometry[] {
  if (districtCache) return districtCache
  districtCache = districtShapes.map((shape) => {
    const rings = parsePath(shape.d)
    return { name: shape.name, province: shape.province, d: shape.d, rings, box: ringsBox(rings), point: interiorPoint(rings) }
  })
  return districtCache
}

export function findDistrict(name: string): DistrictGeometry | undefined {
  return districtGeometry().find((district) => district.name === name)
}

export function districtAt(x: number, y: number): DistrictGeometry | undefined {
  return districtGeometry().find((district) => pointInShape(x, y, district.rings))
}

/** Province rings, one entry per province. Together they make Rwanda's outline. */
export function provinceRings(): Ring[][] {
  if (!outlineCache) outlineCache = provinceShapes.map((shape) => parsePath(shape.d))
  return outlineCache
}

export function insideRwanda(x: number, y: number): boolean {
  return provinceRings().some((rings) => pointInShape(x, y, rings))
}

/** All province paths in one string, for drawing the country outline. */
export const RWANDA_OUTLINE_D = provinceShapes.map((shape) => shape.d).join('')

/** Rwanda's extent in map units with a margin, for a viewBox that does not waste space. */
export function rwandaViewBox(margin = 10): string {
  const [x0, y0, x1, y1] = provinceRings().reduce<Box>(
    (box, rings) => {
      const [a, b, c, d] = ringsBox(rings)
      return [Math.min(box[0], a), Math.min(box[1], b), Math.max(box[2], c), Math.max(box[3], d)]
    },
    [RWANDA_MAP_SIZE.width, RWANDA_MAP_SIZE.height, 0, 0],
  )
  const x = Math.floor(x0 - margin)
  const y = Math.floor(y0 - margin)
  return `${x} ${y} ${Math.ceil(x1 + margin) - x} ${Math.ceil(y1 + margin) - y}`
}

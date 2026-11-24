import type { Basin } from '../common/terrain'

export interface LonLat {
  lon: number
  lat: number
}

const EARTH_RADIUS_KM = 6371

/** Great-circle distance in km. */
export function haversineKm(a: LonLat, b: LonLat): number {
  const rad = Math.PI / 180
  const dLat = (b.lat - a.lat) * rad
  const dLon = (b.lon - a.lon) * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)))
}

export interface GroundSample {
  metres: number
  water: boolean
  basin: Basin | null
}

export interface ProfilePoint extends LonLat, GroundSample {
  /** Distance along the line from its start, in km. */
  km: number
}

export interface Profile {
  points: ProfilePoint[]
  /** Distance of each waypoint from the start, in km. */
  stops: number[]
  lengthKm: number
}

/** Samples the ground about every `stepKm` along straight legs between waypoints. */
export function sampleProfile(
  waypoints: LonLat[],
  stepKm: number,
  ground: (lon: number, lat: number) => GroundSample | null,
): Profile {
  const points: ProfilePoint[] = []
  const stops = [0]
  let start = 0
  for (let leg = 0; leg < waypoints.length - 1; leg++) {
    const a = waypoints[leg]
    const b = waypoints[leg + 1]
    const length = haversineKm(a, b)
    const steps = Math.max(1, Math.ceil(length / stepKm))
    for (let k = leg === 0 ? 0 : 1; k <= steps; k++) {
      const t = k / steps
      const lon = a.lon + (b.lon - a.lon) * t
      const lat = a.lat + (b.lat - a.lat) * t
      const sample = ground(lon, lat)
      if (sample) points.push({ lon, lat, km: start + length * t, ...sample })
    }
    start += length
    stops.push(start)
  }
  return { points, stops, lengthKm: start }
}

export interface Span {
  from: number
  to: number
}

function longestRun(points: ProfilePoint[], test: (point: ProfilePoint) => boolean): Span | null {
  let best: Span | null = null
  let runStart: number | null = null
  points.forEach((point, index) => {
    const inRun = test(point)
    if (inRun && runStart === null) runStart = point.km
    const ends = runStart !== null && (!inRun || index === points.length - 1)
    if (ends && runStart !== null) {
      const to = inRun ? point.km : points[index - 1].km
      if (!best || to - runStart > best.to - best.from) best = { from: runStart, to }
      runStart = null
    }
  })
  return best
}

export interface ProfileFeatures {
  highest: ProfilePoint
  lowest: ProfilePoint
  /** Highest ground near the place where the line crosses from the Congo basin to the Nile basin. */
  ridge: ProfilePoint | null
  lake: Span | null
  lowlands: Span | null
}

export const LOWLAND_MAX_M = 1600
const LOWLAND_MIN_LON = 30.2
const RIDGE_WINDOW_KM = 12

export function profileFeatures(points: ProfilePoint[]): ProfileFeatures {
  let highest = points[0]
  let lowest = points[0]
  for (const point of points) {
    if (point.metres > highest.metres) highest = point
    if (point.metres < lowest.metres) lowest = point
  }
  let ridge: ProfilePoint | null = null
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1].basin
    const b = points[i].basin
    if (a === null || b === null || a === b) continue
    const crossing = points[i].km
    for (const point of points) {
      if (Math.abs(point.km - crossing) <= RIDGE_WINDOW_KM && !point.water && (!ridge || point.metres > ridge.metres)) ridge = point
    }
    break
  }
  const lake = longestRun(points, (point) => point.water)
  const lowlands = longestRun(points, (point) => !point.water && point.lon >= LOWLAND_MIN_LON && point.metres <= LOWLAND_MAX_M)
  return { highest, lowest, ridge, lake, lowlands: lowlands && lowlands.to - lowlands.from >= 6 ? lowlands : null }
}

export function nearestPlace<T extends LonLat>(placesList: T[], point: LonLat): { place: T; km: number } {
  let best = placesList[0]
  let bestKm = Infinity
  for (const place of placesList) {
    const km = haversineKm(place, point)
    if (km < bestKm) {
      best = place
      bestKm = km
    }
  }
  return { place: best, km: bestKm }
}

// The geography map draws longitude and latitude on a square grid (no curvature correction).
// These constants reproduce the projected geoBoundaries paths in rwandaBoundaries.ts:
// 218.04 map units per degree, centred on 29.8805°E, 1.9432°S, in a 480 × 520 view.
import { RWANDA_MAP_SIZE } from './rwandaBoundaries'

export const MAP_UNITS_PER_DEGREE = 218.04
const CENTRE_LON = 29.880517
const CENTRE_LAT = -1.943194

export interface MapPoint {
  x: number
  y: number
}

export function toMap(lon: number, lat: number): MapPoint {
  return {
    x: RWANDA_MAP_SIZE.width / 2 + (lon - CENTRE_LON) * MAP_UNITS_PER_DEGREE,
    y: RWANDA_MAP_SIZE.height / 2 - (lat - CENTRE_LAT) * MAP_UNITS_PER_DEGREE,
  }
}

export function fromMap(x: number, y: number): { lon: number; lat: number } {
  return {
    lon: CENTRE_LON + (x - RWANDA_MAP_SIZE.width / 2) / MAP_UNITS_PER_DEGREE,
    lat: CENTRE_LAT - (y - RWANDA_MAP_SIZE.height / 2) / MAP_UNITS_PER_DEGREE,
  }
}

/** Kilometres per map unit, east–west, near the middle of Rwanda. */
export const KM_PER_MAP_UNIT = (111.32 * Math.cos((CENTRE_LAT * Math.PI) / 180)) / MAP_UNITS_PER_DEGREE

// Virunga volcanoes and the 3 February 2008 Lake Kivu earthquake.
// Summit heights are the figures commonly given in metres above sea level.
// The earthquake is the USGS event of 3 February 2008, 07:34 UTC (09:34 in Rwanda): Mw 5.9,
// epicentre 2.317°S, 28.879°E, depth listed as 10 km. Sources disagree on how many people died,
// so this lab describes the damage without a death toll.

export type VolcanoWhere = 'rwanda' | 'border' | 'drc'

export interface Volcano {
  id: string
  name: string
  lon: number
  lat: number
  metres: number
  where: VolcanoWhere
  active: boolean
  /** Year of the last eruption, when a historical eruption is known. */
  lastEruption: number | null
}

export const volcanoes: Volcano[] = [
  { id: 'karisimbi', name: 'Karisimbi', lon: 29.45, lat: -1.506, metres: 4507, where: 'border', active: false, lastEruption: null },
  { id: 'mikeno', name: 'Mikeno', lon: 29.42, lat: -1.46, metres: 4437, where: 'drc', active: false, lastEruption: null },
  { id: 'muhabura', name: 'Muhabura', lon: 29.678, lat: -1.384, metres: 4127, where: 'rwanda', active: false, lastEruption: null },
  { id: 'bisoke', name: 'Bisoke', lon: 29.492, lat: -1.46, metres: 3711, where: 'border', active: false, lastEruption: 1957 },
  { id: 'sabyinyo', name: 'Sabyinyo', lon: 29.595, lat: -1.4, metres: 3669, where: 'border', active: false, lastEruption: null },
  { id: 'gahinga', name: 'Gahinga', lon: 29.646, lat: -1.387, metres: 3474, where: 'border', active: false, lastEruption: null },
  { id: 'nyiragongo', name: 'Nyiragongo', lon: 29.25, lat: -1.522, metres: 3470, where: 'drc', active: true, lastEruption: 2021 },
  { id: 'nyamuragira', name: 'Nyamuragira', lon: 29.2, lat: -1.408, metres: 3058, where: 'drc', active: true, lastEruption: null },
]

export const KIVU_QUAKE = {
  magnitude: 5.9,
  depthKm: 10,
  lon: 28.879,
  lat: -2.317,
  localTime: '09:34',
  date: '3 February 2008',
} as const

export type Feel = 'strong' | 'moderate' | 'light' | 'weak' | 'rare'

/**
 * Classroom sketch of how felt shaking changes with distance.
 * It is tuned so the real 2008 quake (Mw 5.9) is strong within about 25 km
 * and only light around 100–150 km. Each extra magnitude unit doubles those distances.
 * Real shaking also depends on depth, rock, and buildings. This is not a warning.
 */
export function feelBand(distanceKm: number, magnitude: number): Feel {
  const scale = 2 ** (magnitude - KIVU_QUAKE.magnitude)
  const scaled = distanceKm / scale
  if (scaled < 25) return 'strong'
  if (scaled < 70) return 'moderate'
  if (scaled < 150) return 'light'
  if (scaled < 300) return 'weak'
  return 'rare'
}

/** Outer radius, in km, of each band at this magnitude. */
export function bandRadiusKm(feel: Feel, magnitude: number): number {
  const scale = 2 ** (magnitude - KIVU_QUAKE.magnitude)
  const edge = { strong: 25, moderate: 70, light: 150, weak: 300, rare: 300 }[feel]
  return edge * scale
}

// Classroom facts for the resources lab.
// Minerals: U.S. Geological Survey, Minerals Yearbook 2024, Rwanda chapter.
//   Cassiterite concentrate 6,485 t (about 4,100 t of tin metal). Wolframite concentrate 2,741 t.
//   Columbite-tantalite (coltan) concentrate estimated at about 1,300 t.
//   Rutongo and Musha are Trinity Metals cassiterite mines. Nyakabingo is their wolframite mine.
// Power: installed megawatts from Rwanda Energy Group, Least Cost Power Development Plan, 2024 review
//   (September 2025). REG’s annual report for the year ending June 2024 counted 406 MW of installed
//   capacity, before the later fleet total in that review.
// Positions are approximate, close enough to put the pin in the right district.

export type PowerKind = 'hydro' | 'methane' | 'peat' | 'solar'
export type MineralKind = 'cassiterite' | 'wolframite'

export interface Mine {
  id: string
  name: string
  district: string
  mineral: MineralKind
  lon: number
  lat: number
}

export interface PowerPlant {
  id: string
  name: string
  district: string
  kind: PowerKind
  mw: number
  year: number
  lon: number
  lat: number
  /** True when mw is Rwanda’s share of a regional plant, not the whole dam. */
  share: boolean
}

export interface LandMark {
  id: string
  name: string
  nameRw: string
  lon: number
  lat: number
  kind: 'lake' | 'park'
}

export const MINERALS_2024 = {
  cassiteriteTonnes: 6485,
  tinMetalTonnes: 4100,
  cassiteriteTinPercent: 63,
  wolframiteTonnes: 2741,
  coltanTonnes: 1300,
  primaryTinTonnes: 1002,
} as const

/** REG annual report, year ending June 2024. */
export const CAPACITY_FY_2024_MW = 406

export const mines: Mine[] = [
  { id: 'rutongo', name: 'Rutongo', district: 'Rulindo', mineral: 'cassiterite', lon: 30.02, lat: -1.74 },
  { id: 'musha', name: 'Musha', district: 'Rwamagana', mineral: 'cassiterite', lon: 30.4, lat: -1.93 },
  { id: 'nyakabingo', name: 'Nyakabingo', district: 'Rulindo', mineral: 'wolframite', lon: 29.97, lat: -1.78 },
]

export const powerPlants: PowerPlant[] = [
  { id: 'nyabarongo', name: 'Nyabarongo I', district: 'Muhanga', kind: 'hydro', mw: 28, year: 2014, lon: 29.79, lat: -2.04, share: false },
  { id: 'mukungwa', name: 'Mukungwa I', district: 'Musanze', kind: 'hydro', mw: 12, year: 1982, lon: 29.66, lat: -1.55, share: false },
  { id: 'ntaruka', name: 'Ntaruka', district: 'Burera', kind: 'hydro', mw: 11.25, year: 1959, lon: 29.75, lat: -1.43, share: false },
  { id: 'rukarara', name: 'Rukarara I', district: 'Nyamagabe', kind: 'hydro', mw: 9, year: 2010, lon: 29.51, lat: -2.46, share: false },
  { id: 'rusumo', name: 'Rusumo Falls', district: 'Kirehe', kind: 'hydro', mw: 26.7, year: 2023, lon: 30.78, lat: -2.38, share: true },
  { id: 'splk', name: 'Shema Power Lake Kivu', district: 'Rubavu', kind: 'methane', mw: 56, year: 2023, lon: 29.27, lat: -1.7, share: false },
  { id: 'kivuwatt', name: 'KivuWatt', district: 'Karongi', kind: 'methane', mw: 26.19, year: 2016, lon: 29.35, lat: -2.06, share: false },
  { id: 'hakan', name: 'Hakan', district: 'Gisagara', kind: 'peat', mw: 70, year: 2021, lon: 29.84, lat: -2.62, share: false },
  { id: 'gishoma', name: 'Gishoma', district: 'Rusizi', kind: 'peat', mw: 15, year: 2016, lon: 29.02, lat: -2.55, share: false },
  { id: 'gigawatt', name: 'Gigawatt Rwamagana', district: 'Rwamagana', kind: 'solar', mw: 8.5, year: 2014, lon: 30.42, lat: -1.95, share: false },
  { id: 'nasho', name: 'Nasho', district: 'Kirehe', kind: 'solar', mw: 3.3, year: 2017, lon: 30.73, lat: -2.22, share: false },
]

export const landMarks: LandMark[] = [
  { id: 'kivu', name: 'Lake Kivu', nameRw: 'Ikiyaga cya Kivu', lon: 29.15, lat: -2.0, kind: 'lake' },
  { id: 'nyungwe', name: 'Nyungwe', nameRw: 'Nyungwe', lon: 29.25, lat: -2.47, kind: 'park' },
  { id: 'volcanoes', name: 'Volcanoes National Park', nameRw: 'Pariki y’Ibirunga', lon: 29.53, lat: -1.47, kind: 'park' },
  { id: 'akagera', name: 'Akagera', nameRw: 'Akagera', lon: 30.65, lat: -1.78, kind: 'park' },
]

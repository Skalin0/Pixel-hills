import type { ElementInfo } from '../../../data/chemistry/elementInfo'
import { mixHex } from '../../../data/chemistry/indicators'

export function kelvinToCelsius(kelvin: number): number {
  return kelvin - 273.15
}

function decimalsOf(value: number): number {
  const text = String(value)
  const dot = text.indexOf('.')
  return dot < 0 ? 0 : text.length - dot - 1
}

/** °C with no more precision than the kelvin value it came from (at most one decimal). */
export function celsiusText(kelvin: number): string {
  const decimals = Math.min(1, decimalsOf(kelvin))
  const value = Number(kelvinToCelsius(kelvin).toFixed(decimals))
  const text = (Object.is(value, -0) ? 0 : value).toFixed(decimals)
  return text.startsWith('-') ? `−${text.slice(1)}` : text
}

export interface Place {
  /** IUPAC group 1-18, or null for the lanthanoid and actinoid rows. */
  group: number | null
  period: number
  fBlock: boolean
}

/** The table in src/data/elements.ts keeps lanthanoids in row 9 and actinoids in row 10. */
export function placeFromGrid(column: number, row: number): Place {
  if (row === 9) return { group: null, period: 6, fBlock: true }
  if (row === 10) return { group: null, period: 7, fBlock: true }
  return { group: column, period: row, fBlock: false }
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']

/** Older main-group numbering still used in many school books: 1 → I, 2 → II, 13 → III … 18 → VIII. */
export function romanGroup(group: number | null): string | null {
  if (group === 1 || group === 2) return ROMAN[group - 1]
  if (group !== null && group >= 13 && group <= 18) return ROMAN[group - 11]
  return null
}

export type NumericKey = 'mass' | 'meltingK' | 'boilingK' | 'density' | 'electronegativity' | 'atomicRadiusPm' | 'ionizationEv'

export const NUMERIC_KEYS: NumericKey[] = ['atomicRadiusPm', 'electronegativity', 'ionizationEv', 'meltingK', 'boilingK', 'density', 'mass']

/** A numeric property, or null when there is no data. A mass in brackets, such as "(98)", is a mass number. */
export function numericValue(info: ElementInfo, key: NumericKey): number | null {
  if (key === 'mass') {
    if (typeof info.mass === 'number') return info.mass
    const parsed = Number(String(info.mass).replace(/[()]/g, ''))
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null
  }
  const value = info[key]
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

export interface Scale {
  min: number
  max: number
  log: boolean
}

/** Spans the values that exist. Returns null when every value is missing. */
export function scaleFor(values: Array<number | null>, options: { log?: boolean; fromZero?: boolean } = {}): Scale | null {
  const present = values.filter((v): v is number => v !== null && Number.isFinite(v) && (!options.log || v > 0))
  if (present.length === 0) return null
  const max = Math.max(...present)
  const min = options.fromZero ? 0 : Math.min(...present)
  return { min, max, log: Boolean(options.log) }
}

/** Where a value sits on the scale, from 0 to 1. */
export function scalePosition(scale: Scale, value: number): number {
  if (scale.log) {
    const lo = Math.log10(scale.min)
    const hi = Math.log10(scale.max)
    if (hi === lo) return 1
    return clamp01((Math.log10(Math.max(value, scale.min)) - lo) / (hi - lo))
  }
  if (scale.max === scale.min) return 1
  return clamp01((value - scale.min) / (scale.max - scale.min))
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

/** Viridis-like stops, readable on the dark panel and kinder to colour-blind eyes than red-green. */
const RAMP = ['#3e2a7a', '#3b528b', '#21918c', '#5ec962', '#fde725']

export const NO_DATA_COLOUR = '#3a404c'

export function rampColour(t: number): string {
  const x = clamp01(t) * (RAMP.length - 1)
  const i = Math.min(RAMP.length - 2, Math.floor(x))
  return mixHex(RAMP[i], RAMP[i + 1], x - i)
}

export function heatColour(value: number | null, scale: Scale | null): string {
  if (value === null || scale === null) return NO_DATA_COLOUR
  return rampColour(scalePosition(scale, value))
}

/** Dark text on light cells and light text on dark ones. */
export function textOn(hex: string): string {
  const n = parseInt(hex.slice(1), 16)
  const lum = 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)
  return lum > 140 ? '#101318' : '#ffffff'
}

/** Evenly spaced legend values; for a log scale, evenly spaced powers. */
export function legendTicks(scale: Scale, count = 5): number[] {
  const ticks: number[] = []
  for (let i = 0; i < count; i += 1) {
    const t = i / (count - 1)
    ticks.push(scale.log ? 10 ** (Math.log10(scale.min) + t * (Math.log10(scale.max) - Math.log10(scale.min))) : scale.min + t * (scale.max - scale.min))
  }
  return ticks
}

export function extremes(list: ElementInfo[], key: NumericKey): { highest: ElementInfo; lowest: ElementInfo } | null {
  let highest: ElementInfo | null = null
  let lowest: ElementInfo | null = null
  for (const item of list) {
    const value = numericValue(item, key)
    if (value === null) continue
    if (!highest || value > (numericValue(highest, key) ?? -Infinity)) highest = item
    if (!lowest || value < (numericValue(lowest, key) ?? Infinity)) lowest = item
  }
  return highest && lowest ? { highest, lowest } : null
}

function fold(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

/** Exact symbol first, then names that start with the query, then names that contain it. */
export function searchElements(query: string, list: ElementInfo[], limit = 6): ElementInfo[] {
  const q = fold(query)
  if (!q) return []
  const scored: Array<{ item: ElementInfo; score: number }> = []
  for (const item of list) {
    let score = 0
    if (item.symbol.toLowerCase() === q) score = 4
    else if (/^\d+$/.test(q) && String(item.number) === q) score = 4
    else if (item.search.some((word) => fold(word).startsWith(q))) score = 2
    else if (q.length >= 3 && item.search.some((word) => fold(word).includes(q))) score = 1
    if (score > 0) scored.push({ item, score })
  }
  scored.sort((a, b) => b.score - a.score || a.item.number - b.item.number)
  return scored.slice(0, limit).map((entry) => entry.item)
}

export type PickResult = { kind: 'added' | 'removed'; next: number[] } | { kind: 'full'; next: number[] }

/** Tapping a picked element removes it; tapping a new one adds it unless four are already picked. */
export function togglePick(current: number[], number: number, max = 4): PickResult {
  if (current.includes(number)) return { kind: 'removed', next: current.filter((n) => n !== number) }
  if (current.length >= max) return { kind: 'full', next: current }
  return { kind: 'added', next: [...current, number] }
}

export function signed(n: number): string {
  if (n > 0) return `+${n}`
  if (n < 0) return `−${Math.abs(n)}`
  return '0'
}

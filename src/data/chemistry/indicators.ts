/**
 * Approximate indicator colours for the pH and titration labs.
 * Colour-change ranges are the usual school values: litmus 4.5–8.3, methyl orange 3.1–4.4,
 * phenolphthalein 8.2–10. Universal indicator and red cabbage follow typical school charts.
 */
export type IndicatorId = 'universal' | 'litmus' | 'phenolphthalein' | 'methyl-orange' | 'red-cabbage'

export type ColourName =
  | 'red'
  | 'orange'
  | 'yellow'
  | 'yellow-green'
  | 'green'
  | 'blue-green'
  | 'blue'
  | 'purple'
  | 'colourless'
  | 'pale-pink'
  | 'pink'
  | 'deep-pink'
  | 'red-purple'

export const COLOUR_NAMES: Record<ColourName, { en: string; rw: string }> = {
  red: { en: 'red', rw: 'umutuku' },
  orange: { en: 'orange', rw: 'icunga' },
  yellow: { en: 'yellow', rw: 'umuhondo' },
  'yellow-green': { en: 'yellow-green', rw: 'umuhondo w’icyatsi' },
  green: { en: 'green', rw: 'icyatsi' },
  'blue-green': { en: 'blue-green', rw: 'ubururu bw’icyatsi' },
  blue: { en: 'blue', rw: 'ubururu' },
  purple: { en: 'purple', rw: 'move' },
  colourless: { en: 'colourless', rw: 'nta bara' },
  'pale-pink': { en: 'pale pink', rw: 'iroza ryoroheje' },
  pink: { en: 'pink', rw: 'iroza' },
  'deep-pink': { en: 'deep pink', rw: 'iroza ryijimye' },
  'red-purple': { en: 'red-purple', rw: 'umutuku wa move' },
}

export interface IndicatorColour {
  /** Colour of the indicator itself, for example '#ff3fa4'. */
  hex: string
  /** How strongly it tints the liquid: 0 is colourless, 1 is full colour. */
  strength: number
  name: ColourName
}

export const INDICATOR_RANGES: Record<IndicatorId, [number, number] | null> = {
  universal: null,
  litmus: [4.5, 8.3],
  phenolphthalein: [8.2, 10],
  'methyl-orange': [3.1, 4.4],
  'red-cabbage': null,
}

type Stop = [number, string]

const UNIVERSAL: Stop[] = [
  [0, '#c4161c'],
  [1, '#e2231a'],
  [2, '#ee4323'],
  [3, '#f47a20'],
  [4, '#f9a825'],
  [5, '#f7d117'],
  [6, '#c5d52e'],
  [7, '#4fb648'],
  [8, '#1f9e75'],
  [9, '#1a8fa6'],
  [10, '#2d6fbf'],
  [11, '#3d4fb0'],
  [12, '#5a3aa0'],
  [13, '#6b2c92'],
  [14, '#55206f'],
]

const CABBAGE: Stop[] = [
  [0, '#c8102e'],
  [2, '#d81f4f'],
  [4, '#c23a8c'],
  [6, '#8a3fa8'],
  [7, '#6a4cb6'],
  [8, '#3a6ed0'],
  [10, '#1f9f96'],
  [12, '#46b83d'],
  [13, '#b4cf31'],
  [14, '#ecd12f'],
]

const LITMUS: Stop[] = [
  [0, '#d32f45'],
  [4.5, '#d32f45'],
  [6.4, '#8b4aa6'],
  [8.3, '#2f67d0'],
  [14, '#2f67d0'],
]

const METHYL_ORANGE: Stop[] = [
  [0, '#e3342a'],
  [3.1, '#e3342a'],
  [3.75, '#f5841f'],
  [4.4, '#f6cf26'],
  [14, '#f6cf26'],
]

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function rgbToHex([r, g, b]: [number, number, number]): string {
  return `#${[r, g, b].map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`
}

export function mixHex(a: string, b: string, t: number): string {
  const x = hexToRgb(a)
  const y = hexToRgb(b)
  const k = Math.min(1, Math.max(0, t))
  return rgbToHex([x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k, x[2] + (y[2] - x[2]) * k])
}

function ramp(stops: Stop[], pH: number): string {
  if (pH <= stops[0][0]) return stops[0][1]
  for (let i = 1; i < stops.length; i += 1) {
    const [p1, c1] = stops[i]
    const [p0, c0] = stops[i - 1]
    if (pH <= p1) return mixHex(c0, c1, (pH - p0) / (p1 - p0))
  }
  return stops[stops.length - 1][1]
}

function universalName(pH: number): ColourName {
  if (pH < 3) return 'red'
  if (pH < 4.5) return 'orange'
  if (pH < 5.5) return 'yellow'
  if (pH < 6.5) return 'yellow-green'
  if (pH < 7.5) return 'green'
  if (pH < 9.5) return 'blue-green'
  if (pH < 11) return 'blue'
  return 'purple'
}

function cabbageName(pH: number): ColourName {
  if (pH < 3.5) return 'red'
  if (pH < 5) return 'red-purple'
  if (pH < 7.5) return 'purple'
  if (pH < 9) return 'blue'
  if (pH < 11) return 'blue-green'
  if (pH < 12.8) return 'green'
  return 'yellow'
}

export const PHENOLPHTHALEIN_PINK = '#ff3fa4'
const PHENOLPHTHALEIN_DEEP = '#d4007a'

export function phenolphthalein(pH: number): IndicatorColour {
  if (pH < 8.2) return { hex: PHENOLPHTHALEIN_PINK, strength: 0, name: 'colourless' }
  if (pH < 10) {
    const t = (pH - 8.2) / 1.8
    return { hex: PHENOLPHTHALEIN_PINK, strength: 0.18 + 0.6 * t, name: pH < 9.3 ? 'pale-pink' : 'pink' }
  }
  const t = Math.min(1, (pH - 10) / 1.5)
  return { hex: mixHex(PHENOLPHTHALEIN_PINK, PHENOLPHTHALEIN_DEEP, t), strength: 0.78 + 0.2 * t, name: pH < 11 ? 'pink' : 'deep-pink' }
}

export function methylOrange(pH: number): IndicatorColour {
  const name: ColourName = pH < 3.1 ? 'red' : pH <= 4.4 ? 'orange' : 'yellow'
  return { hex: ramp(METHYL_ORANGE, pH), strength: 0.85, name }
}

export function litmus(pH: number): IndicatorColour {
  const name: ColourName = pH < 5 ? 'red' : pH <= 8 ? 'purple' : 'blue'
  return { hex: ramp(LITMUS, pH), strength: 0.85, name }
}

export function universalIndicator(pH: number): IndicatorColour {
  return { hex: ramp(UNIVERSAL, pH), strength: 0.9, name: universalName(pH) }
}

export function redCabbage(pH: number): IndicatorColour {
  return { hex: ramp(CABBAGE, pH), strength: 0.85, name: cabbageName(pH) }
}

export function indicatorColour(id: IndicatorId, pH: number): IndicatorColour {
  const p = Math.min(14, Math.max(0, pH))
  switch (id) {
    case 'universal':
      return universalIndicator(p)
    case 'litmus':
      return litmus(p)
    case 'phenolphthalein':
      return phenolphthalein(p)
    case 'methyl-orange':
      return methylOrange(p)
    case 'red-cabbage':
      return redCabbage(p)
  }
}

/** Colour of a liquid tinted by an indicator, starting from a pale, nearly clear liquid. */
export function tintedLiquid(colour: IndicatorColour, base = '#dfe9f2'): string {
  return mixHex(base, colour.hex, colour.strength)
}

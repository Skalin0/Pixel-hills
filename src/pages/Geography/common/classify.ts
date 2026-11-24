/** Rounds to two significant figures, so legend classes read as 360,000 rather than 358,433. */
export function roundNice(value: number): number {
  if (value === 0 || !Number.isFinite(value)) return value
  const magnitude = 10 ** (Math.floor(Math.log10(Math.abs(value))) - 1)
  return Math.round(value / magnitude) * magnitude
}

/** Upper edges between classes (classes − 1 of them) that put about the same number of values in each class. */
export function quantileBreaks(values: number[], classes: number): number[] {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b)
  if (sorted.length === 0 || classes < 2) return []
  const breaks: number[] = []
  for (let k = 1; k < classes; k++) {
    const position = (k / classes) * sorted.length
    const index = Math.min(sorted.length - 1, Math.max(1, Math.round(position)))
    const edge = roundNice((sorted[index - 1] + sorted[index]) / 2)
    if (edge > sorted[0] && edge <= sorted[sorted.length - 1] && (breaks.length === 0 || edge > breaks[breaks.length - 1])) {
      breaks.push(edge)
    }
  }
  return breaks
}

/** Class 0 holds values below breaks[0]; the last class holds values at or above the last break. */
export function classIndex(value: number, breaks: number[]): number {
  let index = 0
  while (index < breaks.length && value >= breaks[index]) index++
  return index
}

export interface ClassRange {
  from: number | null
  to: number | null
}

export function classRanges(breaks: number[]): ClassRange[] {
  const ranges: ClassRange[] = []
  for (let i = 0; i <= breaks.length; i++) {
    ranges.push({ from: i === 0 ? null : breaks[i - 1], to: i === breaks.length ? null : breaks[i] })
  }
  return ranges
}

/** Picks colours spread across a palette when there are fewer classes than colours. */
export function paletteFor(palette: readonly string[], classes: number): string[] {
  if (classes >= palette.length) return [...palette]
  if (classes === 1) return [palette[palette.length - 1]]
  return Array.from({ length: classes }, (_, i) => palette[Math.round((i * (palette.length - 1)) / (classes - 1))])
}

/** Sequential palettes with lightness rising with the value, so they read in grey and for colour-blind students. */
export const PALETTES = {
  viridis: ['#46327e', '#365c8d', '#277f8e', '#1fa187', '#4ac16d', '#bddf26'],
  greens: ['#2d6a4f', '#40916c', '#52b788', '#74c69d', '#b7e4c7', '#d8f3dc'],
  blues: ['#1d4f8c', '#2b6cb0', '#3f8bd0', '#63a9e3', '#93c8f0', '#c8e4fa'],
  warm: ['#7a2a5a', '#a63c5a', '#cf5a4f', '#ea8146', '#f6ae4b', '#fbdc6a'],
} as const

import { ClimateStation, SEASONS } from '../../../data/geography/climate'

export const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const

export const MONTHS_RW = [
  'Mutarama',
  'Gashyantare',
  'Werurwe',
  'Mata',
  'Gicurasi',
  'Kamena',
  'Nyakanga',
  'Kanama',
  'Nzeli',
  'Ukwakira',
  'Ugushyingo',
  'Ukuboza',
] as const

export function annualRain(station: ClimateStation): number {
  return station.rainMm.reduce((sum, mm) => sum + mm, 0)
}

/** Mean of the monthly (max + min) / 2. Null when the station has no temperature normals. */
export function meanTemperature(station: ClimateStation): number | null {
  if (!station.tmax || !station.tmin) return null
  let sum = 0
  for (let month = 0; month < 12; month++) sum += (station.tmax[month] + station.tmin[month]) / 2
  return sum / 12
}

export function extremeMonth(values: number[], which: 'min' | 'max'): number {
  let index = 0
  values.forEach((value, month) => {
    if (which === 'min' ? value < values[index] : value > values[index]) index = month
  })
  return index
}

export function seasonOf(month: number): (typeof SEASONS)[number] {
  const season = SEASONS.find((item) => (item.months as readonly number[]).includes(month))
  if (!season) throw new Error(`Month ${month} is not in a season`)
  return season
}

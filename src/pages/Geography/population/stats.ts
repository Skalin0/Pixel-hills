import { DistrictCensus, NATIONAL_POPULATION } from '../../../data/geography/census'

export type CensusYear = 2002 | 2012 | 2022

export function population(row: DistrictCensus, year: CensusYear): number {
  if (year === 2002) return row.pop2002
  if (year === 2012) return row.pop2012
  return row.pop2022
}

/** People per square kilometre. Area includes lake water that falls inside the district outline. */
export function density(row: DistrictCensus, year: CensusYear): number {
  return population(row, year) / row.areaKm2
}

/** Percent change from the 2012 census to the 2022 census. */
export function growthPercent(row: DistrictCensus): number {
  return ((row.pop2022 - row.pop2012) / row.pop2012) * 100
}

export function nationalPopulation(year: CensusYear): number {
  if (year === 2002) return NATIONAL_POPULATION.pop2002
  if (year === 2012) return NATIONAL_POPULATION.pop2012
  return NATIONAL_POPULATION.pop2022
}

/** 1 is the greatest value. Equal values share the better rank. */
export function rankBy(rows: DistrictCensus[], value: (row: DistrictCensus) => number, name: string): number {
  const mine = rows.find((row) => row.name === name)
  if (!mine) return rows.length
  const mineValue = value(mine)
  return 1 + rows.filter((row) => value(row) > mineValue).length
}

export function fastestGrowth(rows: DistrictCensus[]): DistrictCensus {
  return rows.reduce((best, row) => (growthPercent(row) > growthPercent(best) ? row : best))
}

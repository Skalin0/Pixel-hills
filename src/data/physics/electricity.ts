/**
 * Residential electricity bands used for the bill sketch.
 * RURA prices from 1 October 2025, in Rwandan francs per kWh, before VAT.
 * 0–20 kWh at 89, the next 30 kWh (through 50) at 310, and the rest at 369.
 */

export interface TariffBand {
  /** kWh included in this band. The last band has no upper limit. */
  upToKwh: number
  francsPerKwh: number
}

export const RESIDENTIAL_BANDS: TariffBand[] = [
  { upToKwh: 20, francsPerKwh: 89 },
  { upToKwh: 50, francsPerKwh: 310 },
  { upToKwh: Number.POSITIVE_INFINITY, francsPerKwh: 369 },
]

export interface BillSlice {
  kwh: number
  francsPerKwh: number
  francs: number
}

export function applianceKwh(watts: number, count: number, hoursPerDay: number, days: number): number {
  return (Math.max(0, watts) * Math.max(0, count) * Math.max(0, hoursPerDay) * Math.max(0, days)) / 1000
}

export function residentialBill(kwh: number): { slices: BillSlice[]; totalFrancs: number } {
  let remaining = Math.max(0, kwh)
  let floor = 0
  const slices: BillSlice[] = []
  for (const band of RESIDENTIAL_BANDS) {
    if (remaining <= 0) break
    const width = Number.isFinite(band.upToKwh) ? Math.min(remaining, band.upToKwh - floor) : remaining
    if (width > 0) {
      slices.push({ kwh: width, francsPerKwh: band.francsPerKwh, francs: width * band.francsPerKwh })
      remaining -= width
    }
    floor = band.upToKwh
  }
  const totalFrancs = slices.reduce((sum, slice) => sum + slice.francs, 0)
  return { slices, totalFrancs }
}

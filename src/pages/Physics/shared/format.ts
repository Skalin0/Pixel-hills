/** Readout formatting shared by the newer physics labs. Thousands use commas in both languages, as elsewhere on the site. */

export function formatNumber(value: number, digits = 0): string {
  if (!Number.isFinite(value)) return '—'
  const factor = 10 ** digits
  const rounded = Math.round(value * factor) / factor
  return (Object.is(rounded, -0) ? 0 : rounded).toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

/** Three significant figures for small values, whole numbers for large ones. */
export function formatSmart(value: number): string {
  if (!Number.isFinite(value)) return '—'
  const size = Math.abs(value)
  if (size >= 100) return formatNumber(value, 0)
  if (size >= 10) return formatNumber(value, 1)
  if (size >= 0.1) return formatNumber(value, 2)
  if (size === 0) return '0'
  return formatNumber(value, 3)
}

export function formatFrw(value: number): string {
  return `${formatNumber(Math.round(value))} Frw`
}

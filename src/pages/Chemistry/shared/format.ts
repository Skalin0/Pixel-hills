const SUPERSCRIPT: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '-': '⁻',
  '+': '⁺',
}

export function superscript(text: string): string {
  return [...text].map((ch) => SUPERSCRIPT[ch] ?? ch).join('')
}

/** Scientific notation as written in class, e.g. 0.001 → "1.0 × 10⁻³". */
export function sciNotation(value: number, figures = 2): string {
  if (!Number.isFinite(value)) return '—'
  if (value === 0) return '0'
  const sign = value < 0 ? '−' : ''
  let exponent = Math.floor(Math.log10(Math.abs(value)))
  let mantissa = Math.abs(value) / 10 ** exponent
  let text = mantissa.toFixed(figures - 1)
  if (Number(text) >= 10) {
    exponent += 1
    mantissa /= 10
    text = mantissa.toFixed(figures - 1)
  }
  return `${sign}${text} × 10${superscript(String(exponent))}`
}

/** Fixed decimals with a real minus sign, so negative values read clearly. */
export function fixed(value: number, decimals: number): string {
  const text = value.toFixed(decimals)
  return text.startsWith('-') ? `−${text.slice(1)}` : text
}

/** A few significant figures, without exponent notation for everyday sizes. */
export function sig(value: number, figures = 3): string {
  if (value === 0) return '0'
  const abs = Math.abs(value)
  if (abs >= 10 ** figures) return fixed(Math.round(value), 0)
  const decimals = Math.max(0, figures - 1 - Math.floor(Math.log10(abs)))
  return fixed(Number(value.toFixed(decimals)), decimals).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '')
}

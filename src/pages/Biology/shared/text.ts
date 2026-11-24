/** A short text in both site languages. */
export interface Bi {
  en: string
  rw: string
}

export function bi(en: string, rw: string): Bi {
  return { en, rw }
}

export function percent(value: number, digits = 0): string {
  return `${(value * 100).toFixed(digits)}%`
}

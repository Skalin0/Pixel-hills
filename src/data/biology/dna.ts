/** Base-pairing rules for a classroom DNA strand. U is not accepted: this lab is DNA, not RNA. */

const PAIRS: Record<string, string> = { A: 'T', T: 'A', G: 'C', C: 'G' }
const BONDS: Record<string, number> = { A: 2, T: 2, G: 3, C: 3 }

export function isBase(letter: string): boolean {
  return letter in PAIRS
}

export function complementBase(letter: string): string | null {
  return PAIRS[letter.toUpperCase()] ?? null
}

/** Returns null if any character is not A, T, G or C. */
export function complementStrand(sequence: string): string | null {
  const clean = sequence.toUpperCase().replace(/\s/g, '')
  if (!clean) return ''
  let out = ''
  for (const letter of clean) {
    const pair = complementBase(letter)
    if (!pair) return null
    out += pair
  }
  return out
}

export function hydrogenBonds(sequence: string): number | null {
  const clean = sequence.toUpperCase().replace(/\s/g, '')
  let total = 0
  for (const letter of clean) {
    const bonds = BONDS[letter]
    if (!bonds) return null
    total += bonds
  }
  return total
}

/** Share of the strand that is G or C, from 0 to 1. Empty strand is null. */
export function gcFraction(sequence: string): number | null {
  const clean = sequence.toUpperCase().replace(/\s/g, '')
  if (!clean) return null
  let gc = 0
  for (const letter of clean) {
    if (letter !== 'A' && letter !== 'T' && letter !== 'G' && letter !== 'C') return null
    if (letter === 'G' || letter === 'C') gc += 1
  }
  return gc / clean.length
}

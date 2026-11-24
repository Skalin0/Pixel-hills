/** A resting stroke volume used in school. Output is litres per minute. */

export const STROKE_ML = 70

/** Share of one beat spent squeezing the ventricles. The rest is filling. */
export const SYSTOLE_FRACTION = 0.35

export function cycleSeconds(bpm: number): number {
  if (bpm <= 0) return 0
  return 60 / bpm
}

export function cardiacOutputLitres(bpm: number, strokeMl = STROKE_ML): number {
  if (bpm <= 0 || strokeMl < 0) return 0
  return (bpm * strokeMl) / 1000
}

/** Position in the beat, from 0 at the start of the squeeze to just under 1. */
export function beatFraction(elapsedSeconds: number, bpm: number): number {
  const cycle = cycleSeconds(bpm)
  if (cycle <= 0) return 0
  const wrapped = elapsedSeconds % cycle
  return wrapped / cycle
}

export function isSystole(fraction: number): boolean {
  return fraction >= 0 && fraction < SYSTOLE_FRACTION
}

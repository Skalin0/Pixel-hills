/** Free fall with no air resistance. Height is metres, g is m/s², mass is kilograms. */

export function weightNewtons(massKg: number, g: number): number {
  return massKg * g
}

export function dropTimeSeconds(heightM: number, g: number): number {
  if (heightM <= 0 || g <= 0) return 0
  return Math.sqrt((2 * heightM) / g)
}

export function impactSpeed(heightM: number, g: number): number {
  if (heightM <= 0 || g <= 0) return 0
  return Math.sqrt(2 * g * heightM)
}

/** Metres fallen after t seconds, never past the ground. */
export function fallenMetres(heightM: number, g: number, seconds: number): number {
  if (seconds <= 0 || g <= 0) return 0
  return Math.min(Math.max(0, heightM), 0.5 * g * seconds * seconds)
}

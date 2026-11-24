/** Mechanical energy for a drop with no air resistance, and a kettle that is not perfectly efficient. */

export const WATER_HEAT_CAPACITY = 4180

export function potentialEnergy(massKg: number, g: number, heightM: number): number {
  return Math.max(0, massKg) * g * Math.max(0, heightM)
}

export function kineticEnergy(massKg: number, speed: number): number {
  return 0.5 * Math.max(0, massKg) * speed * speed
}

/** Speed after falling from `dropM` down to `heightM`, with no energy lost. */
export function speedAfterFall(g: number, dropM: number, heightM: number): number {
  const fallen = Math.max(0, dropM - heightM)
  if (g <= 0 || fallen === 0) return 0
  return Math.sqrt(2 * g * fallen)
}

export function electricalEnergyJoules(watts: number, seconds: number): number {
  return Math.max(0, watts) * Math.max(0, seconds)
}

export function heatToWarmWater(massKg: number, temperatureRise: number): number {
  return Math.max(0, massKg) * WATER_HEAT_CAPACITY * Math.max(0, temperatureRise)
}

/**
 * Heat delivered divided by electrical energy used.
 * Above 1 means the kettle has not been on long enough for that temperature rise.
 */
export function kettleEfficiency(heatJoules: number, electricalJoules: number): number | null {
  if (electricalJoules <= 0) return null
  return Math.max(0, heatJoules / electricalJoules)
}

/**
 * A classroom sketch of an electromagnet.
 * Strength grows with turns and current. An iron core is drawn as 20 times stronger.
 * The number is relative. It is not a field in tesla.
 */

export const IRON_CORE_FACTOR = 20

export function relativeField(turns: number, currentA: number, ironCore: boolean): number {
  const magnitude = Math.max(0, turns) * Math.abs(currentA) * (ironCore ? IRON_CORE_FACTOR : 1)
  return magnitude
}

/** +1 when the sketched north pole is on the right, −1 when the current is reversed, 0 when there is no field. */
export function fieldSign(currentA: number): -1 | 0 | 1 {
  if (currentA > 0) return 1
  if (currentA < 0) return -1
  return 0
}

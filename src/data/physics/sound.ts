/** Sound in open air at about 20 °C. A vacuum has no speed, because there is nothing to vibrate. */

export const SPEED_OF_SOUND_AIR = 343

export function travelSeconds(distanceM: number, speedMps: number | null): number | null {
  if (speedMps === null || speedMps <= 0 || distanceM < 0) return null
  return distanceM / speedMps
}

export function wavelengthMetres(speedMps: number | null, frequencyHz: number): number | null {
  if (speedMps === null || speedMps <= 0 || frequencyHz <= 0) return null
  return speedMps / frequencyHz
}

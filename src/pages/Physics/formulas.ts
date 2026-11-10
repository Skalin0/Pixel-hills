/** Shared physics used by the simulations. Kept small so the pictures and the numbers match. */

export type OpticKind = 'convex-lens' | 'concave-lens' | 'concave-mirror'

/** A readable tick spacing for a span that should show about six grid lines. */
export function tickStep(span: number): number {
  if (!Number.isFinite(span) || span <= 0) return 1
  const rough = span / 6
  const magnitude = 10 ** Math.floor(Math.log10(rough))
  const residual = rough / magnitude
  const nice = residual <= 1 ? 1 : residual <= 2 ? 2 : residual <= 5 ? 5 : 10
  return nice * magnitude
}

export function circuitCurrent(voltage: number, resistance: number, closed: boolean): number {
  if (!closed || resistance <= 0) return 0
  return voltage / resistance
}

export function waveSpeed(frequencyHz: number, wavelengthM: number): number {
  return frequencyHz * wavelengthM
}

/** Converging optics use a positive focal length. A concave lens diverges, so its focal length is negative. */
export function signedFocalLength(kind: OpticKind, magnitudeCm: number): number {
  return kind === 'concave-lens' ? -magnitudeCm : magnitudeCm
}

/**
 * Thin-lens and mirror equation: 1/f = 1/do + 1/di.
 * Returns null when the image is at infinity (object at the focal point).
 * A positive result is a real image. A negative result is a virtual image.
 */
export function imageDistanceCm(focalCm: number, objectCm: number): number | null {
  if (objectCm === 0) return null
  const denom = 1 / focalCm - 1 / objectCm
  if (!Number.isFinite(denom) || Math.abs(denom) < 1e-4) return null
  const distance = 1 / denom
  return Number.isFinite(distance) ? distance : null
}

export function magnification(imageCm: number, objectCm: number): number {
  return -imageCm / objectCm
}

export function describeImage(kind: OpticKind, imageCm: number | null, objectCm: number): string {
  if (imageCm === null) {
    return 'The rays leave almost parallel, so the image is very far away.'
  }
  const mag = magnification(imageCm, objectCm)
  const real = imageCm > 0
  const upright = mag > 0
  const size =
    Math.abs(mag) > 1.05 ? 'larger than the object' : Math.abs(mag) < 0.95 ? 'smaller than the object' : 'about the same size as the object'
  const place =
    kind === 'concave-mirror'
      ? real
        ? 'in front of the mirror'
        : 'behind the mirror'
      : real
        ? 'on the far side of the lens'
        : 'on the same side as the object'
  return `${real ? 'Real' : 'Virtual'}, ${upright ? 'upright' : 'inverted'}, and ${size}. It forms ${place}.`
}

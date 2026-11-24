/** Classroom microscope. A 10× eyepiece times the objective. Field width is the usual school estimate at 40×, then shrinks in proportion. */

export const EYEPIECE = 10

export interface Objective {
  id: string
  power: number
  /** Whole magnification, eyepiece times objective. */
  total: number
}

export const OBJECTIVES: Objective[] = [
  { id: 'x4', power: 4, total: 40 },
  { id: 'x10', power: 10, total: 100 },
  { id: 'x40', power: 40, total: 400 },
]

/** Diameter of the bright circle, in millimetres. */
export function fieldDiameterMm(totalMagnification: number): number {
  if (totalMagnification <= 0) return 0
  return 4.5 * (40 / totalMagnification)
}

export type SeenAs = 'hidden' | 'speck' | 'clear' | 'fills'

/** How a structure of this size looks in the bright circle. */
export function seenAs(sizeUm: number, totalMagnification: number): SeenAs {
  const fieldUm = fieldDiameterMm(totalMagnification) * 1000
  if (fieldUm <= 0 || sizeUm <= 0) return 'hidden'
  const fraction = sizeUm / fieldUm
  if (fraction < 0.003) return 'hidden'
  if (fraction < 0.012) return 'speck'
  if (fraction < 0.45) return 'clear'
  return 'fills'
}

/** 0 is sharp. The number is a CSS blur radius. */
export function focusBlur(focus: number): number {
  return Math.abs(focus - 50) / 7
}

/** Ideal simple machines: no friction, so work in equals work out. Forces are newtons, distances are metres. */

export function leverEffort(loadN: number, loadArmM: number, effortArmM: number): number | null {
  if (effortArmM <= 0 || loadArmM < 0 || loadN < 0) return null
  return (loadN * loadArmM) / effortArmM
}

export function leverAdvantage(loadArmM: number, effortArmM: number): number | null {
  if (effortArmM <= 0 || loadArmM < 0) return null
  return effortArmM / loadArmM
}

export function rampEffort(loadN: number, lengthM: number, heightM: number): number | null {
  if (lengthM <= 0 || heightM < 0 || heightM > lengthM || loadN < 0) return null
  return (loadN * heightM) / lengthM
}

export function rampAdvantage(lengthM: number, heightM: number): number | null {
  if (lengthM <= 0 || heightM <= 0 || heightM > lengthM) return null
  return lengthM / heightM
}

/** `ropes` is how many rope sections support the load. */
export function pulleyEffort(loadN: number, ropes: number): number | null {
  if (ropes < 1 || loadN < 0) return null
  return loadN / ropes
}

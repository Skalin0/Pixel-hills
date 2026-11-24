/**
 * Strong acid plus strong base, the school model.
 * Volumes are millilitres and concentrations are mol/L.
 * At equal moles the pH is 7. Either side, the excess ion sets the pH.
 */

export function moles(molarity: number, volumeMl: number): number {
  return Math.max(0, molarity) * Math.max(0, volumeMl) / 1000
}

/** Volume of base, in mL, that contains the same number of moles as the acid sample. */
export function equivalenceVolumeMl(acidMl: number, acidMolarity: number, baseMolarity: number): number | null {
  if (baseMolarity <= 0) return null
  return (acidMl * acidMolarity) / baseMolarity
}

export function titrationPh(acidMl: number, acidMolarity: number, baseMl: number, baseMolarity: number): number {
  const acidMoles = moles(acidMolarity, acidMl)
  const baseMoles = moles(baseMolarity, baseMl)
  const volumeL = (Math.max(0, acidMl) + Math.max(0, baseMl)) / 1000
  if (volumeL <= 0) return 7
  const scale = Math.max(acidMoles, baseMoles, 1e-12)
  if (Math.abs(acidMoles - baseMoles) / scale < 1e-6) return 7
  if (acidMoles > baseMoles) return -Math.log10((acidMoles - baseMoles) / volumeL)
  const hydroxide = (baseMoles - acidMoles) / volumeL
  return 14 + Math.log10(hydroxide)
}

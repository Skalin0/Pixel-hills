export type OrganId = 'mouth' | 'oesophagus' | 'stomach' | 'small' | 'large'
export type FoodId = 'starch' | 'protein' | 'fat'
export type DigestChange = 'pass' | 'starts' | 'waits' | 'main' | 'water'

export const ORGANS: OrganId[] = ['mouth', 'oesophagus', 'stomach', 'small', 'large']

/** Where a bite is along the path, from 0 to 1, used to park the animation. */
export const ORGAN_AT: Record<OrganId, number> = {
  mouth: 0.06,
  oesophagus: 0.22,
  stomach: 0.42,
  small: 0.68,
  large: 0.9,
}

export function changeAt(food: FoodId, organ: OrganId): DigestChange {
  if (organ === 'oesophagus') return 'pass'
  if (organ === 'large') return 'water'
  if (food === 'starch') {
    if (organ === 'mouth') return 'starts'
    if (organ === 'stomach') return 'waits'
    return 'main'
  }
  if (food === 'protein') {
    if (organ === 'mouth') return 'waits'
    if (organ === 'stomach') return 'starts'
    return 'main'
  }
  if (organ === 'small') return 'main'
  return 'waits'
}

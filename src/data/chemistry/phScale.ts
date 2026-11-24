/** School pH helpers. Household values are typical classroom figures, not a lab assay. */

export type Acidity = 'acid' | 'neutral' | 'alkali'

export interface PhExample {
  id: string
  ph: number
  en: string
  rw: string
}

export const PH_EXAMPLES: PhExample[] = [
  { id: 'battery', ph: 1, en: 'battery acid', rw: 'aside y’ibatiri' },
  { id: 'lemon', ph: 2.3, en: 'lemon juice', rw: 'umutobe w’indimu' },
  { id: 'vinegar', ph: 3, en: 'vinegar', rw: 'vinigiri' },
  { id: 'tomato', ph: 4.5, en: 'tomato juice', rw: 'umutobe w’inyanya' },
  { id: 'coffee', ph: 5, en: 'black coffee', rw: 'ikawa y’umukara' },
  { id: 'milk', ph: 6.6, en: 'milk', rw: 'amata' },
  { id: 'water', ph: 7, en: 'pure water', rw: 'amazi asukuye' },
  { id: 'blood', ph: 7.4, en: 'blood', rw: 'amaraso' },
  { id: 'soda', ph: 8.3, en: 'baking soda in water', rw: 'soda yo guteka mu mazi' },
  { id: 'soap', ph: 10, en: 'soapy water', rw: 'amazi y’isabune' },
  { id: 'ammonia', ph: 11.5, en: 'ammonia cleaner', rw: 'isukura rya amoniya' },
  { id: 'drain', ph: 13, en: 'drain cleaner', rw: 'isukura ry’umuyoboro' },
]

export function hydrogenIonConcentration(pH: number): number {
  return 10 ** -pH
}

export function acidityOf(pH: number): Acidity {
  if (pH < 7) return 'acid'
  if (pH > 7) return 'alkali'
  return 'neutral'
}

/** The household example whose listed pH is closest. Ties keep the earlier one. */
export function nearestExample(pH: number): PhExample {
  let best = PH_EXAMPLES[0]
  let bestGap = Math.abs(best.ph - pH)
  for (const example of PH_EXAMPLES) {
    const gap = Math.abs(example.ph - pH)
    if (gap < bestGap) {
      best = example
      bestGap = gap
    }
  }
  return best
}

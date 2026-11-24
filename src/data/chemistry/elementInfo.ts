import { ChemElement, elements } from '../elements'
import { ElementProperties, propertiesByNumber } from './elementProperties'

/** Kinyarwanda names used in the school passages (machine draft, to be reviewed by a teacher). */
export const ELEMENT_NAMES_RW: Record<string, string> = {
  H: 'Hidrojeni',
  He: 'Heliyumu',
  Li: 'Litiyumu',
  Be: 'Beriliyumu',
  B: 'Bore',
  C: 'Karubone',
  N: 'Nitrojeni',
  O: 'Oksijeni',
  F: 'Fluworo',
  Ne: 'Neyoni',
  Na: 'Sodiyumu',
  Mg: 'Magineziyumu',
  Al: 'Aluminiyumu',
  Si: 'Silisiyumu',
  P: 'Fosifore',
  S: 'Sulfure',
  Cl: 'Kilorine',
  Ar: 'Arigoni',
  K: 'Potasiyumu',
  Ca: 'Kalisiyumu',
  Ti: 'Titaniyumu',
  Mn: 'Manganeze',
  Fe: 'Fer',
  Ni: 'Nikeli',
  Cu: 'Koperi',
  Zn: 'Zenge',
  Ag: 'Ifeza',
  I: 'Iyode',
  Ba: 'Bariyumu',
  Au: 'Zahabu',
  Hg: 'Merekiro',
  U: 'Uraniyumu',
}

/** Other spellings a student may type when searching. */
const SEARCH_ALIASES: Record<string, string[]> = {
  Ca: ['kalisimu', 'kalsiyumu'],
  Fe: ['icyuma', 'iron'],
  Cu: ['umuringa'],
  O: ['oksigijeni', 'ogisijeni'],
  H: ['idrojeni'],
  N: ['azote'],
  F: ['fluorine', 'flourine'],
}

// src/data/elements.ts lists tin with thallium's mass, promethium with neodymium's and misspells fluorine.
const MASS_FIX: Record<number, number | string> = { 50: 118.71, 61: '(145)' }
const NAME_FIX: Record<number, string> = { 9: 'Fluorine' }

export interface ElementInfo extends ChemElement, Omit<ElementProperties, 'number'> {
  nameRw: string | null
  search: string[]
}

export const elementInfo: ElementInfo[] = elements.map((element) => {
  const props = propertiesByNumber[element.number]
  const name = NAME_FIX[element.number] ?? element.name
  const nameRw = ELEMENT_NAMES_RW[element.symbol] ?? null
  const search = [element.symbol.toLowerCase(), name.toLowerCase(), ...(nameRw ? [nameRw.toLowerCase()] : []), ...(SEARCH_ALIASES[element.symbol] ?? [])]
  return {
    ...element,
    ...props,
    number: element.number,
    name,
    mass: MASS_FIX[element.number] ?? element.mass,
    nameRw,
    search,
  }
})

export const infoBySymbol: Record<string, ElementInfo> = Object.fromEntries(elementInfo.map((item) => [item.symbol, item]))
export const infoByNumber: Record<number, ElementInfo> = Object.fromEntries(elementInfo.map((item) => [item.number, item]))

/** Relative atomic mass as a number, or null for elements listed only by a mass number in brackets. */
export function atomicMass(symbol: string): number | null {
  const mass = infoBySymbol[symbol]?.mass
  return typeof mass === 'number' ? mass : null
}

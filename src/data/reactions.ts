export type ReactionType = 'exothermic' | 'endothermic'

export interface Reaction {
  /** The two reactant element symbols. */
  reactants: [string, string]
  productName: string
  productFormula: string
  /** A balanced chemical equation, e.g. "2Na + Cl2 -> 2NaCl". */
  equation: string
  energy: ReactionType
  description: string
}

/** Build a stable lookup key from two symbols, order-independent. */
export function pairKey(a: string, b: string): string {
  return [a, b].sort().join('-')
}

export const reactionList: Reaction[] = [
  {
    reactants: ['Na', 'Cl'],
    productName: 'Sodium chloride (table salt)',
    productFormula: 'NaCl',
    equation: '2Na + Cl\u2082 \u2192 2NaCl',
    energy: 'exothermic',
    description:
      'Sodium gives up its single outer electron to chlorine, forming ionic bonds. The reaction is violent and releases bright yellow light.',
  },
  {
    reactants: ['H', 'O'],
    productName: 'Water',
    productFormula: 'H2O',
    equation: '2H\u2082 + O\u2082 \u2192 2H\u2082O',
    energy: 'exothermic',
    description:
      'Hydrogen burns in oxygen, sharing electrons in covalent bonds and releasing a large amount of energy as heat and light.',
  },
  {
    reactants: ['H', 'Cl'],
    productName: 'Hydrogen chloride',
    productFormula: 'HCl',
    equation: 'H\u2082 + Cl\u2082 \u2192 2HCl',
    energy: 'exothermic',
    description:
      'Hydrogen and chlorine combine explosively in light to form hydrogen chloride gas, which dissolves in water to make hydrochloric acid.',
  },
  {
    reactants: ['Mg', 'O'],
    productName: 'Magnesium oxide',
    productFormula: 'MgO',
    equation: '2Mg + O\u2082 \u2192 2MgO',
    energy: 'exothermic',
    description:
      'Magnesium burns with a brilliant white flame, transferring electrons to oxygen to form a white powdery oxide.',
  },
  {
    reactants: ['C', 'O'],
    productName: 'Carbon dioxide',
    productFormula: 'CO2',
    equation: 'C + O\u2082 \u2192 CO\u2082',
    energy: 'exothermic',
    description:
      'Carbon burns in oxygen to release energy and form carbon dioxide, the gas we exhale and plants absorb.',
  },
  {
    reactants: ['H', 'N'],
    productName: 'Ammonia',
    productFormula: 'NH3',
    equation: 'N\u2082 + 3H\u2082 \u2192 2NH\u2083',
    energy: 'exothermic',
    description:
      'In the Haber process, nitrogen and hydrogen combine under pressure to form ammonia, the basis of modern fertilizers.',
  },
  {
    reactants: ['Fe', 'O'],
    productName: 'Iron(III) oxide (rust)',
    productFormula: 'Fe2O3',
    equation: '4Fe + 3O\u2082 \u2192 2Fe\u2082O\u2083',
    energy: 'exothermic',
    description:
      'Iron reacts slowly with oxygen and moisture to form reddish-brown rust.',
  },
  {
    reactants: ['Ca', 'O'],
    productName: 'Calcium oxide (quicklime)',
    productFormula: 'CaO',
    equation: '2Ca + O\u2082 \u2192 2CaO',
    energy: 'exothermic',
    description:
      'Calcium burns in oxygen to form quicklime, widely used in cement and steelmaking.',
  },
  {
    reactants: ['K', 'Cl'],
    productName: 'Potassium chloride',
    productFormula: 'KCl',
    equation: '2K + Cl\u2082 \u2192 2KCl',
    energy: 'exothermic',
    description:
      'Potassium reacts vigorously with chlorine, forming a salt used as a fertilizer and salt substitute.',
  },
  {
    reactants: ['Li', 'Cl'],
    productName: 'Lithium chloride',
    productFormula: 'LiCl',
    equation: '2Li + Cl\u2082 \u2192 2LiCl',
    energy: 'exothermic',
    description:
      'Lithium donates an electron to chlorine, forming a hygroscopic salt used in dehumidifiers.',
  },
  {
    reactants: ['Na', 'O'],
    productName: 'Sodium oxide',
    productFormula: 'Na2O',
    equation: '4Na + O\u2082 \u2192 2Na\u2082O',
    energy: 'exothermic',
    description:
      'Sodium tarnishes quickly in air as it reacts with oxygen to form a white oxide.',
  },
  {
    reactants: ['Al', 'O'],
    productName: 'Aluminium oxide',
    productFormula: 'Al2O3',
    equation: '4Al + 3O\u2082 \u2192 2Al\u2082O\u2083',
    energy: 'exothermic',
    description:
      'Aluminium forms a thin, tough oxide layer that protects the metal underneath from further corrosion.',
  },
  {
    reactants: ['H', 'S'],
    productName: 'Hydrogen sulfide',
    productFormula: 'H2S',
    equation: 'H\u2082 + S \u2192 H\u2082S',
    energy: 'exothermic',
    description:
      'Hydrogen and sulfur form a toxic gas famous for its rotten-egg smell.',
  },
  {
    reactants: ['Cu', 'O'],
    productName: 'Copper(II) oxide',
    productFormula: 'CuO',
    equation: '2Cu + O\u2082 \u2192 2CuO',
    energy: 'exothermic',
    description:
      'Heated copper reacts with oxygen, its shiny surface turning black with copper oxide.',
  },
  {
    reactants: ['Zn', 'O'],
    productName: 'Zinc oxide',
    productFormula: 'ZnO',
    equation: '2Zn + O\u2082 \u2192 2ZnO',
    energy: 'exothermic',
    description:
      'Zinc burns with a blue-green flame to form zinc oxide, used in sunscreen and ointments.',
  },
  {
    reactants: ['C', 'H'],
    productName: 'Methane',
    productFormula: 'CH4',
    equation: 'C + 2H\u2082 \u2192 CH\u2084',
    energy: 'exothermic',
    description:
      'Carbon and hydrogen combine to form methane, the main component of natural gas.',
  },
  {
    reactants: ['Ca', 'Cl'],
    productName: 'Calcium chloride',
    productFormula: 'CaCl2',
    equation: 'Ca + Cl\u2082 \u2192 CaCl\u2082',
    energy: 'exothermic',
    description:
      'Calcium reacts with chlorine to form a salt used for de-icing roads and drying gases.',
  },
  {
    reactants: ['H', 'F'],
    productName: 'Hydrogen fluoride',
    productFormula: 'HF',
    equation: 'H\u2082 + F\u2082 \u2192 2HF',
    energy: 'exothermic',
    description:
      'Hydrogen and fluorine react explosively even in the dark, forming hydrogen fluoride.',
  },
  {
    reactants: ['O', 'S'],
    productName: 'Sulfur dioxide',
    productFormula: 'SO2',
    equation: 'S + O\u2082 \u2192 SO\u2082',
    energy: 'exothermic',
    description:
      'Sulfur burns in oxygen with a blue flame to form sulfur dioxide, a pungent gas linked to acid rain.',
  },
  {
    reactants: ['K', 'O'],
    productName: 'Potassium oxide',
    productFormula: 'K2O',
    equation: '4K + O\u2082 \u2192 2K\u2082O',
    energy: 'exothermic',
    description:
      'Potassium reacts rapidly with oxygen; the metal must be stored under oil to keep it from oxidizing.',
  },
]

const reactionMap: Record<string, Reaction> = Object.fromEntries(
  reactionList.map((r) => [pairKey(r.reactants[0], r.reactants[1]), r]),
)

export function getReaction(a: string, b: string): Reaction | undefined {
  return reactionMap[pairKey(a, b)]
}

/** All element symbols that appear in at least one known reaction. */
export const reactiveSymbols = new Set(
  reactionList.flatMap((r) => r.reactants),
)

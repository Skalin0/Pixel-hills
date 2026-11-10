export type ElementCategory =
  | 'alkali-metal'
  | 'alkaline-earth-metal'
  | 'lanthanoid'
  | 'actinoid'
  | 'transition-metal'
  | 'post-transition-metal'
  | 'metalloid'
  | 'other-nonmetal'
  | 'noble-gas'
  | 'unknown'

export interface ChemElement {
  number: number
  symbol: string
  name: string
  mass: number | string
  /** Electron shells, innermost first (the original "weight" array). */
  shells: number[]
  category: ElementCategory
  /** 1-18 grid column. */
  column: number
  /** 1-10 grid row (rows 9/10 hold the lanthanoids/actinoids). */
  row: number
  summary?: string
}

/** Human-readable labels for each category, used by the legend and filters. */
export const CATEGORY_LABELS: Record<ElementCategory, string> = {
  'alkali-metal': 'Alkali Metals',
  'alkaline-earth-metal': 'Alkaline Earth Metals',
  lanthanoid: 'Lanthanoids',
  actinoid: 'Actinoids',
  'transition-metal': 'Transition Metals',
  'post-transition-metal': 'Post-Transition Metals',
  metalloid: 'Metalloids',
  'other-nonmetal': 'Other Nonmetals',
  'noble-gas': 'Noble Gasses',
  unknown: 'Unknown',
}

export const CATEGORY_ORDER: ElementCategory[] = [
  'alkali-metal',
  'alkaline-earth-metal',
  'lanthanoid',
  'actinoid',
  'transition-metal',
  'post-transition-metal',
  'metalloid',
  'other-nonmetal',
  'noble-gas',
  'unknown',
]

export const elements: ChemElement[] = [
  { number: 1, symbol: 'H', name: 'Hydrogen', mass: 1.008, shells: [1], category: 'other-nonmetal', column: 1, row: 1, summary: 'The lightest and most abundant element in the universe; a key ingredient of water and stars.' },
  { number: 2, symbol: 'He', name: 'Helium', mass: 4.0026, shells: [2], category: 'noble-gas', column: 18, row: 1, summary: 'An inert noble gas, lighter than air, used in balloons and cryogenics.' },
  { number: 3, symbol: 'Li', name: 'Lithium', mass: 6.94, shells: [3], category: 'alkali-metal', column: 1, row: 2, summary: 'A soft, highly reactive metal used in rechargeable batteries.' },
  { number: 4, symbol: 'Be', name: 'Beryllium', mass: 9.0122, shells: [2, 2], category: 'alkaline-earth-metal', column: 2, row: 2 },
  { number: 5, symbol: 'B', name: 'Boron', mass: 10.81, shells: [2, 3], category: 'metalloid', column: 13, row: 2 },
  { number: 6, symbol: 'C', name: 'Carbon', mass: 12.011, shells: [2, 4], category: 'other-nonmetal', column: 14, row: 2, summary: 'The backbone of all known life; forms diamond, graphite and countless organic molecules.' },
  { number: 7, symbol: 'N', name: 'Nitrogen', mass: 14.007, shells: [2, 5], category: 'other-nonmetal', column: 15, row: 2, summary: 'Makes up ~78% of Earth\u2019s atmosphere and is essential to proteins and DNA.' },
  { number: 8, symbol: 'O', name: 'Oxygen', mass: 15.999, shells: [2, 6], category: 'other-nonmetal', column: 16, row: 2, summary: 'Vital for respiration and combustion; a component of water.' },
  { number: 9, symbol: 'F', name: 'Flourine', mass: 18.998, shells: [2, 7], category: 'other-nonmetal', column: 17, row: 2 },
  { number: 10, symbol: 'Ne', name: 'Neon', mass: 20.18, shells: [2, 8], category: 'noble-gas', column: 18, row: 2 },
  { number: 11, symbol: 'Na', name: 'Sodium', mass: 22.99, shells: [2, 8, 1], category: 'alkali-metal', column: 1, row: 3, summary: 'A soft reactive metal; combines with chlorine to make table salt.' },
  { number: 12, symbol: 'Mg', name: 'Magnesium', mass: 24.305, shells: [2, 8, 2], category: 'alkaline-earth-metal', column: 2, row: 3 },
  { number: 13, symbol: 'Al', name: 'Aluminium', mass: 26.982, shells: [2, 8, 3], category: 'post-transition-metal', column: 13, row: 3 },
  { number: 14, symbol: 'Si', name: 'Silicon', mass: 28.085, shells: [2, 8, 4], category: 'metalloid', column: 14, row: 3, summary: 'The foundation of computer chips and glass.' },
  { number: 15, symbol: 'P', name: 'Phosphorus', mass: 30.974, shells: [2, 8, 5], category: 'other-nonmetal', column: 15, row: 3 },
  { number: 16, symbol: 'S', name: 'Sulfur', mass: 32.06, shells: [2, 8, 6], category: 'other-nonmetal', column: 16, row: 3 },
  { number: 17, symbol: 'Cl', name: 'Chlorine', mass: 35.45, shells: [2, 8, 7], category: 'other-nonmetal', column: 17, row: 3, summary: 'A pungent greenish gas used to disinfect water; half of table salt.' },
  { number: 18, symbol: 'Ar', name: 'Argon', mass: 39.948, shells: [2, 8, 8], category: 'noble-gas', column: 18, row: 3 },
  { number: 19, symbol: 'K', name: 'Potassium', mass: 39.098, shells: [2, 8, 8, 1], category: 'alkali-metal', column: 1, row: 4 },
  { number: 20, symbol: 'Ca', name: 'Calcium', mass: 40.078, shells: [2, 8, 8, 2], category: 'alkaline-earth-metal', column: 2, row: 4, summary: 'Essential for bones and teeth.' },
  { number: 21, symbol: 'Sc', name: 'Scandium', mass: 44.956, shells: [2, 8, 9, 2], category: 'transition-metal', column: 3, row: 4 },
  { number: 22, symbol: 'Ti', name: 'Titanium', mass: 47.867, shells: [2, 8, 10, 2], category: 'transition-metal', column: 4, row: 4, summary: 'Strong, lightweight and corrosion-resistant; used in aircraft and implants.' },
  { number: 23, symbol: 'V', name: 'Vanadium', mass: 50.942, shells: [2, 8, 11, 2], category: 'transition-metal', column: 5, row: 4 },
  { number: 24, symbol: 'Cr', name: 'Chromium', mass: 51.996, shells: [2, 8, 13, 1], category: 'transition-metal', column: 6, row: 4 },
  { number: 25, symbol: 'Mn', name: 'Manganese', mass: 54.938, shells: [2, 8, 13, 2], category: 'transition-metal', column: 7, row: 4 },
  { number: 26, symbol: 'Fe', name: 'Iron', mass: 55.845, shells: [2, 8, 14, 2], category: 'transition-metal', column: 8, row: 4, summary: 'The main component of steel and of the hemoglobin that carries oxygen in blood.' },
  { number: 27, symbol: 'Co', name: 'Cobalt', mass: 58.933, shells: [2, 8, 15, 2], category: 'transition-metal', column: 9, row: 4 },
  { number: 28, symbol: 'Ni', name: 'Nickel', mass: 58.693, shells: [2, 8, 16, 2], category: 'transition-metal', column: 10, row: 4 },
  { number: 29, symbol: 'Cu', name: 'Copper', mass: 63.546, shells: [2, 8, 18, 1], category: 'transition-metal', column: 11, row: 4, summary: 'An excellent conductor used in wiring and coins.' },
  { number: 30, symbol: 'Zn', name: 'Zinc', mass: 65.38, shells: [2, 8, 18, 2], category: 'transition-metal', column: 12, row: 4 },
  { number: 31, symbol: 'Ga', name: 'Gallium', mass: 69.723, shells: [2, 8, 18, 3], category: 'post-transition-metal', column: 13, row: 4 },
  { number: 32, symbol: 'Ge', name: 'Germanium', mass: 72.63, shells: [2, 8, 18, 4], category: 'metalloid', column: 14, row: 4 },
  { number: 33, symbol: 'As', name: 'Arsenic', mass: 74.922, shells: [2, 8, 18, 5], category: 'metalloid', column: 15, row: 4 },
  { number: 34, symbol: 'Se', name: 'Selenium', mass: 78.971, shells: [2, 8, 18, 6], category: 'other-nonmetal', column: 16, row: 4 },
  { number: 35, symbol: 'Br', name: 'Bromine', mass: 79.904, shells: [2, 8, 18, 7], category: 'other-nonmetal', column: 17, row: 4 },
  { number: 36, symbol: 'Kr', name: 'Krypton', mass: 83.798, shells: [2, 8, 18, 8], category: 'noble-gas', column: 18, row: 4 },
  { number: 37, symbol: 'Rb', name: 'Rubidium', mass: 85.468, shells: [2, 8, 18, 8, 1], category: 'alkali-metal', column: 1, row: 5 },
  { number: 38, symbol: 'Sr', name: 'Strontium', mass: 87.62, shells: [2, 8, 18, 8, 2], category: 'alkaline-earth-metal', column: 2, row: 5 },
  { number: 39, symbol: 'Y', name: 'Yttrium', mass: 88.906, shells: [2, 8, 18, 9, 2], category: 'transition-metal', column: 3, row: 5 },
  { number: 40, symbol: 'Zr', name: 'Zirconium', mass: 91.224, shells: [2, 8, 18, 10, 2], category: 'transition-metal', column: 4, row: 5 },
  { number: 41, symbol: 'Nb', name: 'Niobium', mass: 92.906, shells: [2, 8, 18, 12, 1], category: 'transition-metal', column: 5, row: 5 },
  { number: 42, symbol: 'Mo', name: 'Molybdenum', mass: 95.95, shells: [2, 8, 18, 13, 1], category: 'transition-metal', column: 6, row: 5 },
  { number: 43, symbol: 'Tc', name: 'Technetium', mass: '(98)', shells: [2, 8, 18, 13, 2], category: 'transition-metal', column: 7, row: 5 },
  { number: 44, symbol: 'Ru', name: 'Ruthenium', mass: 101.07, shells: [2, 8, 18, 15, 1], category: 'transition-metal', column: 8, row: 5 },
  { number: 45, symbol: 'Rh', name: 'Rhodium', mass: 102.91, shells: [2, 8, 18, 16, 1], category: 'transition-metal', column: 9, row: 5 },
  { number: 46, symbol: 'Pd', name: 'Palladium', mass: 106.42, shells: [2, 8, 18, 18], category: 'transition-metal', column: 10, row: 5 },
  { number: 47, symbol: 'Ag', name: 'Silver', mass: 107.87, shells: [2, 8, 18, 18, 1], category: 'transition-metal', column: 11, row: 5, summary: 'The best electrical conductor of all metals; used in jewellery and electronics.' },
  { number: 48, symbol: 'Cd', name: 'Cadmium', mass: 112.41, shells: [2, 8, 18, 18, 2], category: 'transition-metal', column: 12, row: 5 },
  { number: 49, symbol: 'In', name: 'Indium', mass: 114.82, shells: [2, 8, 18, 18, 3], category: 'post-transition-metal', column: 13, row: 5 },
  { number: 50, symbol: 'Sn', name: 'Tin', mass: 204.38, shells: [2, 8, 18, 18, 4], category: 'post-transition-metal', column: 14, row: 5 },
  { number: 51, symbol: 'Sb', name: 'Antimony', mass: 121.76, shells: [2, 8, 18, 18, 5], category: 'metalloid', column: 15, row: 5 },
  { number: 52, symbol: 'Te', name: 'Tellurium', mass: 127.6, shells: [2, 8, 18, 18, 6], category: 'metalloid', column: 16, row: 5 },
  { number: 53, symbol: 'I', name: 'Iodine', mass: 126.9, shells: [2, 8, 18, 18, 7], category: 'other-nonmetal', column: 17, row: 5 },
  { number: 54, symbol: 'Xe', name: 'Xenon', mass: 131.29, shells: [2, 8, 18, 18, 8], category: 'noble-gas', column: 18, row: 5 },
  { number: 55, symbol: 'Cs', name: 'Caesium', mass: 132.91, shells: [2, 8, 18, 18, 8, 1], category: 'alkali-metal', column: 1, row: 6 },
  { number: 56, symbol: 'Ba', name: 'Barium', mass: 137.33, shells: [2, 8, 18, 18, 8, 2], category: 'alkaline-earth-metal', column: 2, row: 6 },
  { number: 57, symbol: 'La', name: 'Lanthanum', mass: 138.91, shells: [2, 8, 18, 18, 9, 2], category: 'lanthanoid', column: 4, row: 9 },
  { number: 58, symbol: 'Ce', name: 'Cerium', mass: 140.12, shells: [2, 8, 18, 19, 9, 2], category: 'lanthanoid', column: 5, row: 9 },
  { number: 59, symbol: 'Pr', name: 'Praseodymium', mass: 140.91, shells: [2, 8, 18, 21, 8, 2], category: 'lanthanoid', column: 6, row: 9 },
  { number: 60, symbol: 'Nd', name: 'Neodymium', mass: 144.24, shells: [2, 8, 18, 22, 8, 2], category: 'lanthanoid', column: 7, row: 9 },
  { number: 61, symbol: 'Pm', name: 'Promethium', mass: 144.24, shells: [2, 8, 18, 23, 8, 2], category: 'lanthanoid', column: 8, row: 9 },
  { number: 62, symbol: 'Sm', name: 'Samarium', mass: 150.36, shells: [2, 8, 18, 24, 8, 2], category: 'lanthanoid', column: 9, row: 9 },
  { number: 63, symbol: 'Eu', name: 'Europium', mass: 151.96, shells: [2, 8, 18, 25, 8, 2], category: 'lanthanoid', column: 10, row: 9 },
  { number: 64, symbol: 'Gd', name: 'Gadolinium', mass: 157.25, shells: [2, 8, 18, 25, 9, 2], category: 'lanthanoid', column: 11, row: 9 },
  { number: 65, symbol: 'Tb', name: 'Terbium', mass: 158.93, shells: [2, 8, 18, 27, 8, 2], category: 'lanthanoid', column: 12, row: 9 },
  { number: 66, symbol: 'Dy', name: 'Dysprosium', mass: 162.5, shells: [2, 8, 18, 28, 8, 2], category: 'lanthanoid', column: 13, row: 9 },
  { number: 67, symbol: 'Ho', name: 'Holmium', mass: 164.93, shells: [2, 8, 18, 29, 8, 2], category: 'lanthanoid', column: 14, row: 9 },
  { number: 68, symbol: 'Er', name: 'Erbium', mass: 167.26, shells: [2, 8, 18, 30, 8, 2], category: 'lanthanoid', column: 15, row: 9 },
  { number: 69, symbol: 'Tm', name: 'Thulium', mass: 168.93, shells: [2, 8, 18, 31, 8, 2], category: 'lanthanoid', column: 16, row: 9 },
  { number: 70, symbol: 'Yb', name: 'Ytterbium', mass: 173.05, shells: [2, 8, 18, 32, 8, 2], category: 'lanthanoid', column: 17, row: 9 },
  { number: 71, symbol: 'Lu', name: 'Lutetium', mass: 174.97, shells: [2, 8, 18, 32, 9, 2], category: 'lanthanoid', column: 18, row: 9 },
  { number: 72, symbol: 'Hf', name: 'Hafnium', mass: 178.49, shells: [2, 8, 18, 32, 10, 2], category: 'transition-metal', column: 4, row: 6 },
  { number: 73, symbol: 'Ta', name: 'Tantalum', mass: 180.95, shells: [2, 8, 18, 32, 11, 2], category: 'transition-metal', column: 5, row: 6 },
  { number: 74, symbol: 'W', name: 'Tungsten', mass: 183.84, shells: [2, 8, 18, 32, 12, 2], category: 'transition-metal', column: 6, row: 6, summary: 'Has the highest melting point of any metal; used in light-bulb filaments.' },
  { number: 75, symbol: 'Re', name: 'Rhenium', mass: 186.21, shells: [2, 8, 18, 32, 13, 2], category: 'transition-metal', column: 7, row: 6 },
  { number: 76, symbol: 'Os', name: 'Osmium', mass: 190.23, shells: [2, 8, 18, 32, 14, 2], category: 'transition-metal', column: 8, row: 6 },
  { number: 77, symbol: 'Ir', name: 'Iridium', mass: 192.22, shells: [2, 8, 18, 32, 15, 2], category: 'transition-metal', column: 9, row: 6 },
  { number: 78, symbol: 'Pt', name: 'Platinum', mass: 195.08, shells: [2, 8, 18, 32, 17, 1], category: 'transition-metal', column: 10, row: 6 },
  { number: 79, symbol: 'Au', name: 'Gold', mass: 196.97, shells: [2, 8, 18, 32, 18, 1], category: 'transition-metal', column: 11, row: 6, summary: 'A dense, unreactive precious metal prized for jewellery and used in electronics.' },
  { number: 80, symbol: 'Hg', name: 'Mercury', mass: 200.59, shells: [2, 8, 18, 32, 18, 2], category: 'transition-metal', column: 12, row: 6, summary: 'The only metal that is liquid at room temperature.' },
  { number: 81, symbol: 'Tl', name: 'Thallium', mass: 204.38, shells: [2, 8, 18, 32, 18, 3], category: 'post-transition-metal', column: 13, row: 6 },
  { number: 82, symbol: 'Pb', name: 'Lead', mass: 207.2, shells: [2, 8, 18, 32, 18, 4], category: 'post-transition-metal', column: 14, row: 6 },
  { number: 83, symbol: 'Bi', name: 'Bismuth', mass: 208.98, shells: [2, 8, 18, 32, 18, 5], category: 'post-transition-metal', column: 15, row: 6 },
  { number: 84, symbol: 'Po', name: 'Polonium', mass: '(209)', shells: [2, 8, 18, 32, 18, 6], category: 'post-transition-metal', column: 16, row: 6 },
  { number: 85, symbol: 'At', name: 'Astatine', mass: '(210)', shells: [2, 8, 18, 32, 18, 7], category: 'metalloid', column: 17, row: 6 },
  { number: 86, symbol: 'Rn', name: 'Radon', mass: '(222)', shells: [2, 8, 18, 32, 18, 8], category: 'noble-gas', column: 18, row: 6 },
  { number: 87, symbol: 'Fr', name: 'Francium', mass: '(223)', shells: [2, 8, 18, 32, 18, 8, 1], category: 'alkali-metal', column: 1, row: 7 },
  { number: 88, symbol: 'Ra', name: 'Radium', mass: '(226)', shells: [2, 8, 18, 32, 18, 8, 2], category: 'alkaline-earth-metal', column: 2, row: 7 },
  { number: 89, symbol: 'Ac', name: 'Actinium', mass: '(227)', shells: [2, 8, 18, 32, 18, 9, 2], category: 'actinoid', column: 4, row: 10 },
  { number: 90, symbol: 'Th', name: 'Thorium', mass: 232.04, shells: [2, 8, 18, 32, 18, 10, 2], category: 'actinoid', column: 5, row: 10 },
  { number: 91, symbol: 'Pa', name: 'Protactinium', mass: 231.04, shells: [2, 8, 18, 32, 20, 9, 2], category: 'actinoid', column: 6, row: 10 },
  { number: 92, symbol: 'U', name: 'Uranium', mass: 238.03, shells: [2, 8, 18, 32, 21, 9, 2], category: 'actinoid', column: 7, row: 10, summary: 'A heavy radioactive metal used as nuclear reactor fuel.' },
  { number: 93, symbol: 'Np', name: 'Neptunium', mass: '(237)', shells: [2, 8, 18, 32, 22, 9, 2], category: 'actinoid', column: 8, row: 10 },
  { number: 94, symbol: 'Pu', name: 'Plutonium', mass: '(244)', shells: [2, 8, 18, 32, 24, 8, 2], category: 'actinoid', column: 9, row: 10 },
  { number: 95, symbol: 'Am', name: 'Americium', mass: '(243)', shells: [2, 8, 18, 32, 25, 8, 2], category: 'actinoid', column: 10, row: 10 },
  { number: 96, symbol: 'Cm', name: 'Curium', mass: '(247)', shells: [2, 8, 18, 32, 25, 9, 2], category: 'actinoid', column: 11, row: 10 },
  { number: 97, symbol: 'Bk', name: 'Berkelium', mass: '(247)', shells: [2, 8, 18, 32, 27, 8, 2], category: 'actinoid', column: 12, row: 10 },
  { number: 98, symbol: 'Cf', name: 'Californium', mass: '(251)', shells: [2, 8, 18, 32, 28, 8, 2], category: 'actinoid', column: 13, row: 10 },
  { number: 99, symbol: 'Es', name: 'Einsteinium', mass: '(252)', shells: [2, 8, 18, 32, 29, 8, 2], category: 'actinoid', column: 14, row: 10 },
  { number: 100, symbol: 'Fm', name: 'Fermium', mass: '(257)', shells: [2, 8, 18, 32, 30, 8, 2], category: 'actinoid', column: 15, row: 10 },
  { number: 101, symbol: 'Md', name: 'Mendelevium', mass: '(258)', shells: [2, 8, 18, 32, 31, 8, 2], category: 'actinoid', column: 16, row: 10 },
  { number: 102, symbol: 'No', name: 'Nobelium', mass: '(259)', shells: [2, 8, 18, 32, 32, 8, 2], category: 'actinoid', column: 17, row: 10 },
  { number: 103, symbol: 'Lr', name: 'Lawrencium', mass: '(266)', shells: [2, 8, 18, 32, 32, 8, 3], category: 'actinoid', column: 18, row: 10 },
  { number: 104, symbol: 'Rf', name: 'Rutherfordium', mass: '(267)', shells: [2, 8, 18, 32, 32, 10, 2], category: 'transition-metal', column: 4, row: 7 },
  { number: 105, symbol: 'Db', name: 'Dubnium', mass: '(268)', shells: [2, 8, 18, 32, 32, 11, 2], category: 'transition-metal', column: 5, row: 7 },
  { number: 106, symbol: 'Sg', name: 'Seaborgium', mass: '(269)', shells: [2, 8, 18, 32, 32, 12, 2], category: 'transition-metal', column: 6, row: 7 },
  { number: 107, symbol: 'Bh', name: 'Bohrium', mass: '(270)', shells: [2, 8, 18, 32, 32, 13, 2], category: 'transition-metal', column: 7, row: 7 },
  { number: 108, symbol: 'Hs', name: 'Hassium', mass: '(277)', shells: [2, 8, 18, 32, 32, 14, 2], category: 'transition-metal', column: 8, row: 7 },
  { number: 109, symbol: 'Mt', name: 'Meitnerium', mass: '(278)', shells: [2, 8, 18, 32, 32, 15, 2], category: 'unknown', column: 9, row: 7 },
  { number: 110, symbol: 'Ds', name: 'Darmstadtium', mass: '(281)', shells: [2, 8, 18, 32, 32, 17, 1], category: 'unknown', column: 10, row: 7 },
  { number: 111, symbol: 'Rg', name: 'Roentgenium', mass: '(282)', shells: [2, 8, 18, 32, 32, 17, 2], category: 'unknown', column: 11, row: 7 },
  { number: 112, symbol: 'Cn', name: 'Copernicium', mass: '(282)', shells: [2, 8, 18, 32, 32, 18, 2], category: 'transition-metal', column: 12, row: 7 },
  { number: 113, symbol: 'Nh', name: 'Nihonium', mass: '(286)', shells: [2, 8, 18, 32, 32, 18, 3], category: 'unknown', column: 13, row: 7 },
  { number: 114, symbol: 'Fl', name: 'Flerovium', mass: '(289)', shells: [2, 8, 18, 32, 32, 18, 4], category: 'post-transition-metal', column: 14, row: 7 },
  { number: 115, symbol: 'Mc', name: 'Moscovium', mass: '(290)', shells: [2, 8, 18, 32, 32, 18, 5], category: 'unknown', column: 15, row: 7 },
  { number: 116, symbol: 'Lv', name: 'Livermorium', mass: '(293)', shells: [2, 8, 18, 32, 32, 18, 6], category: 'unknown', column: 16, row: 7 },
  { number: 117, symbol: 'Ts', name: 'Tennessine', mass: '(294)', shells: [2, 8, 18, 32, 32, 18, 7], category: 'unknown', column: 17, row: 7 },
  { number: 118, symbol: 'Og', name: 'Oganesson', mass: '(294)', shells: [2, 8, 18, 32, 32, 18, 8], category: 'unknown', column: 18, row: 7 },
]

export const elementBySymbol: Record<string, ChemElement> = Object.fromEntries(
  elements.map((el) => [el.symbol, el]),
)

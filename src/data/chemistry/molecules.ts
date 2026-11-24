/**
 * Classroom molecule sketches, in angstroms.
 * The shapes are right (bent water, linear carbon dioxide, tetrahedral methane).
 * The coordinates are not a measured database.
 */

export interface MoleculeAtom {
  symbol: string
  x: number
  y: number
  z: number
}

export interface MoleculeBond {
  a: number
  b: number
  order: 1 | 2 | 3
  /** An ionic attraction, drawn dashed so it is not read as a covalent bond. */
  dashed?: boolean
}

export interface MoleculeModel {
  id: string
  formula: string
  name: string
  nameRw: string
  shape: string
  shapeRw: string
  fact: string
  factRw: string
  atoms: MoleculeAtom[]
  bonds: MoleculeBond[]
}

export const MOLECULES: MoleculeModel[] = [
  {
    id: 'water',
    formula: 'H2O',
    name: 'Water',
    nameRw: 'Amazi',
    shape: 'Bent',
    shapeRw: 'Yaguye',
    fact: 'Two O–H bonds meet at about 104.5°. The bend is why water is polar.',
    factRw: 'Amakosa abiri ya O–H ahurira kuri dogere 104.5°. Kugwa ni cyo gituma amazi aba polar.',
    atoms: [
      { symbol: 'O', x: 0, y: 0, z: 0 },
      { symbol: 'H', x: -0.758, y: 0.588, z: 0 },
      { symbol: 'H', x: 0.758, y: 0.588, z: 0 },
    ],
    bonds: [
      { a: 0, b: 1, order: 1 },
      { a: 0, b: 2, order: 1 },
    ],
  },
  {
    id: 'carbon-dioxide',
    formula: 'CO2',
    name: 'Carbon dioxide',
    nameRw: 'Dioxiside y’ikabone',
    shape: 'Linear',
    shapeRw: 'Igishushanyo kirambuye',
    fact: 'The carbon sits between two oxygens, with a double bond to each. The molecule is straight.',
    factRw: 'Ikabone riri hagati y’okisijeni ebyiri, rikozweho akosa kabiri buri ruhande. Molekile irambuye.',
    atoms: [
      { symbol: 'O', x: -1.16, y: 0, z: 0 },
      { symbol: 'C', x: 0, y: 0, z: 0 },
      { symbol: 'O', x: 1.16, y: 0, z: 0 },
    ],
    bonds: [
      { a: 0, b: 1, order: 2 },
      { a: 1, b: 2, order: 2 },
    ],
  },
  {
    id: 'methane',
    formula: 'CH4',
    name: 'Methane',
    nameRw: 'Metani',
    shape: 'Tetrahedral',
    shapeRw: 'Teterahedire',
    fact: 'Four C–H bonds point toward the corners of a tetrahedron. Turn the model and count them.',
    factRw: 'Amakosa ane ya C–H yerekeza ku mpande za teterahedire. Zungurura modele ubare.',
    atoms: [
      { symbol: 'C', x: 0, y: 0, z: 0 },
      { symbol: 'H', x: 0.629, y: 0.629, z: 0.629 },
      { symbol: 'H', x: 0.629, y: -0.629, z: -0.629 },
      { symbol: 'H', x: -0.629, y: 0.629, z: -0.629 },
      { symbol: 'H', x: -0.629, y: -0.629, z: 0.629 },
    ],
    bonds: [
      { a: 0, b: 1, order: 1 },
      { a: 0, b: 2, order: 1 },
      { a: 0, b: 3, order: 1 },
      { a: 0, b: 4, order: 1 },
    ],
  },
  {
    id: 'ammonia',
    formula: 'NH3',
    name: 'Ammonia',
    nameRw: 'Amoniya',
    shape: 'Pyramidal',
    shapeRw: 'Piramide',
    fact: 'Nitrogen sits above three hydrogens, like a low pyramid. A lone pair occupies the top.',
    factRw: 'Azote iri hejuru y’idrojeni eshatu, nk’ipiramide igufi. Akora k’elektroni kamwe kari hejuru.',
    atoms: [
      { symbol: 'N', x: 0, y: 0.15, z: 0 },
      { symbol: 'H', x: 0.94, y: -0.38, z: 0 },
      { symbol: 'H', x: -0.47, y: -0.38, z: 0.81 },
      { symbol: 'H', x: -0.47, y: -0.38, z: -0.81 },
    ],
    bonds: [
      { a: 0, b: 1, order: 1 },
      { a: 0, b: 2, order: 1 },
      { a: 0, b: 3, order: 1 },
    ],
  },
  {
    id: 'oxygen',
    formula: 'O2',
    name: 'Oxygen',
    nameRw: 'Okisijeni',
    shape: 'Double bond',
    shapeRw: 'Akosa kabiri',
    fact: 'The two oxygen atoms share two pairs of electrons. That is the gas we breathe.',
    factRw: 'Atomi z’okisijeni zombi zisangira ibice bibiri by’elektroni. Niyo gazi twumira.',
    atoms: [
      { symbol: 'O', x: -0.6, y: 0, z: 0 },
      { symbol: 'O', x: 0.6, y: 0, z: 0 },
    ],
    bonds: [{ a: 0, b: 1, order: 2 }],
  },
  {
    id: 'nitrogen',
    formula: 'N2',
    name: 'Nitrogen',
    nameRw: 'Azote',
    shape: 'Triple bond',
    shapeRw: 'Akosa gatatu',
    fact: 'A triple bond holds the two nitrogen atoms. About 78% of air is this molecule.',
    factRw: 'Akosa gatatu gafata atomi z’azote zombi. Hafi 78% y’umwuka ni iyi molekile.',
    atoms: [
      { symbol: 'N', x: -0.55, y: 0, z: 0 },
      { symbol: 'N', x: 0.55, y: 0, z: 0 },
    ],
    bonds: [{ a: 0, b: 1, order: 3 }],
  },
  {
    id: 'ethene',
    formula: 'C2H4',
    name: 'Ethene',
    nameRw: 'Etene',
    shape: 'Planar',
    shapeRw: 'Kuri urutonde rumwe',
    fact: 'The two carbons share a double bond, and all six atoms lie in one plane.',
    factRw: 'Amakabone abiri asangira akosa kabiri, kandi atomi zose esheshatu ziri ku rutonde rumwe.',
    atoms: [
      { symbol: 'C', x: -0.67, y: 0, z: 0 },
      { symbol: 'C', x: 0.67, y: 0, z: 0 },
      { symbol: 'H', x: -1.25, y: 0.92, z: 0 },
      { symbol: 'H', x: -1.25, y: -0.92, z: 0 },
      { symbol: 'H', x: 1.25, y: 0.92, z: 0 },
      { symbol: 'H', x: 1.25, y: -0.92, z: 0 },
    ],
    bonds: [
      { a: 0, b: 1, order: 2 },
      { a: 0, b: 2, order: 1 },
      { a: 0, b: 3, order: 1 },
      { a: 1, b: 4, order: 1 },
      { a: 1, b: 5, order: 1 },
    ],
  },
  {
    id: 'salt',
    formula: 'NaCl',
    name: 'Sodium chloride',
    nameRw: 'Umunyu',
    shape: 'Ionic pair',
    shapeRw: 'Ioni zibiri',
    fact: 'Table salt is ions, Na⁺ and Cl⁻, not a molecule with a covalent bond. The dashed line is only the attraction.',
    factRw: 'Umunyu ni ioni, Na⁺ na Cl⁻, si molekile ifite akosa ka kovalent. Umurongo w’utudomo ni ukwikunda gusa.',
    atoms: [
      { symbol: 'Na', x: -1.2, y: 0, z: 0 },
      { symbol: 'Cl', x: 1.2, y: 0, z: 0 },
    ],
    bonds: [{ a: 0, b: 1, order: 1, dashed: true }],
  },
]

export function moleculeById(id: string): MoleculeModel {
  const found = MOLECULES.find((model) => model.id === id)
  if (!found) throw new Error(`Unknown molecule ${id}`)
  return found
}

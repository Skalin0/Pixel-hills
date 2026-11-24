import { addCounts, parseFormula, scaleCounts, type AtomCounts } from './formula'

export interface BalancePuzzle {
  id: string
  title: string
  titleRw: string
  left: string[]
  right: string[]
  /** Smallest whole-number coefficients, left side then right side. */
  solution: number[]
}

export const BALANCE_PUZZLES: BalancePuzzle[] = [
  {
    id: 'water',
    title: 'Making water',
    titleRw: 'Gukora amazi',
    left: ['H2', 'O2'],
    right: ['H2O'],
    solution: [2, 1, 2],
  },
  {
    id: 'methane',
    title: 'Burning methane',
    titleRw: 'Gutwika metani',
    left: ['CH4', 'O2'],
    right: ['CO2', 'H2O'],
    solution: [1, 2, 1, 2],
  },
  {
    id: 'rust',
    title: 'Iron and oxygen',
    titleRw: 'Cyuma n’okisijeni',
    left: ['Fe', 'O2'],
    right: ['Fe2O3'],
    solution: [4, 3, 2],
  },
  {
    id: 'sodium',
    title: 'Sodium in water',
    titleRw: 'Sodiyumu mu mazi',
    left: ['Na', 'H2O'],
    right: ['NaOH', 'H2'],
    solution: [2, 2, 2, 1],
  },
  {
    id: 'propane',
    title: 'Burning propane',
    titleRw: 'Gutwika propani',
    left: ['C3H8', 'O2'],
    right: ['CO2', 'H2O'],
    solution: [1, 5, 3, 4],
  },
  {
    id: 'aluminium',
    title: 'Aluminium and acid',
    titleRw: 'Aluminiyumu n’aside',
    left: ['Al', 'HCl'],
    right: ['AlCl3', 'H2'],
    solution: [2, 6, 2, 3],
  },
  {
    id: 'ammonia',
    title: 'Making ammonia',
    titleRw: 'Gukora amoniya',
    left: ['N2', 'H2'],
    right: ['NH3'],
    solution: [1, 3, 2],
  },
]

export function puzzleById(id: string): BalancePuzzle {
  const found = BALANCE_PUZZLES.find((puzzle) => puzzle.id === id)
  if (!found) throw new Error(`Unknown puzzle ${id}`)
  return found
}

export function elementOrder(formulas: string[]): string[] {
  const order: string[] = []
  for (const formula of formulas) {
    for (const symbol of Object.keys(parseFormula(formula))) {
      if (!order.includes(symbol)) order.push(symbol)
    }
  }
  return order
}

export function sideCounts(formulas: string[], coefficients: number[]): AtomCounts {
  let totals: AtomCounts = {}
  formulas.forEach((formula, index) => {
    const factor = coefficients[index] ?? 0
    totals = addCounts(totals, scaleCounts(parseFormula(formula), factor))
  })
  return totals
}

export function sameCounts(left: AtomCounts, right: AtomCounts): boolean {
  const symbols = new Set([...Object.keys(left), ...Object.keys(right)])
  for (const symbol of symbols) {
    if ((left[symbol] ?? 0) !== (right[symbol] ?? 0)) return false
  }
  return true
}

export function equationBalanced(puzzle: BalancePuzzle, coefficients: number[]): boolean {
  if (coefficients.length !== puzzle.left.length + puzzle.right.length) return false
  if (coefficients.some((n) => !Number.isInteger(n) || n < 1)) return false
  const left = sideCounts(puzzle.left, coefficients.slice(0, puzzle.left.length))
  const right = sideCounts(puzzle.right, coefficients.slice(puzzle.left.length))
  return sameCounts(left, right)
}

export function gcd(values: number[]): number {
  const step = (a: number, b: number): number => {
    let x = Math.abs(a)
    let y = Math.abs(b)
    while (y !== 0) {
      const next = x % y
      x = y
      y = next
    }
    return x
  }
  return values.reduce((acc, value) => step(acc, value), 0)
}

/** True when the coefficients are whole numbers that cannot all be divided by a smaller integer. */
export function isSimplest(coefficients: number[]): boolean {
  return coefficients.length > 0 && gcd(coefficients) === 1
}

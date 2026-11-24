/** One-gene crosses with complete dominance. The capital letter is the dominant allele. */

export interface Trait {
  id: string
  dominant: string
  recessive: string
  dominantName: string
  dominantNameRw: string
  recessiveName: string
  recessiveNameRw: string
  title: string
  titleRw: string
}

export const TRAITS: Trait[] = [
  {
    id: 'colour',
    dominant: 'Y',
    recessive: 'y',
    dominantName: 'yellow seeds',
    dominantNameRw: 'imbuto z’umuhondo',
    recessiveName: 'green seeds',
    recessiveNameRw: 'imbuto z’icyatsi',
    title: 'Pea seed colour',
    titleRw: 'Ibara ry’imbuto z’amashaza',
  },
  {
    id: 'height',
    dominant: 'T',
    recessive: 't',
    dominantName: 'tall plants',
    dominantNameRw: 'ibimera birebire',
    recessiveName: 'short plants',
    recessiveNameRw: 'ibimera bigufi',
    title: 'Pea plant height',
    titleRw: 'Uburebure bw’igimera cy’amashaza',
  },
]

export function traitById(id: string): Trait {
  const found = TRAITS.find((trait) => trait.id === id)
  if (!found) throw new Error(`Unknown trait ${id}`)
  return found
}

export function genotypesFor(trait: Trait): string[] {
  return [
    `${trait.dominant}${trait.dominant}`,
    `${trait.dominant}${trait.recessive}`,
    `${trait.recessive}${trait.recessive}`,
  ]
}

export function allelesOf(genotype: string): [string, string] {
  if (genotype.length !== 2) throw new Error(`Bad genotype ${genotype}`)
  return [genotype[0], genotype[1]]
}

function writeGenotype(a: string, b: string): string {
  const dominantFirst = (letter: string) => letter === letter.toUpperCase()
  if (dominantFirst(b) && !dominantFirst(a)) return `${b}${a}`
  return `${a}${b}`
}

/** 2×2 Punnett square. Rows are the mother's alleles, columns the father's. */
export function punnett(mother: string, father: string): string[][] {
  const [m1, m2] = allelesOf(mother)
  const [f1, f2] = allelesOf(father)
  return [
    [writeGenotype(m1, f1), writeGenotype(m1, f2)],
    [writeGenotype(m2, f1), writeGenotype(m2, f2)],
  ]
}

export function showsDominant(genotype: string, trait: Trait): boolean {
  return genotype.includes(trait.dominant)
}

export function phenotypeTally(square: string[][], trait: Trait): { dominant: number; recessive: number } {
  let dominant = 0
  let recessive = 0
  for (const row of square) {
    for (const genotype of row) {
      if (showsDominant(genotype, trait)) dominant += 1
      else recessive += 1
    }
  }
  return { dominant, recessive }
}

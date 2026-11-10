export type Energy = "exothermic" | "endothermic"

export type Reaction = {
  id: string
  pair: [string, string]
  equation: string
  product: string
  energy: Energy
  note: string
}

export const REACTIONS: Reaction[] = [
  {
    id: "nacl",
    pair: ["Na", "Cl"],
    equation: "2Na + Cl₂ → 2NaCl",
    product: "NaCl",
    energy: "exothermic",
    note: "Sodium gives up an electron and chlorine takes it. Forming the ionic lattice releases energy.",
  },
  {
    id: "h2o",
    pair: ["H", "O"],
    equation: "2H₂ + O₂ → 2H₂O",
    product: "H₂O",
    energy: "exothermic",
    note: "Hydrogen burns in oxygen. The O–H bonds in water hold less energy than the bonds that broke, so the mix heats up.",
  },
  {
    id: "mgo",
    pair: ["Mg", "O"],
    equation: "2Mg + O₂ → 2MgO",
    product: "MgO",
    energy: "exothermic",
    note: "Magnesium ribbon burns with a white flame and leaves a white oxide ash.",
  },
  {
    id: "fe2o3",
    pair: ["Fe", "O"],
    equation: "4Fe + 3O₂ → 2Fe₂O₃",
    product: "Fe₂O₃",
    energy: "exothermic",
    note: "This is the slow rust reaction sped up. Iron(III) oxide is the red-brown product.",
  },
  {
    id: "al2o3",
    pair: ["Al", "O"],
    equation: "4Al + 3O₂ → 2Al₂O₃",
    product: "Al₂O₃",
    energy: "exothermic",
    note: "The oxide layer is thin and tight, which is why aluminium looks stable in air.",
  },
  {
    id: "co2",
    pair: ["C", "O"],
    equation: "C + O₂ → CO₂",
    product: "CO₂",
    energy: "exothermic",
    note: "Complete combustion of carbon. A limited air supply would stop at carbon monoxide instead.",
  },
  {
    id: "nh3",
    pair: ["N", "H"],
    equation: "N₂ + 3H₂ → 2NH₃",
    product: "NH₃",
    energy: "exothermic",
    note: "The Haber combination is exothermic, but the nitrogen triple bond means it still needs a catalyst, pressure, and heat to run at a useful rate.",
  },
  {
    id: "kcl",
    pair: ["K", "Cl"],
    equation: "2K + Cl₂ → 2KCl",
    product: "KCl",
    energy: "exothermic",
    note: "Potassium is more eager to lose its outer electron than sodium is, so the combination is vigorous.",
  },
  {
    id: "zns",
    pair: ["Zn", "S"],
    equation: "Zn + S → ZnS",
    product: "ZnS",
    energy: "exothermic",
    note: "A classic bench reaction: powdered zinc and sulfur flash when heated and leave zinc sulfide.",
  },
  {
    id: "fes",
    pair: ["Fe", "S"],
    equation: "Fe + S → FeS",
    product: "FeS",
    energy: "exothermic",
    note: "Heated iron filings and sulfur glow and fuse into iron(II) sulfide, which a magnet will not pick up.",
  },
  {
    id: "hcl",
    pair: ["H", "Cl"],
    equation: "H₂ + Cl₂ → 2HCl",
    product: "HCl",
    energy: "exothermic",
    note: "A spark or light is enough to set the mixture off. Hydrogen chloride dissolves to make hydrochloric acid.",
  },
  {
    id: "cao",
    pair: ["Ca", "O"],
    equation: "2Ca + O₂ → 2CaO",
    product: "CaO",
    energy: "exothermic",
    note: "Calcium oxide is quicklime. Adding water later slakes it to calcium hydroxide.",
  },
  {
    id: "mgcl2",
    pair: ["Mg", "Cl"],
    equation: "Mg + Cl₂ → MgCl₂",
    product: "MgCl₂",
    energy: "exothermic",
    note: "Magnesium burns in chlorine with a bright flame and leaves the chloride salt.",
  },
  {
    id: "p4o10",
    pair: ["P", "O"],
    equation: "P₄ + 5O₂ → P₄O₁₀",
    product: "P₄O₁₀",
    energy: "exothermic",
    note: "White phosphorus ignites in air. The oxide is the anhydride of phosphoric acid.",
  },
  {
    id: "so2",
    pair: ["S", "O"],
    equation: "S + O₂ → SO₂",
    product: "SO₂",
    energy: "exothermic",
    note: "Sulfur burns with a blue flame. The sharp gas is sulfur dioxide.",
  },
  {
    id: "li2o",
    pair: ["Li", "O"],
    equation: "4Li + O₂ → 2Li₂O",
    product: "Li₂O",
    energy: "exothermic",
    note: "Lithium is the alkali metal that prefers the plain oxide, rather than a peroxide, when it burns in air.",
  },
  {
    id: "ag2s",
    pair: ["Ag", "S"],
    equation: "2Ag + S → Ag₂S",
    product: "Ag₂S",
    energy: "exothermic",
    note: "This is the black tarnish on silver. Sulfur compounds in air are enough to start it.",
  },
  {
    id: "alcl3",
    pair: ["Al", "Cl"],
    equation: "2Al + 3Cl₂ → 2AlCl₃",
    product: "AlCl₃",
    energy: "exothermic",
    note: "Hot aluminium reacts with chlorine to make aluminium chloride, a Lewis acid used in synthesis.",
  },
  {
    id: "h2s",
    pair: ["H", "S"],
    equation: "H₂ + S → H₂S",
    product: "H₂S",
    energy: "exothermic",
    note: "Hydrogen sulfide is the gas that smells of rotten eggs. It is toxic well before the smell feels strong.",
  },
  {
    id: "fecl3",
    pair: ["Fe", "Cl"],
    equation: "2Fe + 3Cl₂ → 2FeCl₃",
    product: "FeCl₃",
    energy: "exothermic",
    note: "Hot iron and chlorine give iron(III) chloride, not the chloride of iron(II).",
  },
  {
    id: "no",
    pair: ["N", "O"],
    equation: "N₂ + O₂ → 2NO",
    product: "NO",
    energy: "endothermic",
    note: "Breaking the nitrogen triple bond costs more than the new bonds return. The combination runs only at high temperature, as in a lightning bolt or an engine.",
  },
  {
    id: "cs2",
    pair: ["C", "S"],
    equation: "C + 2S → CS₂",
    product: "CS₂",
    energy: "endothermic",
    note: "Carbon disulfide is one of the few common compounds whose formation from the elements absorbs heat.",
  },
]

const index = new Map<string, Reaction>()
for (const reaction of REACTIONS) {
  const key = [...reaction.pair].sort().join("|")
  index.set(key, reaction)
}

export function findReaction(symbolA: string, symbolB: string): Reaction | undefined {
  return index.get([symbolA, symbolB].sort().join("|"))
}

// Kinyarwanda names and descriptions are a machine draft and need native-speaker review.
import type { ReactionType } from './reactions'

export interface Compound {
  formula: string
  name: string
  nameRw: string
}

export type CompoundReactionKind =
  | 'neutralisation'
  | 'acid-metal'
  | 'acid-carbonate'
  | 'displacement'
  | 'precipitation'
  | 'reduction'
  | 'combination'

export interface CompoundReaction {
  reactants: [string, string]
  equation: string
  productName: string
  productNameRw: string
  productFormula: string
  energy: ReactionType
  kind: CompoundReactionKind
  description: string
  descriptionRw: string
}

export const compounds: Compound[] = [
  { formula: 'H2SO4', name: 'Sulfuric acid', nameRw: 'Aside y’isulfurike' },
  { formula: 'HCl', name: 'Hydrochloric acid', nameRw: 'Aside y’idorokilorike' },
  { formula: 'HNO3', name: 'Nitric acid', nameRw: 'Aside y’initirike' },
  { formula: 'NaOH', name: 'Sodium hydroxide', nameRw: 'Idosikiside ya sodiyumu' },
  { formula: 'KOH', name: 'Potassium hydroxide', nameRw: 'Idosikiside ya potasiyumu' },
  { formula: 'Ca(OH)2', name: 'Calcium hydroxide (limewater)', nameRw: 'Idosikiside ya kalsiyumu (amazi y’ivu)' },
  { formula: 'H2O', name: 'Water', nameRw: 'Amazi' },
  { formula: 'NaCl', name: 'Sodium chloride', nameRw: 'Umunyu (kilorure ya sodiyumu)' },
  { formula: 'Zn', name: 'Zinc', nameRw: 'Zenge' },
  { formula: 'Mg', name: 'Magnesium', nameRw: 'Magineziyumu' },
  { formula: 'Fe', name: 'Iron', nameRw: 'Cyuma' },
  { formula: 'CuO', name: 'Copper(II) oxide', nameRw: 'Okiside ya koperi' },
  { formula: 'H2', name: 'Hydrogen', nameRw: 'Idrojeni' },
  { formula: 'CaCO3', name: 'Calcium carbonate', nameRw: 'Karubonate ya kalsiyumu' },
  { formula: 'Na2CO3', name: 'Sodium carbonate', nameRw: 'Karubonate ya sodiyumu' },
  { formula: 'CO2', name: 'Carbon dioxide', nameRw: 'Dioxiside y’ikabone' },
  { formula: 'CuSO4', name: 'Copper(II) sulfate', nameRw: 'Sulfate ya koperi' },
  { formula: 'AgNO3', name: 'Silver nitrate', nameRw: 'Nitirate y’ifeza' },
  { formula: 'NH3', name: 'Ammonia', nameRw: 'Amoniya' },
  { formula: 'BaCl2', name: 'Barium chloride', nameRw: 'Kilorure ya bariyumu' },
]

export const compoundReactions: CompoundReaction[] = [
  {
    reactants: ['H2SO4', 'NaOH'],
    equation: 'H\u2082SO\u2084 + 2NaOH \u2192 Na\u2082SO\u2084 + 2H\u2082O',
    productName: 'Sodium sulfate and water',
    productNameRw: 'Sulfate ya sodiyumu n’amazi',
    productFormula: 'Na2SO4',
    energy: 'exothermic',
    kind: 'neutralisation',
    description:
      'A strong acid and a strong base neutralise each other. Hydrogen ions from sulfuric acid join hydroxide ions from sodium hydroxide to make water, and the leftover ions form the salt sodium sulfate. In a real lab this gives out heat, so you add acid slowly and wear goggles.',
    descriptionRw:
      'Aside ikomeye n’ibaze rikomeye birahungabanya. Iyonize za idrojeni zo muri aside y’isulfurike zihurira n’iyonize za idosikiside zo muri NaOH zigakora amazi, ibisigaye bikaba umunyu wa sulfate ya sodiyumu. Mu laboratwari nyayo birashyushye: wongeyeho aside buhoro kandi ufate indorerwamo.',
  },
  {
    reactants: ['H2SO4', 'KOH'],
    equation: 'H\u2082SO\u2084 + 2KOH \u2192 K\u2082SO\u2084 + 2H\u2082O',
    productName: 'Potassium sulfate and water',
    productNameRw: 'Sulfate ya potasiyumu n’amazi',
    productFormula: 'K2SO4',
    energy: 'exothermic',
    kind: 'neutralisation',
    description:
      'Sulfuric acid neutralises potassium hydroxide. The products are the salt potassium sulfate, used in some fertilisers, and water.',
    descriptionRw:
      'Aside y’isulfurike ihungabanya idosikiside ya potasiyumu. Ibisohoka ni umunyu wa sulfate ya potasiyumu, ukoreshwa mu bimwe mu bifumbire, n’amazi.',
  },
  {
    reactants: ['HCl', 'NaOH'],
    equation: 'HCl + NaOH \u2192 NaCl + H\u2082O',
    productName: 'Sodium chloride and water',
    productNameRw: 'Umunyu n’amazi',
    productFormula: 'NaCl',
    energy: 'exothermic',
    kind: 'neutralisation',
    description:
      'Hydrochloric acid and sodium hydroxide make table salt and water. This is the pattern acid + base \u2192 salt + water.',
    descriptionRw:
      'Aside y’idorokilorike n’idosikiside ya sodiyumu bikora umunyu n’amazi. Ni umurongo w’isomo: aside + ibaze \u2192 umunyu + amazi.',
  },
  {
    reactants: ['HNO3', 'NaOH'],
    equation: 'HNO\u2083 + NaOH \u2192 NaNO\u2083 + H\u2082O',
    productName: 'Sodium nitrate and water',
    productNameRw: 'Nitirate ya sodiyumu n’amazi',
    productFormula: 'NaNO3',
    energy: 'exothermic',
    kind: 'neutralisation',
    description:
      'Nitric acid is neutralised by sodium hydroxide. The salt is sodium nitrate, and the other product is water.',
    descriptionRw:
      'Aside y’initirike ihungabanwa n’idosikiside ya sodiyumu. Umunyu ni nitirate ya sodiyumu, ikindi gisohoka ni amazi.',
  },
  {
    reactants: ['H2SO4', 'Zn'],
    equation: 'Zn + H\u2082SO\u2084 \u2192 ZnSO\u2084 + H\u2082',
    productName: 'Zinc sulfate and hydrogen',
    productNameRw: 'Sulfate ya zenge n’idrojeni',
    productFormula: 'ZnSO4',
    energy: 'exothermic',
    kind: 'acid-metal',
    description:
      'Zinc is above hydrogen in the reactivity series, so it displaces hydrogen from dilute sulfuric acid. Bubbles of hydrogen gas appear, and the solution becomes zinc sulfate. Copper would not do this with dilute sulfuric acid.',
    descriptionRw:
      'Zenge iri hejuru y’idrojeni mu murongo w’ubukana, ni yo yisimbura idrojeni muri aside y’isulfurike yoroshye. Ibipimo by’idrojeni biragaragara, umuti ukaba sulfate ya zenge. Koperi ntibikora kuri aside y’isulfurike yoroshye.',
  },
  {
    reactants: ['H2SO4', 'Fe'],
    equation: 'Fe + H\u2082SO\u2084 \u2192 FeSO\u2084 + H\u2082',
    productName: 'Iron(II) sulfate and hydrogen',
    productNameRw: 'Sulfate ya cyuma (II) n’idrojeni',
    productFormula: 'FeSO4',
    energy: 'exothermic',
    kind: 'acid-metal',
    description:
      'Iron reacts with dilute sulfuric acid to give a pale green solution of iron(II) sulfate and hydrogen gas. The metal is oxidised and the hydrogen ions are reduced.',
    descriptionRw:
      'Cyuma gihurira na aside y’isulfurike yoroshye kikavanga umuti w’icyatsi cyoroshye wa sulfate ya cyuma (II) n’idrojeni. Cyuma kirahinduka, iyonize za idrojeni zikagaruka.',
  },
  {
    reactants: ['HCl', 'Mg'],
    equation: 'Mg + 2HCl \u2192 MgCl\u2082 + H\u2082',
    productName: 'Magnesium chloride and hydrogen',
    productNameRw: 'Kilorure ya magineziyumu n’idrojeni',
    productFormula: 'MgCl2',
    energy: 'exothermic',
    kind: 'acid-metal',
    description:
      'Magnesium reacts quickly with hydrochloric acid. The test for the hydrogen is a lit splint, which gives a squeaky pop.',
    descriptionRw:
      'Magineziyumu ihurira vuba na aside y’idorokilorike. Igerageza ry’idrojeni ni agati gashyushe: gasohora ijwi ry’impuruza.',
  },
  {
    reactants: ['H2SO4', 'CuO'],
    equation: 'CuO + H\u2082SO\u2084 \u2192 CuSO\u2084 + H\u2082O',
    productName: 'Copper(II) sulfate and water',
    productNameRw: 'Sulfate ya koperi n’amazi',
    productFormula: 'CuSO4',
    energy: 'exothermic',
    kind: 'neutralisation',
    description:
      'Black copper(II) oxide is a base. It dissolves in sulfuric acid and the solution turns blue as copper(II) sulfate forms.',
    descriptionRw:
      'Okiside ya koperi y’irabura ni ibaze. Isenyuka muri aside y’isulfurike, umuti ukaba ubururu kuko sulfate ya koperi iba yarakozwe.',
  },
  {
    reactants: ['H2SO4', 'CaCO3'],
    equation: 'CaCO\u2083 + H\u2082SO\u2084 \u2192 CaSO\u2084 + CO\u2082 + H\u2082O',
    productName: 'Calcium sulfate, carbon dioxide, and water',
    productNameRw: 'Sulfate ya kalsiyumu, dioxiside y’ikabone, n’amazi',
    productFormula: 'CaSO4',
    energy: 'exothermic',
    kind: 'acid-carbonate',
    description:
      'Acids and carbonates make a salt, carbon dioxide, and water. The carbon dioxide turns limewater milky. With sulfuric acid the calcium sulfate can form a coat that slows the reaction.',
    descriptionRw:
      'Aside na karubonate bikora umunyu, dioxiside y’ikabone, n’amazi. Dioxiside y’ikabone ihindura amazi y’ivu ibara ry’amata. Na aside y’isulfurike, sulfate ya kalsiyumu ishobora gufunika ibintu ikagabanya umuvuduko.',
  },
  {
    reactants: ['HCl', 'CaCO3'],
    equation: 'CaCO\u2083 + 2HCl \u2192 CaCl\u2082 + CO\u2082 + H\u2082O',
    productName: 'Calcium chloride, carbon dioxide, and water',
    productNameRw: 'Kilorure ya kalsiyumu, dioxiside y’ikabone, n’amazi',
    productFormula: 'CaCl2',
    energy: 'exothermic',
    kind: 'acid-carbonate',
    description:
      'Marble or limestone (calcium carbonate) fizzes in hydrochloric acid. The gas is carbon dioxide. This is a standard school test for a carbonate.',
    descriptionRw:
      'Amabuye ya marubre cyangwa karubonate ya kalsiyumu arahuhwa muri aside y’idorokilorike. Gaze ni dioxiside y’ikabone. Ni ikizamini gisanzwe cyo kumenya karubonate.',
  },
  {
    reactants: ['HCl', 'Na2CO3'],
    equation: 'Na\u2082CO\u2083 + 2HCl \u2192 2NaCl + CO\u2082 + H\u2082O',
    productName: 'Sodium chloride, carbon dioxide, and water',
    productNameRw: 'Umunyu, dioxiside y’ikabone, n’amazi',
    productFormula: 'NaCl',
    energy: 'exothermic',
    kind: 'acid-carbonate',
    description:
      'Washing soda reacts with hydrochloric acid in the same acid–carbonate pattern: salt, carbon dioxide, and water.',
    descriptionRw:
      'Soda yo kumesa ihurira na aside y’idorokilorike mu murongo wa aside na karubonate: umunyu, dioxiside y’ikabone, n’amazi.',
  },
  {
    reactants: ['CuSO4', 'Zn'],
    equation: 'Zn + CuSO\u2084 \u2192 ZnSO\u2084 + Cu',
    productName: 'Zinc sulfate and copper',
    productNameRw: 'Sulfate ya zenge na koperi',
    productFormula: 'Cu',
    energy: 'exothermic',
    kind: 'displacement',
    description:
      'Zinc is more reactive than copper, so it displaces copper from blue copper(II) sulfate. Brown copper appears and the blue colour fades.',
    descriptionRw:
      'Zenge ikana kurusha koperi, ni yo yisimbura koperi muri sulfate ya koperi y’ubururu. Koperi y’ikigina igaragara, ubururu bugenda bupfa.',
  },
  {
    reactants: ['CuSO4', 'Fe'],
    equation: 'Fe + CuSO\u2084 \u2192 FeSO\u2084 + Cu',
    productName: 'Iron(II) sulfate and copper',
    productNameRw: 'Sulfate ya cyuma (II) na koperi',
    productFormula: 'Cu',
    energy: 'exothermic',
    kind: 'displacement',
    description:
      'Iron displaces copper from copper(II) sulfate because iron is higher in the reactivity series. A reddish coat of copper forms on the iron.',
    descriptionRw:
      'Cyuma gisimbura koperi muri sulfate ya koperi kuko cyuma kiri hejuru mu murongo w’ubukana. Akabara k’ikigina ka koperi gafata ku cyuma.',
  },
  {
    reactants: ['AgNO3', 'NaCl'],
    equation: 'AgNO\u2083 + NaCl \u2192 AgCl + NaNO\u2083',
    productName: 'Silver chloride and sodium nitrate',
    productNameRw: 'Kilorure y’ifeza na nitirate ya sodiyumu',
    productFormula: 'AgCl',
    energy: 'exothermic',
    kind: 'precipitation',
    description:
      'Mixing these clear solutions makes a white precipitate of silver chloride. This is the test that shows chloride ions are present.',
    descriptionRw:
      'Kuvanga ibi byotse bisobanutse bikora umukungugu w’umweru wa kilorure y’ifeza. Ni ikizamini kigaragaza ko hari iyonize za kilorure.',
  },
  {
    reactants: ['H2SO4', 'BaCl2'],
    equation: 'BaCl\u2082 + H\u2082SO\u2084 \u2192 BaSO\u2084 + 2HCl',
    productName: 'Barium sulfate and hydrochloric acid',
    productNameRw: 'Sulfate ya bariyumu na aside y’idorokilorike',
    productFormula: 'BaSO4',
    energy: 'exothermic',
    kind: 'precipitation',
    description:
      'Barium chloride gives a white precipitate of barium sulfate with sulfuric acid or any soluble sulfate. The precipitate does not dissolve in dilute acid, which is how sulfates are identified.',
    descriptionRw:
      'Kilorure ya bariyumu itanga umukungugu w’umweru wa sulfate ya bariyumu iyo ihuriye na aside y’isulfurike cyangwa sulfate yose isenyuka. Umukungugu ntusenyuka muri aside yoroshye, ni ko sulfate zimenyekana.',
  },
  {
    reactants: ['NH3', 'HCl'],
    equation: 'NH\u2083 + HCl \u2192 NH\u2084Cl',
    productName: 'Ammonium chloride',
    productNameRw: 'Kilorure y’amoniyumu',
    productFormula: 'NH4Cl',
    energy: 'exothermic',
    kind: 'combination',
    description:
      'Ammonia gas and hydrogen chloride gas meet and form a white smoke of solid ammonium chloride. No water is left over because both reactants are used up in the salt.',
    descriptionRw:
      'Gaze y’amoniya na gaze ya kilorure y’idrojeni zihurira zigakora umuyonga w’umweru wa kilorure y’amoniyumu ikomeye. Nta mazi asigara kuko ibintu byombi bikoreshwa mu munyu.',
  },
  {
    reactants: ['Ca(OH)2', 'CO2'],
    equation: 'Ca(OH)\u2082 + CO\u2082 \u2192 CaCO\u2083 + H\u2082O',
    productName: 'Calcium carbonate and water',
    productNameRw: 'Karubonate ya kalsiyumu n’amazi',
    productFormula: 'CaCO3',
    energy: 'exothermic',
    kind: 'precipitation',
    description:
      'This is the limewater test. Carbon dioxide bubbled through clear limewater makes it milky because insoluble calcium carbonate forms.',
    descriptionRw:
      'Ni ikizamini cy’amazi y’ivu. Dioxiside y’ikabone iyo yoherezwa mu mazi y’ivu asobanutse ayahindura ibara ry’amata, kuko karubonate ya kalsiyumu idasenyuka iba yarakozwe.',
  },
  {
    reactants: ['CuO', 'H2'],
    equation: 'CuO + H\u2082 \u2192 Cu + H\u2082O',
    productName: 'Copper and water',
    productNameRw: 'Koperi n’amazi',
    productFormula: 'Cu',
    energy: 'exothermic',
    kind: 'reduction',
    description:
      'Hydrogen reduces hot copper(II) oxide. The black powder turns pink-brown as copper metal forms, and water condenses on the cool part of the tube.',
    descriptionRw:
      'Idrojeni igabanya okiside ya koperi ishyushye. Ufufu w’irabura uhinda ikigina kuko koperi ikorwa, amazi akandagirira ku gice gikonje cy’umuheto.',
  },
]

const byPair: Record<string, CompoundReaction> = Object.fromEntries(
  compoundReactions.map((reaction) => [formulaKey(reaction.reactants[0], reaction.reactants[1]), reaction]),
)

export function formulaKey(a: string, b: string): string {
  return [a, b].sort().join('|')
}

export function getCompound(formula: string): Compound | undefined {
  return compounds.find((compound) => compound.formula === formula)
}

/** Look up a school reaction between two formulas. Order does not matter. */
export function getCompoundReaction(a: string, b: string): CompoundReaction | undefined {
  return byPair[formulaKey(a, b)]
}

export interface ReactionSuggestion {
  id: string
  kind: 'elements' | 'compounds'
  reactants: [string, string]
  equation: string
  caption: string
  captionRw: string
}

export const reactionSuggestions: ReactionSuggestion[] = [
  {
    id: 'nacl',
    kind: 'elements',
    reactants: ['Na', 'Cl'],
    equation: '2Na + Cl\u2082 \u2192 2NaCl',
    caption: 'Sodium and chlorine',
    captionRw: 'Sodiyumu na kolore',
  },
  {
    id: 'water',
    kind: 'elements',
    reactants: ['H', 'O'],
    equation: '2H\u2082 + O\u2082 \u2192 2H\u2082O',
    caption: 'Hydrogen and oxygen',
    captionRw: 'Idrojeni na okisijeni',
  },
  {
    id: 'co2',
    kind: 'elements',
    reactants: ['C', 'O'],
    equation: 'C + O\u2082 \u2192 CO\u2082',
    caption: 'Carbon and oxygen',
    captionRw: 'Kabone na okisijeni',
  },
  {
    id: 'mgo',
    kind: 'elements',
    reactants: ['Mg', 'O'],
    equation: '2Mg + O\u2082 \u2192 2MgO',
    caption: 'Magnesium and oxygen',
    captionRw: 'Magineziyumu na okisijeni',
  },
  {
    id: 'acid-base',
    kind: 'compounds',
    reactants: ['H2SO4', 'NaOH'],
    equation: 'H\u2082SO\u2084 + 2NaOH \u2192 Na\u2082SO\u2084 + 2H\u2082O',
    caption: 'Sulfuric acid and sodium hydroxide',
    captionRw: 'Aside y’isulfurike na NaOH',
  },
  {
    id: 'hcl-naoh',
    kind: 'compounds',
    reactants: ['HCl', 'NaOH'],
    equation: 'HCl + NaOH \u2192 NaCl + H\u2082O',
    caption: 'Hydrochloric acid and sodium hydroxide',
    captionRw: 'Aside y’idorokilorike na NaOH',
  },
  {
    id: 'zn-acid',
    kind: 'compounds',
    reactants: ['H2SO4', 'Zn'],
    equation: 'Zn + H\u2082SO\u2084 \u2192 ZnSO\u2084 + H\u2082',
    caption: 'Zinc and sulfuric acid',
    captionRw: 'Zenge na aside y’isulfurike',
  },
  {
    id: 'carbonate',
    kind: 'compounds',
    reactants: ['CaCO3', 'HCl'],
    equation: 'CaCO\u2083 + 2HCl \u2192 CaCl\u2082 + CO\u2082 + H\u2082O',
    caption: 'Calcium carbonate and hydrochloric acid',
    captionRw: 'Karubonate ya kalsiyumu na HCl',
  },
  {
    id: 'displacement',
    kind: 'compounds',
    reactants: ['CuSO4', 'Zn'],
    equation: 'Zn + CuSO\u2084 \u2192 ZnSO\u2084 + Cu',
    caption: 'Zinc and copper sulfate',
    captionRw: 'Zenge na sulfate ya koperi',
  },
  {
    id: 'limewater',
    kind: 'compounds',
    reactants: ['Ca(OH)2', 'CO2'],
    equation: 'Ca(OH)\u2082 + CO\u2082 \u2192 CaCO\u2083 + H\u2082O',
    caption: 'Limewater and carbon dioxide',
    captionRw: 'Amazi y’ivu na dioxiside y’ikabone',
  },
  {
    id: 'chloride-test',
    kind: 'compounds',
    reactants: ['AgNO3', 'NaCl'],
    equation: 'AgNO\u2083 + NaCl \u2192 AgCl + NaNO\u2083',
    caption: 'Silver nitrate and sodium chloride',
    captionRw: 'Nitirate y’ifeza n’umunyu',
  },
]

/** Reaction challenges built from reactions already taught in the compound bench. */

export interface PredictChoice {
  id: string
  en: string
  rw: string
}

export interface PredictQuestion {
  id: string
  prompt: string
  promptRw: string
  choices: PredictChoice[]
  answer: string
  why: string
  whyRw: string
}

export const PREDICT_QUESTIONS: PredictQuestion[] = [
  {
    id: 'zinc-acid',
    prompt: 'Zinc metal is added to dilute sulfuric acid. What forms?',
    promptRw: 'Zenge yongerwa muri aside y’isulfurike yoroshye. Ni iki gikozwe?',
    choices: [
      { id: 'salt-gas', en: 'Zinc sulfate and hydrogen gas', rw: 'Sulfate ya zenge na gazi ya idrojeni' },
      { id: 'oxide', en: 'Zinc oxide and water', rw: 'Okiside ya zenge n’amazi' },
      { id: 'none', en: 'No reaction', rw: 'Nta kinyuranyo' },
      { id: 'oxygen', en: 'Zinc sulfate and oxygen gas', rw: 'Sulfate ya zenge na gazi y’okisijeni' },
    ],
    answer: 'salt-gas',
    why: 'A metal above hydrogen in the reactivity series displaces it from a dilute acid. The salt stays in the water and hydrogen bubbles off.',
    whyRw: 'Icyuma kiri hejuru ya idrojeni mu rurimi rw’uko binyura kirayikura muri aside yoroshye. Umunyu usigara mu mazi kandi idrojeni iraturika.',
  },
  {
    id: 'copper-acid',
    prompt: 'Copper metal is added to dilute hydrochloric acid. What forms?',
    promptRw: 'Koperi yongerwa muri aside y’idorokilorike yoroshye. Ni iki gikozwe?',
    choices: [
      { id: 'none', en: 'No reaction', rw: 'Nta kinyuranyo' },
      { id: 'salt-gas', en: 'Copper chloride and hydrogen', rw: 'Kilorure ya koperi na idrojeni' },
      { id: 'water', en: 'Copper oxide and water', rw: 'Okiside ya koperi n’amazi' },
      { id: 'chlorine', en: 'Copper chloride and chlorine', rw: 'Kilorure ya koperi na klorine' },
    ],
    answer: 'none',
    why: 'Copper is below hydrogen in the reactivity series, so it does not release hydrogen from dilute acid.',
    whyRw: 'Koperi iri munsi ya idrojeni mu rurimi rw’uko binyura, bityo ntishobora gukura idrojeni muri aside yoroshye.',
  },
  {
    id: 'carbonate',
    prompt: 'Calcium carbonate meets hydrochloric acid. What do you see?',
    promptRw: 'Karubonate ya kalsiyumu ihura na aside y’idorokilorike. Ni iki ubona?',
    choices: [
      { id: 'fizz', en: 'A salt, water, and carbon dioxide bubbles', rw: 'Umunyu, amazi, n’utubuto twa dioxiside y’ikabone' },
      { id: 'none', en: 'No reaction', rw: 'Nta kinyuranyo' },
      { id: 'hydrogen', en: 'Hydrogen gas only', rw: 'Gazi ya idrojeni gusa' },
      { id: 'metal', en: 'A new metal settles out', rw: 'Icyuma gishya kiba hasi' },
    ],
    answer: 'fizz',
    why: 'Acids and carbonates make a salt, water and carbon dioxide. The fizz is the carbon dioxide.',
    whyRw: 'Aside na karubonate bikora umunyu, amazi na dioxiside y’ikabone. Utubuto niyo dioxiside y’ikabone.',
  },
  {
    id: 'neutral',
    prompt: 'Sodium hydroxide is mixed with hydrochloric acid, in matching moles. What is the salt?',
    promptRw: 'Idosikiside ya sodiyumu ivangwa na aside y’idorokilorike, muri mole zingana. Umunyu ni uwuhe?',
    choices: [
      { id: 'nacl', en: 'Sodium chloride, with water', rw: 'Kilorure ya sodiyumu, hamwe n’amazi' },
      { id: 'naoh', en: 'More sodium hydroxide', rw: 'Idosikiside ya sodiyumu yiyongera' },
      { id: 'h2', en: 'Hydrogen gas', rw: 'Gazi ya idrojeni' },
      { id: 'na2co3', en: 'Sodium carbonate', rw: 'Karubonate ya sodiyumu' },
    ],
    answer: 'nacl',
    why: 'Acid plus alkali makes a salt and water. Hydrochloric acid with sodium hydroxide gives sodium chloride.',
    whyRw: 'Aside na alikali bikora umunyu n’amazi. Aside y’idorokilorike na idosikiside ya sodiyumu bitanga kilorure ya sodiyumu.',
  },
  {
    id: 'precipitate',
    prompt: 'Silver nitrate solution is added to sodium chloride solution. What happens?',
    promptRw: 'Imyunyungugu ya nitirate y’ifeza yongerwa muri kilorure ya sodiyumu. Ni iki kibaho?',
    choices: [
      { id: 'agcl', en: 'A white precipitate of silver chloride', rw: 'Ibintu byera bya kilorure y’ifeza biboneka' },
      { id: 'none', en: 'The mixture stays clear', rw: 'Imvange isigara isobanutse' },
      { id: 'gas', en: 'A green gas escapes', rw: 'Gazi y’icyatsi isohoka' },
      { id: 'sodium', en: 'Sodium metal appears', rw: 'Sodiyumu y’icyuma iboneka' },
    ],
    answer: 'agcl',
    why: 'Silver chloride does not dissolve, so it appears as a white solid. Sodium nitrate stays dissolved.',
    whyRw: 'Kilorure y’ifeza ntishobora kunyura mu mazi, bityo igaragara nk’igikoresho cyera. Nitirate ya sodiyumu isigara inyure.',
  },
  {
    id: 'reduction',
    prompt: 'Hydrogen gas is passed over hot copper(II) oxide. What is left?',
    promptRw: 'Gazi ya idrojeni yinyuze ku okiside ya koperi ishyushye. Ni iki gisigara?',
    choices: [
      { id: 'copper', en: 'Copper metal and water', rw: 'Koperi y’icyuma n’amazi' },
      { id: 'cuo', en: 'The oxide is unchanged', rw: 'Okiside ntigahinduka' },
      { id: 'oxygen', en: 'Copper and oxygen gas', rw: 'Koperi na gazi y’okisijeni' },
      { id: 'acid', en: 'A new acid', rw: 'Aside nshya' },
    ],
    answer: 'copper',
    why: 'Hydrogen takes the oxygen from copper(II) oxide. The copper is reduced to the metal and the oxygen becomes water.',
    whyRw: 'Idrojeni ikura okisijeni ku okiside ya koperi. Koperi igabanywa ikaba icyuma kandi okisijeni iba amazi.',
  },
]

export function questionById(id: string): PredictQuestion {
  const found = PREDICT_QUESTIONS.find((question) => question.id === id)
  if (!found) throw new Error(`Unknown question ${id}`)
  return found
}

export function choiceIsCorrect(question: PredictQuestion, choiceId: string): boolean {
  return question.answer === choiceId
}

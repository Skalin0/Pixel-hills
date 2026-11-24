/** Classroom health checks. Not a diagnosis and not a treatment plan. */

export interface HealthChoice {
  id: string
  en: string
  rw: string
}

export interface HealthQuestion {
  id: string
  prompt: string
  promptRw: string
  choices: HealthChoice[]
  answer: string
  why: string
  whyRw: string
}

export const HEALTH_QUESTIONS: HealthQuestion[] = [
  {
    id: 'hands',
    prompt: 'When does soap on your hands matter most?',
    promptRw: 'Ni ryari isabune ku ntoki ikenerwa cyane?',
    choices: [
      { id: 'before', en: 'Before eating and after the toilet', rw: 'Mbere yo kurya no nyuma yo kujya mu rusaku' },
      { id: 'once', en: 'Only once in the morning', rw: 'Rimwe gusa mu gitondo' },
      { id: 'never', en: 'Soap is only for clothes', rw: 'Isabune ni iy’imyenda gusa' },
    ],
    answer: 'before',
    why: 'Hands carry germs from the toilet and from other people onto food. Soap and water lift those germs off. Rinsing with water alone does less.',
    whyRw: 'Intoki zitwara mikorobi ivuye mu rusaku no ku bandi zikayishyira ku biryo. Isabune n’amazi bikura iyo mikorobi. Amazi gusa akora bike.',
  },
  {
    id: 'malaria',
    prompt: 'A child has a fever. What is the useful next step?',
    promptRw: 'Umwana afite umuriro. Ni ikihe gikurikira gifite akamaro?',
    choices: [
      { id: 'clinic', en: 'A clinic test for malaria, the same day', rw: 'Ikizamini cya malariya ku kigo nderabuzima, uwo munsi' },
      { id: 'wait', en: 'Wait a week to see if it passes', rw: 'Tegereza icyumweru urebe niba bigenda' },
      { id: 'net-only', en: 'Only put up a bed net and give no other care', rw: 'Shyira agakingirizo gusa, ntundi bufasha' },
    ],
    answer: 'clinic',
    why: 'Fever can be malaria, and malaria needs a test and the medicine the clinic prescribes. A bed net prevents bites. It does not treat a fever that has already started.',
    whyRw: 'Umuriro ushobora kuba malariya, kandi malariya ikeneye ikizamini n’umuti ikigo nderabuzima gitanze. Agakingirizo kirinda uburyo. Ntigivura umuriro watangiye.',
  },
  {
    id: 'vaccine',
    prompt: 'What does a vaccine do?',
    promptRw: 'Urukingo rukora iki?',
    choices: [
      { id: 'teach', en: 'It trains the immune system to recognise one germ', rw: 'Rwigisha ubudahangarwa kumenya mikorobi imwe' },
      { id: 'all', en: 'It protects against every disease at once', rw: 'Rurinda indwara zose icyarimwe' },
      { id: 'sick', en: 'It gives you the full disease on purpose', rw: 'Raguha indwara yose ku buryo bwihariye' },
    ],
    answer: 'teach',
    why: 'A vaccine shows the immune system a safe piece or a weakened form of one germ. Later, the body can answer faster if the real germ arrives. Each vaccine is for particular diseases, not for all of them.',
    whyRw: 'Urukingo rwerekana ubudahangarwa igice gitekanye cyangwa ishusho yoroshye ya mikorobi imwe. Hanyuma umubiri ushobora kwitabira vuba iyo mikorobi nyayo ibonetse. Buri rukingo ni urw’indwara zihariye, si urw’izose.',
  },
  {
    id: 'water',
    prompt: 'Water from a river looks clear. Is it safe to drink as it is?',
    promptRw: 'Amazi y’uruzi asa asukuye. Ni meza kunyobwa uko ari?',
    choices: [
      { id: 'treat', en: 'No. Clear water can still hold germs. Boil it or treat it.', rw: 'Oya. Amazi asukuye ashobora kugira mikorobi. Ayatite cyangwa uyavure.' },
      { id: 'yes', en: 'Yes, if you cannot see anything in it', rw: 'Yego, niba ntacyo ubona muri yo' },
      { id: 'sugar', en: 'Yes, after adding sugar', rw: 'Yego, nyuma yo kongeramo isukari' },
    ],
    answer: 'treat',
    why: 'Germs that cause diarrhoea are too small to see. Boiling, a proper filter, or a treatment chemical is what makes that water safer.',
    whyRw: 'Mikorobi itera impiswi ni nto cyane kugira ngo ubone. Guteka, akayunguruzo keza, cyangwa umuti w’amazi ni byo bituma amazi aba meza kurushaho.',
  },
]

export function healthQuestion(id: string): HealthQuestion {
  const found = HEALTH_QUESTIONS.find((question) => question.id === id)
  if (!found) throw new Error(`Unknown health question ${id}`)
  return found
}

export function healthCorrect(question: HealthQuestion, choiceId: string): boolean {
  return question.answer === choiceId
}

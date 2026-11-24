import type { Passage } from '../passages'
import { note } from './note'

/** Tutor notes for the physics labs. */
export const physicsLabNotes: Passage[] = [
  note(
    'physics',
    'Gravity on three worlds',
    'Gravite ku mibumbe itatu',
    'Weight is mass times g. A 1 kg mass weighs about 9.8 N on Earth, 1.6 N on the Moon and 3.7 N on Mars. The mass does not change. With no air resistance, the time to fall a height h is the square root of 2h/g, so the same drop takes longest on the Moon.',
    'Ibiro ni masa igwije g. Masa ya 1 kg ifite hafi 9.8 N ku Isi, 1.6 N ku Kwezi na 3.7 N kuri Mars. Masa ntigahinduka. Nta muyaga uhagarika, igihe cyo kugwa uburebure h ni umuzi wa 2h/g, bityo kugwa kumwe gufata igihe kinini ku Kwezi.',
    'Why does the same bag weigh less on the Moon when its mass is unchanged?',
    'Kuki umufuka umwe ufite ibiro bike ku Kwezi mu gihe masa itahindutse?',
    ['gravity', 'moon', 'mars', 'weight', 'gravite', 'ukwezi'],
  ),
  note(
    'physics',
    'Ideal simple machines',
    'Imashini zoroshye',
    'An ideal machine does not reduce the work. A lever multiplies force when the effort arm is longer than the load arm: effort = load × load arm / effort arm. A ramp’s advantage is its length divided by its height. A pulley’s advantage is the number of ropes holding the load. Friction is left out of these sketches.',
    'Imashini idafite kwihuta ntigabanya akazi. Umuhini wongera ingufu iyo ukuboko kw’ingufu kuruta ukw’umufuka: ingufu = umufuka × ukuboko kw’umufuka / ukuboko kw’ingufu. Inyungu y’uruzitiro ni uburebure bwayo bugabanyijemo uburebure. Inyungu ya pule ni umubare w’imigozi ifashe umufuka. Kwihuta ntabwo kubarwa muri ibi bishushanyo.',
    'What does a machine trade if it does not save work?',
    'Imashini ihanura iki niba itagabanya akazi?',
    ['lever', 'pulley', 'ramp', 'machine', 'umuhini', 'pule'],
  ),
  note(
    'physics',
    'A household electricity bill',
    'Inyemezabuguzi y’amashanyarazi y’urugo',
    'Energy in kWh is watts × hours / 1000. From 1 October 2025 the RURA residential price, before VAT, is 89 Frw for each of the first 20 kWh, 310 Frw for each of the next 30 kWh, and 369 Frw for each kWh above 50. A 1500 W kettle uses 1.5 kWh in one hour. Rwanda’s national grid was about 406 MW in the year ending June 2024; a household bill is not the grid.',
    'Ingufu muri kWh ni watts × amasaha / 1000. Kuva ku ya 1 Ukwakira 2025, igiciro cy’ingo cya RURA, utarimo TVA, ni 89 Frw kuri buri kWh mu 20 za mbere, 310 Frw kuri buri kWh mu 30 zikurikira, na 369 Frw kuri buri kWh irenze 50. Iketili ya 1500 W ikoresha kWh 1.5 mu isaha imwe. Umuyoboro w’igihugu wari hafi 406 MW mu mwaka warangiye muri Kamena 2024; inyemezabuguzi y’urugo si umuyoboro.',
    'Why is the 21st kWh more expensive than the 1st?',
    'Kuki kWh ya 21 ikabije kurusha iya mbere?',
    ['kwh', 'tariff', 'rura', 'bill', 'frw', 'inyemezabuguzi'],
  ),
  note(
    'physics',
    'Sound and electromagnets',
    'Ijwi n’elektromagineti',
    'Sound in air at about 20 °C travels at 343 m/s, so a 3 second gap between lightning and thunder is about a kilometre. Speed = frequency × wavelength. Sound cannot travel in a vacuum. An electromagnet’s field in this sketch grows with the number of turns and the current. Reversing the current swaps the poles. An iron core is drawn as 20 times stronger. That number is relative, not a field in tesla.',
    'Ijwi mu mwuka wa hafi 20 °C rigenda muri 343 m/s, bityo amasegonda 3 hagati y’umurabyo n’inkuba ari hafi kilometa. Umuvuduko = frekansi × uburebure bw’umuraba. Ijwi ntirigenda mu busa. Umuyagankuba w’elektromagineti muri iki gishushanyo ukura n’umubare w’ibipfuko n’amashanyarazi. Guhindura amashanyarazi bihindura ijanisha. Umugogo w’icyuma weretse nk’incuro 20. Uwo mubare ni uwogereranya, si tesila.',
    'Why does thunder arrive after the flash?',
    'Kuki inkuba igera nyuma y’umurabyo?',
    ['sound', 'wavelength', 'thunder', 'vacuum', 'electromagnet', 'ijwi', 'inkuba'],
  ),
]

/** Lower-case words that mark a question as physics, added to the tutor's subject check. */
export const physicsAnchors: string[] = [
  'gravity',
  'gravite',
  'moon',
  'mars',
  'lever',
  'pulley',
  'electromagnet',
  'wavelength',
  'thunder',
  'tariff',
  'kwh',
  'kettle',
]

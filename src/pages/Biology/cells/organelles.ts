import { bi, type Bi } from '../shared/text'

export type CellKind = 'animal' | 'plant' | 'bacterium'

export type PartId =
  | 'membrane'
  | 'cytoplasm'
  | 'nucleus'
  | 'nucleolus'
  | 'nuclearMembrane'
  | 'mitochondria'
  | 'ribosomes'
  | 'roughER'
  | 'smoothER'
  | 'golgi'
  | 'lysosomes'
  | 'centrioles'
  | 'vacuole'
  | 'cellWall'
  | 'chloroplasts'
  | 'circularDNA'
  | 'plasmids'
  | 'flagellum'

export interface Part {
  id: PartId
  name: Bi
  job: Bi
  analogy: Bi
  /** Swatch used in the list and the key. */
  color: string
}

export const CELL_KINDS: CellKind[] = ['animal', 'plant', 'bacterium']

export const CELL_PARTS: Record<CellKind, PartId[]> = {
  animal: [
    'membrane',
    'cytoplasm',
    'nucleus',
    'nucleolus',
    'nuclearMembrane',
    'mitochondria',
    'ribosomes',
    'roughER',
    'smoothER',
    'golgi',
    'lysosomes',
    'centrioles',
  ],
  plant: [
    'cellWall',
    'membrane',
    'cytoplasm',
    'vacuole',
    'chloroplasts',
    'nucleus',
    'nucleolus',
    'nuclearMembrane',
    'mitochondria',
    'ribosomes',
    'roughER',
    'smoothER',
    'golgi',
  ],
  bacterium: ['cellWall', 'membrane', 'cytoplasm', 'ribosomes', 'circularDNA', 'plasmids', 'flagellum'],
}

export const CELL_NAME: Record<CellKind, Bi> = {
  animal: bi('Animal cell', 'Selile y’inyamaswa'),
  plant: bi('Plant cell', 'Selile y’ikimera'),
  bacterium: bi('Bacterium', 'Bagiteri'),
}

/** Typical size range in micrometres. Real cells vary, so the lab always says "about". */
export const CELL_SIZE_UM: Record<CellKind, [number, number]> = {
  animal: [10, 30],
  plant: [10, 100],
  bacterium: [1, 5],
}

export const PARTS: Record<PartId, Part> = {
  membrane: {
    id: 'membrane',
    color: '#f472b6',
    name: bi('Cell membrane', 'Uruhu rwa selile (membrane)'),
    job: bi(
      'A thin, flexible layer around the cell. It controls what enters and leaves, such as water, oxygen and food.',
      'Agahu koroshye kazengurutse selile. Kagenzura ibyinjira n’ibisohoka, nk’amazi, oksijeni n’ibiryo.',
    ),
    analogy: bi(
      'Like the school gate guard, who decides who comes in and who goes out.',
      'Ni nk’umuzamu w’irembo ry’ishuri: ni we uhitamo uwinjira n’usohoka.',
    ),
  },
  cytoplasm: {
    id: 'cytoplasm',
    color: '#fcd9c4',
    name: bi('Cytoplasm', 'Cytoplasm (amazi ya selile)'),
    job: bi(
      'A jelly-like liquid that fills the cell. The organelles sit in it, and many of the cell’s chemical reactions happen here.',
      'Ni amazi asa n’igikoma yuzuye muri selile. Ibice bito bya selile biba muri yo, kandi ibikorwa byinshi bya shimi bya selile bibera aha.',
    ),
    analogy: bi(
      'Like the school compound, where all the daily activities take place.',
      'Ni nk’ikigo cy’ishuri, aho ibikorwa byose bya buri munsi bibera.',
    ),
  },
  nucleus: {
    id: 'nucleus',
    color: '#a78bfa',
    name: bi('Nucleus', 'Nucleus (igicumbi cya selile)'),
    job: bi(
      'Holds the DNA: the instructions for building and running the cell. It controls the cell’s activities.',
      'Ibika ADN: amabwiriza yo kubaka no kuyobora selile. Igenzura ibikorwa byose bya selile.',
    ),
    analogy: bi(
      'Like the head teacher’s office, where the school rules are kept and decisions are made.',
      'Ni nk’ibiro by’umuyobozi w’ishuri, aho amategeko y’ishuri abikwa kandi ibyemezo bigafatirwa.',
    ),
  },
  nucleolus: {
    id: 'nucleolus',
    color: '#6d28d9',
    name: bi('Nucleolus', 'Nucleolus (akadomo ka nucleus)'),
    job: bi('A dense, dark area inside the nucleus. It makes ribosomes.', 'Ni agace kijimye kandi gafatanye kari muri nucleus. Gakora ribosome.'),
    analogy: bi(
      'Like a small room inside the head teacher’s office where the school’s machines are built.',
      'Ni nk’icyumba gito kiri mu biro by’umuyobozi, aho imashini z’ishuri zikorerwa.',
    ),
  },
  nuclearMembrane: {
    id: 'nuclearMembrane',
    color: '#7c3aed',
    name: bi('Nuclear membrane', 'Uruhu rwa nucleus'),
    job: bi(
      'A double membrane around the nucleus. Its tiny pores let messages (mRNA) out to the ribosomes but keep the DNA safely inside.',
      'Ni uruhu rubiri ruzengurutse nucleus. Utwobo twarwo duto tureka ubutumwa (ARNm) bugasohoka bujya kuri ribosome, ariko ADN ikaguma imbere.',
    ),
    analogy: bi(
      'Like the walls and door of the office: important papers stay inside, while messages go out through the door.',
      'Ni nk’inkuta n’urugi by’ibiro: impapuro z’ingenzi ziguma imbere, ubutumwa bugasohoka bunyuze mu rugi.',
    ),
  },
  mitochondria: {
    id: 'mitochondria',
    color: '#fb923c',
    name: bi('Mitochondria', 'Mitochondria (aho ingufu ziva)'),
    job: bi(
      'Aerobic respiration happens here: glucose from food reacts with oxygen to release energy the cell can use. Busy cells, such as muscle cells, have many.',
      'Aha ni ho guhumeka kwa selile kubera: isukari (glucose) iva mu biryo ihura na oksijeni, maze hakavamo ingufu selile ikoresha. Selile zikora cyane, nk’iz’imikaya, zigira mitochondria nyinshi.',
    ),
    analogy: bi(
      'Like a cooking stove (imbabura): it releases the energy stored in fuel, as mitochondria release energy from food.',
      'Ni nk’imbabura: irekura ingufu ziri mu makara, nk’uko mitochondria zirekura ingufu ziri mu biryo.',
    ),
  },
  ribosomes: {
    id: 'ribosomes',
    color: '#1d4ed8',
    name: bi('Ribosomes', 'Ribosome (inganda za poroteyine)'),
    job: bi(
      'Tiny grains that make proteins by joining amino acids in the order the DNA message gives. Some float freely, others sit on the rough ER.',
      'Ni utuntu duto cyane dukora poroteyine, duhuza aside amine dukurikije ubutumwa buva kuri ADN. Zimwe zireremba, izindi ziri kuri rough ER.',
    ),
    analogy: bi(
      'Like tailors in the market, who sew cloth into clothes by following a pattern.',
      'Ni nk’abadozi bo mu isoko, badoda imyenda bakurikije icyitegererezo.',
    ),
  },
  roughER: {
    id: 'roughER',
    color: '#60a5fa',
    name: bi('Rough endoplasmic reticulum', 'Rough ER (inzira zifite ribosome)'),
    job: bi(
      'Folded membranes covered with ribosomes. Proteins made there are folded and carried through the cell, often to the Golgi.',
      'Ni impapuro z’uruhu zizinze zuzuyeho ribosome. Poroteyine zihakorerwa zirazingwa zikajyanwa ahandi muri selile, akenshi kuri Golgi.',
    ),
    analogy: bi(
      'Like a road lined with tailors’ workshops, where new goods are made and carried along.',
      'Ni nk’umuhanda uriho amaduka y’abadozi: ibintu bishya bihakorerwa bikajyanwa ahandi.',
    ),
  },
  smoothER: {
    id: 'smoothER',
    color: '#2dd4bf',
    name: bi('Smooth endoplasmic reticulum', 'Smooth ER (inzira zitagira ribosome)'),
    job: bi(
      'Tubes of membrane with no ribosomes. It makes lipids (fats and oils) and helps break down some poisons.',
      'Ni imiyoboro y’uruhu itagira ribosome. Ikora ibinure (lipids) kandi ifasha gusenya uburozi bumwe na bumwe.',
    ),
    analogy: bi(
      'Like a small workshop that presses cooking oil and also cleans away harmful waste.',
      'Ni nk’uruganda ruto rukamura amavuta yo guteka kandi rugasukura imyanda yangiza.',
    ),
  },
  golgi: {
    id: 'golgi',
    color: '#facc15',
    name: bi('Golgi apparatus', 'Golgi (aho bapfunyika bakohereza)'),
    job: bi(
      'A stack of flat sacs. It changes, sorts and packs proteins into small bubbles (vesicles) and sends them where they are needed, even out of the cell.',
      'Ni udufuka tubaje dutondetse. Ihindura, itondeka kandi ipfunyika poroteyine mu dufuka duto (vesicles), ikazohereza aho zikenewe, ndetse no hanze ya selile.',
    ),
    analogy: bi(
      'Like the packing shed of a coffee cooperative, where beans are sorted, packed and labelled before they are sent away.',
      'Ni nk’ububiko bwa koperative y’ikawa, aho ikawa itoranywa, igapakirwa kandi ikandikwaho mbere yo koherezwa.',
    ),
  },
  lysosomes: {
    id: 'lysosomes',
    color: '#4ade80',
    name: bi('Lysosomes', 'Lysosome (udufuka tw’isuku)'),
    job: bi(
      'Small sacs full of digestive enzymes. They break down worn-out parts of the cell, food particles and bacteria the cell has taken in.',
      'Ni udufuka duto twuzuye enzyme zisya. Dusenya ibice bya selile byashaje, uduce tw’ibiryo na bagiteri selile yamize.',
    ),
    analogy: bi(
      'Like neighbours cleaning on Umuganda day: they clear away rubbish so the useful parts can be used again.',
      'Ni nk’abaturanyi basukura ku munsi w’Umuganda: bakuraho imyanda kugira ngo ibikiri ingirakamaro byongere gukoreshwa.',
    ),
  },
  centrioles: {
    id: 'centrioles',
    color: '#d97706',
    name: bi('Centrioles', 'Centriole (abafasha mu kwigabanya)'),
    job: bi(
      'A pair of short tubes near the nucleus. When an animal cell divides, they help build the spindle that pulls the chromosomes apart.',
      'Ni udutubo tubiri tugufi turi hafi ya nucleus. Iyo selile y’inyamaswa yigabanya, bifasha kubaka spindle ikurura chromosome zigatandukana.',
    ),
    analogy: bi(
      'Like a teacher who lines pupils up and splits them into two equal groups.',
      'Ni nk’umwarimu utonda abanyeshuri ku murongo akabagabanyamo amatsinda abiri angana.',
    ),
  },
  vacuole: {
    id: 'vacuole',
    color: '#7dd3fc',
    name: bi('Large central vacuole', 'Vacuole nini (ikigega cy’amazi)'),
    job: bi(
      'A big sac of cell sap: water with sugars and salts. When it is full it presses the cytoplasm against the wall and keeps the cell firm, so the plant stands up.',
      'Ni umufuka munini urimo amazi avanze n’isukari n’imyunyu. Iyo wuzuye, usunika cytoplasm ku rukuta, selile igakomera, maze ikimera kigahagarara neza.',
    ),
    analogy: bi(
      'Like a full water tank: it stores water, and when it runs low the plant wilts.',
      'Ni nk’ikigega cy’amazi cyuzuye: kibika amazi, kandi iyo amazi abaye make ikimera kiraraba.',
    ),
  },
  cellWall: {
    id: 'cellWall',
    color: '#84cc16',
    name: bi('Cell wall', 'Urukuta rwa selile'),
    job: bi(
      'A strong layer of cellulose outside the membrane. It supports and protects the cell and gives it a fixed shape. Water passes through it freely.',
      'Ni urwego rukomeye rwa selulose ruri inyuma y’uruhu rwa selile. Rushyigikira kandi rukarinda selile, rukayiha imiterere idahinduka. Amazi arunyuramo nta nkomyi.',
    ),
    analogy: bi(
      'Like the strong fence around a home (urugo): it gives shape and protection, but the gate guard (the membrane) still decides what comes in.',
      'Ni nk’uruzitiro rukomeye ruzengurutse urugo: rutanga imiterere n’uburinzi, ariko umuzamu (membrane) ni we uhitamo icyinjira.',
    ),
  },
  chloroplasts: {
    id: 'chloroplasts',
    color: '#22c55e',
    name: bi('Chloroplasts', 'Chloroplaste (aho ikimera gikorera ibiryo)'),
    job: bi(
      'Contain green chlorophyll, which absorbs light. Photosynthesis happens here: carbon dioxide and water are made into glucose, and oxygen is given off.',
      'Zirimo chlorophylle y’icyatsi ifata urumuri. Aha ni ho fotosinteze ibera: CO₂ n’amazi bihindurwamo isukari (glucose), maze oksijeni igasohoka.',
    ),
    analogy: bi(
      'Like a kitchen that runs on sunlight: it uses light energy to make food (sugar) from simple ingredients.',
      'Ni nk’igikoni gikoresha izuba: gikoresha ingufu z’urumuri mu gukora ibiryo (isukari) mu bintu byoroheje.',
    ),
  },
  circularDNA: {
    id: 'circularDNA',
    color: '#c084fc',
    name: bi('Circular DNA', 'ADN y’uruziga'),
    job: bi(
      'One long loop of DNA lying free in the cytoplasm. It carries the bacterium’s genes. There is no nucleus around it.',
      'Ni uruziga rumwe rurerure rwa ADN ruri mu cytoplasm. Rutwara gene za bagiteri. Nta nucleus iruzengurutse.',
    ),
    analogy: bi(
      'Like the instruction book lying open on the table of a one-room house, not locked away in an office.',
      'Ni nk’igitabo cy’amabwiriza kiri ku meza mu nzu y’icyumba kimwe, kidafungiranye mu biro.',
    ),
  },
  plasmids: {
    id: 'plasmids',
    color: '#e879f9',
    name: bi('Plasmids', 'Plasmide (uduziga duto twa ADN)'),
    job: bi(
      'Small extra rings of DNA. They can carry useful genes, such as resistance to an antibiotic, and can pass from one bacterium to another.',
      'Ni uduziga duto twa ADN y’inyongera. Dushobora gutwara gene z’ingirakamaro, nk’izituma antibiyotike itayica, kandi dushobora kwimuka tuva kuri bagiteri tujya ku yindi.',
    ),
    analogy: bi(
      'Like a small notebook of extra tips that friends can copy and share.',
      'Ni nk’agakayi gato k’inama z’inyongera inshuti zishobora kwandukura no gusangira.',
    ),
  },
  flagellum: {
    id: 'flagellum',
    color: '#fbbf24',
    name: bi('Flagellum', 'Flagelle (umurizo wo koga)'),
    job: bi(
      'A long, thin tail that spins like a propeller to push the bacterium through liquid.',
      'Ni umurizo muremure kandi muto uzunguruka nk’amababa ya moteri, ugasunika bagiteri mu mazi.',
    ),
    analogy: bi(
      'Like the propeller of a motor boat on Lake Kivu.',
      'Ni nk’amababa azunguruka ya moteri y’ubwato ku Kiyaga cya Kivu.',
    ),
  },
}

/** Where a bacterium's part works differently from the same part in plant and animal cells. */
const BACTERIUM_JOB: Partial<Record<PartId, Bi>> = {
  cellWall: bi(
    'A strong outer layer, not made of cellulose. It keeps the bacterium’s shape and stops it bursting when water enters.',
    'Ni urwego rukomeye rw’inyuma, rutakozwe muri selulose. Rurinda imiterere ya bagiteri kandi rukayibuza guturika iyo amazi yinjiye.',
  ),
  cytoplasm: bi(
    'Fills the cell. All the bacterium’s reactions happen here, because it has no nucleus and no organelles wrapped in membranes.',
    'Yuzura selile. Ibikorwa byose bya bagiteri bibera aha, kuko nta nucleus ndetse nta bice bipfutse uruhu igira.',
  ),
  ribosomes: bi(
    'Smaller ribosomes than in plant and animal cells, but with the same job: making proteins.',
    'Ni ribosome nto kurusha iz’ibimera n’inyamaswa, ariko zikora akazi kamwe: gukora poroteyine.',
  ),
}

const BACTERIUM_ANALOGY: Partial<Record<PartId, Bi>> = {
  cytoplasm: bi(
    'Like a one-room house: cooking, sleeping and storing all happen in the same room.',
    'Ni nk’inzu y’icyumba kimwe: guteka, kuryama no kubika byose bibera mu cyumba kimwe.',
  ),
}

export function partJob(id: PartId, kind: CellKind): Bi {
  return (kind === 'bacterium' ? BACTERIUM_JOB[id] : undefined) ?? PARTS[id].job
}

export function partAnalogy(id: PartId, kind: CellKind): Bi {
  return (kind === 'bacterium' ? BACTERIUM_ANALOGY[id] : undefined) ?? PARTS[id].analogy
}

export function hasPart(kind: CellKind, id: PartId): boolean {
  return CELL_PARTS[kind].includes(id)
}

// ---------- "Find it" quiz ----------

export interface Question {
  id: string
  kind: CellKind
  prompt: Bi
  answer: PartId
  /** Also counted as right, e.g. the rough ER for "where proteins are made", because it is covered in ribosomes. */
  alsoRight?: PartId[]
}

export const QUESTIONS: Question[] = [
  { id: 'a-energy', kind: 'animal', answer: 'mitochondria', prompt: bi('Tap where energy is released from food (aerobic respiration).', 'Kanda aho ingufu zivanwa mu biryo (guhumeka kwa selile).') },
  { id: 'a-dna', kind: 'animal', answer: 'nucleus', prompt: bi('Tap the part that holds the DNA and controls the cell.', 'Kanda igice kibika ADN kandi kiyobora selile.') },
  { id: 'a-protein', kind: 'animal', answer: 'ribosomes', alsoRight: ['roughER'], prompt: bi('Tap the tiny grains where proteins are made.', 'Kanda utuntu duto aho poroteyine zikorerwa.') },
  { id: 'a-gate', kind: 'animal', answer: 'membrane', prompt: bi('Tap the part that controls what enters and leaves the cell.', 'Kanda igice kigenzura ibyinjira n’ibisohoka muri selile.') },
  { id: 'a-pack', kind: 'animal', answer: 'golgi', prompt: bi('Tap the part that packs proteins and sends them out.', 'Kanda igice gipfunyika poroteyine kikazohereza.') },
  { id: 'a-clean', kind: 'animal', answer: 'lysosomes', prompt: bi('Tap the small bags of enzymes that break down worn-out parts.', 'Kanda udufuka duto twa enzyme dusenya ibice byashaje.') },
  { id: 'a-divide', kind: 'animal', answer: 'centrioles', prompt: bi('Tap the pair of tubes that help an animal cell divide.', 'Kanda udutubo tubiri dufasha selile y’inyamaswa kwigabanya.') },
  { id: 'p-photo', kind: 'plant', answer: 'chloroplasts', prompt: bi('Tap where photosynthesis happens.', 'Kanda aho fotosinteze ibera.') },
  { id: 'p-firm', kind: 'plant', answer: 'vacuole', prompt: bi('Tap the store of cell sap that keeps the cell firm.', 'Kanda ikigega cy’amazi gituma selile ikomera.') },
  { id: 'p-shape', kind: 'plant', answer: 'cellWall', prompt: bi('Tap the strong layer that gives a plant cell its fixed shape.', 'Kanda urwego rukomeye ruha selile y’ikimera imiterere idahinduka.') },
  { id: 'p-energy', kind: 'plant', answer: 'mitochondria', prompt: bi('Plants respire too! Tap where energy is released from glucose.', 'Ibimera na byo birahumeka! Kanda aho ingufu zivanwa mu isukari.') },
  { id: 'p-gate', kind: 'plant', answer: 'membrane', prompt: bi('Tap the part that controls what enters the cell. (Careful: not the wall!)', 'Kanda igice kigenzura ibyinjira muri selile. (Witonde: si urukuta!)') },
  { id: 'p-ribo', kind: 'plant', answer: 'nucleolus', prompt: bi('Tap the place where ribosomes are made.', 'Kanda aho ribosome zikorerwa.') },
  { id: 'b-swim', kind: 'bacterium', answer: 'flagellum', prompt: bi('Tap the part that helps the bacterium swim.', 'Kanda igice gifasha bagiteri koga.') },
  { id: 'b-dna', kind: 'bacterium', answer: 'circularDNA', prompt: bi('There is no nucleus. Tap the bacterium’s main DNA.', 'Nta nucleus ihari. Kanda ADN nyamukuru ya bagiteri.') },
  { id: 'b-rings', kind: 'bacterium', answer: 'plasmids', prompt: bi('Tap the small extra rings of DNA.', 'Kanda uduziga duto twa ADN y’inyongera.') },
  { id: 'b-protein', kind: 'bacterium', answer: 'ribosomes', prompt: bi('Tap where proteins are made.', 'Kanda aho poroteyine zikorerwa.') },
  { id: 'b-wall', kind: 'bacterium', answer: 'cellWall', prompt: bi('Tap the strong outer layer that stops the bacterium bursting.', 'Kanda urwego rukomeye rw’inyuma rubuza bagiteri guturika.') },
]

export function questionsFor(kind: CellKind): Question[] {
  return QUESTIONS.filter((question) => question.kind === kind)
}

export function isRight(question: Question, picked: PartId): boolean {
  return picked === question.answer || (question.alsoRight ?? []).includes(picked)
}

export interface QuizState {
  index: number
  score: number
  /** Wrong taps on the current question. Only a first-try answer scores. */
  misses: number
  solved: boolean
}

export const NEW_QUIZ: QuizState = { index: 0, score: 0, misses: 0, solved: false }

export function answerQuiz(state: QuizState, question: Question, picked: PartId): QuizState {
  if (state.solved) return state
  if (isRight(question, picked)) {
    return { ...state, solved: true, score: state.score + (state.misses === 0 ? 1 : 0) }
  }
  return { ...state, misses: state.misses + 1 }
}

export function nextQuestion(state: QuizState): QuizState {
  return { ...state, index: state.index + 1, misses: 0, solved: false }
}

// ---------- Comparison table ----------

export type Mark = 'yes' | 'no' | 'some'

export interface CompareRow {
  label: Bi
  /** The part this row is about, so tests can check it matches the drawings. */
  part?: PartId
  cells: Record<CellKind, { mark?: Mark; note?: Bi }>
}

export const COMPARE: CompareRow[] = [
  {
    label: bi('Kind of cell', 'Ubwoko bwa selile'),
    cells: {
      animal: { note: bi('Eukaryote', 'Eukaryote') },
      plant: { note: bi('Eukaryote', 'Eukaryote') },
      bacterium: { note: bi('Prokaryote', 'Prokaryote') },
    },
  },
  {
    label: bi('Nucleus', 'Nucleus'),
    part: 'nucleus',
    cells: {
      animal: { mark: 'yes' },
      plant: { mark: 'yes' },
      bacterium: { mark: 'no', note: bi('DNA loose in a loop', 'ADN y’uruziga iri hanze') },
    },
  },
  { label: bi('Cell membrane', 'Uruhu rwa selile'), part: 'membrane', cells: { animal: { mark: 'yes' }, plant: { mark: 'yes' }, bacterium: { mark: 'yes' } } },
  {
    label: bi('Cell wall', 'Urukuta'),
    part: 'cellWall',
    cells: {
      animal: { mark: 'no' },
      plant: { mark: 'yes', note: bi('cellulose', 'selulose') },
      bacterium: { mark: 'yes', note: bi('not cellulose', 'si selulose') },
    },
  },
  { label: bi('Chloroplasts', 'Chloroplaste'), part: 'chloroplasts', cells: { animal: { mark: 'no' }, plant: { mark: 'yes' }, bacterium: { mark: 'no' } } },
  {
    label: bi('Large central vacuole', 'Vacuole nini'),
    part: 'vacuole',
    cells: { animal: { mark: 'no', note: bi('only small ones', 'nto gusa') }, plant: { mark: 'yes' }, bacterium: { mark: 'no' } },
  },
  { label: bi('Mitochondria', 'Mitochondria'), part: 'mitochondria', cells: { animal: { mark: 'yes' }, plant: { mark: 'yes' }, bacterium: { mark: 'no' } } },
  {
    label: bi('Ribosomes', 'Ribosome'),
    part: 'ribosomes',
    cells: { animal: { mark: 'yes' }, plant: { mark: 'yes' }, bacterium: { mark: 'yes', note: bi('smaller', 'nto') } },
  },
  { label: bi('Golgi and ER', 'Golgi na ER'), part: 'golgi', cells: { animal: { mark: 'yes' }, plant: { mark: 'yes' }, bacterium: { mark: 'no' } } },
  {
    label: bi('Lysosomes', 'Lysosome'),
    part: 'lysosomes',
    cells: { animal: { mark: 'yes' }, plant: { mark: 'some', note: bi('rare', 'ni gake') }, bacterium: { mark: 'no' } },
  },
  { label: bi('Centrioles', 'Centriole'), part: 'centrioles', cells: { animal: { mark: 'yes' }, plant: { mark: 'no' }, bacterium: { mark: 'no' } } },
  {
    label: bi('Plasmids', 'Plasmide'),
    part: 'plasmids',
    cells: { animal: { mark: 'no' }, plant: { mark: 'no' }, bacterium: { mark: 'some', note: bi('often', 'akenshi') } },
  },
  {
    label: bi('Shape', 'Imiterere'),
    cells: {
      animal: { note: bi('round or irregular', 'uruziga cyangwa idasanzwe') },
      plant: { note: bi('fixed, box-like', 'idahinduka, nk’agasanduku') },
      bacterium: { note: bi('rod, ball or spiral', 'inkoni, umupira cyangwa umuzenguruko') },
    },
  },
  {
    label: bi('Typical size', 'Ingano isanzwe'),
    cells: {
      animal: { note: bi('about 10–30 µm', 'hafi 10–30 µm') },
      plant: { note: bi('about 10–100 µm', 'hafi 10–100 µm') },
      bacterium: { note: bi('about 1–5 µm', 'hafi 1–5 µm') },
    },
  },
]

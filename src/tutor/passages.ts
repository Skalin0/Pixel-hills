import { BIOLOGY_RW } from '../data/biologyRw'
import { CATEGORY_LABELS, elements } from '../data/elements'
import { ELEMENT_SUMMARY_RW } from '../data/elementSummaryRw'
import { compoundReactions, compounds } from '../data/compounds'
import { labTools } from '../data/labTools'
import { reactionList } from '../data/reactions'
import { lessons, provinces } from '../data/rwanda'
import { SYSTEMS, type SystemKey } from '../data/bodySystems'
import { terrainEras } from '../data/terrainEras'
import { biologyLabNotes } from './notes/biology'
import { chemistryLabNotes } from './notes/chemistry'
import { geographyLabNotes } from './notes/geography'
import { physicsLabNotes } from './notes/physics'
import { askSentence, plain } from './text'

export type Subject = 'chemistry' | 'biology' | 'physics' | 'geography'

export interface Passage {
  subject: Subject
  title: string
  titleRw: string
  body: string
  bodyRw: string
  ask: string
  askRw: string
  aliases: string[]
}

const ELEMENT_RW: Record<string, string> = {
  H: 'Hidrojeni',
  He: 'Heliyumu',
  Li: 'Litiyumu',
  C: 'Karubone',
  N: 'Nitrojeni',
  O: 'Oksijeni',
  Na: 'Sodiyumu',
  Mg: 'Magineziyumu',
  Al: 'Aluminiyumu',
  Si: 'Silisiyumu',
  S: 'Sulfure',
  Cl: 'Kilorine',
  K: 'Potasiyumu',
  Ca: 'Kalisimu',
  Fe: 'Fer',
  Cu: 'Koperi',
  Zn: 'Zenge',
  Ag: 'Ifeza',
  Au: 'Zahabu',
  Hg: 'Merekiro',
  U: 'Uraniyumu',
}

const ORGAN_ALIAS: Record<string, string[]> = {
  heart: ['umutima', 'cardiac', 'cardio'],
  aorta: ['artery', 'arteries', 'umuyoboro'],
  venaCava: ['vein', 'veins', 'amaraso'],
  trachea: ['windpipe', 'umuhogo'],
  lungLeft: ['lung', 'lungs', 'igihaha', 'ibihaha', 'breath', 'oxygen'],
  lungRight: ['lung', 'lungs', 'igihaha', 'ibihaha', 'breath', 'oxygen'],
  esophagus: ['gullet', 'umuhogo'],
  stomach: ['inda', 'digest', 'digestion'],
  intestines: ['intestine', 'gut', 'amara'],
  brain: ['ubwonko', 'ubwongo', 'nerve'],
  spinalCord: ['spine', 'umugongo', 'urutirigongo'],
  peripheralNerves: ['nerve', 'nerves', 'imitsi'],
  skull: ['agahanga', 'cranium'],
  ribcage: ['ribs', 'urubavu'],
  spine: ['backbone', 'umugongo'],
  pelvis: ['ikibuno', 'hip'],
  longBones: ['bone', 'bones', 'amagufwa', 'femur'],
  ovaries: ['ovary', 'egg', 'itagi'],
  fallopianTubes: ['tube', 'fertilisation', 'fertilization'],
  uterus: ['womb', 'nyababyeyi'],
  vagina: [],
  testes: ['testis', 'testicle', 'sperm', 'amagosi', 'intangangabo'],
  vasDeferens: ['sperm'],
  prostate: [],
  penis: ['imboro'],
}

function note(
  subject: Subject,
  title: string,
  titleRw: string,
  body: string,
  bodyRw: string,
  ask: string,
  askRw: string,
  aliases: string[] = [],
): Passage {
  return { subject, title, titleRw, body, bodyRw, ask, askRw, aliases }
}

function biologyPassages(): Passage[] {
  const notes: Passage[] = []
  for (const key of Object.keys(SYSTEMS) as SystemKey[]) {
    const system = SYSTEMS[key]
    const rw = BIOLOGY_RW[key]
    notes.push(
      note(
        'biology',
        `${system.label} system`,
        rw.name,
        `${plain(system.purpose)} ${system.cycle.join(' ')}`,
        `${plain(rw.purpose)} ${rw.cycle.join(' ')}`,
        'How does this system depend on another one?',
        'Uyu murongo ukenera undi mute?',
        [key, system.label.toLowerCase()],
      ),
    )
    for (const [organId, organ] of Object.entries(system.organs)) {
      const rwOrgan = rw.organs[organId]
      let body = `${organ.purpose} ${organ.cycle.join(' ')}`
      let bodyRw = rwOrgan ? `${rwOrgan.purpose} ${rwOrgan.cycle.join(' ')}` : body
      if (organId === 'heart') {
        body = `It sits in the middle of the chest, and its pointed end aims toward the person’s left, so more of it lies on the left side. ${body}`
        bodyRw = `Umutima uri hagati y’igikiriza, umusozi wawo ukerekeza ibumoso bw’umuntu, ni yo mpamvu ugaragara cyane ibumoso. ${bodyRw}`
      }
      if (organId === 'lungRight') {
        body = `This is the person’s right lung, on the viewer’s left. It is the larger lung and has three lobes. ${body}`
        bodyRw = `Iki ni igihaha cy’iburyo bw’umuntu. Ni cyo gihaha kinini, gifite utuhande dutatu. ${bodyRw}`
      }
      if (organId === 'lungLeft') {
        body = `This is the person’s left lung. It is smaller because it leaves room for the heart, and a notch shows that space. ${body}`
        bodyRw = `Iki ni igihaha cy’ibumoso bw’umuntu. Ni gito kuko gisiga umwanya w’umutima. ${bodyRw}`
      }
      if (organId === 'stomach') {
        body = `On the figure it is the J-shaped bag in the upper abdomen, on the person’s left, under the left lung. ${body}`
        bodyRw = `Ku ishusho ni umufuka w’imiterere ya J, hejuru mu nda, ibumoso bw’umuntu, munsi y’igihaha cy’ibumoso. ${bodyRw}`
      }
      notes.push(
        note(
          'biology',
          organ.name,
          rwOrgan?.name ?? organ.name,
          body,
          bodyRw,
          'What would stop this organ from doing that job?',
          'Ni iki cyatuma iki gice kidakora ako kazi?',
          ORGAN_ALIAS[organId] ?? [],
        ),
      )
    }
  }
  return notes
}

function chemistryPassages(): Passage[] {
  const compoundName = new Map(compounds.map((compound) => [compound.formula, compound]))
  const notes: Passage[] = elements.map((element) => {
    const outer = element.shells[element.shells.length - 1] ?? 0
    const shells = element.shells.join(', ')
    const summary = element.summary ? ` ${element.summary}` : ''
    const summaryRw = ELEMENT_SUMMARY_RW[element.symbol]
    const nameRw = ELEMENT_RW[element.symbol] ?? element.name
    return note(
      'chemistry',
      element.name,
      nameRw,
      `${element.name} (${element.symbol}) is element ${element.number}, in the ${CATEGORY_LABELS[element.category].toLowerCase()} group. Its electron shells, from the inside out, are ${shells}, so the outer shell has ${outer} electron${outer === 1 ? '' : 's'}.${summary}`,
      summaryRw
        ? `${nameRw} (${element.symbol}) ni ikinyabutabire cya ${element.number}. Inkingi z’elektroni, kuva imbere, ni ${shells}. Inkingi yo hanze ifite elektroni ${outer}. ${summaryRw}`
        : `${nameRw} (${element.symbol}) ni ikinyabutabire cya ${element.number}, mu cyiciro cya ${CATEGORY_LABELS[element.category]}. Inkingi z’elektroni, kuva imbere, ni ${shells}. Inkingi yo hanze ifite elektroni ${outer}.`,
      'What does that outer electron count tell you about how it reacts?',
      'Iyo ngano y’elektroni zo hanze ikubwira iki ku buryo ikinyabutabire kivugana?',
      [element.symbol.toLowerCase(), element.name.toLowerCase(), nameRw.toLowerCase()],
    )
  })

  for (const reaction of reactionList) {
    const symbols = reaction.reactants.join(' ')
    notes.push(
      note(
        'chemistry',
        reaction.productName,
        reaction.productName,
        `${reaction.equation}. ${reaction.description} This reaction is ${reaction.energy}: it ${reaction.energy === 'exothermic' ? 'gives off energy' : 'takes energy in'}.`,
        `${reaction.equation}. ${reaction.description}`,
        'Which element is giving away electrons, and which is taking them?',
        'Ni ikihe kinyabutabire gitanga elektroni, kandi ni ikihe kizihabwa?',
        [reaction.productFormula.toLowerCase(), symbols.toLowerCase(), 'reaction', 'imvange'],
      ),
    )
  }

  for (const reaction of compoundReactions) {
    const names = reaction.reactants.map((formula) => compoundName.get(formula)?.name ?? formula).join(' and ')
    notes.push(
      note(
        'chemistry',
        names,
        reaction.productNameRw,
        `${reaction.equation}. This is a ${reaction.kind.replace('-', ' ')} reaction. ${reaction.description}`,
        `${reaction.equation}. ${reaction.descriptionRw}`,
        'What are the products, and why is the acid added slowly?',
        'Ni ibiki bisohoka, kandi kuki aside yongerwaho buhoro?',
        reaction.reactants.map((formula) => formula.toLowerCase()),
      ),
    )
  }

  for (const tool of labTools) {
    notes.push(
      note(
        'chemistry',
        tool.name,
        tool.nameRw,
        tool.use,
        tool.useRw,
        'When would this be the wrong tool to pick up?',
        'Ni ryari iki gikoresho cyaba kitaricyo ukeneye?',
        [tool.id.toLowerCase()],
      ),
    )
  }
  return notes
}

function geographyPassages(): Passage[] {
  const notes: Passage[] = []
  for (const province of provinces) {
    notes.push(
      note(
        'geography',
        province.name,
        province.nameRw,
        `${province.about} The capital is ${province.capital}. Its districts are ${province.districts.join(', ')}.`,
        `${province.aboutRw} Umurwa mukuru ni ${province.capital}. Uturere ni ${province.districts.join(', ')}.`,
        askSentence(province.learn),
        askSentence(province.learnRw),
        [province.id, province.capital.toLowerCase(), ...province.districts.map((district) => district.toLowerCase())],
      ),
    )
  }
  for (const lesson of lessons) {
    notes.push(
      note(
        'geography',
        lesson.title,
        lesson.titleRw,
        lesson.text,
        lesson.textRw,
        askSentence(lesson.check),
        askSentence(lesson.checkRw),
        [lesson.topic, lesson.province],
      ),
    )
  }
  for (const era of terrainEras) {
    notes.push(
      note(
        'geography',
        era.title,
        era.titleRw,
        `${era.age}. ${era.look} ${era.remains}`,
        `${era.ageRw}. ${era.lookRw} ${era.remainsRw}`,
        askSentence(era.check),
        askSentence(era.checkRw),
        [era.id, 'terrain', 'ubutaka'],
      ),
    )
  }
  return notes
}

const EXTRA: Passage[] = [
  note(
    'biology',
    'Cell',
    'Selile',
    'A cell is the smallest unit of a living thing. Animal cells have a nucleus that holds DNA, a membrane that controls what enters, and cytoplasm where the work happens. Plant cells also have a cell wall and chloroplasts.',
    'Selile ni akantu gato gakora ubuzima. Selile y’inyamaswa ifite uruyongoyongo rufite ADN, urubaho rugenura ibinjira, n’umubiri w’imbere aho akazi gakorwa. Selile y’ikimera ifite kandi urukuta n’ibice bikora ibitunga.',
    'What does the nucleus keep that the rest of the cell needs?',
    'Ni iki uruyongoyongo rubika selile ikeneye?',
    ['cell', 'cells', 'selile', 'nucleus', 'membrane'],
  ),
  note(
    'biology',
    'Photosynthesis',
    'Ibitunga',
    'In photosynthesis a plant uses light, water, and carbon dioxide to make glucose and oxygen. The light is caught by chlorophyll in the chloroplasts. Animals then use that glucose and oxygen in respiration.',
    'Mu bitunga, ikimera gikoresha urumuri, amazi, na dioxiside y’ikabone kugira ngo gikore iglukoze n’oksigijeni. Urumuri rufatwa na chlorophyll iri mu chloroplaste. Inyamaswa zikoresha iyo iglukoze n’oksigijeni mu guhumeka k’imibiri.',
    'Which gas does the plant take in, and which gas does it give off?',
    'Ni iyihe gazi ikimera gifata, kandi ni iyihe gitanga?',
    ['photosynthesis', 'chlorophyll', 'ibitunga', 'plant'],
  ),
  note(
    'biology',
    'DNA',
    'ADN',
    'DNA stores the instructions for building proteins. It is a double strand of bases. A gene is one stretch of that instruction. Cells copy DNA before they divide so each new cell gets a full set.',
    'ADN ibika amabwiriza yo kubaka poroteyine. Ni imirongo ibiri y’ibice. Gene ni umugabane umwe w’ayo mabwiriza. Selile ikoporora ADN mbere yo kugabanyika kugira ngo buri selile nshya ibone ibyuzuye.',
    'Why does a cell copy its DNA before it divides?',
    'Kuki selile ikoporora ADN mbere yo kugabanyika?',
    ['dna', 'adn', 'gene', 'genes'],
  ),
  note(
    'biology',
    'Mitosis',
    'Mitose',
    'Mitosis is the division that makes two cells with the same DNA as the original cell. The nucleus breaks open, the copied chromosomes are pulled apart, and two nuclei form. It is how a body grows and replaces worn cells. Meiosis is different: it makes gametes with half the chromosomes.',
    'Mitose ni ugutandukana gutanga selile ebyiri zifite ADN imwe n’iy’umwimerere. Uruyongoyongo rufunguka, chromosome zakopiwe zitandukanywa, haza imigozi ibiri. Ni ko umubiri ukura kandi usimbuza selile zasaze. Meyose itandukanye: itanga intanga zifite kimwe cya kabiri cya chromosome.',
    'How is a cell made by mitosis different from a gamete made by meiosis?',
    'Selile ya mitose itandukanye gute n’intanga ya meyose?',
    ['mitosis', 'meiosis', 'mitose', 'chromosome'],
  ),
  note(
    'chemistry',
    'Atom',
    'Atome',
    'An atom has a nucleus of protons and neutrons, with electrons in shells around it. The number of protons is the atomic number, and it decides which element the atom is. A neutral atom has the same number of electrons as protons.',
    'Atome ifite uruyongoyongo rw’improtone na nyutirone, elektroni zikikikije mu nkingi. Umubare w’improtone ni umubare w’atome, ni wo ugaragaza ikinyabutabire. Atome idafite inguzanyo ifite elektroni zingana n’improtone.',
    'If the atom loses one electron, what charge does it have?',
    'Niba atome itakaje elektroni imwe, igira inguzanyo iyihe?',
    ['atom', 'atoms', 'atome', 'proton', 'neutron', 'electron', 'elektroni'],
  ),
  note(
    'chemistry',
    'Acid and base',
    'Aside n’ibaze',
    'An acid gives hydrogen ions in water. A base accepts them, often by giving hydroxide ions. A strong acid such as hydrochloric acid and a strong base such as sodium hydroxide neutralise each other and make a salt plus water. pH below 7 is acidic, 7 is neutral, and above 7 is basic.',
    'Aside itanga iyoni za hidrojeni mu mazi. Ibaze ririzakira, akenshi ritanga iyoni za idosikiside. Aside ikomeye nka aside y’idorokilorike n’ibaze rikomeye nka idosikiside ya sodiyumu birahungabanya, bikavanga umunyu n’amazi. pH munsi ya 7 ni aside, 7 ni hagati, hejuru ya 7 ni ibaze.',
    'What two kinds of product does a neutralisation make?',
    'Hungabanya bitanga ubuhe bwoko bubiri bw’ibisohoka?',
    ['acid', 'base', 'alkali', 'ph', 'neutralisation', 'neutralization', 'aside', 'ibaze'],
  ),
  note(
    'chemistry',
    'Mole',
    'Mole',
    'A mole is the counting unit for particles in chemistry. One mole contains 6.022×10^23 particles, called Avogadro’s number. The molar mass is the mass of one mole in grams, and for an element it matches the atomic mass. In a balanced equation the coefficients compare moles of each substance.',
    'Mole ni igipimo cy’ibice muri kimiyu. Mole imwe ifite ibice 6.022×10^23, bita umubare wa Avogadro. Uburemere bwa mole ni uburemere bwa mole imwe mu magaramu, kandi ku kinyabutabire bungana n’umubare w’atome. Mu mvange yuzuye, imibare igereranya mole za buri kintu.',
    'If the equation uses 2 moles of hydrogen for every mole of oxygen, how many moles of hydrogen go with 3 moles of oxygen?',
    'Niba imvange ikoresha mole 2 za hidrojeni kuri mole 1 y’oksigijeni, mole zingahe za hidrojeni zijyana na mole 3 z’oksigijeni?',
    ['mole', 'molar', 'avogadro', 'mol'],
  ),
  note(
    'chemistry',
    'Chemical bond',
    'Huza ry’imikoreshereze',
    'An ionic bond forms when one atom gives electrons to another, as sodium does with chlorine to make salt. A covalent bond forms when atoms share electrons, as hydrogen and oxygen do in water. The outer shell is what decides which kind of bond is likely.',
    'Huza rya iyoni riba iyo atome imwe itanze elektroni ku yindi, nk’uko sodiyumu ikora na kilorine ikavanga umunyu. Huza rya kovalenti riba iyo atome zisangiye elektroni, nk’uko hidrojeni n’oksigijeni bikora mu mazi. Inkingi yo hanze ni yo igena ubwoko bw’ihuza.',
    'Which kind of bond is in a grain of salt, and which is in a water molecule?',
    'Ni ubuhe huza buri mu kinyota cy’umunyu, kandi ni ubuhe buri mu kimeza cy’amazi?',
    ['bond', 'ionic', 'covalent', 'ion', 'molecule', 'huza'],
  ),
  note(
    'physics',
    'Projectile motion',
    'Ikintu kirohwe',
    'With air resistance ignored, a projectile follows a parabola. Horizontal speed stays constant. Gravity changes only the vertical speed, pulling it down at about 9.8 metres per second each second near Earth. On level ground the greatest range is at 45 degrees. A steeper launch goes higher and stays in the air longer, but it does not travel as far across the ground.',
    'Iyo udatekereje umuyaga, ikintu kirohwe gikurikira umukororombya. Umuvuduko uhagaze ntuhinduka. Imyanya ihindura umuvuduko ujya hejuru no hasi gusa, ikamukurura hasi hafi metero 9.8 ku isegonda buri segonda hafi y’Isi. Ku butaka dusanzwe, intera nini iba ku ngero ya 45. Ihanuka riremereye rijya hejuru kandi riramba, ariko ntirirenza intera nini.',
    'What happens to the time in the air if gravity gets stronger?',
    'Ni iki cyaba ku gihe cyo kuguruka iyo imyanya ikomeye?',
    ['projectile', 'parabola', 'gravity', 'angle', 'umuvuduko', 'imyanya', 'trajectory', 'range'],
  ),
  note(
    'physics',
    'Series circuit',
    'Uruziga',
    'In this series circuit there is one path. Current is the battery voltage divided by the bulb’s resistance, which is Ohm’s law, I = V / R. Opening the switch breaks that path, so the current falls to zero and the bulb goes out. Power in the bulb is current times voltage.',
    'Muri uru ruziga hari inzira imwe. Umuriro ni voltage ya bateri igabanyijemo resistance y’ampure. Iyo ni itegeko rya Ohm, I = V / R. Gufungura switch bica iyo nzira, umuriro ugera kuri zeru, ampure ikazima. Ingufu z’ampure ni umuriro wongerewe voltage.',
    'What would the current be if the switch is open?',
    'Umuriro uba angahe iyo switch ifunguye?',
    ['circuit', 'current', 'voltage', 'resistance', 'ohm', 'bulb', 'switch', 'ampure', 'uruziga'],
  ),
  note(
    'physics',
    'Wave',
    'Imyuzure',
    'A transverse wave moves energy along, while the medium itself only moves up and down. Amplitude is how far a point moves from rest. Wavelength is the distance from one crest to the next. Frequency is how many crests pass a point each second. Wave speed equals frequency times wavelength.',
    'Imyuzure ihambaye itwara ingufu, mu gihe ikintu ubwacyo kijya hejuru no hasi gusa. Amplitude ni intera akantu kava aho kari. Wavelength ni intera kuva ku gasongero kamwe kugera ku gakurikira. Frequency ni uko gasongero kanyahe kanyura ku kantu mu isegonda. Umuvuduko w’imyuzure ni frequency yongerewe wavelength.',
    'If the wavelength stays the same and the frequency doubles, what happens to the speed?',
    'Niba wavelength idahindutse kandi frequency ikubye kabiri, umuvuduko uba ute?',
    ['wave', 'waves', 'wavelength', 'frequency', 'amplitude', 'imyuzure', 'crest'],
  ),
  note(
    'physics',
    'Lenses and mirrors',
    'Amaso n’inda',
    'A convex lens and a concave mirror bring parallel rays toward a focus. A concave lens spreads them. The thin-lens relation is 1/f = 1/object distance + 1/image distance. A positive image distance is a real image. A negative image distance is a virtual image, drawn with dashed rays. Magnification is minus the image distance divided by the object distance.',
    'Ilense ya convex n’inda ya concave zikusanya imirizo ihagaze ijya ku ntege. Ilense ya concave iyisanza. Isano ni 1/f = 1/intera y’ikintu + 1/intera y’ishusho. Intera y’ishusho y’umubare w’ukuri ni ishusho nyayo. Intera y’ishusho y’umubare w’ukiri hasi ni ishusho y’ibitekerezo, ishusho n’imirizo iboneka n’utudomo. Ubugari ni intera y’ishusho igabanyijemo intera y’ikintu, ifite ikimenyetso cy’ukiri hasi.',
    'Where does a virtual image form, compared with the object?',
    'Ishusho y’ibitekerezo iba he, igereranyije n’ikintu?',
    ['lens', 'lenses', 'mirror', 'optics', 'focal', 'refraction', 'ilense', 'inda'],
  ),
  note(
    'physics',
    'Blue sky',
    'Ijuru ry’ubururu',
    'The sky looks blue because molecules in the air scatter sunlight. Blue light has a shorter wavelength, so it is scattered much more than red light. This is Rayleigh scattering. At sunset the light passes through more air, most of the blue has already scattered away, and the sun looks red.',
    'Ijuru rigaragara ari ubururu kuko molekile z’umwuka zisasanya urumuri rw’izuba. Urumuri rw’ubururu rufite wavelength ngufi, ni yo mpamvu rusasana cyane kurusha urumuri rw’umutuku. Ibi ni Rayleigh scattering. Ku manywa y’izuba rirenze, urumuri runyura mu mwuka mwinshi, ubururu bukaba bwarasasanyijwe, izuba rikagaragara umutuku.',
    'Why does the sun look red at sunset if midday light makes the sky blue?',
    'Kuki izuba rigaragara umutuku nimugoroba n’ubwo ijuru ari ubururu ku mutaga?',
    ['sky', 'blue', 'rayleigh', 'scattering', 'sunset', 'ijuru'],
  ),
  note(
    'physics',
    'Force and motion',
    'Imbaraga n’igenda',
    'Newton’s first law: an object keeps its speed and direction unless a resultant force acts on it. The second law: resultant force equals mass times acceleration. The third law: forces come in pairs. When you push the ground, the ground pushes you. Friction and air resistance are forces too, and they are why a real ball stops even after you stop pushing.',
    'Itegeko rya mbere rya Newton: ikintu kigumana umuvuduko n’icyerekezo keretse imbaraga ihari ikigize. Itegeko rya kabiri: imbaraga ihari ingana n’uburemere bwikubye acceleration. Itegeko rya gatatu: imbaraga ziza mu byiri. Iyo ukanda hasi, hasi hakakwima. Friction n’umuyaga ni imbaraga, ni zo mpamvu umupira uhagarara n’iyo uheze gukanda.',
    'What is the acceleration when the resultant force is zero?',
    'Acceleration iba angahe iyo imbaraga ihari ari zeru?',
    ['newton', 'force', 'acceleration', 'inertia', 'friction', 'imbaraga', 'mass'],
  ),
  note(
    'geography',
    'Rwanda',
    'Rwanda',
    'Rwanda is a small highland country in East Africa, just south of the equator. It is divided into the City of Kigali and the Northern, Southern, Eastern, and Western provinces. The Congo–Nile divide sends some rivers west toward the Congo Basin and others east toward the Nile. Lake Kivu lies in the Albertine Rift on the western border.',
    'Rwanda ni igihugu gito cy’imisozi muri Afurika y’Iburasirazuba, hepfo y’umurongo wa ekwateri. Igabanyijemo Umujyi wa Kigali n’intara y’Amajyaruguru, y’Amajyepfo, y’Iburasirazuba, n’y’Iburengerazuba. Umupaka wa Kongo na Nilu utuma zimwe mu nzuzi zijya iburengerazuba mu mugezi wa Kongo, izindi zijya iburasirazuba ku Nilu. Ikiyaga cya Kivu kiri mu mwobo wa Albertine ku mupaka w’iburengerazuba.',
    'Which side of the country is Lake Kivu on, and why is the lake there?',
    'Ikiyaga cya Kivu kiri ku ruhe ruhande, kandi kuki kiri ho?',
    ['rwanda', 'kigali', 'equator', 'ekwateri', 'province', 'intara'],
  ),
]

export function labPassages(): Passage[] {
  return [
    ...biologyPassages(),
    ...chemistryPassages(),
    ...geographyPassages(),
    ...EXTRA,
    ...chemistryLabNotes,
    ...biologyLabNotes,
    ...physicsLabNotes,
    ...geographyLabNotes,
  ]
}

import type { Level, PlanSubject } from './studyPlans'

export const LEVEL_RW: Record<Level, { name: string; tagline: string; description: string }> = {
  basics: {
    name: 'Intangiriro',
    tagline: 'Tangira ku zeru',
    description: 'Ushya mu isomo? Izi gahunda zubaka imyumvire y’ibanze mu magambo asobanutse n’imyitozo. Nta bumenyi bwa mbere bukenewe.',
  },
  intermediate: {
    name: 'Hagati',
    tagline: 'Jya hasi',
    description: 'Uzi ibanze? Huza ibitekerezo, kurikira uko bikora, utangire gukemura ibibazo nyakuri.',
  },
  advanced: {
    name: 'Icyiciro cyo hejuru',
    tagline: 'Menya ingingo zikomeye',
    description: 'Ku biga bashaka ubujyakuzimu: imibare, ibibazo bitandukanye, n’ingingo zikomeye ziboneka mu bizamini no mu buzima.',
  },
}

export interface TrackRw {
  title: string
  description: string
  duration: string
  topics: string[]
  outcome: string
}

export const TRACK_RW: Partial<Record<`${Level}-${PlanSubject}`, TrackRw>> = {
  'basics-Chemistry': {
    title: 'Menya ibintu',
    description: 'Menya atome, urutonde rw’ibintu, n’impamvu ibintu bikora uko bikora.',
    duration: 'Amasaha 4',
    topics: ['Atome ni iki', 'Gusoma urutonde', 'Ibice by’elektroni', 'Ibyuma n’ibitari ibyuma'],
    outcome: 'Soma akazu k’ikintu ukasobanura itsinda ryaryo.',
  },
  'basics-Biology': {
    title: 'Umubiri wawe, mu magambo yoroshe',
    description: 'Urugendo rw’imitsi mikuru y’umubiri n’ibyo buri gice gikora.',
    duration: 'Amasaha 3',
    topics: ['Imitsi y’umubiri', 'Umutima n’ibihaha', 'Ibiribwa', 'Sisitemu y’ubwongo'],
    outcome: 'Vuga ibice bikomeye ukasobanura akazi kabyo.',
  },
  'basics-Physics': {
    title: 'Uko ibintu bigenda',
    description: 'Umuvuduko, imbaraga, n’imyanya bisobanurwa n’imyitozo yoroshye.',
    duration: 'Amasaha 3',
    topics: ['Umuvuduko', 'Imbaraga n’imyanya', 'Kuroha', 'Gusoma imishushanyo'],
    outcome: 'Tegura uko ikintu kirohwe kizagenda.',
  },
  'basics-Geography': {
    title: 'U Rwanda mu ncamake',
    description: 'Iga intara, uturere, n’imirenge, n’uko ubutaka, amazi, n’imirimo bihura.',
    duration: 'Amasaha 2',
    topics: ['Intara 5', 'Uturere n’imirenge', 'Ubutaka, ikirere, n’imigezi', 'Ibyo abantu bimera n’ibyo bakora'],
    outcome: 'Shyira buri ntara ahantu ukasobanura ikintu kimwe ku turere twayo.',
  },
  'intermediate-Chemistry': {
    title: 'Imigano n’imvange',
    description: 'Menya uko atome zihuza, utegure ibisohoka mu mvange zisanzwe.',
    duration: 'Amasaha 6',
    topics: ['Imigano ya ion na covalent', 'Kwimura elektroni', 'Kuringaniza ingingo', 'Ingufu z’imvange'],
    outcome: 'Ringaniza ingingo ukasobanura impamvu imvange iba.',
  },
  'intermediate-Biology': {
    title: 'Imitsi ikora',
    description: 'Kurikira uko imitsi y’umubiri ikorana: amaraso, ubuhumekero, n’inda n’ubwongo.',
    duration: 'Amasaha 5',
    topics: ['Uruziga rw’umutima', 'Guhana gazi', 'Uko imitsi ihuza', 'Ibiribwa n’ibice'],
    outcome: 'Kurikira uruziga rw’amaraso n’urw’ubuhumekero.',
  },
  'intermediate-Physics': {
    title: 'Ingufu n’amashanyarazi',
    description: 'Akazi, ingufu, n’uruziga rw’amashanyarazi, hamwe n’ibikoresho uhindura.',
    duration: 'Amasaha 5',
    topics: ['Ingufu z’umuvuduko n’iz’ahantu', 'Kubungabunga', 'Umuriro na voltage', 'Uruziga rworoshye'],
    outcome: 'Koresha kubungabunga ingufu mu gukemura ibibazo.',
  },
  'advanced-Chemistry': {
    title: 'Uko imvange ikora n’imibare',
    description: 'Uruhande rukomeye rwa kemistri: inzira nyinshi, ikintu kigabanya, n’ubushyuhe.',
    duration: 'Amasaha 10',
    topics: ['Umuvuduko w’imvange', 'Ikintu kigabanya', 'Uringanire', 'Enthalpy na entropy'],
    outcome: 'Kemura imibare y’imvange n’iringanire.',
  },
  'advanced-Biology': {
    title: 'Ibinyabuzima mu buryo bwimbitse',
    description: 'Imikorere y’umubiri n’indwara, harimo uko uburozi bunangiza imitsi.',
    duration: 'Amasaha 9',
    topics: ['Guhumeka kw’ingirabuzima', 'Kuringaniza', 'Uburozi (urugero: CO)', 'Inzira z’indwara'],
    outcome: 'Sobanura uko ikibazo kimwe kinangiza imitsi myinshi.',
  },
  'advanced-Physics': {
    title: 'Imikorere n’imyiteguro',
    description: 'Imibare y’ukugenda: vectors, kuroha, no kubaka imiteguro yawe.',
    duration: 'Amasaha 10',
    topics: ['Gutandukanya vector', 'Imibare yo kuroha', 'Umuyaga', 'Imiteguro y’imibare'],
    outcome: 'Bara inzira yose y’ikintu kirohwe.',
  },
}

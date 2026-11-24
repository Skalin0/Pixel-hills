import { biologyAnchors } from './notes/biology'
import { chemistryAnchors } from './notes/chemistry'
import { geographyAnchors } from './notes/geography'
import { physicsAnchors } from './notes/physics'
import type { Subject } from './passages'
import { contentTokens } from './text'

/** Distinctive words. A hit on another subject, with none for this page, means the question belongs elsewhere. */
const BASE_ANCHORS: Record<Subject, string[]> = {
  biology: [
    'heart', 'lung', 'lungs', 'stomach', 'brain', 'bone', 'bones', 'blood', 'cell', 'cells', 'dna', 'gene', 'mitosis',
    'meiosis', 'photosynthesis', 'organ', 'organs', 'kidney', 'liver', 'muscle', 'nerve', 'neuron', 'hormone',
    'chromosome', 'enzyme', 'digestion', 'respiration', 'reproduction', 'uterus', 'ovary', 'sperm', 'alveoli',
    'anatomy', 'physiology', 'bacteria', 'virus', 'osmosis', 'chlorophyll', 'umutima', 'ibihaha', 'igihaha', 'inda',
    'ubwonko', 'ubwongo', 'amaraso', 'amagufwa', 'selile', 'adn', 'imyororokere',
  ],
  chemistry: [
    'atom', 'atoms', 'element', 'elements', 'molecule', 'bond', 'ionic', 'covalent', 'acid', 'base', 'alkali', 'ph',
    'electron', 'proton', 'neutron', 'ion', 'compound', 'periodic', 'mole', 'molar', 'titration', 'beaker', 'burette',
    'sodium', 'chlorine', 'hydrogen', 'oxygen', 'carbon', 'metal', 'isotope', 'catalyst', 'solvent', 'solute',
    'neutralisation', 'neutralization', 'reaction', 'reagent', 'sodiyumu', 'atome', 'elektroni', 'aside', 'ibaze',
    'kimiyu', 'kilorine', 'hidrojeni', 'oksigijeni',
  ],
  physics: [
    'force', 'newton', 'acceleration', 'velocity', 'momentum', 'gravity', 'projectile', 'parabola', 'circuit',
    'voltage', 'current', 'resistance', 'ohm', 'wavelength', 'frequency', 'amplitude', 'lens', 'mirror', 'optics',
    'refraction', 'reflection', 'inertia', 'friction', 'kinetic', 'potential', 'joule', 'watt', 'magnet', 'magnetic',
    'fiziki', 'umuvuduko', 'ampure', 'uruziga', 'imyuzure', 'ilense', 'imbaraga', 'voltage',
  ],
  geography: [
    'rwanda', 'kigali', 'kivu', 'virunga', 'musanze', 'nyungwe', 'akagera', 'albertine', 'nile', 'congo', 'volcano',
    'volcanoes', 'province', 'district', 'rift', 'nyanza', 'burera', 'ruhondo', 'gisenyi', 'rubavu', 'huye',
    'nyagatare', 'kibaran', 'equator', 'ibirunga', 'intara', 'umusozi', 'imisozi', 'nilu', 'jeografi',
  ],
}

const QUESTION_ANCHORS: Record<Subject, string[]> = {
  biology: [...BASE_ANCHORS.biology, ...biologyAnchors],
  chemistry: [...BASE_ANCHORS.chemistry, ...chemistryAnchors],
  physics: [...BASE_ANCHORS.physics, ...physicsAnchors],
  geography: [...BASE_ANCHORS.geography, ...geographyAnchors],
}

/** Words that show a reference article is actually about this subject. */
const ARTICLE_STRONG: Record<Subject, string[]> = {
  biology: [
    'cell', 'organ', 'blood', 'gene', 'dna', 'protein', 'heart', 'lung', 'brain', 'mitosis', 'meiosis',
    'photosynthesis', 'enzyme', 'hormone', 'neuron', 'bacteria', 'virus', 'tissue', 'bone', 'muscle',
    'chromosome', 'anatomy', 'species', 'evolution', 'metabolism', 'membrane', 'alveoli', 'kidney', 'liver',
    'stomach', 'digestion', 'reproduction', 'osmosis', 'chlorophyll', 'nucleus', 'respiration',
  ],
  chemistry: [
    'atom', 'element', 'molecule', 'acid', 'base', 'bond', 'electron', 'ion', 'compound', 'periodic', 'mole',
    'metal', 'isotope', 'catalyst', 'solvent', 'reaction', 'chemical', 'proton', 'neutron', 'oxidation',
    'titration', 'reagent', 'stoichiometry', 'valence', 'anion', 'cation', 'ph', 'alkali', 'salt', 'formula',
    'substance', 'avogadro', 'reactant',
  ],
  physics: [
    'force', 'velocity', 'acceleration', 'gravity', 'momentum', 'circuit', 'voltage', 'current', 'resistance',
    'wavelength', 'frequency', 'lens', 'mirror', 'optics', 'inertia', 'newton', 'joule', 'watt', 'magnet',
    'refraction', 'diffraction', 'projectile', 'parabola', 'kinetic', 'potential', 'mass', 'energy', 'wave',
    'electron', 'photon', 'torque', 'pressure',
  ],
  geography: [
    'rwanda', 'kivu', 'virunga', 'kigali', 'musanze', 'nyungwe', 'akagera', 'albertine', 'nile', 'congo',
    'volcano', 'province', 'district', 'rift', 'equator', 'savanna', 'highland', 'rainfall', 'watershed',
  ],
}

const ARTICLE_WEAK: Record<Subject, string[]> = {
  biology: ['body', 'plant', 'animal', 'oxygen', 'water', 'energy', 'system', 'living'],
  chemistry: ['water', 'gas', 'heat', 'energy', 'density', 'dense', 'solution', 'hydrogen', 'oxygen', 'carbon', 'temperature', 'liquid', 'solid', 'freeze', 'frozen'],
  physics: ['motion', 'light', 'heat', 'speed', 'sound', 'distance', 'time', 'power'],
  geography: ['lake', 'river', 'hill', 'hills', 'climate', 'africa', 'rain', 'soil', 'border', 'mountain', 'valley'],
}

export function anchorHits(text: string, subject: Subject): number {
  const tokens = new Set(contentTokens(text))
  return QUESTION_ANCHORS[subject].filter((word) => tokens.has(word)).length
}

export function articleFits(text: string, subject: Subject): boolean {
  const tokens = new Set(contentTokens(text))
  const strong = ARTICLE_STRONG[subject].some((word) => tokens.has(word))
  if (strong) return true
  const weak = ARTICLE_WEAK[subject].filter((word) => tokens.has(word)).length
  return weak >= 2
}

export function otherSubject(text: string, current: Subject): Subject | null {
  if (anchorHits(text, current) > 0) return null
  let best: Subject | null = null
  let bestHits = 0
  for (const subject of ['biology', 'chemistry', 'physics', 'geography'] as Subject[]) {
    if (subject === current) continue
    const hits = anchorHits(text, subject)
    if (hits > bestHits) {
      best = subject
      bestHits = hits
    }
  }
  return best
}

export function guessedSubject(text: string): Subject | null {
  let best: Subject | null = null
  let bestHits = 0
  for (const subject of ['biology', 'chemistry', 'physics', 'geography'] as Subject[]) {
    const hits = anchorHits(text, subject)
    if (hits > bestHits) {
      best = subject
      bestHits = hits
    }
  }
  return best
}

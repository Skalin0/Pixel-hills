import type { Passage } from '../passages'
import { note } from './note'

/** Tutor notes for the chemistry labs. */
export const chemistryLabNotes: Passage[] = [
  note(
    'chemistry',
    'Molecule shapes',
    'Imishusho ya molekile',
    'Water is bent, with two O–H bonds near 104.5°. Carbon dioxide is linear, with a double bond on each side of the carbon. Methane is tetrahedral. Ammonia is a pyramid. Oxygen has a double bond and nitrogen a triple bond. Sodium chloride is an ionic pair, Na⁺ and Cl⁻, not a covalent molecule.',
    'Amazi yaguye, afite amakosa abiri ya O–H hafi ya dogere 104.5. Dioxiside y’ikabone irambuye, ikagira akosa kabiri kuri buri ruhande rw’ikabone. Metani ni teterahedire. Amoniya ni piramide. Okisijeni ifite akosa kabiri, azote akosa gatatu. Umunyu ni ioni, Na⁺ na Cl⁻, si molekile ya kovalent.',
    'Why is water bent while carbon dioxide is straight?',
    'Kuki amazi yaguye mu gihe dioxiside y’ikabone irambuye?',
    ['molecule', 'water', 'methane', 'double bond', 'triple bond', 'molekile'],
  ),
  note(
    'chemistry',
    'Balancing equations',
    'Gutunganisha ingano',
    'An equation is balanced when every element has the same number of atoms on both sides. The large number in front of a formula multiplies the whole formula. The small numbers inside a formula are part of the substance and are not changed to balance the equation. 2H₂ + O₂ → 2H₂O is balanced. H₂ + O₂ → H₂O is not.',
    'Ingano itunganye iyo buri kinyabutabire gifite atomi zingana ku mpande zombi. Umubare munini uri imbere ya forimile ugwiza forimile yose. Imibare mito iri muri forimile ni iy’ikintu, ntigahindurwa kugira ngo ingano itungane. 2H₂ + O₂ → 2H₂O iratungananye. H₂ + O₂ → H₂O ntiratungananye.',
    'What do you change when you balance an equation?',
    'Ni iki uhindura iyo utunganisha ingano?',
    ['balance', 'coefficient', 'equation', 'ingano'],
  ),
  note(
    'chemistry',
    'The pH scale',
    'Igipimo cya pH',
    'pH 7 is neutral, below 7 is acidic and above 7 is alkaline. Each step of 1 multiplies the hydrogen-ion concentration by ten. Lemon juice is near 2, pure water is 7 and soapy water is near 10. Universal indicator runs from red in strong acid through green near 7 to purple in strong alkali. Phenolphthalein is colourless below about 8.2 and pink above it.',
    'pH 7 ni impuzandengo, munsi ya 7 ni aside, hejuru ya 7 ni alikali. Intambwe imwe igwiza igipimo cy’ioni za idrojeni incuro icumi. Umutobe w’indimu uri hafi ya 2, amazi asukuye ari 7, amazi y’isabune ari hafi ya 10. Ikimenyetso rusange kiva ku mutuku muri aside ikomeye, kikaca ku cyatsi hafi ya 7, kikagera kuri move muri alikali ikomeye. Fenolfataleine ntifite ibara munsi ya hafi 8.2, ikaba iroza hejuru.',
    'What does a change of one pH unit mean?',
    'Guhinduka kw’igipimo cya pH kimwe bisobanuye iki?',
    ['ph', 'indicator', 'acid', 'alkali', 'phenolphthalein', 'litmus'],
  ),
  note(
    'chemistry',
    'A strong-acid titration',
    'Titirasiyo y’aside ikomeye',
    'In this strong-acid strong-base sketch, pH 7 is the point where the moles of acid and base are equal. Before that the acid is in excess. After it the base is in excess and the pH jumps. Phenolphthalein stays colourless on the acid side and turns pink a little after equivalence, once the pH passes about 8.2.',
    'Muri iki gishushanyo cy’aside ikomeye n’ibanze rikomeye, pH 7 ni aho mole z’aside n’iz’ibanze zihurira. Mbere y’aho aside iruta. Nyuma y’aho ibanze riruta kandi pH iturika. Fenolfataleine isigara idafite ibara ku ruhande rw’aside, ihinduka iroza hato nyuma y’ikigereranyo, pH irenze hafi 8.2.',
    'Where is the pH 7 point on a strong-acid strong-base titration?',
    'pH 7 iba hehe mu titirasiyo y’aside ikomeye n’ibanze rikomeye?',
    ['titration', 'equivalence', 'burette', 'titirasiyo'],
  ),
]

/** Lower-case words that mark a question as chemistry, added to the tutor's subject check. */
export const chemistryAnchors: string[] = [
  'molecule',
  'molekile',
  'methane',
  'titration',
  'titirasiyo',
  'phenolphthalein',
  'indicator',
  'alkali',
  'coefficient',
  'balanced equation',
]

export type TutorPage = 'home' | 'chemistry' | 'biology' | 'physics' | 'geography' | 'other'

export function tutorPage(pathname: string): TutorPage {
  if (pathname.startsWith('/chemistry')) return 'chemistry'
  if (pathname.startsWith('/biology')) return 'biology'
  if (pathname.startsWith('/physics')) return 'physics'
  if (pathname.startsWith('/geography')) return 'geography'
  if (pathname === '/') return 'home'
  return 'other'
}

interface Topic {
  keys: string[]
  en: string
  rw: string
}

const TOPICS: Topic[] = [
  {
    keys: ['heart', 'umutima', 'cardio', 'blood', 'amaraso'],
    en: 'The heart sits in the middle of the chest, with its pointed end toward the person’s left. It has four chambers and pumps blood out through arteries and back through veins. Why does the left side of the heart have thicker muscle?',
    rw: 'Umutima uri hagati y’igikiriza, umusozi wawo werekeza ibumoso bw’umuntu. Ufite ibyumba bine, ukandagira amaraso mu mitsi akayiye, akagaruka mu mitsi ayinjira. Kuki uruhande rw’ibumoso rw’umutima rufite imitsi ikomeye?',
  },
  {
    keys: ['lung', 'lungs', 'ibihaha', 'breath', 'oxygen', 'trachea'],
    en: 'The lungs fill the chest on either side of the heart. The person’s right lung is larger. Air comes down the trachea and the blood picks up oxygen. Which lung has to leave room for the heart?',
    rw: 'Ibihaha byuzuye igikiriza, iburyo n’ibumoso bw’umutima. Igihaha cy’iburyo bw’umuntu kinini. Umwuka umanuka mu muhogo, amaraso akajyana umwuka mwiza. Ni ikihe gihaha kigomba gusiga umwanya w’umutima?',
  },
  {
    keys: ['stomach', 'inda', 'digest', 'intestin', 'esophagus'],
    en: 'The stomach is a J-shaped bag in the upper abdomen, on the person’s left, under the left lung. Food reaches it through the esophagus. The intestines continue the work below it. What does the stomach do that the mouth has not finished?',
    rw: 'Inda ni umufuka w’imiterere ya J, hejuru y’inda, ibumoso bw’umuntu, munsi y’igihaha cy’ibumoso. Ibiryo bibigeraho binyuze mu muhogo. Amara akomeza akazi hepfo. Ni iki inda ikora umunwa utararangiye?',
  },
  {
    keys: ['brain', 'ubwonko', 'nerve', 'spine', 'umugongo'],
    en: 'The brain sits inside the skull and sends signals down the spinal cord. Nerves then branch to the arms and legs. The bones protect that soft tissue. Which bone is wrapped around the brain?',
    rw: 'Ubwonko buri imbere mu mutwe, bukohereza ubutumwa bugana mu mugongo. Imitsi igabanyukira mu maboko n’amaguru. Amagufwa arinda iyo nyama yoroshye. Ni irihe gufwa rikingiye ubwonko?',
  },
  {
    keys: ['sodium', 'sodiyumu', 'alkali', 'electron'],
    en: 'Sodium has one electron in its outer shell, so it gives that electron away easily. That is why it reacts strongly with water. Look at the atom on the chemistry page. How many electrons are in the shell farthest from the nucleus?',
    rw: 'Sodiyumu ifite elektroni imwe ku gice cyo hanze, ni yo mpamvu iyitanga vuba. Ni yo mpamvu ivugana cyane n’amazi. Reba atome ku paji ya kimiyu. Ni elektroni zingahe ziri ku gice kiri kure y’uruyongoyongo?',
  },
  {
    keys: ['burette', 'birete', 'beaker', 'igikombe', 'titration', 'pipette', 'cylinder'],
    en: 'A beaker holds or heats a liquid, but its marks are only a rough guide. A measuring cylinder is for volume. A burette adds liquid one drop at a time and measures how much you added, which is what a titration needs. Which tool would you trust for an exact volume?',
    rw: 'Igikombe gifata cyangwa gishyushya amazi, ariko ibimenyetso byacyo ni igenekerezo. Icyo gupima ingano gipima neza. Birete yongeraho itone ku tone ikapima ingano, ni yo ikenewe mu gupima aside. Ni ikihe gikoresho wizeraho ingano nyayo?',
  },
  {
    keys: ['projectile', 'parabola', 'gravity', 'angle', 'umuvuduko'],
    en: 'With air resistance ignored, a projectile follows a parabola. Horizontal speed stays constant. Gravity changes only the vertical speed. On level ground the greatest range is at 45 degrees. What happens to the time in the air if gravity gets stronger?',
    rw: 'Iyo udatekereje umuyaga, ikintu kirohwe gikurikira umukororombya. Umuvuduko uhagaze ntuhinduka. Imyanya ihindura umuvuduko ujya hejuru no hasi gusa. Ku butaka dusanzwe, intera nini iba ku ngero ya 45. Ni iki cyaba ku gihe cyo kuguruka iyo imyanya ikomeye?',
  },
  {
    keys: ['circuit', 'current', 'voltage', 'bulb', 'switch', 'ampure'],
    en: 'In this series circuit, current is the battery voltage divided by the bulb’s resistance. Opening the switch breaks the only loop, so the current falls to zero and the bulb goes out. What would the current be if the switch is open?',
    rw: 'Muri uru ruziga, umuriro ni voltage ya bateri igabanyijemo resistance y’ampure. Gufungura switch bica uruziga rumwe, umuriro ugera kuri zeru, ampure ikazima. Umuriro uba angahe iyo switch ifunguye?',
  },
  {
    keys: ['rift', 'kivu', 'volcano', 'ibirunga', 'hill', 'umusozi', 'congo', 'nile', 'nilu'],
    en: 'The steep hills are an old plateau that rivers cut after the Albertine Rift opened on the west. Lake Kivu sits in that trough. The Virunga volcanoes in the north are much younger, and some are still active. Are the thousand hills themselves volcanoes?',
    rw: 'Imisozi iremereye ni ikidumburwa cya kera inzuzi zacukuye nyuma y’uko umwobo wa Albertine ufunguye iburengerazuba. Ikiyaga cya Kivu kiri muri uwo mwobo. Ibirunga bya Virunga mu majyaruguru ni nshya kurushaho, kandi bimwe biracyakora. Imisozi igihumbi ubwayo ni ibirunga?',
  },
  {
    keys: ['pelvis', 'uterus', 'ovary', 'testes', 'reproductive'],
    en: 'The reproductive organs sit in the pelvis, low in the trunk, not up in the chest. On the female figure the uterus is in the midline and the ovaries are to either side. On the male figure the prostate is in the pelvis and the testes are in the scrotum. Why is the female pelvis drawn wider?',
    rw: 'Ibice by’imyororokere biri mu gice cyo hepfo y’umubiri, si mu gikiriza. Ku mugore, nyababyeyi iri hagati, n’imigi iburyo n’ibumoso. Ku mugabo, prostate iri mu gice cyo hepfo, imibya iri mu mufuka. Kuki uruhande rw’abagore rw’amagembe rushushanywa rurerure?',
  },
]

const PAGE_HINT: Record<TutorPage, { en: string; rw: string }> = {
  home: {
    en: 'Pick a subject first, then ask me about what you see. Which lab do you want to open?',
    rw: 'Banza uhitemo isomo, hanyuma umbaze ibyo ubona. Ni iyihe laboratwari ushaka gufungura?',
  },
  chemistry: {
    en: 'You are on the chemistry page. You can ask about an element, a reaction, or a tool on the bench. What are you looking at?',
    rw: 'Uri ku paji ya kimiyu. Ushobora kumbaza ikinyabutabire, imvange, cyangwa igikoresho ku meza. Ni iki urimo kureba?',
  },
  biology: {
    en: 'You are on the biology page. Ask about a system or an organ on the figure. The heart, lungs, and stomach are good places to start. Which one is unclear?',
    rw: 'Uri ku paji y’ibinyabuzima. Baza ku murongo cyangwa igice kiri ku ishusho. Umutima, ibihaha, n’inda ni ahantu heza ho gutangira. Ni iki kitumvikana?',
  },
  physics: {
    en: 'You are on the physics page. Ask about the projectile, the circuit, the wave, or the lens. Which control did you just change?',
    rw: 'Uri ku paji ya fiziki. Baza ku kintu kirohwe, uruziga, imyuzure, cyangwa ilense. Ni ikihe kintu uherutse guhindura?',
  },
  geography: {
    en: 'You are on the geography page. Ask about a province on the map, or about how the land used to look. Which era is on the screen?',
    rw: 'Uri ku paji ya jeografi. Baza ku ntara iri ku ikarita, cyangwa uko ubutaka bwahoraga. Ni ikihe gihe kiri ku rupapuro?',
  },
  other: {
    en: 'Ask me about chemistry, biology, physics, or the geography of Rwanda. Which of those are you studying?',
    rw: 'Mbaza kimiyu, ibinyabuzima, fiziki, cyangwa jeografi ya Rwanda. Ni ikihe urimo kwiga?',
  },
}

function wantsTestAnswer(message: string): boolean {
  return /answer key|correct (choice|answer|option)|which (choice|option) is (right|correct)|igisubizo|amahitamo nyayo/.test(message)
}

export function tutorReply(message: string, page: TutorPage, lang: 'en' | 'rw'): string {
  const text = message.trim().toLowerCase()
  if (!text) return lang === 'rw' ? PAGE_HINT[page].rw : PAGE_HINT[page].en
  if (wantsTestAnswer(text)) {
    return lang === 'rw'
      ? 'Sinza gutanga igisubizo cy’ikizamini. Mbwira icyo ushaka gusobanukirwa, nzagufashe utekereza. Ni ikihe gitekerezo gihari?'
      : 'I will not give a test answer. Tell me the idea you want to understand, and I will help you think it through. Which idea is it?'
  }
  const topic = TOPICS.find((item) => item.keys.some((key) => text.includes(key)))
  if (topic) return lang === 'rw' ? topic.rw : topic.en
  return lang === 'rw' ? PAGE_HINT[page].rw : PAGE_HINT[page].en
}

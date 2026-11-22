export type EraId = 'rocks' | 'plateau' | 'rift' | 'volcanoes' | 'today'

export interface TerrainEra {
  id: EraId
  age: string
  ageRw: string
  title: string
  titleRw: string
  look: string
  lookRw: string
  remains: string
  remainsRw: string
  check: string
  checkRw: string
  answer: string
  answerRw: string
}

export const terrainEras: TerrainEra[] = [
  {
    id: 'rocks',
    age: 'About 1 billion years ago',
    ageRw: 'Hashize hafi miliyari imwe y’imyaka',
    title: 'Old rocks',
    titleRw: 'Amabuye akera',
    look: 'The rocks under Rwanda formed in an ancient mountain belt, called the Kibaran belt. Heat and pressure folded them. There was no Lake Kivu, and the Virunga volcanoes did not exist. Wind and water later wore those mountains down.',
    lookRw: 'Amabuye ari munsi ya Rwanda yakozwe mu misozi ya kera yitwa umukandara wa Kibaran. Ubushyuhe n’umuvuduko byayagize. Nta kiyaga cya Kivu cyariho, nta misozi ya Virunga. Nyuma umuyaga n’amazi byasenyuye iyo misozi.',
    remains: 'The hard rocks in today’s hills are this old. The steep shape of the hills is much younger than the rocks.',
    remainsRw: 'Amabuye akomeye yo mu misozi y’uyu munsi ni ayo. Imisozi iremereye ni nshya kurusha ayo mabuye.',
    check: 'Which is older: the rocks in a Rwandan hill, or the steep shape of that hill?',
    checkRw: 'Ni ikihe gishaje: amabuye yo mu musozi wa Rwanda, cyangwa uko uwo musozi uremereye?',
    answer: 'The rocks. They formed about a billion years ago. Rivers cut the steep hills only after the rift began to open.',
    answerRw: 'Amabuye. Yakozwe hashize hafi miliyari y’imyaka. Imisozi iremereye yacukuwe n’inzuzi nyuma y’uko umwobo watangiye gufunguka.',
  },
  {
    id: 'plateau',
    age: 'Tens of millions of years ago',
    ageRw: 'Ibinyabumiliyoni by’imyaka',
    title: 'A worn plateau',
    titleRw: 'Ikidumburwa cyasenyutse',
    look: 'The ancient mountains were gone. This part of Africa was a broad, worn highland. Rivers crossed it without cutting the deep valleys you see now. The western side had not yet dropped, so there was no trough for Lake Kivu.',
    lookRw: 'Imisozi ya kera yari yaragiye. Iki gice cy’Afurika cyari ikidumburwa kinini cyasenyutse. Inzuzi zacyambukaga zitacukura ibiho byimbitse ubona ubu. Uruhande rw’iburengerazuba rwaritaramanuka, ni yo mpamvu nta mwobo wa Kivu wariho.',
    remains: 'Rwanda is still a highland. What changed later is how steep it became.',
    remainsRw: 'Rwanda ikomeje kuba mu byanya by’ubutaka. Icyahindutse nyuma ni uko yaremereye.',
    check: 'Why were the valleys shallower in this era?',
    checkRw: 'Kuki ibiho byari bigufi muri iki gihe?',
    answer: 'The rivers had not yet cut down into the plateau. That cutting came when the land beside the rift rose and the rivers gained a lower place to run toward.',
    answerRw: 'Inzuzi zari zitaracukura ikidumburwa. Icyo gucukura cyaje iyo ubutaka buturanye n’umwobo buzamutse, inzuzi zikabona ahantu hasi zo kujyana.',
  },
  {
    id: 'rift',
    age: 'From about 10 million years ago',
    ageRw: 'Kuva hashize hafi miliyoni 10 z’imyaka',
    title: 'The rift opens',
    titleRw: 'Umwobo ufunguka',
    look: 'The crust began to pull apart along the Albertine Rift, on the western side. A long trough dropped down. Water later gathered there and became Lake Kivu. The land beside the trough rose, and rivers cut the plateau into steep hills. This is how the “land of a thousand hills” got its shape.',
    lookRw: 'Ikibumbe cyatangiye gutandukana ku mwobo wa Albertine, mu burengerazuba. Umwobo muremure wamanutse. Amazi yaje ahateranira, akaba ikiyaga cya Kivu. Ubutaka buturanye n’umwobo bwazamutse, inzuzi zikacukura ikidumburwa zigaca imisozi iremereye. Ni ko “igihugu cy’imisozi igihumbi” cyagize ishusho yacyo.',
    remains: 'Lake Kivu sits in that trough. The steep hills are the plateau after the rivers cut it.',
    remainsRw: 'Ikiyaga cya Kivu kiri muri uwo mwobo. Imisozi iremereye ni ikidumburwa nyuma y’uko inzuzi zigicukura.',
    check: 'Lake Kivu is on which side of Rwanda, and why is it there?',
    checkRw: 'Ikiyaga cya Kivu kiri ku ruhe ruhande rwa Rwanda, kandi kuki kiri ho?',
    answer: 'The west. The Albertine Rift dropped a trough there, and the lake filled it.',
    answerRw: 'Iburengerazuba. Umwobo wa Albertine wamanuye umwobo, ikiyaga kikawuzura.',
  },
  {
    id: 'volcanoes',
    age: 'The last few hundred thousand years',
    ageRw: 'Ibi bihumbi magana y’imyaka',
    title: 'The volcanoes grow',
    titleRw: 'Ibirunga birakura',
    look: 'The hills and the lake basin were already there. In the north, the Virunga volcanoes grew on the rift. Some of them are still active. Lava built new cones and covered older ground. The rest of the country stayed a river-cut highland, not a field of volcanoes.',
    lookRw: 'Imisozi n’umwobo w’ikiyaga byari bihari. Mu majyaruguru, ibirunga bya Virunga byakutse ku mwobo. Bimwe biracyakora. Lava yubakiye ututwe dushya ikwirakwiza ubutaka bwa kera. Ibindi bigihugu byagumye ari ikidumburwa gicukuwe n’inzuzi, si ubutaka bw’ibirunga byose.',
    remains: 'The Virunga volcanoes in the north, including active ones such as Nyiragongo and Nyamuragira across the border region.',
    remainsRw: 'Ibirunga bya Virunga mu majyaruguru, harimo ibiracyakora nka Nyiragongo na Nyamuragira mu karere k’umupaka.',
    check: 'Are the thousand hills themselves volcanoes?',
    checkRw: 'Imisozi igihumbi ni ibirunga?',
    answer: 'No. Most of them are pieces of an old plateau that rivers cut. The volcanoes are the cones in the north.',
    answerRw: 'Oya. Ibyinshi ni ibice by’ikidumburwa cya kera inzuzi zacukuye. Ibirunga ni ututwe tw’amajyaruguru.',
  },
  {
    id: 'today',
    age: 'The land on the map',
    ageRw: 'Ubutaka buri ku ikarita',
    title: 'Today',
    titleRw: 'Uyu munsi',
    look: 'A high plateau of steep hills, Lake Kivu in the western rift, and the Virunga volcanoes in the north. A divide sends some rivers west into the Congo basin and others east toward the Nile. People farm the steep slopes.',
    lookRw: 'Ikidumburwa kirebure cy’imisozi iremereye, ikiyaga cya Kivu mu mwobo w’iburengerazuba, n’ibirunga bya Virunga mu majyaruguru. Umupaka w’amazi wohereza zimwe inzuzi iburengerazuba mu kibaya cya Kongo, izindi zijya iburasirazuba ku Nilu. Abantu bahingira ku misozi iremereye.',
    remains: 'Everything in this picture is still here. The map below is this same land, drawn as provinces, districts, and sectors.',
    remainsRw: 'Ibyose biri muri iki gishushanyo biracyahari. Ikarita iri hepfo ni ubwo butaka, bushushanyijwe nk’intara, uturere, n’imirenge.',
    check: 'A raindrop that falls on the Congo–Nile divide can leave Rwanda in two different directions. What decides which way?',
    checkRw: 'Itonde ry’imvura rigwa ku mupaka wa Kongo na Nilu rishobora kuva mu Rwanda mu nzira ebyiri. Ni iki kigira uruhare?',
    answer: 'Which side of the divide it falls on. West of the divide, rivers run toward the Congo. East of it, they run toward the Nile.',
    answerRw: 'Uruhande rw’umupaka iriguyeho. Iburengerazuba bw’umupaka, inzuzi zijya Kongo. Iburasirazuba, zijya ku Nilu.',
  },
]

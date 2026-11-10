// School geography of Rwanda: provinces, districts, and lesson cards.
// The map still uses the real boundaries. These notes are for class, not for tourists.
// Kinyarwanda lesson text is a machine draft and needs native-speaker review.

export type ProvinceId = 'kigali' | 'northern' | 'southern' | 'eastern' | 'western'

export type LessonLevel = 'primary' | 'secondary'

export type LessonTopic = 'place' | 'relief' | 'climate' | 'water' | 'administration' | 'livelihoods' | 'ecosystems'

export interface Province {
  id: ProvinceId
  name: string
  nameRw: string
  color: string
  capital: string
  districts: string[]
  about: string
  aboutRw: string
  learn: string
  learnRw: string
}

export interface Lesson {
  id: string
  level: LessonLevel
  topic: LessonTopic
  province: ProvinceId | 'national'
  district: string | null
  title: string
  titleRw: string
  text: string
  textRw: string
  check: string
  checkRw: string
  answer: string
  answerRw: string
}

export const lessonTopics: LessonTopic[] = [
  'place',
  'relief',
  'climate',
  'water',
  'administration',
  'livelihoods',
  'ecosystems',
]

export const provinces: Province[] = [
  {
    id: 'kigali',
    name: 'Kigali City',
    nameRw: 'Umujyi wa Kigali',
    color: '#5eead4',
    capital: 'Kigali',
    districts: ['Nyarugenge', 'Gasabo', 'Kicukiro'],
    about:
      'The capital sits on hills in the centre of the country. It is the seat of government and the main centre for services, roads, and schools.',
    aboutRw:
      'Umurwa mukuru uri ku misozi yo hagati mu gihugu. Ni ho guverinoma ibarizwa, kandi ni ho serivisi, imihanda, n’amashuri bikomatanya.',
    learn: 'Name its three districts and say why a capital on hills is different from a farming district.',
    learnRw: 'Vuga uturere twayo dutatu, usobanure icyo umurwa mukuru utandukaniye n’akarere k’ubuhinzi.',
  },
  {
    id: 'northern',
    name: 'Northern Province',
    nameRw: 'Intara y’Amajyaruguru',
    color: '#a78bfa',
    capital: 'Musanze',
    districts: ['Musanze', 'Burera', 'Gakenke', 'Gicumbi', 'Rulindo'],
    about:
      'The highest land in Rwanda is here: the Virunga volcanoes. The climate is cool, so Irish potatoes and tea grow well. Lakes Burera and Ruhondo sit below the volcanoes.',
    aboutRw:
      'Ahantu hejuru cyane mu Rwanda hari hano: ibirunga bya Virunga. Ikirere kirakonje, ni yo mpamvu ibirayi n’icyayi bikura neza. Ikiyaga cya Burera na Ruhondo biri munsi y’ibirunga.',
    learn: 'Name the capital, the main lakes, and one crop that fits the cool highland climate.',
    learnRw: 'Vuga umurwa mukuru, ibiyaga bikomeye, n’igihingwa kimwe kijyanye n’ikirere gikonje cy’imisozi.',
  },
  {
    id: 'southern',
    name: 'Southern Province',
    nameRw: 'Intara y’Amajyepfo',
    color: '#f5a524',
    capital: 'Huye',
    districts: ['Huye', 'Nyanza', 'Gisagara', 'Nyaruguru', 'Nyamagabe', 'Ruhango', 'Muhanga', 'Kamonyi'],
    about:
      'Huye is an education centre. Nyanza was a royal capital, so history lessons often start here. Nyungwe forest, in the southwest, is a rainforest and a water source.',
    aboutRw:
      'Huye ni ikigo cy’uburezi. Nyanza yari umurwa w’abami, ni yo mpamvu amasomo y’amateka akunda gutangirira hano. Ishyamba rya Nyungwe, mu majyepfo ashyira uburengerazuba, ni ishyamba ry’imvura n’isoko y’amazi.',
    learn: 'Link one historical place and one physical feature to this province.',
    learnRw: 'Huza ahantu hamwe h’amateka n’ikintu kimwe cy’imiterere y’ubutaka n’iyi ntara.',
  },
  {
    id: 'eastern',
    name: 'Eastern Province',
    nameRw: 'Intara y’Iburasirazuba',
    color: '#f472b6',
    capital: 'Rwamagana',
    districts: ['Rwamagana', 'Nyagatare', 'Gatsibo', 'Kayonza', 'Kirehe', 'Ngoma', 'Bugesera'],
    about:
      'This is the lower, warmer, and drier side of Rwanda. Savanna, lakes, and cattle keeping are the patterns to study. The Akagera River forms part of the border with Tanzania.',
    aboutRw:
      'Iyi ni ruhande rwa hasi, ruhuje ubushyuhe, kandi rwumye kurusha ibindi. Isavana, ibiyaga, n’ubworozi ni ibyo kwiga. Uruzi rwa Akagera rugize umupaka n’Ubutanzania.',
    learn: 'Compare the rainfall and the vegetation here with the volcanoes in the north.',
    learnRw: 'Gereranya imvura n’ibimera by’hano n’ibirunga by’amajyaruguru.',
  },
  {
    id: 'western',
    name: 'Western Province',
    nameRw: 'Intara y’Iburengerazuba',
    color: '#60a5fa',
    capital: 'Rubavu',
    districts: ['Rubavu', 'Rutsiro', 'Karongi', 'Nyamasheke', 'Rusizi', 'Ngororero', 'Nyabihu'],
    about:
      'Lake Kivu lies on the border with the Democratic Republic of the Congo. The Congo–Nile divide runs through this highland, so some rivers flow west to the Congo and others east toward the Nile.',
    aboutRw:
      'Ikiyaga cya Kivu kiri ku mupaka n’Repubulika Iharanira Demokarasi ya Congo. Icyicamugongo cya Congo na Nile kica muri iyi misozi, ni yo mpamvu zimwe mu nzi zijeza iburengerazuba mu Congo, izindi zikajya iburasirazuba zikerekeza Nile.',
    learn: 'Explain what the Congo–Nile divide does to the direction of rivers.',
    learnRw: 'Sobanura icyo icyicamugongo cya Congo na Nile gikora ku cyerekezo cy’inzuzi.',
  },
]

export const lessons: Lesson[] = [
  {
    id: 'where',
    level: 'primary',
    topic: 'place',
    province: 'national',
    district: null,
    title: 'Where is Rwanda?',
    titleRw: 'Rwanda iherereye he?',
    text: 'Rwanda is a small, landlocked country in East Africa. Uganda is to the north, Tanzania to the east, Burundi to the south, and the Democratic Republic of the Congo to the west. There is no sea coast, so people and goods move by road and through the ports on Lake Kivu. The capital is Kigali.',
    textRw: 'Rwanda ni igihugu gito, kidafite inyanja, kiri mu burasirazuba bw’Afurika. Uganda iri mu majyaruguru, Ubutanzania mu burasirazuba, Uburundi mu majyepfo, Repubulika Iharanira Demokarasi ya Congo mu burengerazuba. Nta nyanja gifite, abantu n’ibicuruzwa banyura mu mihanda no mu miyoboro yo ku Kivu. Umurwa mukuru ni Kigali.',
    check: 'Which country is Rwanda’s northern neighbour?',
    checkRw: 'Ni ikihe gihugu kiri mu majyaruguru ya Rwanda?',
    answer: 'Uganda.',
    answerRw: 'Uganda.',
  },
  {
    id: 'admin',
    level: 'secondary',
    topic: 'administration',
    province: 'national',
    district: null,
    title: 'How the country is divided',
    titleRw: 'Uko igihugu kigabanyijemo',
    text: 'For school you should know four levels. A province is an intara: there are 5. A district is an akarere: there are 30. A sector is an umurenge: there are 416. Below that are cells (utugari) and villages (imidugudu). Use the map: choose a province, then a district, then a sector, and watch that sector light up.',
    textRw: 'Mu isomo ugomba kumenya intambwe enye. Intara ni 5. Akarere ni 30. Umurenge ni 416. Hasi y’ibyo hari utugari n’imidugudu. Koresha ikarita: hitamo intara, hanyuma akarere, hanyuma umurenge, urebe uwo murenge urabagirana.',
    check: 'What is the Kinyarwanda word for a sector?',
    checkRw: 'Umurenge ni iki mu Cyongereza?',
    answer: 'Umurenge. The English school word is sector.',
    answerRw: 'Ni sector. Mu Kinyarwanda ni umurenge.',
  },
  {
    id: 'basins',
    level: 'secondary',
    topic: 'water',
    province: 'national',
    district: null,
    title: 'Two river basins',
    titleRw: 'Imigezi ibiri',
    text: 'A divide called the Congo–Nile crest separates two drainage basins. East of it, rivers such as the Nyabarongo join the Akagera and the water eventually reaches the Nile. West of it, water flows to Lake Kivu and the Rusizi, toward the Congo River. Most of Rwanda is in the Nile basin.',
    textRw: 'Icyicamugongo cya Congo na Nile gitandukanya imigezi ibiri. Iburasirazuba bwacyo, inzuzi nka Nyabarongo zinjira muri Akagera, amazi akagera muri Nile. Iburengerazuba, amazi ajya mu Kivu no mu Rusizi, akerekeza uruzi rwa Congo. Agace kanini ka Rwanda kari mu mugezi wa Nile.',
    check: 'Which basin does the Akagera belong to?',
    checkRw: 'Akagera iri mu muhe w’iki?',
    answer: 'The Nile basin.',
    answerRw: 'Umugezi wa Nile.',
  },
  {
    id: 'climate',
    level: 'primary',
    topic: 'climate',
    province: 'national',
    district: null,
    title: 'Why the climate changes with height',
    titleRw: 'Impamvu ikirere gihinduka uko ujya hejuru',
    text: 'Rwanda is near the equator, but much of it is highland, so it is cooler than a lowland at the same latitude. Rain comes in seasons rather than all year. The east is warmer and drier. The volcanoes and the Congo–Nile crest are cooler and wetter. When you read a climate map, always ask: how high is this place?',
    textRw: 'Rwanda iri hafi y’umurongo ugabanya isi, ariko agace kanini ni imisozi, ni yo mpamvu hakonje kurusha ahantu hashi hafi y’uwo murongo. Imvura igwa mu bihe, ntabwo igwa umwaka wose. Iburasirazuba burashyuha kandi burumye. Ibirunga n’icyicamugongo cya Congo na Nile bikonje kandi bivura cyane. Iyo usoma ikarita y’ikirere, banza wibaze: aha hari hejuru gute?',
    check: 'Why is a hill town often cooler than a lowland at the same latitude?',
    checkRw: 'Kuki umujyi uri ku musozi ukunda gukonja kurusha ahantu hashi hafi y’umurongo umwe?',
    answer: 'Because temperature falls as altitude rises.',
    answerRw: 'Kuko ubushyuhe bugenda bugabanuka uko ujya hejuru.',
  },
  {
    id: 'relief',
    level: 'secondary',
    topic: 'relief',
    province: 'national',
    district: null,
    title: 'The shape of the land',
    titleRw: 'Imiterere y’ubutaka',
    text: 'Rwanda is often called the land of a thousand hills. The highest peaks are the Virunga volcanoes in the north. Karisimbi is the highest. A long highland crest runs down the west. The east opens into a lower plateau and savanna. Relief controls climate, rivers, soils, and what farmers can grow.',
    textRw: 'Rwanda ikunze kwitwa igihugu cy’imisozi igihumbi. Impinga ndende ni ibirunga bya Virunga mu majyaruguru. Karisimbi ni yo ndende kurusha izindi. Icyicamugongo kirekire cy’imisozi kica mu burengerazuba. Iburasirazuba bufunguka mu rusozi rwa hasi n’isavana. Imiterere y’ubutaka igena ikirere, inzuzi, ubutaka, n’icyo abahinzi bashobora guhinga.',
    check: 'Where is Karisimbi, and why does that matter for relief?',
    checkRw: 'Karisimbi iherereye he, kandi kubera iki iby’imiterere y’ubutaka?',
    answer: 'In the Virunga chain, Northern Province. It is Rwanda’s highest peak.',
    answerRw: 'Mu birunga bya Virunga, Intara y’Amajyaruguru. Ni yo mpinga ndende ya Rwanda.',
  },
  {
    id: 'kigali-districts',
    level: 'primary',
    topic: 'administration',
    province: 'kigali',
    district: null,
    title: 'Kigali’s three districts',
    titleRw: 'Uturere dutatu twa Kigali',
    text: 'Kigali City is one province made of three districts: Nyarugenge, Gasabo, and Kicukiro. Nyarugenge holds much of the old commercial centre. Gasabo is the largest and reaches into higher neighbourhoods. Kicukiro lies toward the south-east of the city. On the map, choose Kigali, then each district, and count the sectors inside it.',
    textRw: 'Umujyi wa Kigali ni intara imwe igizwe n’uturere dutatu: Nyarugenge, Gasabo, na Kicukiro. Nyarugenge ifite agace kanini k’ubucuruzi bwa kera. Gasabo ni wo munini, ugera no mu migoti miremire. Kicukiro iri iburasirazuba bw’amajyepfo y’umujyi. Ku ikarita, hitamo Kigali, hanyuma buri karere, ubare imirenge irimo.',
    check: 'How many districts does Kigali City have, and what are they?',
    checkRw: 'Umujyi wa Kigali ufite uturere tungahe, ni izihe?',
    answer: 'Three: Nyarugenge, Gasabo, and Kicukiro.',
    answerRw: 'Utatu: Nyarugenge, Gasabo, na Kicukiro.',
  },
  {
    id: 'kigali-urban',
    level: 'secondary',
    topic: 'livelihoods',
    province: 'kigali',
    district: null,
    title: 'A capital and a farming district',
    titleRw: 'Umurwa mukuru n’akarere k’ubuhinzi',
    text: 'Most Rwandans still farm, but Kigali’s work is different: administration, trade, transport, schools, and services. A geography answer should say both what people do and why the site matters. Kigali grew on hills near the centre of the road network, which makes it a meeting point for the other four provinces.',
    textRw: 'Abanyarwanda benshi baracyahinga, ariko akazi ka Kigali katandukanye: imiyoborere, ubucuruzi, ingendo, amashuri, na serivisi. Igisubizo cya jeografi kigomba kuvuga icyo abantu bakora n’impamvu ahantu hahari. Kigali yakuriye ku misozi hafi y’hagati h’imihanda, bigatuma ihurira n’izindi ntara enye.',
    check: 'Give one way work in Kigali differs from work in a rural district.',
    checkRw: 'Tanga umugero umwe w’uko akazi ka Kigali katandukanye n’ak’akarere k’icyaro.',
    answer: 'Kigali is dominated by services and administration; a rural district is dominated by farming.',
    answerRw: 'Kigali iyobowe na serivisi n’imiyoborere; akarere k’icyaro kayobowe n’ubuhinzi.',
  },
  {
    id: 'north-primary',
    level: 'primary',
    topic: 'livelihoods',
    province: 'northern',
    district: null,
    title: 'Crops of the cool north',
    titleRw: 'Ibihingwa by’amajyaruguru akonje',
    text: 'Musanze is the provincial capital. High altitude makes the nights cool. Farmers grow Irish potatoes, and tea grows on the wet hills. Lakes Burera and Ruhondo are easy to find once you open the Northern Province on the map and look near Musanze and Burera.',
    textRw: 'Musanze ni umurwa mukuru w’intara. Kuba hejuru bituma nijoro ikonja. Abahinzi bahinga ibirayi, icyayi gikura ku misozi ivura. Ikiyaga cya Burera na Ruhondo biroroha kubona iyo ufunguye Intara y’Amajyaruguru ukareba hafi ya Musanze na Burera.',
    check: 'Name one crop that suits the cool northern highlands.',
    checkRw: 'Vuga igihingwa kimwe kijyanye n’imisozi ikonje y’amajyaruguru.',
    answer: 'Irish potatoes, or tea.',
    answerRw: 'Ibirayi, cyangwa icyayi.',
  },
  {
    id: 'volcanoes',
    level: 'secondary',
    topic: 'ecosystems',
    province: 'northern',
    district: 'Musanze',
    title: 'The Virunga volcanoes as a study site',
    titleRw: 'Ibirunga bya Virunga nk’ahantu ho kwiga',
    text: 'Five volcanoes of the Virunga chain stand in this border region: Muhabura, Gahinga, Sabyinyo, Bisoke, and Karisimbi. Volcanoes National Park is montane forest. In class, study it as a habitat and a water catchment, and as a volcanic hazard, not as a holiday brochure. The soils are fertile, which is why the farmland around the park is densely settled.',
    textRw: 'Ibirunga bitanu bya Virunga bihagarara kuri uyu mupaka: Muhabura, Gahinga, Sabyinyo, Bisoke, na Karisimbi. Pariki y’Ibirunga ni ishyamba ry’imisozi miremire. Mu ishuri, yige nk’ahantu nyabuzima n’isoko y’amazi, kandi nk’impanuka y’ibirunga, ntabwo ari inyandiko y’ubukerarugendo. Ubutaka burumbuka, ni yo mpamvu ubuhinzi buteganye na pariki bwuzuye abantu.',
    check: 'Name two Virunga volcanoes a student should be able to place.',
    checkRw: 'Vuga ibirunga bibiri bya Virunga umunyeshuri agomba kumenya aho biri.',
    answer: 'Any two of Muhabura, Gahinga, Sabyinyo, Bisoke, and Karisimbi.',
    answerRw: 'Ibyo ari byo byose bibiri muri Muhabura, Gahinga, Sabyinyo, Bisoke, na Karisimbi.',
  },
  {
    id: 'south-history',
    level: 'primary',
    topic: 'place',
    province: 'southern',
    district: 'Nyanza',
    title: 'Nyanza in a history lesson',
    titleRw: 'Nyanza mu isomo ry’amateka',
    text: 'Nyanza District was the site of a royal capital. Geography and history meet here: the place is in the Southern Province, whose capital today is Huye, not Nyanza. When a question says “capital”, check whether it means the old royal seat or the present provincial capital.',
    textRw: 'Akarere ka Nyanza ni ho hari umurwa w’abami. Jeografi n’amateka bihurira hano: ahantu kari mu Ntara y’Amajyepfo, umurwa mukuru w’uyu munsi ni Huye, si Nyanza. Iyo ikibazo kivuga “umurwa mukuru”, reba niba kivuga icyicaro cya kera cy’abami cyangwa umurwa mukuru w’intara w’uyu munsi.',
    check: 'What is the capital of the Southern Province today?',
    checkRw: 'Umurwa mukuru w’Intara y’Amajyepfo w’uyu munsi ni uwuhe?',
    answer: 'Huye.',
    answerRw: 'Huye.',
  },
  {
    id: 'nyungwe',
    level: 'secondary',
    topic: 'ecosystems',
    province: 'southern',
    district: 'Nyamagabe',
    title: 'Nyungwe as a water tower',
    titleRw: 'Nyungwe nk’isoko y’amazi',
    text: 'Nyungwe is a montane rainforest on the Congo–Nile divide. Rain caught by the forest feeds rivers on both sides of the crest. That is why a biology class and a geography class study the same forest: it is a habitat and a watershed. Protecting the trees protects the rivers downstream.',
    textRw: 'Nyungwe ni ishyamba ry’imvura ry’imisozi ku cyicamugongo cya Congo na Nile. Imvura y’ishyamba yongera amazi y’inzuzi zo ku mpande zombi z’icyicamugongo. Ni yo mpamvu isomo ry’ibinyabuzima n’iry’ubumenyi bw’isi byiga ishyamba rimwe: ni ahantu nyabuzima kandi ni isoko y’amazi. Kurinda ibiti ni kurinda inzuzi zo munsi.',
    check: 'Why can one forest supply rivers in two basins?',
    checkRw: 'Kuki ishyamba rimwe rishobora kugaburira inzuzi z’imigezi ibiri?',
    answer: 'Because it stands on the divide, so rain runs off both ways.',
    answerRw: 'Kuko ri ku cyicamugongo, imvura ikoroga iburyo n’ibumoso.',
  },
  {
    id: 'east-savanna',
    level: 'primary',
    topic: 'climate',
    province: 'eastern',
    district: null,
    title: 'The drier east',
    titleRw: 'Iburasirazuba ryumye',
    text: 'The Eastern Province is lower than the volcanoes, so it is warmer, and it receives less rain. The vegetation opens into savanna. Cattle keeping is more important here than tea. Rwamagana is the provincial capital. Akagera National Park, on the Tanzania border, is the place to study savanna wildlife in class.',
    textRw: 'Intara y’Iburasirazuba iri hasi kurusha ibirunga, ni yo mpamvu irashyuha, kandi imvura iragabanuka. Ibimera bifunguka biga isavana. Ubworozi bw’inka burakomeye hano kurusha icyayi. Rwamagana ni umurwa mukuru w’intara. Pariki ya Akagera, ku mupaka w’Ubutanzania, ni ho kwiga inyamaswa z’isavana mu ishuri.',
    check: 'Is the east wetter or drier than the northern volcanoes?',
    checkRw: 'Iburasirazuba ryumye cyangwa ryuzuye imvura kurusha ibirunga by’amajyaruguru?',
    answer: 'Drier, and warmer, because it is lower and farther from the wet crest.',
    answerRw: 'Ryumye, kandi rushyuha, kuko riri hasi kandi riri kure y’icyicamugongo kivura.',
  },
  {
    id: 'akagera',
    level: 'secondary',
    topic: 'water',
    province: 'eastern',
    district: 'Kayonza',
    title: 'The Akagera and the border',
    titleRw: 'Akagera n’umupaka',
    text: 'The Akagera River drains much of eastern Rwanda and forms part of the international border. Lakes and wetlands in this province store water and support a savanna ecosystem. A good answer names the river, the basin (Nile), and one human use, such as cattle or fishing, without turning the park into a tourist advert.',
    textRw: 'Uruzi rwa Akagera rwohereza amazi menshi y’iburasirazuba bwa Rwanda, kandi rugize umupaka mpuzamahanga. Ibiyaga n’ibishanga by’iyi ntara bibika amazi kandi bishyigikira urusobe rw’isavana. Igisubizo cyiza kivuga uruzi, umugezi (Nile), n’ikoreshwa ry’abantu kimwe, nk’ubworozi cyangwa uburobyi, utihindura pariki iyamamaza ry’abakerarugendo.',
    check: 'Which sea does water from the Akagera eventually aim for, through the Nile?',
    checkRw: 'Ni iyihe nyanja amazi ya Akagera agera, unyuze muri Nile?',
    answer: 'The Mediterranean Sea, because the Nile flows north to it.',
    answerRw: 'Inyanja ya Mediterane, kuko Nile yerekeza amajyaruguru ikagera yo.',
  },
  {
    id: 'kivu',
    level: 'primary',
    topic: 'water',
    province: 'western',
    district: 'Rubavu',
    title: 'Lake Kivu on the border',
    titleRw: 'Ikiyaga cya Kivu ku mupaka',
    text: 'Rubavu is the capital of the Western Province and sits on Lake Kivu. The lake is shared with the Democratic Republic of the Congo. The town on the Congolese shore is Goma. In a map test, Rubavu should be placed in the north-west, on the lake, not in the east.',
    textRw: 'Rubavu ni umurwa mukuru w’Intara y’Iburengerazuba, iri ku Kivu. Ikiyaga kigabanyijwe n’Repubulika Iharanira Demokarasi ya Congo. Umujyi uri ku nkombe ya Congo ni Goma. Mu ikizamini cy’ikarita, Rubavu igomba kuba mu majyaruguru ashyira uburengerazuba, ku kiyaga, si mu burasirazuba.',
    check: 'Which lake is Rubavu on, and which country is across the water?',
    checkRw: 'Rubavu iri ku kihe kiyaga, ni ikihe gihugu kiri hakurya y’amazi?',
    answer: 'Lake Kivu. The Democratic Republic of the Congo is across the lake.',
    answerRw: 'Ikiyaga cya Kivu. Repubulika Iharanira Demokarasi ya Congo iri hakurya.',
  },
  {
    id: 'divide',
    level: 'secondary',
    topic: 'relief',
    province: 'western',
    district: null,
    title: 'Reading the Congo–Nile divide',
    titleRw: 'Gusoma icyicamugongo cya Congo na Nile',
    text: 'Stand on the crest in your mind. Rain falling on the western slope runs toward Lake Kivu and the Rusizi, into the Congo basin. Rain on the eastern slope runs toward the Nyabarongo and the Nile basin. Tea and coffee grow on these wet hills. The divide is a relief feature that explains both drainage and farming.',
    textRw: 'Hagarara ku cyicamugongo mu mutwe. Imvura igwa ku ruhande rw’iburengerazuba yerekeza Kivu na Rusizi, mu mugezi wa Congo. Imvura yo ku ruhande rw’iburasirazuba yerekeza Nyabarongo no mu mugezi wa Nile. Icyayi n’ikawa bikura kuri iyi misozi ivura. Icyicamugongo ni imiterere y’ubutaka isobanura imiyoboro y’amazi n’ubuhinzi.',
    check: 'A river west of the divide flows toward which basin?',
    checkRw: 'Uruzi ruri iburengerazuba bw’icyicamugongo rwerekeza mu muhe ki?',
    answer: 'The Congo basin.',
    answerRw: 'Umugezi wa Congo.',
  },
]

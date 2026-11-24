import type { Passage } from '../passages'
import { note } from './note'

/** Tutor notes for the biology labs. */
export const biologyLabNotes: Passage[] = [
  note(
    'biology',
    'What a school microscope can show',
    'Icyo mikiroskopi y’ishuri yerekana',
    'A 10× eyepiece times a 4×, 10× or 40× objective gives 40×, 100× or 400×. The bright circle is about 4.5 mm across at 40× and about 0.45 mm at 400×. An onion cell, about 250 µm, is easy to see. A red blood cell is about 7.5 µm and shows up at 400×. A bacterium is about 2 µm and is only a speck at 400×.',
    'Ijisho rya 10× rigwiza objektive ya 4×, 10× cyangwa 40× bitanga 40×, 100× cyangwa 400×. Uruziga rumeze rufite hafi 4.5 mm kuri 40× na hafi 0.45 mm kuri 400×. Selile y’igitunguru, hafi 250 µm, yoroshye kubona. Ubututu butukura bwa maraso bufite hafi 7.5 µm, bukagaragara kuri 400×. Bagiteri ifite hafi 2 µm, ikaba akadomo gusa kuri 400×.',
    'Why can onion cells be seen at 40× when red blood cells cannot?',
    'Kuki selile z’igitunguru ziboneka kuri 40× mu gihe ubututu butukura butaboneka?',
    ['microscope', 'magnification', 'bacterium', 'mikiroskopi', 'bagiteri'],
  ),
  note(
    'biology',
    'DNA base pairs',
    'Amakosa ya DNA',
    'In DNA, A pairs with T and G pairs with C. A and T share two hydrogen bonds. G and C share three, so that pair holds more tightly. The paired strand runs in the opposite direction. A with U is RNA, not this DNA model.',
    'Muri DNA, A ihura na T, G ihura na C. A na T basangira amakosa abiri ya hidrojeni. G na C basangira atatu, bityo ako gakosa gafatana kurushaho. Umurongo wawuhuje ugenda mu nzira itandukanye. A na U ni RNA, si iyi DNA.',
    'What pairs with guanine, and how many hydrogen bonds hold it?',
    'Ni iki gihura na guanine, kandi ni amakosa angahe ya hidrojeni ayifatisha?',
    ['dna', 'adenine', 'thymine', 'guanine', 'cytosine', 'base pair'],
  ),
  note(
    'biology',
    'A one-gene cross',
    'Ivange ry’igeni rimwe',
    'In these pea traits the capital letter is dominant. YY and Yy are both yellow. Only yy is green. Two heterozygous parents, Yy and Yy, give four equally likely outcomes: YY, Yy, Yy and yy. Three of the four look yellow and one looks green.',
    'Muri izi ngero z’amashaza inyuguti nkuru ni yo itsinda. YY na Yy zombi ni umuhondo. Ni yy gusa ari icyatsi. Ababyeyi babiri ba heterozigoti, Yy na Yy, batanga ibisubizo bine bifite amahirwe angana: YY, Yy, Yy na yy. Bitatu muri bine bisa umuhondo, kimwe kigasa icyatsi.',
    'What fraction of the offspring of Yy and Yy are green?',
    'Ni ikihe kigabane cy’imbuto za Yy na Yy kigira icyatsi?',
    ['punnett', 'allele', 'dominant', 'heterozygous', 'genetics', 'imyororokere'],
  ),
  note(
    'biology',
    'The heartbeat and digestion',
    'Kugenda kw’umutima no gusya',
    'Both sides of the heart beat together. The right side pumps blood to the lungs. The left side pumps oxygenated blood to the body. At rest a beat moves about 70 mL. At 75 beats a minute that is about 5.25 litres. Starch digestion starts in the mouth with amylase, pauses in the stomach, and finishes in the small intestine. Protein starts in the stomach. Fat is mainly broken down in the small intestine, with bile and lipase. The large intestine takes back water.',
    'Impande zombi z’umutima zigenda hamwe. Iburyo bipompa amaraso mu bihaha. Ibumoso bipompa amaraso afite okisijeni mu mubiri. Igihe umutima uhuriyemo, buri nshuro itwara hafi 70 mL. Kuri inshuro 75 mu munota ni hafi litiro 5.25. Gusya sitashi gutangira mu munwa na amilaze, kugahagarara mu gifu, gukarangira mu mara mato. Poroteyine itangira mu gifu. Amavuta aseswa cyane mu mara mato, na bile na lipase. Amara manini agarura amazi.',
    'Which side of the heart sends blood to the lungs?',
    'Ni iyihe ruhande rw’umutima rwohereza amaraso mu bihaha?',
    ['heart', 'ventricle', 'digestion', 'amylase', 'starch', 'umutima', 'igifu', 'sitashi'],
  ),
  note(
    'biology',
    'Preventing illness',
    'Kwirinda uburwayi',
    'Soap before eating and after the toilet removes many diarrhoea germs. Clear river water can still hold germs, so it needs boiling, a proper filter, or treatment. Malaria is carried by night-biting mosquitoes. A treated bed net prevents bites. A fever needs a clinic test the same day, because the net does not cure an illness that has started. A vaccine trains the immune system against particular germs, not against every disease. HIV is not spread by hugging, sharing cups, or mosquitoes. A health-centre test is how a person knows, and medicine lets people with HIV live long healthy lives. This is classroom information, not a diagnosis.',
    'Isabune mbere yo kurya no nyuma yo kujya mu rusaku ikura mikorobi nyinshi y’impiswi. Amazi y’uruzi asukuye ashobora kugira mikorobi, bityo akeneye gutekwa, akayunguruzo keza, cyangwa kuvurwa. Malariya itwarwa n’umubu ukubya nijoro. Agakingirizo gafite umuti karinda uburyo. Umuriro ukeneye ikizamini ku kigo nderabuzima uwo munsi, kuko agakingirizo kadavura indwara yatangiye. Urukingo rwigisha ubudahangarwa kurwanya mikorobi zihariye, si indwara zose. HIV ntandurwa no guhobana, gusangira igikombe, cyangwa umubu. Ikizamini ku kigo nderabuzima ni ryo ryerekana, kandi umuti utuma abantu bafite HIV baba igihe kirekire bari bazima. Ibi ni iby’ishuri, si isuzuma.',
    'Does a bed net cure a fever that has already started?',
    'Agakingirizo kavura umuriro watangiye?',
    ['malaria', 'vaccine', 'handwashing', 'hiv', 'malariya', 'urukingo', 'isabune'],
  ),
]

/** Lower-case words that mark a question as biology, added to the tutor's subject check. */
export const biologyAnchors: string[] = [
  'microscope',
  'magnification',
  'punnett',
  'allele',
  'amylase',
  'malaria',
  'vaccine',
  'handwashing',
  'mikiroskopi',
  'malariya',
  'urukingo',
]

import type { SystemKey } from './bodySystems'

export interface BioBlock {
  name: string
  purpose: string
  cycle: string[]
  dependencies: string[]
}

export interface BioSystemText extends BioBlock {
  organs: Record<string, BioBlock>
}

const block = (name: string, purpose: string, cycle: string[], dependencies: string[]): BioBlock => ({
  name,
  purpose,
  cycle,
  dependencies,
})

/** Machine-drafted Kinyarwanda for the biology panel. The site banner asks a native speaker to review it. */
export const BIOLOGY_RW: Record<SystemKey, BioSystemText> = {
  cardiovascular: {
    ...block(
      'Umuhuriro w’amaraso',
      'Umuhuriro w’amaraso utwara amaraso, oksijeni, n’ibiribwa mu mubiri wose.',
      [
        'Umutima utera, ukohereza amaraso y’oksigijeni mu mubiri.',
        'Amaraso asubira mu mutima nyuma yo gutanga oksijeni.',
        'Umutima utera kandi, kandi uruziga rurakomeza.',
      ],
      [
        '<strong>Ubuhumekero:</strong> Ibihaha bitanga oksijeni amaraso atwara.',
        '<strong>Ibiribwa:</strong> Amara atanga ibiribwa amaraso ajyana mu mubiri.',
      ],
    ),
    organs: {
      heart: block('Umutima', 'Umutima ni imitsi ikomeye iteranya amaraso.', ['Umutima wuzura amaraso.', 'Umutima ukanda, ukohereza amaraso.', 'Umutima wongera kwuzura.'], ['<strong>Amaraso:</strong> Amaraso yose anyura mu mutima.']),
      aorta: block('Aorta', 'Aorta ni umuyoboro munini uva mu mutima ujya mu mubiri.', ['Amaraso ava mu mutima.', 'Aorta ayagabanya mu miyoboro mito.', 'Amaraso agera ku bibazo.'], ['<strong>Umutima:</strong> Aorta iva mu mutima.']),
      venaCava: block('Vena cava', 'Vena cava izana amaraso asubiye mu mutima.', ['Amaraso ava mu mubiri.', 'Vena cava ayakusanya.', 'Amaraso yinjira mu mutima.'], ['<strong>Umutima:</strong> Amaraso yinjira mu mutima.']),
    },
  },
  respiratory: {
    ...block(
      'Ubuhumekero',
      'Ubuhumekero buzana umwuka mu bihaha kugira ngo amaraso abone oksijeni.',
      ['Umuntu ahumeka umwuka.', 'Oksijeni yinjira mu maraso mu bihaha.', 'Umuntu asohora gaze ya CO2.'],
      ['<strong>Umuhuriro w’amaraso:</strong> Amaraso atwara oksijeni mu mubiri.'],
    ),
    organs: {
      trachea: block('Trachea', 'Trachea ni umuyoboro w’umwuka uva mu muhogo ujya mu bihaha.', ['Umwuka unyura.', 'Trachea igira amababi abiri.', 'Umwuka ugera mu bihaha.'], ['<strong>Ibihaha:</strong> Trachea ibihuza.']),
      lungRight: block('Ikihaha cy’iburyo', 'Ikihaha cy’iburyo cyakira umwuka kandi kitanga oksijeni ku maraso.', ['Umwuka winjira.', 'Oksijeni yinjira mu maraso.', 'CO2 isohoka.'], ['<strong>Umutima:</strong> Amaraso anyura mu kihaha.']),
      lungLeft: block('Ikihaha cy’ibumoso', 'Ikihaha cy’ibumoso gikora nk’icy’iburyo, ariko gifite umwanya muto kuko umutima uri hafi.', ['Umwuka winjira.', 'Oksijeni yinjira mu maraso.', 'CO2 isohoka.'], ['<strong>Umutima:</strong> Umutima utuye hafi y’iki kihaha.']),
    },
  },
  digestive: {
    ...block(
      'Ibiribwa',
      'Sisitemu y’ibiribwa itandukanya ibyo turya kugira ngo umubiri ubone ingufu.',
      ['Ibiryo binyura mu muhogo.', 'Inda itandukanya ibiryo.', 'Amara atanga ibiryo byatandukanijwe mu maraso.'],
      ['<strong>Amaraso:</strong> Atwara ibiribwa mu mubiri.'],
    ),
    organs: {
      esophagus: block('Esophagus', 'Esophagus ni umuyoboro uva mu muhogo ujya mu nda.', ['Umirisha.', 'Imitsi ikanda.', 'Ibiryo bigera mu nda.'], ['<strong>Inda:</strong> Esophagus ihura n’inda.']),
      stomach: block('Inda', 'Inda itandukanya ibiryo ikoresheje imitsi n’imiyoboro.', ['Ibiryo binjira.', 'Inda ibikanda.', 'Ibiryo bijya mu mara.'], ['<strong>Amara:</strong> Akira ibivuye mu nda.']),
      intestines: block('Amara', 'Amara atanga ibiryo byatandukanijwe mu maraso, akasohora ibisigaye.', ['Ibiryo binjira mu mara.', 'Ibiribwa byinjira mu maraso.', 'Ibisigaye bisohoka.'], ['<strong>Amaraso:</strong> Atwara ibiribwa.']),
    },
  },
  nervous: {
    ...block(
      'Sisitemu y’ubwongo',
      'Ubwongo n’imitsi byohereza ubutumwa bukurikiza ibyo umubiri ukora.',
      ['Ubwongo bukira amakuru.', 'Ubutumwa bumanuka mu rutirigongo.', 'Imitsi n’imikaya bikora.'],
      ['<strong>Amaraso:</strong> Atanga oksijeni ubwongo bukeneye.'],
    ),
    organs: {
      brain: block('Ubwongo', 'Ubwongo bukebera amakuru kandi bugategeka umubiri.', ['Ubwongo bukira.', 'Ubwongo bukebera.', 'Ubwongo bwohereza ubutumwa.'], ['<strong>Urutirigongo:</strong> Ruhuza ubwongo n’umubiri.']),
      spinalCord: block('Urutirigongo', 'Urutirigongo ruhuza ubwongo n’umubiri.', ['Ubutumwa bumanuka.', 'Urutirigongo rubugabanya.', 'Ubutumwa bugera ku mitsi.'], ['<strong>Ubwongo:</strong> Ni inkomoko y’ubutumwa bwinshi.']),
      peripheralNerves: block('Imitsi', 'Imitsi ihuza urutirigongo n’uruhu, imikaya, n’ibindi bice.', ['Imitsi ibona.', 'Ubutumwa bujya mu bwongo.', 'Ubwongo busubiza.'], ['<strong>Urutirigongo:</strong> Ni inzira nyamukuru.']),
    },
  },
  skeletal: {
    ...block(
      'Amagufwa',
      'Amagufwa ashigikira umubiri, arinda ibice by’imbere, kandi atuma dutambuka.',
      ['Amagufwa afata uburemere.', 'Imikaya ikurura amagufwa.', 'Amagufwa akomeza kwisana.'],
      ['<strong>Imikaya:</strong> Ikora ku magufwa kugira ngo dutambuke.'],
    ),
    organs: {
      skull: block('Agahanga', 'Agahanga karinda ubwongo.', ['Agahanga karinda.', 'Amatwi n’amaso afite umwanya.', 'Umunwa uhuza n’ibiribwa.'], ['<strong>Ubwongo:</strong> Burindwa n’agahanga.']),
      ribcage: block('Urubavu', 'Urubavu rurinda umutima n’ibihaha.', ['Urubavu rwaguka iyo uhumeka.', 'Rwongera kwikubya.', 'Rurinda ibice by’imbere.'], ['<strong>Ibihaha:</strong> Bifite umwanya mu rubavu.']),
      spine: block('Umugongo w’amagufwa', 'Umugongo w’amagufwa ushigikira umutwe n’umubiri.', ['Amagufwa ahurira.', 'Umutwe ushyigikirwa.', 'Umubiri ugumana uko uhagaze.'], ['<strong>Urutirigongo:</strong> Runyura mu magufwa.']),
      pelvis: block('Ikibuno', 'Ikibuno gishigikira inda n’ibice byo mu nda hasi.', ['Uburemere buva ku mugongo.', 'Ikibuno kibujyana mu maguru.', 'Imikaya ikurura ikibuno.'], ['<strong>Amara:</strong> Abitswe mu kibuno.']),
      longBones: block('Amagufwa maremare', 'Amagufwa y’amaboko n’amaguru ni inkoni zituma dutambuka kandi dukore.', ['Imikaya ikurura.', 'Ihuza rihinduka.', 'Amagufwa akomeza gukura mu bwana.'], ['<strong>Imikaya:</strong> Ikomeza ku magufwa.']),
    },
  },
  reproductive: {
    ...block(
      'Gukora urubyaro',
      'Iyi sisitemu ikora intanga zishobora gutangiza ubuzima bushya. Abagore n’abagabo bafite ibice bitandukanye, ni yo mpamvu iyi paji yerekana bombi.',
      [
        'Umugore: igitundu cy’umugore kirekura itagi. Itagi rinyura mu muyoboro rujya mu nda y’umwana.',
        'Umugabo: amagosi akora intangangabo. Zinyura mu muyoboro, zinyura ku prostate, zigasohoka.',
        'Niba intangangabo ihuye n’itagi, zishobora gukura mu nda y’umwana. Niba bitabaye, uruziga rutangira bundi bushya.',
      ],
      [
        '<strong>Ubwongo:</strong> Ubwongo butanga ikimenyetso cyo kurekura itagi cyangwa gukora intangangabo.',
        '<strong>Amaraso:</strong> Atwara hormone n’oksigijeni.',
        '<strong>Ikibuno:</strong> Kirinda inda y’umwana, ibitundu by’umugore, na prostate.',
      ],
    ),
    organs: {
      ovaries: block('Ibitundu by’umugore', 'Ni ibice bibiri mu kibuno cy’umugore. Bibika amagi kandi bikarekura rimwe muri buri ruziga. Binakora hormone.', ['Itagi rikura.', 'Igitundu kirekura itagi.', 'Hormone zitegura inda y’umwana.'], ['<strong>Imiyoboro:</strong> Itagi rinyura muri yo.', '<strong>Inda y’umwana:</strong> Hormone zihindura ubwatsi bwayo.']),
      fallopianTubes: block('Imiyoboro y’amagi', 'Ni imiyoboro ibiri itwara itagi kuva ku gitundu rijya mu nda y’umwana. Guhuza biba hano akenshi.', ['Imitsi itwara itagi.', 'Intangangabo ishobora guhura n’itagi.', 'Itagi rikomeza kujya mu nda y’umwana.'], ['<strong>Ibitundu:</strong> Buri muyoboro ufungura hafi y’igitundu.', '<strong>Inda y’umwana:</strong> Uwundi mpera uhuza na yo.']),
      uterus: block('Inda y’umwana', 'Ni ikigize imitsi mu kibuno cy’umugore. Ubwatsi bwayo bushobora kugumya inda, kandi imitsi yayo ishobora gufasha kuvuka.', ['Ubwatsi bwiyongera.', 'Niba nta nda, ubwatsi busohoka. Ibyo ni imihango.', 'Uruziga rutangira bundi bushya.'], ['<strong>Ibitundu:</strong> Hormone zabyo zigena ubwatsi.', '<strong>Vagina:</strong> Inda y’umwana ifungura ukayijyaho.']),
      vagina: block('Vagina', 'Ni umuyoboro w’imitsi uhuza inda y’umwana n’inyuma y’umubiri. Umwana anyura muri yo iyo avuka.', ['Ihora ihumye.', 'Ishobora kwaguka iyo umwana avuka.', 'Nyuma isubira ku bunini bwayo busanzwe.'], ['<strong>Inda y’umwana:</strong> Iri ku mpera y’imbere.', '<strong>Ikibuno:</strong> Imitsi yacyo ishyigikira umuyoboro.']),
      testes: block('Amagosi', 'Ni ibice bibiri by’umugabo. Akora intangangabo na hormone ya testosterone. Ari inyuma y’umubiri kuko intangangabo ikura neza hasi y’ubushyuhe bw’umubiri.', ['Amagosi akora intangangabo.', 'Intangangabo ikura.', 'Nyuma yinjira mu muyoboro.'], ['<strong>Umuyoboro:</strong> Utwara intangangabo.', '<strong>Ubwongo:</strong> Butanga ikimenyetso cyo gukora intangangabo.']),
      vasDeferens: block('Vas deferens', 'Ni imiyoboro ibiri itwara intangangabo kuva ku magosi ijya mu kibuno.', ['Imitsi ikanda.', 'Intangangabo izamuka.', 'Inyura hafi ya prostate.'], ['<strong>Amagosi:</strong> Aho intangangabo itangirira.', '<strong>Prostate:</strong> Amazi yayo avangana n’intangangabo.']),
      prostate: block('Prostate', 'Ni igitundu kiri munsi y’inkari y’umugabo. Kongera amazi afasha intangangabo kugenda.', ['Igikora amazi.', 'Ayo mazi avangana n’intangangabo.', 'Ibyavangiye bisohoka.'], ['<strong>Inkari:</strong> Prostate iri munsi yayo.', '<strong>Amagosi:</strong> Atanga intangangabo.']),
      penis: block('Imboro', 'Ni igice cy’inyuma cy’umugabo. Umuyoboro uri imbere utwara inkari, kandi ni ho intangangabo isohokera.', ['Amaraso ashobora kwuzuza igice.', 'Intangangabo inyura mu muyoboro.', 'Igice gisubira ku busanzwe.'], ['<strong>Amaraso:</strong> Ahindura ubukomeye.', '<strong>Umuyoboro:</strong> Umwe ukoreshwa n’inkari n’intangangabo, mu bihe bitandukanye.']),
    },
  },
}

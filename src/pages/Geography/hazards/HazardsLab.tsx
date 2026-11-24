import { useState } from 'react'
import { KIVU_QUAKE, Volcano, bandRadiusKm, feelBand, volcanoes, type Feel } from '../../../data/geography/hazards'
import { places } from '../../../data/geography/places'
import { useCopy } from '../../../i18n/copy'
import { useI18n } from '../../../i18n/LanguageContext'
import { KM_PER_MAP_UNIT, toMap } from '../../../maps/projection'
import { Source, TryThis } from '../common/ui'
import DistrictMap from '../common/DistrictMap'
import { formatNumber } from '../common/format'
import { haversineKm } from '../terrain3d/profile'

const TOWN_IDS = ['rusizi', 'rubavu', 'huye', 'kigali', 'musanze', 'nyagatare'] as const

const WHERE: Record<Volcano['where'], { en: string; rw: string }> = {
  rwanda: { en: 'In Rwanda', rw: 'Mu Rwanda' },
  border: { en: 'On the border', rw: 'Ku mupaka' },
  drc: { en: 'In DRC, seen from Rwanda', rw: 'Mu DRC, kibonwa uhereye mu Rwanda' },
}

export default function HazardsLab() {
  const c = useCopy({ en, rw })
  const { lang } = useI18n()
  const [volcanoId, setVolcanoId] = useState('karisimbi')
  const [magnitude, setMagnitude] = useState<number>(KIVU_QUAKE.magnitude)
  const [pulse, setPulse] = useState(0)
  const reduced = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)[0]
  const volcano = volcanoes.find((item) => item.id === volcanoId) ?? volcanoes[0]
  const epicentre = toMap(KIVU_QUAKE.lon, KIVU_QUAKE.lat)
  const towns = TOWN_IDS.map((id) => places.find((place) => place.id === id)!)

  return (
    <div className="gx-split">
      <div className="gx-card">
        <DistrictMap
          label={c.mapLabel}
          selected={null}
          onSelect={() => undefined}
          fill={() => '#243044'}
          viewBox={wideBox()}
          describe={(name) => name}
        >
          {(['light', 'moderate', 'strong'] as const).map((feel) => {
            const radius = bandRadiusKm(feel, magnitude) / KM_PER_MAP_UNIT
            return (
              <circle
                key={`${feel}-${pulse}`}
                className={reduced ? 'gx-quake' : 'gx-quake gx-quake-play'}
                cx={epicentre.x}
                cy={epicentre.y}
                r={radius}
                fill={feel === 'strong' ? 'rgba(255, 99, 71, 0.42)' : feel === 'moderate' ? 'rgba(246, 174, 75, 0.3)' : 'rgba(147, 200, 240, 0.22)'}
                stroke={feel === 'strong' ? '#ff6b57' : feel === 'moderate' ? '#f6ae4b' : '#9fd0ff'}
                strokeWidth={1.6}
                pointerEvents="none"
              />
            )
          })}
          <circle cx={epicentre.x} cy={epicentre.y} r={4} fill="#cf5a4f" stroke="#fff" strokeWidth={1} pointerEvents="none" />
          {volcanoes.map((item) => {
            const point = toMap(item.lon, item.lat)
            const on = item.id === volcano.id
            return (
              <g key={item.id} className="gx-pin" onClick={() => setVolcanoId(item.id)}>
                <circle cx={point.x} cy={point.y} r={12} fill="transparent" />
                <polygon
                  points={triangle(point.x, point.y, on ? 11 : 8)}
                  fill={item.active ? '#ff5a45' : '#f4f0e6'}
                  stroke="#ffffff"
                  strokeWidth={1.3}
                  pointerEvents="none"
                />
              </g>
            )
          })}
        </DistrictMap>
        <div className="gx-row">
          <label className="gx-field">
            <span>{c.magnitude.replace('{m}', magnitude.toFixed(1))}</span>
            <input
              type="range"
              min={4.5}
              max={7}
              step={0.1}
              value={magnitude}
              onChange={(event) => setMagnitude(Number(event.target.value))}
            />
          </label>
          <button type="button" className="gx-btn" onClick={() => setPulse((value) => value + 1)}>
            {c.replay}
          </button>
        </div>
        <p className="gx-note">{c.sketch}</p>
      </div>
      <aside className="gx-readout">
        <h3>{volcano.name}</h3>
        <p>
          {formatNumber(volcano.metres)} m. {WHERE[volcano.where][lang]}. {volcano.active ? c.active : c.quiet}
          {volcano.lastEruption ? ` ${c.last.replace('{y}', String(volcano.lastEruption))}` : ''}
        </p>
        <p>{c.volcanoText[volcano.id]}</p>
        <h3>{c.quakeTitle}</h3>
        <p>{c.quakeBody}</p>
        <ul className="gx-list">
          {towns.map((town) => {
            const km = haversineKm(KIVU_QUAKE, town)
            const feel = feelBand(km, magnitude)
            return (
              <li key={town.id}>
                <span>
                  {lang === 'rw' ? town.nameRw : town.name}
                  <small>
                    {' '}
                    {formatNumber(km, 0)} km
                  </small>
                </span>
                <small>{c.feel[feel]}</small>
              </li>
            )
          })}
        </ul>
        <TryThis question={c.question} answer={c.answer} />
        <Source>{c.source}</Source>
      </aside>
    </div>
  )
}

function wideBox(): string {
  const nw = toMap(28.75, -1.22)
  const se = toMap(30.95, -2.72)
  return `${nw.x - 16} ${nw.y - 16} ${se.x - nw.x + 32} ${se.y - nw.y + 32}`
}

function triangle(x: number, y: number, size: number): string {
  return `${x},${y - size} ${x - size * 0.86},${y + size * 0.55} ${x + size * 0.86},${y + size * 0.55}`
}

const en = {
  mapLabel: 'Virunga volcanoes and the 2008 Lake Kivu earthquake',
  magnitude: 'Magnitude {m}. Leave it at 5.9 to match February 2008.',
  replay: 'Play the waves',
  sketch:
    'The coloured rings are a classroom sketch: strong, then moderate, then light. Raising the magnitude by 1 doubles how far each ring reaches. Real shaking also depends on depth, the rock, and the building. This is not a warning.',
  active: 'Active: it has erupted in living memory.',
  quiet: 'No eruption in historical records. That does not mean it can never erupt.',
  last: 'Last eruption {y}.',
  quakeTitle: '3 February 2008',
  quakeBody:
    'At 09:34 in the morning a magnitude 5.9 earthquake struck under the south of Lake Kivu, in the Democratic Republic of the Congo, about 20 km north of Rusizi (then called Cyangugu). USGS lists the depth as 10 km. It damaged buildings in Rusizi and in Bukavu, across the border. It was one earthquake in the East African Rift, the same crack in the continent that holds these volcanoes.',
  volcanoText: {
    karisimbi: 'The highest summit in Rwanda, a dormant cone shared with DRC. Its name is linked with a shell, from the snow that sometimes sits on top.',
    mikeno: 'A very steep, eroded volcano just west of Karisimbi, entirely in DRC. There is no historical eruption.',
    muhabura: 'The easternmost of the chain, inside Rwanda. Hikers see it from Musanze. No historical eruption.',
    bisoke: 'A crater lake on the Rwanda–DRC border. It last erupted in 1957.',
    sabyinyo: 'The old, tooth-shaped volcano where Rwanda, Uganda and DRC meet. Erosion has cut it into peaks. No historical eruption.',
    gahinga: 'A smaller cone between Sabyinyo and Muhabura, with a swamp in the crater. The border with Uganda runs over it.',
    nyiragongo: 'An active volcano in DRC, about 15 km from Rubavu and Goma. A lava lake sits in the crater. In January 2002 and on 22 May 2021, very fluid lava reached Goma.',
    nyamuragira: 'Africa’s most frequently active volcano, in DRC north of Nyiragongo. Its lava usually flows across its own broad slopes rather than into a city.',
  } as Record<string, string>,
  feel: {
    strong: 'Strong',
    moderate: 'Moderate',
    light: 'Light',
    weak: 'Weak',
    rare: 'Rarely felt',
  } satisfies Record<Feel, string>,
  question: 'Why did Rusizi shake more than Kigali in February 2008?',
  answer:
    'The epicentre was about 20 km from Rusizi and well over 100 km from Kigali. In this sketch, that puts Rusizi in the strong ring and Kigali farther out. Distance is only part of the story: a house on soft ground can shake more than a house on rock at the same distance.',
  source:
    'Volcano heights are the commonly published summit elevations. Nyiragongo’s 2002 and 2021 eruptions and Bisoke’s 1957 eruption are historical. Earthquake: U.S. Geological Survey, 3 February 2008, Mw 5.9, 2.317°S, 28.879°E.',
}

const rw: typeof en = {
  mapLabel: 'Ibirunga bya Virunga n’inyoteri ya Kivu ya 2008',
  magnitude: 'Ubukana {m}. Usigare kuri 5.9 niba ushaka inyoteri ya Gashyantare 2008.',
  replay: 'Kina imyuzure',
  sketch:
    'Impeta z’amabara ni icyigisho: bikomeye, hanyuma buciriritse, hanyuma buke. Kongera ubukana kuri 1 birubika intera buri mpete igera. Inyoteri nyayo ishingira kandi ku bujyakuzimu, ku rutare, no ku nzu. Ibi si itangazo ry’akaga.',
  active: 'Kirakora: cyaravumbuye mu mateka y’abantu bazima.',
  quiet: 'Nta kuvumbura kwanditswe mu mateka. Ibyo ntibivuze ko kitazongera kuvumbura.',
  last: 'Kuvumbura kwa nyuma {y}.',
  quakeTitle: '3 Gashyantare 2008',
  quakeBody:
    'Saa 09:34 z’igitondo inyoteri ya 5.9 yagoye munsi y’amajyepfo ya Kivu, muri Repubulika Iharanira Demokarasi ya Kongo, hafi km 20 mu majyaruguru ya Rusizi (yitwaga Cyangugu). USGS ivuga ko ubujyakuzimu bwari km 10. Yononekaye inyubako i Rusizi no i Bukavu, hirya y’umupaka. Yari inyoteri imwe yo mu musaraba w’Afurika y’Iburasirazuba, uwo musaraba umwe ufite ibi birunga.',
  volcanoText: {
    karisimbi: 'Umusozi muremure w’u Rwanda, utaravumbura vuba, usangiwe na DRC. Izina rifitanye isano n’agaseke, kubera urubura rumwe na rumwe rugera hejuru.',
    mikeno: 'Ikirunga giti giti cyane, kibarutse, kiri iburengerazuba bwa Karisimbi, cyose muri DRC. Nta kuvumbura kwanditswe.',
    muhabura: 'Ikirunga cya nyuma cy’iburasirazuba, kiri mu Rwanda. Abantu bakibona bava i Musanze. Nta kuvumbura kwanditswe.',
    bisoke: 'Ikiyaga cyo mu gisebe ku mupaka wa Rwanda na DRC. Cyavumbuye bwa nyuma muri 1957.',
    sabyinyo: 'Ikirunga gishaje, gisa n’amenyo, aho Rwanda, Uganda na DRC bihurira. Isuri yagiceye mu misozi. Nta kuvumbura kwanditswe.',
    gahinga: 'Ikirunga gito kiri hagati ya Sabyinyo na Muhabura, gifite ikibaya cy’urubingo. Umupaka w’Uganda ukirengera.',
    nyiragongo: 'Ikirunga gikora muri DRC, hafi km 15 uvuye i Rubavu no i Goma. Ikiyaga cya lava kiri mu gisebe. Muri Mutarama 2002 no ku wa 22 Gicurasi 2021, lava yoroshye yageze i Goma.',
    nyamuragira: 'Ikirunga gikora kenshi muri Afurika, muri DRC mu majyaruguru ya Nyiragongo. Lava yacyo isanzwe yikubita ku misozi yacyo, ntijya mu mujyi.',
  },
  feel: {
    strong: 'Bikomeye',
    moderate: 'Buciriritse',
    light: 'Buke',
    weak: 'Buke cyane',
    rare: 'Ntibyumvikana',
  },
  question: 'Kuki Rusizi yanyuze kurusha Kigali muri Gashyantare 2008?',
  answer:
    'Icibwa cyari hafi km 20 uvuye i Rusizi, kandi hejuru ya km 100 uvuye i Kigali. Muri iki cyigisho, Rusizi iba mu mpete ikomeye, Kigali ikaba kure. Intera ni igice gusa: inzu iri ku butaka bworoshye ishobora kunyeganyega kurusha inzu iri ku rutare ku ntera imwe.',
  source:
    'Uburebure bw’ibirunga ni ubwanditse ku misozi. Kuvumbura kwa Nyiragongo muri 2002 na 2021, na Bisoke muri 1957, ni amateka. Inyoteri: U.S. Geological Survey, 3 Gashyantare 2008, Mw 5.9, 2.317°S, 28.879°E.',
}

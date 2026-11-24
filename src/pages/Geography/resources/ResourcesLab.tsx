import { useState } from 'react'
import {
  CAPACITY_FY_2024_MW,
  MINERALS_2024,
  Mine,
  PowerKind,
  PowerPlant,
  landMarks,
  mines,
  powerPlants,
} from '../../../data/geography/resources'
import { useCopy } from '../../../i18n/copy'
import { useI18n } from '../../../i18n/LanguageContext'
import { toMap } from '../../../maps/projection'
import { Segmented, Source, TryThis } from '../common/ui'
import DistrictMap from '../common/DistrictMap'
import { formatNumber } from '../common/format'

type Topic = 'minerals' | 'energy' | 'land'

const KIND_COLOR: Record<PowerKind, string> = {
  hydro: '#3f8bd0',
  methane: '#4ac16d',
  peat: '#a67c52',
  solar: '#f6ae4b',
}

export default function ResourcesLab() {
  const c = useCopy({ en, rw })
  const { lang } = useI18n()
  const [topic, setTopic] = useState<Topic>('minerals')
  const [selected, setSelected] = useState('rutongo')
  const mine = mines.find((item) => item.id === selected)
  const plant = powerPlants.find((item) => item.id === selected)
  const land = landMarks.find((item) => item.id === selected)
  const district = mine?.district ?? plant?.district ?? null

  return (
    <div className="gx-split">
      <div className="gx-card">
        <Segmented
          label={c.topic}
          value={topic}
          onChange={(value) => {
            setTopic(value)
            setSelected(value === 'minerals' ? 'rutongo' : value === 'energy' ? 'nyabarongo' : 'kivu')
          }}
          options={[
            { value: 'minerals', label: c.minerals },
            { value: 'energy', label: c.energy },
            { value: 'land', label: c.land },
          ]}
        />
        <DistrictMap
          label={c.mapLabel}
          selected={district}
          onSelect={() => undefined}
          fill={(name) => (name === district ? '#1fa187' : '#243044')}
          describe={(name) => name}
        >
          {topic === 'minerals'
            ? mines.map((item) => <Pin key={item.id} lon={item.lon} lat={item.lat} on={item.id === selected} color={item.mineral === 'wolframite' ? '#c8e4fa' : '#f6ae4b'} onPick={() => setSelected(item.id)} label={item.name} />)
            : null}
          {topic === 'energy'
            ? powerPlants.map((item) => (
                <Pin key={item.id} lon={item.lon} lat={item.lat} on={item.id === selected} color={KIND_COLOR[item.kind]} onPick={() => setSelected(item.id)} label={item.name} />
              ))
            : null}
          {topic === 'land'
            ? landMarks.map((item) => (
                <Pin key={item.id} lon={item.lon} lat={item.lat} on={item.id === selected} color={item.kind === 'lake' ? '#63a9e3' : '#4fa153'} onPick={() => setSelected(item.id)} label={lang === 'rw' ? item.nameRw : item.name} />
              ))
            : null}
        </DistrictMap>
        <p className="gx-note">{c.pins}</p>
      </div>
      <aside className="gx-readout">
        {topic === 'minerals' && mine ? <MineCard mine={mine} /> : null}
        {topic === 'energy' && plant ? <PlantCard plant={plant} /> : null}
        {topic === 'land' && land ? <LandCard id={land.id} /> : null}
        <TryThis question={c.question} answer={c.answer} />
        <Source>{c.source}</Source>
      </aside>
    </div>
  )
}

function Pin({ lon, lat, on, color, onPick, label }: { lon: number; lat: number; on: boolean; color: string; onPick: () => void; label: string }) {
  const point = toMap(lon, lat)
  return (
    <g className="gx-pin">
      <circle cx={point.x} cy={point.y} r={14} fill="transparent" onClick={onPick} />
      <circle cx={point.x} cy={point.y} r={on ? 6.5 : 4.5} fill={color} stroke="#ffffff" strokeWidth={on ? 1.8 : 1} pointerEvents="none" />
      {on ? (
        <text className="gx-map-label" x={point.x} y={point.y - 10} pointerEvents="none">
          {label}
        </text>
      ) : null}
    </g>
  )
}

function MineCard({ mine }: { mine: Mine }) {
  const c = useCopy({ en, rw })
  return (
    <>
      <h3>{mine.name}</h3>
      <p>
        {mine.district}. {mine.mineral === 'wolframite' ? c.nyakabingo : c.rutongo}
      </p>
      <div className="gx-stats">
        <div className="gx-stat">
          <span>{c.cassiterite}</span>
          <strong>{formatNumber(MINERALS_2024.cassiteriteTonnes)} t</strong>
        </div>
        <div className="gx-stat">
          <span>{c.wolframite}</span>
          <strong>{formatNumber(MINERALS_2024.wolframiteTonnes)} t</strong>
        </div>
        <div className="gx-stat">
          <span>{c.coltan}</span>
          <strong>{formatNumber(MINERALS_2024.coltanTonnes)} t</strong>
        </div>
        <div className="gx-stat">
          <span>{c.tinMetal}</span>
          <strong>{formatNumber(MINERALS_2024.tinMetalTonnes)} t</strong>
        </div>
      </div>
      <p>{c.mineralNote}</p>
    </>
  )
}

function PlantCard({ plant }: { plant: PowerPlant }) {
  const c = useCopy({ en, rw })
  return (
    <>
      <h3>{plant.name}</h3>
      <p>
        {plant.district}. {c.kinds[plant.kind]}
        {plant.share ? ` ${c.share}` : ''} {c.opened.replace('{y}', String(plant.year))}
      </p>
      <div className="gx-stats">
        <div className="gx-stat">
          <span>{c.installed}</span>
          <strong>{formatNumber(plant.mw, plant.mw % 1 === 0 ? 0 : 2)} MW</strong>
        </div>
        <div className="gx-stat">
          <span>{c.fleet}</span>
          <strong>{CAPACITY_FY_2024_MW} MW</strong>
        </div>
      </div>
      <p>{c.powerNote}</p>
    </>
  )
}

function LandCard({ id }: { id: string }) {
  const c = useCopy({ en, rw })
  const mark = landMarks.find((item) => item.id === id)!
  const { lang } = useI18n()
  return (
    <>
      <h3>{lang === 'rw' ? mark.nameRw : mark.name}</h3>
      <p>{c.landText[id] ?? c.landText.kivu}</p>
    </>
  )
}

const en = {
  topic: 'What to explore',
  minerals: 'Minerals',
  energy: 'Electricity',
  land: 'Lakes and parks',
  mapLabel: 'Natural resources of Rwanda',
  pins: 'Pins are approximate, placed so they fall in the right district. Tap a pin to read it.',
  cassiterite: 'Cassiterite, 2024',
  wolframite: 'Wolframite, 2024',
  coltan: 'Coltan, 2024',
  tinMetal: 'Tin metal in the ore',
  rutongo: 'Cassiterite is the ore of tin. Rutongo, in Rulindo, and Musha, in Rwamagana, are two of the larger mines.',
  nyakabingo: 'Wolframite is the ore of tungsten. Nyakabingo, in Rulindo, is Rwanda’s large tungsten mine.',
  mineralNote:
    'These are tonnes of concentrate in 2024, not pure metal. Cassiterite was about 63% tin, so the metal in it was about 4,100 tonnes. Coltan (columbite-tantalite) was about 1,300 tonnes and comes from many small mines, so it has no single pin. About 1,002 tonnes of primary tin were smelted in the country.',
  kinds: {
    hydro: 'Water turns the turbines.',
    methane: 'Methane dissolved in Lake Kivu is brought up and burned.',
    peat: 'Peat, a young coal from wetlands, is burned.',
    solar: 'Panels turn sunlight into electricity. They make less at night and in cloud.',
  },
  share: 'The megawatts are Rwanda’s share of a plant shared with neighbours.',
  opened: 'Opened in {y}.',
  installed: 'Installed',
  fleet: 'Country, June 2024',
  powerNote:
    'At the end of June 2024 the national installed capacity was 406 MW. Hydro, methane, peat and a little solar are the home-grown sources. Imports and shared dams sit on top of that. A megawatt is a million watts.',
  landText: {
    kivu: 'Lake Kivu is shared with the Democratic Republic of the Congo. It holds a large store of dissolved methane, which KivuWatt and Shema Power burn for electricity. Its surface is about 1,460 m above sea level.',
    nyungwe: 'Nyungwe is a mountain rainforest in the south-west, on the Congo–Nile divide. It is one of the sources of water that eventually reaches both basins.',
    volcanoes: 'Volcanoes National Park covers the Rwandan slopes of the Virunga volcanoes: Karisimbi, Bisoke, Sabyinyo, Gahinga and Muhabura. The bamboo and forest are where the mountain gorillas live.',
    akagera: 'Akagera National Park is in the east, along the lakes and the Akagera river, which drains toward the Nile.',
  } as Record<string, string>,
  question: 'Is 6,485 tonnes of cassiterite the same as 6,485 tonnes of tin?',
  answer:
    'No. Cassiterite is the concentrate dug out of the mine. It is mostly tin oxide, about 63% tin, so the metal in the 2024 concentrate was about 4,100 tonnes. The rest is oxygen and other minerals.',
  source:
    'Minerals: U.S. Geological Survey, 2024 Minerals Yearbook, Rwanda. Electricity: Rwanda Energy Group annual report for the year ending June 2024 (406 MW) and the Least Cost Power Development Plan, 2024 review, for the megawatts of each plant.',
}

const rw: typeof en = {
  topic: 'Icyo ushaka kureba',
  minerals: 'Amabuye y’agaciro',
  energy: 'Amashanyarazi',
  land: 'Ibiyaga n’pariki',
  mapLabel: 'Umutungo kamere w’u Rwanda',
  pins: 'Utudomo ni utugereranye, ashyizwe kugira ngo abe mu karere nyakuri. Kanda ku dutodo usome.',
  cassiterite: 'Kasiterite, 2024',
  wolframite: 'Wolframite, 2024',
  coltan: 'Coltan, 2024',
  tinMetal: 'Icyuma cya tin mu butaka',
  rutongo: 'Kasiterite ni urutare rwa tin. Rutongo, i Rulindo, na Musha, i Rwamagana, ni imi na mihini minini.',
  nyakabingo: 'Wolframite ni urutare rwa tungsten. Nyakabingo, i Rulindo, ni urugo runini rwa tungsten mu Rwanda.',
  mineralNote:
    'Izi ni toni z’urutare rwakozwe muri 2024, si icyuma cyonyine. Kasiterite yari hafi 63% tin, bityo icyuma cyari hafi toni 4,100. Coltan yari hafi toni 1,300 kandi iva mu mi na mihini myinshi mito, ni yo mpamvu idafite agatodo kamwe. Toni hafi 1,002 za tin yakozwe mu cyuma cy’igihugu.',
  kinds: {
    hydro: 'Amazi azunguruka turubini.',
    methane: 'Metani iri mu mazi ya Kivu irakururwa ikajyanwa mu muriro.',
    peat: 'Peat, amakara mato ava mu bishanga, ayacanwa.',
    solar: 'Panelo zihindura izuba amashanyarazi. Nke ku ijoro no mu bicu.',
  },
  share: 'Megawati ni umugabane w’u Rwanda ku rugomero rusangiwe n’abaturanyi.',
  opened: 'Rwafunguwe muri {y}.',
  installed: 'Byashyizweho',
  fleet: 'Igihugu, Kamena 2024',
  powerNote:
    'Ku iherezo rya Kamena 2024 ubushobozi bw’igihugu bwari MW 406. Amazi, metani, peat n’izuba bike ni inkomoko zo mu gihugu. Inyungu ziva mu mahanga n’ingomero rusangiwe zongeraho. Megawati imwe ni wati miliyoni.',
  landText: {
    kivu: 'Ikiyaga cya Kivu kirangwa n’u Rwanda na Repubulika Iharanira Demokarasi ya Kongo. Gifite metani nyinshi mu mazi, KivuWatt na Shema Power bakoresha mu mashanyarazi. Kiryegeranye muri 1,460 m hejuru y’inyanja.',
    nyungwe: 'Nyungwe ni ishyamba ry’imisozi mu majyepfo y’iburengerazuba, ku musozi utandukanya Kongo na Nilu. Ni imwe mu nkomoko z’amazi ajya mu bikombe byombi.',
    volcanoes: 'Pariki y’Ibirunga irimo inguni z’u Rwanda z’ibirunga bya Virunga: Karisimbi, Bisoke, Sabyinyo, Gahinga na Muhabura. Igishanga n’ishyamba ni ho ingagi zo mu misozi ziba.',
    akagera: 'Pariki ya Akagera iri iburasirazuba, ku biyaga no ku ruzi rwa Akagera, rujya mu Nilu.',
  },
  question: 'Ese toni 6,485 za kasiterite ni toni 6,485 za tin?',
  answer:
    'Oya. Kasiterite ni urutare ruvuye mu mwobo. Ni cyane cyane okiside ya tin, hafi 63% tin, bityo icyuma cyari muri concentrate ya 2024 cyari hafi toni 4,100. Ibisigaye ni okisijeni n’andi mabuye.',
  source:
    'Amabuye: U.S. Geological Survey, 2024 Minerals Yearbook, Rwanda. Amashanyarazi: raporo y’umwaka wa Rwanda Energy Group ihera muri Kamena 2024 (MW 406), n’igenamigambi ry’amashanyarazi rya 2024, ku megawati ya buri rugomero.',
}

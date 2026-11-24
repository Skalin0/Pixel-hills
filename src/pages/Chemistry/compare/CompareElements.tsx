import { CSSProperties, FormEvent, useMemo, useState } from 'react'
import type { ElementCategory } from '../../../data/elements'
import { ElementInfo, elementInfo, infoByNumber } from '../../../data/chemistry/elementInfo'
import { useCopy } from '../../../i18n/copy'
import { useI18n } from '../../../i18n/LanguageContext'
import { sig } from '../shared/format'
import { useMediaQuery } from '../shared/hooks'
import TryThis from '../shared/TryThis'
import {
  NUMERIC_KEYS,
  NumericKey,
  celsiusText,
  extremes,
  heatColour,
  legendTicks,
  numericValue,
  placeFromGrid,
  rampColour,
  romanGroup,
  scaleFor,
  scalePosition,
  searchElements,
  signed,
  textOn,
  togglePick,
} from './compareLogic'
import MiniTable from './MiniTable'
import './compare.css'

type PropText = { label: string; unit: string; trend: string }

const en = {
  modeLabel: 'View',
  compare: 'Compare',
  trend: 'Trend map',
  findLabel: 'Find an element (name, symbol or number)',
  findPlaceholder: 'e.g. iron, Fe, 26',
  add: 'Add',
  noMatch: 'No element matches that.',
  quick: 'Quick picks',
  presets: {
    g1: 'Group 1',
    g2: 'Group 2',
    g17: 'Group 17',
    g18: 'Group 18',
    p3: 'Across period 3',
    home: 'Metals at home',
  },
  tableLabel: 'Periodic table. Tap an element to add or remove it.',
  heatTableLabel: (prop: string) => `Periodic table coloured by ${prop}. Tap an element to read its value.`,
  bigTiles: 'Bigger tiles',
  fitTable: 'Whole table',
  pickedCount: (n: number) => `${n} of 4 picked`,
  needTwo: 'Pick at least 2 elements to compare.',
  full: 'You can compare up to 4. Remove one first.',
  added: (name: string) => `${name} added.`,
  removed: (name: string) => `${name} removed.`,
  remove: (name: string) => `Remove ${name}`,
  number: 'Atomic number',
  mass: 'Relative atomic mass',
  massNumber: 'mass number of the most stable isotope',
  place: 'Group and period',
  group: (g: string) => `Group ${g}`,
  fBlock: 'f-block (no group number)',
  period: (p: number) => `Period ${p}`,
  category: 'Category',
  shells: 'Electron shells',
  state: 'State at 25 °C',
  states: { solid: 'solid', liquid: 'liquid', gas: 'gas' },
  predicted: 'predicted',
  melting: 'Melting point',
  boiling: 'Boiling point',
  density: 'Density',
  electronegativity: 'Electronegativity',
  radius: 'Atomic radius',
  ionisation: 'First ionisation energy',
  discovered: 'Discovered',
  ancient: 'known since ancient times',
  oxidation: 'Common oxidation states',
  noData: 'no data',
  barsTitle: 'Side by side on one scale',
  barsNote: 'Temperature bars start at absolute zero (0 K = −273.15 °C), so every bar is positive.',
  props: {
    atomicRadiusPm: {
      label: 'Atomic radius',
      unit: 'pm',
      trend:
        'Down a group, atoms get bigger: each new period adds a shell of electrons. Across a period, atoms get smaller: more protons pull the same shell closer. These are van der Waals radii, and a few elements, such as boron and silicon, break the pattern.',
    },
    electronegativity: {
      label: 'Electronegativity',
      unit: 'Pauling scale',
      trend:
        'Electronegativity is how strongly an atom pulls the shared electrons in a bond. It rises across a period (more protons, same shell) and falls down a group (the outer electrons are further away). Fluorine is the highest of all. Most noble gases have no value because they hardly form bonds.',
    },
    ionizationEv: {
      label: 'First ionisation energy',
      unit: 'eV',
      trend:
        'This is the energy needed to pull one outer electron off an atom. It rises across a period and falls down a group. Noble gases sit at the peaks. Group 1 metals are at the bottom, which is why they lose an electron and react so easily.',
    },
    meltingK: {
      label: 'Melting point',
      unit: '°C',
      trend:
        'Melting points are highest in the middle of periods 2 and 3 (carbon and silicon form giant structures) and among the transition metals. They are low for noble gases and halogens, which are single atoms or small molecules. In group 1 they fall down the group.',
    },
    boilingK: {
      label: 'Boiling point',
      unit: '°C',
      trend:
        'Boiling points follow the melting-point pattern. The elements that are gases at room temperature (hydrogen, nitrogen, oxygen, fluorine, chlorine and the noble gases) all boil far below 0 °C.',
    },
    density: {
      label: 'Density',
      unit: 'g/cm³',
      trend:
        'Density rises down most groups, because atoms get heavier faster than they get bigger. The densest elements, osmium and iridium (about 22.5 g/cm³), are in the middle of period 6. Gases are about a thousand times less dense than solids, so this map uses a log scale: each colour step means many times denser.',
    },
    mass: {
      label: 'Relative atomic mass',
      unit: '',
      trend:
        'Mass grows with atomic number, because bigger nuclei hold more protons and neutrons. A few neighbours swap order, such as argon (39.95) and potassium (39.10). Values in brackets are the mass number of the most stable isotope.',
    },
  } as Record<NumericKey, PropText>,
  property: 'Property',
  logScale: 'log scale',
  legend: 'Colour scale',
  legendNoData: 'no data',
  highest: 'Highest',
  lowest: 'Lowest',
  tapCell: 'Tap an element to read its value.',
  categories: {
    'alkali-metal': 'Alkali metals',
    'alkaline-earth-metal': 'Alkaline earth metals',
    lanthanoid: 'Lanthanoids',
    actinoid: 'Actinoids',
    'transition-metal': 'Transition metals',
    'post-transition-metal': 'Post-transition metals',
    metalloid: 'Metalloids',
    'other-nonmetal': 'Other non-metals',
    'noble-gas': 'Noble gases',
    unknown: 'Unknown',
  } as Record<ElementCategory, string>,
  source: 'Data: PubChem Periodic Table of Elements (public domain). Radii are van der Waals radii.',
  tryQ1: 'Which is more reactive, sodium or potassium? Compare their first ionisation energies.',
  tryA1:
    'Potassium. It needs only 4.34 eV to lose its outer electron; sodium needs 5.14 eV. Potassium’s outer electron is in the fourth shell, further from the nucleus, so it is held less tightly. That is why potassium reacts with water even more violently than sodium.',
  tryAct1: 'Show Na and K',
  tryQ2: 'Going down group 1 from Li to K, what happens to the atomic radius? Why?',
  tryA2: 'It grows: 182 pm → 227 pm → 275 pm. Each step down adds a shell of electrons: 2,1 → 2,8,1 → 2,8,8,1.',
  tryAct2: 'Show Li, Na, K',
  tryQ3: 'Which element in period 3 pulls shared electrons most strongly?',
  tryA3:
    'Chlorine, with an electronegativity of 3.16. Across period 3 each element has one more proton but the same three shells, so the pull on bonding electrons grows. Argon has no value: it hardly forms bonds.',
  tryAct3: 'Open the electronegativity map',
  tryQ4: 'Which two elements are liquid at 25 °C? Check their melting and boiling points.',
  tryA4:
    'Mercury (melts at −38.8 °C, boils at 356.7 °C) and bromine (melts at −7.2 °C, boils at 58.8 °C). 25 °C lies between the two points, so both are liquid. Gallium melts at 29.8 °C, so it melts in a warm hand.',
  tryAct4: 'Show Hg and Br',
}

const rw: typeof en = {
  modeLabel: 'Uburyo bwo kureba',
  compare: 'Gereranya',
  trend: 'Ikarita y’uko bihinduka',
  findLabel: 'Shaka ikinyabutabire (izina, ikimenyetso cyangwa umubare)',
  findPlaceholder: 'urugero: fer, Fe, 26',
  add: 'Ongeraho',
  noMatch: 'Nta kinyabutabire gihuye n’ibyo.',
  quick: 'Amahitamo yihuse',
  presets: {
    g1: 'Itsinda 1',
    g2: 'Itsinda 2',
    g17: 'Itsinda 17',
    g18: 'Itsinda 18',
    p3: 'Umurongo wa 3',
    home: 'Ibyuma byo mu rugo',
  },
  tableLabel: 'Imbonerahamwe y’ibinyabutabire. Kanda ku kinyabutabire ukongereho cyangwa ukivanemo.',
  heatTableLabel: (prop: string) => `Imbonerahamwe isize amabara ukurikije ${prop}. Kanda ku kinyabutabire urebe agaciro kacyo.`,
  bigTiles: 'Udusanduku tunini',
  fitTable: 'Imbonerahamwe yose',
  pickedCount: (n: number) => `Wahisemo ${n} kuri 4`,
  needTwo: 'Hitamo nibura ibinyabutabire 2 kugira ngo ugereranye.',
  full: 'Ushobora kugereranya bine gusa. Banza ukureho kimwe.',
  added: (name: string) => `${name} cyongeweho.`,
  removed: (name: string) => `${name} cyakuweho.`,
  remove: (name: string) => `Kuraho ${name}`,
  number: 'Umubare wa atome',
  mass: 'Uburemere bwa atome bugereranyije',
  massNumber: 'umubare wa masse wa isotope iramba kurusha izindi',
  place: 'Itsinda n’umurongo',
  group: (g: string) => `Itsinda ${g}`,
  fBlock: 'igice f (nta mubare w’itsinda)',
  period: (p: number) => `Umurongo ${p}`,
  category: 'Icyiciro',
  shells: 'Inzego za elegitoroni',
  state: 'Imiterere kuri 25 °C',
  states: { solid: 'igikomeye', liquid: 'gisukika', gas: 'gaze' },
  predicted: 'biteganyijwe',
  melting: 'Ubushyuhe bwo gushonga',
  boiling: 'Ubushyuhe bwo kubira',
  density: 'Ubucucike',
  electronegativity: 'Gukurura elegitoroni (electronegativity)',
  radius: 'Ingano ya atome (radius)',
  ionisation: 'Ingufu zo gukuraho elegitoroni ya mbere',
  discovered: 'Cyavumbuwe',
  ancient: 'kizwi kuva kera cyane',
  oxidation: 'Oxidation zisanzwe',
  noData: 'nta makuru',
  barsTitle: 'Ku gipimo kimwe, iruhande rumwe',
  barsNote: 'Imirongo y’ubushyuhe itangirira kuri zeru nyakuri (0 K = −273.15 °C), ni yo mpamvu yose iri hejuru ya zeru.',
  props: {
    atomicRadiusPm: {
      label: 'Ingano ya atome',
      unit: 'pm',
      trend:
        'Uko umanuka mu itsinda, atome ziraba nini: buri murongo mushya wongeraho urwego rwa elegitoroni. Uko ujya iburyo mu murongo, atome ziraba nto: porotoni nyinshi zikurura urwego rumwe zikarwegereza. Izi ni radius za van der Waals, kandi bimwe nka bore na silisiyumu ntibikurikiza iyo ngero.',
    },
    electronegativity: {
      label: 'Gukurura elegitoroni',
      unit: 'igipimo cya Pauling',
      trend:
        'Ni uko atome ikurura cyane elegitoroni zisangiwe mu ihuza. Byiyongera uko ujya iburyo mu murongo (porotoni nyinshi, urwego rumwe), bikagabanuka uko umanuka mu itsinda (elegitoroni zo hanze ziri kure). Fluworo ni yo iri hejuru kurusha byose. Gaze nziza nyinshi nta gaciro zifite kuko zidakunda guhuza.',
    },
    ionizationEv: {
      label: 'Ingufu zo gukuraho elegitoroni ya mbere',
      unit: 'eV',
      trend:
        'Ni ingufu zikenewe kugira ngo ukure elegitoroni imwe yo hanze kuri atome. Ziyongera uko ujya iburyo mu murongo, zikagabanuka uko umanuka mu itsinda. Gaze nziza ziri hejuru cyane. Ibyuma by’itsinda 1 biri hasi, ni yo mpamvu bitakaza elegitoroni byoroshye bikagira ubukana.',
    },
    meltingK: {
      label: 'Ubushyuhe bwo gushonga',
      unit: '°C',
      trend:
        'Ubushyuhe bwo gushonga buri hejuru hagati y’umurongo wa 2 n’uwa 3 (karubone na silisiyumu bikora inyubako nini) no mu byuma by’inzibacyuho. Buri hasi kuri gaze nziza na halogene, zigizwe na atome zonyine cyangwa molekile nto. Mu itsinda 1 bugabanuka uko umanuka.',
    },
    boilingK: {
      label: 'Ubushyuhe bwo kubira',
      unit: '°C',
      trend:
        'Ubushyuhe bwo kubira bukurikiza imiterere y’ubwo gushonga. Ibinyabutabire biba gaze ku bushyuhe busanzwe (hidrojeni, nitrojeni, oksijeni, fluworo, kilorine na gaze nziza) byose bibira munsi cyane ya 0 °C.',
    },
    density: {
      label: 'Ubucucike',
      unit: 'g/cm³',
      trend:
        'Ubucucike bwiyongera uko umanuka mu matsinda menshi, kuko atome ziremera vuba kurusha uko zikura. Ibicucike kurusha ibindi, osimiyumu na iridiyumu (hafi 22.5 g/cm³), biri hagati mu murongo wa 6. Gaze zifite ubucucike buto hafi inshuro igihumbi ugereranyije n’ibikomeye, ni yo mpamvu iyi karita ikoresha igipimo cya log: buri ntambwe y’ibara bivuga inshuro nyinshi.',
    },
    mass: {
      label: 'Uburemere bwa atome bugereranyije',
      unit: '',
      trend:
        'Uburemere bwiyongera hamwe n’umubare wa atome, kuko nwayo nini zifite porotoni na nyutoroni nyinshi. Bimwe bituranye bihinduranya umwanya, nka arigoni (39.95) na potasiyumu (39.10). Imibare iri mu dukubo ni umubare wa masse wa isotope iramba kurusha izindi.',
    },
  } as Record<NumericKey, PropText>,
  property: 'Ikiranga',
  logScale: 'igipimo cya log',
  legend: 'Igipimo cy’amabara',
  legendNoData: 'nta makuru',
  highest: 'Hejuru',
  lowest: 'Hasi',
  tapCell: 'Kanda ku kinyabutabire urebe agaciro kacyo.',
  categories: {
    'alkali-metal': 'Ibyuma bya alkali',
    'alkaline-earth-metal': 'Ibyuma by’isi ya alkali',
    lanthanoid: 'Lantanoyide',
    actinoid: 'Aktinoyide',
    'transition-metal': 'Ibyuma by’inzibacyuho',
    'post-transition-metal': 'Ibyuma bya nyuma y’inzibacyuho',
    metalloid: 'Metaloyide',
    'other-nonmetal': 'Ibitari ibyuma',
    'noble-gas': 'Gaze nziza',
    unknown: 'Bitazwi',
  } as Record<ElementCategory, string>,
  source: 'Amakuru: PubChem Periodic Table of Elements (ni ay’abantu bose). Radius ni iza van der Waals.',
  tryQ1: 'Ni ikihe gifite ubukana kurusha ikindi, sodiyumu cyangwa potasiyumu? Gereranya ingufu zabyo zo gukuraho elegitoroni ya mbere.',
  tryA1:
    'Potasiyumu. Ikenera 4.34 eV gusa kugira ngo itakaze elegitoroni yo hanze; sodiyumu ikenera 5.14 eV. Elegitoroni yo hanze ya potasiyumu iri mu rwego rwa kane, kure ya nwayo (nucleus), ni yo mpamvu ifashwe nabi. Ni cyo gituma potasiyumu ivugana n’amazi cyane kurusha sodiyumu.',
  tryAct1: 'Erekana Na na K',
  tryQ2: 'Uko umanuka mu itsinda 1 kuva kuri Li ugera kuri K, ingano ya atome ihinduka ite? Kubera iki?',
  tryA2: 'Irakura: 182 pm → 227 pm → 275 pm. Buri ntambwe imanuka yongeraho urwego rwa elegitoroni: 2,1 → 2,8,1 → 2,8,8,1.',
  tryAct2: 'Erekana Li, Na, K',
  tryQ3: 'Ni ikihe kinyabutabire mu murongo wa 3 gikurura cyane elegitoroni zisangiwe?',
  tryA3:
    'Kilorine, ifite 3.16. Mu murongo wa 3, buri kinyabutabire gifite porotoni imwe yiyongereye ariko inzego eshatu zimwe, ni yo mpamvu gukurura elegitoroni z’ihuza byiyongera. Arigoni nta gaciro ifite: ntikunda guhuza.',
  tryAct3: 'Fungura ikarita yo gukurura elegitoroni',
  tryQ4: 'Ni ibihe binyabutabire bibiri biba bisukika kuri 25 °C? Reba ubushyuhe bwabyo bwo gushonga n’ubwo kubira.',
  tryA4:
    'Merekiro (ishonga kuri −38.8 °C, ikabira kuri 356.7 °C) na bromine (ishonga kuri −7.2 °C, ikabira kuri 58.8 °C). 25 °C iri hagati y’ibyo bipimo byombi, ni yo mpamvu byombi bisukika. Galiyumu ishonga kuri 29.8 °C, ku buryo ishongera mu kiganza gishyushye.',
  tryAct4: 'Erekana Hg na Br',
}

const PRESETS: Array<{ id: keyof typeof en.presets; numbers: number[] }> = [
  { id: 'g1', numbers: [3, 11, 19, 37] },
  { id: 'g2', numbers: [4, 12, 20, 38] },
  { id: 'g17', numbers: [9, 17, 35, 53] },
  { id: 'g18', numbers: [2, 10, 18, 36] },
  { id: 'p3', numbers: [11, 13, 15, 17] },
  { id: 'home', numbers: [13, 26, 29, 30] },
]

const BAR_COLOURS = ['#4cddf3', '#ecbe59', '#ec77a3', '#3aefb6']

function valueText(info: ElementInfo, key: NumericKey): string | null {
  const value = numericValue(info, key)
  if (value === null) return null
  if (key === 'meltingK' || key === 'boilingK') return `${celsiusText(value)} °C`
  if (key === 'mass') return String(info.mass)
  if (key === 'density') return `${sig(value, 3)} g/cm³`
  if (key === 'atomicRadiusPm') return `${value} pm`
  if (key === 'ionizationEv') return `${value} eV`
  return String(value)
}

function tickText(key: NumericKey, value: number): string {
  if (key === 'meltingK' || key === 'boilingK') return `${Math.round(value - 273.15)} °C`
  if (key === 'density') return sig(value, 1)
  if (key === 'electronegativity') return value.toFixed(1)
  return String(Math.round(value))
}

export default function CompareElements() {
  const c = useCopy({ en, rw })
  const { lang } = useI18n()
  const narrow = useMediaQuery('(max-width: 720px)')
  const [mode, setMode] = useState<'compare' | 'trend'>('compare')
  const [picked, setPicked] = useState<number[]>([3, 11, 19])
  const [trendKey, setTrendKey] = useState<NumericKey>('atomicRadiusPm')
  const [opened, setOpened] = useState<number | null>(null)
  const [message, setMessage] = useState('')
  const [bigTiles, setBigTiles] = useState(narrow)
  const [query, setQuery] = useState('')

  const nameOf = (info: ElementInfo) => (lang === 'rw' && info.nameRw ? info.nameRw : info.name)
  const pickedInfo = picked.map((n) => infoByNumber[n])
  const results = useMemo(() => searchElements(query, elementInfo), [query])

  const pick = (info: ElementInfo) => {
    const result = togglePick(picked, info.number)
    setPicked(result.next)
    if (result.kind === 'full') setMessage(c.full)
    else if (result.kind === 'added') setMessage(c.added(nameOf(info)))
    else setMessage(c.removed(nameOf(info)))
  }

  const addFromSearch = (event: FormEvent) => {
    event.preventDefault()
    if (results[0]) {
      if (!picked.includes(results[0].number)) pick(results[0])
      setQuery('')
    }
  }

  const switchMode = (next: 'compare' | 'trend') => {
    setMode(next)
    setBigTiles(next === 'compare' && narrow)
  }

  const openTrend = (key: NumericKey) => {
    setTrendKey(key)
    setOpened(null)
    switchMode('trend')
  }

  const trendValues = useMemo(() => elementInfo.map((info) => numericValue(info, trendKey)), [trendKey])
  const trendScale = useMemo(() => scaleFor(trendValues, { log: trendKey === 'density' }), [trendValues, trendKey])
  const trendText = c.props[trendKey]
  const trendExtremes = useMemo(() => extremes(elementInfo, trendKey), [trendKey])
  const openedInfo = opened !== null ? infoByNumber[opened] : null

  const placeText = (info: ElementInfo) => {
    const place = placeFromGrid(info.column, info.row)
    const roman = romanGroup(place.group)
    const group = place.group === null ? c.fBlock : c.group(roman ? `${place.group} (${roman})` : String(place.group))
    return `${group} · ${c.period(place.period)}`
  }

  const stateText = (info: ElementInfo) => {
    if (!info.state) return c.noData
    return `${c.states[info.state]}${info.statePredicted ? ` (${c.predicted})` : ''}`
  }

  const tempText = (kelvin: number | null) => (kelvin === null ? null : `${celsiusText(kelvin)} °C (${kelvin} K)`)

  return (
    <div className="cmp">
      <div className="cmp-modes" role="group" aria-label={c.modeLabel}>
        <button type="button" className="cmp-mode" aria-pressed={mode === 'compare'} onClick={() => switchMode('compare')}>
          {c.compare}
        </button>
        <button type="button" className="cmp-mode" aria-pressed={mode === 'trend'} onClick={() => switchMode('trend')}>
          {c.trend}
        </button>
      </div>

      {mode === 'compare' ? (
        <>
          <div className="cmp-picker">
            <form className="cmp-search" onSubmit={addFromSearch} role="search">
              <label htmlFor="cmp-find">{c.findLabel}</label>
              <div className="cmp-search-row">
                <input
                  id="cmp-find"
                  type="search"
                  value={query}
                  placeholder={c.findPlaceholder}
                  autoComplete="off"
                  onChange={(event) => setQuery(event.target.value)}
                />
                <button type="submit" className="cmp-btn" disabled={results.length === 0}>
                  {c.add}
                </button>
              </div>
              {query.trim() !== '' && (
                <div className="cmp-results">
                  {results.length === 0 ? (
                    <p className="cmp-dim">{c.noMatch}</p>
                  ) : (
                    results.map((info) => (
                      <button
                        key={info.number}
                        type="button"
                        className="cmp-result"
                        aria-pressed={picked.includes(info.number)}
                        style={{ '--cat': `var(--${info.category})` } as CSSProperties}
                        onClick={() => pick(info)}
                      >
                        <strong>{info.symbol}</strong> {nameOf(info)} <span className="cmp-dim">{info.number}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </form>
            <div className="cmp-quick">
              <span className="cmp-quick-label">{c.quick}</span>
              <div className="cmp-chips">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className="cmp-chip"
                    aria-pressed={preset.numbers.length === picked.length && preset.numbers.every((n) => picked.includes(n))}
                    onClick={() => {
                      setPicked(preset.numbers)
                      setMessage('')
                    }}
                  >
                    {c.presets[preset.id]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="cmp-table-bar">
            <span className="cmp-count">{c.pickedCount(picked.length)}</span>
            <button type="button" className="cmp-btn cmp-size" aria-pressed={bigTiles} onClick={() => setBigTiles((v) => !v)}>
              {bigTiles ? c.fitTable : c.bigTiles}
            </button>
          </div>
          <MiniTable
            elements={elementInfo}
            picked={picked}
            big={bigTiles}
            label={c.tableLabel}
            cellLabel={(info) => `${nameOf(info)}, ${info.number}`}
            onPick={pick}
          />
          <p className="cmp-message" aria-live="polite">
            {picked.length < 2 ? c.needTwo : message}
          </p>

          <div className="cmp-cards">
            {pickedInfo.map((info, index) => {
              return (
                <article key={info.number} className="cmp-card" style={{ '--cat': `var(--${info.category})`, '--pick': BAR_COLOURS[index] } as CSSProperties}>
                  <header className="cmp-card-head">
                    <div className="cmp-tile" aria-hidden="true">
                      <span className="cmp-tile-z">{info.number}</span>
                      <span className="cmp-tile-sym">{info.symbol}</span>
                    </div>
                    <div className="cmp-card-name">
                      <h3>{nameOf(info)}</h3>
                      {lang === 'rw' && info.nameRw && <span className="cmp-dim">{info.name}</span>}
                      <span className="cmp-cat">{c.categories[info.category]}</span>
                    </div>
                    <button type="button" className="cmp-remove" aria-label={c.remove(nameOf(info))} onClick={() => pick(info)}>
                      ×
                    </button>
                  </header>
                  <dl className="cmp-props">
                    <Row label={c.number} value={String(info.number)} />
                    <Row label={c.mass} value={typeof info.mass === 'number' ? String(info.mass) : `${info.mass} · ${c.massNumber}`} />
                    <Row label={c.place} value={placeText(info)} />
                    <Row label={c.shells} value={info.shells.join(', ')} />
                    <Row label={c.state} value={stateText(info)} />
                    <Row label={c.melting} value={tempText(info.meltingK)} noData={c.noData} />
                    <Row label={c.boiling} value={tempText(info.boilingK)} noData={c.noData} />
                    <Row label={c.density} value={valueText(info, 'density')} noData={c.noData} />
                    <Row label={c.electronegativity} value={valueText(info, 'electronegativity')} noData={c.noData} />
                    <Row label={c.radius} value={valueText(info, 'atomicRadiusPm')} noData={c.noData} />
                    <Row label={c.ionisation} value={valueText(info, 'ionizationEv')} noData={c.noData} />
                    <Row
                      label={c.discovered}
                      value={info.discovered === null ? null : info.discovered === 'ancient' ? c.ancient : String(info.discovered)}
                      noData={c.noData}
                    />
                    <Row
                      label={c.oxidation}
                      value={info.oxidationStates.length > 0 ? info.oxidationStates.map(signed).join(', ') : null}
                      noData={c.noData}
                    />
                  </dl>
                </article>
              )
            })}
          </div>

          {pickedInfo.length > 0 && (
            <section className="cmp-bars" aria-label={c.barsTitle}>
              <h3>{c.barsTitle}</h3>
              <div className="cmp-bar-grid">
                {NUMERIC_KEYS.map((key) => {
                  const values = pickedInfo.map((info) => numericValue(info, key))
                  const scale = scaleFor(values, { fromZero: true })
                  const text = c.props[key]
                  return (
                    <div key={key} className="cmp-bar-group">
                      <h4>
                        {text.label}
                        {text.unit && <span className="cmp-dim"> ({text.unit})</span>}
                        <button type="button" className="cmp-mapit" onClick={() => openTrend(key)} aria-label={`${c.trend}: ${text.label}`}>
                          {c.trend} →
                        </button>
                      </h4>
                      {pickedInfo.map((info, index) => {
                        const value = values[index]
                        const shown = valueText(info, key)
                        return (
                          <div key={info.number} className="cmp-bar-row">
                            <span className="cmp-bar-sym">{info.symbol}</span>
                            <span className="cmp-bar-track">
                              {value !== null && scale && (
                                <span
                                  className="cmp-bar-fill"
                                  style={{ width: `${Math.max(1.5, scalePosition(scale, value) * 100)}%`, background: BAR_COLOURS[index] }}
                                />
                              )}
                            </span>
                            <span className={`cmp-bar-val${shown === null ? ' none' : ''}`}>{shown ?? c.noData}</span>
                          </div>
                        )
                      })}
                    </div>
                  )
                })}
              </div>
              <p className="cmp-dim cmp-note">{c.barsNote}</p>
            </section>
          )}
        </>
      ) : (
        <>
          <div className="cmp-props-pick" role="group" aria-label={c.property}>
            {NUMERIC_KEYS.map((key) => (
              <button key={key} type="button" className="cmp-chip" aria-pressed={trendKey === key} onClick={() => openTrend(key)}>
                {c.props[key].label}
              </button>
            ))}
          </div>
          <p className="cmp-trend-text">{trendText.trend}</p>
          <div className="cmp-table-bar">
            <Legend scale={trendScale} keyName={trendKey} title={`${c.legend}${trendText.unit ? ` (${trendText.unit})` : ''}${trendKey === 'density' ? ` · ${c.logScale}` : ''}`} noData={c.legendNoData} />
            <button type="button" className="cmp-btn cmp-size" aria-pressed={bigTiles} onClick={() => setBigTiles((v) => !v)}>
              {bigTiles ? c.fitTable : c.bigTiles}
            </button>
          </div>
          <MiniTable
            elements={elementInfo}
            picked={picked}
            big={bigTiles}
            current={opened}
            label={c.heatTableLabel(trendText.label)}
            cellLabel={(info) => `${nameOf(info)}: ${valueText(info, trendKey) ?? c.noData}`}
            look={(info) => {
              const value = numericValue(info, trendKey)
              const background = heatColour(value, trendScale)
              return {
                background,
                color: value === null ? '#c5cedb' : textOn(background),
                note: value === null ? '–' : tickText(trendKey, value),
                noData: value === null,
              }
            }}
            onPick={(info) => setOpened(info.number)}
          />
          <div className="cmp-readout" aria-live="polite">
            {openedInfo ? (
              <p>
                <strong>
                  {openedInfo.symbol} · {nameOf(openedInfo)}
                </strong>
                : {valueText(openedInfo, trendKey) ?? c.noData} <span className="cmp-dim">({placeText(openedInfo)})</span>
              </p>
            ) : (
              <p className="cmp-dim">{c.tapCell}</p>
            )}
            {trendExtremes && (
              <p>
                {c.highest}: <strong>{trendExtremes.highest.symbol}</strong> {valueText(trendExtremes.highest, trendKey)} · {c.lowest}:{' '}
                <strong>{trendExtremes.lowest.symbol}</strong> {valueText(trendExtremes.lowest, trendKey)}
              </p>
            )}
          </div>
        </>
      )}

      <TryThis
        items={[
          { question: c.tryQ1, answer: c.tryA1, action: { label: c.tryAct1, run: () => { setPicked([11, 19]); switchMode('compare') } } },
          { question: c.tryQ2, answer: c.tryA2, action: { label: c.tryAct2, run: () => { setPicked([3, 11, 19]); switchMode('compare') } } },
          { question: c.tryQ3, answer: c.tryA3, action: { label: c.tryAct3, run: () => openTrend('electronegativity') } },
          { question: c.tryQ4, answer: c.tryA4, action: { label: c.tryAct4, run: () => { setPicked([80, 35]); switchMode('compare') } } },
        ]}
      />
      <p className="cmp-source">{c.source}</p>
    </div>
  )
}

function Row({ label, value, noData }: { label: string; value: string | null; noData?: string }) {
  return (
    <div className="cmp-prop">
      <dt>{label}</dt>
      <dd className={value === null ? 'none' : undefined}>{value ?? noData}</dd>
    </div>
  )
}

function Legend({ scale, keyName, title, noData }: { scale: ReturnType<typeof scaleFor>; keyName: NumericKey; title: string; noData: string }) {
  if (!scale) return null
  const ticks = legendTicks(scale, 5)
  const stops = Array.from({ length: 9 }, (_, i) => `${rampColour(i / 8)} ${(i / 8) * 100}%`).join(', ')
  return (
    <div className="cmp-legend">
      <span className="cmp-legend-title">{title}</span>
      <div className="cmp-legend-row">
        <div className="cmp-legend-scale">
          <span className="cmp-legend-bar" style={{ background: `linear-gradient(90deg, ${stops})` }} aria-hidden="true" />
          <span className="cmp-legend-ticks">
            {ticks.map((tick, index) => (
              <span key={index}>{tickText(keyName, tick)}</span>
            ))}
          </span>
        </div>
        <span className="cmp-legend-none">
          <span className="cmp-legend-swatch" aria-hidden="true" /> {noData}
        </span>
      </div>
    </div>
  )
}

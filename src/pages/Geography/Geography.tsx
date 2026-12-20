import { ReactNode, Suspense, lazy } from 'react'
import { LabEntry, LabTabs, useLabHash } from '../../components/LabTabs/LabTabs'
import { LabSkeleton } from '../../components/LazyPage'
import { useCopy } from '../../i18n/copy'
import { useI18n } from '../../i18n/LanguageContext'
import MapExplorer from './MapExplorer'
import TerrainEras from './TerrainEras'
import './common/common.css'
import './geography.css'

const TerrainLab = lazy(() => import('./terrain3d/TerrainLab'))
const PopulationLab = lazy(() => import('./population/PopulationLab'))
const ClimateLab = lazy(() => import('./climate/ClimateLab'))
const FarmingLab = lazy(() => import('./farming/FarmingLab'))
const ResourcesLab = lazy(() => import('./resources/ResourcesLab'))
const HazardsLab = lazy(() => import('./hazards/HazardsLab'))

const en = {
  nav: 'Geography labs',
  mapTab: 'Provinces and districts',
  mapBlurb:
    'Tap a province on the map, then a district, to read about it and list its sectors. The lesson cards below follow the place you choose.',
  erasTab: 'How the land changed',
  erasBlurb:
    'The hills were not always this steep. Step through five eras of the same west-to-east slice. Ages are approximate. Left is west, toward Lake Kivu. Right is east.',
  terrainTab: '3D terrain',
  terrainBlurb: 'Turn a relief model of Rwanda. Stretch the heights, read a point, and cut a profile from Lake Kivu to the eastern plains.',
  populationTab: 'Population',
  populationBlurb: 'Colour the 30 districts by people, by people per square kilometre, or by growth between the 2012 and 2022 censuses.',
  climateTab: 'Rain and temperature',
  climateBlurb: 'Compare six weather stations, month by month. The long rains and the long dry season show up in the bars.',
  farmingTab: 'Farming',
  farmingBlurb: 'See where Season A 2026 grew maize, banana, potato and the other food crops, and where the tea factories are.',
  resourcesTab: 'Resources',
  resourcesBlurb: 'Cassiterite, wolframite and coltan, the power plants that use water, methane, peat and sun, and the lakes and parks.',
  hazardsTab: 'Volcanoes and earthquakes',
  hazardsBlurb: 'The Virunga volcanoes, including the active ones across the border, and a sketch of the February 2008 Lake Kivu earthquake.',
  loading: 'Opening this lab…',
}

const rw: typeof en = {
  nav: 'Laboratwari za jeografi',
  mapTab: 'Intara n’uturere',
  mapBlurb:
    'Kanda ku ntara ku ikarita, hanyuma ku karere, usome ibiyerekeye kandi urebe imirenge yako. Amakarita y’amasomo ari hasi akurikira aho wahisemo.',
  erasTab: 'Uko ubutaka bwahindutse',
  erasBlurb:
    'Imisozi ntizahoraga ziremereye. Nyura mu bihe bitanu by’igice kimwe, kuva iburengerazuba ujya iburasirazuba. Imyaka ni iyegeranye. Ibumoso ni iburengerazuba, aho Kivu iri. Iburyo ni iburasirazuba.',
  terrainTab: 'Imisozi mu 3D',
  terrainBlurb: 'Zungurukisha ishusho y’imisozi y’u Rwanda. Kongera uburebure, soma ahantu, ukate igice kuva Kivu kugeza iburasirazuba.',
  populationTab: 'Abaturage',
  populationBlurb: 'Andika uturere 30 ukurikije abaturage, abaturage kuri kilometero kare, cyangwa ukwiyongera hagati y’ibarura rya 2012 na 2022.',
  climateTab: 'Imvura n’ubushyuhe',
  climateBlurb: 'Gereranya ibirombe bitandatu, ukwezi ku kwezi. Imvura y’igihe kirekire n’izuba ry’igihe kirekire bigaragara mu mishinga.',
  farmingTab: 'Uburimi',
  farmingBlurb: 'Reba aho igihembwe A 2026 cyahinze ibigori, ibitoki, ibirayi n’andi bihingwa, n’aho inganda za icyayi ziri.',
  resourcesTab: 'Umutungo kamere',
  resourcesBlurb: 'Kasiterite, wolframite na coltan, ingomero z’amashanyarazi z’amazi, metani, peat n’izuba, n’ibiyaga n’pariki.',
  hazardsTab: 'Ibirunga n’ibinyoteri',
  hazardsBlurb: 'Ibirunga bya Virunga, harimo n’ibikora hirya y’umupaka, n’icyigisho cy’inyoteri ya Kivu yo muri Gashyantare 2008.',
  loading: 'Turimo gufungura iyi laboratwari…',
}

export default function Geography() {
  const { t } = useI18n()
  const c = useCopy({ en, rw })

  const load = (node: ReactNode) => (
    <Suspense fallback={<LabSkeleton label={c.loading} />}>{node}</Suspense>
  )
  const labs: LabEntry[] = [
    { id: 'map-explorer', label: c.mapTab, blurb: c.mapBlurb, render: () => <MapExplorer />, bare: true },
    { id: 'terrain-3d', label: c.terrainTab, blurb: c.terrainBlurb, render: () => load(<TerrainLab />), bare: true },
    { id: 'population', label: c.populationTab, blurb: c.populationBlurb, render: () => load(<PopulationLab />), bare: true },
    { id: 'climate', label: c.climateTab, blurb: c.climateBlurb, render: () => load(<ClimateLab />), bare: true },
    { id: 'farming', label: c.farmingTab, blurb: c.farmingBlurb, render: () => load(<FarmingLab />), bare: true },
    { id: 'resources', label: c.resourcesTab, blurb: c.resourcesBlurb, render: () => load(<ResourcesLab />), bare: true },
    { id: 'volcanoes', label: c.hazardsTab, blurb: c.hazardsBlurb, render: () => load(<HazardsLab />), bare: true },
    { id: 'past-landscapes', label: c.erasTab, blurb: c.erasBlurb, render: () => <TerrainEras />, bare: true },
  ]
  const [active, select] = useLabHash(
    labs.map((lab) => lab.id),
    'map-explorer',
  )

  return (
    <div className="geo-page">
      <header className="geo-hero">
        <div className="geo-hero-text">
          <span className="geo-flag" aria-hidden>
            &#127479;&#127484;
          </span>
          <h1>{t('geo.title')}</h1>
          <p>{t('geo.intro')}</p>
        </div>
        <div className="geo-hero-stats">
          <div>
            <span className="stat-num">5</span>
            <span className="stat-cap">{t('geo.provinces')}</span>
          </div>
          <div>
            <span className="stat-num">30</span>
            <span className="stat-cap">{t('geo.districts')}</span>
          </div>
          <div>
            <span className="stat-num">416</span>
            <span className="stat-cap">{t('geo.sectors')}</span>
          </div>
        </div>
      </header>

      <LabTabs labs={labs} active={active} onSelect={select} label={c.nav} accent="var(--post-transition-metal)" />
    </div>
  )
}

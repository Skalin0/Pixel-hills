import { LabEntry, LabTabs, useLabHash } from '../../components/LabTabs/LabTabs'
import { useCopy } from '../../i18n/copy'
import { useI18n } from '../../i18n/LanguageContext'
import MapExplorer from './MapExplorer'
import TerrainEras from './TerrainEras'
import './geography.css'

const en = {
  nav: 'Geography labs',
  mapTab: 'Provinces and districts',
  mapBlurb:
    'Tap a province on the map, then a district, to read about it and list its sectors. The lesson cards below follow the place you choose.',
  erasTab: 'How the land changed',
  erasBlurb:
    'The hills were not always this steep. Step through five eras of the same west-to-east slice. Ages are approximate. Left is west, toward Lake Kivu. Right is east.',
}

const rw: typeof en = {
  nav: 'Laboratwari za jeografi',
  mapTab: 'Intara n’uturere',
  mapBlurb:
    'Kanda ku ntara ku ikarita, hanyuma ku karere, usome ibiyerekeye kandi urebe imirenge yako. Amakarita y’amasomo ari hasi akurikira aho wahisemo.',
  erasTab: 'Uko ubutaka bwahindutse',
  erasBlurb:
    'Imisozi ntizahoraga ziremereye. Nyura mu bihe bitanu by’igice kimwe, kuva iburengerazuba ujya iburasirazuba. Imyaka ni iyegeranye. Ibumoso ni iburengerazuba, aho Kivu iri. Iburyo ni iburasirazuba.',
}

export default function Geography() {
  const { t } = useI18n()
  const c = useCopy({ en, rw })

  const labs: LabEntry[] = [
    { id: 'map-explorer', label: c.mapTab, blurb: c.mapBlurb, render: () => <MapExplorer />, bare: true },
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

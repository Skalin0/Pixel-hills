import { useEffect } from 'react'
import { useI18n } from '../../i18n/LanguageContext'
import { useSurface } from '../../i18n/surface'
import type { MessageKey } from '../../i18n/locales/en'
import { useModuleActivity } from '../../study/useModuleActivity'
import CircuitSim from './CircuitSim'
import OpticsSim from './OpticsSim'
import ProjectileSim from './ProjectileSim'
import WaveSim from './WaveSim'
import './physics.css'

const sections: Array<{ id: string; label: MessageKey }> = [
  { id: 'projectile-motion', label: 'phys.projectile' },
  { id: 'simple-circuits', label: 'phys.circuits' },
  { id: 'waves', label: 'phys.waves' },
  { id: 'optics', label: 'phys.optics' },
]

export default function Physics() {
  useModuleActivity('physics')
  const { t } = useI18n()
  const { phys: p } = useSurface()

  useEffect(() => {
    const id = window.location.hash.replace('#', '')
    if (!id) return
    document.getElementById(id)?.scrollIntoView()
  }, [])

  return (
    <div className="physics-page">
      <div className="physics-intro">
        <h1>{t('phys.title')}</h1>
        <p>{t('phys.intro')}</p>
      </div>

      <nav className="physics-nav" aria-label={t('phys.nav')}>
        {sections.map((section) => (
          <a key={section.id} href={`#${section.id}`}>
            {t(section.label)}
          </a>
        ))}
      </nav>

      <section className="sim-card" id="projectile-motion">
        <div className="sim-card-head">
          <h2>{t('phys.projectile')}</h2>
          <p>{p.projectile}</p>
        </div>
        <ProjectileSim />
      </section>

      <section className="sim-card" id="simple-circuits">
        <div className="sim-card-head">
          <h2>{t('phys.circuits')}</h2>
          <p>{p.circuits}</p>
        </div>
        <CircuitSim />
      </section>

      <section className="sim-card" id="waves">
        <div className="sim-card-head">
          <h2>{t('phys.waves')}</h2>
          <p>{p.waves}</p>
        </div>
        <WaveSim />
      </section>

      <section className="sim-card" id="optics">
        <div className="sim-card-head">
          <h2>{t('phys.optics')}</h2>
          <p>{p.optics}</p>
        </div>
        <OpticsSim />
      </section>
    </div>
  )
}

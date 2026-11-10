import { useEffect } from 'react'
import { useI18n } from '../../i18n/LanguageContext'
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
          <p>
            A projectile launched at an angle follows a parabola. The metre grid covers the whole
            graph: read the distance across the ground and the height from the labels. The squares
            stay square, and the numbers stay true distances.
          </p>
        </div>
        <ProjectileSim />
      </section>

      <section className="sim-card" id="simple-circuits">
        <div className="sim-card-head">
          <h2>{t('phys.circuits')}</h2>
          <p>
            One battery, one switch, and one bulb in a single loop. Current is voltage divided by
            the bulb&apos;s resistance. Opening the switch breaks the loop, so the current falls to zero
            and the bulb goes out. The dots show the direction of conventional current.
          </p>
        </div>
        <CircuitSim />
      </section>

      <section className="sim-card" id="waves">
        <div className="sim-card-head">
          <h2>{t('phys.waves')}</h2>
          <p>
            This is a transverse wave on an 8 metre line. Amplitude is how far a point moves from
            rest. Wavelength is the distance from one crest to the next. Wave speed is frequency
            times wavelength.
          </p>
        </div>
        <WaveSim />
      </section>

      <section className="sim-card" id="optics">
        <div className="sim-card-head">
          <h2>{t('phys.optics')}</h2>
          <p>
            Three rays locate the image: one parallel to the axis, one through the centre, and one
            through a focus. Distances are in centimetres. A positive image distance is a real image.
            A negative image distance is a virtual image, drawn with dashed rays.
          </p>
        </div>
        <OpticsSim />
      </section>
    </div>
  )
}

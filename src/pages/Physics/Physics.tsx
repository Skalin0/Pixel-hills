import { useEffect } from 'react'
import { useI18n } from '../../i18n/LanguageContext'
import { useModuleActivity } from '../../study/useModuleActivity'
import CircuitSim from './CircuitSim'
import OpticsSim from './OpticsSim'
import ProjectileSim from './ProjectileSim'
import WaveSim from './WaveSim'
import './physics.css'

const sections = [
  { id: 'projectile-motion', en: 'Projectile motion', rw: 'Kugenda kw’ibintu bikubiswe' },
  { id: 'simple-circuits', en: 'Simple circuits', rw: 'Amashanyarazi yoroshye' },
  { id: 'waves', en: 'Waves', rw: 'Imiraba' },
  { id: 'optics', en: 'Optics', rw: 'Optiki' },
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
        <h1>{t('Physics — Simulations', 'Fiziki — imyitozo')}</h1>
        <p>
          {t(
            'Change one quantity at a time and watch the picture respond. Distances on the projectile and wave diagrams are in metres.',
            'Hindura igipimo kimwe icyaricyo, urebe ishusho ihinduka. Intera ku mashusho y’ibintu bikubiswe no ku miraba ni metero.',
          )}
        </p>
      </div>

      <nav className="physics-nav" aria-label="Physics simulations">
        {sections.map((section) => (
          <a key={section.id} href={`#${section.id}`}>
            {t(section.en, section.rw)}
          </a>
        ))}
      </nav>

      <section className="sim-card" id="projectile-motion">
        <div className="sim-card-head">
          <h2>{t('Projectile motion', 'Kugenda kw’ibintu bikubiswe')}</h2>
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
          <h2>{t('Simple circuits', 'Amashanyarazi yoroshye')}</h2>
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
          <h2>{t('Waves', 'Imiraba')}</h2>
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
          <h2>{t('Optics', 'Optiki')}</h2>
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

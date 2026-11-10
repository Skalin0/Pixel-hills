import { useEffect } from 'react'
import { useModuleActivity } from '../../study/useModuleActivity'
import CircuitSim from './CircuitSim'
import OpticsSim from './OpticsSim'
import ProjectileSim from './ProjectileSim'
import WaveSim from './WaveSim'
import './physics.css'

const sections = [
  { id: 'projectile-motion', label: 'Projectile motion' },
  { id: 'simple-circuits', label: 'Simple circuits' },
  { id: 'waves', label: 'Waves' },
  { id: 'optics', label: 'Optics' },
]

export default function Physics() {
  useModuleActivity('physics')

  useEffect(() => {
    const id = window.location.hash.replace('#', '')
    if (!id) return
    document.getElementById(id)?.scrollIntoView()
  }, [])

  return (
    <div className="physics-page">
      <div className="physics-intro">
        <h1>Physics &mdash; Simulations</h1>
        <p>
          Change one quantity at a time and watch the picture respond. Distances on the projectile
          and wave diagrams are in metres.
        </p>
      </div>

      <nav className="physics-nav" aria-label="Physics simulations">
        {sections.map((section) => (
          <a key={section.id} href={`#${section.id}`}>
            {section.label}
          </a>
        ))}
      </nav>

      <section className="sim-card" id="projectile-motion">
        <div className="sim-card-head">
          <h2>Projectile motion</h2>
          <p>
            A projectile launched at an angle follows a parabola. The grid is in metres: read the
            distance across the ground and the height from the labels. The view rescales so the
            whole flight fits, and the numbers stay true distances.
          </p>
        </div>
        <ProjectileSim />
      </section>

      <section className="sim-card" id="simple-circuits">
        <div className="sim-card-head">
          <h2>Simple circuits</h2>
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
          <h2>Waves</h2>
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
          <h2>Optics</h2>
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

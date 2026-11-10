import { useModuleActivity } from '../../study/useModuleActivity'
import ProjectileSim from './ProjectileSim'
import './physics.css'

const roadmap = [
  { title: 'Projectile motion', status: 'Live', note: 'Adjust angle, speed and gravity.' },
  { title: 'Simple circuits', status: 'Planned', note: 'Battery, bulb and switch with current flow.' },
  { title: 'Waves', status: 'Planned', note: 'Change frequency and amplitude on a sine wave.' },
  { title: 'Optics', status: 'Planned', note: 'Trace light rays through lenses and mirrors.' },
]

export default function Physics() {
  useModuleActivity('physics')
  return (
    <div className="physics-page">
      <div className="physics-intro">
        <h1>Physics &mdash; Simulations</h1>
        <p>
          Learn by experimenting. Change the inputs and watch the physics respond in
          real time. First up: projectile motion.
        </p>
        <span className="preview-tag physics">Early preview &middot; more simulations coming</span>
      </div>

      <section className="sim-card">
        <div className="sim-card-head">
          <h2>Projectile Motion</h2>
          <p>
            A projectile launched at an angle follows a parabola. Horizontal velocity
            stays constant while gravity pulls it down &mdash; try different settings.
          </p>
        </div>
        <ProjectileSim />
      </section>

      <section className="physics-roadmap">
        <h2>Coming next</h2>
        <div className="roadmap-grid">
          {roadmap.map((item) => (
            <div key={item.title} className={`roadmap-item${item.status === 'Live' ? ' live' : ''}`}>
              <div className="roadmap-top">
                <h3>{item.title}</h3>
                <span className="roadmap-status">{item.status}</span>
              </div>
              <p>{item.note}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

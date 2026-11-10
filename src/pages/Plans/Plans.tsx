import { CSSProperties, useState } from 'react'
import { Link } from 'react-router-dom'
import { Level, levels, PlanSubject, tracks } from '../../data/studyPlans'
import './plans.css'

const subjectColor: Record<PlanSubject, string> = {
  Chemistry: 'var(--post-transition-metal)',
  Biology: 'var(--other-nonmetal)',
  Physics: 'var(--noble-gas)',
  Geography: 'var(--metalloid)',
}

export default function Plans() {
  const [level, setLevel] = useState<Level>('basics')
  const active = levels.find((l) => l.id === level)!
  const levelTracks = tracks.filter((t) => t.level === level)

  return (
    <div className="plans-page">
      <header className="plans-intro">
        <h1>Study Plans</h1>
        <p>
          Learn at your own pace. Pick a level &mdash; whether you want the basics or you&rsquo;re
          ready for the complex topics &mdash; and follow a guided track for each subject.
        </p>
      </header>

      <div className="level-tabs">
        {levels.map((l) => (
          <button
            key={l.id}
            className={`level-tab${level === l.id ? ' active' : ''}`}
            onClick={() => setLevel(l.id)}
          >
            <span className="level-tab-name">{l.name}</span>
            <span className="level-tab-tagline">{l.tagline}</span>
          </button>
        ))}
      </div>

      <div className="level-desc">{active.description}</div>

      <div className="track-grid">
        {levelTracks.map((t) => (
          <article
            className="track-card"
            key={`${t.level}-${t.subject}`}
            style={{ '--tc': subjectColor[t.subject] } as CSSProperties}
          >
            <div className="track-top">
              <span className="track-subject">{t.subject}</span>
              <span className="track-duration">{t.duration}</span>
            </div>
            <h3>{t.title}</h3>
            <p className="track-desc">{t.description}</p>

            <div className="track-topics-label">What you&rsquo;ll cover</div>
            <ul className="track-topics">
              {t.topics.map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>

            <div className="track-outcome">
              <span className="outcome-label">By the end</span>
              {t.outcome}
            </div>

            <Link className="track-cta" to={t.to}>
              Start this plan &rarr;
            </Link>
          </article>
        ))}
      </div>
    </div>
  )
}

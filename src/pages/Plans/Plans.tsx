import { CSSProperties, useState } from 'react'
import { Link } from 'react-router-dom'
import { Level, levels, PlanSubject, tracks } from '../../data/studyPlans'
import { LEVEL_RW, TRACK_RW } from '../../data/studyPlansRw'
import { useI18n } from '../../i18n/LanguageContext'
import { useSurface } from '../../i18n/surface'
import './plans.css'

const subjectColor: Record<PlanSubject, string> = {
  Chemistry: 'var(--post-transition-metal)',
  Biology: 'var(--other-nonmetal)',
  Physics: 'var(--noble-gas)',
  Geography: 'var(--metalloid)',
}

export default function Plans() {
  const { lang } = useI18n()
  const { plans: copy } = useSurface()
  const [level, setLevel] = useState<Level>('basics')
  const active = levels.find((l) => l.id === level)!
  const levelTracks = tracks.filter((t) => t.level === level)

  return (
    <div className="plans-page">
      <header className="plans-intro">
        <h1>{copy.title}</h1>
        <p>{copy.intro}</p>
      </header>

      <div className="level-tabs">
        {levels.map((l) => (
          <button
            key={l.id}
            className={`level-tab${level === l.id ? ' active' : ''}`}
            onClick={() => setLevel(l.id)}
          >
            <span className="level-tab-name">{lang === 'rw' ? LEVEL_RW[l.id].name : l.name}</span>
            <span className="level-tab-tagline">{lang === 'rw' ? LEVEL_RW[l.id].tagline : l.tagline}</span>
          </button>
        ))}
      </div>

      <div className="level-desc">{lang === 'rw' ? LEVEL_RW[active.id].description : active.description}</div>

      <div className="track-grid">
        {levelTracks.map((t) => (
          <article
            className="track-card"
            key={`${t.level}-${t.subject}`}
            style={{ '--tc': subjectColor[t.subject] } as CSSProperties}
          >
            <div className="track-top">
              <span className="track-subject">{copy.subjects[t.subject]}</span>
              <span className="track-duration">{lang === 'rw' ? TRACK_RW[`${t.level}-${t.subject}`]?.duration ?? t.duration : t.duration}</span>
            </div>
            <h3>{lang === 'rw' ? TRACK_RW[`${t.level}-${t.subject}`]?.title ?? t.title : t.title}</h3>
            <p className="track-desc">{lang === 'rw' ? TRACK_RW[`${t.level}-${t.subject}`]?.description ?? t.description : t.description}</p>

            <div className="track-topics-label">{copy.cover}</div>
            <ul className="track-topics">
              {(lang === 'rw' ? TRACK_RW[`${t.level}-${t.subject}`]?.topics ?? t.topics : t.topics).map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>

            <div className="track-outcome">
              <span className="outcome-label">{copy.end}</span>
              {lang === 'rw' ? TRACK_RW[`${t.level}-${t.subject}`]?.outcome ?? t.outcome : t.outcome}
            </div>

            <Link className="track-cta" to={t.to}>
              {copy.start} &rarr;
            </Link>
          </article>
        ))}
      </div>
    </div>
  )
}

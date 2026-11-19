import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/LanguageContext'
import type { MessageKey } from '../i18n/locales/en'
import { useSurface } from '../i18n/surface'
import './Home.css'

const featureIcons = ['\u25C6', '\u2726', '\u25A4', '\u2697', '\u25C8', '\u25C9']

const subjects: Array<{
  cls: string
  to: string
  glyph: string
  name: MessageKey
  body: MessageKey
  lessons: MessageKey
  level: MessageKey
}> = [
  { cls: 'c-chem', to: '/chemistry', glyph: '\u2697', name: 'home.chem.name', body: 'home.chem.body', lessons: 'home.chem.lessons', level: 'home.chem.level' },
  { cls: 'c-bio', to: '/biology', glyph: '\u2661', name: 'home.bio.name', body: 'home.bio.body', lessons: 'home.bio.lessons', level: 'home.bio.level' },
  { cls: 'c-phys', to: '/physics', glyph: '\u21AF', name: 'home.phys.name', body: 'home.phys.body', lessons: 'home.phys.lessons', level: 'home.phys.level' },
  { cls: 'c-geo', to: '/geography', glyph: '\u25C9', name: 'home.geo.name', body: 'home.geo.body', lessons: 'home.geo.lessons', level: 'home.geo.level' },
]

export default function Home() {
  const { t } = useI18n()
  const { home: h } = useSurface()
  return (
    <div className="pixel-landing">
      {/* HERO */}
      <section className="hero">
        <div className="grid-bg" />
        <div className="wrap hero-grid">
          <div>
            <span className="eyebrow mono">&#9679; {h.eyebrow}</span>
            <h1 className="display">
              {t('home.hero1')}{' '}
              <span className="accent">{t('home.hero2')}</span>
            </h1>
            <p className="hero-sub">{h.heroSub}</p>
            <div className="hero-actions">
              <Link className="btn-primary" to="/chemistry">
                {t('home.enter')} &rarr;
              </Link>
              <a className="btn-ghost" href="#subjects">
                {t('home.browse')}
              </a>
            </div>
          </div>

          <div className="specimen-stage">
            <div className="specimen s1">
              <div className="glyph">&#9879;</div>
              <div className="tag mono">{h.spec1tag}</div>
              <div className="name display">{h.spec1name}</div>
              <div className="meta mono">{h.spec1meta}</div>
            </div>
            <div className="specimen s2">
              <div className="glyph">&#9825;</div>
              <div className="tag mono">{h.spec2tag}</div>
              <div className="name display">{h.spec2name}</div>
              <div className="meta mono">{h.spec2meta}</div>
            </div>
            <div className="specimen s3">
              <div className="glyph">&#8623;</div>
              <div className="tag mono">{h.spec3tag}</div>
              <div className="name display">{h.spec3name}</div>
              <div className="meta mono">{h.spec3meta}</div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUSTED */}
      <div className="trusted">
        <div className="wrap">
          <span className="trusted-label">{h.trusted}</span>
          <div className="trusted-logos">
            <span>NorthBridge University</span>
            <span>Delta School District</span>
            <span>Ministry of Education</span>
            <span>Helix Labs</span>
          </div>
        </div>
      </div>

      {/* FEATURES */}
      <section className="section" id="features">
        <div className="wrap">
          <div className="section-label">{h.howLabel}</div>
          <h2 className="display">{h.howTitle}</h2>
          <p className="section-sub">{h.howSub}</p>
          <div className="feature-grid">
            {h.features.map((f, index) => (
              <div className="feature-card" key={f.title}>
                <div className="fi">{featureIcons[index]}</div>
                <h3>{f.title}</h3>
                <p>{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SUBJECTS */}
      <section className="section" id="subjects">
        <div className="wrap">
          <div className="section-label">{t('home.subjects')}</div>
          <h2 className="display">{t('home.pick')}</h2>
          <p className="section-sub">{h.subjectsSub}</p>
          <div className="subject-grid">
            {subjects.map((s) => (
              <Link className={`subject-card ${s.cls}`} to={s.to} key={s.name}>
                <div className="badge">MODULE</div>
                <div className="glyph">{s.glyph}</div>
                <h4>{t(s.name)}</h4>
                <p>{t(s.body)}</p>
                <div className="stats">
                  <span>{t(s.lessons)}</span>
                  <span>{t(s.level)}</span>
                </div>
                <div className="start">{t('home.start')} &rarr;</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section" id="cta">
        <div className="wrap">
          <div className="cta-panel">
            <div className="section-label" style={{ justifyContent: 'center', display: 'flex' }}>
              {h.ctaLabel}
            </div>
            <h2 className="display">{h.ctaTitle}</h2>
            <p>{h.ctaBody}</p>
            <Link className="btn-primary" to="/login" style={{ display: 'inline-flex' }}>
              {h.ctaButton} &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Landing footer band */}
      <footer className="landing-foot">
        <div className="wrap">
          <div className="foot-brand">
            <span className="dot" />
            Pixel<span style={{ color: 'var(--pl-muted-2)' }}>Hills</span>
          </div>
          <div className="footer-links">
            <a href="#subjects">{h.footSubjects}</a>
            <a href="#features">{h.footHow}</a>
            <Link to="/login">{h.footSign}</Link>
          </div>
        </div>
        <div className="wrap">
          <div className="foot-note">{h.footNote}</div>
        </div>
      </footer>
    </div>
  )
}

import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/LanguageContext'
import type { MessageKey } from '../i18n/locales/en'
import { useSurface } from '../i18n/surface'
import './Home.css'

const featureIcons = ['\u25C6', '\u2726', '\u25A4', '\u2697', '\u25C8', '\u25C9']
const discountIcons = ['\u{1F3EB}', '\u{1F3E2}', '\u{1F3DB}']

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
      {/* Advertisement / promo bar */}
      <div className="promo-bar">
        <span className="promo-pill">{h.promoPill}</span>
        <span>{h.promo}</span>
        <a href="#enterprise">{h.promoLink} &rarr;</a>
      </div>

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

      {/* ENTERPRISE & GOVERNMENT */}
      <section className="section" id="enterprise">
        <div className="wrap">
          <div className="section-label">{h.entLabel}</div>
          <h2 className="display">{h.entTitle}</h2>
          <p className="section-sub">{h.entSub}</p>

          <div className="ad-panel">
            <div>
              <span className="ad-flag">{h.adFlag}</span>
              <h3>{h.adTitle}</h3>
              <p>{h.adBody}</p>
              <div className="hero-actions">
                <Link className="btn-primary" to="/login">
                  {h.quote} &rarr;
                </Link>
                <a className="btn-ghost" href="#pricing">
                  {h.compare}
                </a>
              </div>
            </div>
            <div className="ad-figure">
              <div className="big">45%</div>
              <div className="cap mono">{h.adCap}</div>
            </div>
          </div>

          <div className="disc-grid">
            {h.discounts.map((d, index) => (
              <div className="disc-card" key={d.title}>
                <span className="disc-badge">{d.badge}</span>
                <div className="disc-ic">{discountIcons[index]}</div>
                <h4>{d.title}</h4>
                <p>{d.body}</p>
                <ul>
                  {d.perks.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="section" id="pricing">
        <div className="wrap">
          <div className="section-label">{h.priceLabel}</div>
          <h2 className="display">{h.priceTitle}</h2>
          <p className="section-sub">{h.priceSub}</p>
          <div className="pricing-grid">
            {h.plans.map((p, index) => (
              <div className={`price-card${index === 1 ? ' featured' : ''}`} key={p.name}>
                <div className="plan-name">{p.name}</div>
                <div className="plan-tag">{p.tag}</div>
                {p.discount && <span className="discount-flag">{p.discount}</span>}
                <div className="price">
                  {p.price}
                  {p.unit && <small>{p.unit}</small>}
                </div>
                {p.was ? <div className="was">{p.was}</div> : <div className="was">&nbsp;</div>}
                <ul>
                  {p.perks.map((perk) => (
                    <li key={perk}>{perk}</li>
                  ))}
                </ul>
                <Link className="price-cta" to="/login">
                  {p.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section" id="testimonials">
        <div className="wrap">
          <div className="section-label">{h.notesLabel}</div>
          <h2 className="display">{h.notesTitle}</h2>
          <div className="testi-grid">
            {h.notes.map((note) => (
              <div className="testi-card" key={note.name}>
                <p>&ldquo;{note.quote}&rdquo;</p>
                <div className="testi-who">
                  <div className="testi-avatar" style={{ background: 'rgba(94,234,212,0.15)', color: '#5EEAD4' }}>{note.name.slice(0, 2)}</div>
                  <div>
                    <div className="testi-name">{note.name}</div>
                    <div className="testi-role">{note.role}</div>
                  </div>
                </div>
              </div>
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
            <a href="#enterprise">{h.footEnt}</a>
            <a href="#pricing">{h.footPrice}</a>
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

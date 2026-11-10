import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/LanguageContext'
import './Home.css'

const features = [
  { icon: '\u25C6', title: '3D models you control', body: 'Rotate a human heart, spin a benzene ring, or drop a ball under changing gravity \u2014 built with real-time interaction, not screenshots.' },
  { icon: '\u2726', title: 'An AI tutor on every page', body: 'Stuck on why sodium is reactive? Ask. It explains at your level, gives hints instead of answers, and never judges a wrong guess.' },
  { icon: '\u25A4', title: 'Quizzes that show their work', body: 'Multiple choice, drag-and-drop, image questions \u2014 every result comes with the reasoning, not just a checkmark or an X.' },
  { icon: '\u2697', title: "A lab you can't break", body: 'Mix acid and metal, overheat a reaction, short a circuit. Nothing catches fire except the pixels.' },
  { icon: '\u25C8', title: 'Progress that means something', body: 'XP, streaks, and badges track real skill growth \u2014 charted weekly, not just a login counter.' },
  { icon: '\u25C9', title: 'Built for the classroom too', body: 'Teachers assign labs, watch quiz scores land in real time, and see exactly where a class gets stuck.' },
]

const subjects = [
  { cls: 'c-chem', to: '/chemistry', glyph: '\u2697', name: 'Chemistry', nameRw: 'Kimiyu', body: 'A periodic table, suggested reactions, and compound reactions such as sulfuric acid with sodium hydroxide.', bodyRw: 'Imbonerahamwe, imihurire isaba, n’imihurire y’ibivanze nk’aside y’isulfurike na NaOH.', lessons: '32 lessons', lessonsRw: 'Amasomo 32', level: 'Beginner+', levelRw: 'Intangiriro+' },
  { cls: 'c-bio', to: '/biology', glyph: '\u2661', name: 'Biology', nameRw: 'Ibinyabuzima', body: 'A clickable body — heart, lungs, brain — plus skeletal and nervous systems you can walk through.', bodyRw: 'Umubiri ukandwa — umutima, amahumyozi, ubwonko — n’amagufwa n’imitsi ushobora gukurikirana.', lessons: '28 lessons', lessonsRw: 'Amasomo 28', level: 'Beginner+', levelRw: 'Intangiriro+' },
  { cls: 'c-phys', to: '/physics', glyph: '\u21AF', name: 'Physics', nameRw: 'Fiziki', body: 'A metre grid for projectile motion, plus circuits, waves, and optics you can change live.', bodyRw: 'Urusobe rwa metero ku bintu bikubiswe, hamwe n’amashanyarazi, imiraba, n’optiki uhindura ako kanya.', lessons: '24 lessons', lessonsRw: 'Amasomo 24', level: 'Intermediate', levelRw: 'Hagati' },
  { cls: 'c-geo', to: '/geography', glyph: '\u25C9', name: 'Geography', nameRw: 'Jeografi', body: 'Study Rwanda on a real map: provinces, districts, sectors, rivers, climate, and how people use the land.', bodyRw: 'Iga Rwanda ku ikarita nyayo: intara, uturere, imirenge, inzuzi, ikirere, n’uko abantu bakoresha ubutaka.', lessons: '18 lessons', lessonsRw: 'Amasomo 18', level: 'Beginner', levelRw: 'Intangiriro' },
]

const discounts = [
  {
    ic: '\u{1F3EB}',
    badge: '50% off',
    title: 'Schools & Universities',
    body: 'Volume licensing for classrooms and campuses, with teacher dashboards and roster sync.',
    perks: ['Per-seat pricing from $3/student', 'Unlimited teacher accounts', 'LMS & SSO integration'],
  },
  {
    ic: '\u{1F3E2}',
    badge: '35% off',
    title: 'Enterprises',
    body: 'Upskill teams with interactive STEM labs, analytics, and custom-branded learning paths.',
    perks: ['Custom content & branding', 'Team analytics & reporting', 'Priority onboarding & support'],
  },
  {
    ic: '\u{1F3DB}',
    badge: '45% off',
    title: 'Governments & NGOs',
    body: 'National and regional deployments with data residency, accessibility, and offline modes.',
    perks: ['Data residency & compliance', 'Offline / low-bandwidth mode', 'Dedicated success manager'],
  },
]

interface Plan {
  name: string
  tag: string
  price: string
  unit?: string
  was: string | null
  discount: string | null
  featured: boolean
  perks: string[]
  cta: string
  to: string
}

const plans: Plan[] = [
  { name: 'Student', tag: 'Individual', price: 'Free', was: null, discount: null, featured: false, perks: ['All interactive subjects', 'AI tutor (fair-use)', 'Personal progress tracking'], cta: 'Get started', to: '/login' },
  { name: 'School', tag: 'Per classroom', price: '$3', unit: '/student/mo', was: '$6', discount: 'Save 50%', featured: true, perks: ['Everything in Student', 'Teacher dashboards', 'Assignments & live scores', 'Roster & LMS sync'], cta: 'Start school plan', to: '/login' },
  { name: 'Enterprise', tag: 'Per organization', price: '$9', unit: '/seat/mo', was: '$14', discount: 'Save 35%', featured: false, perks: ['Custom branding & content', 'Team analytics', 'SSO & priority support'], cta: 'Contact sales', to: '/login' },
  { name: 'Government', tag: 'National / regional', price: 'Custom', was: null, discount: 'Up to 45% off', featured: false, perks: ['Data residency & compliance', 'Offline deployment', 'Dedicated success manager'], cta: 'Request a quote', to: '/login' },
]

export default function Home() {
  const { t } = useI18n()
  return (
    <div className="pixel-landing">
      {/* Advertisement / promo bar */}
      <div className="promo-bar">
        <span className="promo-pill">Limited offer</span>
        <span>
          <strong>Back-to-school &amp; public-sector sale:</strong> save up to{' '}
          <strong>50%</strong> on School, Enterprise &amp; Government licenses through Q3.
        </span>
        <a href="#enterprise">See discounts &rarr;</a>
      </div>

      {/* HERO */}
      <section className="hero">
        <div className="grid-bg" />
        <div className="wrap hero-grid">
          <div>
            <span className="eyebrow mono">&#9679; LIVE SIMULATION ENGINE</span>
            <h1 className="display">
              {t('Stop reading about the reaction.', 'Reka gusoma imihurire gusa.')}{' '}
              <span className="accent">{t('Watch it happen.', 'Yirebe ikora.')}</span>
            </h1>
            <p className="hero-sub">
              A science lab that lives in your browser. Titrate an acid, spin a molecule, walk
              through a beating heart &mdash; with an AI tutor standing right next to you asking
              "why?"
            </p>
            <div className="hero-actions">
              <Link className="btn-primary" to="/chemistry">
                {t('Enter the lab', 'Injira mu laboratwari')} &rarr;
              </Link>
              <a className="btn-ghost" href="#subjects">
                {t('Browse subjects', 'Reba amasomo')}
              </a>
            </div>
          </div>

          <div className="specimen-stage">
            <div className="specimen s1">
              <div className="glyph">&#9879;</div>
              <div className="tag mono">SPECIMEN &middot; 011</div>
              <div className="name display">Sodium</div>
              <div className="meta mono">
                Na &middot; 22.99u
                <br />
                Reacts violently with water
              </div>
            </div>
            <div className="specimen s2">
              <div className="glyph">&#9825;</div>
              <div className="tag mono">ORGAN &middot; 03</div>
              <div className="name display">Heart</div>
              <div className="meta mono">
                4 chambers
                <br />
                ~100,000 beats/day
              </div>
            </div>
            <div className="specimen s3">
              <div className="glyph">&#8623;</div>
              <div className="tag mono">FIELD &middot; KINEMATICS</div>
              <div className="name display">Free fall</div>
              <div className="meta mono">
                g = 9.8 m/s&sup2;
                <br />
                drag: on
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRUSTED */}
      <div className="trusted">
        <div className="wrap">
          <span className="trusted-label">Trusted by schools, teams &amp; ministries in 20+ countries</span>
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
          <div className="section-label">HOW IT WORKS</div>
          <h2 className="display">Every concept, three ways: see it, break it, get quizzed on it.</h2>
          <p className="section-sub">
            No walls of text. Every lesson pairs a hands-on model with an AI tutor that adapts to how
            you're doing.
          </p>
          <div className="feature-grid">
            {features.map((f) => (
              <div className="feature-card" key={f.title}>
                <div className="fi">{f.icon}</div>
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
          <div className="section-label">{t('SUBJECTS', 'AMASOMO')}</div>
          <h2 className="display">{t('Pick a subject. Walk into the lab.', 'Hitamo isomo. Injira mu laboratwari.')}</h2>
          <p className="section-sub">Each subject opens into its own interactive world &mdash; not a page of notes.</p>
          <div className="subject-grid">
            {subjects.map((s) => (
              <Link className={`subject-card ${s.cls}`} to={s.to} key={s.name}>
                <div className="badge">MODULE</div>
                <div className="glyph">{s.glyph}</div>
                <h4>{t(s.name, s.nameRw)}</h4>
                <p>{t(s.body, s.bodyRw)}</p>
                <div className="stats">
                  <span>{t(s.lessons, s.lessonsRw)}</span>
                  <span>{t(s.level, s.levelRw)}</span>
                </div>
                <div className="start">{t('Start learning', 'Tangira kwiga')} &rarr;</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ENTERPRISE & GOVERNMENT */}
      <section className="section" id="enterprise">
        <div className="wrap">
          <div className="section-label">ENTERPRISE &amp; GOVERNMENT</div>
          <h2 className="display">Bring Pixel Hills to your whole institution.</h2>
          <p className="section-sub">
            Deploy interactive STEM learning at scale with volume discounts, admin controls, and the
            compliance the public sector needs.
          </p>

          <div className="ad-panel">
            <div>
              <span className="ad-flag">Public-sector offer</span>
              <h3>Up to 45% off national &amp; regional government deployments.</h3>
              <p>
                Equip every classroom in your district or country with the same lab. We handle data
                residency, accessibility standards, offline access for low-bandwidth regions, and a
                dedicated success manager from rollout to results.
              </p>
              <div className="hero-actions">
                <Link className="btn-primary" to="/login">
                  Request a quote &rarr;
                </Link>
                <a className="btn-ghost" href="#pricing">
                  Compare plans
                </a>
              </div>
            </div>
            <div className="ad-figure">
              <div className="big">45%</div>
              <div className="cap mono">avg. savings on multi-year public contracts</div>
            </div>
          </div>

          <div className="disc-grid">
            {discounts.map((d) => (
              <div className="disc-card" key={d.title}>
                <span className="disc-badge">{d.badge}</span>
                <div className="disc-ic">{d.ic}</div>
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
          <div className="section-label">PRICING</div>
          <h2 className="display">Plans that scale from one student to a nation.</h2>
          <p className="section-sub">
            Transparent per-seat pricing with automatic discounts for education, enterprise, and
            government volume.
          </p>
          <div className="pricing-grid">
            {plans.map((p) => (
              <div className={`price-card${p.featured ? ' featured' : ''}`} key={p.name}>
                <div className="plan-name">{p.name}</div>
                <div className="plan-tag">{p.tag}</div>
                {p.discount && <span className="discount-flag">{p.discount}</span>}
                <div className="price">
                  {p.price}
                  {p.unit && <small>{p.unit}</small>}
                </div>
                {p.was ? <div className="was">{p.was}/seat/mo</div> : <div className="was">&nbsp;</div>}
                <ul>
                  {p.perks.map((perk) => (
                    <li key={perk}>{perk}</li>
                  ))}
                </ul>
                <Link className="price-cta" to={p.to}>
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
          <div className="section-label">FIELD NOTES</div>
          <h2 className="display">Learners who stopped memorizing and started poking things.</h2>
          <div className="testi-grid">
            <div className="testi-card">
              <p>
                "I finally understood electron configuration because I could see the shells fill up
                instead of just writing 2, 8, 8, 1 on paper."
              </p>
              <div className="testi-who">
                <div className="testi-avatar" style={{ background: 'rgba(94,234,212,0.15)', color: '#5EEAD4' }}>AK</div>
                <div>
                  <div className="testi-name">Aline K.</div>
                  <div className="testi-role">Secondary 5</div>
                </div>
              </div>
            </div>
            <div className="testi-card">
              <p>
                "The AI tutor kept asking me questions back instead of giving answers. Annoying at
                first, then it actually stuck."
              </p>
              <div className="testi-who">
                <div className="testi-avatar" style={{ background: 'rgba(245,165,36,0.15)', color: '#F5A524' }}>JB</div>
                <div>
                  <div className="testi-name">Jean B.</div>
                  <div className="testi-role">University, Year 1</div>
                </div>
              </div>
            </div>
            <div className="testi-card">
              <p>
                "We rolled Pixel Hills out across the district. By the next class I already know which
                three students are stuck on the same concept."
              </p>
              <div className="testi-who">
                <div className="testi-avatar" style={{ background: 'rgba(167,139,250,0.15)', color: '#A78BFA' }}>MT</div>
                <div>
                  <div className="testi-name">Mrs. Tuyishime</div>
                  <div className="testi-role">District science lead</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section" id="cta">
        <div className="wrap">
          <div className="cta-panel">
            <div className="section-label" style={{ justifyContent: 'center', display: 'flex' }}>
              GET STARTED
            </div>
            <h2 className="display">Your first experiment is one click away.</h2>
            <p>No lab coat required. Just curiosity and a browser.</p>
            <Link className="btn-primary" to="/login" style={{ display: 'inline-flex' }}>
              Create free account &rarr;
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
            <a href="#subjects">Subjects</a>
            <a href="#features">How it works</a>
            <a href="#enterprise">Enterprise</a>
            <a href="#pricing">Pricing</a>
            <Link to="/login">Sign in</Link>
          </div>
        </div>
        <div className="wrap">
          <div className="foot-note">&copy; 2026 Pixel Hills &mdash; interactive science labs for curious minds.</div>
        </div>
      </footer>
    </div>
  )
}

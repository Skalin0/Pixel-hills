import { useState } from 'react'
import { SYSTEM_KEYS, SYSTEMS, SystemKey } from '../../data/bodySystems'
import { useI18n } from '../../i18n/LanguageContext'
import { logEvent } from '../../study/logEvent'
import { useModuleActivity } from '../../study/useModuleActivity'
import BodySvg from './BodySvg'
import './biology.css'

const SYSTEM_RW: Record<SystemKey, string> = {
  cardiovascular: 'Umutima n’amaraso',
  respiratory: 'Imyuka',
  digestive: 'Ibyo kurya',
  nervous: 'Imitsi',
  skeletal: 'Amagufwa',
}

export default function Biology() {
  useModuleActivity('biology')
  const { t } = useI18n()
  const [activeSystem, setActiveSystem] = useState<SystemKey | null>(null)
  const [activeOrgan, setActiveOrgan] = useState<string | null>(null)
  const [coMode, setCoMode] = useState(false)
  const [bannerVisible, setBannerVisible] = useState(false)

  const toggleSystem = (key: SystemKey) => {
    setCoMode(false)
    setActiveOrgan(null)
    setActiveSystem((current) => (current === key ? null : key))
    if (activeSystem !== key) logEvent('system_selected', { system: key })
  }

  const selectOrgan = (system: SystemKey, organ: string) => {
    setCoMode(false)
    setActiveSystem(system)
    setActiveOrgan(organ)
    logEvent('organ_clicked', { system, organ })
  }

  const detectCO = () => setBannerVisible(true)
  const dismissBanner = () => setBannerVisible(false)

  const simulateCOImpact = () => {
    setBannerVisible(false)
    setActiveSystem(null)
    setActiveOrgan(null)
    setCoMode(true)
  }

  const resetBiologyView = () => {
    setCoMode(false)
    setActiveSystem(null)
    setActiveOrgan(null)
  }

  const btnActive = (key: SystemKey): boolean =>
    coMode ? key === 'cardiovascular' || key === 'respiratory' : activeSystem === key

  return (
    <div className="biochem-biology">
      <section className="module-view active" id="view-biology">
        <div className="bio-topbar">
          <h2 className="module-heading">
            <span className="dot" style={{ background: 'var(--accent-crimson)' }} />
            {t('Human Biology Anatomy Explorer', 'Ibinyabuzima — umubiri w’umuntu')}
          </h2>
          <button type="button" className="btn btn-clear demo-co" onClick={detectCO}>
            {t('Demo: CO Warning', 'Igerageza: umugani wa CO')}
          </button>
        </div>

        <div className="system-toolbar" id="systemToolbar">
          {SYSTEM_KEYS.map((key) => {
            const sys = SYSTEMS[key]
            const active = btnActive(key)
            return (
              <button
                key={key}
                className={`sys-btn${active ? ' active' : ''}`}
                aria-pressed={active}
                style={{ background: active ? sys.color : 'var(--bg-tile)' }}
                onClick={() => toggleSystem(key)}
              >
                <span className="swatch" style={{ background: sys.color }} />
                {t(sys.label, SYSTEM_RW[key])}
              </button>
            )
          })}
        </div>

        <div className="bio-layout">
          <div className="panel body-stage">
            <BodySvg
              activeSystem={activeSystem}
              activeOrgan={activeOrgan}
              coMode={coMode}
              onSelectOrgan={selectOrgan}
            />
          </div>
          <div id="bio-info-panel">
            <InfoPanel
              activeSystem={activeSystem}
              activeOrgan={activeOrgan}
              coMode={coMode}
              onBackToSystem={() => setActiveOrgan(null)}
              onReset={resetBiologyView}
            />
          </div>
        </div>
      </section>

      {/* System Bridge banner */}
      <div className={`bridge-banner${bannerVisible ? ' show' : ''}`}>
        <svg className="warn-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 2 1 21h22L12 2z" fill="#fecaca" />
          <path d="M12 9v5" stroke="#450a0a" strokeWidth="2" strokeLinecap="round" />
          <circle cx="12" cy="17" r="1.1" fill="#450a0a" />
        </svg>
        <div className="msg">
          <strong>Toxic gas detected: Carbon Monoxide (CO)</strong>
          This colorless gas can be dangerous to the human body. See what it actually does.
        </div>
        <button type="button" onClick={simulateCOImpact}>
          Simulate Impact on Human Body
        </button>
        <button type="button" className="dismiss" onClick={dismissBanner} aria-label="Dismiss">
          &times;
        </button>
      </div>
    </div>
  )
}

interface InfoPanelProps {
  activeSystem: SystemKey | null
  activeOrgan: string | null
  coMode: boolean
  onBackToSystem: () => void
  onReset: () => void
}

function InfoPanel({ activeSystem, activeOrgan, coMode, onBackToSystem, onReset }: InfoPanelProps) {
  const { t } = useI18n()
  if (coMode) {
    return (
      <>
        <h3 style={{ color: '#ea580c' }}>Carbon Monoxide Poisoning</h3>
        <p>
          <em>Cardiovascular &amp; Respiratory Systems &mdash; Warning State</em>
        </p>
        <p>
          Carbon monoxide (CO) entered the bloodstream through the lungs during breathing, following
          the same pathway oxygen normally takes.
        </p>
        <div className="section-label">What Happens Inside the Body</div>
        <ul>
          <li><strong>Step 1 &mdash; Absorption:</strong> CO crosses from the alveoli in the lungs into the bloodstream, just as oxygen does.</li>
          <li><strong>Step 2 &mdash; Binding:</strong> CO binds to hemoglobin in red blood cells roughly 200 times more strongly than oxygen does, forming a stable compound called carboxyhemoglobin.</li>
          <li><strong>Step 3 &mdash; Blockage:</strong> Because hemoglobin is now occupied by CO, it can no longer pick up or release oxygen efficiently.</li>
          <li><strong>Step 4 &mdash; Tissue Starvation:</strong> Vital organs, especially the heart and brain, receive far less oxygen than they need, causing symptoms like headache, dizziness, confusion, and, in severe cases, organ failure.</li>
        </ul>
        <div className="impact-box">
          <strong>Why this matters:</strong> Unlike normal combustion products, CO is colorless and
          odorless, so this internal disruption can happen without any obvious warning sign, which is
          why carbon monoxide detectors are essential wherever fuel is burned indoors.
        </div>
        <button className="btn btn-clear" style={{ marginTop: 14, width: '100%' }} onClick={onReset}>
          {t('Reset Biology View', 'Subiza ibinyabuzima')}
        </button>
      </>
    )
  }

  if (activeSystem && activeOrgan) {
    const sys = SYSTEMS[activeSystem]
    const organ = sys.organs[activeOrgan]
    if (!organ) return null
    return (
      <>
        <h3 style={{ color: sys.color }}>{organ.name}</h3>
        <p>
          <em>Part of the {sys.label} System</em>
        </p>
        <div className="section-label">Fundamental Purpose</div>
        <p>{organ.purpose}</p>
        <div className="section-label">Physiological Cycle (3 Steps)</div>
        <ol>
          {organ.cycle.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
        <div className="section-label">Inter-System Dependencies</div>
        <ul>
          {organ.dependencies.map((d, i) => (
            <li key={i} dangerouslySetInnerHTML={{ __html: d }} />
          ))}
        </ul>
        <button className="btn btn-clear" style={{ marginTop: 10, width: '100%' }} onClick={onBackToSystem}>
          &larr; {t('Back to full system overview', 'Subira ku murongo w’umubiri wose')}
        </button>
      </>
    )
  }

  if (activeSystem) {
    const sys = SYSTEMS[activeSystem]
    return (
      <>
        <h3 style={{ color: sys.color }}>{sys.label} System</h3>
        <div className="section-label">Fundamental Purpose</div>
        <p>{sys.purpose}</p>
        <div className="section-label">Physiological Cycle (3 Steps)</div>
        <ol>
          {sys.cycle.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
        <div className="section-label">Inter-System Dependencies</div>
        <ul>
          {sys.dependencies.map((d, i) => (
            <li key={i} dangerouslySetInnerHTML={{ __html: d }} />
          ))}
        </ul>
        <div className="section-label">Tap an Organ</div>
        <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
          {t(
            'With this system highlighted, tap a structure in the figure for organ-specific detail. Cardiovascular shows the heartbeat and blood flow, nervous shows signals leaving the brain, and digestive shows food moving down to the stomach.',
            'Iyo uyu murongo uhisemo, kanda ku gice cy’umubiri urebe ibisobanuro. Umutima n’amaraso bigaragaza kubyina k’umutima n’amaraso, imitsi igaragaza udushya duturuka mu bwonko, ibyo kurya bigaragaza ibiryo bijya mu nda.',
          )}
        </p>
      </>
    )
  }

  return (
    <div className="empty-state">
      {t(
        'Select a body system above, or tap an organ once a system is active, to learn how it works.',
        'Hitamo umubiri w’umurongo hejuru, cyangwa ukande ku gice iyo umurongo uhisemo, kugira ngo wige uko ukora.',
      )}
    </div>
  )
}

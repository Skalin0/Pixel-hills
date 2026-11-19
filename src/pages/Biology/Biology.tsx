import { useState } from 'react'
import { BIOLOGY_RW } from '../../data/biologyRw'
import { SYSTEM_KEYS, SYSTEMS, SystemKey } from '../../data/bodySystems'
import { useI18n } from '../../i18n/LanguageContext'
import type { MessageKey } from '../../i18n/locales/en'
import { logEvent } from '../../study/logEvent'
import { useModuleActivity } from '../../study/useModuleActivity'
import BodySvg from './BodySvg'
import { ClothedFigures } from './FigurePair'
import './biology.css'

const SYSTEM_LABEL: Record<SystemKey, MessageKey> = {
  cardiovascular: 'bio.cardio',
  respiratory: 'bio.respiratory',
  digestive: 'bio.digestive',
  nervous: 'bio.nervous',
  skeletal: 'bio.skeletal',
  reproductive: 'bio.reproductive',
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
            {t('bio.title')}
          </h2>
          <button type="button" className="btn btn-clear demo-co" onClick={detectCO}>
            {t('bio.co')}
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
                {t(SYSTEM_LABEL[key])}
              </button>
            )
          })}
        </div>

        <div className="bio-layout">
          <div className="panel body-stage">
            {!coMode && activeSystem === null ? (
              <ClothedFigures />
            ) : (
              <div className="anatomy-pair">
                {(['male', 'female'] as const).map((sex) => (
                  <div className="anatomy-slot" key={sex}>
                    <BodySvg
                      sex={sex}
                      activeSystem={activeSystem}
                      activeOrgan={activeOrgan}
                      coMode={coMode}
                      onSelectOrgan={selectOrgan}
                    />
                    <p className="figure-caption">{sex === 'female' ? t('bio.female') : t('bio.male')}</p>
                  </div>
                ))}
              </div>
            )}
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
          <strong>{t('bio.bannerTitle')}</strong> {t('bio.bannerBody')}
        </div>
        <button type="button" onClick={simulateCOImpact}>
          {t('bio.simulate')}
        </button>
        <button type="button" className="dismiss" onClick={dismissBanner} aria-label={t('bio.dismiss')}>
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

function localized(lang: string, system: SystemKey, organId: string | null) {
  const sys = SYSTEMS[system]
  const rwSys = lang === 'rw' ? BIOLOGY_RW[system] : null
  if (organId) {
    const organ = sys.organs[organId]
    const rw = rwSys?.organs[organId]
    if (!organ) return null
    return {
      color: sys.color,
      name: rw?.name ?? organ.name,
      systemName: rwSys?.name ?? sys.label,
      purpose: rw?.purpose ?? organ.purpose,
      cycle: rw?.cycle ?? organ.cycle,
      dependencies: rw?.dependencies ?? organ.dependencies,
    }
  }
  return {
    color: sys.color,
    name: rwSys?.name ?? sys.label,
    systemName: rwSys?.name ?? sys.label,
    purpose: rwSys?.purpose ?? sys.purpose,
    cycle: rwSys?.cycle ?? sys.cycle,
    dependencies: rwSys?.dependencies ?? sys.dependencies,
  }
}

function InfoPanel({ activeSystem, activeOrgan, coMode, onBackToSystem, onReset }: InfoPanelProps) {
  const { t, lang } = useI18n()
  if (coMode) {
    return (
      <>
        <h3 style={{ color: '#ea580c' }}>{t('bio.coTitle')}</h3>
        <p><em>{t('bio.coLead')}</em></p>
        <p>{t('bio.coIntro')}</p>
        <div className="section-label">{t('bio.coHead')}</div>
        <ul>
          <li>{t('bio.co1')}</li>
          <li>{t('bio.co2')}</li>
          <li>{t('bio.co3')}</li>
          <li>{t('bio.co4')}</li>
        </ul>
        <div className="impact-box">{t('bio.coWhy')}</div>
        <button className="btn btn-clear" style={{ marginTop: 14, width: '100%' }} onClick={onReset}>
          {t('bio.reset')}
        </button>
      </>
    )
  }

  if (activeSystem && activeOrgan) {
    const copy = localized(lang, activeSystem, activeOrgan)
    if (!copy) return null
    return (
      <>
        <h3 style={{ color: copy.color }}>{copy.name}</h3>
        <p><em>{t('bio.partOf', { system: copy.systemName })}</em></p>
        <div className="section-label">{t('bio.purpose')}</div>
        <p>{copy.purpose}</p>
        <div className="section-label">{t('bio.cycle')}</div>
        <ol>
          {copy.cycle.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
        <div className="section-label">{t('bio.deps')}</div>
        <ul>
          {copy.dependencies.map((d, i) => (
            <li key={i} dangerouslySetInnerHTML={{ __html: d }} />
          ))}
        </ul>
        <button className="btn btn-clear" style={{ marginTop: 10, width: '100%' }} onClick={onBackToSystem}>
          &larr; {t('bio.back')}
        </button>
      </>
    )
  }

  if (activeSystem) {
    const copy = localized(lang, activeSystem, null)
    if (!copy) return null
    return (
      <>
        <h3 style={{ color: copy.color }}>{t('bio.systemTitle', { system: copy.name })}</h3>
        <div className="section-label">{t('bio.purpose')}</div>
        <p>{copy.purpose}</p>
        <div className="section-label">{t('bio.cycle')}</div>
        <ol>
          {copy.cycle.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
        <div className="section-label">{t('bio.deps')}</div>
        <ul>
          {copy.dependencies.map((d, i) => (
            <li key={i} dangerouslySetInnerHTML={{ __html: d }} />
          ))}
        </ul>
        <div className="section-label">{t('bio.tapLabel')}</div>
        <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>
          {t('bio.tap')}
        </p>
      </>
    )
  }

  return (
    <div className="empty-state">
      {t('bio.empty')}
    </div>
  )
}

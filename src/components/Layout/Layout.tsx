import { ReactNode, useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { useI18n } from '../../i18n/LanguageContext'
import type { MessageKey } from '../../i18n/locales/en'
import Tutor from '../Tutor/Tutor'
import { GlidePills } from '../motion/GlidePills'
import './Layout.css'

const links: Array<{ to: string; label: MessageKey; end?: boolean }> = [
  { to: '/', label: 'nav.home', end: true },
  { to: '/chemistry', label: 'nav.chemistry' },
  { to: '/biology', label: 'nav.biology' },
  { to: '/physics', label: 'nav.physics' },
  { to: '/geography', label: 'nav.geography' },
]

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout, study } = useAuth()
  const { lang, setLang, t } = useI18n()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  const handleLogout = () => {
    void logout().then(() => {
      setMenuOpen(false)
      navigate('/')
    })
  }

  const navClass = ({ isActive }: { isActive: boolean }) =>
    isActive ? 'nav-link active' : 'nav-link'

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        {t('a11y.skip')}
      </a>
      <header className="app-header">
        <NavLink to="/" className="brand" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark" aria-hidden>
            &#9883;
          </span>
          Pixel Hills
        </NavLink>

        <div className={`nav-collapse${menuOpen ? ' open' : ''}`}>
          <nav className="app-nav">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={navClass}>
                {t(link.label)}
              </NavLink>
            ))}
            {user && (
              <NavLink to="/dashboard" className={navClass}>
                {t('nav.dashboard')}
              </NavLink>
            )}
            {study.participant && (
              <NavLink to="/tests" className={navClass}>
                {t('nav.tests')}
              </NavLink>
            )}
            {study.participant && (
              <NavLink to="/survey" className={navClass}>
                {t('nav.survey')}
              </NavLink>
            )}
            {study.participant?.group === 'control' && (
              <NavLink to="/study-materials" className={navClass}>
                {t('nav.materials')}
              </NavLink>
            )}
          </nav>

          <div className="app-auth">
            {user ? (
              <>
                <span className="auth-user">
                  {user.name}
                  <span className={`auth-role-tag ${user.role}`}>{user.role}</span>
                </span>
                <button className="auth-logout" onClick={handleLogout}>
                  {t('nav.logout')}
                </button>
              </>
            ) : (
              <NavLink to="/login" className="auth-login-btn">
                {t('nav.login')}
              </NavLink>
            )}
          </div>
        </div>
        <GlidePills className="lang-toggle" role="group" aria-label={t('lang.label')}>
          <button type="button" aria-pressed={lang === 'en'} className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>
            EN
          </button>
          <button type="button" aria-pressed={lang === 'rw'} className={lang === 'rw' ? 'on' : ''} onClick={() => setLang('rw')}>
            KIN
          </button>
        </GlidePills>
        <button
          className={`nav-toggle${menuOpen ? ' open' : ''}`}
          aria-label={t('lang.menu')}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span />
          <span />
          <span />
        </button>
      </header>

      {lang === 'rw' && (
        <p className="lang-review" role="status">
          {t('lang.review')}
        </p>
      )}

      <main id="main" className="app-main">
        {children}
      </main>

      {study.participant?.group === 'control' || (user?.role === 'student' && study.consentRequired) ? null : <Tutor />}

      <footer className="app-footer">
        Pixel Hills &middot; {t('nav.chemistry')} &middot; {t('nav.biology')} &middot; {t('nav.physics')} &middot; {t('nav.geography')}
      </footer>
    </div>
  )
}

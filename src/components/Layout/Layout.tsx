import { ReactNode, useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { useI18n } from '../../i18n/LanguageContext'
import './Layout.css'

const links = [
  { to: '/', en: 'Home', rw: 'Ahabanza', end: true },
  { to: '/chemistry', en: 'Chemistry', rw: 'Kimiyu' },
  { to: '/biology', en: 'Biology', rw: 'Ibinyabuzima' },
  { to: '/physics', en: 'Physics', rw: 'Fiziki' },
  { to: '/geography', en: 'Geography', rw: 'Jeografi' },
  { to: '/plans', en: 'Plans', rw: 'Gahunda' },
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
                {t(link.en, link.rw)}
              </NavLink>
            ))}
            {user && (
              <NavLink to="/dashboard" className={navClass}>
                {t('Dashboard', 'Ikibaho')}
              </NavLink>
            )}
            {study.participant && (
              <NavLink to="/tests" className={navClass}>
                {t('Tests', 'Ibizamini')}
              </NavLink>
            )}
            {study.participant && (
              <NavLink to="/survey" className={navClass}>
                {t('Survey', 'Ubushakashatsi')}
              </NavLink>
            )}
            {study.participant?.group === 'control' && (
              <NavLink to="/study-materials" className={navClass}>
                {t('Study materials', 'Ibikoresho by’isomo')}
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
                  {t('Log out', 'Sohoka')}
                </button>
              </>
            ) : (
              <NavLink to="/login" className="auth-login-btn">
                {t('Log in', 'Injira')}
              </NavLink>
            )}
          </div>
        </div>
        <div className="lang-toggle" role="group" aria-label={t('Language', 'Ururimi')}>
          <button type="button" aria-pressed={lang === 'en'} className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>
            EN
          </button>
          <button type="button" aria-pressed={lang === 'rw'} className={lang === 'rw' ? 'on' : ''} onClick={() => setLang('rw')}>
            KIN
          </button>
        </div>
        <button
          className={`nav-toggle${menuOpen ? ' open' : ''}`}
          aria-label={t('Toggle navigation menu', 'Fungura cyangwa ufunge menu')}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span />
          <span />
          <span />
        </button>
      </header>

      <main className="app-main">{children}</main>

      <footer className="app-footer">
        Pixel Hills &middot; {t('Chemistry', 'Kimiyu')} &middot; {t('Biology', 'Ibinyabuzima')} &middot; {t('Physics', 'Fiziki')} &middot; {t('Geography', 'Jeografi')}
      </footer>
    </div>
  )
}

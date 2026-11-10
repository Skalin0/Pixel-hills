import { ReactNode, useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import './Layout.css'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/chemistry', label: 'Chemistry' },
  { to: '/biology', label: 'Biology' },
  { to: '/physics', label: 'Physics' },
  { to: '/geography', label: 'Geography' },
  { to: '/plans', label: 'Plans' },
]

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout, study } = useAuth()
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

        <button
          className={`nav-toggle${menuOpen ? ' open' : ''}`}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span />
          <span />
          <span />
        </button>

        <div className={`nav-collapse${menuOpen ? ' open' : ''}`}>
          <nav className="app-nav">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className={navClass}>
                {link.label}
              </NavLink>
            ))}
            {user && (
              <NavLink to="/dashboard" className={navClass}>
                Dashboard
              </NavLink>
            )}
            {study.participant && (
              <NavLink to="/tests" className={navClass}>
                Tests
              </NavLink>
            )}
            {study.participant && (
              <NavLink to="/survey" className={navClass}>
                Survey
              </NavLink>
            )}
            {study.participant?.group === 'control' && (
              <NavLink to="/study-materials" className={navClass}>
                Study materials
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
                  Log out
                </button>
              </>
            ) : (
              <NavLink to="/login" className="auth-login-btn">
                Log in
              </NavLink>
            )}
          </div>
        </div>
      </header>

      <main className="app-main">{children}</main>

      <footer className="app-footer">
        Pixel Hills &middot; Chemistry &middot; Biology &middot; Physics &middot; Geography
      </footer>
    </div>
  )
}

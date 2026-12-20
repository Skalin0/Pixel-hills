import { FormEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { useI18n } from '../../i18n/LanguageContext'
import { Role } from '../../data/store'
import { GlidePills } from '../../components/motion/GlidePills'
import { ProgressButton } from '../../components/motion/ProgressButton'
import './login.css'

type Tab = 'login' | 'signup'

export default function Login() {
  const { login, signup } = useAuth()
  const { t } = useI18n()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role>('student')
  const [teacherCode, setTeacherCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setError(null)
    void (async () => {
      try {
        const result =
          tab === 'login' ? await login(email, password) : await signup(name, email, password, role, teacherCode)
        if (result.ok) {
          navigate('/dashboard')
        } else {
          setError(result.error ?? 'Something went wrong.')
        }
      } finally {
        setBusy(false)
      }
    })()
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <GlidePills className="auth-tabs">
          <button
            type="button"
            className={tab === 'login' ? 'auth-tab active' : 'auth-tab'}
            onClick={() => { setTab('login'); setError(null) }}
          >
            {t('auth.login')}
          </button>
          <button
            type="button"
            className={tab === 'signup' ? 'auth-tab active' : 'auth-tab'}
            onClick={() => { setTab('signup'); setError(null) }}
          >
            {t('auth.signup')}
          </button>
        </GlidePills>

        <form onSubmit={submit} className="auth-form">
          {tab === 'signup' && (
            <label className="auth-field">
              <span>{t('auth.name')}</span>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" />
            </label>
          )}

          <label className="auth-field">
            <span>{t('auth.email')}</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>

          <label className="auth-field">
            <span>{t('auth.password')}</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
            />
          </label>

          {tab === 'signup' && (
            <div className="auth-field">
              <span>{t('auth.role')}</span>
              <div className="role-picker">
                <button
                  type="button"
                  className={role === 'student' ? 'role-opt active' : 'role-opt'}
                  onClick={() => setRole('student')}
                >
                  {t('auth.student')}
                </button>
                <button
                  type="button"
                  className={role === 'teacher' ? 'role-opt active' : 'role-opt'}
                  onClick={() => setRole('teacher')}
                >
                  {t('auth.teacher')}
                </button>
              </div>
            </div>
          )}

          {tab === 'signup' && role === 'teacher' && (
            <label className="auth-field">
              <span>{t('auth.teacherCode')}</span>
              <input
                value={teacherCode}
                onChange={(e) => setTeacherCode(e.target.value)}
                autoComplete="off"
                maxLength={64}
              />
            </label>
          )}

          {error && <p className="auth-error">{error}</p>}

          <ProgressButton type="submit" className="auth-submit" busy={busy}>
            {tab === 'login' ? t('auth.login') : t('auth.create')}
          </ProgressButton>
        </form>
      </div>
    </div>
  )
}

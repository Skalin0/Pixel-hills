import { FormEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { Role } from '../../data/store'
import './login.css'

type Tab = 'login' | 'signup'

export default function Login() {
  const { login, signup, enterDemo } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role>('student')
  const [error, setError] = useState<string | null>(null)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    void (async () => {
      const result =
        tab === 'login' ? await login(email, password) : await signup(name, email, password, role)
      if (result.ok) {
        navigate('/dashboard')
      } else {
        setError(result.error ?? 'Something went wrong.')
      }
    })()
  }

  const openDemo = () => {
    setError(null)
    const result = enterDemo()
    if (result.ok) navigate('/dashboard')
    else setError(result.error ?? 'Could not open the demo teacher.')
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-tabs">
          <button
            className={tab === 'login' ? 'auth-tab active' : 'auth-tab'}
            onClick={() => { setTab('login'); setError(null) }}
          >
            Log in
          </button>
          <button
            className={tab === 'signup' ? 'auth-tab active' : 'auth-tab'}
            onClick={() => { setTab('signup'); setError(null) }}
          >
            Sign up
          </button>
        </div>

        <form onSubmit={submit} className="auth-form">
          {tab === 'signup' && (
            <label className="auth-field">
              <span>Name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" />
            </label>
          )}

          <label className="auth-field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>

          <label className="auth-field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
            />
          </label>

          {tab === 'signup' && (
            <div className="auth-field">
              <span>I am a...</span>
              <div className="role-picker">
                <button
                  type="button"
                  className={role === 'student' ? 'role-opt active' : 'role-opt'}
                  onClick={() => setRole('student')}
                >
                  Student
                </button>
                <button
                  type="button"
                  className={role === 'teacher' ? 'role-opt active' : 'role-opt'}
                  onClick={() => setRole('teacher')}
                >
                  Teacher
                </button>
              </div>
            </div>
          )}

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" className="auth-submit">
            {tab === 'login' ? 'Log in' : 'Create account'}
          </button>
        </form>

        {tab === 'login' && (
          <p className="auth-demo">
            <button type="button" className="auth-submit" onClick={openDemo}>
              Enter as the demo teacher
            </button>
          </p>
        )}
      </div>
    </div>
  )
}

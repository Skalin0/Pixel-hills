import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { loadCatalog } from '../../data/store'
import StudentDashboard from './StudentDashboard'
import TeacherDashboard from './TeacherDashboard'
import ResearcherDashboard from './ResearcherDashboard'
import './dashboard.css'

export default function Dashboard() {
  const { user, study } = useAuth()
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [message, setMessage] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    setStatus('loading')
    loadCatalog()
      .then(() => {
        if (active) setStatus('ready')
      })
      .catch((err: unknown) => {
        if (!active) return
        setStatus('error')
        setMessage(err instanceof Error ? err.message : 'Could not load your courses.')
      })
    return () => {
      active = false
    }
  }, [reloadKey])

  if (!user) return null

  return (
    <div className="dashboard">
      <header className="dashboard-head">
        <div>
          <h1>Welcome back, {user.name.split(' ')[0]}</h1>
          <p className="dashboard-role">
            You are signed in as a <strong>{user.role}</strong>.
          </p>
          {study.participant && (
            <p className="dashboard-role">
              Participant ID <strong>{study.participant.id}</strong>
              {' · '}
              {study.participant.group === 'lab' ? 'virtual lab group' : 'textbook group'}
              {' · '}
              <Link to="/tests">Study tests</Link>
              {' · '}
              <Link to="/survey">Survey</Link>
            </p>
          )}
        </div>
      </header>

      {user.role === 'researcher' && <ResearcherDashboard />}

      {status === 'loading' && <p className="dash-empty">Loading your courses…</p>}
      {status === 'error' && (
        <div className="dash-empty">
          <p className="form-error">{message}</p>
          <button type="button" className="course-btn join" onClick={() => setReloadKey((key) => key + 1)}>
            Try again
          </button>
        </div>
      )}
      {status === 'ready' && (user.role === 'student' ? <StudentDashboard /> : <TeacherDashboard />)}
    </div>
  )
}

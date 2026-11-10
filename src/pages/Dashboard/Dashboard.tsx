import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { fill } from '../../i18n/LanguageContext'
import { useSurface } from '../../i18n/surface'
import { loadCatalog } from '../../data/store'
import StudentDashboard from './StudentDashboard'
import TeacherDashboard from './TeacherDashboard'
import ResearcherDashboard from './ResearcherDashboard'
import './dashboard.css'

export default function Dashboard() {
  const { user, study } = useAuth()
  const { dash: d } = useSurface()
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
        setMessage(err instanceof Error ? err.message : d.courseError)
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
          <h1>{fill(d.welcome, { name: user.name.split(' ')[0] ?? '' })}</h1>
          <p className="dashboard-role">
            {fill(d.role, {
              role: user.role === 'teacher' ? d.teacher : user.role === 'researcher' ? d.researcher : d.student,
            })}
          </p>
          {study.participant && (
            <p className="dashboard-role">
              {d.participant} <strong>{study.participant.id}</strong>
              {' · '}
              {study.participant.group === 'lab' ? d.labGroup : d.bookGroup}
              {' · '}
              <Link to="/tests">{d.tests}</Link>
              {' · '}
              <Link to="/survey">{d.survey}</Link>
            </p>
          )}
        </div>
      </header>

      {user.role === 'researcher' && <ResearcherDashboard />}

      {status === 'loading' && <p className="dash-empty">{d.loadingCourses}</p>}
      {status === 'error' && (
        <div className="dash-empty">
          <p className="form-error">{message}</p>
          <button type="button" className="course-btn join" onClick={() => setReloadKey((key) => key + 1)}>
            {d.tryAgain}
          </button>
        </div>
      )}
      {status === 'ready' && (user.role === 'student' ? <StudentDashboard /> : <TeacherDashboard />)}
    </div>
  )
}

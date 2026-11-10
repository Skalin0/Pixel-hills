import { useAuth } from '../../auth/AuthContext'
import StudentDashboard from './StudentDashboard'
import TeacherDashboard from './TeacherDashboard'
import './dashboard.css'

export default function Dashboard() {
  const { user } = useAuth()
  if (!user) return null

  return (
    <div className="dashboard">
      <header className="dashboard-head">
        <div>
          <h1>
            Welcome back, {user.name.split(' ')[0]}
          </h1>
          <p className="dashboard-role">
            You are signed in as a <strong>{user.role}</strong>.
          </p>
        </div>
      </header>

      {user.role === 'teacher' ? <TeacherDashboard /> : <StudentDashboard />}
    </div>
  )
}

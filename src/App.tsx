import { ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from './auth/AuthContext'
import Layout from './components/Layout/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Chemistry from './pages/Chemistry/Chemistry'
import Biology from './pages/Biology/Biology'
import Physics from './pages/Physics/Physics'
import Geography from './pages/Geography/Geography'
import Plans from './pages/Plans/Plans'
import Login from './pages/Auth/Login'
import Dashboard from './pages/Dashboard/Dashboard'
import Consent from './pages/Consent/Consent'
import StudyMaterials from './pages/StudyMaterials/StudyMaterials'
import Tests from './pages/Tests/Tests'
import TakeTest from './pages/Tests/TakeTest'
import Survey from './pages/Survey/Survey'
import { ModuleGate } from './study/ModuleGate'

function StudentConsentGate({ children }: { children: ReactNode }) {
  const { user, ready, study } = useAuth()
  const location = useLocation()
  if (!ready || (user?.role === 'student' && !study.ready)) {
    return <p style={{ padding: 24, color: 'var(--text-dim)' }}>Checking your session…</p>
  }
  if (user?.role === 'student' && study.consentRequired && location.pathname !== '/consent') {
    return <Navigate to="/consent" replace />
  }
  if (user?.role === 'student' && study.ready && !study.consentRequired && location.pathname === '/consent') {
    return <Navigate to="/dashboard" replace />
  }
  return <>{children}</>
}

export default function App() {
  return (
    <Layout>
      <StudentConsentGate>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/chemistry" element={<Chemistry />} />
          <Route
            path="/biology"
            element={
              <ModuleGate module="biology">
                <Biology />
              </ModuleGate>
            }
          />
          <Route
            path="/physics"
            element={
              <ModuleGate module="physics">
                <Physics />
              </ModuleGate>
            }
          />
          <Route path="/geography" element={<Geography />} />
          <Route path="/plans" element={<Plans />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/consent"
            element={
              <ProtectedRoute>
                <Consent />
              </ProtectedRoute>
            }
          />
          <Route
            path="/study-materials"
            element={
              <ProtectedRoute>
                <StudyMaterials />
              </ProtectedRoute>
            }
          />
          <Route
            path="/survey"
            element={
              <ProtectedRoute>
                <Survey />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tests"
            element={
              <ProtectedRoute>
                <Tests />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tests/:attemptId"
            element={
              <ProtectedRoute>
                <TakeTest />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </StudentConsentGate>
    </Layout>
  )
}

import { ReactNode, lazy, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from './auth/AuthContext'
import Layout from './components/Layout/Layout'
import { LazyPage } from './components/LazyPage'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Auth/Login'
import Dashboard from './pages/Dashboard/Dashboard'
import Consent from './pages/Consent/Consent'
import StudyMaterials from './pages/StudyMaterials/StudyMaterials'
import Tests from './pages/Tests/Tests'
import TakeTest from './pages/Tests/TakeTest'
import Survey from './pages/Survey/Survey'
import { ModuleGate } from './study/ModuleGate'

const subjectPages = [
  () => import('./pages/Chemistry/Chemistry'),
  () => import('./pages/Biology/Biology'),
  () => import('./pages/Physics/Physics'),
  () => import('./pages/Geography/Geography'),
] as const
const Chemistry = lazy(subjectPages[0])
const Biology = lazy(subjectPages[1])
const Physics = lazy(subjectPages[2])
const Geography = lazy(subjectPages[3])

/**
 * Downloads every subject page once the browser is idle. The service worker caches each download,
 * so a student who opened the site on Wi-Fi can still open every lab later without a connection.
 */
function usePrefetchSubjects() {
  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    if (import.meta.env.DEV || connection?.saveData) return
    const load = () => {
      for (const page of subjectPages) page().catch(() => undefined)
    }
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(load, { timeout: 5000 })
      return () => window.cancelIdleCallback(id)
    }
    const timer = setTimeout(load, 3000)
    return () => clearTimeout(timer)
  }, [])
}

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
  usePrefetchSubjects()
  return (
    <Layout>
      <StudentConsentGate>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/chemistry"
            element={
              <LazyPage>
                <Chemistry />
              </LazyPage>
            }
          />
          <Route
            path="/biology"
            element={
              <ModuleGate module="biology">
                <LazyPage>
                  <Biology />
                </LazyPage>
              </ModuleGate>
            }
          />
          <Route
            path="/physics"
            element={
              <ModuleGate module="physics">
                <LazyPage>
                  <Physics />
                </LazyPage>
              </ModuleGate>
            }
          />
          <Route
            path="/geography"
            element={
              <LazyPage>
                <Geography />
              </LazyPage>
            }
          />
          <Route path="/plans" element={<Navigate to="/" replace />} />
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

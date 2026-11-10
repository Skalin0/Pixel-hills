import { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth()
  if (!ready) {
    return <p style={{ padding: 24, color: 'var(--text-dim)' }}>Checking your session…</p>
  }
  if (!user) {
    return <Navigate to="/login" replace />
  }
  return <>{children}</>
}

import { ReactNode, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import type { StudyModule } from '../../shared/domain'
import { useAuth } from '../auth/AuthContext'
import { fetchModuleGate, type ModuleGateState } from './api'

export function useModuleGate(module: StudyModule): ModuleGateState {
  const { user } = useAuth()
  const [state, setState] = useState<ModuleGateState>('loading')

  useEffect(() => {
    let active = true
    setState('loading')
    fetchModuleGate(module, user !== null)
      .then((next) => {
        if (active) setState(next)
      })
      .catch(() => {
        if (active) setState(user ? 'error' : 'allowed')
      })
    return () => {
      active = false
    }
  }, [module, user])

  return state
}

export function ModuleGate({ module, children }: { module: StudyModule; children: ReactNode }) {
  const gate = useModuleGate(module)
  if (gate === 'loading') {
    return <p style={{ padding: 24, color: 'var(--text-dim)' }}>Checking access…</p>
  }
  if (gate === 'consent') return <Navigate to="/consent" replace />
  if (gate === 'control') return <Navigate to="/study-materials" replace />
  if (gate === 'error') {
    return (
      <p className="form-error" style={{ padding: 24 }}>
        The study server could not confirm access to this module. Leave this page closed until the server is running,
        then try again.
      </p>
    )
  }
  return <>{children}</>
}

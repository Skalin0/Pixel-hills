import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { fetchSessionUser, loginRequest, logoutRequest, registerRequest } from '../api/client'
import type { Role, User } from '../data/store'

interface AuthResult {
  ok: boolean
  error?: string
}

interface AuthContextValue {
  user: User | null
  ready: boolean
  isTeacher: boolean
  isStudent: boolean
  login: (email: string, password: string) => Promise<AuthResult>
  signup: (name: string, email: string, password: string, role: Role) => Promise<AuthResult>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

const LEGACY_KEYS = ['vll_users', 'vll_courses', 'vll_enrollments', 'vll_session', 'pixel-hills-lab-v1', 'pixel-hills-lab-v2']

function clearLegacyStorage(): void {
  // Older builds kept accounts in the browser. Those records are not used anymore.
  for (const key of LEGACY_KEYS) localStorage.removeItem(key)
}

function messageFrom(err: unknown, fallback: string): string {
  return err instanceof Error && err.message ? err.message : fallback
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    clearLegacyStorage()
    let active = true
    fetchSessionUser()
      .then((next) => {
        if (active) setUser(next)
      })
      .catch(() => {
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setReady(true)
      })
    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    try {
      setUser(await loginRequest(email, password))
      return { ok: true }
    } catch (err) {
      return { ok: false, error: messageFrom(err, 'Could not log in.') }
    }
  }, [])

  const signup = useCallback(
    async (name: string, email: string, password: string, role: Role): Promise<AuthResult> => {
      if (role === 'researcher') {
        return { ok: false, error: 'Choose student or teacher.' }
      }
      try {
        setUser(await registerRequest(name, email, password, role))
        return { ok: true }
      } catch (err) {
        return { ok: false, error: messageFrom(err, 'Could not create the account.') }
      }
    },
    [],
  )

  const logout = useCallback(async () => {
    try {
      await logoutRequest()
    } catch {
      // Still leave the screen. The cookie is cleared when the server can be reached.
    }
    setUser(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      ready,
      isTeacher: user?.role === 'teacher',
      isStudent: user?.role === 'student',
      login,
      signup,
      logout,
    }),
    [user, ready, login, signup, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}

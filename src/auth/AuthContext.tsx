import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { fetchSessionUser, loginRequest, logoutRequest, registerRequest } from '../api/client'
import type { Role, User } from '../data/store'
import { fetchStudyMe, type ParticipantSelf } from '../study/api'
import { flushEvents, setEventParticipant } from '../study/logEvent'

interface AuthResult {
  ok: boolean
  error?: string
}

export interface StudySnapshot {
  ready: boolean
  consentRequired: boolean
  participant: ParticipantSelf | null
  error: string | null
}

interface AuthContextValue {
  user: User | null
  ready: boolean
  study: StudySnapshot
  reloadStudy: () => Promise<void>
  isTeacher: boolean
  isStudent: boolean
  login: (email: string, password: string) => Promise<AuthResult>
  signup: (name: string, email: string, password: string, role: Role, teacherCode?: string) => Promise<AuthResult>
  logout: () => Promise<void>
}

const idleStudy: StudySnapshot = {
  ready: false,
  consentRequired: false,
  participant: null,
  error: null,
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

function studyFor(user: User | null): StudySnapshot {
  if (!user || user.role !== 'student') {
    return { ready: true, consentRequired: false, participant: null, error: null }
  }
  return { ready: false, consentRequired: true, participant: null, error: null }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [ready, setReady] = useState(false)
  const [study, setStudy] = useState<StudySnapshot>(idleStudy)
  // Set before child effects run, so the first module event has a participant id.
  setEventParticipant(study.participant?.id ?? null)

  useEffect(() => {
    clearLegacyStorage()
    let active = true
    fetchSessionUser()
      .then((next) => {
        if (!active) return
        setUser(next)
        setStudy(studyFor(next))
      })
      .catch(() => {
        if (!active) return
        setUser(null)
        setStudy(studyFor(null))
      })
      .finally(() => {
        if (active) setReady(true)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!ready || user?.role !== 'student') return
    let active = true
    fetchStudyMe()
      .then((profile) => {
        if (!active) return
        setStudy({
          ready: true,
          consentRequired: profile.consentRequired,
          participant: profile.participant,
          error: null,
        })
      })
      .catch((err: unknown) => {
        if (!active) return
        setStudy({
          ready: true,
          consentRequired: true,
          participant: null,
          error: messageFrom(err, 'The study server could not be reached.'),
        })
      })
    return () => {
      active = false
    }
  }, [ready, user])

  const reloadStudy = useCallback(async () => {
    if (!user || user.role !== 'student') {
      setStudy(studyFor(user))
      return
    }
    const profile = await fetchStudyMe()
    setStudy({
      ready: true,
      consentRequired: profile.consentRequired,
      participant: profile.participant,
      error: null,
    })
  }, [user])

  const login = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    try {
      const next = await loginRequest(email, password)
      setStudy(studyFor(next))
      setUser(next)
      return { ok: true }
    } catch (err) {
      return { ok: false, error: messageFrom(err, 'Could not log in.') }
    }
  }, [])

  const signup = useCallback(
    async (name: string, email: string, password: string, role: Role, teacherCode = ''): Promise<AuthResult> => {
      if (role === 'researcher') {
        return { ok: false, error: 'Choose student or teacher.' }
      }
      try {
        const next = await registerRequest(name, email, password, role, teacherCode)
        setStudy(studyFor(next))
        setUser(next)
        return { ok: true }
      } catch (err) {
        return { ok: false, error: messageFrom(err, 'Could not create the account.') }
      }
    },
    [],
  )

  const logout = useCallback(async () => {
    await flushEvents()
    try {
      await logoutRequest()
    } catch {
      // Still leave the screen. The cookie is cleared when the server can be reached.
    }
    setUser(null)
    setStudy(studyFor(null))
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      ready,
      study,
      reloadStudy,
      isTeacher: user?.role === 'teacher',
      isStudent: user?.role === 'student',
      login,
      signup,
      logout,
    }),
    [user, ready, study, reloadStudy, login, signup, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}

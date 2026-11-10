import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react'
import {
  addUser,
  findUserByEmail,
  getSessionUserId,
  getUsers,
  hashPassword,
  newId,
  randomSalt,
  Role,
  seedIfEmpty,
  setSessionUserId,
  User,
} from '../data/store'

interface AuthResult {
  ok: boolean
  error?: string
}

interface AuthContextValue {
  user: User | null
  isTeacher: boolean
  isStudent: boolean
  login: (email: string, password: string) => Promise<AuthResult>
  signup: (name: string, email: string, password: string, role: Role) => Promise<AuthResult>
  enterDemo: () => AuthResult
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    seedIfEmpty()
    const id = getSessionUserId()
    if (id) {
      const found = getUsers().find((u) => u.id === id) ?? null
      setUser(found)
    }
  }, [])

  const login = async (email: string, password: string): Promise<AuthResult> => {
    const found = findUserByEmail(email)
    if (!found?.passwordHash || !found.passwordSalt) {
      return { ok: false, error: 'No account found with that email.' }
    }
    const hash = await hashPassword(password, found.passwordSalt)
    if (hash !== found.passwordHash) return { ok: false, error: 'Incorrect password.' }
    setSessionUserId(found.id)
    setUser(found)
    return { ok: true }
  }

  const signup = async (
    name: string,
    email: string,
    password: string,
    role: Role,
  ): Promise<AuthResult> => {
    if (!name.trim() || !email.trim() || !password) {
      return { ok: false, error: 'Please fill in all fields.' }
    }
    if (findUserByEmail(email)) {
      return { ok: false, error: 'An account with that email already exists.' }
    }
    const passwordSalt = randomSalt()
    const passwordHash = await hashPassword(password, passwordSalt)
    const created: User = {
      id: newId(),
      name: name.trim(),
      email: email.trim(),
      role,
      passwordSalt,
      passwordHash,
    }
    addUser(created)
    setSessionUserId(created.id)
    setUser(created)
    return { ok: true }
  }

  const enterDemo = (): AuthResult => {
    seedIfEmpty()
    const found = getUsers().find((u) => u.demo && u.role === 'teacher')
    if (!found) return { ok: false, error: 'The demo teacher is not available.' }
    setSessionUserId(found.id)
    setUser(found)
    return { ok: true }
  }

  const logout = () => {
    setSessionUserId(null)
    setUser(null)
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isTeacher: user?.role === 'teacher',
      isStudent: user?.role === 'student',
      login,
      signup,
      enterDemo,
      logout,
    }),
    [user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}

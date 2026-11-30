import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { api, type AuthUser } from '@/lib/api'

type AuthContextValue = {
  user: AuthUser | null
  token: string | null
  loading: boolean
  isAdmin: boolean
  isDevAdmin: boolean
  login: (email: string, password: string) => Promise<void>
  adminLogin: (email: string, password: string) => Promise<void>
  register: (form: FormData) => Promise<void>
  updateProfile: (form: FormData) => Promise<void>
  logout: () => void
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

const TOKEN_KEY = 'kc_token'
const ADMIN_TOKEN_KEY = 'kc_admin_token'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY))
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    const t = localStorage.getItem(TOKEN_KEY)
    if (!t) {
      setUser(null)
      setToken(null)
      setLoading(false)
      return
    }
    try {
      const data = await api<{ user: AuthUser }>('/api/auth/me', { token: t })
      setUser(data.user)
      setToken(t)
    } catch {
      localStorage.removeItem(TOKEN_KEY)
      setUser(null)
      setToken(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const login = useCallback(async (email: string, password: string) => {
    const data = await api<{ token: string; user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    localStorage.setItem(TOKEN_KEY, data.token)
    setToken(data.token)
    setUser(data.user)
  }, [])

  const adminLogin = useCallback(async (email: string, password: string) => {
    const data = await api<{ token: string; user: AuthUser }>('/api/auth/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    localStorage.setItem(ADMIN_TOKEN_KEY, data.token)
    localStorage.setItem(TOKEN_KEY, data.token)
    setToken(data.token)
    setUser(data.user)
  }, [])

  const register = useCallback(async (form: FormData) => {
    const data = await api<{ token: string; user: AuthUser }>('/api/auth/register', {
      method: 'POST',
      body: form,
    })
    localStorage.setItem(TOKEN_KEY, data.token)
    setToken(data.token)
    setUser(data.user)
  }, [])

  const updateProfile = useCallback(async (form: FormData) => {
    const t = localStorage.getItem(TOKEN_KEY)
    if (!t) throw new Error('Login required')
    const data = await api<{ user: AuthUser }>('/api/auth/me', {
      method: 'PATCH',
      token: t,
      body: form,
    })
    setUser(data.user)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(ADMIN_TOKEN_KEY)
    setToken(null)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAdmin: user?.accountType === 'ADMIN' || user?.accountType === 'DEV_ADMIN',
      isDevAdmin: user?.accountType === 'DEV_ADMIN',
      login,
      adminLogin,
      register,
      updateProfile,
      logout,
      refresh,
    }),
    [user, token, loading, login, adminLogin, register, updateProfile, logout, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

export function getAdminToken() {
  return localStorage.getItem(ADMIN_TOKEN_KEY) ?? localStorage.getItem(TOKEN_KEY)
}

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'

import { apiClient } from '../lib/api'
import { clearFamilyId, clearSession, getAccessToken, getRefreshToken, setSession } from '../lib/storage'

type AuthContextValue = {
  isAuthenticated: boolean
  accessToken: string | null
  login: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accessToken, setAccessToken] = useState(() => getAccessToken())

  const value = useMemo<AuthContextValue>(() => ({
    isAuthenticated: Boolean(accessToken),
    accessToken,
    login: async (username, password) => {
      const result = await apiClient.post<{ access: string; refresh: string }>('/auth/token/', { username, password })
      setSession(result.access, result.refresh)
      setAccessToken(result.access)
    },
    logout: async () => {
      const refresh = getRefreshToken()
      try {
        if (refresh) await apiClient.post('/auth/logout/', { refresh })
      } finally {
        clearSession()
        clearFamilyId()
        setAccessToken(null)
      }
    },
  }), [accessToken])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}

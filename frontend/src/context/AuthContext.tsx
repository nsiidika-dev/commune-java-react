import React, { createContext, useCallback, useEffect, useRef, useState } from 'react'
import { authApi } from '../api/auth'
import { setAccessToken } from '../api/client'
import type { User } from '../types'

interface AuthState {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<void>
  register: (email: string, username: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  })
  const initialized = useRef(false)

  useEffect(() => {
    if (initialized.current) return
    initialized.current = true
    authApi.refresh()
      .then((data) => {
        setAccessToken(data.accessToken)
        setState({ user: data.user, isLoading: false, isAuthenticated: true })
      })
      .catch(() => {
        setState({ user: null, isLoading: false, isAuthenticated: false })
      })
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const data = await authApi.login(email, password)
    setAccessToken(data.accessToken)
    setState({ user: data.user, isLoading: false, isAuthenticated: true })
  }, [])

  const register = useCallback(async (email: string, username: string, password: string) => {
    const data = await authApi.register(email, username, password)
    setAccessToken(data.accessToken)
    setState({ user: data.user, isLoading: false, isAuthenticated: true })
  }, [])

  const logout = useCallback(async () => {
    await authApi.logout().catch(() => {})
    setAccessToken(null)
    setState({ user: null, isLoading: false, isAuthenticated: false })
  }, [])

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

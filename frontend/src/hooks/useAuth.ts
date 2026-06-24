import { useCallback } from 'react'
import api from '@/services/api'
import type { LoginRequest, RegisterRequest, AuthResponse } from '@/types'

interface JwtPayload {
  sub: string
  email: string
  role: string
  userId: number
  exp: number
  iat: number
  nameid?: string
  'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'?: string
  'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'?: string
}

function decodeJwt(token: string): JwtPayload | null {
  try {
    const payload = token.split('.')[1]
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(decoded) as JwtPayload
  } catch {
    return null
  }
}

export function useAuth() {
  const login = useCallback(async (data: LoginRequest): Promise<AuthResponse> => {
    const res = await api.post<AuthResponse>('/api/auth/login', data)
    localStorage.setItem('token', res.data.token)
    return res.data
  }, [])

  const register = useCallback(async (data: RegisterRequest): Promise<AuthResponse> => {
    const res = await api.post<AuthResponse>('/api/auth/register', data)
    localStorage.setItem('token', res.data.token)
    return res.data
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    window.location.href = '/login'
  }, [])

  const getCurrentUser = useCallback((): JwtPayload | null => {
    const token = localStorage.getItem('token')
    if (!token) return null
    return decodeJwt(token)
  }, [])

  const isAuthenticated = useCallback((): boolean => {
    const token = localStorage.getItem('token')
    if (!token) return false
    const payload = decodeJwt(token)
    if (!payload) return false
    return payload.exp * 1000 > Date.now()
  }, [])

  const getRole = useCallback((): string | null => {
    const payload = getCurrentUser()
    if (!payload) return null
    return (
      payload.role ||
      payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ||
      null
    )
  }, [getCurrentUser])

  const getUserEmail = useCallback((): string | null => {
    const payload = getCurrentUser()
    if (!payload) return null
    return (
      payload.email ||
      payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] ||
      null
    )
  }, [getCurrentUser])

  return { login, register, logout, getCurrentUser, isAuthenticated, getRole, getUserEmail }
}

import client from './client'
import type { User } from '../types'

export interface AuthResponse {
  accessToken: string
  user: User
}

export const authApi = {
  register: (email: string, username: string, password: string) =>
    client.post<AuthResponse>('/auth/register', { email, username, password }).then((r) => r.data),

  login: (email: string, password: string) =>
    client.post<AuthResponse>('/auth/login', { email, password }).then((r) => r.data),

  refresh: () =>
    client.post<AuthResponse>('/auth/refresh').then((r) => r.data),

  logout: () =>
    client.post('/auth/logout'),
}

import client from './client'
import type { Page, User } from '../types'

export const usersApi = {
  getProfile: (userId: string) =>
    client.get<User>(`/users/${userId}`).then((r) => r.data),

  updateProfile: (data: { bio?: string; avatarUrl?: string; phone?: string; profilePhotoUrl?: string }) =>
    client.put<User>('/users/profile', data).then((r) => r.data),

  search: (query: string, params?: { page?: number; size?: number }) =>
    client.get<Page<User>>('/users/search', { params: { query, ...params } }).then((r) => r.data),
}

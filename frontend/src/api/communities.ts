import client from './client'
import type { Community, CommunityMember, DashboardStats, Page, Role } from '../types'

export const communitiesApi = {
  list: (params?: { query?: string; category?: string; page?: number; size?: number }) =>
    client.get<Page<Community>>('/communities', { params }).then((r) => r.data),

  get: (slug: string) =>
    client.get<Community>(`/communities/${slug}`).then((r) => r.data),

  create: (data: { name: string; description?: string; category?: string; avatarUrl?: string; colorAccent?: string; emoji?: string }) =>
    client.post<Community>('/communities', data).then((r) => r.data),

  update: (slug: string, data: Partial<{ name: string; description: string; category: string; avatarUrl: string; colorAccent: string; emoji: string }>) =>
    client.put<Community>(`/communities/${slug}`, data).then((r) => r.data),

  delete: (slug: string) =>
    client.delete(`/communities/${slug}`),

  getMembers: (slug: string, params?: { role?: Role; page?: number; size?: number }) =>
    client.get<Page<CommunityMember>>(`/communities/${slug}/members`, { params }).then((r) => r.data),

  addMember: (slug: string, userId: string, role?: Role) =>
    client.post<CommunityMember>(`/communities/${slug}/members`, { userId, role }).then((r) => r.data),

  removeMember: (slug: string, userId: string) =>
    client.delete(`/communities/${slug}/members/${userId}`),

  changeRole: (slug: string, userId: string, role: Role) =>
    client.put<CommunityMember>(`/communities/${slug}/members/${userId}`, { role }).then((r) => r.data),

  exportCsv: (slug: string) =>
    client.get(`/communities/${slug}/members/export`, { responseType: 'blob' }).then((r) => r.data),

  dashboard: () =>
    client.get<DashboardStats>('/communities/dashboard').then((r) => r.data),

  searchMembers: (params?: { query?: string; role?: Role; page?: number; size?: number }) =>
    client.get<Page<CommunityMember>>('/communities/search/members', { params }).then((r) => r.data),
}

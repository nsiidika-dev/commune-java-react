import client from './client'
import type { Notification, Page } from '../types'

export const notificationsApi = {
  list: (params?: { page?: number; size?: number }) =>
    client.get<Page<Notification>>('/notifications', { params }).then((r) => r.data),

  unreadCount: () =>
    client.get<{ count: number }>('/notifications/unread-count').then((r) => r.data),

  markRead: (id: string) =>
    client.put<Notification>(`/notifications/${id}/read`).then((r) => r.data),

  markAllRead: () =>
    client.post<{ updated: number }>('/notifications/read-all').then((r) => r.data),
}

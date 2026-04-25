import client from './client'
import type { Activity, Page } from '../types'

export const activityApi = {
  getCommunityActivity: (slug: string, params?: { page?: number; size?: number }) =>
    client.get<Page<Activity>>(`/communities/${slug}/activity`, { params }).then((r) => r.data),

  getUserActivity: (params?: { page?: number; size?: number }) =>
    client.get<Page<Activity>>('/activity/user', { params }).then((r) => r.data),
}

import client from './client'
import type { CommunityMember, InviteToken } from '../types'

export const invitesApi = {
  generate: (slug: string) =>
    client.post<{ inviteUrl: string }>(`/communities/${slug}/invites`).then((r) => r.data),

  list: (slug: string) =>
    client.get<InviteToken[]>(`/communities/${slug}/invites`).then((r) => r.data),

  revoke: (slug: string, tokenId: string) =>
    client.delete(`/communities/${slug}/invites/${tokenId}`),

  preview: (token: string) =>
    client.get<InviteToken>(`/invites/${token}/preview`).then((r) => r.data),

  accept: (token: string) =>
    client.post<CommunityMember>(`/invites/${token}/accept`).then((r) => r.data),
}

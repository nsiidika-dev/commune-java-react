export interface User {
  id: string
  email: string
  username: string
  avatarUrl?: string
  bio?: string
  phone?: string
  profilePhotoUrl?: string
  createdAt: string
}

export interface Community {
  id: string
  name: string
  slug: string
  description?: string
  avatarUrl?: string
  colorAccent?: string
  emoji?: string
  category?: string
  createdBy: string
  memberCount: number
  createdAt: string
}

export type Role = 'MEMBER' | 'MODERATOR' | 'ADMIN' | 'OWNER'

export interface CommunityMember {
  id: string
  communityId: string
  communitySlug: string
  userId: string
  username: string
  avatarUrl?: string
  role: Role
  joinedAt: string
}

export type ActionType =
  | 'COMMUNITY_CREATED'
  | 'MEMBER_JOINED'
  | 'MEMBER_REMOVED'
  | 'MEMBER_LEFT'
  | 'ROLE_CHANGED'
  | 'INVITE_SENT'
  | 'INVITE_ACCEPTED'
  | 'COMMUNITY_UPDATED'

export interface Activity {
  id: string
  communityId: string
  communitySlug: string
  userId: string
  actorUsername: string
  actionType: ActionType
  targetUserId?: string
  createdAt: string
}

export interface InviteToken {
  id: string
  communityId: string
  communityName: string
  communitySlug: string
  token: string
  expiresAt: string
  used: boolean
  createdAt: string
}

export type NotificationType = 'MEMBER_JOINED' | 'INVITE_RECEIVED' | 'ROLE_CHANGED' | 'MEMBER_REMOVED'

export interface Notification {
  id: string
  notificationType: NotificationType
  actorId?: string
  targetCommunityId?: string
  message?: string
  read: boolean
  createdAt: string
}

export interface DashboardStats {
  totalCommunities: number
  totalMembers: number
  avgMembersPerCommunity: number
}

export interface Page<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
  last: boolean
  first: boolean
}

export interface ApiError {
  error: string
  message: string
  status: number
  timestamp: string
  fields?: Record<string, string>
}

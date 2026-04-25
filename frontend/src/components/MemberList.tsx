import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import { communitiesApi } from '../api/communities'
import type { CommunityMember, Role } from '../types'
import { useAuth } from '../hooks/useAuth'

const ROLE_BADGE: Record<Role, string> = {
  OWNER: 'bg-purple-100 text-purple-700',
  ADMIN: 'bg-blue-100 text-blue-700',
  MODERATOR: 'bg-green-100 text-green-700',
  MEMBER: 'bg-gray-100 text-gray-600',
}

interface Props {
  slug: string
  canManage: boolean
}

export function MemberList({ slug, canManage }: Props) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [roleFilter, setRoleFilter] = useState<Role | undefined>()

  const { data } = useQuery(['members', slug, roleFilter], () =>
    communitiesApi.getMembers(slug, { role: roleFilter, size: 50 })
  )

  const removeMutation = useMutation(
    (userId: string) => communitiesApi.removeMember(slug, userId),
    { onSuccess: () => queryClient.invalidateQueries(['members', slug]) }
  )

  if (!data) return <div className="py-8 text-center text-gray-400">Loading members...</div>

  return (
    <div>
      <div className="mb-3 flex gap-2">
        {(['', 'OWNER', 'ADMIN', 'MODERATOR', 'MEMBER'] as const).map((r) => (
          <button
            key={r}
            onClick={() => setRoleFilter(r as Role || undefined)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition ${
              (roleFilter ?? '') === r ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {r || 'All'}
          </button>
        ))}
      </div>

      <ul className="divide-y divide-gray-100">
        {data.content.map((member: CommunityMember) => (
          <li key={member.id} className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-200 text-sm font-medium text-gray-600">
                {member.username[0].toUpperCase()}
              </div>
              <span className="font-medium text-gray-900">{member.username}</span>
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${ROLE_BADGE[member.role]}`}>
                {member.role}
              </span>
            </div>
            {canManage && member.userId !== user?.id && member.role !== 'OWNER' && (
              <button
                onClick={() => removeMutation.mutate(member.userId)}
                className="text-xs text-red-500 hover:underline"
              >
                Remove
              </button>
            )}
          </li>
        ))}
      </ul>
      {data.content.length === 0 && (
        <p className="py-4 text-center text-sm text-gray-400">No members found</p>
      )}
    </div>
  )
}

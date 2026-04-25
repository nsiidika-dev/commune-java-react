import { Link } from 'react-router-dom'
import type { Community } from '../types'

interface Props {
  community: Community
}

export function CommunityCard({ community }: Props) {
  return (
    <Link
      to={`/communities/${community.slug}`}
      className="block rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
    >
      <div className="flex items-center gap-3">
        {community.avatarUrl ? (
          <img src={community.avatarUrl} alt={community.name}
            className="h-12 w-12 rounded-full object-cover" />
        ) : (
          <div
            className="flex h-12 w-12 items-center justify-center rounded-full text-xl"
            style={{ backgroundColor: community.colorAccent || '#e5e7eb' }}
          >
            {community.emoji || community.name[0].toUpperCase()}
          </div>
        )}
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-gray-900">{community.name}</h3>
          {community.category && (
            <span className="text-xs text-gray-500">{community.category}</span>
          )}
        </div>
      </div>
      {community.description && (
        <p className="mt-3 line-clamp-2 text-sm text-gray-600">{community.description}</p>
      )}
      <p className="mt-2 text-xs text-gray-400">{community.memberCount} members</p>
    </Link>
  )
}

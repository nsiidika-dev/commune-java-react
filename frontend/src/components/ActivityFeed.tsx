import { useQuery } from 'react-query'
import { formatDistanceToNow } from 'date-fns'
import { activityApi } from '../api/activity'
import type { Activity } from '../types'

const ACTION_LABELS: Record<string, string> = {
  COMMUNITY_CREATED: 'created this community',
  MEMBER_JOINED: 'joined',
  MEMBER_REMOVED: 'was removed',
  MEMBER_LEFT: 'left',
  ROLE_CHANGED: 'had their role changed',
  INVITE_ACCEPTED: 'joined via invite',
  COMMUNITY_UPDATED: 'updated community settings',
}

interface Props {
  slug: string
}

export function ActivityFeed({ slug }: Props) {
  const { data } = useQuery(['activity', slug], () =>
    activityApi.getCommunityActivity(slug, { size: 30 })
  )

  if (!data) return null

  return (
    <div className="space-y-3">
      {data.content.map((activity: Activity) => (
        <div key={activity.id} className="flex items-start gap-3 text-sm">
          <div className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-medium text-gray-600">
            {activity.actorUsername[0].toUpperCase()}
          </div>
          <div>
            <span className="font-medium text-gray-900">{activity.actorUsername}</span>
            {' '}
            <span className="text-gray-600">{ACTION_LABELS[activity.actionType] ?? activity.actionType}</span>
            <p className="text-xs text-gray-400">
              {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
            </p>
          </div>
        </div>
      ))}
      {data.content.length === 0 && (
        <p className="text-sm text-gray-400">No activity yet</p>
      )}
    </div>
  )
}

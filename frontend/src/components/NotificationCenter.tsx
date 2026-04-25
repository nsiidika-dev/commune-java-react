import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import { formatDistanceToNow } from 'date-fns'
import { notificationsApi } from '../api/notifications'
import type { Notification } from '../types'

export function NotificationCenter() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()

  const { data: countData } = useQuery(
    'notif-count',
    notificationsApi.unreadCount,
    { refetchInterval: 30000 }
  )

  const { data } = useQuery(
    'notifications',
    () => notificationsApi.list({ size: 20 }),
    { enabled: open }
  )

  const markAllMutation = useMutation(notificationsApi.markAllRead, {
    onSuccess: () => {
      queryClient.invalidateQueries('notif-count')
      queryClient.invalidateQueries('notifications')
    },
  })

  const unread = countData?.count ?? 0

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative rounded-full p-2 hover:bg-gray-100"
      >
        <svg className="h-6 w-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 rounded-xl border border-gray-200 bg-white shadow-lg">
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
            <h3 className="font-semibold text-gray-900">Notifications</h3>
            {unread > 0 && (
              <button
                onClick={() => markAllMutation.mutate()}
                className="text-xs text-primary-600 hover:underline"
              >
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {data?.content.length ? (
              data.content.map((n: Notification) => (
                <div
                  key={n.id}
                  className={`border-b border-gray-50 px-4 py-3 last:border-0 ${
                    !n.read ? 'bg-blue-50' : ''
                  }`}
                >
                  <p className="text-sm text-gray-800">{n.message}</p>
                  <p className="mt-1 text-xs text-gray-400">
                    {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                  </p>
                </div>
              ))
            ) : (
              <p className="py-8 text-center text-sm text-gray-400">No notifications</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

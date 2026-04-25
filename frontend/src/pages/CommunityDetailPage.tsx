import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import { communitiesApi } from '../api/communities'
import { invitesApi } from '../api/invites'
import { MemberList } from '../components/MemberList'
import { ActivityFeed } from '../components/ActivityFeed'
import { useAuth } from '../hooks/useAuth'
import { useWebSocket } from '../hooks/useWebSocket'

type Tab = 'members' | 'activity'

export function CommunityDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [tab, setTab] = useState<Tab>('members')
  const [inviteUrl, setInviteUrl] = useState('')

  const { data: community, isLoading } = useQuery(
    ['community', slug],
    () => communitiesApi.get(slug!),
    { enabled: !!slug }
  )

  const { data: membersData } = useQuery(
    ['members', slug],
    () => communitiesApi.getMembers(slug!, { size: 100 }),
    { enabled: !!slug }
  )

  const isAdmin = membersData?.content.some(
    (m) => m.userId === user?.id && (m.role === 'ADMIN' || m.role === 'OWNER')
  )
  const isOwner = membersData?.content.some(
    (m) => m.userId === user?.id && m.role === 'OWNER'
  )
  const isMember = membersData?.content.some((m) => m.userId === user?.id)

  useWebSocket(
    {
      [`/topic/community/${community?.id}`]: (payload) => {
        const event = payload as { event: string }
        if (event.event === 'MEMBER_JOINED' || event.event === 'MEMBER_LEFT' || event.event === 'ROLE_CHANGED') {
          queryClient.invalidateQueries(['members', slug])
          queryClient.invalidateQueries(['community', slug])
        }
      },
    },
    !!community?.id && isAuthenticated
  )

  const deleteMutation = useMutation(
    () => communitiesApi.delete(slug!),
    { onSuccess: () => navigate('/') }
  )

  const inviteMutation = useMutation(
    () => invitesApi.generate(slug!),
    { onSuccess: (data) => setInviteUrl(data.inviteUrl) }
  )

  const exportCsv = async () => {
    const blob = await communitiesApi.exportCsv(slug!)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `members-${slug}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (isLoading) {
    return <div className="flex h-64 items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-500 border-t-transparent" />
    </div>
  }

  if (!community) return <div className="py-16 text-center text-gray-500">Community not found</div>

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 rounded-2xl bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div
              className="flex h-16 w-16 items-center justify-center rounded-2xl text-3xl"
              style={{ backgroundColor: community.colorAccent || '#e5e7eb' }}
            >
              {community.emoji || community.name[0]}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{community.name}</h1>
              {community.category && (
                <span className="text-sm text-gray-500">{community.category}</span>
              )}
              <p className="text-sm text-gray-500">{community.memberCount} members</p>
            </div>
          </div>
          {isAuthenticated && (
            <div className="flex gap-2">
              {isAdmin && (
                <>
                  <button
                    onClick={() => inviteMutation.mutate()}
                    className="rounded-lg border px-3 py-1.5 text-sm hover:bg-gray-50"
                  >
                    {inviteMutation.isLoading ? 'Generating...' : 'Invite'}
                  </button>
                  <button onClick={exportCsv}
                    className="rounded-lg border px-3 py-1.5 text-sm hover:bg-gray-50">
                    Export CSV
                  </button>
                </>
              )}
              {isOwner && (
                <button
                  onClick={() => { if (confirm('Delete this community?')) deleteMutation.mutate() }}
                  className="rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
                >
                  Delete
                </button>
              )}
            </div>
          )}
        </div>

        {community.description && (
          <p className="mt-4 text-gray-600">{community.description}</p>
        )}

        {inviteUrl && (
          <div className="mt-4 flex items-center gap-2 rounded-lg bg-green-50 p-3">
            <input
              readOnly value={inviteUrl}
              className="flex-1 bg-transparent text-sm text-green-800"
            />
            <button
              onClick={() => { navigator.clipboard.writeText(inviteUrl); setInviteUrl('') }}
              className="rounded px-2 py-1 text-xs font-medium text-green-700 hover:bg-green-100"
            >
              Copy & Close
            </button>
          </div>
        )}
      </div>

      <div className="flex gap-2 border-b border-gray-200">
        {(['members', 'activity'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium capitalize transition ${
              tab === t
                ? 'border-b-2 border-primary-500 text-primary-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-xl bg-white p-4 shadow-sm">
        {tab === 'members' && <MemberList slug={slug!} canManage={!!isAdmin} />}
        {tab === 'activity' && <ActivityFeed slug={slug!} />}
      </div>

      {!isMember && isAuthenticated && (
        <div className="mt-4 rounded-xl bg-blue-50 p-4 text-center">
          <p className="text-sm text-blue-700">You&apos;re not a member of this community.</p>
        </div>
      )}
    </div>
  )
}

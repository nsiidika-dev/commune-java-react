import { useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery } from 'react-query'
import { invitesApi } from '../api/invites'
import { useAuth } from '../hooks/useAuth'

export function InviteLandingPage() {
  const { token } = useParams<{ token: string }>()
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const { data: invite, isLoading, error } = useQuery(
    ['invite-preview', token],
    () => invitesApi.preview(token!),
    { enabled: !!token, retry: false }
  )

  const acceptMutation = useMutation(
    () => invitesApi.accept(token!),
    { onSuccess: (member) => navigate(`/communities/${member.communitySlug}`) }
  )

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-500 border-t-transparent" />
      </div>
    )
  }

  if (error || !invite) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Invalid Invite</h1>
          <p className="mt-2 text-gray-600">This invite link is invalid, expired, or has already been used.</p>
          <button onClick={() => navigate('/')}
            className="mt-4 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white">
            Go home
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm text-center">
        <div className="mb-4 text-4xl">👋</div>
        <h1 className="text-2xl font-bold text-gray-900">You&apos;re invited!</h1>
        <p className="mt-2 text-gray-600">
          Join <strong>{invite.communityName}</strong> on Commune
        </p>

        {!isAuthenticated ? (
          <div className="mt-6 space-y-3">
            <p className="text-sm text-gray-500">Sign in to accept this invite</p>
            <button
              onClick={() => navigate(`/login?redirect=/invite/${token}`)}
              className="w-full rounded-lg bg-primary-600 px-4 py-2.5 font-medium text-white"
            >
              Sign in
            </button>
            <button
              onClick={() => navigate(`/register?redirect=/invite/${token}`)}
              className="w-full rounded-lg border px-4 py-2.5 text-sm font-medium"
            >
              Create account
            </button>
          </div>
        ) : (
          <div className="mt-6">
            <button
              onClick={() => acceptMutation.mutate()}
              disabled={acceptMutation.isLoading}
              className="w-full rounded-lg bg-primary-600 px-4 py-2.5 font-medium text-white hover:bg-primary-700 disabled:opacity-50"
            >
              {acceptMutation.isLoading ? 'Joining...' : 'Join community'}
            </button>
            {acceptMutation.isError && (
              <p className="mt-2 text-sm text-red-600">
                {(acceptMutation.error as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to join'}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

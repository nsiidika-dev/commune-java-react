import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import { usersApi } from '../api/users'
import { useAuth } from '../hooks/useAuth'

export function ProfilePage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ bio: '', avatarUrl: '', phone: '' })

  useQuery(
    ['profile', user?.id],
    () => usersApi.getProfile(user!.id),
    {
      enabled: !!user,
      onSuccess: (data) => {
        setForm({ bio: data.bio || '', avatarUrl: data.avatarUrl || '', phone: data.phone || '' })
      },
    }
  )

  const updateMutation = useMutation(usersApi.updateProfile, {
    onSuccess: () => {
      queryClient.invalidateQueries(['profile', user?.id])
      setEditing(false)
    },
  })

  if (!user) return null

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
          <button
            onClick={() => setEditing(!editing)}
            className="rounded-lg border px-3 py-1.5 text-sm hover:bg-gray-50"
          >
            {editing ? 'Cancel' : 'Edit'}
          </button>
        </div>

        <div className="mt-6 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-500 text-2xl font-bold text-white">
            {user.username[0].toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{user.username}</h2>
            <p className="text-gray-500">{user.email}</p>
          </div>
        </div>

        {editing ? (
          <div className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Bio</label>
              <textarea
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                rows={3}
                className="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Avatar URL</label>
              <input
                type="url" value={form.avatarUrl}
                onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })}
                className="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Phone</label>
              <input
                type="tel" value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
            </div>
            <button
              onClick={() => updateMutation.mutate(form)}
              disabled={updateMutation.isLoading}
              className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50"
            >
              {updateMutation.isLoading ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {form.bio && <p className="text-gray-700">{form.bio}</p>}
            {form.phone && <p className="text-sm text-gray-500">Phone: {form.phone}</p>}
          </div>
        )}
      </div>
    </div>
  )
}

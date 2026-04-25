import { useState, useCallback } from 'react'
import { useMutation, useQuery, useQueryClient } from 'react-query'
import { communitiesApi } from '../api/communities'
import { CommunityCard } from '../components/CommunityCard'
import { useAuth } from '../hooks/useAuth'

const CATEGORIES = ['Technology', 'Gaming', 'Art', 'Science', 'Sports', 'Music', 'Other']

export function CommunitiesListPage() {
  const { isAuthenticated } = useAuth()
  const queryClient = useQueryClient()

  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [category, setCategory] = useState('')
  const [page, setPage] = useState(0)
  const [showCreate, setShowCreate] = useState(false)
  const [newCommunity, setNewCommunity] = useState({ name: '', description: '', category: '' })

  const debounce = useCallback((val: string) => {
    setQuery(val)
    const id = setTimeout(() => setDebouncedQuery(val), 500)
    return () => clearTimeout(id)
  }, [])

  const { data, isLoading } = useQuery(
    ['communities', debouncedQuery, category, page],
    () => communitiesApi.list({ query: debouncedQuery || undefined, category: category || undefined, page, size: 20 }),
    { keepPreviousData: true }
  )

  const createMutation = useMutation(
    () => communitiesApi.create(newCommunity),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('communities')
        setShowCreate(false)
        setNewCommunity({ name: '', description: '', category: '' })
      },
    }
  )

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Communities</h1>
        {isAuthenticated && (
          <button
            onClick={() => setShowCreate(true)}
            className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
          >
            + New Community
          </button>
        )}
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          placeholder="Search communities..."
          value={query}
          onChange={(e) => debounce(e.target.value)}
          className="flex-1 rounded-lg border border-gray-300 px-4 py-2 focus:border-primary-500 focus:outline-none"
        />
        <select
          value={category}
          onChange={(e) => { setCategory(e.target.value); setPage(0) }}
          className="rounded-lg border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none"
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-40 animate-pulse rounded-xl bg-gray-100" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data?.content.map((c) => <CommunityCard key={c.id} community={c} />)}
        </div>
      )}

      {data && data.totalPages > 1 && (
        <div className="mt-6 flex justify-center gap-2">
          <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={data.first}
            className="rounded-lg border px-3 py-1.5 text-sm disabled:opacity-50">Previous</button>
          <span className="px-3 py-1.5 text-sm text-gray-600">{page + 1} / {data.totalPages}</span>
          <button onClick={() => setPage(p => p + 1)} disabled={data.last}
            className="rounded-lg border px-3 py-1.5 text-sm disabled:opacity-50">Next</button>
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold">Create Community</h2>
            <input
              placeholder="Name *"
              value={newCommunity.name}
              onChange={(e) => setNewCommunity({ ...newCommunity, name: e.target.value })}
              className="mb-3 w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
            <textarea
              placeholder="Description"
              value={newCommunity.description}
              onChange={(e) => setNewCommunity({ ...newCommunity, description: e.target.value })}
              className="mb-3 w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary-500"
              rows={3}
            />
            <select
              value={newCommunity.category}
              onChange={(e) => setNewCommunity({ ...newCommunity, category: e.target.value })}
              className="mb-4 w-full rounded-lg border px-3 py-2 focus:outline-none"
            >
              <option value="">Select category</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <div className="flex gap-3">
              <button
                onClick={() => setShowCreate(false)}
                className="flex-1 rounded-lg border px-4 py-2 text-sm"
              >Cancel</button>
              <button
                onClick={() => createMutation.mutate()}
                disabled={!newCommunity.name || createMutation.isLoading}
                className="flex-1 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50"
              >
                {createMutation.isLoading ? 'Creating...' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

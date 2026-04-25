import React, { Suspense } from 'react'
import { BrowserRouter, Link, Route, Routes, useNavigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from 'react-query'
import { AuthProvider } from './context/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { NotificationCenter } from './components/NotificationCenter'
import { useAuth } from './hooks/useAuth'

const LoginPage = React.lazy(() => import('./pages/LoginPage').then(m => ({ default: m.LoginPage })))
const RegisterPage = React.lazy(() => import('./pages/RegisterPage').then(m => ({ default: m.RegisterPage })))
const CommunitiesListPage = React.lazy(() => import('./pages/CommunitiesListPage').then(m => ({ default: m.CommunitiesListPage })))
const CommunityDetailPage = React.lazy(() => import('./pages/CommunityDetailPage').then(m => ({ default: m.CommunityDetailPage })))
const ProfilePage = React.lazy(() => import('./pages/ProfilePage').then(m => ({ default: m.ProfilePage })))
const InviteLandingPage = React.lazy(() => import('./pages/InviteLandingPage').then(m => ({ default: m.InviteLandingPage })))

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
    },
  },
})

function Navbar() {
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <nav className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-xl font-bold text-primary-600">Commune</Link>
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <>
              <NotificationCenter />
              <Link to="/profile" className="text-sm font-medium text-gray-700 hover:text-gray-900">
                {user?.username}
              </Link>
              <button
                onClick={() => { logout(); navigate('/login') }}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-gray-700 hover:text-gray-900">Sign in</Link>
              <Link to="/register"
                className="rounded-lg bg-primary-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-primary-700">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

function AppLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Suspense fallback={
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-500 border-t-transparent" />
        </div>
      }>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/invite/:token" element={<InviteLandingPage />} />
          <Route path="/" element={<CommunitiesListPage />} />
          <Route path="/communities/:slug" element={<CommunityDetailPage />} />
          <Route path="/profile" element={
            <ProtectedRoute><ProfilePage /></ProtectedRoute>
          } />
        </Routes>
      </Suspense>
    </div>
  )
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <AppLayout />
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  )
}

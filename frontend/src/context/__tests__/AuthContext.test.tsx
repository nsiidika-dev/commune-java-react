import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthProvider } from '../AuthContext'
import { useAuth } from '../../hooks/useAuth'
import type { User } from '../../types'

const mockUser: User = {
  id: 'user-1',
  email: 'test@example.com',
  username: 'testuser',
  createdAt: '2024-01-01T00:00:00Z',
}

vi.mock('../../api/auth', () => ({
  authApi: {
    refresh: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  },
}))

vi.mock('../../api/client', () => ({
  setAccessToken: vi.fn(),
}))

import { authApi } from '../../api/auth'

const mockAuthApi = vi.mocked(authApi)

function AuthDisplay() {
  const { user, isAuthenticated, isLoading } = useAuth()
  return (
    <>
      <span data-testid="loading">{String(isLoading)}</span>
      <span data-testid="authenticated">{String(isAuthenticated)}</span>
      <span data-testid="user">{user?.username ?? 'none'}</span>
    </>
  )
}

function LoginButton() {
  const { login } = useAuth()
  return (
    <button onClick={() => login('a@b.com', 'pass')}>Login</button>
  )
}

function LogoutButton() {
  const { logout } = useAuth()
  return <button onClick={() => logout()}>Logout</button>
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('AuthProvider', () => {
  it('starts with isLoading=true then resolves to authenticated on successful refresh', async () => {
    mockAuthApi.refresh.mockResolvedValue({ accessToken: 'tok', user: mockUser })

    render(
      <AuthProvider>
        <AuthDisplay />
      </AuthProvider>
    )

    expect(screen.getByTestId('loading').textContent).toBe('true')

    await waitFor(() => {
      expect(screen.getByTestId('loading').textContent).toBe('false')
    })
    expect(screen.getByTestId('authenticated').textContent).toBe('true')
    expect(screen.getByTestId('user').textContent).toBe('testuser')
  })

  it('resolves to unauthenticated when refresh fails', async () => {
    mockAuthApi.refresh.mockRejectedValue(new Error('401'))

    render(
      <AuthProvider>
        <AuthDisplay />
      </AuthProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId('loading').textContent).toBe('false')
    })
    expect(screen.getByTestId('authenticated').textContent).toBe('false')
    expect(screen.getByTestId('user').textContent).toBe('none')
  })

  it('sets authenticated state after successful login', async () => {
    const user = userEvent.setup()
    mockAuthApi.refresh.mockRejectedValue(new Error('401'))
    mockAuthApi.login.mockResolvedValue({ accessToken: 'tok', user: mockUser })

    render(
      <AuthProvider>
        <AuthDisplay />
        <LoginButton />
      </AuthProvider>
    )

    await waitFor(() => expect(screen.getByTestId('loading').textContent).toBe('false'))

    await user.click(screen.getByRole('button', { name: 'Login' }))

    await waitFor(() => {
      expect(screen.getByTestId('authenticated').textContent).toBe('true')
    })
    expect(screen.getByTestId('user').textContent).toBe('testuser')
  })

  it('clears auth state after logout', async () => {
    const user = userEvent.setup()
    mockAuthApi.refresh.mockResolvedValue({ accessToken: 'tok', user: mockUser })
    mockAuthApi.logout.mockResolvedValue(undefined)

    render(
      <AuthProvider>
        <AuthDisplay />
        <LogoutButton />
      </AuthProvider>
    )

    await waitFor(() => expect(screen.getByTestId('authenticated').textContent).toBe('true'))

    await user.click(screen.getByRole('button', { name: 'Logout' }))

    await waitFor(() => {
      expect(screen.getByTestId('authenticated').textContent).toBe('false')
    })
    expect(screen.getByTestId('user').textContent).toBe('none')
  })
})

describe('useAuth', () => {
  it('throws when used outside AuthProvider', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<AuthDisplay />)).toThrow('useAuth must be used inside AuthProvider')
    consoleError.mockRestore()
  })
})

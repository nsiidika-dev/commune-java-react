import React from 'react'
import { render, type RenderOptions } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from 'react-query'
import { MemoryRouter, type MemoryRouterProps } from 'react-router-dom'
import { vi } from 'vitest'
import { AuthContext } from '../context/AuthContext'
import type { User } from '../types'

export const mockUser: User = {
  id: 'user-1',
  email: 'test@example.com',
  username: 'testuser',
  createdAt: '2024-01-01T00:00:00Z',
}

type AuthCtxValue = NonNullable<React.ComponentProps<typeof AuthContext.Provider>['value']>

export function createAuthContext(overrides: Partial<AuthCtxValue> = {}): AuthCtxValue {
  return {
    user: mockUser,
    isLoading: false,
    isAuthenticated: true,
    login: vi.fn().mockResolvedValue(undefined) as AuthCtxValue['login'],
    register: vi.fn().mockResolvedValue(undefined) as AuthCtxValue['register'],
    logout: vi.fn().mockResolvedValue(undefined) as AuthCtxValue['logout'],
    ...overrides,
  }
}

interface ProviderOptions extends Omit<RenderOptions, 'wrapper'> {
  routerProps?: MemoryRouterProps
  authOverrides?: Partial<AuthCtxValue>
}

export function renderWithProviders(
  ui: React.ReactElement,
  { routerProps = {}, authOverrides = {}, ...options }: ProviderOptions = {}
) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })

  const auth = createAuthContext(authOverrides)

  function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <AuthContext.Provider value={auth}>
          <MemoryRouter {...routerProps}>{children}</MemoryRouter>
        </AuthContext.Provider>
      </QueryClientProvider>
    )
  }

  return render(ui, { wrapper: Wrapper, ...options })
}

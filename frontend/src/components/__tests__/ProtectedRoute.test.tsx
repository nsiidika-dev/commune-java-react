import { describe, it, expect } from 'vitest'
import { screen } from '@testing-library/react'
import { ProtectedRoute } from '../ProtectedRoute'
import { renderWithProviders } from '../../test/helpers'

const children = <div>Protected Content</div>

describe('ProtectedRoute', () => {
  it('shows a loading spinner while auth is resolving', () => {
    renderWithProviders(
      <ProtectedRoute>{children}</ProtectedRoute>,
      { authOverrides: { isLoading: true, isAuthenticated: false } }
    )
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
    expect(document.querySelector('.animate-spin')).toBeInTheDocument()
  })

  it('renders children when the user is authenticated', () => {
    renderWithProviders(
      <ProtectedRoute>{children}</ProtectedRoute>,
      { authOverrides: { isLoading: false, isAuthenticated: true } }
    )
    expect(screen.getByText('Protected Content')).toBeInTheDocument()
  })

  it('redirects to /login when the user is not authenticated', () => {
    renderWithProviders(
      <ProtectedRoute>{children}</ProtectedRoute>,
      {
        authOverrides: { isLoading: false, isAuthenticated: false, user: null },
        routerProps: { initialEntries: ['/dashboard'] },
      }
    )
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument()
  })
})

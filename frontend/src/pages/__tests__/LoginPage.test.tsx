import { describe, it, expect, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LoginPage } from '../LoginPage'
import { renderWithProviders, createAuthContext } from '../../test/helpers'

describe('LoginPage', () => {
  it('renders the sign-in form', () => {
    renderWithProviders(<LoginPage />)
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('has a link to the register page', () => {
    renderWithProviders(<LoginPage />)
    expect(screen.getByRole('link', { name: 'Sign up' })).toHaveAttribute('href', '/register')
  })

  it('calls login with entered credentials on submit', async () => {
    const user = userEvent.setup()
    const loginMock = vi.fn().mockResolvedValue(undefined)
    renderWithProviders(<LoginPage />, {
      authOverrides: { login: loginMock as ReturnType<typeof createAuthContext>['login'] },
    })

    await user.type(screen.getByLabelText('Email'), 'alice@example.com')
    await user.type(screen.getByLabelText('Password'), 'secret123')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(loginMock).toHaveBeenCalledWith('alice@example.com', 'secret123')
  })

  it('shows "Signing in…" while the request is pending', async () => {
    const user = userEvent.setup()
    const loginMock = vi.fn(() => new Promise<void>(() => {})) // never resolves
    renderWithProviders(<LoginPage />, {
      authOverrides: { login: loginMock as ReturnType<typeof createAuthContext>['login'] },
    })

    await user.type(screen.getByLabelText('Email'), 'alice@example.com')
    await user.type(screen.getByLabelText('Password'), 'secret123')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(screen.getByRole('button', { name: 'Signing in...' })).toBeDisabled()
  })

  it('shows an error message when login fails', async () => {
    const user = userEvent.setup()
    const loginMock = vi.fn().mockRejectedValue(new Error('401'))
    renderWithProviders(<LoginPage />, {
      authOverrides: { login: loginMock as ReturnType<typeof createAuthContext>['login'] },
    })

    await user.type(screen.getByLabelText('Email'), 'wrong@example.com')
    await user.type(screen.getByLabelText('Password'), 'badpass')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    await waitFor(() => {
      expect(screen.getByText('Invalid email or password')).toBeInTheDocument()
    })
  })

  it('re-enables the button after a failed login', async () => {
    const user = userEvent.setup()
    const loginMock = vi.fn().mockRejectedValue(new Error('401'))
    renderWithProviders(<LoginPage />, {
      authOverrides: { login: loginMock as ReturnType<typeof createAuthContext>['login'] },
    })

    await user.type(screen.getByLabelText('Email'), 'wrong@example.com')
    await user.type(screen.getByLabelText('Password'), 'badpass')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Sign in' })).not.toBeDisabled()
    })
  })
})

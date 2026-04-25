import { describe, it, expect, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RegisterPage } from '../RegisterPage'
import { renderWithProviders, createAuthContext } from '../../test/helpers'

describe('RegisterPage', () => {
  it('renders the registration form', () => {
    renderWithProviders(<RegisterPage />)
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
    expect(screen.getByLabelText('Username')).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Create account' })).toBeInTheDocument()
  })

  it('has a link back to the login page', () => {
    renderWithProviders(<RegisterPage />)
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login')
  })

  it('calls register with the entered values on submit', async () => {
    const user = userEvent.setup()
    const registerMock = vi.fn().mockResolvedValue(undefined)
    renderWithProviders(<RegisterPage />, {
      authOverrides: { register: registerMock as ReturnType<typeof createAuthContext>['register'] },
    })

    await user.type(screen.getByLabelText('Email'), 'bob@example.com')
    await user.type(screen.getByLabelText('Username'), 'bobsmith')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(registerMock).toHaveBeenCalledWith('bob@example.com', 'bobsmith', 'password123')
  })

  it('shows "Creating account…" while the request is pending', async () => {
    const user = userEvent.setup()
    const registerMock = vi.fn(() => new Promise<void>(() => {})) // never resolves
    renderWithProviders(<RegisterPage />, {
      authOverrides: { register: registerMock as ReturnType<typeof createAuthContext>['register'] },
    })

    await user.type(screen.getByLabelText('Email'), 'bob@example.com')
    await user.type(screen.getByLabelText('Username'), 'bobsmith')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(screen.getByRole('button', { name: 'Creating account...' })).toBeDisabled()
  })

  it('shows a server error message when registration fails with a message', async () => {
    const user = userEvent.setup()
    const err = { response: { data: { message: 'Email already in use' } } }
    const registerMock = vi.fn().mockRejectedValue(err)
    renderWithProviders(<RegisterPage />, {
      authOverrides: { register: registerMock as ReturnType<typeof createAuthContext>['register'] },
    })

    await user.type(screen.getByLabelText('Email'), 'taken@example.com')
    await user.type(screen.getByLabelText('Username'), 'existinguser')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    await waitFor(() => {
      expect(screen.getByText('Email already in use')).toBeInTheDocument()
    })
  })

  it('falls back to generic error when no message is in the response', async () => {
    const user = userEvent.setup()
    const registerMock = vi.fn().mockRejectedValue(new Error('Network error'))
    renderWithProviders(<RegisterPage />, {
      authOverrides: { register: registerMock as ReturnType<typeof createAuthContext>['register'] },
    })

    await user.type(screen.getByLabelText('Email'), 'bob@example.com')
    await user.type(screen.getByLabelText('Username'), 'bobsmith')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    await waitFor(() => {
      expect(screen.getByText('Registration failed')).toBeInTheDocument()
    })
  })

  it('re-enables the button after a failed registration', async () => {
    const user = userEvent.setup()
    const registerMock = vi.fn().mockRejectedValue(new Error('fail'))
    renderWithProviders(<RegisterPage />, {
      authOverrides: { register: registerMock as ReturnType<typeof createAuthContext>['register'] },
    })

    await user.type(screen.getByLabelText('Email'), 'bob@example.com')
    await user.type(screen.getByLabelText('Username'), 'bobsmith')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Create account' })).not.toBeDisabled()
    })
  })
})

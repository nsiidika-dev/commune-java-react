import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NotificationCenter } from '../NotificationCenter'
import { renderWithProviders } from '../../test/helpers'
import type { Page, Notification } from '../../types'

vi.mock('../../api/notifications', () => ({
  notificationsApi: {
    unreadCount: vi.fn(),
    list: vi.fn(),
    markAllRead: vi.fn(),
    markRead: vi.fn(),
  },
}))

import { notificationsApi } from '../../api/notifications'

const mockNotificationsApi = vi.mocked(notificationsApi)

const emptyPage: Page<Notification> = {
  content: [],
  totalElements: 0,
  totalPages: 0,
  number: 0,
  size: 20,
  last: true,
  first: true,
}

const sampleNotifications: Notification[] = [
  {
    id: 'n1',
    notificationType: 'MEMBER_JOINED',
    message: 'Alice joined your community',
    read: false,
    createdAt: new Date(Date.now() - 60_000).toISOString(),
  },
  {
    id: 'n2',
    notificationType: 'ROLE_CHANGED',
    message: 'Your role was updated',
    read: true,
    createdAt: new Date(Date.now() - 3_600_000).toISOString(),
  },
]

beforeEach(() => {
  vi.clearAllMocks()
  mockNotificationsApi.unreadCount.mockResolvedValue({ count: 0 })
  mockNotificationsApi.list.mockResolvedValue(emptyPage)
  mockNotificationsApi.markAllRead.mockResolvedValue({ updated: 0 })
})

describe('NotificationCenter', () => {
  it('renders the bell icon button', () => {
    renderWithProviders(<NotificationCenter />)
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('shows unread badge when there are unread notifications', async () => {
    mockNotificationsApi.unreadCount.mockResolvedValue({ count: 3 })
    renderWithProviders(<NotificationCenter />)
    await waitFor(() => expect(screen.getByText('3')).toBeInTheDocument())
  })

  it('caps badge at 9+ for large counts', async () => {
    mockNotificationsApi.unreadCount.mockResolvedValue({ count: 15 })
    renderWithProviders(<NotificationCenter />)
    await waitFor(() => expect(screen.getByText('9+')).toBeInTheDocument())
  })

  it('hides badge when there are no unread notifications', async () => {
    mockNotificationsApi.unreadCount.mockResolvedValue({ count: 0 })
    renderWithProviders(<NotificationCenter />)
    await waitFor(() => expect(mockNotificationsApi.unreadCount).toHaveBeenCalled())
    expect(screen.queryByText('0')).not.toBeInTheDocument()
  })

  it('opens notification dropdown on bell click', async () => {
    const user = userEvent.setup()
    renderWithProviders(<NotificationCenter />)
    await user.click(screen.getByRole('button'))
    expect(screen.getByText('Notifications')).toBeInTheDocument()
  })

  it('shows empty state when there are no notifications', async () => {
    const user = userEvent.setup()
    mockNotificationsApi.list.mockResolvedValue(emptyPage)
    renderWithProviders(<NotificationCenter />)
    await user.click(screen.getByRole('button'))
    await waitFor(() => expect(screen.getByText('No notifications')).toBeInTheDocument())
  })

  it('renders notification messages when list is populated', async () => {
    const user = userEvent.setup()
    mockNotificationsApi.list.mockResolvedValue({ ...emptyPage, content: sampleNotifications })
    renderWithProviders(<NotificationCenter />)
    await user.click(screen.getByRole('button'))
    await waitFor(() => expect(screen.getByText('Alice joined your community')).toBeInTheDocument())
    expect(screen.getByText('Your role was updated')).toBeInTheDocument()
  })

  it('shows "Mark all read" button only when there are unread notifications', async () => {
    const user = userEvent.setup()
    mockNotificationsApi.unreadCount.mockResolvedValue({ count: 2 })
    mockNotificationsApi.list.mockResolvedValue({ ...emptyPage, content: sampleNotifications })
    renderWithProviders(<NotificationCenter />)
    await user.click(screen.getByRole('button'))
    await waitFor(() => expect(screen.getByText('Mark all read')).toBeInTheDocument())
  })

  it('calls markAllRead when "Mark all read" is clicked', async () => {
    const user = userEvent.setup()
    mockNotificationsApi.unreadCount.mockResolvedValue({ count: 1 })
    mockNotificationsApi.list.mockResolvedValue({ ...emptyPage, content: sampleNotifications })
    mockNotificationsApi.markAllRead.mockResolvedValue({ updated: 1 })
    renderWithProviders(<NotificationCenter />)
    await user.click(screen.getByRole('button'))
    await waitFor(() => expect(screen.getByText('Mark all read')).toBeInTheDocument())
    await user.click(screen.getByText('Mark all read'))
    expect(mockNotificationsApi.markAllRead).toHaveBeenCalledOnce()
  })

  it('toggles dropdown closed on second bell click', async () => {
    const user = userEvent.setup()
    renderWithProviders(<NotificationCenter />)
    await user.click(screen.getByRole('button'))
    expect(screen.getByText('Notifications')).toBeInTheDocument()
    await user.click(screen.getByRole('button'))
    expect(screen.queryByText('Notifications')).not.toBeInTheDocument()
  })
})

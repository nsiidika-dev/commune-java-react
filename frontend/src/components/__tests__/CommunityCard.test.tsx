import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { CommunityCard } from '../CommunityCard'
import type { Community } from '../../types'

const base: Community = {
  id: 'c1',
  name: 'Test Community',
  slug: 'test-community',
  createdBy: 'user-1',
  memberCount: 42,
  createdAt: '2024-01-01T00:00:00Z',
}

function renderCard(overrides: Partial<Community> = {}) {
  return render(
    <MemoryRouter>
      <CommunityCard community={{ ...base, ...overrides }} />
    </MemoryRouter>
  )
}

describe('CommunityCard', () => {
  it('renders name and member count', () => {
    renderCard()
    expect(screen.getByText('Test Community')).toBeInTheDocument()
    expect(screen.getByText('42 members')).toBeInTheDocument()
  })

  it('links to the community detail page', () => {
    renderCard()
    expect(screen.getByRole('link')).toHaveAttribute('href', '/communities/test-community')
  })

  it('renders description when provided', () => {
    renderCard({ description: 'A great place to connect' })
    expect(screen.getByText('A great place to connect')).toBeInTheDocument()
  })

  it('omits description when absent', () => {
    renderCard({ description: undefined })
    expect(screen.queryByText('A great place to connect')).not.toBeInTheDocument()
  })

  it('renders avatar image when avatarUrl is set', () => {
    renderCard({ avatarUrl: 'https://example.com/avatar.png' })
    const img = screen.getByRole('img', { name: 'Test Community' })
    expect(img).toHaveAttribute('src', 'https://example.com/avatar.png')
  })

  it('renders emoji fallback when no avatarUrl is set', () => {
    renderCard({ emoji: '🎉', avatarUrl: undefined })
    expect(screen.getByText('🎉')).toBeInTheDocument()
  })

  it('renders first letter of name when no avatarUrl and no emoji', () => {
    renderCard({ avatarUrl: undefined, emoji: undefined })
    expect(screen.getByText('T')).toBeInTheDocument()
  })

  it('renders category badge when provided', () => {
    renderCard({ category: 'Technology' })
    expect(screen.getByText('Technology')).toBeInTheDocument()
  })

  it('omits category badge when absent', () => {
    renderCard({ category: undefined })
    expect(screen.queryByText('Technology')).not.toBeInTheDocument()
  })
})

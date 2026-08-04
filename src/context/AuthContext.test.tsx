import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { AuthProvider, useAuth } from './AuthContext'

function SessionProbe() {
  const { isAuthenticated, logout } = useAuth()
  return (
    <div>
      <span>{isAuthenticated ? 'signed-in' : 'signed-out'}</span>
      <button onClick={logout}>logout</button>
    </div>
  )
}

describe('AuthContext', () => {
  it('restores a saved session and clears all tokens on logout', async () => {
    localStorage.setItem('cloudpavilion.access', 'access-token')
    localStorage.setItem('cloudpavilion.refresh', 'refresh-token')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 204 })))

    render(
      <AuthProvider>
        <SessionProbe />
      </AuthProvider>,
    )

    expect(screen.getByText('signed-in')).toBeInTheDocument()
    screen.getByRole('button', { name: 'logout' }).click()
    await waitFor(() => expect(screen.getByText('signed-out')).toBeInTheDocument())
    expect(localStorage.getItem('cloudpavilion.access')).toBeNull()
    expect(localStorage.getItem('cloudpavilion.refresh')).toBeNull()
  })
})

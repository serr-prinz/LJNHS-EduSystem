// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'

const apiPostMock = vi.fn()

vi.mock('@/lib/api', () => ({
  apiPost: (...args) => apiPostMock(...args),
  onSessionExpired: vi.fn(),
  SESSION_EXPIRED_MESSAGE: 'Your session has expired. Please sign in again.',
}))

vi.mock('@/components/liquid-glass/glass-toast', () => ({
  GlassToaster: () => null,
  toast: vi.fn(),
  toastSuccess: vi.fn(),
}))

const admin = {
  username: 'admin',
  role: 'administrator',
  roleLabel: 'administrator',
  name: 'Main Admin',
}

let container
let root

async function renderShell(user) {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  const { Shell } = await import('./Shell.jsx')
  await act(async () => {
    root.render(<Shell user={user} onSignOut={() => {}} />)
  })
  await act(async () => {})
}

beforeEach(() => {
  apiPostMock.mockReset().mockResolvedValue({ status: 'success', data: [] })
  localStorage.clear()
})

afterEach(() => {
  if (root) root.unmount()
  container?.remove()
  container = null
  root = null
})

describe('Shell directory loading', () => {
  it('loads the directory for a student as well', async () => {
    await renderShell({
      username: 'student1',
      role: 'student',
      roleLabel: 'student',
      name: 'Student One',
    })
    expect(apiPostMock).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'directory' }),
    )
  })
})

describe('Shell mobile drawer', () => {
  it('menu-toggle opens the sidebar drawer and the scrim', async () => {
    await renderShell(admin)
    const toggle = container.querySelector('.menu-toggle')
    expect(toggle).toBeTruthy()
    expect(container.querySelector('.sidebar.open')).toBeNull()

    await act(async () => {
      toggle.click()
    })
    await act(async () => {})

    expect(container.querySelector('.sidebar.open')).toBeTruthy()
    expect(container.querySelector('.scrim.open')).toBeTruthy()
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
  })

  it('scrim click closes the drawer', async () => {
    await renderShell(admin)
    await act(async () => {
      container.querySelector('.menu-toggle').click()
    })
    await act(async () => {})
    expect(container.querySelector('.sidebar.open')).toBeTruthy()

    await act(async () => {
      container.querySelector('.scrim').click()
    })
    await act(async () => {})

    expect(container.querySelector('.sidebar.open')).toBeNull()
    expect(container.querySelector('.scrim.open')).toBeNull()
  })

  it('navigating from the drawer closes it', async () => {
    await renderShell(admin)
    await act(async () => {
      container.querySelector('.menu-toggle').click()
    })
    await act(async () => {})
    expect(container.querySelector('.sidebar.open')).toBeTruthy()

    const link = Array.from(
      container.querySelectorAll('.sidebar nav a'),
    ).find((a) => !a.className.includes('sign-out'))
    await act(async () => {
      link.click()
    })
    await act(async () => {})

    expect(container.querySelector('.sidebar.open')).toBeNull()
  })
})

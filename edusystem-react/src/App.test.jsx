// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'

const onSessionExpiredMock = vi.fn()
const toastMock = vi.fn()

vi.mock('@/lib/api', () => ({
  apiPost: vi.fn(),
  onSessionExpired: (...args) => onSessionExpiredMock(...args),
  SESSION_EXPIRED_MESSAGE: 'Your session has expired. Please sign in again.',
}))

vi.mock('@/components/liquid-glass/glass-toast', () => ({
  toast: (...args) => toastMock(...args),
  toastSuccess: vi.fn(),
}))

vi.mock('@/lib/theme', () => ({
  applyTheme: vi.fn(),
  applyPalette: vi.fn(),
}))

vi.mock('@/components/Shell', () => ({
  Shell: () => <div data-testid="shell">Shell</div>,
}))

const makeToken = (claims) => {
  const b64 = (obj) =>
    btoa(unescape(encodeURIComponent(JSON.stringify(obj))))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '')
  // Real backend shape: base64url(claims) + '.' + base64url(HMAC) — two parts, no JWT header.
  return `${b64(claims)}.sig`
}

const FUTURE = Math.floor(Date.now() / 1000) + 3600

const user = { username: 'admin', role: 'administrator', name: 'Main Admin' }

let container
let root

async function renderApp() {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  const { default: App } = await import('./App.jsx')
  await act(async () => {
    root.render(<App />)
  })
  await act(async () => {})
}

beforeEach(() => {
  localStorage.clear()
  onSessionExpiredMock.mockReset()
  toastMock.mockReset()
})

afterEach(() => {
  if (root) root.unmount()
  container?.remove()
  container = null
  root = null
})

describe('App session-expiry wiring', () => {
  it('registers an onSessionExpired handler at boot', async () => {
    localStorage.setItem('edusystem_token', makeToken({ expiresAt: FUTURE }))
    localStorage.setItem('edusystem_user', JSON.stringify(user))
    await renderApp()
    expect(onSessionExpiredMock).toHaveBeenCalledTimes(1)
    expect(typeof onSessionExpiredMock.mock.calls[0][0]).toBe('function')
  })

  it('on expiry: signs out, clears storage, shows AuthScreen, toasts the expiry message', async () => {
    localStorage.setItem('edusystem_token', makeToken({ expiresAt: FUTURE }))
    localStorage.setItem('edusystem_user', JSON.stringify(user))
    await renderApp()
    expect(container.querySelector('[data-testid="shell"]')).toBeTruthy()

    const handler = onSessionExpiredMock.mock.calls[0][0]
    await act(async () => {
      handler()
    })
    await act(async () => {})

    expect(localStorage.getItem('edusystem_token')).toBeNull()
    expect(localStorage.getItem('edusystem_user')).toBeNull()
    expect(container.querySelector('[data-testid="shell"]')).toBeNull()
    expect(container.textContent).toContain('Sign In')
    expect(toastMock).toHaveBeenCalledWith(
      'Your session has expired. Please sign in again.',
    )
  })
})

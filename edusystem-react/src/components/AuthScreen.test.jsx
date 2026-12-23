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

const loginMock = vi.fn()
vi.mock('@/lib/session', () => ({
  login: (...args) => loginMock(...args),
}))

const { AuthScreen } = await import('./AuthScreen.jsx')

let container
let root

function renderScreen(onAuthenticated = () => {}) {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  act(() => {
    root.render(<AuthScreen onAuthenticated={onAuthenticated} />)
  })
}

function setInput(id, value) {
  const input = document.getElementById(id)
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
  act(() => {
    setter.call(input, value)
    input.dispatchEvent(new window.Event('input', { bubbles: true }))
  })
}

async function click(selector) {
  const el = document.querySelector(selector)
  await act(async () => {
    el.click()
  })
  await act(async () => {})
}

describe('AuthScreen', () => {
  beforeEach(() => {
    apiPostMock.mockReset()
    loginMock.mockReset()
  })

  afterEach(() => {
    if (root) act(() => root.unmount())
    if (container) container.remove()
    container = undefined
    root = undefined
  })

  it('calls onAuthenticated after a successful sign-in', async () => {
    const user = { name: 'Main Admin', role: 'admin' }
    loginMock.mockResolvedValue(user)
    const onAuthenticated = vi.fn()
    renderScreen(onAuthenticated)

    setInput('auth-username', 'admin')
    setInput('auth-password', 'secret')
    await click('.auth-submit')

    expect(onAuthenticated).toHaveBeenCalledWith(user)
  })

  it('sends contactPref when requesting forgotten credentials', async () => {
    apiPostMock.mockResolvedValue({ sent: 'email', message: 'Check your inbox.' })
    renderScreen()

    await click('.auth-forgot-link')
    setInput('forgot-identifier', 'juandelacruz')
    await click('.auth-forgot button[type="submit"]')

    expect(apiPostMock).toHaveBeenCalledWith({
      action: 'forgot_credentials',
      identifier: 'juandelacruz',
      contactPref: 'email',
    })
  })
})

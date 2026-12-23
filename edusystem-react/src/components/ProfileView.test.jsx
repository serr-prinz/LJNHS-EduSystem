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

const { ProfileView } = await import('./ProfileView.jsx')

const ADMIN_USER = { name: 'Main Admin', role: 'admin', isMainAdmin: true, username: 'mainadmin' }
const TEACHER_USER = { name: 'Teacher Tee', role: 'teacher', username: 'teachertee' }

let root = null
let container = null

async function renderView(user, props = {}) {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  await act(async () => {
    root.render(<ProfileView user={user} {...props} />)
  })
}

afterEach(() => {
  if (root) {
    act(() => root.unmount())
  }
  if (container) {
    container.remove()
  }
  root = null
  container = null
  vi.clearAllMocks()
})

beforeEach(() => {
  apiPostMock.mockReset()
})

describe('ProfileView', () => {
  it('fetches profile on mount and populates email/phone fields', async () => {
    apiPostMock.mockImplementation(({ action }) => {
      if (action === 'profile') {
        return Promise.resolve({
          status: 'success',
          profile: { email: 'tee@ljnhs.edu', phone: '+63 917 123 4567' },
        })
      }
      return Promise.resolve({ status: 'success' })
    })
    await renderView(TEACHER_USER)

    expect(apiPostMock).toHaveBeenCalledWith({ action: 'profile', token: undefined })
    const emailInput = container.querySelector('input[name="email"]')
    const phoneInput = container.querySelector('input[name="phone"]')
    expect(emailInput).not.toBeNull()
    expect(emailInput.value).toBe('tee@ljnhs.edu')
    expect(phoneInput.value).toBe('+63 917 123 4567')
  })

  it('renders read-only account details from the user prop', async () => {
    apiPostMock.mockImplementation(() => Promise.resolve({ status: 'success' }))
    await renderView(ADMIN_USER)

    const text = container.textContent
    expect(text).toContain('Main Admin')
    expect(text).toContain('mainadmin')
    expect(text).toContain('Main Admin (all permissions)')
  })

  it('survives a profile fetch error without blocking the view', async () => {
    apiPostMock.mockImplementation(() => Promise.reject(new Error('boom')))
    await renderView(TEACHER_USER)

    expect(container.textContent).toContain('Teacher Tee')
    expect(container.querySelector('input[name="email"]')).not.toBeNull()
  })

  it('uses the expected placeholders for email and phone', async () => {
    apiPostMock.mockImplementation(() => Promise.resolve({ status: 'success' }))
    await renderView(TEACHER_USER)

    expect(container.querySelector('input[name="email"]').placeholder).toBe('name@example.com')
    expect(container.querySelector('input[name="phone"]').placeholder).toBe('+63 9XX XXX XXXX')
  })

  it('saves trimmed email and phone and confirms inline', async () => {
    apiPostMock.mockImplementation(({ action }) => {
      if (action === 'profile') {
        return Promise.resolve({
          status: 'success',
          profile: { email: '  tee@ljnhs.edu  ', phone: ' +63 917 123 4567 ' },
        })
      }
      if (action === 'save_profile') {
        return Promise.resolve({ status: 'success' })
      }
      return Promise.resolve({ status: 'success' })
    })
    await renderView(TEACHER_USER)

    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
    const emailInput = container.querySelector('input[name="email"]')
    const phoneInput = container.querySelector('input[name="phone"]')
    await act(async () => {
      setter.call(emailInput, '  new@ljnhs.edu  ')
      emailInput.dispatchEvent(new window.Event('input', { bubbles: true }))
      setter.call(phoneInput, ' 0918 000 0000 ')
      phoneInput.dispatchEvent(new window.Event('input', { bubbles: true }))
    })

    const saveButton = container.querySelector('.save-profile-btn')
    expect(saveButton).not.toBeNull()
    await act(async () => {
      saveButton.click()
    })
    await act(async () => {})

    expect(apiPostMock).toHaveBeenNthCalledWith(2, {
      action: 'save_profile',
      token: undefined,
      email: 'new@ljnhs.edu',
      phone: '0918 000 0000',
    })
    expect(container.textContent).toContain('Profile saved.')
  })

  it('shows a save error message when the save fails', async () => {
    apiPostMock.mockImplementation(({ action }) => {
      if (action === 'save_profile') {
        return Promise.reject(new Error('Email already in use'))
      }
      return Promise.resolve({ status: 'success' })
    })
    await renderView(TEACHER_USER)

    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
    const emailInput = container.querySelector('input[name="email"]')
    await act(async () => {
      setter.call(emailInput, 'new@ljnhs.edu')
      emailInput.dispatchEvent(new window.Event('input', { bubbles: true }))
    })
    const saveButton = container.querySelector('.save-profile-btn')
    await act(async () => {
      saveButton.click()
    })
    await act(async () => {})

    expect(container.textContent).toContain('Email already in use')
  })

  it('does not show recovery contacts for non-main admins', async () => {
    apiPostMock.mockImplementation(() => Promise.resolve({ status: 'success' }))
    await renderView(TEACHER_USER)

    expect(apiPostMock).not.toHaveBeenCalledWith({ action: 'recovery_contacts', token: undefined })
    expect(container.querySelector('.recovery-contacts-table')).toBeNull()
  })

  it('loads recovery contacts for main admin and renders the table', async () => {
    apiPostMock.mockImplementation(({ action }) => {
      if (action === 'recovery_contacts') {
        return Promise.resolve({
          status: 'success',
          contacts: [
            {
              category: 'Teacher',
              username: 'teachertee',
              name: 'Teacher Tee',
              email: 'tee@ljnhs.edu',
              phone: '+63 917 123 4567',
            },
            {
              category: 'Student',
              username: 'student01',
              name: 'Student One',
              email: '',
              phone: '',
            },
          ],
        })
      }
      return Promise.resolve({ status: 'success' })
    })
    await renderView(ADMIN_USER)

    expect(apiPostMock).toHaveBeenCalledWith({ action: 'recovery_contacts', token: undefined })
    const table = container.querySelector('.recovery-contacts-table')
    expect(table).not.toBeNull()
    const rows = table.querySelectorAll('tbody tr')
    expect(rows.length).toBe(2)
    expect(rows[0].textContent).toContain('Teacher')
    expect(rows[0].textContent).toContain('teachertee')
    expect(rows[0].textContent).toContain('tee@ljnhs.edu')
    expect(rows[1].textContent).toContain('—')
  })

  it('filters recovery contacts by search text across fields', async () => {
    apiPostMock.mockImplementation(({ action }) => {
      if (action === 'recovery_contacts') {
        return Promise.resolve({
          status: 'success',
          contacts: [
            {
              category: 'Teacher',
              username: 'teachertee',
              name: 'Teacher Tee',
              email: 'tee@ljnhs.edu',
              phone: '+63 917 123 4567',
            },
            {
              category: 'Student',
              username: 'student01',
              name: 'Student One',
              email: 'one@ljnhs.edu',
              phone: '+63 918 000 0000',
            },
          ],
        })
      }
      return Promise.resolve({ status: 'success' })
    })
    await renderView(ADMIN_USER)

    const searchInput = container.querySelector('.recovery-search input')
    expect(searchInput).not.toBeNull()
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
    await act(async () => {
      setter.call(searchInput, 'student01')
      searchInput.dispatchEvent(new window.Event('input', { bubbles: true }))
    })

    const rows = container.querySelectorAll('.recovery-contacts-table tbody tr')
    expect(rows.length).toBe(1)
    expect(rows[0].textContent).toContain('Student One')
  })

  it('renders a non-blocking error card when recovery contacts fail', async () => {
    apiPostMock.mockImplementation(({ action }) => {
      if (action === 'recovery_contacts') {
        return Promise.reject(new Error('contacts unavailable'))
      }
      return Promise.resolve({ status: 'success' })
    })
    await renderView(ADMIN_USER)

    expect(container.querySelector('.recovery-contacts-table')).toBeNull()
    expect(container.textContent).toContain('contacts unavailable')
  })
})

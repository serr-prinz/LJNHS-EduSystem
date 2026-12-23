// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'

// No @/lib/api mock here: this file exercises the real apiPost against a mocked
// global fetch, so a 200 response carrying status:'error' must reach the view
// as a rejection and render as an error, not as zeroed metrics.

const { DashboardView } = await import('./DashboardView.jsx')

const ADMIN_USER = { name: 'Main Admin', role: 'admin', isMainAdmin: true }

let container
let root

async function renderView(user) {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  await act(async () => {
    root.render(<DashboardView user={user} />)
  })
}

describe('DashboardView with the real api layer', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    if (root) act(() => root.unmount())
    if (container) container.remove()
    container = null
    root = null
    vi.unstubAllGlobals()
  })

  it('renders the backend error instead of zeroed metrics when a 200 response carries status error', async () => {
    fetch.mockResolvedValue(
      new Response(JSON.stringify({ status: 'error', message: 'Sheet is unavailable' }), {
        status: 200,
      }),
    )

    await renderView(ADMIN_USER)

    expect(container.textContent).toContain('Sheet is unavailable')
    expect(container.querySelectorAll('.metric-num')).toHaveLength(0)
  })
})

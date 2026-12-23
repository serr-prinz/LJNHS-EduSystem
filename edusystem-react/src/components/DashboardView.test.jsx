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

const { DashboardView } = await import('./DashboardView.jsx')

const METRICS = {
  enrollee: 1200,
  transferredIn: 15,
  transferredOut: 8,
  balikAral: 22,
  repeaters: 5,
  retained: 3,
  sardos: 2,
  teachers: 45,
  nonTeaching: 10,
  staff: 6,
}

const SECTIONS = [
  { gradeLevel: 'Grade 10', sectionName: 'A', adviserNames: ['Juan'], maleStudentCount: 25, femaleStudentCount: 28, studentCount: 53 },
  { gradeLevel: 'grade 10', sectionName: 'a', adviserNames: ['Maria'], maleStudentCount: 30, femaleStudentCount: 22, studentCount: 52 },
  { gradeLevel: 'Grade 11', sectionName: 'B', adviserNames: ['Pedro'], maleStudentCount: 20, femaleStudentCount: 23, studentCount: 43 },
]

const ADMIN_USER = { name: 'Main Admin', role: 'admin', isMainAdmin: true }
const VIEWER_USER = { name: 'Teacher Tee', role: 'teacher' }

function DashboardResponse(overrides = {}) {
  return {
    status: 'success',
    metrics: overrides.metrics ?? { ...METRICS },
    updates: overrides.updates || [],
  }
}

function DirectoryResponse(overrides = {}) {
  return {
    status: 'success',
    students: [],
    teachers: [],
    dashboard: {
      teacherCount: 0,
      sections: overrides.sections ?? SECTIONS,
    },
  }
}

function mockApi({ dashboard = DashboardResponse(), directory = DirectoryResponse(), save } = {}) {
  apiPostMock.mockImplementation(({ action }) => {
    if (action === 'directory') return Promise.resolve(directory)
    if (action === 'save_dashboard_update') return Promise.resolve(save ?? { status: 'success' })
    return Promise.resolve(dashboard)
  })
}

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

describe('DashboardView data loading', () => {
  it('loads dashboard_updates and directory with the session token on mount', async () => {
    apiPostMock.mockImplementation(({ action }) =>
      action === 'directory'
        ? Promise.resolve(DirectoryResponse())
        : Promise.resolve(DashboardResponse()),
    )

    await renderView(ADMIN_USER)

    expect(apiPostMock).toHaveBeenCalledWith({ action: 'dashboard_updates', token: undefined })
    expect(apiPostMock).toHaveBeenCalledWith({ action: 'directory', token: undefined })
  })

  it('renders 10 metric cards with grouped labels and locale formatting', async () => {
    mockApi()

    await renderView(ADMIN_USER)

    const nums = container.querySelectorAll('.metric-num')
    expect(nums).toHaveLength(10)
    expect(nums[0].textContent).toBe(Number(1200).toLocaleString())
    expect(container.textContent).toContain('Enrollees')
    expect(container.textContent).toContain('SARDOs')
    expect(container.textContent).toContain('Enrolment')
    expect(container.textContent).toContain('Personnel')
  })

  it('renders metric values as 0 when missing', async () => {
    mockApi({ dashboard: DashboardResponse({ metrics: {} }) })

    await renderView(VIEWER_USER)

    expect(container.querySelectorAll('.metric-num')[0].textContent).toBe(
      Number(0).toLocaleString(),
    )
  })
})

describe('DashboardView edit metrics (admin only)', () => {
  it('shows the Edit Metrics card for isAdminLevel users', async () => {
    mockApi()

    await renderView(ADMIN_USER)

    expect(container.querySelector('.metric-edit-input')).not.toBeNull()
    expect(container.textContent).toContain('Edit Metrics')
  })

  it('hides the Edit Metrics card for non-admin users', async () => {
    mockApi()

    await renderView(VIEWER_USER)

    expect(container.querySelector('.metric-edit-input')).toBeNull()
    expect(container.textContent).not.toContain('Edit Metrics')
  })

  it('marks edited inputs with has-change vs baseline', async () => {
    mockApi()

    await renderView(ADMIN_USER)

    const input = container.querySelector('.metric-edit-input[data-key="enrollee"]')
    expect(input).not.toBeNull()
    expect(input.closest('.metric-edit-card').classList.contains('has-change')).toBe(false)

    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value',
      ).set
      setter.call(input, '1250')
      input.dispatchEvent(new window.Event('input', { bubbles: true }))
    })

    expect(input.closest('.metric-edit-card').classList.contains('has-change')).toBe(true)
  })

  it('Save POSTs save_dashboard_update with clamped metrics object and changes object keyed by metric', async () => {
    mockApi()

    await renderView(ADMIN_USER)

    const input = container.querySelector('.metric-edit-input[data-key="enrollee"]')
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value',
      ).set
      setter.call(input, '1250')
      input.dispatchEvent(new window.Event('input', { bubbles: true }))
    })

    const saveButton = container.querySelector('button.save-metrics-btn')
    expect(saveButton).not.toBeNull()
    await act(async () => {
      saveButton.click()
    })
    await act(async () => {})

    expect(apiPostMock).toHaveBeenNthCalledWith(3, {
      action: 'save_dashboard_update',
      token: undefined,
      metrics: { ...METRICS, enrollee: 1250 },
      changes: { enrollee: { from: 1200, to: 1250 } },
    })
  })
})

describe('DashboardView grade level summary', () => {
  it('renders deduped grade rows with merged advisers and max counts', async () => {
    mockApi()

    await renderView(ADMIN_USER)

    const rows = container.querySelectorAll('table.sections-table tbody tr')
    expect(rows).toHaveLength(2)
    const firstRowText = rows[0].textContent
    expect(firstRowText).toContain('Grade 10')
    expect(firstRowText).toContain('1')
    expect(firstRowText).toContain(Number(53).toLocaleString())
    expect(firstRowText).toContain(Number(30).toLocaleString())
    expect(firstRowText).toContain(Number(28).toLocaleString())
  })
})

describe('DashboardView recent updates', () => {
  it('renders the first 8 updates of the newest-first feed with label: from → to lines', async () => {
    // Backend getDashboardUpdates returns updates NEWEST-FIRST.
    const updates = []
    for (let i = 10; i >= 1; i--) {
      updates.push({
        updatedAt: `2026-01-0${(11 - i) < 10 ? 11 - i : 10}T10:00:00Z`,
        updatedBy: `Admin ${i}`,
        changes: { enrollee: { from: (i - 1) * 10, to: i * 10 } },
      })
    }
    mockApi({ dashboard: DashboardResponse({ updates }) })

    await renderView(ADMIN_USER)

    const items = container.querySelectorAll('.updates-list li')
    expect(items).toHaveLength(8)
    expect(items[0].textContent).toContain('Admin 10')
    expect(items[0].textContent).toContain('Enrollees: 90 → 100')
    expect(items[7].textContent).toContain('Admin 3')
  })

  it('shows an empty state when there are no updates', async () => {
    mockApi()

    await renderView(ADMIN_USER)

    expect(container.querySelector('.updates-list').textContent).toContain(
      'No metric updates recorded yet.',
    )
  })
})

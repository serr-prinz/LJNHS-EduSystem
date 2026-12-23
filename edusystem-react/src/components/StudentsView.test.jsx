// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'

const { StudentsView } = await import('./StudentsView.jsx')

const STUDENTS = [
  { name: 'Cruz, Ana', username: 'ana.cruz', sex: 'female', gradeLevel: '7', sectionName: 'Sampaguita', status: 'Enrolled' },
  { name: 'Dela Cruz, Ben', username: 'ben.dc', sex: 'male', gradeLevel: '7', sectionName: 'Sampaguita' },
  { name: 'Abad, Carlo', username: 'carlo.abad', sex: 'male', gradeLevel: '8', sectionName: 'Molave', status: 'Enrolled' },
  { name: 'Bautista, Dina', username: 'dina.b', sex: '', gradeLevel: '7', sectionName: '' },
]

let container
let root

async function renderView(props = {}) {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  await act(async () => {
    root.render(<StudentsView students={STUDENTS} {...props} />)
  })
}

function typeInto(input, text) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
  setter.call(input, text)
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

async function click(element) {
  await act(async () => {
    element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
  })
}

function rowNames() {
  return [...container.querySelectorAll('tbody tr')].map((tr) =>
    [...tr.querySelectorAll('td')].map((td) => td.textContent.trim()),
  )
}

afterEach(() => {
  if (root) act(() => root.unmount())
  if (container) container.remove()
  container = null
  root = null
})

describe('StudentsView', () => {
  it('groups students by grade then section with per-section accordion triggers', async () => {
    await renderView()
    const text = container.textContent
    expect(text).toContain('Grade 7')
    expect(text).toContain('Grade 8')
    expect(text).toContain('Sampaguita (2)')
    expect(text).toContain('Molave (1)')
    expect(text).toContain('Unassigned (1)')
  })

  it('sorts students within a section male first, then by name', async () => {
    await renderView()
    const trigger = [...container.querySelectorAll('button')].find((b) =>
      b.textContent.includes('Sampaguita (2)'),
    )
    await click(trigger)
    const rows = rowNames().filter((cells) => cells[0] === 'Dela Cruz, Ben' || cells[0] === 'Cruz, Ana')
    expect(rows.map((cells) => cells[0])).toEqual(['Dela Cruz, Ben', 'Cruz, Ana'])
  })

  it('narrows students by the grade filter and hides grade headings', async () => {
    await renderView()
    const select = container.querySelector('select')
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set
    await act(async () => {
      setter.call(select, '7')
      select.dispatchEvent(new Event('change', { bubbles: true }))
    })
    const triggers = [...container.querySelectorAll('button')]
      .map((b) => b.textContent.trim())
      .filter(Boolean)
    expect(triggers).toEqual(['Unassigned (1)', 'Sampaguita (2)'])
    const headings = [...container.querySelectorAll('h3')].map((h) => h.textContent.trim())
    expect(headings).not.toContain('Grade 7')
    expect(headings).not.toContain('Grade 8')
  })

  it('filters by name, username or section search', async () => {
    await renderView()
    for (const label of ['Sampaguita (2)', 'Molave (1)']) {
      const trigger = [...container.querySelectorAll('button')].find((b) =>
        b.textContent.includes(label),
      )
      await click(trigger)
    }
    const input = container.querySelector('input')
    typeInto(input, 'ana')
    await act(async () => {})
    let names = rowNames().map((cells) => cells[0])
    expect(names).toEqual(['Cruz, Ana'])

    typeInto(input, 'molave')
    await act(async () => {})
    const molaveTrigger = [...container.querySelectorAll('button')].find((b) =>
      b.textContent.includes('Molave (1)'),
    )
    await click(molaveTrigger)
    names = rowNames().map((cells) => cells[0])
    expect(names).toEqual(['Abad, Carlo'])
  })

  it('shows the empty state when nothing matches', async () => {
    await renderView()
    const input = container.querySelector('input')
    typeInto(input, 'zzz')
    await act(async () => {})
    expect(container.textContent).toContain('No students match your search.')
  })
})

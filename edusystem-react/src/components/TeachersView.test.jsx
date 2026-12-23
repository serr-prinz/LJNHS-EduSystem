// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'

const { TeachersView } = await import('./TeachersView.jsx')

const TEACHERS = [
  { name: 'Novero, Wel Cliff', username: 'wc.novero', subject: 'Mathematics', role: 'Main Admin', gradeLevel: '7', sectionName: 'Sampaguita' },
  { name: 'Reyes, Carla', username: 'carla.reyes', subject: 'Science', role: 'Teacher', gradeLevel: '8', sectionName: 'Molave' },
  { name: 'Adviser, Dana', username: 'dana.a', subject: '', role: 'Adviser', gradeLevel: '10', sectionName: 'Narra' },
  { name: 'Zulueta, Mark', username: 'mark.z', subject: 'English', role: 'Teacher' },
]

let container
let root

async function renderView(props = {}) {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  await act(async () => {
    root.render(<TeachersView teachers={TEACHERS} {...props} />)
  })
}

function typeInto(input, text) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
  setter.call(input, text)
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

function rowTexts() {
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

describe('TeachersView', () => {
  it('sorts teachers grade, adviser category first, then name, with columns and fallbacks', async () => {
    await renderView()
    const rows = rowTexts()
    expect(rows.map((cells) => cells[0])).toEqual([
      'Novero, Wel Cliff',
      'Reyes, Carla',
      'Adviser, Dana',
      'Zulueta, Mark',
    ])
    const adviser = rows.find((cells) => cells[0] === 'Adviser, Dana')
    expect(adviser[2]).toContain('Adviser')
    expect(adviser[5]).toBe('Grade 10')
    const noGrade = rows.find((cells) => cells[0] === 'Zulueta, Mark')
    expect(noGrade[5]).toBe('—')
    expect(noGrade[6]).toBe('—')
  })

  it('searches across name, username, subject, role and section', async () => {
    await renderView()
    const input = container.querySelector('input')

    typeInto(input, 'carla.reyes')
    await act(async () => {})
    expect(rowTexts().map((cells) => cells[0])).toEqual(['Reyes, Carla'])

    typeInto(input, 'mathematics')
    await act(async () => {})
    expect(rowTexts().map((cells) => cells[0])).toEqual(['Novero, Wel Cliff'])

    typeInto(input, 'sampaguita')
    await act(async () => {})
    expect(rowTexts().map((cells) => cells[0])).toEqual(['Novero, Wel Cliff'])

    typeInto(input, 'adviser')
    await act(async () => {})
    expect(rowTexts().map((cells) => cells[0])).toEqual(['Adviser, Dana'])
  })

  it('shows the empty state when nothing matches', async () => {
    await renderView()
    const input = container.querySelector('input')
    typeInto(input, 'zzz')
    await act(async () => {})
    expect(container.textContent).toContain('No teachers match your search.')
  })
})

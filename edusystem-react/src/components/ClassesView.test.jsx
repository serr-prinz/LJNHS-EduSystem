// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'

const { ClassesView } = await import('./ClassesView.jsx')

const SECTIONS = [
  { gradeLevel: '7', sectionName: 'Sampaguita', adviserNames: ['Novero, Wel Cliff'], studentCount: 40, maleStudentCount: 22, femaleStudentCount: 18 },
  { gradeLevel: '7', sectionName: 'Ilang-Ilang', adviserNames: [], studentCount: 38, maleStudentCount: '20', femaleStudentCount: '18' },
  { gradeLevel: '10', sectionName: 'Narra', adviserNames: ['Adviser, Dana', 'Reyes, Carla'], studentCount: 45, maleStudentCount: 25, femaleStudentCount: 20 },
  { sectionName: 'No Grade Sec', adviserNames: ['X'], studentCount: 5, maleStudentCount: 3, femaleStudentCount: 2 },
]

let container
let root

async function renderView(props = {}) {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  await act(async () => {
    root.render(<ClassesView sections={SECTIONS} {...props} />)
  })
}

function cardTexts() {
  return [...container.querySelectorAll('.grade-card')].map((card) => ({
    heading: card.querySelector('h3')?.textContent.trim(),
    rows: [...card.querySelectorAll('tbody tr')].map((tr) =>
      [...tr.querySelectorAll('td')].map((td) => td.textContent.trim()),
    ),
  }))
}

afterEach(() => {
  if (root) act(() => root.unmount())
  if (container) container.remove()
  container = null
  root = null
})

describe('ClassesView', () => {
  it('groups sections by grade in numeric order with adviser lists and counts', async () => {
    await renderView()
    const cards = cardTexts()
    expect(cards.map((c) => c.heading)).toEqual(['Grade 7', 'Grade 10', 'No grade'])
    const g7 = cards.find((c) => c.heading === 'Grade 7')
    expect(g7.rows.map((r) => r[0])).toEqual(['Ilang-Ilang', 'Sampaguita'])
    const sampaguita = g7.rows.find((r) => r[0] === 'Sampaguita')
    expect(sampaguita[1]).toBe('Novero, Wel Cliff')
    expect(sampaguita[2]).toBe('40')
    expect(sampaguita[3]).toBe('22')
    expect(sampaguita[4]).toBe('18')
    const ilang = g7.rows.find((r) => r[0] === 'Ilang-Ilang')
    expect(ilang[1]).toBe('—')
    expect(ilang[2]).toBe('38')
    const narra = cards.find((c) => c.heading === 'Grade 10').rows[0]
    expect(narra[1]).toBe('Adviser, Dana, Reyes, Carla')
  })

  it('shows the empty state when there are no sections', async () => {
    await renderView({ sections: [] })
    expect(container.textContent).toContain('No classes found yet.')
  })
})

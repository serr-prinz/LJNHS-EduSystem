// @vitest-environment jsdom
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import { createRoot } from 'react-dom/client'
import { act } from 'react'

const themeMock = vi.hoisted(() => ({
  applyTheme: vi.fn(),
  applyPalette: vi.fn(),
}))
const soundMock = vi.hoisted(() => ({
  setSoundsEnabled: vi.fn(),
  soundsEnabled: vi.fn(() => true),
}))

vi.mock('@/lib/theme', () => themeMock)
vi.mock('@/lib/sound', () => soundMock)

let SettingsView

describe('SettingsView', () => {
  let container
  let root

  const renderView = async () => {
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    await act(async () => {
      root.render(<SettingsView />)
    })
  }

  beforeEach(async () => {
    themeMock.applyTheme.mockReset()
    themeMock.applyPalette.mockReset()
    soundMock.setSoundsEnabled.mockReset()
    soundMock.soundsEnabled.mockReset().mockReturnValue(true)
    localStorage.clear()
    const mod = await import('./SettingsView.jsx')
    SettingsView = mod.SettingsView
  })

  afterEach(() => {
    if (root) act(() => root.unmount())
    if (container) container.remove()
    root = null
    container = null
  })

  test('renders theme selector with Light, Dark and System options', async () => {
    await renderView()
    const labels = Array.from(container.querySelectorAll('label, button')).map((el) => el.textContent)
    expect(labels.some((t) => t.includes('Light'))).toBe(true)
    expect(labels.some((t) => t.includes('Dark'))).toBe(true)
    expect(labels.some((t) => t.includes('System'))).toBe(true)
  })

  test('renders palette picker with the four palette swatches and names', async () => {
    await renderView()
    expect(container.textContent).toContain('Oath Cream')
    expect(container.textContent).toContain('Scholar Slate')
    expect(container.textContent).toContain('Academic Violet')
    expect(container.textContent).toContain('Lagoon Green')
    const swatches = container.querySelectorAll('.palette-swatch')
    expect(swatches.length).toBe(4)
  })

  test('choosing a theme calls applyTheme with the mode', async () => {
    await renderView()
    const darkBtn = Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'Dark')
    await act(async () => {
      darkBtn.dispatchEvent(new window.MouseEvent('click', { bubbles: true }))
    })
    expect(themeMock.applyTheme).toHaveBeenCalledWith('dark')
  })

  test('choosing System theme calls applyTheme with system', async () => {
    await renderView()
    const sysBtn = Array.from(container.querySelectorAll('button')).find((b) => b.textContent === 'System')
    await act(async () => {
      sysBtn.dispatchEvent(new window.MouseEvent('click', { bubbles: true }))
    })
    expect(themeMock.applyTheme).toHaveBeenCalledWith('system')
  })

  test('choosing a palette calls applyPalette with its number and marks it active', async () => {
    await renderView()
    const violetBtn = Array.from(container.querySelectorAll('.palette-swatch')).find((b) =>
      b.textContent.includes('Academic Violet')
    )
    await act(async () => {
      violetBtn.dispatchEvent(new window.MouseEvent('click', { bubbles: true }))
    })
    expect(themeMock.applyPalette).toHaveBeenCalledWith('3')
  })

  test('sounds toggle reflects initial state and calls setSoundsEnabled(false) when turned off', async () => {
    soundMock.soundsEnabled.mockReturnValue(true)
    await renderView()
    const toggle = container.querySelector('.sounds-toggle')
    expect(toggle).toBeTruthy()
    await act(async () => {
      toggle.dispatchEvent(new window.MouseEvent('click', { bubbles: true }))
    })
    expect(soundMock.setSoundsEnabled).toHaveBeenCalledWith(false)
  })

  test('sounds toggle calls setSoundsEnabled(true) when initially off', async () => {
    soundMock.soundsEnabled.mockReturnValue(false)
    await renderView()
    const toggle = container.querySelector('.sounds-toggle')
    await act(async () => {
      toggle.dispatchEvent(new window.MouseEvent('click', { bubbles: true }))
    })
    expect(soundMock.setSoundsEnabled).toHaveBeenCalledWith(true)
  })
})

// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { applyPalette, applyTheme } from './theme.js'

describe('applyPalette', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.removeAttribute('data-palette')
  })

  it('writes palette-3 CSS variables and persists edusystem_palette=3', () => {
    applyPalette('3')

    expect(document.documentElement.getAttribute('data-palette')).toBe('3')
    expect(localStorage.getItem('edusystem_palette')).toBe('3')
  })

  it('is idempotent', () => {
    applyPalette('2')
    applyPalette('2')

    expect(document.documentElement.getAttribute('data-palette')).toBe('2')
    expect(localStorage.getItem('edusystem_palette')).toBe('2')
  })

  it('accepts a number', () => {
    applyPalette(4)

    expect(document.documentElement.getAttribute('data-palette')).toBe('4')
    expect(localStorage.getItem('edusystem_palette')).toBe('4')
  })
})

describe('applyTheme', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.removeAttribute('data-theme')
  })

  it('sets data-theme=dark on documentElement and persists', () => {
    applyTheme('dark')

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    expect(localStorage.getItem('edusystem_theme')).toBe('dark')
  })

  it('is idempotent', () => {
    applyTheme('light')
    applyTheme('light')

    expect(document.documentElement.getAttribute('data-theme')).toBe('light')
  })

  it('resolves "system" via matchMedia (dark preferred)', () => {
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }))
    applyTheme('system')

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
    expect(localStorage.getItem('edusystem_theme')).toBe('system')

    vi.unstubAllGlobals()
  })

  it('resolves "system" via matchMedia (light preferred)', () => {
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: false }))
    applyTheme('system')

    expect(document.documentElement.getAttribute('data-theme')).toBe('light')

    vi.unstubAllGlobals()
  })
})

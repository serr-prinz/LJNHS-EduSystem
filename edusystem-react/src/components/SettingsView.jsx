import { useState } from 'react'
import { applyPalette, applyTheme } from '@/lib/theme'
import { setSoundsEnabled, soundsEnabled } from '@/lib/sound'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassCard } from '@/components/liquid-glass/glass-card'

const THEMES = [
  { mode: 'light', label: 'Light' },
  { mode: 'dark', label: 'Dark' },
  { mode: 'system', label: 'System' },
]

const PALETTES = [
  { n: '1', name: 'Oath Cream', color: '#c0502a' },
  { n: '2', name: 'Scholar Slate', color: '#465c59' },
  { n: '3', name: 'Academic Violet', color: '#9e58ff' },
  { n: '4', name: 'Lagoon Green', color: '#2b7a5b' },
]

export function SettingsView() {
  const [soundsOn, setSoundsOn] = useState(() => soundsEnabled())

  const handleTheme = (mode) => {
    applyTheme(mode)
  }

  const handlePalette = (n) => {
    applyPalette(n)
  }

  const handleSounds = () => {
    const next = !soundsOn
    setSoundsOn(next)
    setSoundsEnabled(next)
  }

  return (
    <section className="view settings-view flex flex-col gap-6">
      <h2>Settings</h2>

      <GlassCard className="p-6 flex flex-col gap-4">
        <h3>Theme</h3>
        <p className="muted">Choose how the app looks on this device.</p>
        <div className="toolbar theme-selector" role="group" aria-label="Theme">
          {THEMES.map((t) => (
            <GlassButton key={t.mode} onClick={() => handleTheme(t.mode)}>
              {t.label}
            </GlassButton>
          ))}
        </div>
      </GlassCard>

      <GlassCard className="p-6 flex flex-col gap-4">
        <h3>Palette</h3>
        <p className="muted">Pick an accent palette. It applies across the whole app.</p>
        <div className="palette-picker" role="group" aria-label="Palette">
          {PALETTES.map((p) => (
            <button
              key={p.n}
              type="button"
              className="palette-swatch"
              data-palette={p.n}
              onClick={() => handlePalette(p.n)}
              aria-label={`Palette ${p.n}: ${p.name}`}
            >
              <span className="swatch-dot" style={{ background: p.color }} aria-hidden="true" />
              <span className="swatch-name">{p.name}</span>
            </button>
          ))}
        </div>
      </GlassCard>

      <GlassCard className="p-6 flex flex-col gap-4">
        <h3>Sounds</h3>
        <p className="muted">Play a soft glass tap on interactions.</p>
        <div>
          <GlassButton className="sounds-toggle" onClick={handleSounds}>
            {soundsOn ? 'Sounds: On' : 'Sounds: Off'}
          </GlassButton>
        </div>
      </GlassCard>
    </section>
  )
}

export default SettingsView

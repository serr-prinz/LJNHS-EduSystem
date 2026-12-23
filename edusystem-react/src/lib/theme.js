const PALETTE_CSS = `
:root {
  --bg:#f3ece4; --surface:#faf6f1; --surface-2:#ece2d6; --rail:#2b211c; --rail-hover:#3d2e26;
  --rail-active:#54403a; --ink:#2b211c; --muted:#8a7466; --border:#e0d2c3; --primary:#c0502a;
  --primary-ink:#fff8f2; --accent:#a47864; --danger:#a83418; --glass:rgba(250,246,241,0.78);
  --shadow:0 8px 28px rgba(43,33,28,0.10); --focus-ring:rgba(192,80,42,0.22);
  --ok-tint:rgba(192,80,42,0.10); --warn-tint:rgba(164,120,100,0.14); --err-tint:rgba(168,52,24,0.10);
  --radius:14px; --font:"Segoe UI",system-ui,-apple-system,Roboto,sans-serif;
}
html[data-theme="dark"] {
  --bg:#221a16; --surface:#2c221d; --surface-2:#382b24; --rail:#171110; --rail-hover:#2c221d;
  --rail-active:#3d2e26; --ink:#f3ece4; --muted:#a47864; --border:#443329; --primary:#d96a40;
  --primary-ink:#2b211c; --accent:#c9957d; --danger:#e06a4a; --glass:rgba(44,34,29,0.78);
  --shadow:0 12px 32px rgba(0,0,0,0.45); --focus-ring:rgba(217,106,64,0.30);
  --ok-tint:rgba(217,106,64,0.14); --warn-tint:rgba(201,149,125,0.14); --err-tint:rgba(224,106,74,0.14);
}
/* Palette 1 (Main): Oath Cream #F3ECE4 · Espresso #2B211C · Terracota #C0502A · Mocha Mousse #A47864 */
html[data-palette="1"] {
  --bg:#f3ece4; --surface:#faf6f1; --surface-2:#ece2d6; --rail:#2b211c; --rail-hover:#3d2e26;
  --rail-active:#54403a; --ink:#2b211c; --muted:#8a7466; --border:#e0d2c3; --primary:#c0502a;
  --primary-ink:#fff8f2; --accent:#a47864; --danger:#a83418; --glass:rgba(250,246,241,0.78);
  --shadow:0 8px 28px rgba(43,33,28,0.10); --focus-ring:rgba(192,80,42,0.22);
  --ok-tint:rgba(192,80,42,0.10); --warn-tint:rgba(164,120,100,0.14); --err-tint:rgba(168,52,24,0.10);
  --rail-ink:#f3ece4; --rail-soft:#a47864; --scrim:rgba(43,33,28,0.45); --glass-tint:var(--glass);
}
html[data-palette="1"][data-theme="dark"] {
  --bg:#221a16; --surface:#2c221d; --surface-2:#382b24; --rail:#171110; --rail-hover:#2c221d;
  --rail-active:#3d2e26; --ink:#f3ece4; --muted:#a47864; --border:#443329; --primary:#d96a40;
  --primary-ink:#2b211c; --accent:#c9957d; --danger:#e06a4a; --glass:rgba(44,34,29,0.78);
  --shadow:0 12px 32px rgba(0,0,0,0.45); --focus-ring:rgba(217,106,64,0.30);
  --ok-tint:rgba(217,106,64,0.14); --warn-tint:rgba(201,149,125,0.14); --err-tint:rgba(224,106,74,0.14);
  --rail-ink:#f3ece4; --rail-soft:#c9957d; --scrim:rgba(0,0,0,0.55); --glass-tint:var(--glass);
}
/* Palette 2: Scholar Slate — #FDFCFA · #E2EDED · #BED0CE · #465C59 · #CFA12C */
html[data-palette="2"] {
  --bg:#fdfcfa; --surface:#ffffff; --surface-2:#e2eded; --rail:#2f423f; --rail-hover:#3c524e;
  --rail-active:#465c59; --ink:#24312e; --muted:#6b7d79; --border:#d4e0dd; --primary:#465c59;
  --primary-ink:#fdfcfa; --accent:#cfa12c; --danger:#a83418; --glass:rgba(255,255,255,0.78);
  --shadow:0 8px 28px rgba(70,92,89,0.10); --focus-ring:rgba(70,92,89,0.24);
  --ok-tint:rgba(70,92,89,0.10); --warn-tint:rgba(207,161,44,0.14); --err-tint:rgba(168,52,24,0.10);
  --rail-ink:#fdfcfa; --rail-soft:#bed0ce; --scrim:rgba(36,49,46,0.45); --glass-tint:var(--glass);
}
html[data-palette="2"][data-theme="dark"] {
  --bg:#171c1b; --surface:#1f2625; --surface-2:#283130; --rail:#101514; --rail-hover:#1f2625;
  --rail-active:#2a3433; --ink:#e2eded; --muted:#bed0ce; --border:#33403e; --primary:#bed0ce;
  --primary-ink:#1c2423; --accent:#dfb954; --danger:#e06a4a; --glass:rgba(31,38,37,0.78);
  --shadow:0 12px 32px rgba(0,0,0,0.45); --focus-ring:rgba(190,208,206,0.30);
  --ok-tint:rgba(190,208,206,0.12); --warn-tint:rgba(223,185,84,0.14); --err-tint:rgba(224,106,74,0.14);
  --rail-ink:#e2eded; --rail-soft:#bed0ce; --scrim:rgba(0,0,0,0.55); --glass-tint:var(--glass);
}
/* Palette 3: Academic Violet #A05AFF · Teal #1BCFB4 · Sky #4BCBEB · Coral #FE9496 · Purple #9E58FF */
html[data-palette="3"] {
  --bg:#f6f0ff; --surface:#ffffff; --surface-2:#ece3fb; --rail:#31184f; --rail-hover:#45216e;
  --rail-active:#5c2b93; --ink:#2a1a45; --muted:#7a6a99; --border:#e2d6f7; --primary:#9e58ff;
  --primary-ink:#ffffff; --accent:#4bcbeb; --danger:#fe9496; --glass:rgba(255,255,255,0.78);
  --shadow:0 8px 28px rgba(94,47,160,0.12); --focus-ring:rgba(158,88,255,0.22);
  --ok-tint:rgba(27,207,180,0.12); --warn-tint:rgba(75,203,235,0.14); --err-tint:rgba(254,148,150,0.18);
  --rail-ink:#f6f0ff; --rail-soft:#b9a6e6; --scrim:rgba(42,26,69,0.45); --glass-tint:var(--glass);
}
html[data-palette="3"][data-theme="dark"] {
  --bg:#171126; --surface:#201836; --surface-2:#2a1f47; --rail:#0e0a19; --rail-hover:#201836;
  --rail-active:#2e2150; --ink:#efe8ff; --muted:#b9a6e6; --border:#37295c; --primary:#a05aff;
  --primary-ink:#ffffff; --accent:#1bcfb4; --danger:#fe9496; --glass:rgba(32,24,54,0.78);
  --shadow:0 12px 32px rgba(0,0,0,0.45); --focus-ring:rgba(160,90,255,0.32);
  --ok-tint:rgba(27,207,180,0.14); --warn-tint:rgba(75,203,235,0.14); --err-tint:rgba(254,148,150,0.16);
  --rail-ink:#efe8ff; --rail-soft:#b9a6e6; --scrim:rgba(0,0,0,0.55); --glass-tint:var(--glass);
}
/* Palette 4: Lagoon Green #2B7A5B · Mint #CFECE3 · Light #F5F6F5 · White · Sage #87BFA9 · Gray #6B7280 */
html[data-palette="4"] {
  --bg:#f5f6f5; --surface:#ffffff; --surface-2:#e2e6e4; --rail:#1e5540; --rail-hover:#26684d;
  --rail-active:#2b7a5b; --ink:#1f2a25; --muted:#6b7280; --border:#e2e6e4; --primary:#2b7a5b;
  --primary-ink:#ffffff; --accent:#eab308; --danger:#8b2d7b; --info:#6e78b8; --glass:rgba(255,255,255,0.78);
  --shadow:0 8px 28px rgba(43,122,91,0.10); --focus-ring:rgba(43,122,91,0.22);
  --ok-tint:rgba(135,191,169,0.18); --warn-tint:rgba(234,179,8,0.14); --err-tint:rgba(139,45,123,0.10);
  --rail-ink:#f5f6f5; --rail-soft:#cfece3; --scrim:rgba(31,42,37,0.45); --glass-tint:var(--glass);
}
html[data-palette="4"][data-theme="dark"] {
  --bg:#131714; --surface:#1a201c; --surface-2:#232b26; --rail:#0d120f; --rail-hover:#1a201c;
  --rail-active:#24332b; --ink:#e7ebe9; --muted:#9fb2a8; --border:#2c3831; --primary:#87bfa9;
  --primary-ink:#12281f; --accent:#eab308; --danger:#c45fb1; --info:#6e78b8; --glass:rgba(26,32,28,0.78);
  --shadow:0 12px 32px rgba(0,0,0,0.45); --focus-ring:rgba(135,191,169,0.30);
  --ok-tint:rgba(135,191,169,0.14); --warn-tint:rgba(234,179,8,0.14); --err-tint:rgba(196,95,177,0.16);
  --rail-ink:#e7ebe9; --rail-soft:#cfece3; --scrim:rgba(0,0,0,0.55); --glass-tint:var(--glass);
}
`

let styleInjected = false

function ensurePaletteStyles() {
  if (styleInjected || typeof document === 'undefined') return
  const style = document.createElement('style')
  style.id = 'edusystem-palette-css'
  style.textContent = PALETTE_CSS
  document.head.appendChild(style)
  styleInjected = true
}

export function applyPalette(n) {
  const palette = String(n)
  ensurePaletteStyles()
  document.documentElement.setAttribute('data-palette', palette)
  localStorage.setItem('edusystem_palette', palette)
}

export function applyTheme(mode) {
  ensurePaletteStyles()
  const resolved =
    mode === 'system'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : mode
  document.documentElement.setAttribute('data-theme', resolved)
  localStorage.setItem('edusystem_theme', mode)
}

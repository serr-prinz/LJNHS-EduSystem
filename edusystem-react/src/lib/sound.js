let ctx = null;
let enabled = null;

if (typeof localStorage !== 'undefined' && localStorage.getItem('edusystem_sounds') === null) {
  localStorage.setItem('edusystem_sounds', 'on');
}

function ensureEnabled() {
  if (enabled === null) {
    enabled = localStorage.getItem('edusystem_sounds') !== 'off';
  }
  return enabled;
}

function getCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
}

export function playGlassTap() {
  if (!ensureEnabled()) return;
  const audio = getCtx();
  if (!audio) return;
  if (audio.state === 'suspended') audio.resume();
  const t0 = audio.currentTime;
  const dur = 0.09;
  for (const [freq, gainPeak] of [
    [1760, 0.06],
    [2648, 0.03],
  ]) {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(gainPeak, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(t0);
    osc.stop(t0 + dur);
  }
}

export function soundsEnabled() {
  return ensureEnabled();
}

export function setSoundsEnabled(on) {
  enabled = Boolean(on);
  localStorage.setItem('edusystem_sounds', enabled ? 'on' : 'off');
}

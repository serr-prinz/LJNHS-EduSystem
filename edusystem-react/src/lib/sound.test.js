// @vitest-environment jsdom
import { describe, test, expect, beforeEach, vi } from 'vitest';

function makeFakeContext() {
  const ctx = {
    currentTime: 0,
    destination: {},
    createOscillator: vi.fn(() => {
      const osc = {
        type: '',
        frequency: { value: 0, setValueAtTime: vi.fn() },
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      };
      return osc;
    }),
    createGain: vi.fn(() => ({
      gain: {
        value: 0,
        setValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
      connect: vi.fn(),
    })),
  };
  return ctx;
}

let contexts;

beforeEach(async () => {
  vi.resetModules();
  localStorage.clear();
  contexts = [];
  const factory = class FakeAudioContext {
    constructor() {
      const ctx = makeFakeContext();
      contexts.push(ctx);
      return ctx;
    }
  };
  vi.stubGlobal('AudioContext', factory);
  vi.stubGlobal('webkitAudioContext', factory);
});

describe('sound', () => {
  test('module load creates no AudioContext', async () => {
    await import('./sound.js');
    expect(contexts).toHaveLength(0);
  });

  test('edusystem_sounds defaults to "on"', async () => {
    await import('./sound.js');
    expect(localStorage.getItem('edusystem_sounds')).toBe('on');
  });

  test('playGlassTap lazily creates a context and starts oscillators', async () => {
    const { playGlassTap } = await import('./sound.js');
    playGlassTap();
    expect(contexts).toHaveLength(1);
    const ctx = contexts[0];
    expect(ctx.createOscillator).toHaveBeenCalled();
    const started = ctx.createOscillator.mock.results.map((r) => r.value.start);
    for (const start of started) expect(start).toHaveBeenCalled();
  });

  test('repeat taps reuse the same context', async () => {
    const { playGlassTap } = await import('./sound.js');
    playGlassTap();
    playGlassTap();
    playGlassTap();
    expect(contexts).toHaveLength(1);
  });

  test('tap is short: oscillators stop within 150ms', async () => {
    const { playGlassTap } = await import('./sound.js');
    playGlassTap();
    const ctx = contexts[0];
    const stops = ctx.createOscillator.mock.results
      .map((r) => r.value.stop)
      .filter((s) => s.mock.calls.length > 0)
      .map((s) => s.mock.calls[0][0]);
    expect(stops.length).toBeGreaterThan(0);
    for (const stopAt of stops) {
      expect(stopAt - ctx.currentTime).toBeLessThan(0.15);
    }
  });

  test('setSoundsEnabled(false) persists "off" and mutes taps', async () => {
    const { playGlassTap, setSoundsEnabled } = await import('./sound.js');
    setSoundsEnabled(false);
    expect(localStorage.getItem('edusystem_sounds')).toBe('off');
    playGlassTap();
    expect(contexts).toHaveLength(0);
  });

  test('setSoundsEnabled(true) restores sound', async () => {
    const { playGlassTap, setSoundsEnabled } = await import('./sound.js');
    setSoundsEnabled(false);
    setSoundsEnabled(true);
    expect(localStorage.getItem('edusystem_sounds')).toBe('on');
    playGlassTap();
    expect(contexts).toHaveLength(1);
  });

  test('soundsEnabled() reflects current state', async () => {
    const { soundsEnabled, setSoundsEnabled } = await import('./sound.js');
    expect(soundsEnabled()).toBe(true);
    setSoundsEnabled(false);
    expect(soundsEnabled()).toBe(false);
  });
});

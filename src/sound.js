// DEV 2 — sounds synthesised with the Web Audio API (0 KB of audio assets).
let audioCtx = null;

function getAudioContext() {
  if (audioCtx) return audioCtx;
  const AudioContextCtor = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AudioContextCtor) return null;
  try {
    audioCtx = new AudioContextCtor();
    return audioCtx;
  } catch {
    return null;
  }
}

function clampVolume(value, fallback) {
  if (typeof value !== 'number' || Number.isNaN(value)) return fallback;
  return Math.min(1, Math.max(0, value));
}

function normalize(options) {
  return typeof options === 'number' ? { volume: options } : (options || {});
}

function scheduleTone(ctx, destination, frequency, startTime, duration) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(frequency, startTime);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(1, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  osc.connect(gain);
  gain.connect(destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.05);
}

/**
 * "Ding!" when the coffee is ready.
 * @param {{ volume?: number, when?: number } | number} [options]
 */
export function playDing(options = {}) {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});

  const { volume: rawVolume, when } = normalize(options);
  const volume = clampVolume(rawVolume, 0.25);
  if (volume === 0) return;
  const startAt = typeof when === 'number' ? when : ctx.currentTime;

  try {
    const master = ctx.createGain();
    master.gain.setValueAtTime(volume, startAt);
    master.connect(ctx.destination);
    scheduleTone(ctx, master, 880, startAt, 0.85);
    scheduleTone(ctx, master, 1318.5, startAt + 0.12, 0.65);
    scheduleTone(ctx, master, 1760, startAt + 0.05, 0.22);
  } catch {
    // sound is optional: fail silently
  }
}

/** Contract name used by litha-loader.js. */
export function playReadyDing(options) {
  playDing(options);
}

/**
 * Very discreet optional "pouring" pulse.
 * @param {{ volume?: number, when?: number } | number} [options]
 */
export function playPouringPulse(options = {}) {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});

  const { volume: rawVolume, when } = normalize(options);
  const volume = clampVolume(rawVolume, 0.06);
  if (volume === 0) return;
  const startAt = typeof when === 'number' ? when : ctx.currentTime;

  try {
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, startAt);
    osc.frequency.exponentialRampToValueAtTime(92, startAt + 0.35);
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(8, startAt);
    lfoGain.gain.setValueAtTime(25, startAt);
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.38);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startAt);
    lfo.start(startAt);
    osc.stop(startAt + 0.42);
    lfo.stop(startAt + 0.42);
  } catch {
    // fail silently
  }
}

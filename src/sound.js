// DEV 2 — espresso machine sounds, synthesised with the Web Audio API (0 KB of audio files).
//   startBrewSound(volume) : pump hum + pouring hiss + random coffee bubbles, looped while
//                            the cup fills; returns a stop() function (soft fade out).
//   playReadyDing(volume)  : two-note bell chime when the coffee is ready.
// Everything fails silently: sound is optional and off by default.

let ctx = null;
let noiseBuffer = null;

function audio() {
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) return null;
  try {
    ctx = ctx || new AC();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  } catch {
    return null;
  }
}

const vol = (v, d = 0.5) => (typeof v === 'number' && v >= 0 ? Math.min(1, v) : d);

function noise(c) {
  if (!noiseBuffer) {
    noiseBuffer = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const src = c.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;
  return src;
}

/** Looping "machine at work" ambience. Returns stop(). */
export function startBrewSound(volume) {
  const c = audio();
  const v = vol(volume);
  if (!c || !v) return () => {};
  try {
    const t = c.currentTime;
    const master = c.createGain();
    master.gain.setValueAtTime(0.0001, t);
    master.gain.exponentialRampToValueAtTime(v * 0.5, t + 0.4); // fade in
    master.connect(c.destination);

    // 1. pump: low sawtooth, low-passed, with a 6 Hz vibration
    const pump = c.createOscillator();
    pump.type = 'sawtooth';
    pump.frequency.value = 52;
    const pumpLp = c.createBiquadFilter();
    pumpLp.type = 'lowpass';
    pumpLp.frequency.value = 160;
    const pumpGain = c.createGain();
    pumpGain.gain.value = 0.22;
    const wobble = c.createOscillator();
    wobble.frequency.value = 6;
    const wobbleDepth = c.createGain();
    wobbleDepth.gain.value = 0.06;
    wobble.connect(wobbleDepth).connect(pumpGain.gain);
    pump.connect(pumpLp).connect(pumpGain).connect(master);

    // 2. pouring: band-passed noise whose level breathes slowly
    const hiss = noise(c);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1100;
    bp.Q.value = 0.9;
    const hissGain = c.createGain();
    hissGain.gain.value = 0.12;
    const breathe = c.createOscillator();
    breathe.frequency.value = 0.7;
    const breatheDepth = c.createGain();
    breatheDepth.gain.value = 0.05;
    breathe.connect(breatheDepth).connect(hissGain.gain);
    hiss.connect(bp).connect(hissGain).connect(master);

    const sources = [pump, wobble, hiss, breathe];
    sources.forEach((s) => s.start(t));

    // 3. bubbles: short rising blips at random intervals
    let timer = null;
    const bubble = () => {
      const now = c.currentTime;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'sine';
      const f = 350 + Math.random() * 450;
      o.frequency.setValueAtTime(f, now);
      o.frequency.exponentialRampToValueAtTime(f * 2.2, now + 0.07);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.18, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      o.connect(g).connect(master);
      o.start(now);
      o.stop(now + 0.1);
      timer = setTimeout(bubble, 180 + Math.random() * 520);
    };
    timer = setTimeout(bubble, 300);

    let stopped = false;
    return function stop() {
      if (stopped) return;
      stopped = true;
      clearTimeout(timer);
      try {
        const now = c.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 0.25); // fade out
        sources.forEach((s) => s.stop(now + 0.3));
      } catch {
        /* ignore */
      }
    };
  } catch {
    return () => {};
  }
}

/** Bell-like "ding-ding": each note = fundamental + inharmonic partials, fast attack, long decay. */
export function playReadyDing(volume) {
  const c = audio();
  const v = vol(volume);
  if (!c || !v) return;
  try {
    const master = c.createGain();
    master.gain.value = v * 0.45;
    master.connect(c.destination);
    const bell = (freq, at) => {
      [[1, 0.6, 1.4], [2.76, 0.22, 0.7], [5.4, 0.1, 0.35]].forEach(([ratio, level, decay]) => {
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = 'sine';
        o.frequency.value = freq * ratio;
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(level, at + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, at + decay);
        o.connect(g).connect(master);
        o.start(at);
        o.stop(at + decay + 0.05);
      });
    };
    const t = c.currentTime + 0.02;
    bell(1046.5, t); // C6
    bell(1318.5, t + 0.16); // E6
  } catch {
    /* ignore */
  }
}

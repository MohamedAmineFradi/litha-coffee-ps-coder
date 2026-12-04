// DEV 2 — espresso machine sounds, synthesised with the Web Audio API (0 KB of audio files).
//   startBrewSound(volume) : pump hum + pouring hiss + random coffee bubbles, looped while
//                            the cup fills; returns a stop() function (soft fade out).
//   playReadyDing(volume)  : two-note bell chime when the coffee is ready.
// Everything fails silently: sound is optional and off by default.

let ctx = null;
let noiseBuf = null;

function getCtx() {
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

const normVol = (v, d = 0.5) => (typeof v === 'number' && v >= 0 ? Math.min(1, v) : d);

function getNoise(c) {
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const ch = noiseBuf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  }
  const s = c.createBufferSource();
  s.buffer = noiseBuf;
  s.loop = true;
  return s;
}

export function startBrewSound(volume) {
  const c = getCtx();
  const v = normVol(volume);
  if (!c || !v) return () => {};

  try {
    const t = c.currentTime;
    const master = c.createGain();
    master.gain.setValueAtTime(0.0001, t);
    master.gain.exponentialRampToValueAtTime(v * 0.45, t + 0.35);
    master.connect(c.destination);

    const pump = c.createOscillator();
    pump.type = 'sawtooth';
    pump.frequency.value = 54;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 165;
    const pGain = c.createGain();
    pGain.gain.value = 0.2;
    pump.connect(lp).connect(pGain).connect(master);

    const hiss = getNoise(c);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1150;
    bp.Q.value = 0.9;
    const hGain = c.createGain();
    hGain.gain.value = 0.1;
    hiss.connect(bp).connect(hGain).connect(master);

    pump.start(t);
    hiss.start(t);

    let timer = null;
    const blip = () => {
      const now = c.currentTime;
      const o = c.createOscillator();
      const g = c.createGain();
      const f = 360 + Math.random() * 420;
      o.frequency.setValueAtTime(f, now);
      o.frequency.exponentialRampToValueAtTime(f * 2, now + 0.07);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.14, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      o.connect(g).connect(master);
      o.start(now);
      o.stop(now + 0.1);
      timer = setTimeout(blip, 220 + Math.random() * 480);
    };
    timer = setTimeout(blip, 250);

    let stopped = false;
    return () => {
      if (stopped) return;
      stopped = true;
      clearTimeout(timer);
      try {
        const now = c.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
        pump.stop(now + 0.25);
        hiss.stop(now + 0.25);
      } catch {}
    };
  } catch {
    return () => {};
  }
}

export function playReadyDing(volume) {
  const c = getCtx();
  const v = normVol(volume);
  if (!c || !v) return;

  try {
    const master = c.createGain();
    master.gain.value = v * 0.4;
    master.connect(c.destination);

    const chime = (freq, at) => {
      [[1, 0.55, 1.1], [2.76, 0.18, 0.55]].forEach(([r, lvl, dec]) => {
        const o = c.createOscillator();
        const g = c.createGain();
        o.frequency.value = freq * r;
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(lvl, at + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, at + dec);
        o.connect(g).connect(master);
        o.start(at);
        o.stop(at + dec + 0.04);
      });
    };

    const t = c.currentTime + 0.02;
    chime(1046.5, t);
    chime(1318.5, t + 0.16);
  } catch {}
}
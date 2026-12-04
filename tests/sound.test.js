import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const brewStop = vi.fn();
vi.mock('../src/sound.js', () => ({
  startBrewSound: vi.fn(() => brewStop),
  playReadyDing: vi.fn(),
}));

const sound = await import('../src/sound.js');
const { LithaLoader } = await import('../src/index.js');

beforeEach(() => {
  vi.clearAllMocks();
  document.body.innerHTML = '';
});
afterEach(() => vi.useRealTimers());

describe('sound integration', () => {
  it('plays by default', async () => {
    vi.useFakeTimers();
    const loader = new LithaLoader().start();
    expect(sound.startBrewSound).toHaveBeenCalledWith(0.5);

    const done = loader.stop();
    expect(sound.playReadyDing).toHaveBeenCalledWith(0.5);
    await vi.advanceTimersByTimeAsync(800);
    await done;
    loader.destroy();
  });

  it('brews while open, then stops the brew and chimes when ready', async () => {
    vi.useFakeTimers();
    const loader = new LithaLoader({ sound: true, volume: 0.3 }).start();
    expect(sound.startBrewSound).toHaveBeenCalledWith(0.3);
    expect(brewStop).not.toHaveBeenCalled();

    const done = loader.stop();
    expect(brewStop).toHaveBeenCalledTimes(1);
    expect(sound.playReadyDing).toHaveBeenCalledWith(0.3);
    await vi.advanceTimersByTimeAsync(800);
    await done;
    expect(brewStop).toHaveBeenCalledTimes(1);
    loader.destroy();
  });

  it('no chime on an immediate close (e.g. after an error)', async () => {
    const loader = new LithaLoader({ sound: true }).start();
    await loader.stop(true);
    expect(brewStop).toHaveBeenCalled();
    expect(sound.playReadyDing).not.toHaveBeenCalled();
    loader.destroy();
  });

  it('removing the loader mid-brew stops the sound', () => {
    const loader = new LithaLoader({ sound: true }).start();
    loader.destroy();
    expect(brewStop).toHaveBeenCalled();
  });

  it('wrap() on a rejected promise stops the brew without chiming', async () => {
    await expect(LithaLoader.wrap(Promise.reject(new Error('x')), { sound: true })).rejects.toThrow('x');
    expect(brewStop).toHaveBeenCalled();
    expect(sound.playReadyDing).not.toHaveBeenCalled();
  });

  it('volume is clamped to 0..1', () => {
    const loader = new LithaLoader({ sound: true, volume: 7 }).start();
    expect(sound.startBrewSound).toHaveBeenCalledWith(1);
    loader.destroy();
  });
});

describe('sound module without Web Audio', () => {
  it('does not throw when AudioContext is missing', async () => {
    const real = await vi.importActual('../src/sound.js');
    const stop = real.startBrewSound(0.5);
    expect(typeof stop).toBe('function');
    expect(() => stop()).not.toThrow();
    expect(() => real.playReadyDing(0.5)).not.toThrow();
  });
});

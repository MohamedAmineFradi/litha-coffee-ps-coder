import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { LithaLoader, registerLithaLoader, clampProgress } from '../src/index.js';

const shadow = (el) => el.shadowRoot;
const part = (el, name) => shadow(el).querySelector(`[data-el="${name}"]`);

function streamedResponse(text, { withLength = true, status = 200 } = {}) {
  const bytes = new TextEncoder().encode(text);
  const half = Math.ceil(bytes.length / 2);
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(bytes.slice(0, half));
      controller.enqueue(bytes.slice(half));
      controller.close();
    },
  });
  const headers = { 'content-type': 'application/json' };
  if (withLength) headers['content-length'] = String(bytes.length);
  return new Response(stream, { status, headers });
}

beforeEach(() => {
  registerLithaLoader();
  document.body.innerHTML = '';
});

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('start()', () => {
  it('opens the modal with correct ARIA and moves focus inside', () => {
    const trigger = document.createElement('button');
    document.body.appendChild(trigger);
    trigger.focus();

    const loader = new LithaLoader().start();
    const el = loader.el;

    expect(loader.isOpen).toBe(true);
    expect(el.hasAttribute('open')).toBe(true);
    expect(part(el, 'overlay').hidden).toBe(false);
    expect(part(el, 'overlay').classList.contains('open')).toBe(true);

    const modal = part(el, 'modal');
    expect(modal.getAttribute('role')).toBe('dialog');
    expect(modal.getAttribute('aria-modal')).toBe('true');
    expect(modal.getAttribute('aria-labelledby')).toBe('litha-title');
    expect(shadow(el).getElementById('litha-title')).not.toBeNull();

    const bar = part(el, 'progressbar');
    expect(bar.getAttribute('role')).toBe('progressbar');
    expect(bar.getAttribute('aria-valuemin')).toBe('0');
    expect(bar.getAttribute('aria-valuemax')).toBe('100');
    expect(bar.hasAttribute('aria-valuenow')).toBe(false); // indeterminate
    expect(part(el, 'message').getAttribute('aria-live')).toBe('polite');

    expect(part(el, 'stage').dataset.mode).toBe('indeterminate');
    expect(part(el, 'stage').classList.contains('is-pouring')).toBe(true);
    expect(shadow(el).activeElement).toBe(modal);
    loader.destroy();
  });

  it('is chainable and idempotent', () => {
    const loader = new LithaLoader();
    expect(loader.start()).toBe(loader);
    expect(loader.start()).toBe(loader);
    expect(document.querySelectorAll('litha-loader')).toHaveLength(1);
    loader.destroy();
  });

  it('traps Tab inside the modal', () => {
    const loader = new LithaLoader().start();
    const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    document.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(shadow(loader.el).activeElement).toBe(part(loader.el, 'modal'));
    loader.destroy();
  });
});

describe('setProgress()', () => {
  it.each([
    [42, 42],
    [-15, 0],
    [180, 100],
    [NaN, 0],
    ['abc', 0],
    ['55', 55],
  ])('setProgress(%s) -> %s', (input, expected) => {
    const loader = new LithaLoader().start();
    expect(loader.setProgress(input)).toBe(loader);
    const el = loader.el;
    expect(el.progress).toBe(expected);
    expect(part(el, 'progressbar').getAttribute('aria-valuenow')).toBe(String(expected));
    expect(el.style.getPropertyValue('--progress')).toBe(String(expected / 100));
    expect(part(el, 'stage').dataset.mode).toBe('determinate');
    loader.destroy();
  });

  it('clampProgress helper', () => {
    expect(clampProgress(undefined)).toBe(0);
    expect(clampProgress(100.5)).toBe(100);
    expect(clampProgress(12.3)).toBe(12.3);
  });
});

describe('stop()', () => {
  it('shows ready state, closes, clears timers and restores focus', async () => {
    vi.useFakeTimers();
    const trigger = document.createElement('button');
    document.body.appendChild(trigger);
    trigger.focus();

    const loader = new LithaLoader({ readyMessage: 'Prêt !' }).start();
    const el = loader.el;
    const events = [];
    el.addEventListener('litha-ready', () => events.push('ready'));
    el.addEventListener('litha-close', () => events.push('close'));

    const done = loader.stop();
    expect(part(el, 'stage').classList.contains('is-ready')).toBe(true);
    expect(part(el, 'stage').classList.contains('is-pouring')).toBe(false);
    expect(part(el, 'message').textContent).toBe('Prêt !');
    expect(part(el, 'progressbar').getAttribute('aria-valuenow')).toBe('100');
    expect(loader.isOpen).toBe(true); // still showing the ready cup

    await vi.advanceTimersByTimeAsync(800);
    await done;

    expect(loader.isOpen).toBe(false);
    expect(el.hasAttribute('open')).toBe(false);
    expect(part(el, 'overlay').hidden).toBe(true);
    expect(events).toEqual(['ready', 'close']);
    expect(document.activeElement).toBe(trigger);
    expect(vi.getTimerCount()).toBe(0);
    loader.destroy();
  });

  it('stop(true) closes immediately', async () => {
    const loader = new LithaLoader().start();
    await loader.stop(true);
    expect(loader.isOpen).toBe(false);
    loader.destroy();
  });

  it('stop() when not started is a no-op', async () => {
    const loader = new LithaLoader();
    await expect(loader.stop()).resolves.toBeUndefined();
  });

  it('removing the element mid-stop does not hang', async () => {
    vi.useFakeTimers();
    const loader = new LithaLoader().start();
    const done = loader.stop();
    loader.destroy();
    await expect(done).resolves.toBeUndefined();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('delay option', () => {
  it('never shows the loader when stop() arrives before the delay', async () => {
    vi.useFakeTimers();
    const loader = new LithaLoader({ delay: 300 }).start();
    const el = loader.el;
    expect(el.isPending).toBe(true);
    expect(part(el, 'overlay').hidden).toBe(true);

    await vi.advanceTimersByTimeAsync(100);
    await loader.stop();
    expect(el.isPending).toBe(false);

    await vi.advanceTimersByTimeAsync(1000);
    expect(loader.isOpen).toBe(false);
    expect(part(el, 'overlay').hidden).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
    loader.destroy();
  });

  it('shows the loader once the delay has elapsed', async () => {
    vi.useFakeTimers();
    const loader = new LithaLoader({ delay: 300 }).start();
    await vi.advanceTimersByTimeAsync(300);
    expect(loader.isOpen).toBe(true);
    loader.destroy();
  });
});

describe('LithaLoader.wrap()', () => {
  it('plain promise: resolves with the value and cleans up', async () => {
    const value = await LithaLoader.wrap(Promise.resolve(42));
    expect(value).toBe(42);
    expect(document.querySelector('litha-loader')).toBeNull();
  });

  it('accepts a function returning a promise', async () => {
    await expect(LithaLoader.wrap(() => Promise.resolve('ok'))).resolves.toBe('ok');
  });

  it('streamed Response with Content-Length: tracks progress and keeps the body intact', async () => {
    const payload = { drink: 'espresso', cups: 3, note: 'x'.repeat(500) };
    const seen = [];
    const original = LithaLoader.prototype.setProgress;
    LithaLoader.prototype.setProgress = function (v) { seen.push(v); return original.call(this, v); };
    try {
      const res = await LithaLoader.wrap(Promise.resolve(streamedResponse(JSON.stringify(payload))));
      expect(res.status).toBe(200);
      expect(res.headers.get('content-type')).toBe('application/json');
      expect(await res.json()).toEqual(payload);
    } finally {
      LithaLoader.prototype.setProgress = original;
    }
    expect(seen[0]).toBe(0);
    expect(seen.length).toBeGreaterThanOrEqual(3);
    expect(seen[seen.length - 1]).toBe(100);
    expect(document.querySelector('litha-loader')).toBeNull();
  });

  it('Response without Content-Length: falls back without crashing', async () => {
    const res = await LithaLoader.wrap(Promise.resolve(streamedResponse('{"a":1}', { withLength: false })));
    expect(await res.json()).toEqual({ a: 1 });
  });

  it('204 Response is returned as-is', async () => {
    const res = await LithaLoader.wrap(Promise.resolve(new Response(null, { status: 204 })));
    expect(res.status).toBe(204);
  });

  it('rejected promise: closes immediately, cleans up and re-throws', async () => {
    const boom = new Error('machine en panne');
    await expect(LithaLoader.wrap(Promise.reject(boom))).rejects.toBe(boom);
    expect(document.querySelector('litha-loader')).toBeNull();
  });
});

describe('progress persistence', () => {
  it('keeps progress set before start() (adapter mount order)', () => {
    const loader = new LithaLoader();
    loader.setProgress(65);
    loader.start();

    expect(loader.el.progress).toBe(65);
    expect(part(loader.el, 'stage').dataset.mode).toBe('determinate');
    expect(part(loader.el, 'progressbar').getAttribute('aria-valuenow')).toBe('65');
    loader.destroy();
  });

  it('setProgress(null) returns to indeterminate and drops the progress attribute', () => {
    const loader = new LithaLoader().start();
    loader.el.setAttribute('progress', '65');
    expect(loader.el.progress).toBe(65);

    expect(loader.setProgress(null)).toBe(loader);
    expect(loader.el.progress).toBeNull();
    expect(loader.el.hasAttribute('progress')).toBe(false);
    expect(part(loader.el, 'stage').dataset.mode).toBe('indeterminate');
    expect(part(loader.el, 'progressbar').hasAttribute('aria-valuenow')).toBe(false);
    loader.destroy();
  });

  it('start() after stop() begins indeterminate again', async () => {
    const loader = new LithaLoader().start();
    loader.setProgress(80);
    await loader.stop(true);

    loader.start();
    expect(loader.el.progress).toBeNull();
    expect(part(loader.el, 'stage').dataset.mode).toBe('indeterminate');
    loader.destroy();
  });
});

describe('declarative HTML usage', () => {
  it('<litha-loader progress="40" drink="cappuccino" open>', () => {
    document.body.innerHTML = '<litha-loader progress="40" drink="cappuccino" open></litha-loader>';
    const el = document.querySelector('litha-loader');
    expect(el.isOpen).toBe(true);
    expect(el.progress).toBe(40);
    expect(part(el, 'stage').dataset.drink).toBe('cappuccino');
    expect(part(el, 'stage').dataset.mode).toBe('determinate');
    expect(part(el, 'progressbar').getAttribute('aria-valuenow')).toBe('40');

    el.setAttribute('progress', '75');
    expect(el.progress).toBe(75);
    el.setAttribute('drink', 'unknown');
    expect(part(el, 'stage').dataset.drink).toBe('espresso');
    el.removeAttribute('progress');
    expect(part(el, 'stage').dataset.mode).toBe('indeterminate');
    expect(part(el, 'progressbar').hasAttribute('aria-valuenow')).toBe(false);
  });

  it('removing the open attribute closes it', async () => {
    document.body.innerHTML = '<litha-loader open></litha-loader>';
    const el = document.querySelector('litha-loader');
    expect(el.isOpen).toBe(true);
    el.removeAttribute('open');
    await Promise.resolve();
    await Promise.resolve();
    expect(el.isOpen).toBe(false);
  });

  it.each([
    ['ristretto', 'Ristretto · 15 ml'],
    ['espresso', 'Espresso · 30 ml'],
    ['lungo', 'Café long · 110 ml'],
    ['latte', 'Café au lait · 200 ml'],
    ['cappuccino', 'Cappuccino · 150 ml'],
  ])('drink "%s": its own vessel exists and the badge reads "%s"', (drink, label) => {
    const loader = new LithaLoader({ drink });
    const el = loader.el;
    expect(part(el, 'stage').dataset.drink).toBe(drink);
    expect(part(el, 'drinkbadge').textContent).toBe(label);
    expect(shadow(el).querySelector(`.cup-${drink} .litha-liquid`)).not.toBeNull();
  });

  it('applies custom colours as CSS variables', () => {
    const loader = new LithaLoader({ colors: { primary: '#123456' } });
    expect(loader.el.style.getPropertyValue('--litha-primary')).toBe('#123456');
  });
});

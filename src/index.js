// DEV 1 — public JS API.
import {
  LithaLoaderElement,
  registerLithaLoader,
  clampProgress,
  DRINKS,
  DRINK_LABELS,
  DEFAULT_MESSAGES,
  DEFAULT_READY_MESSAGE,
} from './litha-loader.js';

export { LithaLoaderElement, registerLithaLoader, clampProgress, DRINKS, DRINK_LABELS, DEFAULT_MESSAGES, DEFAULT_READY_MESSAGE };

// Statuses whose Response must not carry a body.
const NULL_BODY_STATUS = [101, 103, 204, 205, 304];

function isResponseLike(value) {
  return value != null
    && typeof value === 'object'
    && typeof value.status === 'number'
    && value.headers != null
    && typeof value.headers.get === 'function'
    && 'body' in value;
}

/**
 * Read a fetch Response stream while updating the loader, then return an
 * equivalent, still-unread Response (so .json() / .text() / .blob() work).
 */
async function trackResponse(res, loader) {
  if (NULL_BODY_STATUS.includes(res.status) || res.bodyUsed) return res;
  if (!res.body || typeof res.body.getReader !== 'function') return res;

  const total = Number.parseInt(res.headers.get('content-length') ?? '', 10);
  if (!Number.isFinite(total) || total <= 0) return res; // unknown size: stay indeterminate

  loader.setProgress(0);
  const reader = res.body.getReader();
  const chunks = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.byteLength;
    loader.setProgress((received / total) * 100);
  }

  const body = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  const rebuilt = new Response(body, {
    status: res.status,
    statusText: res.statusText,
    headers: res.headers,
  });
  // Keep the read-only metadata of the original response.
  for (const key of ['url', 'redirected', 'type']) {
    try { Object.defineProperty(rebuilt, key, { value: res[key] }); } catch { /* ignore */ }
  }
  return rebuilt;
}

export class LithaLoader {
  /**
   * @param {import('./types').LithaLoaderOptions} [options]
   */
  constructor(options = {}) {
    registerLithaLoader();
    this.options = { ...options };
    this.el = document.createElement('litha-loader');
    this.el.configure(this.options);
  }

  get isOpen() {
    return this.el.isOpen;
  }

  /** Mount (if needed) and open the loader. Chainable. */
  start() {
    if (!this.el.isConnected) (this.options.container || document.body).appendChild(this.el);
    this.el.start();
    return this;
  }

  /** Real progress 0..100 (clamped). Chainable. */
  setProgress(value) {
    this.el.setProgress(value);
    return this;
  }

  /** Show "ready", then close. */
  async stop(immediate = false) {
    await this.el.stop(immediate);
  }

  /** Remove the element from the DOM (timers and listeners are cleaned up). */
  destroy() {
    this.el.remove();
  }

  /**
   * Show the loader for the duration of a promise.
   * - plain Promise: indeterminate mode, resolves with the promise value;
   * - fetch() Response with Content-Length: real progress from the body stream,
   *   resolves with an intact, unread Response.
   * On error the loader closes immediately and the error is re-thrown.
   * @template T
   * @param {Promise<T> | (() => Promise<T>)} input
   * @param {import('./types').LithaLoaderOptions} [options]
   * @returns {Promise<T>}
   */
  static async wrap(input, options = {}) {
    const loader = new LithaLoader(options).start();
    try {
      let result = await (typeof input === 'function' ? input() : input);
      if (isResponseLike(result)) result = await trackResponse(result, loader);
      await loader.stop();
      return result;
    } catch (error) {
      await loader.stop(true);
      throw error;
    } finally {
      loader.destroy();
    }
  }
}

// Auto-register so <litha-loader> works declaratively right after import.
registerLithaLoader();

export default LithaLoader;

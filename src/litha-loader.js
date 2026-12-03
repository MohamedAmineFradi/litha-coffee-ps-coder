// DEV 1 — <litha-loader> Web Component (Shadow DOM, ARIA, focus trap).
import styles from './styles.css?inline';
import { getTemplate } from './template.js';
import { playReadyDing, startBrewSound } from './sound.js';

export const DRINKS = Object.freeze(['espresso', 'lungo', 'cappuccino']);

export const DRINK_LABELS = Object.freeze({
  espresso: 'Espresso',
  lungo: 'Café long',
  cappuccino: 'Cappuccino',
});

export const DEFAULT_MESSAGES = Object.freeze([
  'Mouture des grains…',
  'Le café coule, pas le site…',
  'Détartrage du serveur…',
  'Compilation des arômes…',
  'Torréfaction des octets…',
]);

export const DEFAULT_READY_MESSAGE = 'Votre café est prêt ☕';

const COLOR_VARS = { primary: '--litha-primary', accent: '--litha-accent', bg: '--litha-bg', text: '--litha-text' };
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const READY_DELAY = 750;
const READY_DELAY_REDUCED = 150;

/** Clamp any input to a number in [0, 100]; NaN / non-numeric -> 0. */
export function clampProgress(value) {
  const n = typeof value === 'number' ? value : parseFloat(value);
  if (Number.isNaN(n)) return 0;
  return Math.min(100, Math.max(0, n));
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function deepActiveElement() {
  let el = typeof document !== 'undefined' ? document.activeElement : null;
  while (el && el.shadowRoot && el.shadowRoot.activeElement) el = el.shadowRoot.activeElement;
  return el;
}

// SSR-safe base class: importing this module on a server must not crash.
const Base = typeof HTMLElement !== 'undefined' ? HTMLElement : class {};

export class LithaLoaderElement extends Base {
  static get observedAttributes() {
    return ['progress', 'drink', 'open'];
  }

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${styles}</style>${getTemplate()}`;
    const $ = (name) => root.querySelector(`[data-el="${name}"]`);
    this._els = {
      overlay: $('overlay'),
      modal: $('modal'),
      stage: $('stage'),
      message: $('message'),
      progressbar: $('progressbar'),
      progresstext: $('progresstext'),
      drinkbadge: $('drinkbadge'),
      progressfill: $('progressfill'),
    };
    this._ensureAria();

    this._drink = 'espresso';
    this._messages = [...DEFAULT_MESSAGES];
    this._readyMessage = DEFAULT_READY_MESSAGE;
    this._sound = false;
    this._volume = 0.5;
    this._stopBrew = null;
    this._delay = 0;
    this._messageInterval = 2200;

    this._isOpen = false;
    this._pending = false;
    this._progress = null; // null = indeterminate
    this._msgIndex = 0;
    this._delayTimer = null;
    this._msgTimer = null;
    this._closeTimer = null;
    this._closeResolve = null;
    this._stopping = null;
    this._prevFocus = null;
    this._reflecting = false;

    this._onKeydown = this._onKeydown.bind(this);
    this._setMode('indeterminate');
  }

  // ---------- public API ----------

  get isOpen() { return this._isOpen; }
  get isPending() { return this._pending; }
  /** Current progress (0..100) or null when indeterminate. */
  get progress() { return this._progress; }

  /** Apply options. Undefined values are ignored. Chainable. */
  configure(options = {}) {
    const { drink, messages, readyMessage, colors, sound, volume, delay, messageInterval } = options;
    if (drink !== undefined) this._setDrink(drink);
    if (Array.isArray(messages) && messages.length) this._messages = messages.map(String);
    if (readyMessage !== undefined) this._readyMessage = String(readyMessage);
    if (sound !== undefined) this._sound = Boolean(sound);
    if (volume !== undefined) this._volume = Math.min(1, Math.max(0, Number(volume) || 0));
    if (delay !== undefined) this._delay = Math.max(0, Number(delay) || 0);
    if (messageInterval !== undefined) this._messageInterval = Math.max(500, Number(messageInterval) || 2200);
    if (colors && typeof colors === 'object') {
      for (const [key, cssVar] of Object.entries(COLOR_VARS)) {
        if (colors[key]) this.style.setProperty(cssVar, colors[key]);
      }
    }
    return this;
  }

  /** Open the loader (after `delay` ms if set). Chainable. */
  start() {
    if (this._isOpen || this._pending) return this;
    const { stage } = this._els;
    stage.classList.remove('is-ready');
    stage.classList.add('is-pouring');

    if (this.hasAttribute('progress')) this.setProgress(this.getAttribute('progress'));
    else this._setIndeterminate();

    if (this._delay > 0) {
      this._pending = true;
      this._delayTimer = setTimeout(() => {
        this._delayTimer = null;
        this._pending = false;
        this._show();
      }, this._delay);
    } else {
      this._show();
    }
    return this;
  }

  /** Switch to determinate mode and set the fill level (clamped to 0..100). Chainable. */
  setProgress(value) {
    const v = clampProgress(value);
    this._progress = v;
    this._setMode('determinate');
    const rounded = Math.round(v);
    this.style.setProperty('--progress', String(v / 100));
    this._els.progressbar.setAttribute('aria-valuenow', String(rounded));
    this._els.progressbar.setAttribute('aria-valuetext', `${rounded} %`);
    this._els.progresstext.textContent = `${rounded} %`;
    return this;
  }

  /**
   * Finish: cup full, ready message, optional ding, then close and restore focus.
   * @param {boolean} [immediate=false] close without the "ready" pause.
   */
  async stop(immediate = false) {
    if (this._pending) {
      // Fast load: stopped before the delay elapsed -> never shown, no flicker.
      clearTimeout(this._delayTimer);
      this._delayTimer = null;
      this._pending = false;
      this._els.stage.classList.remove('is-pouring');
      return;
    }
    if (!this._isOpen) return;
    if (this._stopping) return this._stopping;

    this._stopping = (async () => {
      this._stopMessages();
      const { stage, message } = this._els;
      stage.classList.remove('is-pouring');
      this.setProgress(100);
      stage.classList.add('is-ready');
      message.textContent = this._readyMessage;
      this._stopBrewSound();
      // no "ready" chime on an immediate close (e.g. after an error)
      if (this._sound && !immediate) {
        try { playReadyDing(this._volume); } catch { /* audio is optional */ }
      }
      this._emit('litha-ready');

      const wait = immediate ? 0 : (prefersReducedMotion() ? READY_DELAY_REDUCED : READY_DELAY);
      if (wait > 0) {
        await new Promise((resolve) => {
          this._closeResolve = resolve;
          this._closeTimer = setTimeout(resolve, wait);
        });
        this._closeTimer = null;
        this._closeResolve = null;
      }
      this._hide();
    })();

    try {
      await this._stopping;
    } finally {
      this._stopping = null;
    }
  }

  // ---------- lifecycle ----------

  attributeChangedCallback(name, oldValue, newValue) {
    if (this._reflecting || oldValue === newValue) return;
    if (name === 'progress') {
      if (newValue === null) this._setIndeterminate();
      else this.setProgress(newValue);
    } else if (name === 'drink') {
      this._setDrink(newValue);
    } else if (name === 'open') {
      if (newValue !== null) {
        if (this.isConnected) this.start();
      } else if (this._isOpen || this._pending) {
        this.stop(true);
      }
    }
  }

  connectedCallback() {
    if (this.hasAttribute('open') && !this._isOpen && !this._pending) this.start();
  }

  disconnectedCallback() {
    this._stopBrewSound();
    clearTimeout(this._delayTimer);
    clearTimeout(this._closeTimer);
    this._stopMessages();
    this._delayTimer = null;
    this._closeTimer = null;
    if (this._closeResolve) {
      // let a pending stop() finish instead of hanging forever
      const resolve = this._closeResolve;
      this._closeResolve = null;
      resolve();
    }
    if (typeof document !== 'undefined') document.removeEventListener('keydown', this._onKeydown, true);
    this._pending = false;
    if (this._isOpen) {
      this._isOpen = false;
      this._els.overlay.classList.remove('open');
      this._els.overlay.hidden = true;
    }
  }

  // ---------- internals ----------

  _ensureAria() {
    const { modal, progressbar, message } = this._els;
    const set = (el, attr, val) => { if (el && !el.hasAttribute(attr)) el.setAttribute(attr, val); };
    set(modal, 'role', 'dialog');
    set(modal, 'aria-modal', 'true');
    set(modal, 'aria-labelledby', 'litha-title');
    set(modal, 'tabindex', '-1');
    set(progressbar, 'role', 'progressbar');
    set(progressbar, 'aria-valuemin', '0');
    set(progressbar, 'aria-valuemax', '100');
    set(message, 'aria-live', 'polite');
  }

  _setDrink(drink) {
    this._drink = DRINKS.includes(drink) ? drink : 'espresso';
    this._els.stage.setAttribute('data-drink', this._drink);
    if (this._els.drinkbadge) this._els.drinkbadge.textContent = DRINK_LABELS[this._drink];
  }

  _setMode(mode) {
    this._els.stage.setAttribute('data-mode', mode);
    this._els.progressfill?.classList.toggle('is-indeterminate', mode === 'indeterminate');
  }

  _setIndeterminate() {
    this._progress = null;
    this._setMode('indeterminate');
    this.style.removeProperty('--progress');
    this._els.progressbar.removeAttribute('aria-valuenow');
    this._els.progressbar.removeAttribute('aria-valuetext');
    this._els.progresstext.textContent = '';
  }

  _show() {
    const { overlay, modal } = this._els;
    // `inline`: rendered in the page flow (e.g. a preview card) instead of a blocking modal.
    const inline = this.hasAttribute('inline');
    this._isOpen = true;
    this._prevFocus = inline ? null : deepActiveElement();
    modal.setAttribute('role', inline ? 'group' : 'dialog');
    if (inline) modal.removeAttribute('aria-modal');
    else modal.setAttribute('aria-modal', 'true');

    overlay.hidden = false;
    void overlay.offsetWidth; // reflow so the opacity transition runs
    overlay.classList.add('open');
    this._reflect('open', true);

    this._msgIndex = 0;
    this._els.message.textContent = this._messages[0] || '';
    this._msgTimer = setInterval(() => {
      this._msgIndex = (this._msgIndex + 1) % this._messages.length;
      this._els.message.textContent = this._messages[this._msgIndex];
    }, this._messageInterval);

    if (this._sound) {
      try { this._stopBrew = startBrewSound(this._volume); } catch { /* audio is optional */ }
    }
    if (!inline) {
      document.addEventListener('keydown', this._onKeydown, true);
      modal.focus({ preventScroll: true });
    }
    this._emit('litha-open');
  }

  _stopBrewSound() {
    if (this._stopBrew) {
      try { this._stopBrew(); } catch { /* ignore */ }
      this._stopBrew = null;
    }
  }

  _hide() {
    this._stopBrewSound();
    const { overlay } = this._els;
    this._isOpen = false;
    overlay.classList.remove('open');
    overlay.hidden = true;
    document.removeEventListener('keydown', this._onKeydown, true);
    this._reflect('open', false);

    const prev = this._prevFocus;
    this._prevFocus = null;
    if (prev && prev.isConnected && typeof prev.focus === 'function') {
      try { prev.focus({ preventScroll: true }); } catch { /* ignore */ }
    }
    this._emit('litha-close');
  }

  _stopMessages() {
    clearInterval(this._msgTimer);
    this._msgTimer = null;
  }

  _reflect(attr, on) {
    this._reflecting = true;
    try {
      if (on) this.setAttribute(attr, '');
      else this.removeAttribute(attr);
    } finally {
      this._reflecting = false;
    }
  }

  _onKeydown(event) {
    if (!this._isOpen || event.key !== 'Tab') return;
    const { modal } = this._els;
    const focusables = [...modal.querySelectorAll(FOCUSABLE)];
    const active = this.shadowRoot.activeElement;
    if (focusables.length === 0) {
      event.preventDefault();
      modal.focus({ preventScroll: true });
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const inside = active && modal.contains(active);
    if (event.shiftKey && (!inside || active === first || active === modal)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (!inside || active === last)) {
      event.preventDefault();
      first.focus();
    }
  }

  _emit(type) {
    this.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true }));
  }
}

/** Define <litha-loader> (idempotent, no-op outside the browser). */
export function registerLithaLoader(tagName = 'litha-loader') {
  if (typeof customElements === 'undefined') return;
  if (!customElements.get(tagName)) {
    try {
      customElements.define(tagName, LithaLoaderElement);
    } catch {
      // A class can only be defined once: subclass for an extra tag name.
      customElements.define(tagName, class extends LithaLoaderElement {});
    }
  }
}

// Type declarations for litha-coffee-ps-coder (core, ./react and ./vue).

export type LithaDrink = 'ristretto' | 'espresso' | 'lungo' | 'latte' | 'cappuccino';

export interface LithaColors {
  /** Machine, screen and badge green. Default: #006638 */
  primary?: string;
  /** Gold badge, LED and focus accents. Default: #D9A441 */
  accent?: string;
  /** Modal background. Default: #fef6ec */
  bg?: string;
  /** Text colour. Default: #1b1b1b */
  text?: string;
}

export interface LithaLoaderOptions {
  /** Drink poured by the machine. Default: 'espresso' */
  drink?: LithaDrink;
  /** Rotating loading messages (announced politely to screen readers). */
  messages?: string[];
  /** Message shown when the coffee is ready. Default: 'Votre café est prêt ☕' */
  readyMessage?: string;
  /** Theme colours (CSS variables on the host). */
  colors?: LithaColors;
  /** Play a short "ding" when ready. Default: false */
  sound?: boolean;
  /** Sound volume, 0..1. Default: 0.5 */
  volume?: number;
  /** Wait this many ms before showing; skipped entirely if stop() comes first. Default: 0 */
  delay?: number;
  /** Interval between messages in ms (min 500). Default: 2200 */
  messageInterval?: number;
  /** Where the element is mounted. Default: document.body */
  container?: HTMLElement;
}

export type LithaLoaderEvent = 'litha-open' | 'litha-ready' | 'litha-close';

/** The <litha-loader> custom element. Attributes: `open`, `progress`, `drink`, `inline` (render in the page flow instead of a modal). */
export declare class LithaLoaderElement extends HTMLElement {
  static readonly observedAttributes: string[];
  readonly isOpen: boolean;
  readonly isPending: boolean;
  /** 0..100, or null in indeterminate mode. */
  readonly progress: number | null;
  configure(options?: Omit<LithaLoaderOptions, 'container'>): this;
  start(): this;
  /** `null` / `undefined` returns to indeterminate mode. */
  setProgress(value: number | string | null): this;
  stop(immediate?: boolean): Promise<void>;
}

export declare class LithaLoader {
  constructor(options?: LithaLoaderOptions);
  readonly options: LithaLoaderOptions;
  readonly el: LithaLoaderElement;
  readonly isOpen: boolean;
  start(): this;
  setProgress(value: number | string | null): this;
  stop(immediate?: boolean): Promise<void>;
  destroy(): void;
  /**
   * Show the loader while a promise runs. A fetch Response with Content-Length
   * gives real progress and is returned intact (still readable).
   */
  static wrap<T>(input: Promise<T> | (() => Promise<T>), options?: LithaLoaderOptions): Promise<T>;
}

export declare function registerLithaLoader(tagName?: string): void;
export declare function clampProgress(value: unknown): number;
export declare const DRINKS: readonly LithaDrink[];
/** Display name + volume of each drink, e.g. 'Cappuccino · 150 ml'. */
export declare const DRINK_LABELS: Readonly<Record<LithaDrink, string>>;
export declare const DEFAULT_MESSAGES: readonly string[];
export declare const DEFAULT_READY_MESSAGE: string;
export default LithaLoader;

// ---- litha-coffee-ps-coder/react ----
export interface LithaLoaderReactProps extends Omit<LithaLoaderOptions, 'container'> {
  open?: boolean;
  progress?: number;
  onReady?: (event: Event) => void;
  onClose?: (event: Event) => void;
}
/**
 * Structural stand-in for React's `ReactElement`, so the core types never import
 * React (an optional peer). It is assignable to `React.JSX.Element`.
 */
export interface LithaLoaderReactElement {
  readonly type: any;
  readonly props: any;
  readonly key: string | null;
}
export declare function LithaLoaderReact(props: LithaLoaderReactProps): LithaLoaderReactElement;

// ---- litha-coffee-ps-coder/vue ----
export declare const LithaLoaderVue: unknown;

declare global {
  interface HTMLElementTagNameMap {
    'litha-loader': LithaLoaderElement;
  }
  interface HTMLElementEventMap {
    'litha-open': CustomEvent<void>;
    'litha-ready': CustomEvent<void>;
    'litha-close': CustomEvent<void>;
  }
}

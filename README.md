# ☕ litha-coffee-ps-coder

> Faites couler le café, pas les performances ! — Nuit de l'Info 2026, défi Litha Espresso, équipe **PS_coder_2.0**.

A loading indicator: a modal window in which a Litha Espresso machine fills a glass of coffee while your app loads.
Web Component, framework-free, accessible (ARIA, focus trap, `prefers-reduced-motion`), **0 runtime dependency**.

## Install

```bash
npm install litha-coffee-ps-coder
```

## Usage

```js
import { LithaLoader } from 'litha-coffee-ps-coder';

const loader = new LithaLoader({ drink: 'cappuccino' }).start(); // indeterminate
loader.setProgress(65);                                          // real progress 0..100
await loader.stop();                                             // "coffee ready", then closes
loader.destroy();

// Real download progress, response returned intact:
const res = await LithaLoader.wrap(fetch('/api/data'));
const data = await res.json();
```

HTML only:

```html
<script type="module" src="https://unpkg.com/litha-coffee-ps-coder"></script>
<litha-loader open progress="40" drink="cappuccino"></litha-loader>
```

React / Vue:

```js
import { LithaLoaderReact } from 'litha-coffee-ps-coder/react';
import { LithaLoaderVue } from 'litha-coffee-ps-coder/vue';
```

## Options

| Option | Type | Default |
|---|---|---|
| `drink` | `'espresso' \| 'lungo' \| 'cappuccino'` | `'espresso'` |
| `messages` | `string[]` | funny loading messages |
| `readyMessage` | `string` | `'Votre café est prêt ☕'` |
| `colors` | `{ primary, accent, bg, text }` | Litha colours |
| `sound` | `boolean` | `false` |
| `delay` | `number` (ms) — not shown at all if loading finishes first | `0` |

Events: `litha-open`, `litha-ready`, `litha-close`.

## Development

```bash
npm install
npm test            # Vitest + happy-dom
npm run dev         # demo page
npm run build       # npm package -> dist/
npm run build:demo  # static demo -> dist-demo/
```

MIT © PS_coder_2.0

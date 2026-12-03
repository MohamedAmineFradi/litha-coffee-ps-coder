# ☕ litha-coffee-ps-coder

> **Faites couler le café, pas les performances !**
> Nuit de l'Info 2026 — défi Litha Espresso — équipe **PS_coder_2.0**

A loading indicator that actually makes you want to wait: a Litha Espresso
machine fills a cup of coffee while your app loads.

- **Web Component** — one tag, any framework, no framework required
- **0 runtime dependency** — no React, no Vue, no polyfill, no audio asset
- **Accessible** — ARIA dialog + progressbar, focus trap, `prefers-reduced-motion`
- **Real progress** — track an actual `fetch()` download, byte by byte
- **Themable** — colours, drinks, messages, sound… all configurable

## Table of contents

- [Install](#install)
- [Quick start](#quick-start)
- [Usage](#usage)
  - [HTML only](#html-only)
  - [JavaScript API](#javascript-api)
  - [Tracking a real download](#tracking-a-real-download)
  - [React / Vue](#react--vue)
- [Options](#options)
- [API reference](#api-reference)
- [Events](#events)
- [Accessibility](#accessibility)
- [Development](#development)
- [License](#license)

## Install

```bash
npm install litha-coffee-ps-coder
```

Or straight from a CDN, no build step:

```html
<script type="module" src="https://unpkg.com/litha-coffee-ps-coder"></script>
```

## Quick start

```js
import { LithaLoader } from 'litha-coffee-ps-coder';

const loader = new LithaLoader({ drink: 'cappuccino' }).start(); // indeterminate
loader.setProgress(65);                                          // real progress 0..100
await loader.stop();                                             // "coffee ready", then closes
loader.destroy();
```

## Usage

### HTML only

```html
<script type="module" src="https://unpkg.com/litha-coffee-ps-coder"></script>

<litha-loader open progress="40" drink="cappuccino"></litha-loader>
```

| Attribute  | Effect                                              |
| ---------- | --------------------------------------------------- |
| `open`     | opens the loader                                    |
| `progress` | switches to determinate mode (`0`–`100`)            |
| `drink`    | `ristretto` \| `espresso` \| `lungo` \| `latte` \| `cappuccino` (default `espresso`) |

### JavaScript API

```js
import { LithaLoader } from 'litha-coffee-ps-coder';

// Wait for a promise; the loader closes itself on settle.
const data = await LithaLoader.wrap(fetch('/api/data').then((r) => r.json()));

// Never flash for fast loads: the loader only appears after 400 ms.
await LithaLoader.wrap(loadDashboard(), { delay: 400 });
```

### Tracking a real download

`LithaLoader.wrap()` accepts a `fetch()` Response. If the server sends a
`Content-Length`, the machine fills the cup with the **real** download
progress and you still get an intact, unread Response back:

```js
import { LithaLoader } from 'litha-coffee-ps-coder';

const res = await LithaLoader.wrap(fetch('/api/data')); // real progress
const data = await res.json();                           // Response is intact
```

If the size is unknown, the loader stays indeterminate. On error it closes
immediately and the error is re-thrown.

### React / Vue

```js
import { LithaLoaderReact } from 'litha-coffee-ps-coder/react';
// or
import { LithaLoaderVue } from 'litha-coffee-ps-coder/vue';
```

```jsx
// React (props map 1:1 to the options below, plus open / progress / onReady / onClose)
<LithaLoaderReact open={loading} progress={pct} drink="cappuccino" />
```

## Options

| Option | Type | Default |
|---|---|---|
| `drink` | `'ristretto' \| 'espresso' \| 'lungo' \| 'latte' \| 'cappuccino'` — each has its own vessel, crema or milk foam, and steam | `'espresso'` |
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
npm run size        # size budget check
```

---

MIT © PS_coder_2.0 — with love and caffeine, Nuit de l'Info 2026.

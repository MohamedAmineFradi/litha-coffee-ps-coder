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

- [Installation](#installation)
- [Quick start](#quick-start)
- [HTML usage](#html-usage)
- [JavaScript usage](#javascript-usage)
- [Real download progress](#real-download-progress)
- [Sound](#sound)
- [React and Vue](#react-and-vue)
- [Configuration](#configuration)
- [Web Component API](#web-component-api)
- [JavaScript API](#javascript-api)
- [Events](#events)
- [Accessibility](#accessibility)
- [Development](#development)
- [Licence](#licence)

## Installation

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

const loader = new LithaLoader({
  drink: 'cappuccino',
  colors: {
    primary: '#006638',
    accent: '#b07d2c',
  },
}).start();

loader.setProgress(65); // determinate mode: 0 to 100
await loader.stop();     // ready state, then close
loader.destroy();
```

`start()` opens the loader immediately by default. `stop()` displays the ready state briefly, then closes and restores the previously focused element.

## HTML usage

The package automatically registers the `<litha-loader>` custom element.

```html
<script type="module">
  import 'litha-coffee-ps-coder';
</script>

<litha-loader open progress="40" drink="cappuccino"></litha-loader>
```

| Attribute | Effect |
|---|---|
| `open` | Opens the loader. |
| `progress` | Enables determinate mode; value must be between `0` and `100`. |
| `drink` | `ristretto`, `espresso`, `lungo`, `latte`, or `cappuccino`. |
| `inline` | Renders in document flow instead of a modal overlay. |

HTML attributes control only the drink and progress declaratively. Use the JavaScript API or framework adapters for messages, colours, sound, delays, and events.

```js
const element = document.querySelector('litha-loader');

element.configure({
  drink: 'latte',
  readyMessage: 'Votre pause café est prête !',
  colors: { primary: '#006638', accent: '#b07d2c' },
  sound: true,
  volume: 0.4,
});

element.start();
element.setProgress(72);
await element.stop();
```

## JavaScript usage

### Indeterminate loading

```js
const loader = new LithaLoader({ drink: 'espresso' }).start();

try {
  await loadApplication();
  await loader.stop();
} catch (error) {
  await loader.stop(true);
  throw error;
} finally {
  loader.destroy();
}
```

An indeterminate loader uses an animated progress bar while no percentage is available.

### Determinate loading

```js
const loader = new LithaLoader().start();

loader.setProgress(25);
loader.setProgress(50);
loader.setProgress(100);
await loader.stop();
loader.destroy();
```

Values outside `0`–`100` are clamped. Passing `null` or removing the `progress` attribute returns the element to indeterminate mode.

### Delay before display

```js
const loader = new LithaLoader({ delay: 400 }).start();

await loadDashboard();
await loader.stop();
loader.destroy();
```

With `delay`, the loader is never shown if the operation completes before the delay expires.

## Real download progress

`LithaLoader.wrap()` handles the loader lifecycle and returns the original result:

```js
import { LithaLoader } from 'litha-coffee-ps-coder';

const data = await LithaLoader.wrap(
  fetch('/api/dashboard'),
  { drink: 'lungo', delay: 200 },
);
```

If `fetch()` returns a `Response` with a valid `Content-Length` header, the response body is read, the loader receives real byte progress, and an intact unread `Response` is rebuilt and returned:

```js
const response = await LithaLoader.wrap(fetch('/api/data'));
const data = await response.json();
```

If no valid size is available, the loader remains indeterminate. Promise and fetch failures close the loader immediately and rethrow the original error.

`wrap()` also accepts a promise function:

```js
const result = await LithaLoader.wrap(() => loadDashboard(), {
  drink: 'espresso',
  delay: 400,
});
```

## Sound

Machine sound is optional and disabled by default. It uses the Web Audio API and contains no external audio file.

```js
const loader = new LithaLoader({
  sound: true,
  volume: 0.5,
}).start();
```

- `volume` accepts `0` to `1`; values are clamped.
- While loading, a pump and pouring ambience is generated.
- On success, a short ready chime plays.
- On immediate/error close, no ready chime is played.
- Browsers without Web Audio or blocked audio automatically fail silently.
- Sound usually starts only after a user interaction, because of browser autoplay policies.

## React and Vue

### React

```bash
npm install react react-dom litha-coffee-ps-coder
```

```jsx
import { useState } from 'react';
import { LithaLoaderReact } from 'litha-coffee-ps-coder/react';

function App() {
  const [loading, setLoading] = useState(true);

  return (
    <>
      <button onClick={() => setLoading(true)}>Load</button>
      <LithaLoaderReact
        open={loading}
        progress={65}
        drink="cappuccino"
        sound={false}
        onReady={() => setLoading(false)}
        onClose={() => setLoading(false)}
      />
    </>
  );
}
```

React props map to loader options. `open` controls whether the loader is open, and `progress` sets determinate progress.

### Vue 3

```bash
npm install vue litha-coffee-ps-coder
```

```vue
<script setup>
import { ref } from 'vue';
import { LithaLoaderVue } from 'litha-coffee-ps-coder/vue';

const loading = ref(true);
const progress = ref(65);

function onReady() {
  console.log('Coffee ready');
}
</script>

<template>
  <LithaLoaderVue
    :open="loading"
    :progress="progress"
    drink="latte"
    :sound="false"
    @ready="onReady"
  />
</template>
```

The Vue adapter emits `ready` and `close` events.

## Configuration

| Option | Type | Default | Description |
|---|---|---|---|
| `drink` | `LithaDrink` | `'espresso'` | `ristretto`, `espresso`, `lungo`, `latte`, or `cappuccino`. |
| `messages` | `string[]` | Built-in French messages | Rotating loading messages. |
| `readyMessage` | `string` | `'Votre café est prêt ☕'` | Message displayed after completion. |
| `colors` | `object` | Litha theme | `{ primary, accent, bg, text }` CSS colours. |
| `sound` | `boolean` | `false` | Enables the synthesized brewing ambience and ready chime. |
| `volume` | `number` | `0.5` | Audio volume from `0` to `1`. |
| `delay` | `number` | `0` | Milliseconds before the loader appears. |
| `messageInterval` | `number` | `2200` | Milliseconds between messages; minimum `500`. |
| `container` | `HTMLElement` | `document.body` | JavaScript mount container. Not available in React/Vue props. |

### Drinks

```js
import { DRINKS, DRINK_LABELS } from 'litha-coffee-ps-coder';

console.log(DRINKS);
console.log(DRINK_LABELS.cappuccino); // Cappuccino · 150 ml
```

### Custom colours and messages

```js
const loader = new LithaLoader({
  drink: 'ristretto',
  messages: [
    'Préparation du paquet…',
    'Connexion au serveur…',
    'Presque prêt…',
  ],
  messageInterval: 1800,
  readyMessage: 'Chargement terminé !',
  colors: {
    primary: '#006638',
    accent: '#b07d2c',
    bg: '#fef6ec',
    text: '#1d2b22',
  },
}).start();
```

## Web Component API

### Properties

```js
const element = document.createElement('litha-loader');

element.isOpen;     // boolean
 element.isPending;  // true while delayed by the delay option
element.progress;   // number or null
```

### Methods

| Method | Description |
|---|---|
| `configure(options)` | Applies loader options and returns the element. |
| `start()` | Opens the loader and returns the element. |
| `setProgress(value)` | Sets determinate progress from `0` to `100`. |
| `stop(immediate = false)` | Shows ready state unless `immediate` is true, then closes. |

## JavaScript API

### `LithaLoader`

```js
const loader = new LithaLoader(options);
loader.start();
loader.setProgress(50);
await loader.stop();
loader.destroy();
```

| Member | Description |
|---|---|
| `constructor(options)` | Creates a loader instance. |
| `isOpen` | Indicates whether the modal is visible. |
| `el` | The underlying `<litha-loader>` element. |
| `start()` | Opens the loader; chainable. |
| `setProgress(value)` | Sets progress; chainable. |
| `stop(immediate)` | Finishes and closes the loader. |
| `destroy()` | Removes the element and cleans up timers/listeners. |
| `LithaLoader.wrap(input, options)` | Wraps a Promise or fetch operation. |

### `registerLithaLoader()`

Registers the custom element. It is idempotent and also called automatically by the package:

```js
import { registerLithaLoader } from 'litha-coffee-ps-coder';
registerLithaLoader();
```

### Utility exports

```js
import {
  clampProgress,
  DRINKS,
  DRINK_LABELS,
  DEFAULT_MESSAGES,
  DEFAULT_READY_MESSAGE,
} from 'litha-coffee-ps-coder';
```

## Events

Events bubble and cross the Shadow DOM, making them usable on the host element:

| Event | When |
|---|---|
| `litha-open` | The loader becomes visible. |
| `litha-ready` | Loading has finished and the ready state is displayed. |
| `litha-close` | The loader is hidden and focus is restored. |

```js
const element = document.querySelector('litha-loader');

element.addEventListener('litha-ready', () => {
  console.log('Your coffee is ready');
});

element.addEventListener('litha-close', () => {
  console.log('Loader closed');
});
```

## Accessibility

- Modal semantics with `role="dialog"` and `aria-modal="true"`.
- Descriptive label and `aria-live` loading messages.
- Native progressbar semantics with `aria-valuemin`, `aria-valuemax`, and `aria-valuenow`.
- Focus moves into the dialog and Tab is trapped while open.
- Focus returns to the previous element after closing.
- Decorative SVG and visual labels are hidden from assistive technology where appropriate.
- `prefers-reduced-motion` disables or shortens animations and the ready delay.
- Sound is opt-in and never starts by default.

## Development

```bash
npm install
npm test            # Vitest + happy-dom
npm run dev         # interactive demo
npm run build       # npm package into dist/
npm run build:demo  # static demo into dist-demo/
npm run preview     # preview the demo build
npm run size        # package size check
```

```text
src/litha-loader.js  Web Component implementation
src/index.js         JavaScript API
src/adapters/react.js  React adapter
src/adapters/vue.js    Vue 3 adapter
src/sound.js         Optional Web Audio synthesis
src/template.js      Machine template
src/styles.css       Loader styles and animations
```

## Licence

© PS_coder_2.0 — Nuit de l'Info 2026.

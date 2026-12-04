# ☕ litha-coffee-ps-coder

[![npm version](https://img.shields.io/npm/v/litha-coffee-ps-coder.svg)](https://www.npmjs.com/package/litha-coffee-ps-coder)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Bundle Size](https://img.shields.io/bundlephobia/minzip/litha-coffee-ps-coder)](https://bundlephobia.com/package/litha-coffee-ps-coder)

> **Faites couler le café, pas les performances !**
> 
> Nuit de l'Info 2026 — défi Litha Espresso — équipe **PS_coder_2.0**

Un indicateur de chargement qui donne envie d'attendre : une machine à café Litha Espresso remplit une tasse pendant que votre application charge.

## ✨ Caractéristiques

- 🎯 **Web Component** — une seule balise, n'importe quel framework, aucun framework requis
- 📦 **Zéro dépendance runtime** — pas de React, pas de Vue, pas de polyfill, pas de fichier audio
- ♿ **Accessible** — dialogue ARIA + progressbar, piège de focus, `prefers-reduced-motion`
- 📊 **Progression réelle** — suivi d'un téléchargement `fetch()` octet par octet
- 🎨 **Personnalisable** — couleurs, boissons, messages, son… tout est configurable
- 🔊 **Son synthétisé** — ambiance de machine à café générée avec Web Audio API (0 Ko)
- ⚡ **Léger et performant** — optimisé pour la performance
- 🌍 **Compatible tous navigateurs modernes** — Chrome, Firefox, Safari, Edge

## Table of contents

- [Installation](#installation)
- [Quick start](#quick-start)
- [HTML usage](#html-usage)
- [JavaScript usage](#javascript-usage)
- [Real download progress](#real-download-progress)
- [Sound](#sound)
- [React and Vue](#react-and-vue)
- [Angular](#angular)
- [Svelte, SolidJS and other frameworks](#svelte-solidjs-and-other-frameworks)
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
<script type="module" src="https://unpkg.com/litha-coffee-ps-coder/dist/litha-loader.js"></script>
```

## Quick start

```js
import { LithaLoader } from 'litha-coffee-ps-coder';

const loader = new LithaLoader({
  drink: 'cappuccino',
  colors: {
    primary: '#006638',
    accent: '#D9A441',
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
  colors: { primary: '#006638', accent: '#D9A441' },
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

Machine sound is enabled by default. It uses the Web Audio API and contains no external audio file.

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

## Angular

The loader is framework-independent and can be used directly as a Web Component. No Angular-specific adapter is required.

### Standalone component

Import `CUSTOM_ELEMENTS_SCHEMA`, register the package, and bind the custom element:

```ts
import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  viewChild,
  AfterViewInit,
} from '@angular/core';
import 'litha-coffee-ps-coder';
import type { LithaLoaderElement } from 'litha-coffee-ps-coder';

@Component({
  selector: 'app-loading-demo',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <button (click)="loading()">Start loading</button>

    <litha-loader
      #loader
      (litha-ready)="onReady()"
      (litha-close)="onClose()"
    ></litha-loader>
  `,
})
export class LoadingDemoComponent implements AfterViewInit {
  readonly loader = viewChild<ElementRef<LithaLoaderElement>>('loader');

  ngAfterViewInit(): void {
    this.loader()?.nativeElement.configure({
      drink: 'espresso',
      sound: false,
      colors: { primary: '#006638', accent: '#D9A441' },
    });
  }

  loading(): void {
    const element = this.loader()?.nativeElement;
    element?.start();
    element?.setProgress(65);
  }

  onReady(): void {
    console.log('Coffee ready');
  }

  onClose(): void {
    console.log('Loader closed');
  }
}
```

For Angular versions without `viewChild()`, use `@ViewChild` with `ElementRef<LithaLoaderElement>`.

### Angular module

Add `CUSTOM_ELEMENTS_SCHEMA` to the module that uses `<litha-loader>`:

```ts
import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

@NgModule({
  // imports, declarations and providers…
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AppModule {}
```

### Angular Promise wrapper

```ts
import { LithaLoader } from 'litha-coffee-ps-coder';

async function loadDashboard(): Promise<void> {
  const response = await LithaLoader.wrap(
    fetch('/api/dashboard'),
    { drink: 'lungo', delay: 400 },
  );

  const data = await response.json();
  console.log(data);
}
```

## Svelte, SolidJS and other frameworks

Import the package once and use `<litha-loader>` like a native custom element.

### Svelte

```html
<script>
  import 'litha-coffee-ps-coder';

  let loader;

  function startLoading() {
    loader.configure({ drink: 'cappuccino', sound: false });
    loader.start();
  }

  function finishLoading() {
    loader.setProgress(100);
    loader.stop();
  }
</script>

<litha-loader bind:this={loader}></litha-loader>
<button on:click={startLoading}>Start</button>
<button on:click={finishLoading}>Finish</button>
```

### SolidJS / Preact / Lit / Astro

```js
import 'litha-coffee-ps-coder';

const loader = document.querySelector('litha-loader');
loader.configure({ drink: 'latte', readyMessage: 'Loaded!' });
loader.start();
loader.setProgress(80);
await loader.stop();
```

Framework-specific adapters are optional for frameworks that support Web Components and custom-element attributes. Lit, Preact, SolidJS, Svelte and Astro can use the element directly.

## Configuration

| Option | Type | Default | Description |
|---|---|---|---|
| `drink` | `LithaDrink` | `'espresso'` | `ristretto`, `espresso`, `lungo`, `latte`, or `cappuccino`. |
| `messages` | `string[]` | Built-in French messages | Rotating loading messages. |
| `readyMessage` | `string` | `'Votre café est prêt ☕'` | Message displayed after completion. |
| `colors` | `object` | `{ primary: '#006638', accent: '#D9A441', bg: '#fef6ec', text: '#1b1b1b' }` | `{ primary, accent, bg, text }` CSS colours. |
| `sound` | `boolean` | `true` | Enables the synthesized brewing ambience and ready chime. |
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
    accent: '#D9A441',
    bg: '#fef6ec',
    text: '#1b1b1b',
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

MIT — © PS_coder_2.0, Nuit de l'Info 2026. Voir [LICENSE](./LICENSE).

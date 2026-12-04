// DEV 2 — markup of the loader, styled after litha-espresso.fr:
// Litha logo corner tab, bold serif title, white/black Litha machine with touchscreen,
// gold round badge (like "0,25 € par tasse") showing the progress, green lightning, beans.
//
// CONTRACT with litha-loader.js (keep these selectors):
//   [data-el="overlay"] [data-el="modal"] [data-el="stage"]
//   [data-el="message"] [data-el="progressbar"] [data-el="progresstext"]
//   [data-el="drinkbadge"] [data-el="progressfill"]
//   and an element with id="litha-title" (target of aria-labelledby).
// The JS drives the visuals only through: data-drink / data-mode / .is-pouring / .is-ready
// on the stage, .open + [hidden] on the overlay, and the CSS variables on :host
// (--progress 0..1, --litha-primary, --litha-accent, --litha-bg, --litha-text).
import { LOGO_SVG } from './logo.js';

// One vessel per drink: [name, outline path, rim y, liquid height, handle path, surface layer height].
// Only the vessel matching data-drink is shown (CSS); its liquid rises with --progress.
const CUPS = [
  ['ristretto', 'M145 296 L148 316 Q160 321 172 316 L175 296 Z', 296, 24, 'M174 299 q9 1 7 8 q-2 6 -9 4', 3],
  ['espresso', 'M138 282 L142 316 Q160 323 178 316 L182 282 Z', 282, 40, 'M181 288 q12 1 10 12 q-2 8 -12 6', 4],
  ['lungo', 'M134 254 L136 316 Q160 324 184 316 L186 254 Z', 254, 68, 'M185 264 q17 2 14 19 q-3 13 -16 9', 4],
  ['latte', 'M139 234 L142 318 Q160 322 178 318 L181 234 Z', 234, 86, '', 12],
  ['cappuccino', 'M126 274 Q128 318 160 321 Q192 318 194 274 Z', 274, 48, 'M192 282 q15 2 12 15 q-3 10 -15 7', 12],
];

// Vessel outlines live once in <defs>; each cup <use>s its shape for both the body
// and the clip path (the path data was duplicated five times before).
const CUP_DEFS = CUPS.map(([name, d]) => `
    <path id="litha-shape-${name}" d="${d}"/>
    <clipPath id="litha-clip-${name}"><use href="#litha-shape-${name}"/></clipPath>`).join('');

const cup = ([name, , top, h, handle, foam]) => `
  <g class="litha-cup cup-${name}" style="--h:${h}px">
    ${handle ? `<ellipse class="cup-saucer" cx="160" cy="321" rx="${name === 'ristretto' ? 24 : 36}" ry="4"/><path class="cup-handle" d="${handle}"/>` : ''}
    <use class="cup-body" href="#litha-shape-${name}"/>
    <g clip-path="url(#litha-clip-${name})"><g class="litha-liquid">
      <rect x="120" y="${top}" width="80" height="${h + 8}" fill="url(#litha-coffee-grad)"/>
      <path class="litha-wave" d="M100 ${top + 1} q8 -3 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 V ${top + foam} H 100 Z"/>
    </g></g>
    ${name === 'cappuccino' ? `<g class="foam-dome"><path d="M127 275 Q160 252 193 275 Z"/><circle cx="150" cy="268" r="1.6"/><circle cx="163" cy="264" r="1.4"/><circle cx="172" cy="269" r="1.6"/></g>` : ''}
  </g>`;

const bean = (x, y, r, cls) => `
    <g transform="translate(${x} ${y}) rotate(${r})"><g class="litha-bean ${cls}">
      <ellipse rx="11" ry="7.5" fill="url(#litha-bean-grad)"/>
      <path d="M-8 1 Q-2 -4 8 -1" stroke="#2a160c" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    </g></g>`;

const MACHINE_SVG = `
<svg class="litha-svg" viewBox="0 0 320 380" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="litha-body-grad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#e7e3dc"/>
      <stop offset="0.25" stop-color="#ffffff"/>
      <stop offset="1" stop-color="#ded9d0"/>
    </linearGradient>
    <linearGradient id="litha-coffee-grad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="var(--litha-coffee-top, #6D4C41)"/>
      <stop offset="1" stop-color="var(--litha-coffee, #3b2418)"/>
    </linearGradient>
    <radialGradient id="litha-bean-grad" cx="35%" cy="30%" r="80%">
      <stop offset="0" stop-color="#8a5a3a"/>
      <stop offset="1" stop-color="#3d2112"/>
    </radialGradient>${CUP_DEFS}
  </defs>

  <!-- floating beans (like the litha-espresso.fr hero) -->
  ${bean(52, 70, -25, 'b1')}
  ${bean(276, 120, 30, 'b2')}

  <!-- green lightning (Litha brand mark) -->
  <path class="litha-bolt" d="M262 18 L238 62 L252 62 L236 98 L272 50 L257 50 L274 18 Z"/>

  <!-- machine -->
  <g class="litha-machine">
    <!-- bean hopper -->
    <rect x="118" y="8" width="84" height="10" rx="3" fill="#1b1b1b"/>
    <rect x="124" y="18" width="72" height="44" rx="4" fill="#f6f1ea" fill-opacity="0.85" stroke="#cfc8bc" stroke-width="2"/>
    <g fill="#5a3522">
      <ellipse cx="138" cy="52" rx="6" ry="4"/><ellipse cx="152" cy="55" rx="6" ry="4" transform="rotate(20 152 55)"/>
      <ellipse cx="167" cy="52" rx="6" ry="4"/><ellipse cx="181" cy="55" rx="6" ry="4" transform="rotate(-20 181 55)"/>
    </g>
    <!-- body -->
    <rect x="84" y="62" width="152" height="282" rx="10" fill="url(#litha-body-grad)" stroke="#d3ccc0" stroke-width="2"/>
    <!-- black front -->
    <rect x="112" y="74" width="96" height="262" rx="8" fill="#151515"/>
    <!-- touchscreen -->
    <rect x="126" y="88" width="68" height="78" rx="5" fill="var(--litha-primary, #006638)"/>
    <text x="160" y="122" text-anchor="middle" class="litha-screen-brand">Litha</text>
    <text x="160" y="136" text-anchor="middle" class="litha-screen-sub">ESPRESSO</text>
    <rect x="136" y="148" width="48" height="5" rx="2.5" fill="#ffffff" fill-opacity="0.25"/>
    <rect class="litha-screen-bar" x="136" y="148" width="48" height="5" rx="2.5" fill="#ffffff"/>
    <circle class="litha-led" cx="160" cy="180" r="3.5" fill="#9be2b9"/>
    <!-- dispenser -->
    <rect x="144" y="198" width="32" height="18" rx="4" fill="#2c2c2c"/>
    <rect x="152" y="216" width="6" height="7" rx="1.5" fill="#3a3a3a"/>
    <rect x="162" y="216" width="6" height="7" rx="1.5" fill="#3a3a3a"/>
    <!-- drip tray -->
    <rect x="118" y="322" width="84" height="10" rx="3" fill="#2b2b2b"/>
    <!-- counter -->
    <rect x="66" y="344" width="188" height="10" rx="5" fill="#1b1b1b" opacity="0.85"/>
  </g>

  <!-- coffee stream (two spouts; the right one pours milk for milky drinks) -->
  <g class="litha-stream">
    <path class="litha-stream-line" d="M155 223 C153 250 157 286 155 320" stroke="var(--litha-crema)" stroke-width="4" stroke-linecap="round"/>
    <path class="litha-stream-line" d="M165 223 C167 250 163 286 165 320" stroke="var(--litha-crema)" stroke-width="4" stroke-linecap="round"/>
  </g>

  <!-- vessels (one per drink) -->${CUPS.map(cup).join('')}

  <!-- steam (white on the black front) -->
  <g class="litha-steam">
    <path class="litha-steam-path st1" d="M150 262 q-5 -10 0 -19 q5 -9 0 -18"/>
    <path class="litha-steam-path st2" d="M160 260 q5 -11 0 -21 q-5 -10 0 -20"/>
    <path class="litha-steam-path st3" d="M170 262 q-5 -10 0 -19 q5 -9 0 -18"/>
  </g>
</svg>`;

export function getTemplate() {
  return `
<div class="overlay" data-el="overlay" hidden>
  <div class="modal" data-el="modal" role="dialog" aria-modal="true" aria-labelledby="litha-title" tabindex="-1">
    <div class="logo-tab">${LOGO_SVG}</div>
    <div class="modal-head">
      <h2 id="litha-title" class="title">Votre café<br>se prépare&nbsp;!</h2>
      <span class="drink-badge" data-el="drinkbadge">Espresso</span>
    </div>
    <div class="machine-stage" data-el="stage" data-drink="espresso" data-mode="indeterminate">
      ${MACHINE_SVG}
      <div class="gold-badge" aria-hidden="true">
        <span class="gold-label">préparation</span>
        <span class="progress-text" data-el="progresstext"></span>
        <span class="gold-cup">☕</span>
      </div>
    </div>
    <p class="message" data-el="message" aria-live="polite"></p>
    <div class="progress-bar" data-el="progressbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="Préparation du café">
      <div class="progress-fill" data-el="progressfill"></div>
    </div>
  </div>
</div>`;
}


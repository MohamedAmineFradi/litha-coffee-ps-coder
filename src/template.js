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

export const CUP_CLIP_ID = 'litha-cup-clip';

const bean = (x, y, r, cls) => `
    <g transform="translate(${x} ${y}) rotate(${r})"><g class="litha-bean ${cls}">
      <ellipse rx="11" ry="7.5" fill="url(#litha-bean-grad)"/>
      <path d="M-8 1 Q-2 -4 8 -1" stroke="#2a160c" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    </g></g>`;

export const MACHINE_SVG = `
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
    </radialGradient>
    <clipPath id="${CUP_CLIP_ID}">
      <path d="M134 268 L139 318 Q160 326 181 318 L186 268 Z"/>
    </clipPath>
  </defs>

  <!-- floating beans (like the litha-espresso.fr hero) -->
  ${bean(52, 70, -25, 'b1')}
  ${bean(276, 120, 30, 'b2')}
  ${bean(40, 230, 15, 'b3')}
  ${bean(284, 268, -40, 'b4')}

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
      <ellipse cx="145" cy="44" rx="6" ry="4" transform="rotate(-15 145 44)"/><ellipse cx="174" cy="44" rx="6" ry="4"/>
    </g>
    <!-- body -->
    <rect x="84" y="62" width="152" height="282" rx="10" fill="url(#litha-body-grad)" stroke="#d3ccc0" stroke-width="2"/>
    <!-- black front -->
    <rect x="112" y="74" width="96" height="262" rx="8" fill="#151515"/>
    <!-- touchscreen -->
    <rect x="126" y="88" width="68" height="78" rx="5" fill="var(--litha-primary, #006638)"/>
    <rect x="130" y="92" width="60" height="70" rx="3" fill="none" stroke="#ffffff" stroke-opacity="0.25"/>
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
    <path d="M126 327 H194" stroke="#444" stroke-width="2" stroke-dasharray="4 3"/>
    <!-- counter -->
    <rect x="66" y="344" width="188" height="10" rx="5" fill="#1b1b1b" opacity="0.85"/>
  </g>

  <!-- coffee stream (two spouts) -->
  <g class="litha-stream">
    <path class="litha-stream-line" d="M155 223 V 320" stroke="url(#litha-coffee-grad)" stroke-width="3.5" stroke-linecap="round"/>
    <path class="litha-stream-line" d="M165 223 V 320" stroke="url(#litha-coffee-grad)" stroke-width="3.5" stroke-linecap="round"/>
  </g>

  <!-- cup -->
  <g class="litha-cup">
    <ellipse cx="160" cy="321" rx="34" ry="4" fill="#efe7da"/>
    <path d="M134 268 L139 318 Q160 326 181 318 L186 268 Z" fill="#fbf8f3" stroke="#d8cdbd" stroke-width="2"/>
    <path d="M185 276 q15 2 12 15 q-3 10 -15 7" fill="none" stroke="#fbf8f3" stroke-width="6" stroke-linecap="round"/>
    <g clip-path="url(#${CUP_CLIP_ID})">
      <!-- moved down by (1 - --progress) * 56 in CSS: 0 = empty, 1 = full -->
      <g class="litha-liquid">
        <rect x="128" y="272" width="64" height="60" fill="url(#litha-coffee-grad)"/>
        <path class="litha-wave" d="M116 272 q8 -4 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 V 280 H 116 Z" fill="url(#litha-coffee-grad)"/>
      </g>
    </g>
    <circle cx="160" cy="300" r="6" fill="var(--litha-primary, #006638)" opacity="0.9"/>
    <!-- cappuccino foam -->
    <g class="litha-foam">
      <path d="M135 270 q6 -7 13 0 q6 -7 12 0 q6 -7 13 0 q6 -7 12 0 L185 270 Z" fill="#f6ead8"/>
      <circle class="litha-foam-bubble" cx="146" cy="264" r="2.5" fill="#fffaf2"/>
      <circle class="litha-foam-bubble" cx="160" cy="262" r="3" fill="#fffaf2"/>
      <circle class="litha-foam-bubble" cx="174" cy="264" r="2.5" fill="#fffaf2"/>
    </g>
  </g>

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
    <p class="made-with">Made with respect · Litha Espresso</p>
  </div>
</div>`;
}

export default MACHINE_SVG;

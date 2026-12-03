// DEV 2 — markup of the loader (SVG coffee machine in Litha Espresso colours).
// CONTRACT with litha-loader.js (keep these selectors):
//   [data-el="overlay"] [data-el="modal"] [data-el="stage"]
//   [data-el="message"] [data-el="progressbar"] [data-el="progresstext"]
//   [data-el="drinkbadge"] [data-el="progressfill"]
//   and an element with id="litha-title" (target of aria-labelledby).
// The JS drives the visuals only through: data-drink / data-mode / .is-pouring / .is-ready
// on the stage, .open + [hidden] on the overlay, and the CSS variables on :host
// (--progress 0..1, --litha-primary, --litha-accent, --litha-bg, --litha-text).

export const CUP_CLIP_ID = 'litha-cup-clip';

export const MACHINE_SVG = `
<svg class="litha-svg" viewBox="0 0 320 420" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="litha-body-grad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="var(--litha-primary, #006638)"/>
      <stop offset="1" stop-color="#165c2e"/>
    </linearGradient>
    <linearGradient id="litha-coffee-grad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="var(--litha-coffee-top, #6D4C41)"/>
      <stop offset="1" stop-color="var(--litha-coffee, #4E342E)"/>
    </linearGradient>
    <linearGradient id="litha-foam-grad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFF8EE"/>
      <stop offset="1" stop-color="#EADBC8"/>
    </linearGradient>
    <radialGradient id="litha-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="var(--litha-primary, #006638)" stop-opacity="0.18"/>
      <stop offset="1" stop-color="var(--litha-primary, #006638)" stop-opacity="0"/>
    </radialGradient>

    <!-- inside of the cup: the liquid is clipped to it -->
    <clipPath id="${CUP_CLIP_ID}">
      <path d="M104 296 L116 348 Q160 362 204 348 L216 296 Z"/>
    </clipPath>
  </defs>

  <!-- soft halo -->
  <circle cx="160" cy="210" r="148" fill="url(#litha-glow)"/>

  <!-- progress ring (driven by --progress) -->
  <g class="litha-ring">
    <circle class="litha-ring-bg" cx="160" cy="210" r="132"/>
    <circle class="litha-ring-value" cx="160" cy="210" r="132"/>
  </g>

  <!-- machine -->
  <g class="litha-machine">
    <rect x="70" y="40" width="180" height="240" rx="14"
          fill="url(#litha-body-grad)" stroke="#0d3f22" stroke-width="2"/>
    <rect x="92" y="60" width="136" height="114" rx="8" fill="#1C1712"/>
    <circle cx="160" cy="94" r="21" fill="var(--litha-accent, #D9A441)"/>
    <text x="160" y="100" text-anchor="middle" font-size="14" font-weight="700"
          fill="#1C1712" font-family="Georgia, serif">L</text>
    <circle class="litha-led" cx="160" cy="136" r="6" fill="#9be2b9"/>
    <rect x="146" y="174" width="28" height="24" rx="4" fill="#2A211A"/>
    <rect x="152" y="198" width="16" height="8" rx="2" fill="#1C1712"/>
    <rect x="90" y="280" width="140" height="12" rx="6" fill="#2A211A"/>
  </g>

  <!-- coffee stream -->
  <g class="litha-stream">
    <path class="litha-stream-line"
          d="M160 206 C 159 235, 161 265, 160 296"
          stroke="url(#litha-coffee-grad)" stroke-width="5"
          stroke-linecap="round" fill="none"/>
  </g>

  <!-- cup and liquid -->
  <g class="litha-cup">
    <ellipse cx="160" cy="354" rx="62" ry="11" fill="#EFE6D8" stroke="#D8CBB6"/>
    <path d="M104 296 L116 348 Q160 362 204 348 L216 296 Z"
          fill="#FBF6EE" stroke="#D8CBB6" stroke-width="2"/>
    <path d="M214 306 q26 4 20 26 q-5 18 -26 12"
          fill="none" stroke="#FBF6EE" stroke-width="9" stroke-linecap="round"/>

    <g clip-path="url(#${CUP_CLIP_ID})">
      <!-- moved down by (1 - --progress) * 64 in CSS: 0 = empty, 1 = full -->
      <g class="litha-liquid">
        <rect x="100" y="300" width="120" height="64" fill="url(#litha-coffee-grad)"/>
        <path class="litha-wave"
              d="M84 300 q14 -6 28 0 t28 0 t28 0 t28 0 t28 0 V 310 H 84 Z"
              fill="url(#litha-coffee-grad)" opacity="0.92"/>
      </g>
    </g>

    <!-- cappuccino foam (shown when ready) -->
    <g class="litha-foam">
      <path d="M106 298 q14 -12 27 0 q14 -12 27 0 q14 -12 27 0 q14 -12 27 0
               L214 298 L106 298 Z"
            fill="url(#litha-foam-grad)"/>
      <circle class="litha-foam-bubble" cx="130" cy="293" r="4" fill="#FFF8EE"/>
      <circle class="litha-foam-bubble" cx="160" cy="290" r="5" fill="#FFF8EE"/>
      <circle class="litha-foam-bubble" cx="190" cy="293" r="4" fill="#FFF8EE"/>
    </g>
  </g>

  <!-- steam -->
  <g class="litha-steam">
    <path class="litha-steam-path st1" d="M140 280 q-7 -16 0 -30 q7 -14 0 -28"/>
    <path class="litha-steam-path st2" d="M160 276 q7 -18 0 -34 q-7 -16 0 -32"/>
    <path class="litha-steam-path st3" d="M180 280 q-7 -16 0 -30 q7 -14 0 -28"/>
  </g>

  <!-- decorative beans -->
  <g class="litha-beans">
    <g transform="translate(52 120)"><g class="litha-bean b1">
      <ellipse rx="8.5" ry="5.5" fill="var(--litha-coffee, #4E342E)"/>
      <path d="M-6.5 0 Q0 -3.5 6.5 0" stroke="#2E1E18" stroke-width="1.5" fill="none"/>
    </g></g>
    <g transform="translate(268 150)"><g class="litha-bean b2">
      <ellipse rx="8.5" ry="5.5" fill="var(--litha-coffee, #4E342E)"/>
      <path d="M-6.5 0 Q0 -3.5 6.5 0" stroke="#2E1E18" stroke-width="1.5" fill="none"/>
    </g></g>
    <g transform="translate(56 250)"><g class="litha-bean b3">
      <ellipse rx="8" ry="5" fill="var(--litha-coffee, #4E342E)"/>
      <path d="M-6 0 Q0 -3 6 0" stroke="#2E1E18" stroke-width="1.4" fill="none"/>
    </g></g>
    <g transform="translate(264 260)"><g class="litha-bean b4">
      <ellipse rx="8" ry="5" fill="var(--litha-coffee, #4E342E)"/>
      <path d="M-6 0 Q0 -3 6 0" stroke="#2E1E18" stroke-width="1.4" fill="none"/>
    </g></g>
  </g>
</svg>
`;

export function getTemplate() {
  return `
<div class="overlay" data-el="overlay" hidden>
  <div class="modal" data-el="modal" role="dialog" aria-modal="true" aria-labelledby="litha-title" tabindex="-1">
    <div class="modal-top">
      <h2 id="litha-title" class="title">Votre café se prépare</h2>
      <span class="drink-badge" data-el="drinkbadge">Espresso</span>
    </div>
    <div class="machine-stage" data-el="stage" data-drink="espresso" data-mode="indeterminate">
      ${MACHINE_SVG}
    </div>
    <p class="message" data-el="message" aria-live="polite"></p>
    <div class="progress-bar" data-el="progressbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="Préparation du café">
      <div class="progress-fill" data-el="progressfill"></div>
    </div>
    <span class="progress-text" data-el="progresstext" aria-hidden="true"></span>
  </div>
</div>`;
}

export default MACHINE_SVG;

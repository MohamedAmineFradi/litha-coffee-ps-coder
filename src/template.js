// DEV 2 — markup of the loader (SVG coffee machine in Litha Espresso colours).
// CONTRACT with litha-loader.js (keep these selectors):
//   [data-el="overlay"] [data-el="modal"] [data-el="stage"]
//   [data-el="message"] [data-el="progressbar"] [data-el="progresstext"]
//   and an element with id="litha-title" (target of aria-labelledby).
// The JS drives the visuals only through: data-drink / data-mode / .is-pouring / .is-ready
// on the stage, .open + [hidden] on the overlay, and the CSS variables on :host.

export function getTemplate() {
  return `
<div class="litha-overlay" data-el="overlay" hidden>
  <div class="litha-modal" data-el="modal" role="dialog" aria-modal="true" aria-labelledby="litha-title" tabindex="-1">
    <h2 id="litha-title" class="litha-title">Votre café se prépare</h2>

    <div class="litha-stage" data-el="stage" data-drink="espresso" data-mode="indeterminate">
      <svg class="litha-svg" viewBox="0 0 200 230" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id="litha-cup-clip">
            <path d="M72 150 h56 l-6 62 a6 6 0 0 1 -6 5 h-32 a6 6 0 0 1 -6 -5 z" />
          </clipPath>
        </defs>

        <!-- machine body -->
        <rect class="litha-body" x="30" y="10" width="140" height="120" rx="14" />
        <rect class="litha-panel" x="48" y="26" width="104" height="30" rx="6" />
        <text class="litha-brand" x="100" y="46" text-anchor="middle">LITHA</text>
        <circle class="litha-light" cx="140" cy="76" r="5" />
        <!-- group head + spout -->
        <rect class="litha-head" x="80" y="118" width="40" height="16" rx="4" />
        <rect class="litha-spout" x="95" y="134" width="10" height="8" rx="2" />
        <!-- drip tray -->
        <rect class="litha-tray" x="40" y="218" width="120" height="8" rx="4" />

        <!-- coffee stream -->
        <rect class="litha-stream" x="98" y="142" width="4" height="70" rx="2" />

        <!-- cup content -->
        <g clip-path="url(#litha-cup-clip)">
          <rect class="litha-coffee" x="66" y="150" width="68" height="67" />
          <rect class="litha-foam" x="66" y="150" width="68" height="10" />
        </g>
        <!-- glass -->
        <path class="litha-cup" d="M72 150 h56 l-6 62 a6 6 0 0 1 -6 5 h-32 a6 6 0 0 1 -6 -5 z" />

        <!-- steam (shown when ready) -->
        <g class="litha-steam">
          <path d="M88 140 q-6 -10 0 -20 q6 -10 0 -20" />
          <path d="M112 140 q-6 -10 0 -20 q6 -10 0 -20" />
        </g>
      </svg>
    </div>

    <p class="litha-message" data-el="message" aria-live="polite"></p>

    <div class="litha-progress" data-el="progressbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="Préparation du café">
      <div class="litha-progress-fill"></div>
    </div>
    <span class="litha-progresstext" data-el="progresstext" aria-hidden="true"></span>
  </div>
</div>`;
}

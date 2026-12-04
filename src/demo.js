import { LithaLoader } from './index.js';
import { LOGO_SVG } from './logo.js';

const $ = (id) => document.getElementById(id);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelector('.brand').innerHTML = LOGO_SVG;

const MENU = [
  { k: 'ristretto',  name: 'Ristretto',    vol: '25 ml',  beans: 5, desc: 'Court et intense' },
  { k: 'espresso',   name: 'Espresso',     vol: '40 ml',  beans: 4, desc: 'Le grand classique' },
  { k: 'lungo',      name: 'Café long',    vol: '110 ml', beans: 3, desc: 'Long et tout en douceur' },
  { k: 'latte',      name: 'Café au lait', vol: '200 ml', beans: 2, desc: 'Lait onctueux' },
  { k: 'cappuccino', name: 'Cappuccino',   vol: '150 ml', beans: 3, desc: 'Mousse de lait veloutée' },
];
let drink = 'espresso';

const cup = (k) => `<span class="cup" data-k="${k}" aria-hidden="true"><i class="saucer"></i><i class="handle"></i><i class="body"><b></b></i></span>`;

// counter cups and menu cards are generated from the same data, so they stay in sync
$('cups').innerHTML = MENU.map((m) =>
  `<button type="button" class="cup-btn" data-k="${m.k}" aria-label="${m.name}" aria-pressed="${m.k === drink}">${cup(m.k)}<span class="tag">${m.name}</span></button>`).join('');
$('board').insertAdjacentHTML('beforeend', MENU.map((m) =>
  `<label class="drink"><input type="radio" name="drink" value="${m.k}"${m.k === drink ? ' checked' : ''} />
    <span class="d-name">${m.name}</span>${cup(m.k)}<span class="d-vol">${m.vol}</span>
    <span class="d-beans" role="img" aria-label="Intensité ${m.beans} sur 5">${'●'.repeat(m.beans)}${'○'.repeat(5 - m.beans)}</span>
    <span class="d-desc">${m.desc}</span></label>`).join(''));

const hero = $('hero-loader');
hero.configure({ sound: false, messages: ['Mouture des grains…', 'Extraction en cours…', 'Le café coule, pas le site…'], readyMessage: 'Café prêt ☕' });

function setDrink(k) {
  drink = k;
  document.querySelectorAll('.cup-btn').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === k));
  document.querySelector(`input[name="drink"][value="${k}"]`).checked = true;
  hero.configure({ drink: k });
  updateSnippet();
}
$('cups').addEventListener('click', (e) => { const b = e.target.closest('.cup-btn'); if (b) setDrink(b.dataset.k); });
$('board').addEventListener('change', (e) => { if (e.target.name === 'drink') setDrink(e.target.value); });

const getOptions = () => ({ drink, sound: $('sound').checked, colors: { primary: $('color-primary').value, accent: $('color-accent').value } });

function updateSnippet() {
  const { sound, colors } = getOptions();
  $('code-preview').textContent = [
    `import { LithaLoader } from 'litha-coffee-ps-coder';`, ``,
    `const loader = new LithaLoader({`, `  drink: '${drink}',`, `  sound: ${sound},`,
    `  colors: { primary: '${colors.primary}', accent: '${colors.accent}' },`, `});`, ``,
    `loader.start();`, `loader.setProgress(65);`, `await loader.stop();`,
  ].join('\n');
}
['sound', 'color-primary', 'color-accent'].forEach((id) => { $(id).addEventListener('input', updateSnippet); $(id).addEventListener('change', updateSnippet); });
updateSnippet();

$('btn-copy').addEventListener('click', async () => {
  const btn = $('btn-copy');
  try {
    await navigator.clipboard.writeText($('code-preview').textContent);
    const orig = btn.innerHTML;
    btn.innerHTML = btn.innerHTML.replace('Copier le code','Copié ✓');
    setTimeout(() => { btn.innerHTML = orig; }, 1800);
  } catch {
    setStatus('Copie impossible ici : sélectionnez le code à la main.', 'error');
  }
});

// npm install copy button
$('copy-install-btn').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('install-cmd').textContent);
    const btn = $('copy-install-btn');
    const orig = btn.innerHTML;
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:14px;height:14px;vertical-align:middle;margin-right:4px"><path d="M20 6L9 17l-5-5"/></svg>Copié !';
    setTimeout(() => { btn.innerHTML = orig; }, 1800);
  } catch {}
});

// the hero machine keeps pouring the selected drink
async function heroLoop() {
  while (true) {
    if (document.hidden) { await wait(500); continue; }
    hero.start();
    for (let p = 0; p <= 100 && !document.hidden; p += 2) { hero.setProgress(p); await wait(55); }
    await wait(300);
    await hero.stop();
  }
}
if (!reduced) heroLoop();

// Live status helper
function setStatus(msg, state = '') {
  const box = $('atelier-status');
  const dot = $('status-dot');
  $('log').textContent = msg;
  box.className = 'atelier-status' + (state ? ' is-' + state : '');
}

// Guard: only one workshop demo at a time — prevents sound overlap
let demoRunning = false;

async function run(steps, delay, msgStart, msgEnd, triggerBtn) {
  if (demoRunning) return;          // block concurrent demos
  demoRunning = true;
  if (triggerBtn) triggerBtn.classList.add('is-loading');
  setStatus(msgStart, 'running');

  // Mute the hero loop for the duration of the demo to avoid sound collision
  hero.configure({ sound: false });

  try {
    const loader = new LithaLoader(getOptions()).start();
    if (steps) {
      for (let p = 0; p <= 100; p += steps) { loader.setProgress(p); await wait(delay); }
    } else {
      await wait(delay);
    }
    await loader.stop();
    loader.destroy();
    setStatus(msgEnd, 'done');
  } catch (err) {
    setStatus('Erreur : ' + err.message, 'error');
  } finally {
    if (triggerBtn) triggerBtn.classList.remove('is-loading');
    demoRunning = false;
    // Hero stays sound:false — it was always muted, no need to restore
  }
}
$('btn-indet').addEventListener('click', (e) => run(0, 3000, 'Extraction en cours…', 'Café prêt.', e.currentTarget));
$('btn-auto').addEventListener('click',  (e) => run(5, 110,  'Chargement en cours…', 'Chargement terminé.', e.currentTarget));
$('hero-cta').addEventListener('click',  (e) => run(4, 70,   'Pause-café en cours…', 'Café prêt.', e.currentTarget));

function fallbackResponse() {
  const encoded = new TextEncoder().encode(JSON.stringify({ items: Array.from({ length: 24 }, (_, i) => i + 1) }));
  const size = Math.ceil(encoded.length / 6);
  const stream = new ReadableStream({ async start(c) { for (let i = 0; i < encoded.length; i += size) { c.enqueue(encoded.slice(i, i + size)); await wait(140); } c.close(); } });
  return new Response(stream, { status: 200, headers: { 'Content-Type': 'application/json', 'Content-Length': String(encoded.byteLength) } });
}
$('btn-fetch').addEventListener('click', async (e) => {
  if (demoRunning) return;
  demoRunning = true;
  const btn = e.currentTarget;
  btn.classList.add('is-loading');
  setStatus('Chargement en cours…', 'running');
  hero.configure({ sound: false });
  try {
    const res = await LithaLoader.wrap(fetch('https://jsonplaceholder.typicode.com/photos').catch(fallbackResponse), getOptions());
    await res.json();
    setStatus('Chargement terminé.', 'done');
  } catch (err) {
    setStatus(`Erreur : ${err.message}`, 'error');
  } finally {
    btn.classList.remove('is-loading');
    demoRunning = false;
  }
});

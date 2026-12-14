// Rondleiding door de app (tour.json via /api/tour). Een stap wijst een onderdeel aan: de rest wordt donker en wazig, Buzz vliegt ernaartoe.
// Veiligheid: zolang de rondleiding loopt doet geen toets en geen controller iets met de drone (web/tourguard.js, gui/gamepad.py).
// Alle tekst gaat via textContent. Een klik-stap laat alleen klikken op doelen van de witte lijst (tabbladen).
import * as G from './tourguard.js';
import { sfx } from './sfx.js';
import { padSource, drawPad, demoParts, describe, paint } from './tour-pad.js';

const $ = id => document.getElementById(id);
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let C = null;              // { send, isFlying, getState, padInfo }
let cfg = null;            // { tours, doelen, wit, state }
let run = null;            // lopende rondleiding
let schema = null;

function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'class') el.className = v; else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (v !== false && v != null) el.setAttribute(k, v);
  }
  for (const kid of kids.flat()) if (kid != null) el.append(kid);
  return el;
}

async function saveState(tour, status) {
  if (cfg) { if (status) cfg.state[tour] = status; else delete cfg.state[tour]; }
  try { await fetch('/api/tour', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tour, status }) }); } catch (e) { /* keuze niet bewaard: dan vraagt hij het later opnieuw */ }
}

// ---------------------------------------------------------------- kaart (uitnodiging, melding)
let card = null;
function closeCard() { if (card) { card.remove(); card = null; } }
function showCard(title, text, buttons) {
  closeCard();
  card = h('div', { class: 'tour-balloon fixed-center', role: 'dialog', 'aria-label': title },
    h('h3', {}, title), h('p', {}, text),
    h('div', { class: 'tour-bar' }, buttons.map(([label, fn, primary]) =>
      h('button', { class: 'btn btn-sm' + (primary ? ' btn-primary' : ''), onclick: () => { closeCard(); fn(); } }, label))));
  document.body.append(card);
  card.querySelector('button')?.focus();
}

function invite(name) {
  const t = cfg.tours[name];
  showCard(t.titel, t.uitnodiging, [
    ['Ja, laat maar zien', () => start(name), true],
    ['Nee, ik weet het al', () => saveState(name, 'overgeslagen')],
    ['Later', () => {}]]);
}

// ---------------------------------------------------------------- starten en stoppen
export function start(name) {
  if (run) return;
  cleanupFinale();
  const t = cfg?.tours?.[name];
  if (!t || !Array.isArray(t.stappen) || !t.stappen.length) return;
  if (C.isFlying()) { showCard('Even wachten', 'Er vliegt een drone. De rondleiding start pas als alle drones op de grond staan.', [['OK', () => {}, true]]); return; }
  closeCard();
  $('settings')?.classList.add('hidden');
  const lesOpen = $('les-open')?.getAttribute('aria-expanded') === 'true';
  run = { name, t, i: 0, lesOpen, steps: t.stappen.map(s => (s.soort === 'klik' && !cfg.wit.includes(s.doel)) ? { ...s, soort: 'kijk' } : s), timers: [], offs: [], buzzUsed: false };
  try {
    G.begin();
    C.send({ type: 'tour', active: true });
    document.body.dataset.tour = '1';
    document.body.dataset.tourName = name;
    buildChrome();
    const key = e => onKey(e);
    window.addEventListener('keydown', key, true); run.offs.push(() => window.removeEventListener('keydown', key, true));
    const rl = () => layout(); window.addEventListener('resize', rl); run.offs.push(() => window.removeEventListener('resize', rl));
    run.timers.push(setInterval(tick, 150));
    show(0);
  } catch (e) { console.error('Rondleiding:', e); stop('fout'); }
}

function teardown(endEvent = true) {
  const r = run; run = null;
  if (!r) return;
  try { r.timers.forEach(clearInterval); r.timers.forEach(clearTimeout); r.offs.forEach(f => { try { f(); } catch (e) { /* opruimen gaat door */ } }); } catch (e) { /* idem */ }
  try { r.nodes?.forEach(n => n.remove()); } catch (e) { /* idem */ }
  if (r.openedSettings) $('settings')?.classList.add('hidden');
  if (!r.lesOpen && $('les-open')?.getAttribute('aria-expanded') === 'true') $('les-open').click();      // het Les-paneel dat de rondleiding opende, gaat weer dicht
  delete document.body.dataset.tour; delete document.body.dataset.tourName;
  G.end();                                                       // de besturing blijft dicht tot alle sticks en toetsen los zijn
  try { C.send({ type: 'tour', active: false }); } catch (e) { /* de server houdt zijn eigen controller dicht tot alles los is */ }
  if (endEvent) window.dispatchEvent(new CustomEvent('cf-tour-end', { detail: { reduced: reduced() } }));
}

// ---------------------------------------------------------------- slot
// Klaar: Buzz vliegt een grote cirkel en de laag wordt weggeveegd met een masker dat meedraait met zijn pad.
// Zonder Buzz, bij weinig beweging of bij stoppen halverwege: een rustige fade. De laag is tijdens het slot al niet meer klikbaar
// en een noodtimer haalt hem hoe dan ook weg.
let finale = null;
function cleanupFinale() {
  const f = finale; finale = null;
  if (!f) return;
  f.timers.forEach(t => { clearTimeout(t); clearInterval(t); cancelAnimationFrame(t); });
  f.dim.remove();
  window.dispatchEvent(new CustomEvent('cf-tour-end', { detail: { reduced: reduced() } }));
  if (f.klaar) sfx.play('tour_klaar');
}
function startFinale(dim, klaar) {
  cleanupFinale();
  dim.style.pointerEvents = 'none'; dim.style.clipPath = 'none';
  const f = finale = { dim, klaar, timers: [] };
  let ms = 0;
  if (klaar && !reduced()) {
    const cx = innerWidth / 2, cy = innerHeight / 2, rad = Math.max(60, Math.min(innerWidth, innerHeight) * 0.32), n = 9, leg = 420;
    const points = Array.from({ length: n }, (_, k) => { const a = (k / (n - 1)) * 2 * Math.PI; return { x: Math.round(cx + rad * Math.sin(a)), y: Math.round(cy - rad * Math.cos(a)) }; });
    const detail = { points, ms: leg, handled: false };
    window.dispatchEvent(new CustomEvent('cf-tour-finale', { detail }));
    if (detail.handled) {
      sfx.play('tour_zoem');
      const t0 = performance.now() + leg, dur = leg * (n - 1);          // eerst vliegt Buzz naar de bovenkant, dan begint de cirkel
      const frame = () => {
        if (finale !== f) return;
        const a = Math.max(0, Math.min(360, ((performance.now() - t0) / dur) * 360));
        const m = `conic-gradient(from 0deg at 50% 50%, transparent 0deg ${a}deg, #000 ${a}deg 360deg)`;
        dim.style.maskImage = m; dim.style.webkitMaskImage = m;
        if (a < 360) f.timers.push(requestAnimationFrame(frame));
      };
      f.timers.push(requestAnimationFrame(frame));
      ms = leg + dur + 250;
    }
  }
  if (!ms) {                                                            // fade
    dim.style.transition = reduced() ? 'none' : 'opacity .5s ease';
    requestAnimationFrame(() => { dim.style.opacity = '0'; });
    ms = reduced() ? 50 : 550;
  }
  f.timers.push(setTimeout(cleanupFinale, ms));
  f.timers.push(setTimeout(cleanupFinale, ms + 2500));                 // noodtimer
}

export function stop(reden) {
  const r = run;
  if (!r) return;
  const name = r.name, klaar = reden === 'klaar';
  const dim = r.dim;
  r.nodes = (r.nodes || []).filter(n => n !== dim);                   // de laag blijft nog even staan voor het slot
  teardown(false);
  try { startFinale(dim, klaar); } catch (e) { dim.remove(); window.dispatchEvent(new CustomEvent('cf-tour-end', { detail: {} })); }
  saveState(name, klaar ? 'gedaan' : 'overgeslagen');
  if (reden === 'drone') showCard('Rondleiding gestopt', 'Er vliegt een drone, dus de rondleiding is gestopt. Je kunt hem later opnieuw starten via Instellingen.', [['OK', () => {}, true]]);
  if (klaar && r.t.daarna && cfg.tours[r.t.daarna]) {
    const next = r.t.daarna;
    showCard(r.t.slot_titel || 'Klaar', r.t.daarna_vraag || r.t.slot_tekst, [['Ja, graag', () => start(next), true], ['Nee, bedankt', () => {}]]);
  } else if (klaar) showCard(r.t.slot_titel || 'Klaar', r.t.slot_tekst || '', [['OK', () => {}, true]]);
}

// ---------------------------------------------------------------- scherm opbouwen
function buildChrome() {
  const dim = h('div', { class: 'tour-dim' });
  const ring = h('div', { class: 'tour-ring' });
  const shield = h('div', { class: 'tour-shield' });
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'tour-line');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); svg.append(path);
  const balloon = h('div', { class: 'tour-balloon', role: 'dialog', 'aria-live': 'polite' });
  run.dim = dim; run.ring = ring; run.shield = shield; run.path = path; run.balloon = balloon;
  run.nodes = [dim, ring, shield, svg, balloon];
  run.nodes.forEach(n => document.body.append(n));
}

// Een doel is een selector, of "selector => .x": het omhullende .x van dat onderdeel (bijvoorbeeld de hele instellingengroep)
const resolve = sel => {
  if (!sel) return null;
  const [a, b] = sel.split(' => ');
  const el = document.querySelector(a);
  return el && b ? el.closest(b) : el;
};
const rectOf = sel => {
  const el = typeof sel === 'string' ? resolve(sel) : sel;
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return r.width > 2 && r.height > 2 && getComputedStyle(el).visibility !== 'hidden' ? r : null;
};
const inside = (a, b) => a.left >= b.left - 1 && a.right <= b.right + 1 && a.top >= b.top - 1 && a.bottom <= b.bottom + 1;
const rrect = (r, pad, rad) => { const x = r.left - pad, y = r.top - pad, w = r.width + 2 * pad, ht = r.height + 2 * pad;
  return `M${x + rad} ${y}h${w - 2 * rad}a${rad} ${rad} 0 0 1 ${rad} ${rad}v${ht - 2 * rad}a${rad} ${rad} 0 0 1 -${rad} ${rad}h-${w - 2 * rad}a${rad} ${rad} 0 0 1 -${rad} -${rad}v-${ht - 2 * rad}a${rad} ${rad} 0 0 1 ${rad} -${rad}Z`; };

// Uitsparingen: het doel, en altijd de Noodstop en de accuband (blijven helder en klikbaar)
function layout() {
  if (!run || !run.balloon) return;
  const s = run.steps[run.i];
  const target = rectOf(cfg.doelen[s.doel]);
  const holes = [];
  const add = r => { if (r && !holes.some(o => inside(r, o))) holes.push(r); };
  add(target); add(rectOf('#emergency')); add(rectOf('#accu-warn:not(.hidden)'));
  const keep = holes.filter(r => !holes.some(o => o !== r && inside(r, o) && !inside(o, r)));
  const W = innerWidth, H = innerHeight;
  const d = `M0 0H${W}V${H}H0Z` + keep.map(r => rrect(r, 4, 8)).join('');
  run.dim.style.clipPath = `path(evenodd, "${d}")`;
  const s2 = run.shield.style, r2 = run.ring.style;
  if (target) {
    r2.display = ''; r2.left = target.left - 4 + 'px'; r2.top = target.top - 4 + 'px'; r2.width = target.width + 8 + 'px'; r2.height = target.height + 8 + 'px';
    const open = s.soort === 'klik' || s.doel === 'noodstop';       // klikken mag alleen op de witte lijst; de Noodstop blijft altijd werken
    s2.display = open ? 'none' : ''; s2.left = target.left + 'px'; s2.top = target.top + 'px'; s2.width = target.width + 'px'; s2.height = target.height + 'px';
    // het schild over het doel laat de Noodstop en de accuband vrij, ook als die binnen het doel liggen (zoals in de bovenbalk)
    const free = [rectOf('#emergency'), rectOf('#accu-warn:not(.hidden)')].filter(Boolean)
      .map(r => ({ left: r.left - target.left, top: r.top - target.top, width: r.width, height: r.height, right: r.right - target.left, bottom: r.bottom - target.top }));
    s2.clipPath = free.length ? `path(evenodd, "M0 0H${target.width}V${target.height}H0Z${free.map(r => rrect(r, 0, 0.01)).join('')}")` : '';
  } else { r2.display = 'none'; s2.display = 'none'; }
  placeBalloon(s, target);
}

function placeBalloon(s, target) {
  const b = run.balloon, W = innerWidth, H = innerHeight, m = 12;
  b.classList.toggle('fixed-center', !target);
  if (!target) { b.style.left = b.style.top = ''; run.path.setAttribute('d', ''); moveBuzz(b.getBoundingClientRect()); return; }
  b.style.left = '0px'; b.style.top = '0px';
  const bw = b.offsetWidth, bh = b.offsetHeight;
  let x, y, pos = s.positie;
  const room = { onder: H - target.bottom, boven: target.top, rechts: W - target.right, links: target.left };
  if (!(pos in room) || room[pos] < (pos === 'links' || pos === 'rechts' ? bw : bh) + 20) pos = Object.entries(room).sort((p, q) => q[1] - p[1])[0][0];
  if (pos === 'onder') { x = target.left + target.width / 2 - bw / 2; y = target.bottom + 28; }
  else if (pos === 'boven') { x = target.left + target.width / 2 - bw / 2; y = target.top - bh - 28; }
  else if (pos === 'rechts') { x = target.right + 28; y = target.top + target.height / 2 - bh / 2; }
  else { x = target.left - bw - 28; y = target.top + target.height / 2 - bh / 2; }
  x = Math.max(m, Math.min(W - bw - m, x)); y = Math.max(m, Math.min(H - bh - m, y));
  b.style.left = x + 'px'; b.style.top = y + 'px';
  const bx = Math.max(x, Math.min(x + bw, target.left + target.width / 2)), by = y + bh / 2 < target.top ? y + bh : y > target.bottom ? y : Math.max(y, Math.min(y + bh, target.top + target.height / 2));
  const tx = Math.max(target.left, Math.min(target.right, bx)), ty = by <= target.top ? target.top : by >= target.bottom ? target.bottom : by;
  run.path.setAttribute('d', `M${bx} ${by}L${tx} ${ty}`);
  moveBuzz(b.getBoundingClientRect());
}

// Buzz vliegt naast de ballon (alleen als Buzz er is en bewegen mag); anders is er alleen de ballon
function moveBuzz(br) {
  if (!run || reduced()) return;
  const left = br.left > 110;
  const detail = { x: Math.round(left ? br.left - 70 : br.right + 70), y: Math.round(Math.min(innerHeight - 90, Math.max(110, br.top + Math.min(br.height / 2, 80)))), handled: false };
  const key = detail.x + ',' + detail.y;
  if (run.buzzKey === key) return;
  run.buzzKey = key;
  window.dispatchEvent(new CustomEvent('cf-tour-buzz', { detail }));
  run.buzzUsed = run.buzzUsed || detail.handled;
}

// ---------------------------------------------------------------- stappen
function fill(text) {
  const src = run.pad;
  return String(text).replace('{noodstop}', (src && src.emergency) || 'De noodstopknop');
}

function show(i, dir = 1) {
  if (!run) return;
  run.i = Math.max(0, Math.min(run.steps.length - 1, i));
  run.buzzKey = '';
  run.clickOff?.(); run.clickOff = null;
  run.padTimers?.forEach(clearInterval); run.padTimers = [];
  const s = run.steps[run.i], b = run.balloon;
  const last = run.i === run.steps.length - 1;
  run.dir = dir;
  if (!run.first) run.first = true; else sfx.play('tour_stap');
  run.shownAt = performance.now();
  const modal = $('settings');
  const isOpen = modal && !modal.classList.contains('hidden');
  if (s.open === 'settings') { run.openedSettings = true; if (!isOpen) $('open-settings')?.click(); }
  else if (isOpen && run.openedSettings) modal.classList.add('hidden');       // de instellingen horen alleen bij hun eigen stappen
  b.style.visibility = s.optioneel ? 'hidden' : '';       // een optioneel onderdeel is er misschien niet: dan slaan we de stap over
  const bar = h('div', { class: 'tour-bar' }, h('span', { class: 'tour-count' }, `Stap ${run.i + 1} van ${run.steps.length}`));
  const prev = h('button', { class: 'btn btn-sm', onclick: () => show(run.i - 1, -1) }, 'Terug'); prev.disabled = run.i === 0;
  const next = h('button', { class: 'btn btn-sm btn-primary', onclick: () => last ? stop('klaar') : show(run.i + 1) }, last ? 'Klaar' : 'Volgende');
  const quit = h('button', { class: 'btn btn-ghost btn-sm', onclick: () => stop('gestopt') }, 'Stoppen');
  run.pad = run.name === 'controller' ? padSource({ getState: C.getState, schema, padInfo: C.padInfo }) : null;
  const body = [h('h3', {}, s.titel), h('p', { class: 'tour-text' }, fill(s.tekst))];
  if (s.punten) body.push(h('ul', { class: 'tour-list' }, s.punten.map(x => h('li', {}, h('strong', {}, x.naam + ': '), x.uitleg))));
  b.classList.toggle('wide', ['demo', 'oefen', 'wacht'].includes(s.soort));
  if (s.soort === 'klik') {
    body.push(h('p', { class: 'tour-note' }, 'Klik zelf op het gemarkeerde onderdeel om verder te gaan.'));
    next.textContent = 'Overslaan';
    const el = resolve(cfg.doelen[s.doel]);
    if (el) { const f = () => run && setTimeout(() => run && run.steps[run.i] === s && (last ? stop('klaar') : show(run.i + 1)), 350); el.addEventListener('click', f, { once: true }); run.clickOff = () => el.removeEventListener('click', f); }
  }
  if (s.soort === 'bevestig') { bar.append(prev, quit, h('button', { class: 'btn btn-sm btn-primary', onclick: () => show(run.i + 1) }, s.knop || 'Ja')); }
  else if (s.soort === 'wacht') {
    const st = h('p', { class: 'tour-note', role: 'status' }, 'Zoeken naar een controller…'); body.push(st); run.status = st;
    bar.append(prev, quit, next); next.textContent = 'Overslaan';
  } else { bar.append(prev, quit, next); }
  if (s.soort === 'demo' || s.soort === 'oefen') padStep(s, body);
  b.replaceChildren(...body, bar);
  window.dispatchEvent(new CustomEvent('cf-tour-step', { detail: { id: s.id } }));
  layout();
  next.focus?.();
}

function padStep(s, body) {
  const src = run.pad;
  if (!src || !src.found) { body.push(h('p', { class: 'tour-warn' }, 'Geen controller gevonden. Sluit hem aan, of ga verder met Overslaan.')); return; }
  const list = h('p', { class: 'tour-caption', role: 'status' }, '');
  const svg = src.standard ? drawPad() : null;
  if (svg) body.push(svg);
  if (!svg) {
    body.push(h('p', { class: 'tour-note' }, 'Deze controller heeft een andere indeling dan de standaard, dus er is geen tekening. Dit doet elk onderdeel:'));
    const ul = h('ul', { class: 'tour-list' }); Object.keys(src.info).forEach(p => ul.append(h('li', {}, describe(p, src.info)))); body.push(ul);
  }
  if (s.soort === 'demo') {
    body.push(list);
    const parts = demoParts(src);
    let n = 0;
    const step = () => { if (!run) return; const p = parts[n % Math.max(1, parts.length)]; if (p) { list.textContent = describe(p, src.info); if (svg) paint(svg, null, p); } n++; };
    step();
    if (!reduced() && parts.length > 1) run.padTimers.push(setInterval(step, 2600));
    else if (parts.length > 1) { const nx = h('button', { class: 'btn btn-sm', onclick: step }, 'Volgend onderdeel'); body.push(nx); }
  } else {
    body.push(h('p', { class: 'tour-warn' }, 'Oefenmodus: de drone reageert niet.'), list);
    const tickPad = () => { if (!run) return; const live = src.live ? padSource({ getState: C.getState, schema, padInfo: C.padInfo }).live() : null; if (svg) paint(svg, live, null);
      const on = live ? [...live.on][0] : null; list.textContent = on ? describe(on, src.info) : 'Druk op een knop of beweeg een stick.'; };
    run.padTimers.push(setInterval(tickPad, 80)); tickPad();
  }
}

function tick() {
  if (!run) return;
  if (C.isFlying()) { stop('drone'); return; }
  layout();
  const s = run.steps[run.i];
  if (s && s.optioneel && run.balloon.style.visibility === 'hidden' && performance.now() - run.shownAt > 700) {
    if (rectOf(cfg.doelen[s.doel])) run.balloon.style.visibility = '';
    else if (run.dir < 0 && run.i === 0) run.balloon.style.visibility = '';
    else { const n = run.i + run.dir; if (n >= run.steps.length) stop('klaar'); else show(n, run.dir); return; }
  }
  if (s && s.soort === 'wacht' && run.status) {
    const src = padSource({ getState: C.getState, schema, padInfo: C.padInfo });
    if (src.found) {
      run.status.textContent = `Controller gevonden: ${src.name}`;
      if (!run.waiting) { run.waiting = true; run.timers.push(setTimeout(() => { run && (run.waiting = false); run && run.steps[run.i] === s && show(run.i + 1); }, 1200)); }
    }
  }
}

function onKey(e) {
  if (!run) return;
  if (e.key === 'Escape') { stop('gestopt'); return; }
  if (e.key === ' ') return;                              // Spatie = Noodstop, altijd (app.js)
  if (e.key === 'ArrowRight') { e.preventDefault(); const l = run.i === run.steps.length - 1; if (run.steps[run.i].soort !== 'bevestig' && run.steps[run.i].soort !== 'wacht') l ? stop('klaar') : show(run.i + 1); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); show(run.i - 1, -1); }
}

// ---------------------------------------------------------------- opstarten
export async function initTour(ctx) {
  C = ctx;
  try { cfg = await (await fetch('/api/tour')).json(); } catch (e) { return; }
  if (!cfg || !cfg.tours || typeof cfg.tours !== 'object') return;
  cfg.state = cfg.state || {}; cfg.wit = cfg.wit || [];
  try { schema = await (await fetch('/api/settings')).json(); } catch (e) { schema = null; }
  $('tour-start')?.addEventListener('click', () => start('basis'));
  $('tour-start-controller')?.addEventListener('click', () => start('controller'));
  if (cfg.tours.basis && !cfg.state.basis && location.pathname !== '/tutorial-lab' && !new URLSearchParams(location.search).has('geenrondleiding')) {
    setTimeout(() => { if (!run && !C.isFlying() && C.getState()) invite('basis'); }, 2500);
  }
}

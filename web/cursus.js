// Zijpaneel "Les": interactieve cursus uit cursus/<les>/les.json (zie gui/cursus.py, tools/maak_cursus.py).
// Een les start nooit motoren of een vlucht: dit scherm meet en toont alleen. Alle tekst gaat via textContent.
import { sfx } from './sfx.js';
const root = document.getElementById('les-panel');
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const VERBINDING = ['usb_detected', 'assigned_drone_connected', 'telemetry_received'];
const prevHold = {};
const popAt = {};          // stapnummer -> tijdstip waarop het vinkje groeit
let playedTick = false;    // hoogstens één verbindingsgeluid per tik
const MOVE_DEG = 5, HOLD_MS = 4000, DROP_MS = 1500, LIVE = ['connected', 'flying', 'mission', 'testing'];

let data = { lessen: [], events: {}, stable_s: 2, auto_next_s: 10 };
let progress = { sim: {}, hw: {} };
let sim = null;            // null tot de server de modus meldt: tot dan beoordelen we niets
let S = null;              // laatste state-bericht
let li = 0, si = 0;        // gekozen les en stap
let msg = '';              // korte melding onder de knoppen
const since = {}, lastTrue = {}, hist = [];
let dropSince = {}, doneAt = 0, stay = false, saveFail = false;

// ---------------------------------------------------------------- hulphints
// Duurt een stap te lang, dan helpt Buzz (vliegt naar een plek in de interface) of, zonder Buzz, het paneel zelf met een tip.
// Een hint start nooit motoren of een vlucht en wordt nergens bewaard. ?hintsnel=1 deelt de wachttijden door 6 (om te testen).
const HINT_DIV = new URLSearchParams(location.search).get('hintsnel') === '1' ? 6 : 1;
let hintT0 = 0, hintN = 0, hintHold = null, hintEl = null;

// vinkjes van een checklist (alleen in dit scherm)
const manual = new Set(); // in de simulatie met de hand afgevinkte stappen: die vervallen niet als de meting ontbreekt

// ---------------------------------------------------------------- hulp

function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, '');
    else if (v !== false && v != null) el.setAttribute(k, v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) el.append(k.nodeType ? k : document.createTextNode(String(k)));
  return el;
}

const mode = () => (sim ? 'sim' : 'hw');
const lesson = () => data.lessen[li];
const stepOf = (l, i) => l && l.steps[i];
const status = (l, s) => ((progress[mode()][l.lesson_id] || {})[s.id]) || null;
const handmatig = s => s.kind === 'checklist' || s.kind === 'veiligheid';
const settled = (l, s) => s.kind === 'uitleg' || !!status(l, s);

function inline(parent, text) {          // **vet** en `code`; de rest blijft gewone tekst
  for (const part of text.split(/(\*\*[^*]+\*\*|`[^`]+`)/)) {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) parent.append(h('strong', {}, part.slice(2, -2)));
    else if (part.startsWith('`') && part.endsWith('`') && part.length > 2) parent.append(h('code', {}, part.slice(1, -1)));
    else if (part) parent.append(document.createTextNode(part));
  }
}

function markdown(text) {
  const box = h('div', { class: 'cur-text' });
  let list = null, para = null;
  const end = () => { list = null; para = null; };
  for (const raw of text.split('\n')) {
    const line = raw.trimEnd();
    if (!line.trim()) { end(); continue; }
    if (/^-{3,}$/.test(line.trim())) { end(); box.append(h('hr', {})); continue; }       // losse --- = lijn
    if (/^\|[\s:|-]+\|?$/.test(line.trim())) continue;
    const head = line.match(/^#{1,6}\s+(.*)$/);
    const item = line.match(/^\s*(?:[-*]|\d+\.)\s+(.*)$/);
    if (head) { end(); const e = h('h4', {}); inline(e, head[1]); box.append(e); }
    else if (item) {
      if (!list) { list = h('ul', {}); box.append(list); para = null; }
      const li2 = h('li', {}); inline(li2, item[1].replace(/^\[[ x]\]\s*/, '')); list.append(li2);
    } else {
      if (!para) { para = h('p', {}); box.append(para); list = null; } else para.append(document.createElement('br'));
      inline(para, line.replace(/^>\s?/, '').replace(/^\|/, '').replace(/\|$/, '').replace(/\|/g, ' · '));
    }
  }
  return box;
}

const mediaUrl = (lesid, src) => `/cursus/${encodeURIComponent(lesid)}/${src.split('/').map(encodeURIComponent).join('/')}`;

// ---------------------------------------------------------------- metingen

function drone() {
  if (!S || !S.drones) return null;
  const all = Object.values(S.drones);
  return all.find(d => LIVE.includes(d.status)) || all[0] || null;
}

const age = d => (d && d.updated ? S.t - d.updated : Infinity);

// "Houd vast": een waarneming blijft HOLD_MS waar, zodat 2 s stabiel haalbaar is na bijvoorbeeld een kanteling.
function hold(key, raw) {
  const now = performance.now();
  if (raw) lastTrue[key] = now;
  return now - (lastTrue[key] || -1e9) < HOLD_MS;
}

function movement(d) {
  const now = performance.now();
  hist.push([now, d.roll, d.pitch]);
  while (hist.length && now - hist[0][0] > 3000) hist.shift();
  const span = i => Math.max(...hist.map(x => x[i])) - Math.min(...hist.map(x => x[i]));
  return hist.length > 3 && (span(1) >= MOVE_DEG || span(2) >= MOVE_DEG);
}

let estopBase = null;           // aantal noodstops toen de stap begon: alleen een nieuwe noodstop telt
function holds(name) {
  if (!S) return false;
  const d = drone();
  const live = !!d && LIVE.includes(d.status);
  const fresh = live && age(d) < 2;
  switch (name) {
    case 'usb_detected': return (S.radio_count || 0) >= 1;
    case 'assigned_drone_connected': return live;
    case 'telemetry_received': return fresh;
    case 'telemetry_changed': return hold(name, fresh && movement(d));
    case 'battery_read': return fresh && d.vbat > 0;
    case 'flow_deck_detected': return live && Array.isArray(d.decks) && d.decks.some(x => x.id === 'bcFlow2');
    case 'link_quality': return live && d.link != null;
    case 'emergency_pressed': return hold(name, (S.estop_n || 0) > (estopBase === null ? (estopBase = S.estop_n || 0) : estopBase));
    case 'controller_input': {
      const g = S.gamepad;
      const moved = !!g && (Object.values(g.buttons || {}).some(Boolean) || Object.values(g.axes || {}).some(v => Math.abs(v) > 0.2));
      return hold(name, moved);
    }
    default: return false;
  }
}

function meterValue(key) {
  const d = drone();
  const num = (v, n, u) => (v == null || !isFinite(v) ? '—' : `${v.toFixed(n)}${u}`);
  switch (key) {
    case 'radio_count': return S ? String(S.radio_count || 0) : '—';
    case 'status': return d ? d.status : 'geen drone';
    case 'vbat': return d ? num(d.vbat, 2, ' V') : '—';
    case 'link': return d && d.link != null ? `${Math.round(d.link)} %` : '—';
    case 'roll': return d ? num(d.roll, 1, '°') : '—';
    case 'pitch': return d ? num(d.pitch, 1, '°') : '—';
    case 'yaw': return d ? num(d.yaw, 1, '°') : '—';
    case 'decks': return d && Array.isArray(d.decks) ? (d.decks.map(x => x.id).join(', ') || 'geen') : '—';
    case 'telemetry_age': return d ? num(age(d), 1, ' s') : '—';
    default: return '—';
  }
}

const LABELS = { radio_count: 'Crazyradio', status: 'Drone', vbat: 'Accu', link: 'Link quality', roll: 'Roll', pitch: 'Pitch',
                 yaw: 'Yaw', decks: 'Decks', telemetry_age: 'Telemetry' };

// ---------------------------------------------------------------- voortgang

async function save(l, s, st) {
  const m = mode();
  const mine = (progress[m][l.lesson_id] = progress[m][l.lesson_id] || {});
  if (st) mine[s.id] = st; else delete mine[s.id];
  patch();                                              // meteen tonen; alleen de betreffende elementen
  try {
    const r = await fetch('/api/cursus/voortgang', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: m, lesson: l.lesson_id, step: s.id, status: st }) });
    const j = await r.json();
    saveFail = !j.ok;
  } catch (e) { saveFail = true; }
  patch();
}

function done(l, s) {
  stay = false; doneAt = performance.now();
  const p = save(l, s, 'gedaan');                       // de voortgang is meteen bijgewerkt, het opslaan volgt
  const i = l.steps.indexOf(s);
  if (!reducedMotion()) popAt[l.lesson_id + '/' + i] = performance.now();
  if (l.steps.every(x => settled(l, x))) { sfx.play('les_klaar'); finEffect(); }
  else sfx.play(handmatig(s) ? 'checklist_ok' : 'stap_klaar');
  return p;
}

function finEffect() {                                  // kort effect in het paneel als de les af is
  if (reducedMotion() || !root) return;
  root.classList.add('cur-fin');
  setTimeout(() => root.classList.remove('cur-fin'), 1400);
}

function go(n) {
  const l = lesson();
  if (!l || n < 0 || n >= l.steps.length) return;
  const target = l.steps[n];
  if (n < si && target.kind !== 'uitleg' && status(l, target)) save(l, target, null);   // terug = opnieuw doen
  estopBase = S ? S.estop_n || 0 : null;
  stay = n < si; si = n; doneAt = status(l, target) ? performance.now() : 0; msg = '';
  buildCard();
}

function firstBlocked(l) {
  const i = l.steps.findIndex(s => !settled(l, s));
  return i < 0 ? l.steps.length - 1 : i;
}

// Elke state-tik: stap afvinken na STABLE_S, wegvallen van een toestand ongeldig maken, daarna eventueel doorgaan.
function tick() {
  playedTick = false;
  const l = lesson();
  if (!l || sim === null || !S) return;
  const now = performance.now();
  for (const s of l.steps) {
    if (!s.event || handmatig(s)) continue;
    const ok = holds(s.event);
    const key = mode() + s.event;
    if (ok) { since[key] = since[key] || now; dropSince[key] = 0; } else { since[key] = 0; dropSince[key] = dropSince[key] || now; }
    if (status(l, s) === 'gedaan' && data.events[s.event] && !manual.has(l.lesson_id + '/' + s.id) && !ok && now - dropSince[key] > DROP_MS) {
      save(l, s, null);                                  // usb eruit, verbinding weg: de stap geldt niet meer
      msg = 'Een eerdere stap is niet meer geldig: de verbinding is weggevallen.';
      if (!playedTick) { playedTick = true; sfx.play('verbinding_weg'); }
    }
  }
  const eerste = firstBlocked(l);
  if (si > eerste) { const m0 = msg; go(eerste); msg = m0; }   // een eerdere stap is ongeldig geworden: terug, anders blijft een checklist daarna bevestigbaar
  const s = stepOf(l, si);
  if (s && s.event && !handmatig(s) && !status(l, s) && VERBINDING.includes(s.event)) {       // verbinding gelukt of verloren in een lopende stap
    const hv = holds(s.event), pv = prevHold[s.id];
    if (pv !== undefined && hv !== pv && !playedTick) { playedTick = true; sfx.play(hv ? 'verbonden' : 'verbinding_weg'); }
    prevHold[s.id] = hv;
  }
  if (s && s.event && !handmatig(s) && !status(l, s) && since[mode() + s.event] && now - since[mode() + s.event] >= data.stable_s * 1000) done(l, s);
  if (s && s.veilig_doorgaan && status(l, s) === 'gedaan' && !stay && doneAt && now - doneAt >= data.auto_next_s * 1000
      && si < l.steps.length - 1 && holds(s.event)) { sfx.play('auto_door'); go(si + 1); }
  if (s) hintTick(l, s, now);
  patch();
}

// ---------------------------------------------------------------- hints (vervolg)

const stepHints = (l, s) => {
  if (handmatig(s)) return [{ tekst: data.hint_herinnering || '', na_s: 30, doel: null }];    // veiligheid en checklist: alleen een herinnering
  // eigen hints eerst, daarna de standaardhints die later komen dan de laatste eigen hint
  const eigen = s.buzz_hints || [], laatste = eigen.reduce((m, x) => Math.max(m, x.na_s), 0);
  const std = ((s.event && data.hint_standaard && data.hint_standaard[s.event]) || []).filter(x => x.na_s > laatste);
  return [...eigen, ...std];
};

function statusLine() {
  const ja = (n, a, b) => (holds(n) ? a : b);
  return `De app ziet nu: Crazyradio ${ja('usb_detected', 'gevonden', 'niet gevonden')}, drone ${ja('assigned_drone_connected', 'verbonden', 'niet verbonden')}, telemetry ${ja('telemetry_received', 'binnen', 'niet binnen')}.`;
}

function hintClear() {
  if (hintEl) { hintEl.classList.remove('cur-doel'); hintEl = null; }
  if (R.card && R.card.tip) { R.card.tip.classList.add('hidden'); R.card.tip.textContent = ''; }
  window.dispatchEvent(new CustomEvent('cf-les-hint-close'));
}
function hintReset(volledig) {
  hintT0 = performance.now();
  if (volledig) { hintN = 0; hintHold = null; hintClear(); }
}

function showHint(hn, remind) {
  let text = hn.tekst + (hn.status ? ' ' + statusLine() : '');
  const sel = !remind && hn.doel && data.hint_doelen ? data.hint_doelen[hn.doel] : null;
  const target = sel ? document.querySelector(sel) : null;
  const zichtbaar = !!(target && target.getClientRects().length);
  const detail = { text, selector: zichtbaar ? sel : null, fly: zichtbaar, handled: false };
  window.dispatchEvent(new CustomEvent('cf-les-hint', { detail }));       // Buzz pakt het op als hij er is
  if (!detail.handled && R.card && R.card.tip) {                          // geen Buzz: de tip staat in het paneel, met een lichte rand om het doel
    R.card.tip.textContent = text;
    R.card.tip.classList.remove('hidden');
    if (zichtbaar) { hintEl = target; target.classList.add('cur-doel'); }
  }
}

function hintTick(l, s, now) {
  const stil = !data.hint_doelen || view !== 'les' || !root || root.classList.contains('hidden') || document.hidden || settled(l, s);
  if (stil) { hintT0 = now; return; }                                     // de teller loopt alleen bij een open paneel en een open stap
  if (s.event) { const hv = holds(s.event); if (hv !== hintHold) { hintHold = hv; hintT0 = now; } }   // statuswijziging = activiteit
  const hn = stepHints(l, s)[hintN];
  if (!hn || !hn.tekst || now - hintT0 < hn.na_s * 1000 / HINT_DIV) return;
  if (document.body.dataset.tour) return;                                 // tijdens de rondleiding geen hulphints
  if (document.body.dataset.buzz === 'docked') return;                    // Buzz rust in zijn dock: helemaal geen hint
  hintN++;
  showHint(hn, handmatig(s));
}

// ---------------------------------------------------------------- tekenen
// De opbouw (buildSide, buildCard) gebeurt alleen bij een andere les of stap. Elke statusupdate gaat via patch():
// die past alleen tekst, klassen en vinkjes aan, zodat scrollpositie en focus blijven staan.

const R = { rail: [], rows: [], card: null };
let view = 'list';         // 'list' of 'les'
const WACHT = { usb_detected: 'Crazyradio', assigned_drone_connected: 'je drone', telemetry_received: 'telemetry', telemetry_changed: 'beweging',
                battery_read: 'accumeting', flow_deck_detected: 'Flow deck', link_quality: 'link quality', controller_input: 'controller' };

const setText = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };
const setHidden = (el, hide) => { if (el && el.classList.contains('hidden') !== hide) el.classList.toggle('hidden', hide); };
const setDisabled = (el, d) => { if (el && el.disabled !== d) el.disabled = d; };

function buildSide() {
  const l = lesson();
  R.rail = [];
  const rail = h('div', { class: 'cur-rail', role: 'list' }, l.steps.map((s, i) => {
    const b = h('button', { class: 'cur-dot', title: s.titel, 'aria-label': s.titel, onclick: () => go(i) });
    R.rail.push(b);
    return b;
  }));
  R.side.replaceChildren(rail);
}

// Volgende: een uitlegstap telt als gedaan zodra de student verder gaat. Op de laatste stap sluit de knop de les af.
const openSteps = (l, last) => l.steps.filter((x, i) => !settled(l, x) && !(last && i === l.steps.length - 1 && x.kind === 'uitleg'));
let closing = false;
async function next() {
  const l = lesson(), s = stepOf(l, si);
  const last = si >= l.steps.length - 1;
  if (last && (closing || openSteps(l, true).length)) return;
  if (s.kind === 'uitleg' && !status(l, s)) {
    if (!reducedMotion()) popAt[l.lesson_id + '/' + si] = performance.now();
    await save(l, s, 'gedaan');
  }
  if (!last) { go(si + 1); return; }
  closing = true;                                       // les afgerond: feest, daarna terug naar de lessenlijst
  sfx.play('les_klaar'); finEffect();
  window.dispatchEvent(new CustomEvent('cf-les-klaar', { detail: { lesson_id: l.lesson_id } }));
  patch();
  setTimeout(() => { closing = false; if (view === 'les') { setView('list'); patch(); } }, 2000);
}

function buildCard() {
  hintReset(true);                       // nieuwe stap: teller opnieuw, hints opnieuw vanaf de eerste
  const l = lesson(), s = stepOf(l, si);
  const card = h('section', { class: 'cur-card' });
  const c = R.card = { s };
  c.tick = h('span', { class: 'cur-tick hidden', 'aria-hidden': 'true' });
  c.resume = h('button', { class: 'btn btn-sm cur-resume hidden', onclick: () => go(c.resumeTo) });
  card.append(c.resume, h('h2', {}, c.tick, s.titel));
  for (const m of s.media) {
    const url = mediaUrl(l.lesson_id, m.src);
    card.append(m.type === 'video'
      ? h('video', { class: 'cur-media', src: url, controls: true, preload: 'none', playsinline: true, 'aria-label': m.alt })
      : h('img', { class: 'cur-media', src: url, alt: m.alt, loading: 'lazy' }));
  }
  if (s.tekst) card.append(markdown(s.tekst));
  if (s.kind === 'checklist') {
    // Gewone tekstregels, geen selectievakjes: de student leest, controleert en bevestigt met één knop
    card.append(h('ul', { class: 'cur-checks' }, s.items.map(it => h('li', {}, it))));
  }
  if (s.hints.length) card.append(h('details', { class: 'cur-hints' }, h('summary', {}, 'Hint'), s.hints.map(x => h('p', {}, x))));
  if (s.meter.length) { c.meter = h('div', { class: 'cur-meter' }, s.meter.map(k => {
    const v = h('span', {}); const w = h('span', { class: 'cur-m' }, h('span', { class: 'muted' }, LABELS[k] + ': '), v); (c.vals = c.vals || {})[k] = v; return w; })); card.append(c.meter); }
  c.state = h('div', { class: 'cur-state' });
  c.bOk = h('button', { class: 'btn btn-primary btn-sm hidden', onclick: () => done(l, s) }, s.kind === 'checklist' ? 'Ik heb alles gecontroleerd' : 'Ik heb dit zelf gecontroleerd');
  c.bSim = h('button', { class: 'btn btn-sm hidden', onclick: () => { manual.add(l.lesson_id + '/' + s.id); done(l, s); } }, 'Simulatie: zelf afvinken');
  c.auto = h('span', { class: 'cur-auto hidden' }, 'Gaat automatisch door');
  c.bNow = h('button', { class: 'btn btn-sm hidden', onclick: () => go(si + 1) }, 'Nu door');
  c.bStay = h('button', { class: 'btn btn-ghost btn-sm hidden', onclick: () => { stay = true; patch(); } }, 'Blijf hier');
  c.bPrev = h('button', { class: 'btn btn-ghost btn-sm', onclick: () => go(si - 1) }, '← Vorige');
  c.bNext = h('button', { class: 'btn btn-sm', onclick: next }, 'Volgende →');
  c.hint = h('span', { class: 'muted hidden' }, 'Rond deze stap eerst af.');
  c.msg = h('p', { class: 'cur-msg' });
  c.tip = h('p', { class: 'cur-tip hidden', title: 'Klik om te sluiten', onclick: () => hintClear() });
  card.append(c.state, c.tip, h('div', { class: 'cur-bar' }, c.bOk, c.bSim, c.auto, c.bNow, c.bStay),
              h('div', { class: 'cur-bar' }, c.bPrev, c.bNext, c.hint), c.msg);
  R.main.replaceChildren(card);
  R.main.scrollTop = 0;
  patch();
}

function patch() {
  if (!root) return;
  patchList();
  if (!R.card || view !== 'les') return;
  const l = lesson(), c = R.card, s = c.s;
  const st = status(l, s);
  const first = firstBlocked(l);
  l.steps.forEach((x, i) => {
    const b = R.rail[i], xs = status(l, x);
    const pop = xs === 'gedaan' && performance.now() - (popAt[l.lesson_id + '/' + i] || -1e9) < 600;
    const cls = 'cur-dot' + (i === si ? ' current' : '') + (xs === 'gedaan' ? ' done' : xs === 'overgeslagen' ? ' skipped' : '') + (pop ? ' pop' : '');
    if (b.className !== cls) b.className = cls;
    setText(b, xs === 'gedaan' ? '✓' : '');
    setDisabled(b, i > first);
  });
  setText(R.badge, sim === null ? '' : (sim ? 'Simulatie' : 'Echte drone') + ', voortgang apart');
  let t;
  if (st === 'gedaan') t = s.kind === 'automatisch' ? 'Gevonden' : 'Gedaan';
  else if (st === 'overgeslagen') t = 'Overgeslagen';
  else if (s.kind === 'automatisch') t = 'Wacht op ' + (WACHT[s.event] || 'meting');
  else if (s.kind === 'uitleg') t = '';
  else t = 'Zelf bevestigen';
  setText(c.state, t);
  setHidden(c.bOk, !(!st && (s.kind === 'checklist' || s.kind === 'veiligheid')));
  // Gemeten stappen gaan alleen door als de meting klopt. Enige uitzondering: wat de simulatie niet kan meten.
  setHidden(c.bSim, !(!st && sim === true && s.kind === 'automatisch' && (data.sim_handmatig || []).includes(s.event)));
  const auto = !!(s.veilig_doorgaan && st === 'gedaan' && !stay && si < l.steps.length - 1);
  setHidden(c.auto, !auto); setHidden(c.bNow, !auto); setHidden(c.bStay, !auto);
  setDisabled(c.bPrev, si === 0);
  const last = si >= l.steps.length - 1;
  const rest = openSteps(l, true);
  c.bNext.classList.toggle('cur-close', last);
  setText(c.bNext, !last ? 'Volgende →' : rest.length ? `Nog ${rest.length} ${rest.length === 1 ? 'stap' : 'stappen'} open` : 'Les afsluiten');
  setDisabled(c.bNext, last ? (rest.length > 0 || closing) : !settled(l, s));
  const open = l.steps.findIndex(x => !settled(l, x)), pop0 = popAt[l.lesson_id + '/' + si];
  c.resumeTo = open;
  setHidden(c.resume, !(open > si && !(last && open === si)));
  setText(c.resume, last && rest.length ? `Naar stap ${l.steps.indexOf(rest[0]) + 1}` : `Verder bij stap ${open + 1}`);
  if (last && rest.length) { c.resumeTo = l.steps.indexOf(rest[0]); setHidden(c.resume, false); }
  const tk = st === 'gedaan' ? '✓' : st === 'overgeslagen' ? '↷' : '';
  setText(c.tick, tk); setHidden(c.tick, !tk);
  const tcls = 'cur-tick' + (st === 'overgeslagen' ? ' skipped' : '') + (st === 'gedaan' && performance.now() - (pop0 || -1e9) < 600 ? ' pop' : '') + (tk ? '' : ' hidden');
  if (c.tick.className !== tcls) c.tick.className = tcls;
  setHidden(c.hint, !(!settled(l, s) && si < l.steps.length - 1));
  setText(c.msg, saveFail ? 'Voortgang kon niet worden opgeslagen.' : msg);
  if (c.vals) for (const k of s.meter) setText(c.vals[k], meterValue(k));
}

const lesNr = l => { const m = /(\d+)$/.exec(l.lesson_id); return m ? Number(m[1]) : null; };   // level-1 = Les 1 (level-0 staat niet in het Les-paneel)

function buildList() {
  R.rows = [];
  if (!data.lessen.length) {
    R.list.replaceChildren(h('div', { class: 'cur-empty muted' }, 'Geen lessen gevonden. Maak ze met: python tools/maak_cursus.py'));
    return;
  }
  R.list.replaceChildren(...data.lessen.map((l, i) => {
    const row = { num: h('span', { class: 'cur-num' }, lesNr(l) ? `Les ${lesNr(l)}` : 'Les'), count: h('span', { class: 'cur-count muted' }), fill: h('div', { class: 'cur-fill' }) };
    R.rows.push(row);
    return h('button', { class: 'cur-row', onclick: () => openLes(i) }, row.num,
      h('span', { class: 'cur-rowbody' }, h('span', { class: 'cur-rowtitle' }, l.titel), h('span', { class: 'cur-track' }, row.fill)), row.count);
  }));
}

function patchList() {
  data.lessen.forEach((l, i) => {
    const r = R.rows[i]; if (!r) return;
    const n = l.steps.filter(s => status(l, s)).length;
    const klaar = l.steps.length > 0 && n === l.steps.length;
    setText(r.count, klaar ? '✓' : `${n} van ${l.steps.length}`);
    r.count.classList.toggle('cur-klaar', klaar);
    const w = l.steps.length ? Math.round(100 * n / l.steps.length) + '%' : '0%';
    if (r.fill.style.width !== w) r.fill.style.width = w;
  });
}

function setView(v) {
  view = v;
  setHidden(R.list, v !== 'list'); setHidden(R.les, v !== 'les'); setHidden(R.back, v !== 'les');
}

function openLes(i) {
  li = i; const l = lesson();
  si = 0;                                  // een les opent altijd bij stap 1; "Verder bij stap X" springt naar de eerste open stap
  stay = false; doneAt = 0; msg = '';
  buildSide(); buildCard(); setView('les'); patch();
}

function build() {
  buildList();
  if (!data.lessen.length) return setView('list');
  setView('list'); patch();                // de app opent de lessenlijst, niet de laatst geopende les
}

// ---------------------------------------------------------------- afbeelding groot

let box = null;
function closeZoom() {
  if (!box) return;
  box.remove(); box = null;
  document.removeEventListener('keydown', zoomKey, true);
}
function zoomKey(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeZoom(); } }
function zoom(img) {
  let u; try { u = new URL(img.src, location.href); } catch (e) { return; }
  if (u.origin !== location.origin || !u.pathname.startsWith('/cursus/')) return;     // alleen afbeeldingen uit de cursus
  closeZoom();
  box = h('div', { class: 'cur-zoom', role: 'dialog', 'aria-label': 'Afbeelding groot', onclick: e => { if (e.target === box) closeZoom(); } },
    h('button', { class: 'btn btn-sm cur-zoom-x', 'aria-label': 'Sluiten', onclick: closeZoom }, '✕'),
    h('img', { src: u.pathname, alt: img.alt }));
  document.body.append(box);
  document.addEventListener('keydown', zoomKey, true);
}

// ---------------------------------------------------------------- paneel open/dicht

const OPEN_KEY = 'cf-les-open';
function setOpen(on) {
  root.classList.toggle('hidden', !on);
  document.body.classList.toggle('les-open', on);
  document.getElementById('les-open')?.setAttribute('aria-expanded', String(on));
  try { localStorage.setItem(OPEN_KEY, on ? '1' : '0'); } catch (e) { /* geen opslag: dan niet onthouden */ }
}

async function refresh() {
  try { progress = await (await fetch('/api/cursus/voortgang')).json(); } catch (e) { /* oude voortgang blijft */ }
  patch();
}

// ---------------------------------------------------------------- start

function connect() {
  const ws = new WebSocket(`ws://${location.host}/ws`);
  ws.onclose = () => { S = null; setTimeout(connect, 1500); };
  ws.onmessage = e => {
    let m; try { m = JSON.parse(e.data); } catch (x) { return; }
    if (m.type === 'config') { sim = !!m.sim; patch(); }
    else if (m.type === 'state') { S = m; tick(); }
  };
}

async function load() {
  try {
    data = await (await fetch('/api/cursus')).json();
    progress = await (await fetch('/api/cursus/voortgang')).json();
  } catch (e) { data = { lessen: [], events: {}, stable_s: 2, auto_next_s: 10 }; }
  build();
}

function init() {
  if (!root) return;
  R.badge = h('div', { class: 'cur-badge' });
  R.side = h('div', { class: 'cur-top' });
  R.main = h('div', { class: 'cur-main' });
  R.list = h('div', { class: 'cur-list' });
  R.les = h('div', { class: 'cur-les' }, R.side, R.main);
  R.back = h('button', { class: 'btn btn-ghost btn-sm hidden', 'aria-label': 'Terug naar de lijst met lessen', title: 'Terug naar de lessen', onclick: () => { setView('list'); patch(); } }, '←');
  R.snd = h('button', { class: 'btn btn-ghost btn-sm', onclick: () => { sfx.setEnabled(!sfx.enabled); paintSnd(); if (sfx.enabled) sfx.play('checklist_ok'); } });
  const paintSnd = () => { R.snd.textContent = sfx.enabled ? '🔊' : '🔇'; R.snd.title = sfx.enabled ? 'Geluid uitzetten' : 'Geluid aanzetten'; R.snd.setAttribute('aria-label', R.snd.title); R.snd.setAttribute('aria-pressed', String(sfx.enabled)); };
  paintSnd();
  root.replaceChildren(
    h('div', { class: 'cur-head' }, R.back, h('span', { class: 'cur-title' }, 'Les'), R.badge, R.snd,
      h('button', { class: 'btn btn-ghost btn-sm', 'aria-label': 'Sluit het lespaneel', onclick: () => setOpen(false) }, '✕')),
    R.list, R.les);
  ['pointerdown', 'keydown'].forEach(t => root.addEventListener(t, () => hintReset(false)));   // activiteit in het paneel: teller opnieuw
  R.main.addEventListener('click', e => { if (e.target instanceof HTMLImageElement && e.target.classList.contains('cur-media')) zoom(e.target); });
  document.getElementById('les-open')?.addEventListener('click', () => {
    const on = root.classList.contains('hidden');
    setOpen(on);
    if (on) refresh();
  });
  let was = false;
  try { was = localStorage.getItem(OPEN_KEY) === '1'; } catch (e) { /* standaard dicht */ }
  setOpen(was);                                   // alleen wat de gebruiker zelf koos; nooit door een gebeurtenis
  load();
  connect();
}
init();

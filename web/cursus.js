// Zijpaneel "Les": interactieve cursus uit cursus/<les>/les.json (zie gui/cursus.py, tools/maak_cursus.py).
// Een les start nooit motoren of een vlucht: dit scherm meet en toont alleen. Alle tekst gaat via textContent.
import { sfx } from './sfx.js';
import { hardwareStatus, mountTutorialComponent } from './tutorial-components.js';
import { resumeIndex } from './tutorial-progress.js';
import { prepStatus } from './tutorial-preparation.js';
import { phases } from './tutorial-flight.js';
const root = document.getElementById('les-panel');
const lab = location.pathname === '/tutorial-lab' ? { source: 'test', scenario: 'none', progress: {} } : null;
const usbScenarios = {
  none: ['Geen apparaten', 'absent', 'absent', false],
  radio: ['Alleen Crazyradio', 'available', 'absent', false],
  pad: ['Alleen controller, met stickinput', 'absent', 'available', true],
  waiting: ['Beide apparaten, zonder stickinput', 'available', 'available', false],
  ready: ['Beide apparaten, met stickinput', 'available', 'available', true],
  error: ['Radiofout, controller met stickinput', 'error', 'available', true],
  unplugged: ['Radio losgekoppeld, controller met stickinput', 'disconnected', 'available', true],
  'pad-unplugged': ['Controller losgekoppeld', 'available', 'disconnected', false],
  unknown: ['Status onbekend', 'unknown', 'unknown', false],
  'sim-only': ['Simulatieroute', 'absent', 'absent', false],
};
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const VERBINDING = ['usb_detected', 'assigned_drone_connected', 'telemetry_received'];
const prevHold = {};
const popAt = {};          // stapnummer -> tijdstip waarop het vinkje groeit
let playedTick = false;    // hoogstens één verbindingsgeluid per tik
const MOVE_DEG = 5, HOLD_MS = 4000, DROP_MS = 1500, LIVE = ['connected', 'flying', 'mission', 'testing'];

let data = { lessen: [], events: {}, stable_s: 2, auto_next_s: 10 };
let progress = { sim: {}, hw: {} };
let savedProgress = { sim: {}, hw: {} };
let sim = null;            // null tot de server de modus meldt: tot dan beoordelen we niets
let S = null;              // laatste state-bericht
let socket, receivedAt = 0, catalog = {};
const tutorialSession = { assigned: null, confirmed: new Set() };
let flightAt = 0;
const transientSteps = new Set(['safety', 'flight-area', 'connect', 'flow-check', 'preflight']);
let usbAttempt, usbReceipt, usbPending = false, usbRequested = false, usbRequest = 0;
let usbObserved = { radio: false, controller: false };
let usbRetryAt = 0;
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
function status(l, s) {
  if (lab) return lab.progress[l.lesson_id]?.[s.id] || null;
  if (l.lesson_id === 'lesson-1' && transientSteps.has(s.id)) return tutorialSession.confirmed.has(s.id) ? 'gedaan' : null;
  if (s.component === 'guided-flight') {
    const finished = savedProgress.sim?.[l.lesson_id]?.land === 'gedaan';
    const flight = performance.now() - flightAt < 1000 ? tutorialSession.flight : null;
    return sim === true && (finished || (!flight?.fault && flight?.completed.includes(s.id))) ? 'gedaan' : null;
  }
  if (s.component === 'hardware-status' && !sim) return usbReceipt ? 'gedaan' : null;
  const saved = progress[mode()][l.lesson_id]?.[s.id] || null;
  return s.component && s.kind === 'uitleg' && saved === 'gedaan' ? 'bekeken' : saved;
}
const handmatig = s => s.kind === 'checklist' || s.kind === 'veiligheid';
const settled = (l, s) => s.kind === 'uitleg' || s.optional || !!status(l, s);
const usesUsb = s => s?.component === 'hardware-status';
const trainsController = s => ['estop', 'axes', 'hover-demo', 'controller-map'].includes(s?.component)
  || (sim === true && isFlightScreen(s));
const isFlightScreen = s => ['guided-flight', 'flight-practice', 'flight-challenge'].includes(s?.component);
const reading = s => s.component === 'reference';
const simRoute = () => lab ? lab.source === 'test' && lab.scenario === 'sim-only' : sim === true;

function inline(parent, text) {          // Opmaak en linklabels als tekst. Geen HTML of actieve cursuslinks.
  for (const part of text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/)) {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) parent.append(h('strong', {}, part.slice(2, -2)));
    else if (part.startsWith('`') && part.endsWith('`') && part.length > 2) parent.append(h('code', {}, part.slice(1, -1)));
    else if (part) parent.append(document.createTextNode(part.replace(/^\[([^\]]+)\]\([^)]+\)$/, '$1')));
  }
}

function markdown(text) {
  const box = h('div', { class: 'cur-text' });
  let list = null, para = null;
  let fence = null, code = [];
  const end = () => { list = null; para = null; };
  for (const raw of text.split('\n')) {
    const line = raw.trimEnd();
    if (fence) {
      if (line === fence) { box.append(h('pre', {}, h('code', {}, code.join('\n')))); code = []; fence = null; }
      else code.push(raw);
      continue;
    }
    if (/^(```|~~~)/.test(line)) { end(); fence = line.slice(0, 3); continue; }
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
  if (fence) box.append(h('pre', {}, h('code', {}, code.join('\n'))));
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

async function save(l, s, st, proof) {
  if (!lab && sim === null) return false;
  const m = mode();
  const store = lab ? lab.progress : progress[m];
  const mine = (store[l.lesson_id] ||= {});
  const previous = mine[s.id];
  if (st) mine[s.id] = st; else delete mine[s.id];
  patch();                                              // meteen tonen; alleen de betreffende elementen
  if (lab) return true;
  try {
    const r = await fetch('/api/cursus/voortgang', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: m, lesson: l.lesson_id, step: s.id, status: st, proof }) });
    const j = await r.json();
    saveFail = !j.ok;
    if (j.ok) {
      const saved = (savedProgress[m][l.lesson_id] ||= {});
      if (st) saved[s.id] = st; else delete saved[s.id];
    }
  } catch (e) { saveFail = true; }
  if (saveFail && mine[s.id] === (st || undefined)) {
    if (previous) mine[s.id] = previous; else delete mine[s.id];
  }
  patch();
  return !saveFail;
}

function celebrate(l, s) {
  stay = false; doneAt = performance.now();
  const i = l.steps.indexOf(s);
  if (!reducedMotion()) popAt[l.lesson_id + '/' + i] = performance.now();
  if (!s.component && l.steps.every(x => settled(l, x))) { sfx.play('les_klaar'); finEffect(); }
  else sfx.play(handmatig(s) ? 'checklist_ok' : 'stap_klaar');
}

function done(l, s) {
  const p = save(l, s, 'gedaan');                       // de voortgang is meteen bijgewerkt, het opslaan volgt
  celebrate(l, s);
  return p;
}

function finEffect() {                                  // kort effect in het paneel als de les af is
  if (reducedMotion() || !root) return;
  root.classList.add('cur-fin');
  setTimeout(() => root.classList.remove('cur-fin'), 1400);
}

function go(n) {
  const l = lesson();
  if (!l || n === si || n < 0 || n >= l.steps.length) return;
  if (!lab && n > firstBlocked(l)) return;
  const target = l.steps[n];
  if (isFlightScreen(R.card?.s) && (!isFlightScreen(target) || n < si)) sendFlight('pause');
  stopUsb();
  usbObserved = { radio: false, controller: false };
  const redo = handmatig(target) || (usesUsb(target) && !simRoute())
    || (n < si && target.kind !== 'uitleg' && !isFlightScreen(target));
  if (redo && status(l, target)) {
    if (transientSteps.has(target.id)) tutorialSession.confirmed.delete(target.id);
    if (usesUsb(target)) usbReceipt = null;
    save(l, target, null);   // terug = opnieuw doen
  }
  estopBase = S ? S.estop_n || 0 : null;
  stay = n < si; si = n; doneAt = status(l, target) ? performance.now() : 0; msg = '';
  buildCard();
  syncUsb();
  R.card.heading.focus();
}

function firstBlocked(l) {
  const i = l.steps.findIndex(s => !settled(l, s));
  return i < 0 ? l.steps.length - 1 : i;
}

function stopUsb() {
  if (usbRequested && socket?.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ type: 'tutorial_usb', active: false, request: ++usbRequest }));
  }
  usbRequested = false;
  usbAttempt = null;
}

function syncUsb() {
  const trainer = trainsController(R.card?.s);
  const active = view === 'les' && (usesUsb(R.card?.s) || trainer) && !root.classList.contains('hidden') && !document.hidden;
  const fresh = S && performance.now() - receivedAt < 1000;
  const safe = fresh && (trainer ? S.tutorial_training_safe : S.tutorial_usb?.safe);
  if (!active || (!trainer && sim !== false) || (lab && lab.source !== 'live') || !safe) {
    if (usbRequested) stopUsb();
    return;
  }
  if (!usbRequested && performance.now() >= usbRetryAt && socket?.readyState === WebSocket.OPEN) {
    usbRequested = true;
    socket.send(JSON.stringify({ type: 'tutorial_usb', active: true, trainer, request: ++usbRequest }));
  }
}

const sessionUsb = () => performance.now() - receivedAt < 1000 ? S?.tutorial_usb : null;

function usbReading() {
  if (lab?.source === 'test' && !simRoute()) {
    const [, radio, controller, moved] = usbScenarios[lab.scenario];
    return hardwareStatus({ state: radio }, { state: controller }, moved, true, true);
  }
  if (simRoute() || sim === true) {
    return { radio: 'unknown', controller: 'unknown', ready: false,
      reason: simRoute() ? 'Kies Verder in simulatie als je zonder USB-controle verder wilt.' : 'Deze Studio-server draait in simulatie.' };
  }
  const sample = sessionUsb();
  const radio = sample?.radio, controller = sample?.controller;
  for (const [key, device] of Object.entries({ radio, controller })) {
    if (device?.state === 'available') usbObserved[key] = true;
  }
  const seen = (key, device) => device?.state === 'absent' && usbObserved[key] ? { state: 'disconnected' } : device;
  const baseline = usbAttempt?.controller;
  const moved = controller && baseline && controller.stick > (controller.connection === baseline.connection ? baseline.stick : 0);
  const state = hardwareStatus(seen('radio', radio), seen('controller', controller), moved,
    sample?.safe === true || !sample, !!usbAttempt);
  if (!sample) state.reason = 'Wacht op actuele USB-status van Studio.';
  return state;
}

function receiptIsCurrent(sample, receipt) {
  return !!receipt && sample?.radio?.state === 'available' && sample?.controller?.state === 'available'
    && sample.radio.connection === receipt.radio && sample.controller.connection === receipt.controller;
}

function tickUsb() {
  const sample = sessionUsb();
  if (!lab && usbReceipt && !receiptIsCurrent(sample, usbReceipt)) {
    usbReceipt = null;
    const l = data.lessen.find(item => item.lesson_id === 'lesson-1');
    const s = l?.steps.find(usesUsb);
    if (s) save(l, s, null);
    msg = 'Een USB-meting is weggevallen. Controleer de aansluitingen opnieuw.';
    sfx.play('verbinding_weg');
    stopUsb();
  }
  syncUsb();
  if (view !== 'les' || !usesUsb(R.card?.s) || root.classList.contains('hidden') || document.hidden) return;
  const l = lesson(), s = R.card.s;
  const current = usbReading();
  if (lab) {
    if (current.ready && !status(l, s)) done(l, s);
    if (!current.ready && status(l, s) === 'gedaan') save(l, s, null);
    return;
  }
  if (!current.ready || usbReceipt || usbPending || performance.now() < usbRetryAt) return;
  const attempt = usbAttempt;
  const receipt = { radio: sample.radio.connection, controller: sample.controller.connection };
  usbPending = true;
  save(l, s, 'gedaan', attempt.proof).then(saved => {
    usbPending = false;
    if (saved && usbAttempt === attempt && receiptIsCurrent(sessionUsb(), receipt) && sessionUsb().safe) {
      usbReceipt = receipt;
      celebrate(l, s);
      hintClear();
      window.dispatchEvent(new CustomEvent('cf-les-hint', {
        detail: { text: 'Beide USB-apparaten zijn klaar. Je kunt verder.', selector: null, fly: false, handled: false },
      }));
    } else {
      usbRetryAt = performance.now() + 1000;
      if (saved) save(l, s, null);
    }
    patch();
  });
}

// Elke state-tik: stap afvinken na STABLE_S, wegvallen van een toestand ongeldig maken, daarna eventueel doorgaan.
function tick() {
  playedTick = false;
  const l = lesson();
  if (!l || sim === null || !S) return;
  const now = performance.now();
  tickUsb();
  if (view !== 'les') { patch(); return; }
  runComponent();
  if (lab) { patch(); return; }
  for (const s of l.steps) {
    if (!s.event || handmatig(s) || usesUsb(s)) continue;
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
  if (s && s.event && !usesUsb(s) && !handmatig(s) && !status(l, s) && since[mode() + s.event] && now - since[mode() + s.event] >= data.stable_s * 1000) done(l, s);
  if (s && s.veilig_doorgaan && status(l, s) === 'gedaan' && !stay && doneAt && now - doneAt >= data.auto_next_s * 1000
      && si < l.steps.length - 1 && holds(s.event)) { sfx.play('auto_door'); go(si + 1); }
  if (s) hintTick(l, s, now);
  patch();
}

function runComponent() {
  if (!R.card || view !== 'les' || root.classList.contains('hidden') || document.hidden) return;
  const now = performance.now();
  const sample = S && now - receivedAt < 1000 ? S : null;
  const livePad = sample?.tutorial_usb?.controller;
  const input = sample?.tutorial_input;
  const test = lab?.source === 'test';
  const hasController = livePad?.state === 'available' && input?.values != null;
  const virtual = lab ? test && lab.fixture !== 'no-controller' : sim === true && !hasController;
  const context = {
    now, sample: test ? null : sample, simulation: !lab && sim === true, test, catalog,
    session: tutorialSession, fixture: lab?.fixture || 'normal',
    flight: !test && now - flightAt < 1000 ? tutorialSession.flight : null,
    virtual, training: !test && !!(usbAttempt && sample?.tutorial_training_safe), keyboard: test ? 0 : sample?.estop_keyboard_n || 0,
    connection: test ? null : livePad?.connection,
    input: input ? { ...input, emergency: test ? 0 : input.emergency, values: !test && hasController ? input.values : null } : null,
  };
  if (!lab && tutorialSession.assigned && (!context.simulation || !isFlightScreen(R.card.s))) {
    const ready = prepStatus(context);
    for (const [step, valid] of [['connect', ready.link], ['flow-check', ready.flow], ['preflight', ready.preflight]]) {
      if (!valid) tutorialSession.confirmed.delete(step);
    }
  }
  R.card.component?.update?.(context);
}

function sendFlight(action, fields = {}) {
  if (!lab && sim === true && socket?.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ type: 'lesson_sim', action, ...fields }));
  }
}

// ---------------------------------------------------------------- hints (vervolg)

const stepHints = (l, s) => {
  if (handmatig(s)) return [{ tekst: data.hint_herinnering || '', na_s: 30, doel: null }];    // veiligheid en checklist: alleen een herinnering
  if (usesUsb(s)) {
    return (s.buzz_hints || []).map((hint, index) => ({ ...hint, tekst: index ? hint.tekst : usbReading().reason }));
  }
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
  if (s.event) {
    const hv = usesUsb(s) ? usbReading().reason : holds(s.event);
    if (hv !== hintHold) { hintHold = hv; hintT0 = now; }
  }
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
const openSteps = l => l.steps.filter(x => !settled(l, x));
let closing = false;
const finishingFlight = () => tutorialSession.flight && !tutorialSession.flight.grounded;
async function next() {
  const l = lesson(), s = stepOf(l, si);
  const last = si >= l.steps.length - 1;
  if (!settled(l, s) || (!lab && last && !reading(s) && (closing || openSteps(l).length))) return;
  if (!lab && finishingFlight() && (s.optional || last)) return;
  if (reading(s) && last) {
    if (lab) openLes(li);
    else { setView('list'); patch(); }
    return;
  }
  if (s.kind === 'uitleg' && !reading(s) && !status(l, s)) {
    if (!reducedMotion()) popAt[l.lesson_id + '/' + si] = performance.now();
    await save(l, s, s.component ? 'bekeken' : 'gedaan');
  }
  if (s.optional && !status(l, s)) await save(l, s, 'overgeslagen');
  if (lesson() !== l || stepOf(l, si) !== s) return;
  if (!last) { go(si + 1); return; }
  if (s.component === 'result') {
    if (lab) openLes(li);
    else {
      const following = data.lessen.findIndex(item => item.lesson_id === 'lesson-2');
      if (following >= 0) openLes(following); else setView('list');
    }
    return;
  }
  closing = true;                                       // les afgerond: feest, daarna terug naar de lessenlijst
  sfx.play('les_klaar'); finEffect();
  window.dispatchEvent(new CustomEvent('cf-les-klaar', { detail: { lesson_id: l.lesson_id } }));
  patch();
  setTimeout(() => { closing = false; if (view === 'les') { setView('list'); patch(); } }, 2000);
}

function buildCard() {
  R.card?.component?.dispose?.();
  hintReset(true);                       // nieuwe stap: teller opnieuw, hints opnieuw vanaf de eerste
  const l = lesson(), s = stepOf(l, si);
  const card = h('section', { class: 'cur-card' });
  const c = R.card = { s };
  c.tick = h('span', { class: 'cur-tick hidden', 'aria-hidden': 'true' });
  c.resume = h('button', { class: 'btn btn-sm cur-resume hidden', onclick: () => go(c.resumeTo) });
  c.heading = h('h2', { tabindex: '-1' }, c.tick, s.titel);
  card.append(c.resume, c.heading);
  if (reading(s)) {
    card.append(h('p', { class: 'cur-reference' }, 'Deze stap is beschikbaar als naslag. De interactieve oefening is nog in ontwikkeling.'));
  }
  for (const m of s.media) card.append(renderMedia(l, m));
  const body = s.component === 'quiz' ? s.tekst.split(/\n\*\*Vraag 1:/, 1)[0].trim() :
    s.progress_items ? s.tekst.split('\n').filter(line => !s.progress_items.includes(line.replace(/^- /, ''))).join('\n').trim() : s.tekst;
  if (body) card.append(markdown(body));
  c.component = mountTutorialComponent(s.component, {
    h, card, lesson: l, step: s, updateText: setText, mediaUrl: src => mediaUrl(l.lesson_id, src),
    session: tutorialSession, labMode: !!lab,
    assign(name) {
      tutorialSession.assigned = name ? { name, uri: catalog[name]?.uri } : null;
      if (name && sim === true && !lab) sendFlight('prepare');
      for (const id of ['connect', 'flow-check', 'preflight']) {
        tutorialSession.confirmed.delete(id);
        if (lab && lab.progress[l.lesson_id]) delete lab.progress[l.lesson_id][id];
      }
      runComponent(); patch();
    },
    refresh() { runComponent(); patch(); },
    sendFlight,
    resetOutcome() {
      if (status(l, s)) save(l, s, null);
    },
    invalidate() {
      if (!status(l, s)) return;
      if (!lab) tutorialSession.confirmed.delete(s.id);
      save(l, s, null);
    },
    results(resultMode, id) {
      if (lab) return lab.progress[l.lesson_id]?.[id];
      return savedProgress[resultMode === 'optional' ? mode() : resultMode]?.[l.lesson_id]?.[id];
    },
    complete(proof) {
      if (R.card !== c) return;
      if (isFlightScreen(s) && !lab) {
        if (!proof || sim !== true || progress.sim[l.lesson_id]?.[s.id] === 'gedaan') return;
        save(l, s, 'gedaan', proof).then(ok => {
          if (!ok) return;
          celebrate(l, s);
          if (s.component !== 'guided-flight') {
            sfx.play('les_klaar');
            finEffect();
            window.dispatchEvent(new CustomEvent('cf-les-klaar', { detail: { lesson_id: l.lesson_id } }));
          }
        });
        return;
      }
      if (status(l, s) === 'gedaan') return;
      if (!lab && transientSteps.has(s.id)) tutorialSession.confirmed.add(s.id);
      done(l, s);
    },
    onChecklist(checked) {
      if (checked === !!status(l, s)) return;
      if (!lab && transientSteps.has(s.id)) {
        if (checked) tutorialSession.confirmed.add(s.id); else tutorialSession.confirmed.delete(s.id);
      }
      if (checked) done(l, s); else save(l, s, null);
    },
  });
  if (s.kind === 'checklist' && !c.component) {
    // Gewone tekstregels, geen selectievakjes: de student leest, controleert en bevestigt met één knop
    card.append(h('ul', { class: 'cur-checks' }, s.items.map(it => h('li', {}, it))));
  }
  if (l.naslag && (si === 0 || si === l.steps.length - 1) && (reading(s) || si === l.steps.length - 1)) {
    card.append(h('details', { class: 'cur-reference-content' }, h('summary', {}, 'Overige lesinhoud'),
      markdown(l.naslag), (l.naslag_media || []).map(m => renderMedia(l, m))));
  }
  if (s.hints.length) card.append(h('details', { class: 'cur-hints' }, h('summary', {}, 'Hint'), s.hints.map(x => h('p', {}, x))));
  if (s.meter.length) { c.meter = h('div', { class: 'cur-meter' }, s.meter.map(k => {
    const v = h('span', {}); const w = h('span', { class: 'cur-m' }, h('span', { class: 'muted' }, LABELS[k] + ': '), v); (c.vals = c.vals || {})[k] = v; return w; })); card.append(c.meter); }
  c.state = h('div', { class: 'cur-state', role: 'status' });
  c.bOk = h('button', { class: 'btn btn-primary btn-sm hidden', onclick: () => done(l, s) }, s.kind === 'checklist' ? 'Ik heb alles gecontroleerd' : 'Ik heb dit zelf gecontroleerd');
  c.bSim = h('button', { class: 'btn btn-sm hidden', onclick: () => {
    if (usesUsb(s)) {
      if (simRoute()) save(l, s, 'overgeslagen');
    } else {
      manual.add(l.lesson_id + '/' + s.id);
      done(l, s);
    }
  } }, usesUsb(s) ? 'Verder in simulatie' : 'Simulatie: zelf afvinken');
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
  runComponent();
}

function renderMedia(l, m) {
  const url = mediaUrl(l.lesson_id, m.src);
  return m.type === 'video'
    ? h('video', { class: 'cur-media', src: url, controls: true, preload: 'none', playsinline: true, 'aria-label': m.alt })
    : h('img', { class: 'cur-media', src: url, alt: m.alt, loading: 'lazy' });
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
    const cls = 'cur-dot' + (i === si ? ' current' : '') + (xs === 'gedaan' ? ' done' : xs === 'bekeken' ? ' viewed' : xs === 'overgeslagen' ? ' skipped' : '') + (pop ? ' pop' : '');
    if (b.className !== cls) b.className = cls;
    setText(b, xs === 'gedaan' ? '✓' : xs === 'bekeken' ? '•' : xs === 'overgeslagen' ? '↷' : '');
    b.setAttribute('aria-label', x.titel + (xs ? ', ' + xs : ''));
    setDisabled(b, !lab && i > first);
  });
  setText(R.badge, lab ? (lab.source === 'test' ? 'Gesimuleerde testdata' : 'Live status · testvoortgang')
    : sim === null ? '' : sim ? 'Simulatie' : 'Hardware');
  let t;
  if (usesUsb(s)) {
    const usb = usbReading();
    c.component?.patch(usb);
    t = st === 'overgeslagen' ? 'Simulatieroute gekozen · USB-controle niet uitgevoerd'
      : st === 'gedaan' ? 'USB-controle geslaagd. Je kunt verder.'
      : usbPending || usb.ready ? 'USB-meting wordt bevestigd…' : usb.reason;
    if (!lab && sim === false && !st && usb.radio !== 'available' && usb.controller !== 'ready') {
      t += ' Zonder apparaten kun je de les openen in simulatiemodus.';
    }
  }
  else if (handmatig(s) && c.component) t = st === 'gedaan'
    ? 'Alle controles bevestigd. Je kunt verder.' : 'Bevestig elk punt na je eigen controle.';
  else if (st === 'gedaan') t = s.kind === 'automatisch' ? 'Gevonden' : 'Voltooid';
  else if (st === 'overgeslagen') t = 'Overgeslagen';
  else if (s.kind === 'automatisch') t = 'Wacht op ' + (WACHT[s.event] || 'meting');
  else if (s.kind === 'uitleg') t = st === 'bekeken' ? 'Bekeken' : '';
  else if (s.kind === 'oefening') t = 'Rond de instructie op dit scherm af.';
  else t = 'Zelf bevestigen';
  setText(c.state, t);
  setHidden(c.bOk, !(!st && handmatig(s) && !c.component));
  // Gemeten stappen gaan alleen door als de meting klopt. Enige uitzondering: wat de simulatie niet kan meten.
  setHidden(c.bSim, !(!st && (usesUsb(s) ? simRoute() : sim === true && (data.sim_handmatig || []).includes(s.event))));
  const auto = !!(s.veilig_doorgaan && st === 'gedaan' && !stay && si < l.steps.length - 1);
  setHidden(c.auto, !auto); setHidden(c.bNow, !auto); setHidden(c.bStay, !auto);
  setDisabled(c.bPrev, si === 0);
  const last = si >= l.steps.length - 1;
  const rest = openSteps(l);
  const closingLesson = last && !reading(s);
  c.bNext.classList.toggle('cur-close', closingLesson);
  setText(c.bNext, !last ? (s.optional && !st ? 'Overslaan →' : 'Volgende →') :
    !closingLesson ? (lab ? 'Terug naar eerste scherm' : 'Terug naar lessen') :
    !lab && rest.length ? `Nog ${rest.length} ${rest.length === 1 ? 'stap' : 'stappen'} open` :
    s.component === 'result' ? (lab ? 'Terug naar eerste scherm' : 'Naar Les 2 →') : 'Les afsluiten');
  setDisabled(c.bNext, closingLesson ? (!lab && (rest.length > 0 || closing || finishingFlight())) :
    !settled(l, s) || (!lab && s.optional && !!finishingFlight()));
  const open = resumeIndex(l.steps, savedProgress[mode()][l.lesson_id], x => settled(l, x));
  const pop0 = popAt[l.lesson_id + '/' + si];
  c.resumeTo = open;
  setHidden(c.resume, lab || open <= si);
  setText(c.resume, `Verder bij stap ${open + 1}`);
  if (!lab && closingLesson && rest.length) { c.resumeTo = l.steps.indexOf(rest[0]); setHidden(c.resume, false); }
  const tk = st === 'gedaan' ? '✓' : st === 'overgeslagen' ? '↷' : '';
  setText(c.tick, tk); setHidden(c.tick, !tk);
  const tcls = 'cur-tick' + (st === 'overgeslagen' ? ' skipped' : '') + (st === 'gedaan' && performance.now() - (pop0 || -1e9) < 600 ? ' pop' : '') + (tk ? '' : ' hidden');
  if (c.tick.className !== tcls) c.tick.className = tcls;
  setHidden(c.hint, !(!settled(l, s) && si < l.steps.length - 1));
  setText(c.msg, saveFail ? 'Voortgang kon niet worden opgeslagen.' : msg);
  if (c.vals) for (const k of s.meter) setText(c.vals[k], meterValue(k));
  if (lab) {
    setText(R.diagnostics, t || (reading(s) ? 'Beschikbaar als naslag' : 'Vrij doorloopbaar'));
    R.labLesson.value = String(li);
    R.labStep.value = String(si);
  }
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
    const count = l.steps.filter(s => !reading(s)).length;
    const klaar = count > 0 && n === l.steps.length;
    setText(r.count, klaar ? '✓' : count ? `${n} van ${count}` : 'Naslag');
    r.count.classList.toggle('cur-klaar', klaar);
    const w = count ? Math.round(100 * n / count) + '%' : '0%';
    if (r.fill.style.width !== w) r.fill.style.width = w;
  });
}

function setView(v) {
  if (v !== 'les') {
    if (isFlightScreen(R.card?.s)) sendFlight('pause');
    stopUsb();
    R.card?.component?.dispose?.();
    R.card = null;
  }
  view = v;
  setHidden(R.list, v !== 'list'); setHidden(R.les, v !== 'les'); setHidden(R.back, v !== 'les');
}

function openLes(i) {
  stopUsb();
  li = i;
  si = 0;                                  // een les opent altijd bij stap 1; "Verder bij stap X" springt naar de eerste open stap
  stay = false; doneAt = 0; msg = '';
  buildSide(); buildCard(); setView('les'); patch();
  syncUsb();
}

function build() {
  buildList();
  if (!data.lessen.length) return setView('list');
  if (lab) { buildLabSelectors(); openLes(0); return; }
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
  if (!lab) {
    try { localStorage.setItem(OPEN_KEY, on ? '1' : '0'); } catch (e) { /* geen opslag: dan niet onthouden */ }
  }
  syncUsb();
  if (!on && isFlightScreen(R.card?.s)) sendFlight('pause');
  if (!on && view === 'les' && R.card?.component?.dispose) buildCard();
}

async function refresh() {
  if (lab) return;
  try {
    savedProgress = await (await fetch('/api/cursus/voortgang')).json();
    progress = structuredClone(savedProgress);
  } catch (e) { /* oude voortgang blijft */ }
  patch();
}

// ---------------------------------------------------------------- start

function connect() {
  const ws = socket = new WebSocket(`${location.protocol === 'https:' ? 'wss:' : 'ws:'}//${location.host}/ws`);
  ws.onclose = () => {
    S = null;
    receivedAt = 0;
    tutorialSession.flight = null;
    flightAt = 0;
    stopUsb();
    tickUsb();
    patch();
    setTimeout(connect, 1500);
  };
  ws.onmessage = e => {
    let m; try { m = JSON.parse(e.data); } catch (x) { return; }
    if (m.type === 'config') {
      sim = !!m.sim;
      catalog = m.drones || {};
      if (tutorialSession.assigned && sim && !lab) sendFlight('prepare');
      patch();
    }
    else if (m.type === 'state') { S = m; receivedAt = performance.now(); tick(); }
    else if (m.type === 'lesson_sim' && !lab) {
      tutorialSession.flight = m; flightAt = performance.now(); runComponent(); patch();
    }
    else if (m.type === 'tutorial_usb' && m.request === usbRequest && usbRequested) {
      usbAttempt = m.active ? m : null;
      usbRequested = m.active;
      if (!m.active) usbRetryAt = performance.now() + 1000;
      patch();
    }
  };
}

async function load() {
  try {
    data = await (await fetch('/api/cursus')).json();
    if (!lab) {
      savedProgress = await (await fetch('/api/cursus/voortgang')).json();
      progress = structuredClone(savedProgress);
    }
  } catch (e) { data = { lessen: [], events: {}, stable_s: 2, auto_next_s: 10 }; }
  build();
}

function buildLabSelectors() {
  R.labLesson.replaceChildren(...data.lessen.map((l, i) => h('option', { value: i }, l.titel)));
  labSteps(0);
}

function labSteps(i) {
  R.labStep.replaceChildren(...data.lessen[i].steps.map((s, j) => h('option', { value: j }, `${j + 1}. ${s.titel}`)));
}

function labControls() {
  const select = (name, ref, options, onChange) => {
    R[ref] = h('select', { onchange: onChange }, options.map(([key, text]) => h('option', { value: key }, text)));
    return h('label', {}, name, R[ref]);
  };
  const lessonPicker = select('Les', 'labLesson', [], e => {
    const i = Number(e.target.value);
    labSteps(i);
    openLes(i);
  });
  const stepPicker = select('Scherm', 'labStep', [], e => go(Number(e.target.value)));
  const source = select('Databron', 'labSource', [['test', 'Gesimuleerde testdata'], ['live', 'Live status']], e => {
    stopUsb();
    lab.source = e.target.value;
    R.labScenario.disabled = lab.source !== 'test';
    R.labFixture.disabled = lab.source !== 'test';
    lab.progress = {};
    tutorialSession.assigned = null;
    if (R.card) buildCard();
    tickUsb(); runComponent(); patch();
  });
  const scenarios = select('USB-scenario', 'labScenario', Object.entries(usbScenarios).map(([k, v]) => [k, v[0]]), e => {
    lab.scenario = e.target.value;
    if (usesUsb(R.card?.s) && status(lesson(), R.card.s) === 'overgeslagen') save(lesson(), R.card.s, null);
    tickUsb(); runComponent(); patch();
  });
  const fixture = select('Oefensituatie', 'labFixture', [['normal', 'Beschikbare gegevens'], ['missing', 'Set afwezig'],
    ['stale', 'Verouderde telemetrie'], ['no-controller', 'Controller ontbreekt'], ['controller-active', 'Stick uit het midden'],
    ['no-deck', 'Flow deck ontbreekt'], ['blocked', 'Preflight geweigerd'],
    ['interrupted', 'Vlucht onderbroken'], ['flight-passed', 'Geldige simulatorfase'], ['mission-passed', 'Veilig afgeronde missie']], e => {
    lab.fixture = e.target.value;
    if (lesson() && lab.progress[lesson().lesson_id]) {
      for (const id of ['estop-training', 'axis-trainer', 'hover-trainer', 'controller-map', 'connect', 'flow-check',
        'preflight', ...phases, 'core-flight', 'challenge']) delete lab.progress[lesson().lesson_id][id];
    }
    runComponent(); patch();
  });
  const reset = (all) => {
    if (!R.card) return;
    stopUsb();
    if (all) { lab.progress = {}; tutorialSession.assigned = null; }
    else if (lab.progress[lesson().lesson_id]) delete lab.progress[lesson().lesson_id][R.card.s.id];
    if (all || usesUsb(R.card.s)) { lab.scenario = 'none'; R.labScenario.value = 'none'; }
    buildCard();
    tickUsb(); runComponent(); patch();
  };
  R.diagnostics = h('p', { class: 'cur-lab-status', role: 'status' });
  return h('section', { class: 'cur-lab', 'aria-label': 'Tutorial Lab instellingen' }, lessonPicker, stepPicker, source, scenarios, fixture,
    h('div', { class: 'cur-bar' }, h('button', { class: 'btn btn-sm', onclick: () => reset(false) }, 'Stap resetten'),
      h('button', { class: 'btn btn-sm', onclick: () => reset(true) }, 'Testvoortgang wissen')), R.diagnostics);
}

function init() {
  if (!root) return;
  document.body.classList.toggle('tutorial-lab', !!lab);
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
    h('div', { class: 'cur-head' }, lab ? null : R.back, h('span', { class: 'cur-title' }, lab ? 'Tutorial Lab' : 'Les'), R.badge, R.snd,
      lab ? h('a', { class: 'btn btn-ghost btn-sm', href: '/admin' }, 'Terug naar Admin') :
        h('button', { class: 'btn btn-ghost btn-sm', 'aria-label': 'Sluit het lespaneel', onclick: () => setOpen(false) }, '✕')),
    lab ? labControls() : null, R.list, R.les);
  ['pointerdown', 'keydown'].forEach(t => root.addEventListener(t, () => hintReset(false)));   // activiteit in het paneel: teller opnieuw
  R.main.addEventListener('click', e => { if (e.target instanceof HTMLImageElement && e.target.classList.contains('cur-media')) zoom(e.target); });
  document.getElementById('les-open')?.addEventListener('click', () => {
    const on = root.classList.contains('hidden');
    setOpen(on);
    if (on) refresh();
  });
  let was = false;
  try { was = localStorage.getItem(OPEN_KEY) === '1'; } catch (e) { /* standaard dicht */ }
  setOpen(lab ? true : was);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && isFlightScreen(R.card?.s)) sendFlight('pause');
    syncUsb(); patch();
  });
  setInterval(() => {
    if (!sessionUsb() && (usbRequested || usbReceipt)) {
      tickUsb();
      if (S) tick();
      patch();
    }
  }, 300);
  load();
  connect();
}
init();

import { sfx } from './sfx.js';
import { setLinkedText } from './links.js';
// Buzz in het paneel.
//  - Snelle vraag: klik op Buzz rechtsonder, typ je vraag; het antwoord komt in de tekstballon.
//  - Chat met Buzz: knop bovenin (links naast Handleiding) opent een apart chatvenster
//    met het hele gesprek, ook de snelle vragen. Staat de handleiding open, dan staat de chat ernaast.
// Buzz is een losse component (map external/, niet in deze repository). Het paneel laadt hem hier pas,
// en alleen als hij geïnstalleerd en aan is. Ontbreekt hij of valt hij uit, dan werkt de rest van het paneel gewoon.
// Antwoorden komen van het brein van Buzz (een aparte lokale service) via /api/buzz/ask, met een taalmodel van Ollama.
import { createAudio } from './buzz-audio.js';
import { CharacterBridge } from './buzz-bridge.js';

const $ = id => document.getElementById(id);

const LONG_PRESS_MS = 700;          // zo lang drukken op Buzz stuurt hem naar zijn dock
const PRESS_MOVE_PX = 8;            // verder bewegen dan dit tijdens het drukken is slepen, geen lange druk
const DOCK_KEY = 'cf-buzz-docked';  // onthouden of Buzz in zijn dock zat
const STORE = 'cf-buzz-chat';
const EMPTY = 'Hoi, ik ben Buzz. Vraag me iets over je script, een foutmelding of de drone. ' +
  'Ik kijk mee met je script en de console in het tabblad Scripts.';
let bridge = null;
let BUZZ_EVENTS = null;
let SCENES = {}, EFFECTS = {}, ANIMS = [];
let B = {};                         // gedragsinstellingen uit Admin
let audio = null;
let busy = false;
let docked = false;                 // Buzz slaapt in zijn dock: geen uitingen uit zichzelf, de chat blijft werken
let flightQuiet = false;
let suppressInteract = false;
let history = [];

// Wat Buzz meekrijgt: de les en het onderdeel waar de student is, de console, de foutmeldingen, de status van de drone
// en eerdere hints. Het script gaat alleen mee als de student dat aanvinkt (zie shareCode).
function context() {
  const onScripts = !$('view-scripts')?.classList.contains('hidden');
  const lines = [...($('console')?.children || [])];
  const text = el => (el?.textContent || '').trim();
  return {
    lesson: onScripts ? 'Scripts' : 'Panel',
    level: document.body.dataset.level || '',
    code: shareCode() ? ($('code')?.value || '') : '',
    console: lines.map(text).join('\n').slice(-2000),
    diagnostics: lines.filter(l => l.classList.contains('cl-err')).map(text).join('\n').slice(-1200),
    drone_status: [text($('view-title')), text($('view-status')), 'firmware ' + text($('firmware'))]
      .join(' · ').slice(0, 500),
  };
}

// Het script gaat alleen mee met een vraag als de student het aanvinkt (in de chat of bij de snelle vraag).
const shareCode = () => !!$('buzz-share-code')?.checked;

// ---- gesprek bewaren (alleen in deze browser, tot het tabblad dicht gaat) en tonen

function save() {
  try { sessionStorage.setItem(STORE, JSON.stringify(history.slice(-80))); } catch (e) { /* geen opslag */ }
}

function load() {
  try { history = JSON.parse(sessionStorage.getItem(STORE) || '[]'); } catch (e) { history = []; }
  if (!Array.isArray(history)) history = [];
}

function render() {
  const log = $('buzz-log');
  log.innerHTML = '';
  if (!history.length) {
    const el = document.createElement('div');
    el.className = 'buzz-empty';
    el.textContent = EMPTY;
    log.appendChild(el);
  }
  for (const h of history) {
    const el = document.createElement('div');
    el.className = 'buzz-msg ' + h.who;
    setLinkedText(el, h.text);           // altijd als tekst, nooit als HTML; alleen /handleiding/… wordt een link
    log.appendChild(el);
  }
  if (busy) {
    const el = document.createElement('div');
    el.className = 'buzz-msg denkt';
    el.textContent = 'Buzz denkt na…';
    log.appendChild(el);
  }
  log.scrollTop = log.scrollHeight;
}

function add(who, text) {
  history.push({ who, text });
  save();
  render();
}

// Leestijd van de tekstballon: minstens 15 s, langere antwoorden langer (hoogstens 60 s).
const readTime = text => Math.min(60000, 15000 + 60 * (text || '').length);

// ---- vragen (snel of via de chat: één gesprek)

async function ask(question) {
  if (busy) return;
  busy = true;
  $('buzz-send').disabled = $('buzz-quick-send').disabled = true;
  add('jij', question);
  const ticket = bridge.begin(crypto.randomUUID ? crypto.randomUUID() : String(Date.now()));
  let answer = null, error = null;
  try {
    const r = await (await fetch('/api/buzz/ask', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: question, context: context(), share_code: shareCode(), mode: $('buzz-mode')?.value || null }),
    })).json();
    if (r.ok && r.reply?.message) answer = r; else error = r.error || 'Buzz gaf geen antwoord. Probeer het nog eens.';
  } catch (e) {
    error = 'Ik kan de server nu niet bereiken.';
  }
  busy = false;
  $('buzz-send').disabled = $('buzz-quick-send').disabled = false;
  if (answer) {
    add('buzz', answer.reply.message);
    bridge.speak(ticket, answer, BUZZ_EVENTS);
  } else {
    bridge.stop();
    add('fout', error);
    $('buzz').speak(error, { duration: readTime(error) });
  }
}

async function newChat() {
  if (busy) return;
  history = [];
  save();
  render();
  bridge.stop();
  try { await fetch('/api/buzz/reset', { method: 'POST' }); } catch (e) { /* niet erg */ }
}

// ---- snelle vraag bij Buzz

// Het vraagvenster zweeft mee met Buzz: het volgt zijn echte plek op het scherm (ook tijdens slepen en vliegen)
let followFrame = 0;
function placeQuick() {
  const form = $('buzz-quick');
  if (form.classList.contains('hidden')) { followFrame = 0; return; }
  const body = $('buzz').shadowRoot?.querySelector('[data-part="tilt"]');
  if (body) {
    const r = body.getBoundingClientRect();
    const w = form.offsetWidth, h = form.offsetHeight, gap = 8;
    const left = Math.min(Math.max(8, (r.left + r.right - w) / 2), Math.max(8, innerWidth - w - 8));
    let top = r.top - h - gap;                                  // liefst boven Buzz, anders eronder
    if (top < 8) top = Math.min(r.bottom + gap, Math.max(8, innerHeight - h - 8));
    form.style.left = Math.round(left) + 'px';
    form.style.top = Math.round(top) + 'px';
  }
  followFrame = requestAnimationFrame(placeQuick);
}

function openQuick(open) {
  $('buzz-quick').classList.toggle('hidden', !open);
  if (open) {
    try { $('buzz').dismissSpeech(); } catch (_) { /* tekstballon dicht, zodat hij niet over het vraagvenster staat */ }
    cancelAnimationFrame(followFrame);
    placeQuick();
    $('buzz-quick-input').focus({ preventScroll: true });
  }
}

// ---- chatvenster

function placeChat() {
  // Handleiding open? Dan staat de chat links ervan, anders tegen de rechterrand.
  const manual = $('manual-panel');
  const open = manual && !manual.classList.contains('hidden');
  // Het Les-paneel staat ook rechts: Buzz en de chat schuiven er links van, ook onder 1100 px waar het over de inhoud ligt
  const les = $('les-panel');
  const lesW = les && !les.classList.contains('hidden') ? les.offsetWidth : 0;
  $('buzz-chat').style.right = Math.max(open ? manual.offsetWidth : 0, lesW) + 'px';
  fitStage();
}

// Buzz zweeft alleen over het deel van het scherm dat vrij is: niet onder de handleiding of de chat.
// Zit hij er net onder, dan vliegt hij naar de vrije kant.
let restW = 0;
function fitStage() {
  const stage = $('buzz-stage');
  if (!stage) return;
  const covered = el => (el && !el.classList.contains('hidden')) ? innerWidth - el.getBoundingClientRect().left : 0;
  // In het tabblad Scripts staan de lessen rechts, met de knoppen Terug en Verder onderaan: daar blijft Buzz vandaan
  const lessons = $('view-scripts') && !$('view-scripts').classList.contains('hidden') ? covered($('sc-lessons')) : 0;
  const width = Math.max(covered($('manual-panel')), covered($('buzz-chat')), lessons);   // Buzz mag wel over het Les-paneel heen
  stage.style.right = Math.max(0, width) + 'px';
  // Rustplek (figuurtje en spraakbel): links van het Les-paneel, zodat hij de lesknoppen niet afdekt
  restW = Math.max(width, covered($('les-panel')));
  const dock = $('buzz-dock');
  if (dock) dock.style.right = (14 + Math.max(0, restW)) + 'px';
  const buzz = $('buzz');
  if (!bridge || bridge.quiet || !buzz?.position) return;
  const limit = innerWidth - width;
  if (buzz.position.x > limit - 60) {
    safeCall(() => { void buzz.flyTo({ x: Math.max(80, limit - 110), y: Math.min(innerHeight - 90, buzz.position.y) }).catch(() => {}); });
  }
}

// Tabblad of lessenpaneel verandert: Buzz past zijn ruimte aan
document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => setTimeout(fitStage, 80)));
$('les-collapse')?.addEventListener('click', () => setTimeout(fitStage, 80));
// Het Les-paneel (rechts) opent of sluit: Buzz en de chat schuiven mee
if ($('les-panel')) {
  new MutationObserver(placeChat).observe($('les-panel'), { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('resize', placeChat);
}

function openChat(open) {
  $('buzz-chat').classList.toggle('hidden', !open);
  $('buzz-chat-open').classList.toggle('active', open);
  if (open) { openQuick(false); render(); $('buzz-input').focus(); }
  placeChat();
}

let enabledNow = false;
// Voor het Les-paneel: is Buzz er (out), rust hij in zijn dock (docked) of is hij niet beschikbaar (none)?
function buzzState() { document.body.dataset.buzz = !enabledNow ? 'none' : docked ? 'docked' : 'out'; }

function setEnabled(on) {
  enabledNow = on;
  buzzState();
  $('buzz-dock').classList.toggle('hidden', !on);
  $('buzz-chat-open').classList.toggle('hidden', !on);
  $('buzz-station')?.classList.toggle('hidden', !on);
  if (!on) { openQuick(false); openChat(false); bridge?.stop(); }
}

// Het figuurtje komt van /buzz/ (src/ van dcc-buzz). Lukt het laden niet, dan blijft Buzz weg en de rest werkt.
async function loadCharacter() {
  try {
    const mod = await import('/buzz/buzz.js');
    BUZZ_EVENTS = mod.BUZZ_EVENTS;
    SCENES = mod.SCENE_CATALOG || {};
    EFFECTS = mod.EFFECT_CATALOG || {};
    ANIMS = mod.ANIMATIONS || [];
    return !!customElements.get('buzz-assistant');
  } catch (e) {
    return false;
  }
}

// Gebeurtenissen van het paneel (de gastheer beslist; Buzz doet alleen het figuurtje)
const AVOID = () => [$('buzz-quick'), $('buzz-chat')];
let lastProactive = 0;
function proactive(buzz, text, state) {
  const now = Date.now();
  if (!bridge || docked || bridge.quiet || busy || B.ev_talk === false || now - lastProactive < (Number.isFinite(B.talk_gap) ? B.talk_gap : 90) * 1000 || buzz.state === 'hidden') return false;
  lastProactive = now;
  if (state) buzz.setState(state);
  buzz.speak(text, { proactive: true, duration: readTime(text), avoid: AVOID() });
  return true;
}

// Wat gebeurt er wanneer (de gastheer beslist, Buzz doet alleen de animatie):
//   script start      gedachtewolkje
//   script klaar      confetti over het hele scherm + feestje
//   script mislukt    uitroeptekens + hulp aanbieden (hooguit eens per 90 s praten)
//   script gestopt    rookwolkjes
//   noodstop          uitroeptekens
//   drone verbonden   vonken
//   drone geland      wakker + sterretjes (na het vliegen is Buzz weer actief)
//   drone vliegt      Buzz is stil
const fx = (buzz, name, extra = {}, sound = null) => {
  if (bridge.quiet) return;
  void buzz.playEffect(name, { attach: 'stage', ...extra }).catch(() => {});
  if (sound) audio.effectSound(sound);
};
const on = key => B[key] !== false;

function welcome(buzz) {
  if (!on('welcome')) return;
  let seen = false;
  try { seen = sessionStorage.getItem('buzz-welcome') === '1'; sessionStorage.setItem('buzz-welcome', '1'); } catch (_) { /* geen opslag: elke keer zwaaien */ }
  if (seen) return;
  setTimeout(() => {
    if (bridge.quiet) return;
    safeCall(() => { void buzz.playAnimation('enter'); });
    proactive(buzz, 'Hoi! Ik ben Buzz. Klik op mij als je een vraag hebt.', null);
    audio.effectSound('chirp');
  }, 900);
}

function hostEvents(buzz) {
  window.addEventListener('cf-les-klaar', () => {            // les afgesloten: Buzz is blij; in zijn dock blijft hij, daar alleen feestdeeltjes
    if (!bridge) return;
    fx(buzz, 'confetti', { count: 40, duration: 2000, intensity: 1.3 }, 'celebration');
    if (!docked) safeCall(() => { void buzz.celebrate(); });
  });
  window.addEventListener('cf-flight', e => {
    flightQuiet = !!e.detail.flying;
    applyQuiet();
    if (!e.detail.flying && !docked && on('ev_landed')) { safeCall(() => buzz.wakeUp()); fx(buzz, 'stars', { attach: 'buzz' }, 'sparkle'); }
  });
  window.addEventListener('cf-drone', () => { if (on('ev_drone')) fx(buzz, 'sparks', { attach: 'buzz' }, 'chirp'); });
  window.addEventListener('cf-script', e => {
    if (bridge.quiet) return;
    const d = e.detail;
    if (d.event === 'start') { if (on('ev_start')) fx(buzz, 'thought', { attach: 'buzz' }); }
    else if (d.event === 'error') {
      if (!on('ev_error')) return;
      fx(buzz, 'exclamations', { attach: 'buzz' }, 'error');
      proactive(buzz, 'Ik zie een foutmelding in de console. Klik op mij en vraag het als je wilt dat ik meekijk.', 'offering-help');
    } else if (d.event === 'exit' && d.ok) {
      if (!on('ev_ok')) return;
      fx(buzz, 'confetti', { count: 30, duration: 2600, intensity: 1.3 }, 'celebration');
      lastProactive = 0;
      proactive(buzz, 'Het script is klaar. Goed gedaan!', null);
      void buzz.celebrate();
    } else if (d.event === 'exit' && d.stopped) { if (on('ev_stop')) fx(buzz, 'smoke', { attach: 'buzz' }, 'puff'); }
    else if (d.event === 'emergency') { if (on('ev_stop')) fx(buzz, 'exclamations', { attach: 'buzz' }, 'bump'); }
  });
}
const safeCall = fn => { try { fn(); } catch (_) { /* Buzz mag het paneel nooit breken */ } };

// Te veel heen en weer slepen maakt Buzz duizelig (scene "Duizelig" van Buzz zelf)
function dizzyWhenShaken(buzz) {
  let path = 0, last = null, started = 0;
  buzz.addEventListener('pointerdown', e => { path = 0; last = { x: e.clientX, y: e.clientY }; started = Date.now(); });
  window.addEventListener('pointermove', e => {
    if (!last) return;
    path += Math.hypot(e.clientX - last.x, e.clientY - last.y);
    last = { x: e.clientX, y: e.clientY };
  });
  window.addEventListener('pointerup', () => {
    if (!last) return;
    const long = path > 1800 && Date.now() - started < 8000;
    last = null;
    if (long && !bridge.quiet) setTimeout(() => { void buzz.playScene('dizzy-drone').catch(() => {}); }, 450);
  });
}

// Alles wat Buzz kan, in een keuzelijst: scenes, losse effecten en bewegingen
const ANIM_LABELS = { hover: 'Zweven', blink: 'Knipperen', 'look-at': 'Rondkijken', 'follow-cursor': 'Muis volgen', think: 'Nadenken',
  speak: 'Praten', celebrate: 'Feestje', 'fly-to': 'Wegvliegen en terug', sleep: 'Slapen', 'wake-up': 'Wakker worden', enter: 'Binnenkomen', exit: 'Weggaan' };
function sceneMenu(buzz) {
  const select = $('buzz-scene'), play = $('buzz-scene-play');
  if (!select || !play) return;
  const group = (label, items) => {
    const g = document.createElement('optgroup'); g.label = label;
    items.forEach(([v, t]) => g.append(new Option(t, v))); select.append(g);
  };
  group('Scenes', Object.entries(SCENES).map(([n, sc]) => ['scene:' + n, sc.label + (sc.rare ? ' (zeldzaam)' : '')]));
  group('Effecten', Object.entries(EFFECTS).map(([n, label]) => ['effect:' + n, label]));
  group('Bewegingen', ANIMS.map(n => ['anim:' + n, ANIM_LABELS[n] || n]));
  play.addEventListener('click', async () => {
    if (bridge.quiet || busy) return;
    const [kind, name] = (select.value || '').split(':');
    try {
      if (kind === 'scene') await buzz.playScene(name);
      else if (kind === 'effect') await buzz.playEffect(name, { attach: name === 'confetti' ? 'stage' : 'buzz', count: name === 'confetti' ? 30 : undefined });
      else if (kind === 'anim') await buzz.playAnimation(name, name === 'fly-to' ? { target: { x: innerWidth * 0.5, y: innerHeight * 0.5 } } : {});
      else await buzz.playRandomScene();
    } catch (_) { /* onbekende of onderbroken animatie: negeren */ }
  });
}

// ---- Dock: Buzz rust in zijn dock (bovenbalk, links naast "Chat met Buzz"). Daar zegt hij niets uit zichzelf;
// de chatknop blijft werken. Alles hier gebeurt vanaf onze eigen pagina: dcc-buzz zelf is niet aangepast.
function applyQuiet() { bridge?.setQuiet(flightQuiet || docked); }

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(res => setTimeout(res, reduced() ? 0 : ms));

// Het huisje: luik open (open) en Buzz erin met alleen oogjes en propellers boven de rand (in)
function paintStation() {
  const st = $('buzz-station');
  if (!st) return;
  st.classList.toggle('in', docked);
  st.classList.toggle('open', docked);
  st.setAttribute('aria-pressed', String(docked));
  st.title = docked ? 'Buzz rust in zijn huisje. Klik om hem eruit te halen (Alt+B).' : 'Buzz naar zijn huisje sturen (Alt+B, of lang indrukken op Buzz).';
}

function saveDocked() { try { localStorage.setItem(DOCK_KEY, docked ? '1' : '0'); } catch (_) { /* geen opslag: dan niet onthouden */ } }

function restoreDock() {
  let was = false;
  try { was = localStorage.getItem(DOCK_KEY) === '1'; } catch (_) { /* standaard: niet in het dock */ }
  docked = was;
  $('buzz-dock').classList.toggle('docked', docked);
  if (docked) scaleBuzz($('buzz'), TINY, 0);
  applyQuiet();
  paintStation();
  buzzState();
}

const TINY = 0.16;                                  // zo klein is Buzz als hij bij zijn huisje aankomt
const FLY_MS = 700;
const GROW_MS = 450;
function houseSpot() {                                // waar Buzz heen vliegt: onderkant van het huisje
  const r = $('buzz-station').getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.bottom };
}
// Het schalen doen we op het element zelf (CSS), het vliegen doet dcc-buzz. Buzz kan niet tot in de balk komen
// (zijn eigen randmarge houdt hem iets onder de bovenkant); daar neemt het getekende kopje in het huisje het over.
// Schaalt het element rond punt C (waar hij uiteindelijk landt), anders schaalt de vliegafstand mee en komt hij er niet.
async function reach(buzz, spot) {
  const start = buzz.position;
  await buzz.flyTo(spot, { duration: 0 });
  const end = buzz.position;                        // de plek waar hij echt kan komen (zijn eigen randmarge telt mee)
  await buzz.flyTo(start, { duration: 0 });
  const r = buzz.getBoundingClientRect();
  buzz.style.transformOrigin = `${end.x - r.left}px ${end.y - r.top}px`;
  return end;
}
function scaleBuzz(buzz, to, ms) {
  buzz.style.transition = ms ? `scale ${ms}ms ease-in-out` : 'none';
  buzz.style.scale = String(to);
}

async function setDocked(on) {
  if (!bridge || docked === on) return;
  docked = on;
  buzzState();
  hintClose();
  saveDocked();
  const buzz = $('buzz'), dock = $('buzz-dock'), st = $('buzz-station');
  st.setAttribute('aria-pressed', String(on));
  const fly = (p, ms) => Promise.race([Promise.resolve(buzz.flyTo?.(p, { duration: ms })).catch(() => {}), new Promise(res => setTimeout(res, ms + 500))]);
  if (on) {
    openQuick(false);
    applyQuiet();                                   // geen spraak, geen scenes meer
    st.classList.add('open');                       // luik gaat open
    sfx.play('buzz_vlieg');
    if (!reduced()) {
      const end = await reach(buzz, houseSpot()).catch(() => null);
      scaleBuzz(buzz, TINY, FLY_MS);                // onderweg geleidelijk kleiner
      await fly(end || houseSpot(), FLY_MS);
    }
    if (!docked) return;                            // intussen weer uit het huisje gehaald
    dock.classList.add('docked');                   // het echte figuurtje is weg (onzichtbaar); het huisje toont oogjes en propeller
    scaleBuzz(buzz, TINY, 0);
    st.classList.add('in');
    sfx.play('buzz_dock');
  } else {
    st.classList.remove('in');                      // oogjes zakken weg
    await wait(300);
    if (docked) return;
    dock.classList.remove('docked');
    applyQuiet();
    safeCall(() => buzz.wakeUp());
    // Eerst ter plekke groter worden (het schalen rond zijn landingsplek houdt zijn positie kloppend), dan op volle grootte naar huis vliegen
    scaleBuzz(buzz, 1, reduced() ? 0 : GROW_MS);
    await wait(GROW_MS + 50);
    buzz.style.transition = ''; buzz.style.scale = ''; buzz.style.transformOrigin = '';
    sfx.play('buzz_vlieg');
    await fly({ x: Math.max(80, innerWidth - restW - 110), y: innerHeight - 90 }, reduced() ? 0 : FLY_MS);
    await wait(200);
    if (!docked) st.classList.remove('open');       // luik dicht: het huisje is leeg
  }
  paintStation();
}

function setupDock(buzz) {
  $('buzz-station')?.addEventListener('click', () => setDocked(!docked));
  // Alt+B: toetsenbordalternatief voor wie niet lang kan indrukken
  window.addEventListener('keydown', e => { if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'b') { e.preventDefault(); setDocked(!docked); } });
  // Lang indrukken zonder te slepen stuurt Buzz naar zijn dock. Slepen en klikken blijven zoals ze waren.
  let timer = 0, start = null;
  const cancel = () => { clearTimeout(timer); timer = 0; start = null; };
  buzz.addEventListener('pointerdown', e => {
    if (e.button > 0 || docked) return;
    cancel();
    start = { x: e.clientX, y: e.clientY };
    timer = setTimeout(() => { timer = 0; start = null; suppressInteract = true; void setDocked(true); }, LONG_PRESS_MS);
  });
  window.addEventListener('pointermove', e => { if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > PRESS_MOVE_PX) cancel(); });
  window.addEventListener('pointerup', () => { cancel(); setTimeout(() => { suppressInteract = false; }, 400); });
  window.addEventListener('pointercancel', cancel);
  buzz.addEventListener('contextmenu', e => e.preventDefault());   // touchscreen: geen menu midden in een lange druk
}

// ---- Hulphints van het Les-paneel: Buzz vliegt naar het doel en leest de tekst voor. Klik op de tekst sluit hem, dan gaat Buzz terug.
let hintOpen = false, hintTimer = 0;
function restSpot() { return { x: Math.max(80, innerWidth - restW - 110), y: innerHeight - 90 }; }
function hintClose() {
  clearTimeout(hintTimer);
  if (!hintOpen) return;
  hintOpen = false;
  const buzz = $('buzz');
  safeCall(() => buzz.dismissSpeech());
  if (!docked) safeCall(() => { void buzz.flyTo(restSpot(), reduced() ? { duration: 0 } : undefined).catch(() => {}); });
}
async function hintShow(d) {
  const buzz = $('buzz');
  if (d.fly && d.selector) sfx.play('buzz_vlieg');
  hintOpen = true;
  if (d.fly && d.selector) {
    const el = document.querySelector(d.selector), r = el && el.getBoundingClientRect();
    if (r && r.width) {
      const links = r.left > 260;                                   // naast het doel, aan de ruimste kant
      const x = Math.min(innerWidth - 100, Math.max(100, links ? r.left - 100 : r.right + 100));
      const y = Math.min(innerHeight - 90, Math.max(110, r.top + Math.min(r.height / 2, 60)));
      await Promise.race([Promise.resolve(buzz.flyTo({ x, y }, reduced() ? { duration: 0 } : undefined)).catch(() => {}), new Promise(res => setTimeout(res, 1500))]);
    }
  }
  if (!hintOpen || docked) return;
  sfx.play('buzz_hint');
  buzz.speak(d.text, { proactive: true, duration: readTime(d.text), avoid: AVOID() });
  clearTimeout(hintTimer);
  hintTimer = setTimeout(hintClose, readTime(d.text) + 1500);
}
window.addEventListener('cf-les-hint', e => {
  const d = e.detail;
  if (!bridge || docked || bridge.quiet || busy || document.body.dataset.buzz !== 'out') return;   // anders toont het Les-paneel de tip zelf
  d.handled = true;
  void hintShow(d);
});
window.addEventListener('cf-les-hint-close', hintClose);
// ---- Rondleiding (web/tour.js): Buzz komt zo nodig uit zijn dock, vliegt naast de ballon en gaat na afloop terug. De tekst staat in de ballon van de rondleiding.
let tourUndocked = false, tourFlew = false;
window.addEventListener('cf-tour-buzz', async e => {
  if (!bridge || bridge.quiet || busy) return;
  e.detail.handled = true;
  hintClose();
  if (docked) { tourUndocked = true; await setDocked(false); }
  tourFlew = true;
  safeCall(() => { void $('buzz').flyTo({ x: e.detail.x, y: e.detail.y }).catch(() => {}); });
});
window.addEventListener('cf-tour-finale', async e => {          // slot: een grote cirkel; zit Buzz in zijn huisje of is hij stil, dan doet hij niets en is er een fade
  const d = e.detail;
  if (!bridge || bridge.quiet || busy || docked || reduced()) return;
  d.handled = true;
  tourFlew = true;
  const buzz = $('buzz');
  for (const p of d.points) {
    await Promise.race([Promise.resolve(buzz.flyTo?.(p, { duration: d.ms })).catch(() => {}), new Promise(res => setTimeout(res, d.ms + 400))]);
  }
});
window.addEventListener('cf-tour-end', async () => {
  if (!bridge || !tourFlew) return;
  tourFlew = false;
  if (tourUndocked) { tourUndocked = false; await setDocked(true); }
  else safeCall(() => { void $('buzz').flyTo(restSpot(), reduced() ? { duration: 0 } : undefined).catch(() => {}); });
});
// Een klik op de tekst (of op Buzz tijdens een hint) sluit de hint, in plaats van het vraagvenster te openen
document.addEventListener('click', e => {
  if (hintOpen && (e.target === $('buzz') || $('buzz').contains(e.target))) { suppressInteract = true; setTimeout(() => { suppressInteract = false; }, 400); hintClose(); }
}, true);

export async function initBuzz() {
  const buzz = $('buzz');
  if (!buzz) return;
  let status = null;
  try { status = await (await fetch('/api/buzz/status')).json(); } catch (e) { /* server weg: Buzz blijft uit */ }
  if (!status || !status.usable) return;                 // niet geïnstalleerd of uit: geen Buzz en geen foutmelding
  if (!await loadCharacter()) return;
  load();
  bridge = new CharacterBridge(buzz, {
    stage: $('buzz-stage'),            // heel scherm: Buzz zweeft en vliegt vrij rond, zoals in Dions Lab op zijn podium
    avoid: [$('buzz-quick'), $('buzz-chat')],
    targets: { code_editor: $('code'), console: $('console'), lesson: null },
  });
  bridge.setPreset(['calm', 'balanced', 'playful'].includes(status.preset) ? status.preset : 'balanced');
  bridge.readTime = readTime;
  // Alles wat in Admin is ingesteld: gedrag, uiterlijk, geluid en scenes
  B = status.behavior || {};
  const num = (v, d) => Number.isFinite(v) ? v : d;
  audio = createAudio(() => ({ enabled: !!B.sound && !(bridge && bridge.quiet), volume: num(B.sound_volume, 0.5),
    pitch: num(B.sound_pitch, 1), voice: B.sound_voice || 'blips', cues: B.sound_cues !== false }));
  const weights = {};
  String(B.scene_weights || '').split(',').filter(Boolean).forEach(p => { const [n, w] = p.split('='); weights[n] = Number(w); });
  const interval = B.scene_min > 0 && B.scene_max >= B.scene_min ? { min: B.scene_min * 1000, max: B.scene_max * 1000 } : null;
  bridge.configure({ reactions: B.reactions !== false, easterEggs: B.surprises !== false, autonomous: B.autonomous !== false,
    activityLevel: num(B.activity, 1), motionIntensity: num(B.motion, 1), followCursor: B.follow_cursor !== false, blink: B.blink !== false,
    hoverSpeed: num(B.hover_speed, 1), hoverAmplitude: num(B.hover_amplitude, 4), rotorSpeed: num(B.rotor_speed, 1.15),
    scale: num(B.scale, 1), tilt: num(B.tilt, 0), sceneInterval: interval, sceneWeights: weights,
    audioEnabled: !!B.sound, audioAdapter: audio });
  restoreDock();
  setupDock(buzz);
  welcome(buzz);
  hostEvents(buzz);
  if (B.ev_dizzy !== false) dizzyWhenShaken(buzz);
  sceneMenu(buzz);

  // Snelle vraag
  buzz.addEventListener(BUZZ_EVENTS.interact, () => { if (suppressInteract || docked) return; openQuick($('buzz-quick').classList.contains('hidden')); });
  $('buzz-quick-close').addEventListener('click', () => openQuick(false));
  $('buzz-quick').addEventListener('submit', e => {
    e.preventDefault();
    const q = $('buzz-quick-input').value.trim();
    if (!q || busy) return;
    $('buzz-quick-input').value = '';
    openQuick(false);
    ask(q);
  });
  $('buzz-quick-input').addEventListener('keydown', e => { if (e.key === 'Escape') openQuick(false); });

  // Chatvenster
  $('buzz-chat-open').addEventListener('click', () => openChat($('buzz-chat').classList.contains('hidden')));
  $('buzz-chat-close').addEventListener('click', () => openChat(false));
  $('buzz-new').addEventListener('click', newChat);
  $('buzz-form').addEventListener('submit', e => {
    e.preventDefault();
    const q = $('buzz-input').value.trim();
    if (!q || busy) return;
    $('buzz-input').value = '';
    ask(q).then(() => $('buzz-input').focus());
  });
  $('buzz-input').addEventListener('keydown', e => { if (e.key === 'Escape') openChat(false); });
  const manual = $('manual-panel');
  if (manual) {
    new MutationObserver(placeChat).observe(manual, { attributes: true, attributeFilter: ['class', 'style'] });
    window.addEventListener('resize', placeChat);
  }
  // Eén keuze voor "script meesturen", op twee plekken
  const boxes = [$('buzz-share-code'), $('buzz-quick-share')];
  boxes.forEach(b => b.addEventListener('change', () => boxes.forEach(o => { o.checked = b.checked; })));
  render();

  // Aan of uit volgens Admin (komt mee met de instellingen van de server)
  window.addEventListener('cf-config', e => {
    setEnabled(!!e.detail.buzz);
    if (['calm', 'balanced', 'playful'].includes(e.detail.buzz_preset)) bridge.setPreset(e.detail.buzz_preset);
  });
  setEnabled(true);
  if (status.error) console.warn('Buzz:', status.error);
}

initBuzz();

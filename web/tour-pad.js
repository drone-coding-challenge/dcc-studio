// Getekende controller voor de controller-rondleiding: een eigen, algemene tekening (geen merk), de uitleg per knop en stick,
// en de live stand van de controller. Doet zelf niets met de drone: alleen lezen en tekenen.
// Bron van de uitleg: de indeling van het paneel (config.CONTROLLER via /api/settings) of, als de browser de controller zelf leest,
// de vaste indeling in app.js (PAD_BROWSER_INFO). Er is geen eigen indeling verzonnen.

const NS = 'http://www.w3.org/2000/svg';
const PARTS = ['ls', 'rs', 'a', 'b', 'x', 'y', 'lb', 'rb', 'back', 'start'];
const NAMES = { ls: 'Linker stick', rs: 'Rechter stick', a: 'Knop A', b: 'Knop B', x: 'Knop X', y: 'Knop Y', lb: 'Bovenknop links (LB)',
  rb: 'Bovenknop rechts (RB)', back: 'Knop Back of View', start: 'Knop Start of Menu' };
// Nummers zoals Linux (server) en zoals de browser (standard mapping) ze geven
const SERVER = { buttons: { 0: 'a', 1: 'b', 2: 'x', 3: 'y', 4: 'lb', 5: 'rb', 6: 'back', 7: 'start', 9: 'ls', 10: 'rs' },
  axes: { 0: ['ls', 'x'], 1: ['ls', 'y'], 3: ['rs', 'x'], 4: ['rs', 'y'] } };
const BROWSER = { buttons: { 0: 'a', 1: 'b', 2: 'x', 3: 'y', 4: 'lb', 5: 'rb', 8: 'back', 9: 'start', 10: 'ls', 11: 'rs' },
  axes: { 0: ['ls', 'x'], 1: ['ls', 'y'], 2: ['rs', 'x'], 3: ['rs', 'y'] } };
const LIT = 0.3;

const SVG = `<svg viewBox="0 0 300 190" role="img" aria-label="Getekende controller" class="tp-svg">
<path class="tp-body" d="M62 38 Q62 28 82 28 H218 Q238 28 238 38 L268 138 Q274 170 248 170 Q228 170 214 150 L202 132 H98 L86 150 Q72 170 52 170 Q26 170 32 138 Z"/>
<rect class="tp-part" data-part="lb" x="62" y="14" width="46" height="12" rx="6"/>
<rect class="tp-part" data-part="rb" x="192" y="14" width="46" height="12" rx="6"/>
<g class="tp-part tp-stick" data-part="ls"><circle class="tp-base" cx="90" cy="76" r="22"/><circle class="tp-knob" cx="90" cy="76" r="12"/></g>
<g class="tp-part tp-stick" data-part="rs"><circle class="tp-base" cx="182" cy="116" r="22"/><circle class="tp-knob" cx="182" cy="116" r="12"/></g>
<circle class="tp-part" data-part="y" cx="222" cy="52" r="10"/><circle class="tp-part" data-part="x" cx="202" cy="72" r="10"/>
<circle class="tp-part" data-part="b" cx="242" cy="72" r="10"/><circle class="tp-part" data-part="a" cx="222" cy="92" r="10"/>
<rect class="tp-part" data-part="back" x="124" y="66" width="18" height="10" rx="5"/><rect class="tp-part" data-part="start" x="158" y="66" width="18" height="10" rx="5"/>
<g class="tp-letters"><text x="222" y="56">Y</text><text x="202" y="76">X</text><text x="242" y="76">B</text><text x="222" y="96">A</text></g>
</svg>`;

export function drawPad() {
  const box = document.createElement('div');
  box.innerHTML = SVG;                   // vaste tekening uit deze file, geen tekst van buiten
  return box.firstElementChild;
}

// Eén blik op de controller: gevonden of niet, naam, of de indeling standaard is, wat elk onderdeel doet, en wat nu ingedrukt wordt.
export function padSource({ getState, schema, padInfo }) {
  const gp = getState()?.gamepad;
  if (gp) {                              // het paneel leest de controller zelf (USB)
    const standard = [0, 1, 3, 4].every(i => String(i) in gp.axes) && [0, 1, 2, 3, 4, 5, 6, 7].every(i => String(i) in gp.buttons);
    const map = schema?.settings?.CONTROLLER || { axes: {}, buttons: {} };
    const acts = schema?.controller_actions || { axes: {}, buttons: {} };
    const info = {};
    for (const [n, part] of Object.entries(SERVER.buttons)) {
      const a = map.buttons?.[n];
      if (a && a !== 'none') (info[part] = info[part] || { moves: [], press: [] }).press.push({ text: acts.buttons?.[a] || a, action: a });
    }
    for (const [n, [part, dir]] of Object.entries(SERVER.axes)) {
      const m = map.axes?.[n];
      if (m && m.action !== 'none') (info[part] = info[part] || { moves: [], press: [] }).moves.push({ dir, text: acts.axes?.[m.action] || m.action });
    }
    const emerg = Object.entries(SERVER.buttons).find(([n]) => map.buttons?.[n] === 'emergency');
    return { found: true, name: gp.name, standard, info,
      emergency: emerg ? NAMES[emerg[1]] || 'De noodstopknop' : null,
      live: () => liveFrom(getState()?.gamepad, SERVER) };
  }
  const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
  const pad = pads.find(p => p.mapping === 'standard') || pads[0];
  if (!pad) return { found: false };
  const I = padInfo || {};                 // vaste indeling uit app.js
  const info = {};
  const add = (part, kind, item) => { (info[part] = info[part] || { moves: [], press: [] })[kind].push(item); };
  if (I.a) add('a', 'press', { text: I.a }); if (I.b) add('b', 'press', { text: I.b }); if (I.back) add('back', 'press', { text: I.back, action: 'emergency' });
  if (I.ls_y) add('ls', 'moves', { dir: 'y', text: I.ls_y }); if (I.ls_x) add('ls', 'moves', { dir: 'x', text: I.ls_x });
  if (I.rs_y) add('rs', 'moves', { dir: 'y', text: I.rs_y }); if (I.rs_x) add('rs', 'moves', { dir: 'x', text: I.rs_x });
  return { found: true, name: pad.id, standard: pad.mapping === 'standard', info, emergency: NAMES.back,
    live: () => {
      const p = [...navigator.getGamepads()].filter(Boolean).find(q => q.id === pad.id);
      if (!p) return { on: new Set(), stick: {} };
      const axes = {}; p.axes.forEach((v, i) => { axes[i] = v; });
      const buttons = {}; p.buttons.forEach((b, i) => { buttons[i] = b.pressed; });
      return liveFrom({ axes, buttons }, BROWSER);
    } };
}

function liveFrom(gp, table) {
  const on = new Set(), stick = { ls: [0, 0], rs: [0, 0] };
  if (!gp) return { on, stick };
  for (const [n, part] of Object.entries(table.buttons)) if (gp.buttons[n]) on.add(part);
  for (const [n, [part, dir]] of Object.entries(table.axes)) {
    const v = Number(gp.axes[n]) || 0;
    stick[part][dir === 'x' ? 0 : 1] = Math.max(-1, Math.min(1, v));
    if (Math.abs(v) > LIT) on.add(part);
  }
  return { on, stick };
}

// Tekst bij één onderdeel, alleen platte tekst
export function describe(part, info) {
  const i = info[part];
  if (!i) return `${NAMES[part]}: doet niets in dit programma.`;
  const bits = [];
  for (const m of i.moves) bits.push(`${m.dir === 'y' ? 'omhoog of omlaag' : 'links of rechts'}: ${m.text}`);
  for (const p of i.press) bits.push(`${i.moves.length ? 'indrukken' : 'druk'}: ${p.text}`);
  return `${NAMES[part]}: ${bits.join('; ')}.`;
}

export function demoParts(src) { return PARTS.filter(p => src.info[p]); }

export function paint(svg, live, lit) {
  svg.querySelectorAll('[data-part]').forEach(el => {
    const id = el.dataset.part;
    el.classList.toggle('lit', (live && live.on.has(id)) || lit === id);
    if (el.classList.contains('tp-stick')) {
      const s = (live && live.stick[id]) || [0, 0];
      el.querySelector('.tp-knob').style.transform = `translate(${s[0] * 8}px, ${s[1] * 8}px)`;
    }
  });
}

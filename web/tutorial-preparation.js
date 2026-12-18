import { checklistRows, directions } from './tutorial-trainers.js';

const PAD_POSITIONS = {
  a0: [19.5, 44.5], a1: [19.5, 44.5], a3: [64.5, 63], a4: [64.5, 63],
  b0: [80, 53], b1: [87.5, 44.6], b2: [72.8, 44.8], b3: [80, 36.6],
  b4: [20, 24.5], b5: [79, 24.5], b6: [36.3, 35], b7: [63.6, 35],
  b8: [50, 35], b9: [19.5, 44.5], b10: [64.5, 63],
};

const simulatedSet = {
  status: 'connected', mode: 'idle', decks: [{ id: 'bcFlow2' }], x: 0, y: 0, zrange: 0.01,
  squal: 80, firmware: 'Simulator', vbat: 4.12, supervisor: 1,
  tutorial_preflight: [{ ok: true, text: 'Virtuele sensor- en accugegevens beschikbaar' }],
};

// Alleen de expliciet gekozen set en een actuele, aan die set gebonden waarneming.
export function observedSet(context) {
  if (context.simulation) return context.session.assigned ? context.flight?.preparation || null : null;
  if (context.test) {
    if (!context.session.assigned || context.fixture === 'missing') return null;
    return { ...simulatedSet,
      decks: context.fixture === 'no-deck' ? [] : simulatedSet.decks,
      fresh: context.fixture !== 'stale',
      tutorial_preflight: context.fixture === 'blocked' ? [{ ok: false, text: 'Preflight geblokkeerd (test)' }] : simulatedSet.tutorial_preflight,
    };
  }
  const { assigned } = context.session;
  const sample = context.sample;
  if (!assigned || !sample || context.catalog[assigned.name]?.uri !== assigned.uri) return null;
  const active = sample.drones?.[assigned.name];
  if (!active) return null;
  const age = sample.t - active.updated;
  return { ...active, fresh: Boolean(active.updated) && age >= 0 && age < 1 };
}

export function prepStatus(context) {
  const drone = observedSet(context);
  const link = drone?.status === 'connected' && drone.mode === 'idle' && drone.fresh;
  const deck = drone?.decks?.some(item => item.id === 'bcFlow2');
  const position = link && Number.isFinite(drone.x) && Number.isFinite(drone.y);
  const flow = link && deck && position && Number.isFinite(drone.zrange) && Number.isFinite(drone.squal) && drone.squal > 0;
  const controller = context.test ? context.fixture !== 'no-controller' : context.simulation || context.input?.values != null;
  const neutral = controller && (context.test ? context.fixture !== 'controller-active' :
    context.simulation || Object.values(context.input.values).every(value => value === 0));
  const preflight = flow && neutral && drone.supervisor != null && drone.tutorial_preflight?.length
    && drone.tutorial_preflight.every(item => item.ok);
  return { drone, link, deck, position, flow, controller, neutral, preflight: !!preflight };
}

function flightArea({ h, card, mediaUrl, checklist }) {
  const image = h('img', { alt: '', src: mediaUrl('media/playcity-schema.svg') });
  const stage = h('div', { class: 'trainer-mats', role: 'img', 'aria-label': 'Schematische matopstelling' }, image);
  const caption = h('p', { class: 'trainer-text' }, 'Matoppervlak 1,4 × 2 m. De docent bepaalt de veilige vliegzone.');
  const layout = h('select', { onchange: () => {
    const four = layout.value === '4';
    stage.classList.toggle('four', four);
    stage.replaceChildren(...Array.from({ length: four ? 4 : 1 }, () => image.cloneNode()));
    caption.textContent = `Matoppervlak ${four ? '2,8 × 4 m' : '1,4 × 2 m'}. De docent bepaalt de veilige vliegzone.`;
  } }, h('option', { value: '1' }, 'Eén mat'), h('option', { value: '4' }, 'Vier matten · 2 × 2'));
  card.append(h('label', {}, 'Voorbeeldopstelling ', layout), stage, caption);
  return checklist();
}

function controllerMap({ h, card, mediaUrl, complete, refresh, updateText }) {
  const img = h('img', { src: mediaUrl('media/8bit-ultimate-2c-top.jpg'), alt: '8BitDo Ultimate 2C Wired Controller van boven' });
  const figure = h('figure', { class: 'trainer-pad' }, img);
  const actions = h('ul', { class: 'trainer-items' });
  const status = h('p', { class: 'trainer-text', role: 'status' });
  const tested = new Set();
  const markers = new Map();
  function highlight(keys) {
    for (const [part, marker] of markers) marker.hidden = !keys.has(part);
    for (const item of actions.children) item.classList.toggle('active', keys.has(item.dataset.part));
  }
  card.append(figure, status, actions);
  let neutral = false, previousDevice, previousSignature = '';
  return {
    update(context) {
      const input = context.input;
      if (!input) { updateText(status, 'Wacht op de controllerconfiguratie van Studio.'); return; }
      const signature = JSON.stringify([input.axes, input.buttons, context.virtual]);
      if (previousSignature !== signature) {
        previousSignature = signature;
        tested.clear();
        markers.clear();
        figure.replaceChildren(img);
        const make = (key, entry, axis) => {
          const label = axis ? directions[entry.action]?.join(' / ') : input.buttonLabels?.[entry.action];
          const text = label || entry.action;
          const part = (axis ? 'a' : 'b') + key;
          const item = h('li', { 'data-part': part }, h('span', {}, entry.label), h('span', {}, text));
          if (Object.hasOwn(PAD_POSITIONS, part)) {
            const marker = h('i', { 'aria-hidden': 'true', hidden: true });
            const [x, y] = PAD_POSITIONS[part];
            marker.style.left = x + '%'; marker.style.top = y + '%';
            markers.set(part, marker); figure.append(marker);
          }
          if (context.virtual) item.append(h('button', { type: 'button', class: 'btn btn-sm', onclick: () => {
            tested.add(axis ? 'axis' : 'button'); highlight(new Set([part])); refresh();
          } }, 'Oefen'));
          return item;
        };
        actions.replaceChildren(...Object.entries(input.axes).map(([key, entry]) => make(key, entry, true)),
          ...Object.entries(input.buttons).map(([key, entry]) => make(key, entry, false)));
      }
      if (context.connection !== previousDevice) { previousDevice = context.connection; neutral = false; if (!context.virtual) tested.clear(); }
      if (!context.virtual) {
        const ready = context.training && input.values != null;
        const raw = context.sample?.gamepad;
        const moving = Object.entries(input.axes).filter(([axis, entry]) => Math.abs(input.values?.[entry.action] || 0) > 0.22
          && Math.abs(raw?.axes?.[axis] || 0) > 0.22);
        const held = Object.keys(input.buttons).filter(key => raw?.buttons?.[key]);
        if (ready && !moving.length && !held.length) neutral = true;
        const pressed = new Set(ready && neutral ? [...moving.map(([key]) => 'a' + key), ...held.map(key => 'b' + key)] : []);
        highlight(pressed);
        if (pressed.size && moving.length) tested.add('axis');
        if (pressed.size && held.length) tested.add('button');
        updateText(status, ready ? moving.map(([key, entry]) => entry.label + ' ' + Math.round((raw.axes[key] || 0) * 100) + '%').join(' · ')
          || 'Bedien één toegewezen stick en één toegewezen knop.' : 'Wacht op de motorloze oefenmodus.');
      } else {
        updateText(status, 'Virtuele controller · probeer een toegewezen stick en knop.');
      }
      if (tested.size === 2) complete();
    },
  };
}

function connection({ h, card, session, assign, complete, invalidate, updateText, refresh, labMode }) {
  const info = h('p', { class: 'trainer-text', role: 'status' });
  const select = h('select', { onchange: () => { matched.checked = false; assign(select.value); } });
  const panel = h('button', { class: 'btn btn-sm', type: 'button', onclick: () =>
    window.dispatchEvent(new CustomEvent('cf-tutorial-show-drone', { detail: { name: session.assigned?.name } })) }, 'Toon deze drone in Panel');
  const matched = h('input', { type: 'checkbox', onchange: () => { if (!matched.checked) invalidate(); refresh(); } });
  const observed = h('input', { type: 'checkbox', onchange: () => { if (!observed.checked) invalidate(); refresh(); } });
  const reaction = h('label', {}, observed, ' Ik heb gezien dat alleen mijn toegewezen drone op de motortest reageerde.');
  card.append(h('label', {}, 'Door de docent toegewezen set ', select), panel,
    h('label', {}, matched, ' Ik heb gecontroleerd dat dit mijn toegewezen set is.'), reaction, info);
  const instruction = h('p', { class: 'trainer-text' }, 'Gebruik op de dronekaart Verbinden. De bestaande knop Motortest vraagt om aparte bevestiging. Kijk samen met de docent welke fysieke set reageert.');
  card.append(instruction);
  let last = '';
  let bound = null, after = null;
  return {
    update(context) {
      const synthetic = context.simulation || context.test;
      panel.hidden = synthetic || labMode;
      instruction.hidden = synthetic;
      const names = synthetic ? ['Virtuele cursusset'] : Object.keys(context.catalog);
      const signature = names.join('\n');
      if (signature !== last) {
        last = signature;
        select.replaceChildren(h('option', { value: '' }, 'Kies de aangewezen set'),
          ...names.map(name => h('option', { value: name }, name)));
      }
      select.value = session.assigned?.name || '';
      panel.disabled = !session.assigned;
      const v = prepStatus(context);
      const identity = session.assigned ? [session.assigned.name, v.drone?.link_generation].join('/') : null;
      if (identity !== bound) {
        bound = identity;
        after = context.sample?.t ?? null;
        observed.checked = false;
      }
      const motor = v.drone?.motor_result;
      const motorMeasured = v.link && after !== null && motor?.ok === true && motor.finished > after
        && motor.link_generation === v.drone.link_generation;
      reaction.hidden = synthetic;
      observed.disabled = !motorMeasured;
      if (!motorMeasured) observed.checked = false;
      matched.disabled = !v.link;
      if (!v.link) matched.checked = false;
      updateText(info, v.link ? `${session.assigned.name} · ${synthetic ? 'simulatie' :
        motorMeasured ? 'verbonden, nieuwe motortest gemeten' : 'verbonden, wacht op afzonderlijke motortest'}` :
        session.assigned ? 'Wacht op een verbinding met verse telemetrie van deze set.' : 'Kies de toegewezen set.');
      if (v.link && matched.checked && (synthetic || (motorMeasured && observed.checked))) complete();
    },
  };
}

function flowDeck({ h, card, complete }) {
  const rows = checklistRows(h, ['Flow deck v2', 'Actuele telemetrie', 'Positie en vloerdata']);
  const estimator = h('p', { class: 'trainer-text' }, 'Estimatorstabiliteit wordt hier niet rechtstreeks gemeten.');
  card.append(rows.node, estimator);
  return { update(context) {
    const v = prepStatus(context);
    rows.set(0, v.deck ? 'Behaald' : 'Onbekend');
    rows.set(1, v.link ? 'Behaald' : 'Onbekend');
    rows.set(2, v.flow ? 'Behaald' : 'Onbekend');
    if (v.flow) complete();
  } };
}

function preflight({ h, card, checklist, complete, invalidate, refresh, updateText }) {
  let checked = false, last = '';
  const info = h('ul', { class: 'trainer-items' });
  const status = h('p', { class: 'trainer-text', role: 'status' });
  card.append(info, status);
  const fields = checklist(value => { checked = value; if (!value) invalidate(); refresh(); });
  return { update(context) {
    const v = prepStatus(context);
    const lines = [
      ['Toegewezen set en actuele telemetrie', v.link ? 'Beschikbaar' : 'Onbekend'],
      ['Controller', v.controller ? 'Beschikbaar' : 'Onbekend'], ['Flow deck v2 en positiegegevens', v.flow ? 'Beschikbaar' : 'Onbekend'],
      ['Sticks', v.neutral ? 'Neutraal' : v.controller ? 'Laat de sticks los' : 'Onbekend'],
      ...((v.drone?.tutorial_preflight || []).map(item => [item.text, item.ok ? 'In orde' : 'Controle nodig'])),
    ];
    const view = JSON.stringify(lines);
    if (view !== last) {
      last = view;
      info.replaceChildren(...lines.map(([text, value]) => h('li', {}, h('span', {}, text), h('span', { class: 'trainer-item-state' }, value))));
    }
    if (!v.link && checked) {
      checked = false;
      for (const box of fields.querySelectorAll('input:checked')) { box.checked = false; box.dispatchEvent(new Event('change')); }
    }
    updateText(status, v.preflight && checked ? 'Lescontrole bevestigd.' : 'Controleer de live status en bevestig elk fysiek punt.');
    if (v.preflight && checked) complete();
  } };
}

export const preparationComponents = {
  'flight-area': flightArea, 'controller-map': controllerMap,
  'assigned-set': connection, 'flow-deck': flowDeck, 'live-preflight': preflight,
};

import { checklistRows } from './tutorial-trainers.js';

function experiments({ h, card, step, complete, updateText }) {
  const checks = checklistRows(h, step.progress_items);
  const summary = h('p', { class: 'trainer-text', role: 'status' });
  const drone = h('span', { class: 'trainer-craft' }, '▲');
  const graphic = h('div', { class: 'trainer-world', role: 'img', 'aria-label': 'Illustratie van het virtuele experiment' }, drone);
  let small = false, large = false, heading = 0, afterTurn = false, moved = false;
  const observed = new Set();
  function record(index, message) {
    observed.add(index); checks.set(index, 'Behaald'); updateText(summary, message);
  }
  const btn = (label, action) => h('button', { type: 'button', class: 'btn btn-sm', onclick: action }, label);
  const release = btn('Laat de stick los', () => {
    if (!moved) return;
    drone.style.translate = '0 -4px';
    record(2, 'De virtuele drone remt na het loslaten af.');
  });
  const turn = btn('Draai een kwartslag', () => {
    heading = (heading + 90) % 360; drone.style.rotate = heading + 'deg';
  });
  const forward = scale => {
    const a = heading * Math.PI / 180;
    drone.style.translate = `${Math.sin(a) * scale}px ${-Math.cos(a) * scale}px`;
    moved = true;
    if (scale === 16) small = true; else large = true;
    if (small && large) record(0, 'Een grotere virtuele input gaf meer verplaatsing.');
    if (heading) { afterTurn = true; record(1, 'Vooruit volgde de nieuwe neusrichting.'); }
    if (!small || !large) updateText(summary, afterTurn ? 'De drone volgde zijn neus.' : 'Vergelijk een kleine en een grotere input.');
  };
  card.append(graphic, checks.node, h('div', { class: 'cur-bar' }, btn('Kleine input', () => forward(16)),
    btn('Grotere input', () => forward(38)), turn, release),
  summary, btn('Rond de reflectie af', () => {
    if (observed.size) complete();
    else updateText(summary, 'Voer eerst één experiment uit.');
  }));
}

function depth({ h, card, step, complete, updateText }) {
  const checks = checklistRows(h, step.progress_items);
  const drone = h('span', { class: 'trainer-craft' }, '▲');
  const point = h('span', { class: 'trainer-target' }, '⊕');
  const world = h('div', { class: 'trainer-world', role: 'img', 'aria-label': 'Virtuele oefening met doel en vaste oriëntatie' }, point, drone);
  const feedback = h('p', { class: 'trainer-text', role: 'status' });
  const sides = new Set();
  let x = 25, y = 55, advanced = false, angle = 0, attempted = false;
  const render = () => {
    drone.style.left = x + '%'; drone.style.top = y + '%'; drone.style.rotate = angle + 'deg';
  };
  const click = (name, callback) => h('button', { class: 'btn btn-sm', type: 'button', onclick: callback }, name);
  const controls = [[-10, 0, 'Links'], [10, 0, 'Rechts'], [0, -10, 'Vooruit'], [0, 10, 'Achteruit']];
  function move(dx, dy, label) {
    const a = angle * Math.PI / 180;
    x = Math.max(5, Math.min(95, x + dx * Math.cos(a) - dy * Math.sin(a)));
    y = Math.max(5, Math.min(95, y + dx * Math.sin(a) + dy * Math.cos(a)));
    render();
    if (advanced && angle === 0) { sides.add(label); if (sides.size === 4) { checks.set(1, 'Behaald'); attempted = true; } }
    if (!advanced && Math.hypot(x - 55, y - 55) <= 5) { checks.set(0, 'Behaald'); attempted = true; }
    updateText(feedback, advanced ? 'Bekijk de vaste oriëntatie tijdens de vier richtingen.' : 'Beweeg naar de virtuele doelmarkering.');
  }
  const mode = name => {
    advanced = name === 'advanced'; x = 25; y = 55; angle = 0; render();
    point.hidden = advanced;
    updateText(feedback, advanced ? 'Oefen vier richtingen met gelijkblijvende oriëntatie.' : 'Zoek de virtuele doelmarkering in het bovenaanzicht.');
  };
  card.append(h('div', { class: 'cur-bar' }, click('Extra Challenge · boven doel', () => mode('extra')),
    click('Advanced Challenge · vier richtingen', () => mode('advanced'))), world,
  h('div', { class: 'cur-bar' }, controls.map(([dx, dy, label]) => click(label, () => move(dx, dy, label))),
    click('Draai en verklaar', () => {
      if (!advanced) return;
      angle = (angle + 90) % 360; render();
      updateText(feedback, 'Benoem hoe de neusrichting de betekenis van vooruit verandert.');
    })), checks.node, feedback, click('Bevestig mijn reflectie', () => {
    if (!attempted) { updateText(feedback, 'Probeer eerst een van de twee uitdagingen.'); return; }
    if (advanced && angle) checks.set(2, 'Behaald');
    complete();
  }));
  mode('extra');
}

function result({ h, card, lesson, results }) {
  const words = { gedaan: 'Behaald', bekeken: 'Bekeken', overgeslagen: 'Overgeslagen' };
  for (const [mode, title, filter] of [
    ['sim', 'Simulatorresultaten', step => ['guided-flight', 'flight-practice'].includes(step.component)],
    ['hw', 'Fysieke voorbereiding', step => ['safety', 'usb', 'flight-area', 'connect', 'flow-check', 'preflight'].includes(step.id)],
    ['optional', 'Optionele opdrachten', step => step.optional],
  ]) {
    const list = h('ul', { class: 'trainer-items' }, lesson.steps.filter(filter).map(step =>
      h('li', {}, h('span', {}, step.titel), h('span', { class: 'trainer-item-state' },
        words[results(mode, step.id)] || 'Nog niet uitgevoerd'))));
    card.append(h('h3', {}, title), list);
  }
  card.append(h('label', { class: 'trainer-range' }, 'Korte reflectie · Wat hielp jou bij gecontroleerd bewegen?',
    h('textarea', { rows: '2', placeholder: 'Denk aan korte inputs, hoveren of de neusrichting.' })));
}

export const missionComponents = { experiments, depth, result };

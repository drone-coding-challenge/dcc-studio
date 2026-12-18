import { Drone3D } from './drone3d.js';

export const neutral = () => ({ vx: 0, vy: 0, yaw: 0, dz: 0 });
const hasInput = values => Object.values(values).some(value => Math.abs(value) > 0.1);
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const directions = {
  vx: ['Pitch achteruit', 'Pitch vooruit'],
  vy: ['Roll rechts', 'Roll links'],
  yaw: ['Yaw links', 'Yaw rechts'],
  dz: ['Hoogte omlaag', 'Hoogte omhoog'],
};

export function virtualSticks(h, refresh, axes = Object.keys(directions)) {
  const inputs = {}, values = neutral();
  const controls = h('div', { class: 'trainer-inputs' });
  for (const axis of axes) {
    const [negative, positive] = directions[axis];
    const input = inputs[axis] = h('input', { type: 'range', min: '-1', max: '1', step: '0.1', value: '0',
      oninput: () => { values[axis] = Number(input.value); refresh(); } });
    controls.append(h('label', {}, negative + ' ↔ ' + positive, input));
  }
  controls.append(h('button', { type: 'button', class: 'btn btn-sm', onclick: () => {
    for (const [axis, input] of Object.entries(inputs)) { input.value = '0'; values[axis] = 0; }
    refresh();
  } }, 'Sticks loslaten'));
  return { controls, values };
}

function stand(options, axes) {
  const { h, card, updateText, refresh } = options;
  const virtual = virtualSticks(h, refresh, axes);
  virtual.controls.classList.add('hidden');
  const status = h('p', { class: 'trainer-text', role: 'status' });
  card.append(virtual.controls, status);
  let neutralSeen = false, device = null;
  return {
    read(context) {
      virtual.controls.classList.toggle('hidden', !context.virtual);
      if (context.virtual) return virtual.values;
      const input = context.training && context.input;
      if (!input?.values) {
        neutralSeen = false;
        updateText(status, 'Wacht op de cursuscontroller en de motorloze oefenmodus.');
        return null;
      }
      if (device !== context.connection) { neutralSeen = false; device = context.connection; }
      if (!hasInput(input.values)) neutralSeen = true;
      if (!neutralSeen) updateText(status, 'Laat de sticks eerst los.');
      return neutralSeen ? input.values : null;
    },
    say(text) { updateText(status, text); },
  };
}

export function checklistRows(h, labels) {
  const rows = labels.map(label => {
    const state = h('span', { class: 'trainer-item-state' }, 'Nog niet uitgevoerd');
    return { row: h('li', {}, h('span', {}, label), state), state };
  });
  return {
    node: h('ul', { class: 'trainer-items' }, rows.map(row => row.row)),
    set(index, state) {
      const row = rows[index];
      if (row.state.textContent === state) return;
      row.state.textContent = state;
      row.row.classList.toggle('achieved', state === 'Behaald');
    },
  };
}

function stopTrainer({ h, card, complete, refresh, updateText }) {
  const labels = h('p', { class: 'trainer-text', role: 'status' });
  const checks = checklistRows(h, ['Spatiebalk', 'Ingestelde noodstopknop van de controller']);
  const stopped = [false, false];
  const demo = h('div', { class: 'cur-bar' },
    h('button', { class: 'btn btn-sm', onclick: () => { stopped[0] = true; refresh(); } }, 'Simuleer Spatie'),
    h('button', { class: 'btn btn-sm', onclick: () => { stopped[1] = true; refresh(); } }, 'Virtuele noodstopknop'));
  card.append(h('p', { class: 'trainer-text' },
    'Normale landing brengt de drone gecontroleerd omlaag. De Studio-noodstop zet motoren direct uit en ontarmt. De afzonderlijke motorstop in het Panel werkt op de gekozen drone.'),
  labels, checks.node, demo);
  let baseline = null, connection = null, virtualKey = null;
  return {
    update(context) {
      demo.classList.toggle('hidden', !context.virtual);
      const buttons = Object.values(context.input?.buttons || {}).filter(item => item.action === 'emergency');
      const names = buttons.map(item => item.label).join(' of ');
      updateText(labels, context.virtual ? 'Gebruik de twee virtuele bedieningen.' :
        context.training ? names ? 'Ingesteld op de controller · ' + names : 'Geen noodstopknop ingesteld.' :
          'Verbreek alle droneverbindingen en wacht op de motorloze oefenmodus.');
      if (!context.virtual) {
        if (!context.training || !context.input) {
          baseline = null; stopped.fill(false);
        } else {
          if (!baseline || connection !== context.connection) {
            baseline = { key: context.keyboard, pad: context.input.emergency };
            connection = context.connection;
            stopped.fill(false);
          }
          if (context.keyboard > baseline.key) stopped[0] = true;
          if (context.input.values && names && context.input.emergency > baseline.pad) stopped[1] = true;
        }
      } else if (context.simulation && context.training) {
        if (virtualKey === null) virtualKey = context.keyboard;
        if (context.keyboard > virtualKey) stopped[0] = true;
      }
      stopped.forEach((value, i) => checks.set(i, value ? 'Behaald' : 'Nog niet uitgevoerd'));
      if (stopped.every(Boolean)) complete();
    },
  };
}

function axisTrainer(options) {
  const { h, card, complete } = options;
  const stage = h('div', { class: 'trainer-drone', role: 'img', 'aria-label': 'Virtuele Crazyflie met bewegende assen' });
  const axes = Object.keys(directions);
  const checks = checklistRows(h, axes.flatMap(axis => directions[axis]));
  card.append(stage, checks.node);
  const input = stand(options);
  const seen = new Set();
  let model;
  let yaw = 0, height = 0.025, previous = 0;
  return {
    update(context) {
      if (model === undefined && stage.isConnected && stage.clientWidth) {
        try { model = new Drone3D(stage, { compact: true }); }
        catch { model = null; stage.textContent = '3D-weergave is niet beschikbaar. De stickuitslagen staan hieronder.'; }
      }
      const dt = clamp((context.now - previous) / 1000, 0, 0.12);
      previous = context.now;
      const values = input.read(context);
      if (!values) return;
      const active = [];
      axes.forEach((axis, i) => {
        const value = values[axis];
        if (Math.abs(value) <= 0.22) return;
        const index = i * 2 + Number(value > 0);
        const name = directions[axis][Number(value > 0)];
        active.push(name + ' · ' + Math.round(Math.abs(value) * 100) + '%');
        seen.add(index); checks.set(index, 'Behaald');
      });
      input.say(active.length ? active.join(' / ') : 'Sticks neutraal');
      yaw = (yaw - values.yaw * dt * 110 + 360) % 360;
      height = clamp(height + values.dz * dt * 0.12, 0.005, 0.13);
      model?.update({ roll: values.vy * -24, pitch: values.vx * -24, yaw, z: height });
      if (seen.size === 8) complete();
    },
    dispose() { model?.dispose(); },
  };
}

function hoverTrainer(options) {
  const { h, card, complete, refresh } = options;
  const tried = [false, false], craft = h('span', { class: 'trainer-craft' }, '▲');
  const trail = h('span', { class: 'trainer-trail' });
  const stage = h('div', { class: 'trainer-world', role: 'img', 'aria-label': 'Bovenaanzicht van de virtuele drone' }, trail, craft);
  const checks = checklistRows(h, ['Zonder positieondersteuning', 'Met Hover mode']);
  const toggle = h('input', { type: 'checkbox', onchange: () => { moved = false; neutralBefore = false; refresh(); } });
  card.append(h('label', { class: 'trainer-text' }, toggle, ' Hover mode'), stage, checks.node);
  const input = stand(options, ['vx', 'vy']);
  let x = 50, y = 50, dx = 0, dy = 0, moved = false, neutralBefore = false, previous = 0;
  return {
    update(context) {
      const dt = clamp((context.now - previous) / 1000, 0, 0.12);
      previous = context.now;
      const values = input.read(context);
      if (!values) { moved = false; neutralBefore = false; return; }
      const move = Math.hypot(values.vx, values.vy) > 0.22;
      if (!move) neutralBefore = true;
      if (move && neutralBefore && dt > 0) moved = true;
      if (!move && moved) { tried[Number(toggle.checked)] = true; moved = false; }
      const damping = Math.exp(-dt * (toggle.checked ? 5 : 0.4));
      dx = clamp((dx - values.vy * dt * 110) * damping, -55, 55);
      dy = clamp((dy - values.vx * dt * 110) * damping, -55, 55);
      x = clamp(x + dx * dt, 8, 92); y = clamp(y + dy * dt, 8, 92);
      craft.style.left = x + '%'; craft.style.top = y + '%';
      trail.style.left = x + '%'; trail.style.top = y + '%';
      trail.style.width = Math.hypot(dx, dy) * 0.8 + 'px';
      trail.style.transform = `rotate(${Math.atan2(-dy, -dx)}rad)`;
      input.say(move ? 'Virtuele drone beweegt' : Math.hypot(dx, dy) > 1 ? 'Virtuele drone remt af of drijft door' : 'Virtuele drone staat stil');
      tried.forEach((value, i) => checks.set(i, value ? 'Behaald' : 'Nog niet uitgevoerd'));
      if (tried.every(Boolean)) complete();
    },
  };
}

export const trainerComponents = {
  estop: stopTrainer,
  concepts: ({ card }) => card.classList.add('trainer-concepts'),
  axes: axisTrainer,
  'hover-demo': hoverTrainer,
};

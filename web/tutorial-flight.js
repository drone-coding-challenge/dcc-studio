import { checklistRows, clamp, directions, neutral, virtualSticks } from './tutorial-trainers.js';

export const phases = ['takeoff', 'hover', 'pitch-flight', 'roll-flight', 'yaw-flight', 'height-flight', 'land'];
export const phaseLabels = ['Opstijgen', 'Hoveren', 'Vooruit en achteruit', 'Links en rechts', 'Yaw', 'Hoogte', 'Landen'];
export const phaseAxes = { 'pitch-flight': 'vx', 'roll-flight': 'vy', 'yaw-flight': 'yaw', 'height-flight': 'dz' };
const flightLabels = { ground: 'Op de grond', air: 'In de lucht', landing: 'Daalt', landed: 'Veilig geland' };

function fixtureFrame(phase, scenario) {
  const limit = phase === 'takeoff' ? 10 : phase === 'land' ? null : 30;
  const passed = scenario === 'flight-passed';
  return {
    phase, state: passed && phase === 'land' ? 'landed' : 'air', grounded: passed && phase === 'land',
    seconds: passed ? limit : 0, limit, observed: [passed, passed], completed: passed ? [phase] : [],
    x: 0.1, y: 0.2, z: phase === 'land' && passed ? 0 : 0.39, yaw: 20,
    fault: scenario === 'stale' ? 'Verouderde telemetrie · oefening onderbroken.' :
      scenario === 'interrupted' ? 'Vlucht onderbroken · opnieuw proberen na landing.' : '',
  };
}

export function flightDisplay({ h, updateText }) {
  const drone = h('span', { class: 'trainer-craft' }, '▲');
  const world = h('div', { class: 'trainer-world flight-view', role: 'img', 'aria-label': 'Vluchtpositie in de les-simulator' }, drone);
  const state = h('p', { class: 'trainer-text', role: 'status' });
  const timer = h('progress', { max: '30', value: '0' });
  const time = h('span', { class: 'trainer-text' });
  const positions = h('p', { class: 'trainer-text' });
  return {
    node: h('div', { class: 'flight-status' }, state, world, h('div', { class: 'flight-timer' }, timer, time), positions),
    draw(frame) {
      updateText(state, frame?.fault || (frame?.off_axis ? 'Gebruik de gevraagde as. De timer pauzeert.' :
        flightLabels[frame?.state] ?? 'Wacht op de simulator.'));
      drone.hidden = !frame;
      timer.parentElement.hidden = !frame?.limit;
      if (!frame) { updateText(positions, ''); return; }
      timer.max = frame.limit || 1;
      timer.value = frame.seconds || 0;
      updateText(time, frame.limit ? `${Math.floor(frame.seconds || 0)} / ${frame.limit} s` : '');
      updateText(positions, `Hoogte ${Math.round(frame.z * 100)} cm · neus ${Math.round((frame.yaw + 3600) % 360)}°`);
      drone.style.left = `${clamp(50 + frame.y * 24, 5, 95)}%`;
      drone.style.top = `${clamp(50 - frame.x * 26, 5, 95)}%`;
      drone.style.transform = `translate(-50%, -50%) rotate(${-frame.yaw}deg)`;
    },
  };
}

function guidedFlight(options) {
  const { h, card, step, complete, refresh, sendFlight, updateText } = options;
  const phase = step.id, axis = phaseAxes[phase];
  const display = flightDisplay(options);
  const checks = axis ? checklistRows(h, directions[axis]) : null;
  const note = h('p', { class: 'trainer-text' });
  const control = virtualSticks(h, refresh, axis ? [axis] : []);
  const takeoff = h('button', { type: 'button', class: 'btn btn-sm', onclick: () => sendFlight('takeoff') }, 'Virtueel opstijgen');
  const land = h('button', { type: 'button', class: 'btn btn-sm', onclick: () => sendFlight('land') }, 'Virtueel landen');
  const reset = h('button', { type: 'button', class: 'btn btn-sm', onclick: () => sendFlight('reset') }, 'Nieuwe simulatiepoging');
  card.append(note, display.node, checks?.node, control.controls, h('div', { class: 'cur-bar' }, takeoff, land, reset));
  let phaseAt = -Infinity, sentAt = 0;
  return { update(context) {
    const active = context.simulation && !context.test;
    const frame = context.test ? fixtureFrame(phase, context.fixture) : context.flight?.exercise === 'guided' ? context.flight : null;
    updateText(note, active ? axis ? `Oefen beide richtingen · ${directions[axis].join(' / ')}.` : 'Studio-simulator voor Les 1.'
      : context.test ? 'Tutorial Lab · gesimuleerde vluchtstatus.' : 'Deze begeleide vlucht is beschikbaar in Studio-simulatiemodus.');
    control.controls.hidden = !active || !axis || !context.virtual;
    takeoff.hidden = !active || phase !== 'takeoff';
    takeoff.disabled = frame?.state !== 'ground' || !frame.neutral || !!frame.fault;
    land.hidden = !active;
    land.disabled = frame?.state !== 'air';
    reset.hidden = !active || !frame?.fault || !frame.grounded;
    display.draw(frame);
    if (frame?.fault && context.fixture !== 'flight-passed') {
      checks?.set(0, 'Opnieuw proberen'); checks?.set(1, 'Opnieuw proberen');
    } else {
      frame?.observed?.forEach((value, i) => checks?.set(i, value ? 'Behaald' : 'Nog niet uitgevoerd'));
    }
    if (frame?.completed?.includes(phase) && !frame.fault) complete(frame.proof);
    if (!active) return;
    if (frame?.phase !== phase && context.now - phaseAt > 650) {
      phaseAt = context.now;
      sendFlight('phase', { phase });
    }
    if (context.now - sentAt >= 100) {
      sentAt = context.now;
      const values = context.virtual ? control.values : context.training && context.input?.values;
      if (values) sendFlight('input', { phase, values });
      else if (!axis && !context.input?.values) sendFlight('input', { phase, values: neutral() });
    }
  } };
}

function missionFlight(options) {
  const { h, card, step, sendFlight, complete, refresh, updateText, resetOutcome } = options;
  const practice = step.id === 'core-flight';
  const exercise = practice ? 'practice' : 'challenge';
  const groups = practice ? phases.map(phase => [phase]) : [['takeoff', 'hover'], ['pitch-flight', 'roll-flight'], ['yaw-flight'], ['return-home'], ['land']];
  const checks = checklistRows(h, step.progress_items);
  const display = flightDisplay(options);
  const control = virtualSticks(h, refresh);
  const note = h('p', { class: 'trainer-text' });
  const start = h('button', { type: 'button', class: 'btn btn-sm', onclick: () => { review.checked = false; sendFlight('reset', { exercise }); resetOutcome(); } }, 'Begin nieuwe poging');
  const takeoff = h('button', { type: 'button', class: 'btn btn-sm', onclick: () => sendFlight('takeoff') }, 'Virtueel opstijgen');
  const land = h('button', { type: 'button', class: 'btn btn-sm', onclick: () => sendFlight('land') }, 'Virtueel landen');
  const review = h('input', { type: 'checkbox', onchange: refresh });
  const reviewRow = h('label', {}, review, ' Ik heb het traject en de obstakelvrije uitvoering in de simulator geobserveerd.');
  card.append(note, checks.node, display.node, control.controls, h('div', { class: 'cur-bar' }, start, takeoff, land), reviewRow);
  let sentAt = 0;
  return { update(context) {
    const simulated = context.simulation && !context.test;
    const fixtureComplete = context.test && context.fixture === 'mission-passed';
    const host = context.flight;
    const frame = context.test ? {
      ...fixtureFrame('land', context.fixture), exercise, grounded: fixtureComplete, state: fixtureComplete ? 'landed' : 'air',
      completed: fixtureComplete ? groups.flat() : [], objective: fixtureComplete,
    } : host?.exercise === exercise ? host : null;
    updateText(note, context.test ? 'Tutorial Lab · gesimuleerd missieresultaat.' : simulated
      ? 'Alle virtuele bewegingsassen zijn beschikbaar. Gebruik korte inputs en land bewust.'
      : 'Open de les in Studio-simulatiemodus voor deze opdracht.');
    control.controls.hidden = !simulated || !frame || !context.virtual;
    start.hidden = !simulated;
    start.disabled = !!host && !host.grounded;
    takeoff.hidden = !simulated;
    takeoff.disabled = frame?.state !== 'ground' || !frame.neutral;
    land.hidden = !simulated;
    land.disabled = frame?.state !== 'air';
    reviewRow.hidden = practice || !frame?.objective;
    display.draw(frame);
    groups.forEach((items, i) => checks.set(i, frame?.fault ? 'Opnieuw proberen' :
      items.every(item => frame?.completed.includes(item)) ? 'Behaald' :
        context.fixture === 'stale' || (!host && !context.test) ? 'Onbekend' :
          frame?.state === 'air' ? 'Bezig' : 'Nog niet uitgevoerd'));
    if (frame?.objective && (practice || review.checked)) complete(frame.proof);
    if (simulated && frame && context.now - sentAt >= 100) {
      sentAt = context.now;
      const values = context.virtual ? control.values : context.training && context.input?.values;
      if (values) sendFlight('input', { phase: exercise, values });
    }
  } };
}

export const flightComponents = {
  'guided-flight': guidedFlight, 'flight-practice': missionFlight, 'flight-challenge': missionFlight,
};

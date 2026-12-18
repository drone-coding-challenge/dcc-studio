// Een les kiest alleen een geregistreerde component. De componenten krijgen tekst en meetwaarden.
import { trainerComponents } from './tutorial-trainers.js';
import { conceptComponents } from './tutorial-concepts.js';
import { preparationComponents } from './tutorial-preparation.js';
import { flightComponents } from './tutorial-flight.js';
import { missionComponents } from './tutorial-missions.js';
const equipment = [
  ['Bitcraze Crazyflie 2.1 Brushless', 'crazyflie-2-1-brushless-angle-with-propguards.jpg'],
  ['Prop guards', 'guard'],
  ['Flow deck v2', 'crazyflie-flow-deck-v2-angle-top.jpg'],
  ['Accu', 'crazyflie-lipo-battery-angle.jpg'],
  ['Crazyradio 2.0', 'crazyradio-2-angle-with-antenna-attached.jpg'],
  ['8BitDo Ultimate 2C Wired Controller', '8bit-ultimate-2c-top.jpg'],
  ['USB-kabel', 'cable'],
  ['Cursuslaptop', 'hp-elitebook-front.jpg'],
  ['Playcity-speelmat · 140 × 200 cm', 'playcity-schema.svg'],
];

const icons = {
  guard: 'M8 21a9 9 0 1 1 13-13M7 17a6 6 0 1 1 10-10M13 11l-2 2',
  cable: 'M7 4h6v5H7zM8 2v2m4-2v2m-2 5v8a4 4 0 0 0 8 0v-3m-2-3h4v3h-4z',
};

function svg(tag, attrs, ...children) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  el.append(...children);
  return el;
}

function usbDiagram() {
  const radio = svg('g', { class: 'usb-drawing-device' },
    svg('path', { d: 'M19 54V24q0-4 4-4h3q4 0 4 4v30M47 61h27v12H47' }),
    svg('rect', { x: 10, y: 54, width: 42, height: 26, rx: 5 }),
    svg('path', { d: 'M19 63h7m-7 7h15' }),
    svg('circle', { class: 'usb-port', cx: 77, cy: 67, r: 4 }));
  const laptop = svg('g', { class: 'usb-laptop' },
    svg('rect', { x: 90, y: 16, width: 150, height: 70, rx: 7 }),
    svg('rect', { x: 98, y: 24, width: 134, height: 54, rx: 2 }),
    svg('path', { d: 'M90 86h150l11 15H79zM143 91h44M109 37h30m-30 9h52m-52 10h22' }));
  const controller = svg('g', { class: 'usb-drawing-device' },
    svg('path', { d: 'M251 94h17q9 0 9-9V44q0-7 7-7h14m-2-3h8v6h-8z' }),
    svg('path', { d: 'M299 81c-7 13-16 13-16 3l3-24c1-8 7-12 15-12h21c8 0 14 4 15 12l3 24c0 10-9 10-16-3l-5-7h-15zM310 68h7m-3.5-3.5v7' }),
    svg('circle', { cx: 300, cy: 60, r: 4 }),
    svg('circle', { cx: 327, cy: 63, r: 3 }),
    svg('circle', { class: 'usb-port', cx: 251, cy: 94, r: 4 }));
  return {
    image: svg('svg', { viewBox: '0 0 350 112', class: 'usb-diagram', role: 'img', 'aria-label':
      'Crazyradio rechtstreeks in de laptop en bedrade controller via een USB-kabel' }, laptop, radio, controller),
    radio, controller,
  };
}

const deviceText = {
  absent: 'Niet aangesloten', detected: 'Gedetecteerd · beschikbaarheid nog niet bevestigd',
  available: 'Beschikbaar', waiting: 'Wacht op input', ready: 'Gereed · stickbeweging ontvangen',
  disconnected: 'Losgekoppeld', error: 'Fout · Studio kan het apparaat niet gebruiken',
  unknown: 'Status onbekend', unsupported: 'Ander apparaat gedetecteerd',
  busy: 'Gedetecteerd · radioservice bezet',
};

export function hardwareStatus(radio, controller, moved, safe, observing) {
  const radioState = radio?.state || 'unknown';
  let controllerState = controller?.state || 'unknown';
  if (controllerState === 'available' && observing) controllerState = moved ? 'ready' : 'waiting';
  const ready = safe && observing && radioState === 'available' && controllerState === 'ready';
  let reason;
  if (!safe) reason = 'Wacht tot Studio veilig kan observeren. Houd de drone uit en sluit actieve scripts af.';
  else if (!observing) reason = 'Wacht op bevestiging van de oefenmodus.';
  else if (ready) reason = 'USB-controle geslaagd. Je kunt verder.';
  else if (radioState !== 'available') reason = 'Crazyradio 2.0 moet beschikbaar zijn. Controleer de USB-poort.';
  else if (!['waiting', 'ready'].includes(controllerState)) reason = 'Sluit de bedrade cursuscontroller aan en controleer de kabel.';
  else reason = 'Beweeg een stick nadat de oefening is gestart.';
  return { radio: radioState, controller: controllerState, ready, reason };
}

function hardwareComponent({ h, card, updateText }) {
  const diagram = usbDiagram();
  const label = (name) => {
    const text = h('span', { class: 'usb-device-state' });
    const row = h('li', { class: 'usb-device' }, h('strong', {}, name), text);
    return { row, text };
  };
  const radio = label('Crazyradio 2.0'), controller = label('8BitDo Ultimate 2C');
  card.append(diagram.image, h('ul', { class: 'usb-devices', 'aria-live': 'polite' }, radio.row, controller.row));
  return {
    patch(state) {
      for (const key of ['radio', 'controller']) {
        const row = key === 'radio' ? radio : controller;
        const value = state[key];
        if (row.row.dataset.state !== value) {
          row.row.dataset.state = value;
          diagram[key].setAttribute('data-state', value);
        }
        updateText(row.text, deviceText[value] || deviceText.unknown);
      }
    },
  };
}

const components = {
  ...trainerComponents,
  ...conceptComponents,
  ...preparationComponents,
  ...flightComponents,
  ...missionComponents,
  goals: ({ h, card, lesson }) => card.prepend(h('p', { class: 'cur-lesson-name' }, lesson.titel)),
  mission: ({ h, card }) => card.append(h('ol', { class: 'cur-route', 'aria-label': 'Route door de les' },
    ['Aansluiten', 'Oefenen', 'Vliegen', 'Landen'].map(value => h('li', {}, value)))),
  equipment: ({ h, card, mediaUrl }) => card.append(h('ul', { class: 'cur-equipment' },
    equipment.map(([name, asset]) => {
      const picture = asset in icons
        ? svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, svg('path', { d: icons[asset] }))
        : h('img', { alt: '', src: mediaUrl('media/' + asset), loading: 'lazy' });
      return h('li', {}, picture, h('span', {}, name));
    }))),
  'safety-checklist': ({ checklist }) => checklist(),
  'hardware-status': hardwareComponent,
};

function manualChecklist({ h, card, step, updateText }, onChecklist) {
    const progress = h('p', { class: 'cur-check-count', role: 'status' });
    const checks = step.items.map(() => h('input', { type: 'checkbox' }));
    const fields = h('fieldset', { class: 'cur-safety' }, h('legend', {}, 'Fysieke controle'),
      checks.map((check, i) => h('label', {}, check, h('span', {}, step.items[i]))), progress);
    const change = () => {
      const count = checks.filter(check => check.checked).length;
      updateText(progress, `${count} van ${checks.length} gecontroleerd`);
      onChecklist(count === checks.length);
    };
    checks.forEach(check => {
      check.addEventListener('change', change);
      check.addEventListener('keydown', event => {
        if (event.key === 'Enter' && !event.repeat) { event.preventDefault(); check.click(); }
      });
    });
    progress.textContent = `0 van ${checks.length} gecontroleerd`;
    fields.append(h('small', { class: 'muted' }, 'Met het toetsenbord vink je af met Enter.'));
    card.append(fields);
    return fields;
}

export function mountTutorialComponent(name, options) {
  if (Object.hasOwn(components, name)) return components[name]({
    ...options, checklist: (callback = options.onChecklist) => manualChecklist(options, callback),
  });
}

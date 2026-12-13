// Veiligheid van de rondleiding: zolang hij loopt (en daarna tot alles los is) doet geen toets en geen controller iets met de drone.
// Alleen de Noodstop werkt altijd. app.js vraagt hier blocked() voor elk commando dat een drone bedient.
const guard = { active: false, hold: false };
const held = new Set();            // toetsen die nu ingedrukt zijn (zonder Spatie, Escape en modifiers)
const FREE = new Set([' ', 'escape', 'shift', 'control', 'alt', 'meta', 'capslock']);

window.addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (!FREE.has(k)) held.add(k); }, true);
window.addEventListener('keyup', e => held.delete(e.key.toLowerCase()), true);
window.addEventListener('blur', () => held.clear());

export const blocked = () => guard.active || guard.hold;
export const tourActive = () => guard.active;
export const CONTROL_TYPES = ['move', 'takeoff', 'land', 'arm', 'disarm', 'hold_height'];

export function begin() { guard.active = true; guard.hold = true; }
export function end() { guard.active = false; guard.hold = true; }     // hold blijft tot checkIdle() "alles los" meldt

// Elke tik van app.js: padIdle = alle sticks in het midden en alle knoppen los (of geen controller)
export function checkIdle(padIdle) {
  if (!guard.active && guard.hold && padIdle && held.size === 0) guard.hold = false;
}

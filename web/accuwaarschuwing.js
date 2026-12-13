// Waarschuwing voor een lege accu: alleen een band op het scherm. Geen geluid en geen actie op de drone.
// Alles wat je wilt aanpassen staat hier bovenaan.
const LOW_PCT = 5;        // onder dit percentage: "bijna leeg"
const EMPTY_PCT = 1;      // bij dit percentage of lager: "leeg"
const CLEAR_PCT = 7;      // de waarschuwing verdwijnt pas boven dit percentage (voorkomt flikkeren)
const TEXT_LOW = 'Accu bijna leeg: land de drone en laad de accu op of vervang hem.';
const TEXT_EMPTY = 'Accu leeg: laad de accu op in het laadstation of vervang hem. Een drone met een buzzer gaat nu piepen.';

const band = document.getElementById('accu-warn');
const level = {};        // drone -> 0 (geen), 1 (bijna leeg), 2 (leeg): wat nu geldt, met hysterese
const closed = {};       // drone -> niveau dat de gebruiker heeft gesloten

function levelFor(prev, pct) {
  if (pct <= EMPTY_PCT) return 2;
  if (pct < LOW_PCT) return Math.max(prev, 1);
  return prev && pct <= CLEAR_PCT ? prev : 0;      // tussen 5% en 7% blijft een lopende waarschuwing staan
}

// drones: { naam: { live, pct } } met pct in procenten (0 tot 100)
export function updateBatteryWarning(drones) {
  if (!band) return;
  const names = Object.keys(drones);
  for (const n of names) {
    const d = drones[n];
    if (d.live && !Number.isFinite(d.pct)) continue;      // ongeldige meting (NaN, ontbreekt): niets veranderen
    level[n] = d.live ? levelFor(level[n] || 0, d.pct) : 0;
    if (level[n] === 0) closed[n] = 0;                  // weer in orde: sluiten vergeten
  }
  for (const n of names) if (closed[n] && level[n] > closed[n]) closed[n] = 0;   // verslechterd: komt terug
  const rows = names.filter(n => level[n] > 0 && !(closed[n] >= level[n]));
  const multi = names.length > 1;
  const key = '#' + rows.map(n => n + level[n]).join('|');
  if (band.dataset.key === key) return;                 // niets veranderd: niet opnieuw opbouwen
  band.dataset.key = key;
  band.replaceChildren(...rows.map(n => {
    const row = document.createElement('div');
    row.className = 'accu-row' + (level[n] === 2 ? ' empty' : '');
    row.setAttribute('role', 'alert');
    const t = document.createElement('span');
    t.className = 'accu-text';
    t.textContent = (multi ? `Drone ${n}: ` : '') + (level[n] === 2 ? TEXT_EMPTY : TEXT_LOW);
    const x = document.createElement('button');
    x.className = 'btn btn-ghost btn-sm';
    x.textContent = '✕';
    x.title = 'Sluiten';
    x.setAttribute('aria-label', 'Waarschuwing sluiten');
    x.onclick = () => { closed[n] = level[n]; band.dataset.key = ''; updateBatteryWarning(last); };
    row.append(t, x);
    return row;
  }));
  band.classList.toggle('hidden', rows.length === 0);
  document.documentElement.style.setProperty('--accu-h', rows.length ? band.offsetHeight + 'px' : '0px');
}
let last = {};
export const feedBatteryWarning = d => { last = d; updateBatteryWarning(d); };

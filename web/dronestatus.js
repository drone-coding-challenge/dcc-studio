// Statuslabel per drone (rood/oranje/groen/blauw/grijs), in de bovenbalk van elk tabblad en in de dronekaart.
// De kleur komt van de server (core/sensors.py drone_health); hier komt alleen "Script actief" bij.

export const SCRIPT_HEALTH = {
  level: 'script', label: 'Script actief', short: 'script actief',
  why: 'Een script gebruikt de Crazyradio, dus het paneel ziet de drone nu niet. Wacht tot het script klaar is, of druk op Stop.',
  page: '08-scripts.md#paneel-en-scripts-het-verschil',
};
const OFF = { level: 'off', label: 'offline', short: 'niet verbonden', why: 'Niet verbonden met het paneel. Klik op Verbinden.', page: null };

export const healthOf = (t, scriptBusy) => scriptBusy ? SCRIPT_HEALTH : (t && t.health) || OFF;

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let pop = null;
function closePop() { if (pop) { pop.remove(); pop = null; } }
function openPop(btn, name, h) {
  const same = pop && pop.dataset.d === name;
  closePop();
  if (same) return;
  pop = document.createElement('div');
  pop.className = 'dstat-pop';
  pop.dataset.d = name;
  pop.innerHTML = `<b>Drone ${esc(name)}: ${esc(h.label)}</b><p>${esc(h.why)}</p>` +
    (h.page ? `<a class="manual-link" href="/handleiding/${esc(h.page)}">Lees meer in de handleiding</a>` : '');
  document.body.appendChild(pop);
  const r = btn.getBoundingClientRect();
  pop.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - pop.offsetWidth - 8))}px`;
  pop.style.top = `${r.bottom + 6}px`;
}
document.addEventListener('click', e => { if (!e.target.closest('.dstat') && (!e.target.closest('.dstat-pop') || e.target.closest('a'))) closePop(); });

// drones: {naam: health}. Alleen opnieuw tekenen als er iets veranderd is (anders sluit de uitleg bij elke tik).
export function renderStatusBar(el, drones, scriptBusy) {
  if (!el) return;
  const items = Object.entries(drones).map(([n, h]) => [n, scriptBusy ? SCRIPT_HEALTH : h]);
  const key = JSON.stringify(items);
  if (el.dataset.key === key) return;
  el.dataset.key = key;
  el.replaceChildren(...items.map(([n, h]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `dstat dstat-${h.level}`;
    b.title = h.why;
    b.setAttribute('aria-label', `Drone ${n}: ${h.label}. ${h.why}`);
    b.innerHTML = `<i class="dstat-dot" aria-hidden="true"></i><span class="dstat-t"><span class="dstat-full">Drone ${esc(n)}: </span>` +
      `<span class="dstat-short">${esc(n)}: </span>${esc(h.short || h.label)}</span>`;
    b.addEventListener('click', () => openPop(b, n, h));
    return b;
  }));
  if (pop && !items.some(([n]) => n === pop.dataset.d)) closePop();
  fit(el);
}

// Past het niet op één regel, dan alleen "A: tekst" (de rest staat bij hover); de balk gaat nooit over twee regels.
function fit(el) {
  el.classList.remove('compact');
  if (el.scrollWidth > el.clientWidth) el.classList.add('compact');
}
window.addEventListener('resize', () => document.querySelectorAll('.drone-status').forEach(fit));

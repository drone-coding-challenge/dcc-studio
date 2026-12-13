// Kleine geluidjes voor het Les-paneel en Buzz. Alles wordt met Web Audio in de browser gemaakt: geen bestanden, geen externe bronnen.
// De AudioContext ontstaat pas na de eerste klik of toets van de gebruiker, nooit bij het laden van de pagina.
const VOLUME = 0.12;            // laag volume (0 tot 1)
const KEY = 'cf-sfx';           // '0' = uit; niets bewaard = aan

let ctx = null, master = null;
let on = true;
try { on = localStorage.getItem(KEY) !== '0'; } catch (e) { /* opslag niet beschikbaar: aan */ }

function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ctx = new AC(); master = ctx.createGain(); master.gain.value = VOLUME; master.connect(ctx.destination); } catch (e) { ctx = null; return; }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
}
['pointerdown', 'keydown'].forEach(t => document.addEventListener(t, unlock, { capture: true, passive: true }));

// Eén toon: begin- en eindfrequentie, kort, met zachte aanzet en uitloop
function tone(at, dur, f0, f1 = f0, type = 'sine', vol = 1, lowpass = 0) {
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let out = g;
  o.connect(g);
  if (lowpass) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lowpass; g.connect(f); out = f; }
  out.connect(master);
  o.start(t); o.stop(t + dur + 0.02);
}

const SOUNDS = {
  stap_klaar:     () => { tone(0, 0.12, 660); tone(0.1, 0.16, 880); },
  auto_door:      () => tone(0, 0.05, 1200, 900, 'triangle', 0.6),
  checklist_ok:   () => tone(0, 0.04, 900, 450, 'square', 0.35),
  verbonden:      () => tone(0, 0.2, 440, 700),
  verbinding_weg: () => tone(0, 0.28, 420, 280, 'sine', 0.6),
  buzz_hint:      () => { tone(0, 0.06, 1400, 1700, 'triangle', 0.6); tone(0.07, 0.06, 1800, 2000, 'triangle', 0.6); tone(0.14, 0.08, 1500, 1900, 'triangle', 0.6); },
  buzz_vlieg:     () => tone(0, 0.3, 140, 210, 'sawtooth', 0.5, 700),
  buzz_dock:      () => { tone(0, 0.1, 320, 200, 'sine', 0.7); tone(0.09, 0.05, 700, 500, 'triangle', 0.3); },
  tour_stap:      () => tone(0, 0.07, 780, 980, 'sine', 0.5),
  tour_zoem:      () => tone(0, 0.9, 150, 320, 'sawtooth', 0.4, 600),
  tour_klaar:     () => { tone(0, 0.08, 880, 880, 'triangle', 0.7); tone(0.09, 0.14, 1320, 1320, 'triangle', 0.7); },
  les_klaar:      () => [523, 659, 784, 1047].forEach((f, i) => tone(i * 0.08, 0.1, f, f, 'sine', 0.8)),
};

export const sfx = {
  get enabled() { return on; },
  setEnabled(v) {
    on = !!v;
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) { /* ok */ }
    if (on) unlock();
  },
  play(name) {
    if (!on || !ctx || !SOUNDS[name]) return;           // nog geen klik van de gebruiker: stil
    if (ctx.state === 'suspended') { ctx.resume().catch(() => {}); return; }
    try { SOUNDS[name](); } catch (e) { /* geluid mag nooit iets breken */ }
  },
};

// Links naar de eigen handleiding. Ze openen in het zijpaneel (zie openHandleiding in app.js), niet fullscreen of in
// een nieuw tabblad. Middelklik en Ctrl+klik openen gewoon de losse pagina.

const URL_RE = /\/handleiding\/[\w\-]+(?:\.md)?(?:#[\w\-]+)?/g;

export function manualLink(href, label = 'dit hoofdstuk') {
  const a = document.createElement('a');
  a.className = 'manual-link';
  a.href = href;
  a.textContent = label;
  return a;
}

// Zet de tekst in el; elk /handleiding/… in de tekst wordt een link (de tekst zelf blijft tekst, nooit HTML).
export function setLinkedText(el, text) {
  el.textContent = '';
  let last = 0;
  for (const m of String(text).matchAll(URL_RE)) {
    el.append(text.slice(last, m.index), manualLink(m[0]));
    last = m.index + m[0].length;
  }
  el.append(text.slice(last));
  return el;
}

// Klik op een handleidinglink: open het zijpaneel op dat hoofdstuk en die kop (zonder modifier-toets).
export function initManualLinks(openHandleiding) {
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href^="/handleiding/"]');
    if (!a) return;
    if (a.closest('#manual-panel')) return;
    const m = a.getAttribute('href').match(/^\/handleiding\/([\w\-]+)(?:\.md)?(?:#([\w\-]+))?$/);
    if (!m) return;
    e.preventDefault();
    openHandleiding(m[1], m[2]);
  });
}

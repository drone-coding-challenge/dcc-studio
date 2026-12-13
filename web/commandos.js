// Commando's-overzicht rechts bij de scripts (alleen in de modus Expert). Het paneel kan klein, en de ruimte
// ernaast verdwijnt in de andere modi, zodat de editor het hele tabblad krijgt.
import { onMode } from './mode.js';

const $ = id => document.getElementById(id);

export function initCommandos() {
  const view = $('view-scripts'), side = $('sc-lessons'), frame = $('les-cmds');
  $('les-collapse').addEventListener('click', () => view.classList.toggle('les-small'));
  onMode(mode => {
    const on = mode === 'expert';
    side.classList.toggle('hidden', !on);
    view.classList.toggle('no-side', !on);
    if (on && !frame.src.includes('commandos')) {
      const theme = window.CFTheme ? window.CFTheme.get() : 'dark';
      frame.src = '/handleiding/12-commandos.md?thema=' + theme;
    }
  });
}

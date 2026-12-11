// Dominion - Entwicklerportal: helles oder dunkles Theme. Laeuft vor dem ersten Zeichnen der Seite.
(() => {
  'use strict';
  const KEY = 'k9theme';
  const stored = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const system = () => (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  const current = () => (stored() === 'light' || stored() === 'dark' ? stored() : system());
  const apply = () => { document.documentElement.dataset.theme = current(); };
  apply();
  window.k9Theme = {
    current,
    toggle() {
      const next = current() === 'light' ? 'dark' : 'light';
      try { localStorage.setItem(KEY, next); } catch (e) { /* ohne Speicher gilt die Wahl nur fuer diese Seite */ }
      document.documentElement.dataset.theme = next;
      return next;
    },
  };
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { if (!stored()) apply(); });
  }
})();

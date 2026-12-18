// SPDX-License-Identifier: AGPL-3.0-only
// Sprache der Oberflaeche: Deutsch ist die Quellsprache, Englisch kommt aus lang-en.js.
// Weitere Sprache: lang-xx.js nach dem Muster von lang-en.js anlegen und hier in LANGS eintragen.
(function () {
  'use strict';
  const LANGS = { de: { label: 'Deutsch', locale: 'de-CH', dict: null }, en: { label: 'English', locale: 'en-GB', dict: window.K9_EN || {} } };
  let lang = null;
  try { lang = localStorage.getItem('gw-lang') || localStorage.getItem('dom-lang'); } catch (e) { /* kein Speicher */ }
  // ?lang=en oder ?lang=de in der Adresse (z. B. Link aus der Einladungsmail) gewinnt und wird gemerkt
  try { const q = new URLSearchParams(location.search).get('lang'); if (LANGS[q]) { lang = q; localStorage.setItem('gw-lang', q); } } catch (e) { /* egal */ }
  if (!LANGS[lang]) lang = String(navigator.language || 'de').toLowerCase().startsWith('de') ? 'de' : 'en';
  const dict = LANGS[lang].dict;
  document.documentElement.lang = lang;
  window.T = function (s) {
    return dict && typeof s === 'string' && Object.prototype.hasOwnProperty.call(dict, s) ? dict[s] : s;
  };
  window.k9Lang = {
    current: lang, locale: LANGS[lang].locale, all: Object.keys(LANGS).map((k) => [k, LANGS[k].label]),
    ago: function (n, unit) { return lang === 'en' ? n + ' ' + ({ 'Min.': 'min', 'Std.': 'h', 'Tagen': 'days' })[unit] + ' ago' : 'vor ' + n + ' ' + unit; },
    set: function (l) { if (!LANGS[l] || l === lang) return; try { localStorage.setItem('gw-lang', l); } catch (e) { /* egal */ } location.reload(); },
  };
})();

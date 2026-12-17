// Gildwerk: Diktieren in jedes mehrzeilige Textfeld.
// Nutzt die Spracherkennung des Browsers (Chrome, Edge, Safari). Wo es sie nicht gibt, erscheint kein Knopf.
(() => {
  'use strict';
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return;

  const IDLE = T('🎤 Diktieren');
  const ERRORS = {
    'not-allowed': T('Das Mikrofon ist für diese Seite nicht erlaubt. Im Browser links neben der Adresse freigeben.'),
    'service-not-allowed': T('Die Spracherkennung ist in diesem Browser gesperrt.'),
    'audio-capture': T('Kein Mikrofon gefunden.'),
    network: T('Die Spracherkennung ist gerade nicht erreichbar. In Chrome oder Edge klappt es am besten.'),
    'language-not-supported': T('Deutsch wird von der Spracherkennung dieses Browsers nicht unterstützt.'),
  };
  let active = null;

  // Text an der Schreibmarke einfügen, mit Leerzeichen zum Wort davor.
  function insert(ta, text) {
    text = text.trim();
    if (!text) return;
    if (ta.isContentEditable) {
      // Blatt des Texteditors: an der Schreibmarke einfügen, wie getippt.
      const sel = document.getSelection();
      if (!(sel.rangeCount && ta.contains(sel.anchorNode))) ta.focus();
      document.execCommand('insertText', false, text + ' ');
      return;
    }
    const start = ta.selectionStart == null ? ta.value.length : ta.selectionStart;
    const end = ta.selectionEnd == null ? start : ta.selectionEnd;
    const before = ta.value.slice(0, start);
    const after = ta.value.slice(end);
    const piece = (before && !/\s$/.test(before) ? ' ' : '') + text + (after && !/^[\s.,;:!?]/.test(after) ? ' ' : '');
    ta.value = before + piece + after;
    const pos = before.length + piece.length;
    ta.setSelectionRange(pos, pos);
    ta.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function stop() {
    if (!active) return;
    active.wanted = false;
    try { active.rec.stop(); } catch (e) { /* lief schon nicht mehr */ }
  }

  function start(ta, btn, hint) {
    const rec = new SR();
    const me = { rec, wanted: true, failed: false };
    rec.lang = T(k9Lang.locale);
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (ev) => {
      let interim = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        if (ev.results[i].isFinal) insert(ta, ev.results[i][0].transcript);
        else interim += ev.results[i][0].transcript;
      }
      hint.textContent = interim || T('Sprich jetzt …');
    };
    rec.onerror = (ev) => {
      if (ev.error === 'no-speech' || ev.error === 'aborted') return;
      me.failed = true;
      me.wanted = false;
      hint.textContent = ERRORS[ev.error] || T('Diktieren hat nicht geklappt (') + ev.error + ').';
    };
    rec.onend = () => {
      // Der Browser beendet nach einer Sprechpause von selbst; solange gewünscht, weiterhören.
      if (me.wanted && active === me && document.body.contains(ta)) {
        try { rec.start(); return; } catch (e) { /* dann eben beenden */ }
      }
      if (active === me) active = null;
      btn.classList.remove('on');
      btn.textContent = IDLE;
      if (!me.failed) hint.textContent = '';
    };
    active = me;
    btn.classList.add('on');
    btn.textContent = T('■ Diktat beenden');
    hint.textContent = T('Sprich jetzt …');
    try { rec.start(); } catch (e) { me.wanted = false; hint.textContent = T('Diktieren hat nicht geklappt.'); rec.onend(); }
    ta.focus();
  }

  function enhance(ta) {
    if (ta.dataset.mic) return;
    ta.dataset.mic = '1';
    const hint = document.createElement('span');
    hint.className = 'mic-hint';
    hint.setAttribute('aria-live', 'polite');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mic';
    btn.textContent = IDLE;
    btn.title = T('Text sprechen statt tippen. Satzzeichen ansagen: «Punkt», «Komma», «neue Zeile».');
    btn.onclick = (ev) => {
      ev.preventDefault();
      const mine = btn.classList.contains('on');
      stop();
      if (!mine) start(ta, btn, hint);
    };
    const bar = document.createElement('div');
    bar.className = 'micbar';
    bar.append(btn, hint);
    anchorOf(ta).after(bar);
  }

  // <gw-runde3:dictate> Die Leiste kommt UNTER das Feld, nie daneben oder darüber: Steht das Feld in einer waagrechten
  // Reihe (Flex-Reihe, Raster mit Spalten, Editor mit Zeilennummern), geht sie hinter die ganze Reihe.
  function anchorOf(ta) {
    let a = ta;
    for (let i = 0; i < 4; i++) {
      const p = a.parentElement;
      if (!p || p.matches('.main, body, form, .stack, .card, label, .field, .rt, .rt-pad')) break;
      const cs = getComputedStyle(p);
      const row = (cs.display.includes('flex') && !cs.flexDirection.startsWith('column')) || (cs.display.includes('grid') && cs.gridTemplateColumns.trim().split(/\s+/).length > 1);
      if (!row) break;
      a = p;
    }
    return a;
  }

  const scan = () => document.querySelectorAll('textarea, [data-dictate]').forEach(enhance);
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('hashchange', stop);
  scan();
})();

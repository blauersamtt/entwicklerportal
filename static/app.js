// Entwicklerportal (Oberflaeche). Reines JavaScript ohne Bauschritt. made by zerokool.ch
// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';

  const $app = document.getElementById('app');
  const state = { user: null };
  // Erscheinungsbild (Name, Untertitel, Logo, Akzentfarbe): kommt vom Server (api/branding), der Admin stellt es ein.
  const brand = { name: 'Gildwerk', subtitle: 'Gildwerk', accent: '', login_text: '', logo: '', setup: false };
  const wizard = { step: 0 };

  const BUG_STATUS = { neu: T('Neu'), bestaetigt: T('Bestätigt'), in_arbeit: T('In Arbeit'), behoben: T('Behoben'), geschlossen: T('Geschlossen'), nicht_reproduzierbar: T('Nicht reproduzierbar'), duplikat: T('Duplikat') };
  const BUG_OPEN = ['neu', 'bestaetigt', 'in_arbeit'];
  const BUG_BADGE = { neu: 'hot', bestaetigt: 'warn', in_arbeit: 'cy', behoben: 'good', geschlossen: '', nicht_reproduzierbar: '', duplikat: '' };
  const SEVERITY = { blocker: T('Blocker'), hoch: T('Hoch'), mittel: T('Mittel'), niedrig: T('Niedrig') };
  const AREAS = ['Spielablauf', 'Einheiten', 'Gebäude', 'Bot / KI', 'Mehrspieler', 'Oberfläche', 'Steuerung', 'Grafik', 'Ton', 'Absturz', 'Leistung', 'Sonstiges'];
  const IDEA_STATUS = { neu: T('Neu'), diskussion: T('In Diskussion'), geplant: T('Geplant'), umgesetzt: T('Umgesetzt'), abgelehnt: T('Abgelehnt'), duplikat: T('Duplikat') };
  const PAGE = 22;
  const pageOf = {};
  const IDEA_BADGE = { neu: 'hot', diskussion: 'warn', geplant: 'cy', umgesetzt: 'good', abgelehnt: '' };
  const IDEA_CATS = ['Spielablauf', 'Einheiten', 'Gebäude', 'Rassen', 'Karte', 'Story', 'Oberfläche', 'Mehrspieler', 'Ton & Grafik', 'Sonstiges'];
  const ROLES = { admin: T('Admin'), member: T('Mitarbeiter') };

  // ------------------------------------------------------------ Helfer

  function h(tag, attrs, ...kids) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
      else if (k === 'class') node.className = v;
      else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'selected') node[k] = v;
      else node.setAttribute(k, v === true ? '' : v);
    }
    add(node, kids);
    return node;
  }
  function add(node, kids) {
    for (const kid of kids.flat(Infinity)) {
      if (kid == null || kid === false) continue;
      node.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return node;
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); return node; }

  // Projekte: Das gewählte Projekt geht bei jeder Anfrage mit (Kopfzeile, und als Cookie für Bilder und Downloads).
  const proj = { cur: 'main', list: null };
  function setProject(slug, quiet) {
    proj.cur = slug || 'main';
    try { localStorage.setItem('gw-project', proj.cur); } catch (e) { /* privat */ }
    document.cookie = 'gw_p=' + proj.cur + '; path=' + location.pathname.replace(/[^/]*$/, '') + '; SameSite=Lax';
    if (!quiet) { location.hash = '#/'; location.reload(); }
  }
  (function initProject() {
    const m = /[?&]p=([a-z0-9-]+)/.exec(location.search);
    let cur = m ? m[1] : null;
    if (m) history.replaceState(null, '', location.pathname + location.hash);
    try { cur = cur || localStorage.getItem('gw-project'); } catch (e) { /* privat */ }
    setProject(cur || 'main', true);
  })();

  async function api(method, path, body, raw) {
    const opts = { method, credentials: 'same-origin', headers: { 'X-K9': '1', 'X-K9-Project': proj.cur } };
    if (raw) { opts.body = raw.body; opts.headers['Content-Type'] = raw.type; }
    else if (body !== undefined) { opts.body = JSON.stringify(body); opts.headers['Content-Type'] = 'application/json'; }
    let res;
    try { res = await fetch('api/' + path, opts); }
    catch (e) { throw new Error('Der Server ist nicht erreichbar.'); }
    let data = {};
    try { data = await res.json(); } catch (e) { /* leer */ }
    if (!res.ok) {
      if (res.status === 404 && data.error === 'Projekt nicht gefunden.' && proj.cur !== 'main') { setProject('main'); return new Promise(() => {}); }
      if (res.status === 401 && state.user) { state.user = null; render(); }
      throw new Error(T(data.error || '') || T('Fehler ') + res.status);
    }
    return data;
  }

  function toast(text, bad) {
    const t = h('div', { class: 'toast' + (bad ? ' bad' : '') }, text);
    document.getElementById('toasts').append(t);
    setTimeout(() => t.remove(), bad ? 7000 : 3500);
  }
  async function run(fn, okText) {
    try { await fn(); if (okText) toast(okText); return true; }
    catch (e) { toast(e.message, true); return false; }
  }

  function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
  function fmtDate(iso, short) {
    if (!iso) return '–';
    const d = new Date(iso);
    if (isNaN(d)) return iso;
    const o = short ? { day: '2-digit', month: '2-digit', year: 'numeric' } : { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' };
    return d.toLocaleString(k9Lang.locale, o);
  }
  function fmtSize(n) {
    if (n == null) return '–';
    if (n > 1e9) return (n / 1073741824).toFixed(2) + T(' GB');
    if (n > 1e6) return (n / 1048576).toFixed(1) + T(' MB');
    return Math.max(1, Math.round(n / 1024)) + T(' KB');
  }
  const isAdmin = () => state.user && state.user.role === 'admin';
  const badge = (text, cls) => h('span', { class: 'badge ' + (cls || '') }, text);
  // Vermerk der Bearbeitung an Bugs und Ideen: gelesen und wo eingeplant.
  const planTag = (x) => (x && x.plan ? h('span', { class: 'badge cy', title: T('Von Claude gelesen und eingeplant') }, T('✓ Gelesen · ') + x.plan) : null);
  const field = (label, input, hint) => h('label', { class: 'f' }, h('span', {}, label), input, hint ? h('small', {}, hint) : null);
  // Zeile «Bezeichnung: Wert» in einer Seitenspalte (z. B. Umfragen); ohne Wert keine Zeile.
  const sideRow = (ic, label, val) => (val == null ? null : h('div', { class: 'ds-row' }, h('span', { class: 'ds-l' }, icon(ic), label), h('div', { class: 'ds-v' }, val)));
  function select(options, value, attrs) {
    return h('select', attrs || {}, options.map(([v, label]) => h('option', { value: v, selected: String(v) === String(value) }, label)));
  }
  const btn = (label, onclick, cls) => h('button', { type: 'button', class: cls || '', onclick }, label);
  function header(title, sub, ...actions) {
    return h('div', { class: 'head' }, h('div', {}, h('h1', {}, title), sub ? h('p', {}, sub) : null), h('div', { class: 'row right' }, actions));
  }
  // ---------- Avatare: Bild, sonst Initialen auf einer Farbe aus dem Namen
  const people = { byName: new Map(), byId: new Map(), loaded: false, skew: 0 };
  const ONLINE_MS = 3 * 60 * 1000;
  // Wie lange ist jemand schon weg? «online», «vor 5 Min.», «vor 3 Std.», «gestern», «vor 4 Tagen», sonst das Datum.
  function seen(who) {
    const p = typeof who === 'string' ? people.byName.get(who) : who && who.id != null ? people.byId.get(who.id) || who : who;
    const t = p && p.last_seen ? Date.parse(p.last_seen) : NaN;
    if (isNaN(t)) return { online: false, text: T('noch nie'), at: null };
    const ms = Date.now() + people.skew - t;
    const min = Math.floor(ms / 60000), hrs = Math.floor(min / 60), days = Math.floor(hrs / 24);
    const text = ms < ONLINE_MS ? 'online' : min < 60 ? k9Lang.ago(min, 'Min.') : hrs < 24 ? k9Lang.ago(hrs, 'Std.')
      : days === 1 ? T('gestern') : days < 30 ? k9Lang.ago(days, 'Tagen') : fmtDate(p.last_seen, true);
    return { online: ms < ONLINE_MS, text, at: p.last_seen };
  }
  const seenTag = (who) => {
    const s = seen(who);
    return h('span', { class: 'seen' + (s.online ? ' on' : ''), title: s.at ? T('Zuletzt aktiv: ') + fmtDate(s.at) : '' }, s.online ? h('i', { class: 'dot' }) : null, s.text);
  };
  async function loadPeople() {
    try {
      const r = await api('GET', 'people');
      people.byName.clear(); people.byId.clear();
      for (const x of r.people) { people.byName.set(x.display_name, x); people.byId.set(x.id, x); }
      people.skew = r.now ? Date.parse(r.now) - Date.now() : 0;
      people.loaded = true;
    } catch (e) { /* ohne Bilder weiter */ }
  }
  function ava(who, size) {
    const el = avaImg(who, size);
    if (!seen(who).online) return el;
    return h('span', { class: 'ava-w', title: el.title + T(' – online') }, el, h('i', { class: 'ava-on' }));
  }
  function avaImg(who, size) {
    const p = typeof who === 'string' ? (people.byName.get(who) || { display_name: who }) : (who || {});
    const name = p.display_name || '?';
    const px = size || 22;
    const style = 'width:' + px + T('px;height:') + px + T('px;font-size:') + Math.max(8, Math.round(px * 0.42)) + 'px';
    if (p.avatar && p.id) return h('img', { class: 'ava', src: 'api/avatars/' + p.id + '?v=' + encodeURIComponent(p.avatar), alt: '', style, title: name, loading: 'lazy' });
    let hash = 0;
    for (const c of name) hash = (hash * 31 + c.charCodeAt(0)) | 0;
    const ini = name.split(/[\s._-]+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';
    return h('span', { class: 'ava ini', style: style + ';--h:' + (Math.abs(hash) % 360), title: name, 'aria-hidden': 'true' }, ini);
  }
  const byline = (name, px) => h('span', { class: 'byline' }, ava(name, px || 18), h('span', {}, name));

  // ---------- Seiten: höchstens 22 Einträge, darunter 1 2 3 … mit Vor/Zurück
  function pager(page, total, onGo, size) {
    const pages = Math.ceil(total / (size || PAGE));
    if (pages <= 1) return null;
    const b = (label, p, cls) => { const x = btn(label, () => { onGo(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }, cls); if (p < 1 || p > pages || cls === 'on') x.disabled = true; return x; };
    const kids = [b(T('‹ Zurück'), page - 1, 'ghost')];
    let gap = false;
    for (let i = 1; i <= pages; i++) {
      if (i === 1 || i === pages || Math.abs(i - page) <= 1) { kids.push(b(String(i), i, i === page ? 'on' : '')); gap = false; }
      else if (!gap) { kids.push(h('span', { class: 'muted' }, '…')); gap = true; }
    }
    kids.push(b(T('Weiter ›'), page + 1, 'ghost'));
    return h('nav', { class: 'pager', 'aria-label': T('Seiten') }, kids, h('span', { class: 'muted small' }, T('Seite ') + page + T(' von ') + pages + ' · ' + total + T(' Einträge')));
  }
  // Liste in Seiten schneiden; key merkt sich die Seite pro Liste.
  function paged(list, key, redraw, size) {
    const per = size || PAGE;
    const pages = Math.max(1, Math.ceil(list.length / per));
    const page = Math.min(pageOf[key] || 1, pages);
    return { items: list.slice((page - 1) * per, page * per), nav: pager(page, list.length, (p) => { pageOf[key] = p; redraw(); }, per) || '' };
  }
  // Lange Inhalte auf eine Höhe kürzen, mit «Mehr anzeigen» darunter. Kurze bleiben, wie sie sind.
  function clip(node, max) {
    const wrap = h('div', { class: 'clip', style: 'max-height:' + max + 'px' }, node);
    const more = btn(T('Mehr anzeigen'), () => {
      const open = wrap.classList.toggle('open');
      wrap.style.maxHeight = open ? 'none' : max + 'px';
      more.textContent = open ? T('Weniger anzeigen') : T('Mehr anzeigen');
    }, 'ghost clip-btn');
    more.style.display = 'none';
    requestAnimationFrame(() => { if (wrap.scrollHeight > max + 40) { more.style.display = ''; wrap.classList.add('cut'); } else wrap.style.maxHeight = 'none'; });
    return h('div', {}, wrap, more);
  }
  // Erst die ersten Einträge zeigen, den Rest auf Knopfdruck nachladen (Schrittweite = erste Menge).
  function moreList(items, render, first, cls, label) {
    const box = h('div', { class: cls || 'stack' });
    let n = first;
    const draw = () => {
      add(clear(box), [items.slice(0, n).map(render),
        items.length > n ? h('div', { class: 'more-row' }, btn((label || T('Weitere anzeigen')) + ' (' + (items.length - n) + ')', () => { n += first; draw(); }, 'ghost'),
          items.length - n > first ? btn(T('Alle'), () => { n = items.length; draw(); }, 'ghost') : null) : null]);
    };
    draw();
    return box;
  }
  // Formatierter Text (Fett, Listen, Tabellen ...), wie ihn der Editor speichert. Alte Einträge ohne Zeichen sehen aus wie bisher.
  const rich = (text) => h('div', { class: 'doc rich' }, (text || '').replace(/\r\n/g, '\n').split(/\n[ \t]*\n+/).filter((b) => b.trim()).map((b) => renderBlock(b.replace(/^\n+|\n+$/g, ''))));
  // Editor mit Werkzeugleiste anstelle eines Textfelds; verhält sich wie ein Textfeld (.value, input-Ereignis).
  function richArea(text, minPx, hint) {
    if (!window.k9Editor) return h('textarea', { placeholder: hint || '' }, text || '');
    const ed = window.k9Editor(text || '');
    ed.el.classList.add('mini');
    if (minPx) ed.el.style.setProperty('--rt-min', minPx + 'px');
    if (hint) ed.el.querySelector('.rt-sheet').setAttribute('data-ph', hint);
    Object.defineProperty(ed.el, 'value', { get: () => ed.value() });
    return ed.el;
  }
  const fieldBox = (label, node, hint) => h('div', { class: 'f' }, h('span', {}, label), node, hint ? h('small', {}, hint) : null);

  // ---------- Datentabelle für Bugs und Ideen: feste Spaltenbreiten, Spaltenwahl, Abzeichen mit Punkt, Person mit Bild
  const pill = (text, tone) => h('span', { class: 'pill ' + (tone || '') }, h('i', {}), text);
  const planNote = (x) => (x && x.plan
    ? h('span', { class: 'plannote', title: T('Von Claude gelesen und eingeplant: ') + x.plan }, icon('check'), h('span', {}, x.plan))
    : h('span', { class: 'plannote none' }, T('Noch nicht gelesen')));
  const person = (name, iso) => h('span', { class: 'person' }, ava(name, 28), h('span', {}, h('b', {}, name), h('small', {}, fmtDate(iso, true))));
  const counts = (c, a) => h('span', { class: 'counts' },
    c ? h('span', { title: c + (c === 1 ? T(' Kommentar') : T(' Kommentare')) }, icon('chat'), c) : null,
    a ? h('span', { title: a + (a === 1 ? T(' Anhang') : T(' Anhänge')) }, icon('clip'), a) : null,
    !c && !a ? h('span', { class: 'nil' }, '–') : null);
  const hiddenCols = (key) => { try { return new Set(JSON.parse(localStorage.getItem('dom-cols-' + key) || '[]')); } catch (e) { return new Set(); } };
  // Knopf «Spalten»: Häkchen je Spalte, die Wahl bleibt im Browser gespeichert.
  function colMenu(key, cols, redraw) {
    const hid = hiddenCols(key);
    const box = h('details', { class: 'colmenu' }, h('summary', {}, icon('cols'), T('Spalten')),
      h('div', { class: 'colmenu-pop' }, cols.filter((c) => !c.fixed).map((c) => {
        const cb = h('input', { type: 'checkbox', checked: !hid.has(c.id) });
        cb.addEventListener('change', () => {
          if (cb.checked) hid.delete(c.id); else hid.add(c.id);
          localStorage.setItem('dom-cols-' + key, JSON.stringify([...hid]));
          redraw();
        });
        return h('label', {}, cb, h('span', {}, c.label));
      })));
    document.addEventListener('click', (e) => { if (box.open && !box.contains(e.target)) box.open = false; });
    return box;
  }
  function listTable(key, cols, rows, href) {
    const hid = hiddenCols(key);
    const on = cols.filter((c) => c.fixed || !hid.has(c.id));
    return h('div', { class: 'dt-wrap' }, h('table', { class: 'dt' },
      h('colgroup', {}, on.map((c) => h('col', { class: 'c-' + c.id }))),
      h('thead', {}, h('tr', {}, on.map((c) => h('th', { class: 'c-' + c.id }, c.label)))),
      h('tbody', {}, rows.map((r) => h('tr', { tabindex: 0, onclick: () => go(href(r)), onkeydown: (e) => { if (e.key === 'Enter') go(href(r)); } },
        on.map((c) => h('td', { class: 'c-' + c.id, 'data-l': c.label }, c.cell(r))))))));
  }
  // Ideen als Tabelle (Spielideen und Story-Ideen teilen sich Spalten und Filter).
  const ideaFilter = { ideen: { scope: 'alle', text: '' }, storyideen: { scope: 'alle', text: '' } };
  const IDEA_OPEN = ['neu', 'diskussion', 'geplant'];
  function ideaColumns(ctx, reload) {
    return [
      { id: 'votes', label: T('Stimmen'), fixed: true, cell: (i) => { const b = voteButton(i, reload); b.addEventListener('click', (e) => e.stopPropagation()); return b; } },
      { id: 'title', label: T('Idee'), fixed: true, cell: (i) => h('div', { class: 'tcell' }, h('div', {}, h('b', {}, i.title, i.merged ? [' ', mergedTag(i)] : null),
        i.body ? h('small', {}, i.body.length > 140 ? i.body.slice(0, 140) + ' …' : i.body) : null)) },
      ctx.story ? null : { id: 'cat', label: T('Kategorie'), cell: (i) => (i.category ? h('span', { class: 'tag' }, i.category) : h('span', { class: 'nil' }, '–')) },
      { id: 'status', label: T('Status'), cell: (i) => pill(IDEA_STATUS[i.status] || i.status, IDEA_BADGE[i.status]) },
      { id: 'plan', label: T('Vermerk'), cell: (i) => planNote(i) },
      { id: 'who', label: T('Eingereicht'), cell: (i) => person(i.author, i.created_at) },
      { id: 'act', label: T('Aktivität'), cell: (i) => counts(i.comments, 0) },
    ].filter(Boolean);
  }
  function ideaList(key, ideas, ctx, reload, emptyText) {
    const f = ideaFilter[key];
    const box = h('div', {});
    const cols = ideaColumns(ctx, reload);
    const seg = h('div', { class: 'seg' });
    const draw = () => {
      const kan = viewPref(key) === 'kanban';
      const q = f.text.trim().toLowerCase();
      const shown = ideas.filter((i) => {
        const open = IDEA_OPEN.includes(i.status);
        if (!kan && f.scope === 'offen' && !open) return false;
        if (!kan && f.scope === 'erledigt' && open) return false;
        return !q || (i.title + ' ' + (i.body || '') + ' #' + i.id + ' ' + i.author + ' ' + (i.category || '') + ' ' + (i.plan || '')).toLowerCase().includes(q);
      });
      seg.style.display = kan ? 'none' : '';
      menu.style.display = kan ? 'none' : '';
      if (kan) { clear(box).append(ideaBoard(shown, reload, ctx)); return; }
      const pg = paged(shown, key, draw);
      clear(box).append(shown.length ? h('div', { class: 'card flat dt-card' }, listTable(key, cols, pg.items, (i) => ctx.base + i.id))
        : h('div', { class: 'empty' }, ideas.length ? T('Keine Idee passt zu diesem Filter.') : emptyText), pg.nav);
    };
    const drawSeg = () => add(clear(seg), [['offen', T('Offen')], ['alle', T('Alle')], ['erledigt', T('Erledigt')]].map(([k, l]) =>
      btn(l, () => { f.scope = k; pageOf[key] = 1; drawSeg(); draw(); }, f.scope === k ? 'on' : '')));
    const menu = colMenu(key, cols, draw);
    drawSeg();
    const tools = [viewSeg(key, draw), seg,
      h('input', { type: 'search', placeholder: T('Suchen …'), value: f.text, oninput: (e) => { f.text = e.target.value; pageOf[key] = 1; draw(); } })];
    draw();
    const ideaText = (i) => i.title + ' ' + i.title + ' ' + i.title + ' ' + (i.body || '');
    const auto = autoMatchButton('idea', () => ideas, ideaText, (i) => ctx.base + i.id, (i) => pill(IDEA_STATUS[i.status] || i.status, IDEA_BADGE[i.status]), reload);
    return { tools, menu: [auto, menu], box };
  }

  // ---------- Doppelt-Check: ähnliche Bugs bzw. Ideen finden (Wortstämme, TF-IDF, kleine Tippfehler werden verziehen)
  function lev1(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, d = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++d > 1) return false;
      if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
    }
    return d + (a.length - i) + (b.length - j) <= 1;
  }
  function dupIndex(items, textOf) {
    const docs = items.map((it) => ({ it, t: terms(textOf(it)) }));
    const df = new Map();
    docs.forEach((d) => new Set(d.t).forEach((w) => df.set(w, (df.get(w) || 0) + 1)));
    const n = docs.length;
    const idf = (w) => Math.log((n + 1) / ((df.get(w) || 0) + 1)) + 1;
    const vec = (t) => { const tf = new Map(); t.forEach((w) => tf.set(w, (tf.get(w) || 0) + 1)); let norm = 0; for (const [w, c] of tf) { const x = (1 + Math.log(c)) * idf(w); tf.set(w, x); norm += x * x; } tf.norm = Math.sqrt(norm) || 1; return tf; };
    docs.forEach((d) => { d.vec = vec(d.t); });
    const vocab = [...df.keys()];
    const fix = (w) => (df.has(w) || w.length < 5 ? w : vocab.find((v) => v.length >= 5 && lev1(v, w)) || w);
    return {
      match(text, skipId, limit) {
        const t = terms(text).map(fix);
        if (t.length < 2) return [];
        const q = vec(t);
        const out = [];
        for (const d of docs) {
          if (d.it.id === skipId) continue;
          let dot = 0, shared = 0;
          for (const [w, x] of q) { const y = d.vec.get(w); if (y) { dot += x * y; shared++; } }
          const score = dot / (q.norm * d.vec.norm);
          if (score >= 0.18 && shared >= 1) out.push({ it: d.it, score });
        }
        return out.sort((a, b) => b.score - a.score).slice(0, limit || 5);
      },
    };
  }
  const bugText = (b) => b.title + ' ' + b.title + ' ' + b.title + ' ' + (b.description || '') + ' ' + (b.steps || '');
  // Zwei Knöpfe für Admins: den anderen Eintrag hierher holen oder diesen dort aufgehen lassen.
  function mergeButtons(kind, self, other, href) {
    if (!isAdmin() || other.dup_of || self.dup_of) return null;
    const path = kind === 'bug' ? 'bugs/' : 'ideas/';
    const what = kind === 'bug' ? T('Bug') : T('Idee');
    const doIt = async (src, dst, target) => {
      const msg = what + ' #' + src + ' in #' + dst + T(' zusammenführen?\n\nKommentare, Anhänge, Stimmen und Querverweise wandern nach #') + dst + T('. Der Text von #') + src + T(' bleibt dort als Kommentar erhalten, #') + src + T(' wird als Duplikat markiert.');
      if (!confirm(msg)) return;
      if (await run(() => api('POST', path + src + '/merge', { into: dst }), T('Zusammengeführt.'))) { if (location.hash === target) render(); else go(target); }
    };
    return h('span', { class: 'merge-btns' },
      btn('#' + other.id + ' hierher holen', () => doIt(other.id, self.id, location.hash), 'ghost'),
      btn(T('Dieser ist doppelt → #') + other.id, () => doIt(self.id, other.id, href), 'ghost'));
  }
  // Abzeichen an einem Eintrag, in dem andere aufgegangen sind
  const mergedTag = (x) => (x && x.merged ? h('span', { class: 'badge merged', title: x.merged + (x.merged === 1 ? T(' Meldung ist') : T(' Meldungen sind')) + ' hier aufgegangen' }, T('⇄ merged') + (x.merged > 1 ? ' ×' + x.merged : '')) : null);
  // Auto-Abgleich (nur Admins): sucht in der ganzen Liste nach Paaren, die dasselbe meinen. Sehr ähnliche werden zusammengeführt
  // (der neuere geht im älteren auf), ähnliche bekommen einen Querverweis. Vor dem Ausführen sieht man jedes Paar und kann umstellen.
  function autoMatchButton(kind, getItems, textOf, hrefOf, statusOf, reload) {
    if (!isAdmin()) return null;
    const path = kind === 'bug' ? 'bugs/' : 'ideas/';
    const openSet = kind === 'bug' ? BUG_OPEN : IDEA_OPEN;
    const open = async () => {
      const items = getItems().filter((i) => !i.dup_of && i.status !== 'duplikat');
      const idx = dupIndex(items, textOf);
      const best = new Map();
      for (const it of items) for (const m of idx.match(textOf(it), it.id, 4)) {
        const a = Math.min(it.id, m.it.id), b = Math.max(it.id, m.it.id), k = a + ':' + b;
        if (m.score >= 0.3 && (!best.has(k) || best.get(k).score < m.score)) best.set(k, { dst: items.find((x) => x.id === a), src: items.find((x) => x.id === b), score: m.score });
      }
      const pairs = [...best.values()].sort((x, y) => y.score - x.score).slice(0, 60);
      const srcs = new Set(), dsts = new Set();
      for (const pr of pairs) {   // jeder Eintrag geht höchstens einmal in einem anderen auf, und ein Ziel geht nicht selbst wieder auf
        pr.mode = pr.score >= 0.55 && !srcs.has(pr.src.id) && !srcs.has(pr.dst.id) && !dsts.has(pr.src.id) ? 'merge' : 'link';
        if (pr.mode === 'merge') { srcs.add(pr.src.id); dsts.add(pr.dst.id); }
      }
      const dlg = h('dialog', { class: 'dlg' });
      const close = () => { dlg.close(); dlg.remove(); };
      const foot = h('div', { class: 'row dlg-foot' });
      const entry = (x) => h('a', { class: 'am-item', href: hrefOf(x), target: '_blank', rel: 'noopener' }, h('span', { class: 'am-nr' }, '#' + x.id), h('b', {}, x.title), statusOf(x));
      const drawFoot = () => {
        const nm = pairs.filter((x) => x.mode === 'merge').length, nl = pairs.filter((x) => x.mode === 'link').length;
        const goBtn = btn(T('Ausführen: ') + nm + T(' zusammenführen, ') + nl + T(' verknüpfen'), exec, 'primary');
        goBtn.disabled = !(nm + nl);
        add(clear(foot), [goBtn, btn(T('Abbrechen'), close)]);
      };
      const rows = pairs.map((pr) => {
        const reopens = openSet.includes(pr.src.status) && !openSet.includes(pr.dst.status);
        const seg = h('div', { class: 'seg' });
        const note = h('small', { class: 'am-note' });
        const draw = () => {
          add(clear(seg), [['merge', T('Zusammenführen')], ['link', T('Verknüpfen')], ['', T('Nichts')]].map(([k, l]) => btn(l, () => { pr.mode = k; draw(); drawFoot(); }, pr.mode === k ? 'on' : '')));
          note.textContent = pr.mode === 'merge' ? '#' + pr.src.id + ' geht in #' + pr.dst.id + T(' auf.') + (reopens ? ' #' + pr.dst.id + T(' gilt als erledigt und wird wieder auf «Neu» gesetzt.') : '')
            : pr.mode === 'link' ? T('Beide bleiben bestehen und verweisen aufeinander.') : T('Bleibt, wie es ist.');
          note.className = 'am-note' + (pr.mode === 'merge' && reopens ? ' warn' : '');
        };
        draw();
        return h('div', { class: 'am-row' }, h('div', { class: 'am-score', title: T('Ähnlichkeit') }, Math.round(pr.score * 100) + ' %'),
          h('div', { class: 'am-pair' }, entry(pr.dst), entry(pr.src), note), seg);
      });
      async function exec() {
        foot.querySelectorAll('button').forEach((b) => { b.disabled = true; });
        const into = new Map();          // was in diesem Lauf schon aufgegangen ist: alt -> neu
        const real = (id) => { while (into.has(id)) id = into.get(id); return id; };
        let merged = 0, linked = 0, reopened = 0, failed = 0;
        for (const pr of pairs.filter((x) => x.mode === 'merge')) {
          const src = real(pr.src.id), dst = real(pr.dst.id);
          if (src === dst) continue;
          try { const r = await api('POST', path + src + '/merge', { into: dst }); into.set(src, dst); merged++; if (r.reopened) reopened++; } catch (e) { failed++; }
        }
        for (const pr of pairs.filter((x) => x.mode === 'link')) {
          const a = real(pr.src.id), b = real(pr.dst.id);
          if (a === b) continue;
          try { await api('POST', 'links', { a_kind: kind, a_id: a, b_kind: kind, b_id: b, note: T('Auto-Abgleich: ') + Math.round(pr.score * 100) + T(' % ähnlich') }); linked++; }
          catch (e) { if (!/besteht schon/.test(e.message)) failed++; }
        }
        close();
        toast(merged + T(' zusammengeführt, ') + linked + T(' verknüpft') + (reopened ? ', ' + reopened + T(' wieder geöffnet') : '') + (failed ? ', ' + failed + ' fehlgeschlagen' : '') + '.', !!failed);
        reload();
      }
      drawFoot();
      dlg.append(h('div', { class: 'dlg-head' }, h('h2', {}, T('Auto-Abgleich')), btn('×', close, 'ghost dlg-x')),
        pairs.length ? h('p', { class: 'muted small' }, pairs.length + (pairs.length === 1 ? T(' Paar') : T(' Paare')) + T(' mit ähnlichem Inhalt. Oben steht jeweils der ältere Eintrag, er bleibt bestehen. Beim Zusammenführen wandern Kommentare, Anhänge, Stimmen und Verweise dorthin; ein Kommentar hält fest, was zusammenkam.'))
          : h('div', { class: 'empty' }, T('Nichts gefunden: Es gibt keine zwei Einträge, die sich deutlich ähneln.')),
        h('div', { class: 'am-list' }, rows), pairs.length ? foot : h('div', { class: 'row dlg-foot' }, btn(T('Schliessen'), close)));
      document.body.append(dlg);
      dlg.addEventListener('close', () => dlg.remove());
      dlg.showModal();
    };
    return btn(T('⇄ Auto-Abgleich'), open, 'ghost', );
  }
  // Hinweis oben auf einem zusammengeführten Eintrag
  const dupBanner = (x) => (x.dup ? h('div', { class: 'card dupbanner' }, h('b', {}, T('Duplikat. ')), T('Dieser Eintrag ist in '),
    h('a', { href: x.dup.href }, '#' + x.dup.id + ' ' + (x.dup.title || '')), T(' aufgegangen. Dort geht es weiter.')) : null);

  // ---------- Kanban: Spalten nach Status, Admins verschieben Karten per Ziehen
  const KCARDS = 12;
  function kanban(items, cols, opt) {
    const board = h('div', { class: 'kanban' });
    for (const [key, label] of cols) {
      const list = items.filter((i) => opt.status(i) === key);
      const body = h('div', { class: 'kbody' });
      let n = KCARDS;
      const fill = () => add(clear(body), [list.slice(0, n).map((i) => {
        const c = opt.card(i);
        if (opt.canMove) {
          c.draggable = true;
          c.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/plain', String(i.id)); c.classList.add('drag'); });
          c.addEventListener('dragend', () => c.classList.remove('drag'));
        }
        return c;
      }), list.length ? null : h('div', { class: 'kempty' }, 'leer'),
      list.length > n ? btn('+ ' + (list.length - n) + T(' weitere'), () => { n += KCARDS; fill(); }, 'ghost kmore') : null]);
      fill();
      const col = h('div', { class: 'kcol' }, h('div', { class: 'khead' }, h('span', {}, label), h('em', {}, list.length)), body);
      if (opt.canMove) {
        col.addEventListener('dragover', (e) => { e.preventDefault(); col.classList.add('over'); });
        col.addEventListener('dragleave', (e) => { if (!col.contains(e.relatedTarget)) col.classList.remove('over'); });
        col.addEventListener('drop', async (e) => {
          e.preventDefault(); col.classList.remove('over');
          const it = items.find((x) => String(x.id) === e.dataTransfer.getData('text/plain'));
          if (it && opt.status(it) !== key) await opt.move(it, key);
        });
      }
      board.append(col);
    }
    return h('div', {}, opt.canMove ? h('p', { class: 'muted small khint' }, T('Karten in eine andere Spalte ziehen, um den Status zu ändern.')) : null, board);
  }
  const viewPref = (key) => localStorage.getItem('dom-view-' + key) || 'liste';
  function viewSeg(key, redraw) {
    const seg = h('div', { class: 'seg' });
    const draw = () => add(clear(seg), [['liste', T('☰ Liste')], ['kanban', T('▦ Kanban')]].map(([k, l]) =>
      btn(l, () => { localStorage.setItem('dom-view-' + key, k); draw(); redraw(); }, viewPref(key) === k ? 'on' : '')));
    draw();
    return seg;
  }
  function ideaBoard(items, reload, ctx) {
    return kanban(items, Object.entries(IDEA_STATUS).filter(([k]) => k !== 'duplikat'), {
      status: (i) => i.status, canMove: isAdmin(),
      move: async (i, k) => { if (await run(() => api('PATCH', 'ideas/' + i.id, { status: k }), T('Status geändert.'))) reload(); },
      card: (i) => h('div', { class: 'kcard', onclick: () => go(ctx.base + i.id) }, h('b', {}, i.title),
        h('div', { class: 'kmeta' }, ava(i.author, 18), h('span', {}, '▲ ' + i.votes), i.comments ? h('span', {}, i.comments + ' 💬') : null,
          !ctx.story && i.category ? badge(i.category) : null)),
    });
  }

  // ---------- Querverweise zwischen Bugs, Ideen und Kapiteln
  const KIND_LABEL = { bug: T('Bug'), idea: T('Idee'), chapter: T('Kapitel') };
  const targetLabel = (t) => (t.kind === 'chapter' ? (t.book === 'welt' ? T('Weltdossier') : T('Story')) : t.kind === 'idea' && t.category === 'Story' ? T('Story-Idee') : KIND_LABEL[t.kind]);
  const targetBadge = (t) => badge(targetLabel(t), t.kind === 'bug' ? 'hot' : t.kind === 'idea' ? 'warn' : 'cy');
  const targetTitle = (t) => (t.kind !== 'chapter' ? '#' + t.id + ' ' : '') + t.title;
  function linksCard(kind, id, self) {
    const box = h('div', { class: 'card flat' }, h('h2', {}, T('Querverweise')), h('p', { class: 'loading small' }, T('Lädt …')));
    const row = (l) => h('div', { class: 'lnk' }, targetBadge(l.target),
      l.target.title == null ? h('span', { class: 'muted' }, T('(gelöscht)')) : h('a', { href: l.target.href }, targetTitle(l.target)),
      l.target.status ? h('span', { class: 'muted small' }, (l.target.kind === 'bug' ? BUG_STATUS : IDEA_STATUS)[l.target.status] || l.target.status) : null,
      l.note ? h('span', { class: 'muted small lnk-note' }, '– ' + l.note) : null,
      self && l.target.kind === kind && l.target.title != null && l.target.status !== 'duplikat' ? mergeButtons(kind, self, l.target, l.target.href) : null,
      h('span', { class: 'lnk-by' }, l.author ? ava(l.author, 18) : null,
        l.id && (isAdmin() || l.user_id === state.user.id) ? btn(T('Entfernen'), async () => { if (await run(() => api('DELETE', 'links/' + l.id), T('Entfernt.'))) load(); }, 'ghost') : null));
    const picker = () => {
      const input = h('input', { type: 'search', placeholder: T('Bug, Idee oder Kapitel suchen – Titel oder #Nummer') });
      const note = h('input', { type: 'text', maxlength: 300, placeholder: T('Notiz (freiwillig), z. B. «gleiche Ursache»') });
      const res = h('div', { class: 'lnk-res' });
      let timer = null;
      input.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(async () => {
          const qv = input.value.trim();
          if (!qv) { clear(res); return; }
          const { targets } = await api('GET', T('link-targets?q=') + encodeURIComponent(qv));
          const list = targets.filter((t) => !(t.kind === kind && t.id === Number(id)));
          add(clear(res), [list.length ? list.map((t) => h('button', { type: 'button', class: 'lnk-opt', onclick: async () => {
            if (await run(() => api('POST', 'links', { a_kind: kind, a_id: Number(id), b_kind: t.kind, b_id: t.id, note: note.value }), T('Querverweis gesetzt.'))) load();
          } }, targetBadge(t), h('span', {}, targetTitle(t)))) : h('p', { class: 'muted small' }, T('Nichts gefunden.'))]);
        }, 220);
      });
      return h('div', { class: 'lnk-add' }, h('div', { class: 'row' }, h('div', { class: 'grow' }, input), h('div', { class: 'grow' }, note)), res);
    };
    async function load() {
      const { links } = await api('GET', T('links?kind=') + kind + T('&id=') + id);
      clear(box).append(h('h2', {}, T('Querverweise')),
        links.length ? h('div', { class: 'lnks' }, links.map(row)) : h('p', { class: 'muted small' }, T('Noch keine Querverweise. Verknüpfe zusammengehörige Bugs, Ideen und Kapitel.')),
        picker());
      // Bei Bugs: ähnliche Meldungen vorschlagen (bei Ideen macht das die Karte darunter).
      if (kind === 'bug' && self && !self.dup_of) {
        const have = new Set(links.filter((l) => l.target.kind === 'bug').map((l) => l.target.id));
        const all = (await api('GET', 'bugs')).bugs.filter((b) => !b.dup_of && !have.has(b.id));
        const found = dupIndex(all, bugText).match(bugText(self), self.id, 5);
        if (found.length) box.append(h('div', { class: 'lnk-sim' }, h('h3', { class: 'mini' }, T('Ähnliche Meldungen – vielleicht dasselbe?')),
          found.map(({ it, score }) => h('div', { class: 'lnk' }, h('span', { class: 'simscore' }, Math.round(score * 100) + ' %'),
            h('a', { href: '#/bugs/' + it.id }, '#' + it.id + ' ' + it.title), badge(BUG_STATUS[it.status] || it.status, BUG_BADGE[it.status]),
            h('span', { class: 'lnk-by' }, btn(T('Verknüpfen'), async () => { if (await run(() => api('POST', 'links', { a_kind: 'bug', a_id: self.id, b_kind: 'bug', b_id: it.id, note: '' }), T('Querverweis gesetzt.'))) load(); }, 'ghost'),
              mergeButtons('bug', self, it, '#/bugs/' + it.id))))));
      }
    }
    load().catch((e) => clear(box).append(h('div', { class: 'error' }, e.message)));
    return box;
  }

  function logo() {
    return h('div', { class: 'brand' }, h('img', { src: brand.logo ? T('api/logo?v=') + encodeURIComponent(brand.logo) : 'favicon.svg', alt: '' }),
      h('div', {}, h('b', brand.name.length > 9 ? { style: 'font-size:' + (brand.name.length > 16 ? 12 : brand.name.length > 12 ? 14 : 17) + T('px;letter-spacing:.08em') } : {}, brand.name.toUpperCase()), h('span', {}, T(brand.subtitle))));
  }
  // Fester Herkunfts- und Lizenzhinweis (AGPL 3.0). Nicht einstellbar.
  function credit() {
    return h('div', { class: 'credit' }, h('a', { href: 'https://zerokool.ch', target: '_blank', rel: 'noopener' }, 'made by zerokool.ch'),
      ' · ', h('a', { href: 'https://www.gnu.org/licenses/agpl-3.0.html', target: '_blank', rel: 'noopener' }, T('AGPL 3.0')),
      ' · ', h('a', { href: 'api/source' }, T('Quellcode')));
  }
  function applyBrand(b) {
    if (b) Object.assign(brand, b);
    document.title = brand.name + ' – ' + brand.subtitle;
    if (brand.accent) document.documentElement.style.setProperty('--accent', brand.accent);
    else document.documentElement.style.removeProperty('--accent');
    const icon = document.querySelector('link[rel="icon"]');
    if (icon) {
      icon.href = brand.logo ? T('api/logo?v=') + encodeURIComponent(brand.logo) : 'favicon.svg';
      if (brand.logo) icon.removeAttribute('type'); else icon.type = T('image/svg+xml');
    }
  }
  // Einstellungen zum Erscheinungsbild: im Einrichtungsassistenten und für Admins auf der Seite «Team».
  function brandForm(onSaved, saveLabel) {
    const name = h('input', { type: 'text', maxlength: 40, required: true, value: brand.name });
    const sub = h('input', { type: 'text', maxlength: 40, value: brand.subtitle });
    const accent = h('input', { type: 'color', value: brand.accent || '#ff8a1e' });
    let accentSet = !!brand.accent;
    accent.oninput = () => { accentSet = true; };
    const text = h('textarea', { rows: 2, maxlength: 300, value: brand.login_text, placeholder: T('z. B. Zugang nur für das Testteam.') });
    const fileIn = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp' });
    const preview = h('div', { class: 'brandpreview' }, logo());
    const redraw = () => clear(preview).append(logo());
    const save = async () => {
      if (!name.value.trim()) { toast(T('Bitte einen Namen eingeben.'), true); return; }
      const ok = await run(async () => {
        applyBrand(await api('PATCH', 'settings', { name: name.value.trim(), subtitle: sub.value.trim() || 'Gildwerk', accent: accentSet ? accent.value : '', login_text: text.value.trim() }));
        const f = fileIn.files[0];
        if (f) { applyBrand(await api('PUT', 'settings/logo', undefined, { body: f, type: f.type })); fileIn.value = ''; }
      }, T('Gespeichert.'));
      redraw();
      if (ok && onSaved) onSaved();
    };
    return h('div', { class: 'form' }, preview,
      field(T('Name des Portals'), name, T('Steht gross im Seitenkopf, im Titel und in Einladungen.')),
      field(T('Untertitel'), sub, T('Kleine Zeile unter dem Namen. Vorgabe: Gildwerk.')),
      field(T('Logo'), fileIn, T('PNG, JPG oder WEBP, höchstens 1 MB, am besten quadratisch. Leer = bisheriges Logo behalten.')),
      field(T('Akzentfarbe'), accent, T('Farbe für Hervorhebungen.')),
      field(T('Text auf der Anmeldeseite'), text, T('Freiwillig.')),
      h('div', { class: 'row' }, btn(saveLabel || T('Speichern'), save, 'primary'),
        brand.logo ? btn(T('Logo entfernen'), async () => { if (await run(async () => applyBrand(await api('DELETE', 'settings/logo')), T('Logo entfernt.'))) redraw(); }) : null,
        brand.accent ? btn(T('Standardfarbe'), async () => { if (await run(async () => applyBrand(await api('PATCH', 'settings', { accent: '' })), T('Standardfarbe gesetzt.'))) accentSet = false; }) : null));
  }
  // Einrichtungsassistent: erscheint, solange es keinen Admin gibt. Schritt 1 Code, 2 Admin-Konto, 3 Erscheinungsbild, 4 fertig.
  function setupView(token) {
    const steps = ['Code', T('Admin-Konto'), T('Erscheinungsbild'), T('Fertig')];
    const box = h('div', { class: 'card wizard' });
    const head = (n) => h('div', { class: 'steps' }, steps.map((t, i) => h('span', { class: i === n ? 'on' : (i < n ? 'done' : '') }, (i + 1) + ' ' + t)));
    $app.append(h('div', { class: 'gate' }, box, themeSwitch(), langSwitch(), credit()));
    if (wizard.step >= 3) {
      box.append(logo(), head(3), h('h2', {}, T('Das Portal ist eingerichtet')),
        h('p', {}, T('Als Nächstes lädst du unter '), h('b', {}, T('Team')), T(' deine Leute ein. Name, Logo und Farbe änderst du dort jederzeit unter «Erscheinungsbild».')),
        h('p', { class: 'muted small' }, T('Einladungslinks benutzen die Adresse aus der Einstellung K9_URL. Stimmt sie nicht mit der Adresse überein, unter der deine Leute das Portal erreichen, dort anpassen und neu starten.')),
        h('div', { class: 'row' }, btn(T('Zum Portal'), () => { wizard.step = 0; go('#/'); }, 'primary'), btn(T('Team einladen'), () => { wizard.step = 0; go('#/team'); })));
      return;
    }
    if (wizard.step === 2) {
      box.append(head(2), h('h2', {}, T('Erscheinungsbild')), h('p', { class: 'muted' }, T('So heisst und so sieht dein Portal aus. Alles lässt sich später ändern.')),
        brandForm(() => { wizard.step = 3; render(); }, T('Speichern und weiter')),
        h('p', {}, h('a', { href: '#/', onclick: (e) => { e.preventDefault(); wizard.step = 3; render(); } }, T('Überspringen'))));
      return;
    }
    if (!token) {
      const code = h('input', { type: 'text', required: true, autofocus: true, placeholder: T('Einrichtungscode') });
      box.append(logo(), head(0), h('h2', {}, T('Willkommen – Portal einrichten')),
        h('p', {}, T('Dieses Portal hat noch keinen Admin. Damit nur du es einrichten kannst, brauchst du den Einrichtungscode.')),
        h('p', { class: 'muted small' }, T('Er steht im Protokoll des Programms bzw. des Containers (Zeile «EINRICHTUNG») und in der Datei ERSTER-ADMIN.txt im Datenordner.')),
        h('form', { class: 'form', onsubmit: (e) => { e.preventDefault(); const v = code.value.trim().split('/').pop(); if (v) go('#/einladung/' + encodeURIComponent(v)); } },
          field(T('Einrichtungscode oder Einrichtungslink'), code), h('button', { type: 'submit', class: 'primary' }, T('Weiter'))));
      return;
    }
    const name = h('input', { type: 'text', autocomplete: 'username', required: true, minlength: 3, maxlength: 24, autofocus: true });
    const display = h('input', { type: 'text', maxlength: 40 });
    const pw = h('input', { type: 'password', autocomplete: 'new-password', required: true, minlength: 8 });
    const pw2 = h('input', { type: 'password', autocomplete: 'new-password', required: true, minlength: 8 });
    const err = h('div', {});
    box.append(logo(), head(1), h('h2', {}, T('Dein Admin-Konto')),
      h('form', { class: 'form', onsubmit: async (e) => {
        e.preventDefault();
        clear(err);
        if (pw.value !== pw2.value) { err.append(h('div', { class: 'error' }, T('Die beiden Passwörter sind nicht gleich.'))); return; }
        try {
          const r = await api('POST', 'register', { token, username: name.value, display_name: display.value, password: pw.value });
          state.user = r.user; brand.setup = false; wizard.step = 2; go('#/');
        } catch (ex) { err.append(h('div', { class: 'error' }, ex.message === 'Diese Einladung ist nicht mehr gültig.' ? T('Der Einrichtungscode stimmt nicht.') : ex.message), h('p', {}, h('a', { href: '#/' }, T('Code neu eingeben')))); }
      } },
        field(T('Benutzername'), name, T('3 bis 24 Zeichen: Buchstaben, Ziffern, Punkt, Strich')),
        field(T('Anzeigename'), display, T('So sehen dich die anderen. Leer = Benutzername.')),
        field(T('Passwort'), pw, T('Mindestens 8 Zeichen')), field(T('Passwort wiederholen'), pw2), err,
        h('button', { type: 'submit', class: 'primary' }, T('Konto anlegen und weiter'))));
  }

  // ------------------------------------------------------------ Text: einfache Auszeichnung und Vergleich

  function inline(text) {
    const out = [];
    const re = /(\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`|\[[^\]\n]+\]\(https?:\/\/[^\s)]+\))/g;
    let last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) out.push(text.slice(last, m.index));
      const tok = m[0];
      if (tok.startsWith('[')) {
        const cut = tok.lastIndexOf('](');
        out.push(h('a', { href: tok.slice(cut + 2, -1), target: '_blank', rel: 'noopener noreferrer' }, inline(tok.slice(1, cut))));
      } else if (tok.startsWith('**')) out.push(h('strong', {}, tok.slice(2, -2)));
      else if (tok.startsWith('`')) out.push(h('code', {}, tok.slice(1, -1)));
      else out.push(h('em', {}, tok.slice(1, -1)));
      last = m.index + tok.length;
    }
    if (last < text.length) out.push(text.slice(last));
    return out;
  }
  // Listen, auch verschachtelt: zwei Leerzeichen Einzug pro Stufe, «-» oder «1.» als Zeichen.
  const LIST_RE = /^(\s*)([-*]|\d+[.)])\s+(.*)$/;
  function listNode(lines) {
    const items = lines.map((l) => {
      const m = LIST_RE.exec(l);
      return { depth: Math.floor(m[1].replace(/\t/g, '  ').length / 2), ol: /\d/.test(m[2]), text: m[3] };
    });
    const min = Math.min(...items.map((it) => it.depth));
    items.forEach((it) => { it.depth -= min; });
    let i = 0;
    const build = (depth) => {
      const list = h(items[i].depth === depth && items[i].ol ? 'ol' : 'ul', {});
      let li = null;
      while (i < items.length && items[i].depth >= depth) {
        if (items[i].depth > depth) (li || list).append(build(depth + 1));
        else { li = h('li', {}, inline(items[i].text)); list.append(li); i++; }
      }
      return list;
    };
    return build(0);
  }
  window.k9Render = (text) => renderBlock(text);

  function renderBlock(text) {
    const lines = text.split('\n');
    const head = /^(#{1,6})\s+(.*)$/.exec(lines[0]);
    if (head && lines.length === 1) return h(head[1].length <= 3 ? 'h3' : 'h4', {}, inline(head[2]));
    if (lines.length === 1 && /^-{3,}$/.test(lines[0].trim())) return h('hr');
    if (lines.every((l) => /^\s*\|/.test(l))) {
      const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const body = lines.filter((l) => !/^[\s|:\-]+$/.test(l));
      return h('table', {}, body.map((l, i) => h('tr', {}, cells(l).map((c) => h(i === 0 ? 'th' : 'td', {}, inline(c))))));
    }
    if (lines.every((l) => LIST_RE.test(l))) return listNode(lines);
    if (lines.every((l) => /^>/.test(l))) return h('blockquote', {}, lines.map((l, i) => [i ? h('br') : null, inline(l.replace(/^>\s?/, ''))]));
    const kids = [];
    lines.forEach((l, i) => {
      if (i) kids.push(h('br'));
      const hd = /^(#{1,6})\s+(.*)$/.exec(l);
      kids.push(hd ? h('strong', {}, inline(hd[2])) : inline(l));
    });
    return h('p', {}, kids);
  }

  function diffWords(a, b) {
    const A = a.split(/(\s+)/).filter((s) => s !== ''), B = b.split(/(\s+)/).filter((s) => s !== '');
    const n = A.length, m = B.length;
    if (n * m > 6e6) return [['del', a], ['ins', b]];
    const dp = [];
    for (let i = 0; i <= n; i++) dp.push(new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    const ops = [];
    const push = (t, s) => { const l = ops[ops.length - 1]; if (l && l[0] === t) l[1] += s; else ops.push([t, s]); };
    let i = 0, j = 0;
    while (i < n && j < m) {
      if (A[i] === B[j]) { push('eq', A[i]); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) push('del', A[i++]);
      else push('ins', B[j++]);
    }
    while (i < n) push('del', A[i++]);
    while (j < m) push('ins', B[j++]);
    return ops;
  }
  function diffNode(a, b) {
    return h('div', { class: 'diff' }, diffWords(a, b).map(([t, s]) => (t === 'eq' ? s : h(t, {}, s))));
  }

  // ------------------------------------------------------------ Rahmen

  // Hauptmenü in Gruppen. Symbole: schlichte Linien (24er-Raster), Farbe vom Text.
  const ICONS = {
    home: 'M3 11l9-7 9 7M5 10v10h5v-6h4v6h5V10',
    gauge: 'M4 18a8 8 0 1 1 16 0M12 18l4-6M7.5 13.5l-1-1M12 10V9M16.5 13.5l1-1',
    bug: T('M9 7a3 3 0 0 1 6 0M7 10h10v5a5 5 0 0 1-10 0zM12 10v10M3 13h4M17 13h4M4 8l3 2M20 8l-3 2M4 19l3-2M20 19l-3-2'),
    bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z',
    book: T('M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2zM4 20a2 2 0 0 0 2 1h13v-3'),
    spark: T('M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z'),
    globe: T('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.6 3.5 5.6 3.5 9s-1 6.4-3.5 9c-2.5-2.6-3.5-5.6-3.5-9s1-6.4 3.5-9z'),
    box: T('M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10'),
    cube: T('M4 5h7v7H4zM13 5h7v7h-7zM4 14h7v5H4zM13 14h7v5h-7z'),
    log: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
    chat: 'M4 5h16v11H9l-5 4z',
    clip: 'M20 11.5l-8 8a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7L9.8 17.1a1.7 1.7 0 0 1-2.4-2.4l7.6-7.6',
    cols: T('M4 5h16v14H4zM9.5 5v14M14.5 5v14'),
    check: 'M5 12.5l4.5 4.5L19 7.5',
    hand: 'M4 7h12l-3-3M20 17H8l3 3',
    team: T('M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.5-3.5 3.2-5.5 6.5-5.5s6 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.8c2 .7 3.2 2.5 3.5 5.2'),
    user: T('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c.7-4 3.8-6.5 8-6.5s7.3 2.5 8 6.5'),
    search: T('M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4'),
    bell: T('M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5h4'),
    flask: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3M7.5 15h9',
    poll: 'M4 20h16M6 16V9M11 16V5M16 16v-4M20 16v-7',
    bars: 'M4 20h16M7 20v-6M12 20V6M17 20v-10',
    lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
    flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
  };
  const icon = (name) => { const s = sv('svg', { viewBox: '0 0 24 24', class: 'ico', 'aria-hidden': 'true' }); s.append(sv('path', { d: ICONS[name] })); return s; };
  const NAV = [
    [T('Projekt'), [['', T('Übersicht'), 'home'], ['cockpit', T('Cockpit'), 'gauge'], ['leistungsheft', T('Leistungsheft'), 'book'], ['aufgaben', T('Aufgaben'), 'check']]],
    [T('Rückmeldungen'), [['bugs', T('Bugs'), 'bug'], ['ideen', T('Spielideen'), 'bulb']]],
    [T('Geschichte'), [['story', T('Story-Entwurf'), 'book'], ['story/ideen', T('Story-Ideen'), 'spark'], ['welt', T('Weltdossier'), 'globe']]],
    [T('Entwicklung'), [['builds', T('Builds'), 'box'], ['assets', T('Assets'), 'cube'], ['test', T('Testplan'), 'flask'], ['testberichte', T('Testberichte'), 'log'], ['changelog', T('Changelog'), 'log'], ['uebergaben', T('Übergaben'), 'hand'], ['umfragen', T('Umfragen'), 'poll']]],
    [T('Leute'), [['chat', T('Chat'), 'chat'], ['team', T('Team'), 'team'], ['konto', T('Konto'), 'user']]],
    [T('Agenten'), [['agenten', T('Agenten und Rollen'), 'spark'], ['auftraege', T('Auftragsbrett'), 'check'], ['anbindung', T('Anbindung'), 'box'], ['projekte', T('Projekte'), 'globe']]],
  ];

  // Seitenrechte: Admins sehen alles; bei Mitarbeitern kann ein Admin einzelne Seiten freigeben (Übersicht, Team, Konto immer).
  const PAGES = [['cockpit', T('Cockpit')], ['leistungsheft', T('Leistungsheft')], ['bugs', T('Bugs')], ['ideen', T('Spielideen')], ['story', T('Story-Entwurf')], ['story/ideen', T('Story-Ideen')],
    ['welt', T('Weltdossier')], ['builds', T('Builds')], ['assets', T('Assets')], ['changelog', T('Changelog')], ['uebergaben', T('Übergaben')], ['testberichte', T('Testberichte')], ['umfragen', T('Umfragen')], ['auftraege', T('Auftragsbrett')], ['chat', T('Chat')]];
  const ADMIN_ONLY = ['aufgaben', 'projekte', 'agenten'];
  const can = (key) => ADMIN_ONLY.includes(key) ? !!(state.user && state.user.role === 'admin') : !key || key === 'team' || key === 'konto' || key === 'verbinden' || !state.user || !state.user.pages || state.user.pages.includes(key)
    || (key === 'test' && (state.user.pages.includes('builds') || state.user.pages.includes('bugs')));
  // Kästchen zum Auswählen der Seiten. value() gibt null zurück, wenn alle angehakt sind.
  // Auf diesen Seiten können Mitarbeiter etwas schreiben; nur hier ergibt «nur lesen» einen Unterschied.
  const WRITABLE = ['bugs', 'ideen', 'story', 'story/ideen', 'welt', 'chat', 'umfragen', 'auftraege'];
  const canWrite = (key) => can(key) && !(state.user && (state.user.readonly || []).includes(key));
  // Auswahl je Seite: nicht sichtbar, nur lesen oder lesen und schreiben. current: Liste wie ['bugs', 'ideen:r'], null = alles.
  function pagesPicker(current) {
    const rowsOf = PAGES.map(([key, label]) => {
      const opts = [['', 'nicht sichtbar'], ...(WRITABLE.includes(key) ? [[key + ':r', 'nur lesen'], [key, T('lesen und schreiben')]] : [[key, 'sichtbar']])];
      const value = !current || current.includes(key) ? key : current.includes(key + ':r') ? (WRITABLE.includes(key) ? key + ':r' : key) : '';
      return [key, label, select(opts, value)];
    });
    const el = h('div', { class: 'pagepick' }, rowsOf.map(([, label, sel]) => h('label', { class: 'pagerow' }, h('span', {}, label), sel)));
    return { el, value: () => { const v = rowsOf.map(([, , sel]) => sel.value).filter(Boolean); return v.length === PAGES.length && !v.some((x) => x.endsWith(':r')) ? null : v; } };
  }

  function shell(path) {
    // Der längste passende Eintrag ist aktiv: «story/ideen/3» gehört zu Story-Ideen, «story/3» zum Entwurf.
    let active = '';
    for (const [, items] of NAV) for (const [key] of items) if (key && (path === key || path.startsWith(key + '/')) && key.length > active.length) active = key;
    return h('aside', { class: 'side' },
      logo(),
      h('nav', { class: 'nav' }, NAV.map(([group, items]) => [group, items.filter(([key]) => can(key))]).filter(([, items]) => items.length).map(([group, items]) => h('div', { class: 'navgrp' }, h('div', { class: 'navlbl' }, group),
        items.map(([key, label, ic]) => h('a', { href: '#/' + key, class: key === active ? 'on' : '' }, icon(ic), h('span', {}, label), key === 'chat' ? h('em', { class: 'navcount', id: 'chatcount' }, chat.unread || '') : key === 'aufgaben' ? h('em', { class: 'navcount', id: 'taskcount' }, bell.tasks || '') : null))))),
      onlineBox(),
      h('div', { class: 'who' },
        h('a', { href: '#/konto', class: 'who-me', title: T('Konto und Profilbild') }, ava(state.user, 36),
          h('span', { class: 'who-txt' }, h('b', {}, state.user.display_name), h('span', { class: 'muted' }, ROLES[state.user.role] || state.user.role))),
        h('div', { class: 'who-act' },
          h('a', { href: '#', onclick: (e) => { e.preventDefault(); logout(); } }, T('Abmelden')),
          themeSwitch(), langSwitch(), credit())));
  }

  // Kopfzeile über jeder Seite: Titel, Suche über alles, Glocke, eigenes Bild
  const bell = { unread: 0, items: [], open: false, tasks: 0, story: 0 };
  async function loadBell() {
    if (!state.user) return;
    try { const r = await api('GET', 'notifications'); bell.unread = r.unread; bell.items = r.items; bell.tasks = r.tasks || 0; bell.story = r.tasks_story || 0; } catch (e) { return; }
    const sh = document.getElementById('storyhint');
    if (sh) { sh.style.display = bell.story ? '' : 'none'; sh.querySelector('b').textContent = storyHintText(); }
    const tc = document.getElementById('taskcount');
    if (tc) tc.textContent = bell.tasks || '';
    const hint = document.getElementById('taskhint');
    if (hint) { hint.style.display = bell.tasks ? '' : 'none'; hint.querySelector('b').textContent = bell.tasks === 1 ? T('1 Aufgabe wartet auf dich') : bell.tasks + T(' Aufgaben warten auf dich'); }
    const n = document.getElementById('bellcount');
    if (n) { n.textContent = bell.unread > 9 ? '9+' : bell.unread || ''; n.style.display = bell.unread ? '' : 'none'; }
  }
  setInterval(() => { if (document.visibilityState === 'visible') loadBell(); }, 60000);
  function bellPanel(anchor) {
    const old = document.getElementById('bellpop');
    if (old) { old.remove(); return; }
    const pop = h('div', { class: 'pop', id: 'bellpop' });
    const draw = () => add(clear(pop), [
      h('div', { class: 'pop-h' }, h('b', {}, T('Mitteilungen')), bell.unread ? btn(T('Alle gelesen'), async () => { await api('POST', 'notifications/read', {}); await loadBell(); draw(); }, 'ghost small') : null),
      bell.items.length ? h('ul', { class: 'pop-l' }, bell.items.map((n) => h('li', { class: n.read_at ? '' : 'new' },
        h('a', { href: n.link || '#/', onclick: () => { pop.remove(); if (!n.read_at) api('POST', 'notifications/read', { id: n.id }).then(loadBell); } }, h('span', {}, n.text), h('time', {}, ago(n.created_at))))))
        : h('p', { class: 'muted', style: 'padding:14px' }, T('Noch keine Mitteilungen. Hier erfährst du, wenn sich bei deinen Bugs und Ideen etwas tut.'))]);
    draw();
    anchor.parentNode.append(pop);
    const off = (e) => { if (!pop.contains(e.target) && !anchor.contains(e.target)) { pop.remove(); document.removeEventListener('pointerdown', off); } };
    document.addEventListener('pointerdown', off);
  }
  function searchDialog() {
    if (document.querySelector('dialog.search')) return;
    const input = h('input', { type: 'search', placeholder: T('Bugs, Ideen, Story, Weltdossier, Changelog, Builds … (auch #Nummer)'), autocomplete: 'off' });
    const list = h('div', { class: 'sr-list' }, h('p', { class: 'muted' }, T('Mindestens zwei Zeichen eingeben.')));
    const dlg = h('dialog', { class: 'dlg search' }, h('div', { class: 'sr-top' }, icon('search'), input, btn(T('Esc'), () => dlg.close(), 'ghost small')), list);
    let timer = null, seq = 0, first = null;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(async () => {
        const q = input.value.trim(), mine = ++seq;
        if (q.length < 2) { first = null; add(clear(list), [h('p', { class: 'muted' }, T('Mindestens zwei Zeichen eingeben.'))]); return; }
        let r; try { r = await api('GET', T('search?q=') + encodeURIComponent(q)); } catch (e) { return; }
        if (mine !== seq) return;
        first = r.results[0] || null;
        add(clear(list), r.results.length ? r.results.map((x) => h('a', { class: 'sr', href: x.href, onclick: () => dlg.close() },
          h('span', { class: 'badge ' + ({ bug: 'hot', idea: 'warn', chapter: 'cy' }[x.kind] || '') }, x.label), h('span', { class: 'sr-t' }, h('b', {}, x.title), x.snippet ? h('small', {}, '… ' + x.snippet + ' …') : null),
          x.extra ? h('span', { class: 'sr-x' }, BUG_STATUS[x.extra] || x.extra) : null)) : [h('p', { class: 'muted' }, T('Nichts gefunden.'))]);
      }, 180);
    });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && first) { dlg.close(); go(first.href); } });
    dlg.addEventListener('close', () => dlg.remove());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    document.body.append(dlg); dlg.showModal(); input.focus();
  }
  document.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || '') || (e.target && e.target.isContentEditable);
    if (state.user && ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing))) { e.preventDefault(); searchDialog(); }
  });
  function topbar(path) {
    let label = '';
    for (const [, items] of NAV) for (const [key, name] of items) if (key && (path === key || path.startsWith(key + '/')) ) label = name;
    const bellBtn = h('button', { type: 'button', class: 'tb-ic', title: T('Mitteilungen'), 'aria-label': T('Mitteilungen'), onclick: () => bellPanel(bellBtn) }, icon('bell'),
      h('em', { id: 'bellcount', style: bell.unread ? '' : 'display:none' }, bell.unread > 9 ? '9+' : bell.unread || ''));
    return h('header', { class: 'topbar' },
      h('h1', { id: 'toptitle' }, label),
      h('div', { class: 'tb-r' },
        projectPicker(),
        canWrite('bugs') ? h('a', { class: 'btn primary small', href: '#/bugs/neu' }, T('Bug melden')) : null,
        h('button', { type: 'button', class: 'tb-ic', title: T('Suchen (Strg+K)'), 'aria-label': T('Suchen'), onclick: searchDialog }, icon('search')),
        h('span', { class: 'tb-bell' }, bellBtn),
        h('a', { href: '#/konto', class: 'tb-me', title: state.user.display_name }, ava(state.user, 32))));
  }

  // Wer ist gerade da? Aktualisiert sich mit dem Lebenszeichen jede Minute.
  function onlineBox() {
    const box = h('div', { class: 'online' });
    const draw = () => {
      const on = [...people.byId.values()].filter((p) => p.id !== state.user.id && seen(p).online);
      add(clear(box), [h('div', { class: 'navlbl' }, T('Auch online'), h('em', {}, on.length || '')),
        on.length ? null : h('div', { class: 'muted small' }, T('Sonst niemand. '), h('a', { href: '#/team' }, T('Wer war zuletzt da?'))),
        h('div', { class: 'online-list' }, on.map((p) => h('span', { class: 'online-p', title: p.display_name }, avaImg(p, 26), h('i', { class: 'ava-on' }))))]);
    };
    draw();
    onlineBox.draw = draw;
    return box;
  }
  // Lebenszeichen: solange die Seite sichtbar ist, jede Minute melden und die Liste auffrischen.
  setInterval(async () => {
    if (!state.user || document.visibilityState !== 'visible') return;
    await loadPeople();
    if (onlineBox.draw && document.querySelector('.side .online')) onlineBox.draw();
  }, 60000);
  document.addEventListener('visibilitychange', () => { if (state.user && document.visibilityState === 'visible') loadPeople().then(() => onlineBox.draw && onlineBox.draw()); });

  // Umschalter hell/dunkel; die Wahl merkt sich der Browser (theme.js).
  function themeSwitch() {
    const label = () => (window.k9Theme.current() === 'light' ? T('☾ Dunkel') : T('☀ Hell'));
    const b = h('button', { class: 'ghost theme', type: 'button', title: T('Helles oder dunkles Design') }, label());
    b.onclick = () => { window.k9Theme.toggle(); document.querySelectorAll('button.theme').forEach((x) => { x.textContent = label(); }); };
    return b;
  }
  function langSwitch() {
    const other = k9Lang.all.find((l) => l[0] !== k9Lang.current);
    return h('button', { class: 'ghost theme lang', type: 'button', title: 'Sprache / Language', onclick: () => k9Lang.set(other[0]) }, other[1]);
  }
  async function logout() {
    await run(() => api('POST', 'logout', {}));
    state.user = null;
    people.loaded = false;
    go('#/');
  }

  // ------------------------------------------------------------ Chat
  // Kein Dauerprozess auf dem Server: Die offene Chat-Seite fragt alle paar Sekunden nach Neuem, das Menü jede Minute.
  const chat = { unread: 0, timer: null };
  async function chatCount() {
    if (!state.user || !can('chat')) return;
    try {
      const { channels } = await api('GET', 'chat');
      chat.unread = channels.reduce((n, c) => n + c.unread, 0);
      const el = document.getElementById('chatcount');
      if (el) el.textContent = chat.unread || '';
      return channels;
    } catch (e) { return null; }
  }
  setInterval(() => { if (document.visibilityState === 'visible' && !chat.timer) chatCount(); }, 60000);

  // Text mit anklickbaren Adressen; alles andere bleibt reiner Text.
  function chatText(body) {
    const out = [];
    body.split(/(https?:\/\/[^\s<>"]+)/g).forEach((part, i) => out.push(i % 2 ? h('a', { href: part, target: '_blank', rel: 'noopener noreferrer' }, part) : part));
    return out;
  }

  async function chatView(main, parts) {
    let channels = (await chatCount()) || [];
    if (!channels.length) { clear(main).append(header(T('Chat')), h('div', { class: 'empty' }, T('Noch kein Kanal.'))); return; }
    if (parts[0] === 'neu') return chatChannelForm(main, null);
    const current = channels.find((c) => String(c.id) === parts[0]) || channels[0];
    if (parts[1] === 'bearbeiten') return chatChannelForm(main, current);
    const mine = isAdmin() || current.created_by === state.user.id;
    const list = h('div', { class: 'chat-list' });
    const log = h('div', { class: 'chat-log' });
    const input = h('textarea', { rows: 1, maxlength: 4000, placeholder: T('Nachricht an #') + current.name + T(' …  (Enter sendet, Umschalt+Enter neue Zeile)') });
    if (!canWrite('chat')) { input.disabled = true; input.placeholder = T('Du darfst im Chat nur lesen.'); }
    let lastId = 0, firstId = 0, lastDay = '', lastAuthor = 0, lastTime = 0;
    const drawList = () => add(clear(list), [
      channels.map((c) => h('a', { href: '#/chat/' + c.id, class: 'chat-ch' + (c.id === current.id ? ' on' : '') },
        h('span', {}, (c.private ? '🔒 ' : '# ') + c.name), c.unread && c.id !== current.id ? h('em', {}, c.unread) : null)),
      canWrite('chat') ? h('a', { href: '#/chat/neu', class: 'chat-ch chat-new' }, T('+ Neuer Kanal')) : null]);
    const row = (m) => {
      const day = m.created_at.slice(0, 10), when = Date.parse(m.created_at);
      const out = [];
      if (day !== lastDay) { out.push(h('div', { class: 'chat-day' }, fmtDate(m.created_at, true))); lastAuthor = 0; }
      const grouped = m.user_id === lastAuthor && when - lastTime < 5 * 60000;
      lastDay = day; lastAuthor = m.user_id; lastTime = when;
      const del = (isAdmin() || m.user_id === state.user.id) ? h('button', { class: 'ghost chat-del', type: 'button', title: T('Nachricht löschen'), onclick: async () => {
        if (confirm(T('Diese Nachricht löschen?')) && await run(() => api('DELETE', 'chat/messages/' + m.id))) el.remove();
      } }, '×') : null;
      const el = h('div', { class: 'chat-msg' + (grouped ? ' grouped' : '') },
        grouped ? h('span', { class: 'chat-gap' }) : ava(people.byId.get(m.user_id) || m.author || '?', 30),
        h('div', { class: 'chat-body' },
          grouped ? null : h('div', { class: 'chat-head' }, h('b', {}, m.author || T('Unbekannt')), h('time', {}, new Date(m.created_at).toLocaleTimeString(k9Lang.locale, { hour: '2-digit', minute: '2-digit' }))),
          h('div', { class: 'chat-text' }, chatText(m.body))), del);
      out.push(el);
      return out;
    };
    const append = (msgs) => {
      const stick = log.scrollHeight - log.scrollTop - log.clientHeight < 80;
      msgs.forEach((m) => { if (m.id > lastId) { add(log, row(m)); lastId = m.id; } });
      if (stick) log.scrollTop = log.scrollHeight;
    };
    const send = async () => {
      const body = input.value.trim();
      if (!body) return;
      input.value = '';
      if (!await run(() => api('POST', 'chat/channels/' + current.id + '/messages', { body }))) { input.value = body; return; }
      await poll();
      log.scrollTop = log.scrollHeight;
    };
    const poll = async () => {
      try {
        append((await api('GET', 'chat/channels/' + current.id + T('/messages?after=') + lastId)).messages);
        const fresh = await chatCount();
        if (fresh) { channels = fresh; drawList(); }
      } catch (e) { /* nächster Versuch beim nächsten Takt */ }
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
    clear(main).append(
      header(T('Chat'), current.topic || (current.private ? T('Privater Kanal') : T('Offener Kanal für alle')),
        mine ? h('a', { class: 'btn', href: '#/chat/' + current.id + '/bearbeiten' }, T('Kanal bearbeiten')) : null),
      h('div', { class: 'chat' }, list,
        h('div', { class: 'chat-main card flat' }, log, h('div', { class: 'chat-send' }, input, btn(T('Senden'), send, 'primary')))));
    drawList();
    const first = await api('GET', 'chat/channels/' + current.id + '/messages');
    if (first.messages.length) firstId = first.messages[0].id;
    if (first.messages.length >= first.page) {
      log.append(h('div', { class: 'chat-more' }, btn(T('Ältere Nachrichten laden'), async (e) => {
        const older = (await api('GET', 'chat/channels/' + current.id + T('/messages?before=') + firstId)).messages;
        if (!older.length) { e.target.remove(); return; }
        firstId = older[0].id;
        const keep = [lastDay, lastAuthor, lastTime, log.scrollHeight];
        lastDay = ''; lastAuthor = 0;
        const frag = document.createDocumentFragment();
        older.forEach((m) => add(frag, row(m)));
        e.target.parentNode.after(frag);
        [lastDay, lastAuthor, lastTime] = keep;
        log.scrollTop = log.scrollHeight - keep[3];
      }, 'ghost')));
    }
    if (!first.messages.length) log.append(h('div', { class: 'empty chat-empty' }, T('Noch keine Nachrichten in #') + current.name + T('. Schreib die erste.')));
    first.messages.forEach((m) => { add(log, row(m)); lastId = m.id; });
    log.scrollTop = log.scrollHeight;
    chatCount();
    input.focus();
    clearInterval(chat.timer);
    chat.timer = setInterval(() => {
      if (!log.isConnected) { clearInterval(chat.timer); chat.timer = null; return; }
      if (document.visibilityState === 'visible') { const e = log.querySelector('.chat-empty'); if (e && lastId) e.remove(); poll(); }
    }, 4000);
  }

  async function chatChannelForm(main, ch) {
    const name = h('input', { type: 'text', maxlength: 30, placeholder: T('z. B. grafik'), value: ch ? ch.name : '' });
    if (ch) name.disabled = true;
    const topic = h('input', { type: 'text', maxlength: 120, placeholder: T('Worum geht es hier?'), value: ch ? ch.topic : '' });
    const priv = h('input', { type: 'checkbox' });
    priv.checked = ch ? !!ch.private : false;
    if (ch) priv.disabled = true;
    const members = ch && ch.private ? (await api('GET', 'chat/channels/' + ch.id)).members : [];
    const boxes = [...people.byId.values()].filter((p) => p.id !== state.user.id).map((p) => { const b = h('input', { type: 'checkbox' }); b.checked = members.includes(p.id); return [p, b]; });
    const who = h('div', { class: 'pagepick' }, boxes.map(([p, b]) => h('label', { class: 'check' }, b, ' ' + p.display_name)));
    const whoBox = h('div', {}, h('p', { class: 'muted small csub' }, T('Wer darf den privaten Kanal sehen? Du selbst bist immer dabei.')), who);
    const sync = () => { whoBox.style.display = priv.checked ? '' : 'none'; };
    priv.onchange = sync; sync();
    const picked = () => boxes.filter(([, b]) => b.checked).map(([p]) => p.id);
    clear(main).append(header(ch ? T('Kanal #') + ch.name : T('Neuer Kanal'), ch ? T('Thema und Mitglieder ändern.') : T('Ein Kanal bündelt ein Thema, z. B. Grafik, Story oder Balance.')),
      h('div', { class: 'card form' },
        field(T('Name'), name, T('Kleinbuchstaben, Ziffern, Strich.')), field(T('Thema'), topic),
        h('label', { class: 'check', style: 'display:flex;gap:8px;align-items:center;margin:10px 0' }, priv, T(' Privat: nur für ausgewählte Leute sichtbar')),
        whoBox,
        h('div', { class: 'row', style: 'margin-top:14px' },
          btn(ch ? T('Speichern') : T('Kanal erstellen'), async () => {
            await run(async () => {
              if (ch) { await api('PATCH', 'chat/channels/' + ch.id, { topic: topic.value, members: picked() }); go('#/chat/' + ch.id); }
              else { const r = await api('POST', 'chat/channels', { name: name.value, topic: topic.value, private: priv.checked, members: picked() }); go('#/chat/' + r.id); }
            });
          }, 'primary'),
          h('a', { class: 'btn ghost', href: '#/chat' + (ch ? '/' + ch.id : '') }, T('Abbrechen')),
          ch && ch.name !== 'allgemein' ? btn(T('Kanal löschen'), async () => {
            if (confirm(T('Kanal #') + ch.name + T(' mit allen Nachrichten löschen? Das lässt sich nicht rückgängig machen.')) && await run(() => api('DELETE', 'chat/channels/' + ch.id), T('Kanal gelöscht.'))) go('#/chat');
          }, 'danger') : null)));
  }

  let renderSeq = 0;
  async function render() {
    const seq = ++renderSeq;
    clearInterval(chat.timer); chat.timer = null;
    let parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map((p) => { try { return decodeURIComponent(p); } catch (e) { return p; } });
    document.getElementById('toasts').className = '';
    if (wizard.step >= 2 && state.user) { clear($app); return setupView(); }
    if (!state.user) {
      clear($app);
      if (brand.setup) return setupView(parts[0] === 'einladung' ? parts[1] : '');
      if (parts[0] === 'einladung' && parts[1]) return inviteView(parts[1]);
      return loginView();
    }
    if (parts[0] === 'einladung') { toast(T('Du bist bereits angemeldet. Zum Einlösen bitte zuerst abmelden.'), true); parts = []; }
    if (!people.loaded) await loadPeople();
    const main = h('main', { class: 'main' }, h('p', { class: 'loading' }, T('Lädt …')));
    clear($app).append(h('div', { class: 'layout' }, shell(parts.join('/')), h('div', { class: 'col' }, topbar(parts.join('/')), main)));
    loadBell();
    const pageKey = parts[0] === 'story' && parts[1] === 'ideen' ? 'story/ideen' : (parts[0] || '');
    if (!canWrite(pageKey) && can(pageKey) && (parts.includes('neu') || parts.includes('bearbeiten'))) { clear(main).append(h('div', { class: 'empty' }, T('Diese Seite darfst du nur lesen. Frag einen Admin, wenn du hier schreiben möchtest.'))); return; }
    if (!can(pageKey)) { clear(main).append(h('div', { class: 'empty' }, T('Diese Seite ist für dein Konto nicht freigegeben. Frag einen Admin, wenn du sie brauchst.'))); return; }
    const view = VIEWS[parts[0] || ''] || (async (m) => { clear(m).append(h('div', { class: 'empty' }, T('Diese Seite gibt es nicht.'))); });
    try { await view(main, parts.slice(1)); }
    catch (e) { if (seq === renderSeq && state.user) clear(main).append(h('div', { class: 'error' }, e.message)); }
    window.scrollTo(0, 0);
  }

  // ------------------------------------------------------------ Anmeldung und Einladung

  function loginView() {
    const name = h('input', { type: 'text', autocomplete: 'username', required: true, autofocus: true });
    const pw = h('input', { type: 'password', autocomplete: 'current-password', required: true });
    const err = h('div', {});
    const form = h('form', { class: 'form', onsubmit: async (e) => {
      e.preventDefault();
      clear(err);
      try { const r = await api('POST', 'login', { username: name.value, password: pw.value }); state.user = r.user; render(); }
      catch (ex) { err.append(h('div', { class: 'error' }, ex.message)); }
    } },
      field(T('Benutzername'), name), field(T('Passwort'), pw), err,
      h('button', { type: 'submit', class: 'primary' }, T('Anmelden')),
      h('p', { class: 'muted small' }, T('Zugang gibt es nur per Einladung. Passwort vergessen? Ein Admin kann dir einen Link zum Zurücksetzen schicken.')));
    $app.append(h('div', { class: 'gate' }, h('div', { class: 'card' }, logo(), brand.login_text ? h('p', { class: 'muted' }, brand.login_text) : null, form), themeSwitch(), langSwitch(), credit()));
  }

  async function inviteView(token) {
    const box = h('div', { class: 'card' }, logo(), h('p', { class: 'loading' }, T('Einladung wird geprüft …')));
    $app.append(h('div', { class: 'gate' }, box, themeSwitch(), langSwitch(), credit()));
    let inv;
    try { inv = await api('GET', 'invite/' + encodeURIComponent(token)); } catch (e) { inv = { valid: false }; }
    clear(box).append(logo());
    if (!inv.valid) {
      box.append(h('div', { class: 'error' }, T('Diese Einladung ist nicht mehr gültig. Bitte einen Admin um einen neuen Link.')), h('p', {}, h('a', { href: '#/' }, T('Zur Anmeldung'))));
      return;
    }
    const name = h('input', { type: 'text', autocomplete: 'username', required: true, minlength: 3, maxlength: 24 });
    const display = h('input', { type: 'text', maxlength: 40 });
    // Kommt die Einladung mit Namen, sind Anzeigename und Benutzername schon ausgefüllt: es fehlt nur noch das Passwort.
    if (inv.name) {
      display.value = inv.name;
      name.value = inv.name.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
        .normalize('NFD').replace(/[^a-z0-9_.-]+/g, '.').replace(/^\.+|\.+$/g, '').slice(0, 24);
    }
    const pw = h('input', { type: 'password', autocomplete: 'new-password', required: true, minlength: 8 });
    const pw2 = h('input', { type: 'password', autocomplete: 'new-password', required: true, minlength: 8 });
    const err = h('div', {});
    box.append(h('form', { class: 'form', onsubmit: async (e) => {
      e.preventDefault();
      clear(err);
      if (pw.value !== pw2.value) { err.append(h('div', { class: 'error' }, T('Die beiden Passwörter sind nicht gleich.'))); return; }
      try {
        const r = await api('POST', 'register', { token, username: name.value, display_name: display.value, password: pw.value });
        state.user = r.user; toast(T('Willkommen, ') + r.user.display_name + '!'); go('#/');
      } catch (ex) { err.append(h('div', { class: 'error' }, ex.message)); }
    } },
      inv.reset
        ? h('p', {}, T('Neues Passwort für das Konto '), h('b', {}, inv.username), ' festlegen.')
        : h('p', {}, inv.name ? T('Hallo ') + inv.name + '! ' : '', T('Du wurdest als '), h('b', {}, ROLES[inv.role]), T(' eingeladen.'), inv.name ? T(' Wähle nur noch ein Passwort.') : T(' Lege dein Konto an.')),
      inv.reset ? null : field(T('Benutzername'), name, T('3 bis 24 Zeichen: Buchstaben, Ziffern, Punkt, Strich')),
      inv.reset ? null : field(T('Anzeigename'), display, T('So sehen dich die anderen. Leer = Benutzername.')),
      field(T('Passwort'), pw, T('Mindestens 8 Zeichen')), field(T('Passwort wiederholen'), pw2), err,
      h('button', { type: 'submit', class: 'primary' }, inv.reset ? T('Passwort speichern') : T('Konto anlegen'))));
  }

  // ------------------------------------------------------------ Übersicht

  const ago = (iso) => {
    const ms = Date.now() + people.skew - Date.parse(iso), min = Math.floor(ms / 60000), hrs = Math.floor(min / 60), days = Math.floor(hrs / 24);
    return isNaN(ms) ? '' : min < 1 ? T('gerade eben') : min < 60 ? k9Lang.ago(min, 'Min.') : hrs < 24 ? k9Lang.ago(hrs, 'Std.') : days === 1 ? T('gestern') : days < 30 ? k9Lang.ago(days, 'Tagen') : fmtDate(iso, true);
  };
  const dashHead = (title, sub, action) => h('div', { class: 'dash-h' }, h('div', {}, h('h2', {}, title), sub ? h('p', {}, sub) : null), action || null);
  function feedCard(d) {
    const box = h('div', { class: 'sc' });
    const draw = (data, page) => add(clear(box), [h('div', { class: 'sc-h' }, h('div', {}, h('h3', {}, T('Letzte Aktivität')), h('p', {}, T('Was im Team zuletzt passiert ist')))),
      data.activity.length
        ? h('ul', { class: 'act' }, data.activity.map((a) => h('li', {}, a.author ? ava(a.author, 32) : h('span', { class: 'ava ini', style: 'width:32px;height:32px;--h:210' }, '·'),
          h('div', { class: 'act-t' }, h('p', {}, a.author ? h('b', {}, a.author + ' ') : null, a.link ? h('a', { href: a.link }, a.text) : a.text),
            h('time', { title: fmtDate(a.created_at) }, ago(a.created_at))))))
        : h('p', { class: 'muted' }, T('Noch nichts passiert.')),
      pager(page, data.activity_total || 0, async (p) => { const nd = await api('GET', T('dashboard?page=') + p); draw(nd, p); }, data.page_size)]);
    draw(d, 1);
    return box;
  }
  // Verlauf über 8 Wochen: gemeldet (gestrichelt) gegen erledigt (gefüllt)
  function flowChart(weeks) {
    const W = 720, H = 250, L = 34, R = 14, TOP = 14, B = 30;
    const top = Math.max(4, Math.ceil(Math.max(...weeks.map((w) => Math.max(w.neu, w.fertig))) / 4) * 4);
    const x = (i) => L + (i / (weeks.length - 1)) * (W - L - R), y = (v) => TOP + (1 - v / top) * (H - TOP - B);
    const line = (key) => weeks.reduce((path, w, i) => {
      const X = x(i), Y = y(w[key]);
      if (!i) return 'M' + X + ' ' + Y;
      const px = x(i - 1), py = y(weeks[i - 1][key]), m = (px + X) / 2;
      return path + ' C' + m + ' ' + py + ' ' + m + ' ' + Y + ' ' + X + ' ' + Y;
    }, '');
    const svg = sv('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'flow', role: 'img', 'aria-label': T('Gemeldet und erledigt pro Woche, letzte 8 Wochen') });
    const grad = sv(T('linearGradient'), { id: 'flowfill', x1: 0, y1: 0, x2: 0, y2: 1 });
    grad.append(sv('stop', { offset: '5%', style: 'stop-color:var(--accent);stop-opacity:.42' }), sv('stop', { offset: '95%', style: 'stop-color:var(--accent);stop-opacity:.02' }));
    const defs = sv('defs'); defs.append(grad); svg.append(defs);
    for (let k = 0; k <= 4; k++) {
      const v = (top / 4) * k;
      svg.append(sv('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), class: 'flow-grid' }), sv('text', { x: L - 8, y: y(v) + 4, class: 'flow-ax', 'text-anchor': 'end' }, String(v)));
    }
    weeks.forEach((w, i) => svg.append(sv('text', { x: x(i), y: H - 8, class: 'flow-ax', 'text-anchor': i === 0 ? 'start' : i === weeks.length - 1 ? 'end' : 'middle' }, w.label)));
    svg.append(sv('path', { d: line('fertig') + ' L' + x(weeks.length - 1) + ' ' + y(0) + ' L' + x(0) + ' ' + y(0) + ' Z', fill: 'url(#flowfill)' }),
      sv('path', { d: line('neu'), class: 'flow-new' }), sv('path', { d: line('fertig'), class: 'flow-done' }));
    const tipBox = h('div', { class: 'flow-tip' });
    const guide = sv('line', { y1: TOP, y2: H - B, class: 'flow-guide', visibility: 'hidden' });
    svg.append(guide);
    const dots = weeks.map((w, i) => { const g = sv('g', { visibility: 'hidden' }); g.append(sv('circle', { cx: x(i), cy: y(w.neu), r: 4, class: 'flow-dot new' }), sv('circle', { cx: x(i), cy: y(w.fertig), r: 4, class: 'flow-dot done' })); svg.append(g); return g; });
    const wrap = h('div', { class: 'flow-wrap' }, svg, tipBox);
    const show = (i) => {
      dots.forEach((g, k) => g.setAttribute('visibility', k === i ? 'visible' : 'hidden'));
      guide.setAttribute('visibility', i < 0 ? 'hidden' : 'visible');
      tipBox.style.opacity = i < 0 ? 0 : 1;
      if (i < 0) return;
      guide.setAttribute('x1', x(i)); guide.setAttribute('x2', x(i));
      const w = weeks[i];
      add(clear(tipBox), [h('b', {}, T('Woche ab ') + w.label), h('span', {}, h('i', { class: 'lg new' }), T('Gemeldet: ') + w.neu), h('span', {}, h('i', { class: 'lg done' }), T('Erledigt: ') + w.fertig)]);
      tipBox.style.left = Math.min(78, Math.max(4, (x(i) / W) * 100 - 9)) + '%';
    };
    svg.addEventListener('pointermove', (e) => { const r = svg.getBoundingClientRect(); const fx = ((e.clientX - r.left) / r.width) * W; show(Math.max(0, Math.min(weeks.length - 1, Math.round(((fx - L) / (W - L - R)) * (weeks.length - 1))))); });
    svg.addEventListener('pointerleave', () => show(-1));
    return wrap;
  }

  async function dashboardView(main) {
    const d = await api('GET', 'dashboard');
    const b = d.latest_build, c = d.counts, wk = d.week || {}, flow = d.flow || {}, days = d.days || {};
    const today = new Date((d.now || new Date().toISOString()).slice(0, 10) + 'T12:00:00Z');
    const key = (dt) => dt.toISOString().slice(0, 10);
    const shift = (dt, n) => { const x = new Date(dt); x.setUTCDate(x.getUTCDate() + n); return x; };
    const sum = (map, from, n) => { let t = 0; for (let i = 0; i < n; i++) t += (map || {})[key(shift(from, i))] || 0; return t; };
    const monday = shift(today, -((today.getUTCDay() + 6) % 7));
    const weeks = [];
    for (let i = 7; i >= 0; i--) {
      const from = shift(monday, -7 * i);
      weeks.push({ label: dayLabel(key(from)), neu: sum(flow.bugs_new, from, 7) + sum(flow.ideas_new, from, 7), fertig: sum(flow.bugs_done, from, 7) + sum(flow.ideas_done, from, 7) });
    }
    // Peak-Karte: Aktivität im Portal je Zeitraum
    const span = (n) => { const data = [], labels = []; for (let i = n - 1; i >= 0; i--) { const k = key(shift(today, -i)); data.push(days[k] || 0); labels.push(dayLabel(k, true)); } return { data, labels }; };
    const total = (a) => a.reduce((x, y) => x + y, 0);
    const w7 = span(7), m30 = span(30), yr = { data: [], labels: [] };
    for (let i = 11; i >= 0; i--) {
      const first = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - i, 1)), ym = key(first).slice(0, 7);
      yr.data.push(Object.entries(days).reduce((t, [k, v]) => t + (k.startsWith(ym) ? v : 0), 0));
      yr.labels.push(first.toLocaleDateString(k9Lang.locale, { month: 'long', year: 'numeric', timeZone: T('UTC') }));
    }
    const prev7 = sum(days, shift(today, -13), 7), now7 = total(w7.data);
    const peak = window.k9Peak ? window.k9Peak({
      width: 300, accent: '#ff8a1e', title: T('Aktivität im Portal'), updatedText: T('Stand ') + new Date().toLocaleTimeString(k9Lang.locale, { hour: '2-digit', minute: '2-digit' }),
      period: localStorage.getItem('dom-peak') || T('Woche'), trend: now7 > prev7 ? 'up' : now7 < prev7 ? 'down' : 'none',
      formatValue: (v) => Math.round(v) + (Math.round(v) === 1 ? T(' Aktion') : T(' Aktionen')),
      series: {
        Woche: { data: w7.data, labels: w7.labels, value: now7, caption: T('Aktionen in 7 Tagen · davor ') + prev7 },
        Monat: { data: m30.data, labels: m30.labels, value: total(m30.data), caption: T('Aktionen in 30 Tagen') },
        Jahr: { data: yr.data, labels: yr.labels, value: total(yr.data), caption: T('Aktionen in 12 Monaten') },
      },
    }) : null;
    const sky = window.k9Skyline ? window.k9Skyline({
      data: Object.entries(days).map(([date, count]) => ({ date, count })), endDate: key(today), palette: 'dominion', unit: T('Aktion'), unitPlural: T('Aktionen'),
      view: localStorage.getItem('dom-sky') || '3d', onView: (v) => localStorage.setItem('dom-sky', v),
      title: [h('b', {}, nf(total(Object.values(days)))), T(' Aktionen im Portal im letzten Jahr')],
    }) : null;
    const stat = (href, ic, label, value, hint) => h('a', { class: 'sc stat', href },
      h('div', { class: 'stat-top' }, h('span', {}, label), h('i', {}, icon(ic))), h('b', {}, nf(value)), h('small', {}, hint));
    const ms = (d.milestones || []).filter((m) => m.status !== 'erledigt').slice(0, 5);
    const urgent = d.open_bugs || [];
    const tt = document.getElementById('toptitle');
    if (tt) tt.textContent = T('Willkommen zurück, ') + state.user.display_name.split(' ')[0];
    const cardHead = (title, sub, action) => h('div', { class: 'sc-h' }, h('div', {}, h('h3', {}, title), sub ? h('p', {}, sub) : null), action || null);
    clear(main).append(h('div', { class: 'dash' },
      add(statsBand([
        can('bugs') ? { label: T('Offene Bugs'), value: c.bugs_open, href: '#/bugs', detail: wk.bugs ? '+' + wk.bugs + T(' neu in 7 Tagen') : T('Keine neuen in 7 Tagen'), context: nf(c.bugs_total) + ' gemeldet insgesamt',
          visual: { kind: 'trend', values: weeks.map((w) => w.neu) } } : null,
        can('ideen') ? { label: T('Offene Ideen'), value: c.ideas_open, href: '#/ideen', detail: wk.ideas ? '+' + wk.ideas + T(' neu in 7 Tagen') : T('Keine neuen in 7 Tagen') } : null,
        { label: T('Im Team'), value: c.members, href: '#/team', detail: T('Mitglieder mit Zugang') },
        can('bugs') ? { label: T('Erledigt'), value: c.bugs_total ? Math.round((c.bugs_done / c.bugs_total) * 100) : 0, suffix: ' %', href: '#/bugs', detail: c.bugs_done + T(' von ') + c.bugs_total + T(' Bugs'), context: (wk.done || 0) + T(' erledigt in 7 Tagen'),
          visual: { kind: 'bars', values: weeks.map((w) => w.fertig) } } : null,
      ].filter(Boolean)), []),
      h('div', { class: 'sc' }, cardHead(T('Durchsatz'), T('Gemeldet gegen erledigt (Bugs und Ideen) in den letzten acht Wochen')), flowChart(weeks),
        h('div', { class: 'flow-lg' }, h('span', {}, h('i', { class: 'lg new' }), T('Gemeldet')), h('span', {}, h('i', { class: 'lg done' }), T('Erledigt')))),
      h('div', { class: 'sc-2' },
        h('div', { class: 'sc' }, cardHead(T('Aktive Meilensteine'), T('Fortschritt des Projekts'), can('cockpit') ? h('a', { class: 'btn ghost small', href: '#/cockpit' }, T('Cockpit')) : null),
          ms.length ? h('div', { class: 'projs' }, ms.map((m) => h('div', { class: 'proj' },
            h('div', { class: 'proj-h' }, h('b', {}, m.title), h('span', { class: 'sc-badge ' + (m.status === 'in_arbeit' ? 'on' : '') }, MS_STATUS[m.status] || m.status)),
            m.body ? h('p', {}, m.body.length > 130 ? m.body.slice(0, 130) + ' …' : m.body) : null,
            h('div', { class: 'proj-p' }, h('div', { class: 'proj-bar' }, h('i', { style: 'width:' + Math.max(0, Math.min(100, m.progress)) + '%' })), h('em', {}, m.progress + ' %')),
            h('div', { class: 'proj-f' }, h('span', {}), h('span', {}, m.target ? T('Fällig ') + m.target : T('Ohne Termin')))))) : h('p', { class: 'muted' }, T('Keine offenen Meilensteine.'))),
        feedCard(d)),
      h('div', { class: 'sc-peak' },
        peak ? h('div', { class: 'sc peak-wrap' }, peak) : null,
        sky ? h('div', { class: 'sc' }, sky) : null),
      h('div', { class: 'sc-2' },
        urgent.length ? h('div', { class: 'sc' }, cardHead(T('Dringendste offene Bugs'), T('Nach Schweregrad'), h('a', { class: 'btn ghost small', href: '#/bugs' }, T('Alle Bugs'))),
          h('ul', { class: 'act' }, urgent.map((x) => h('li', {}, h('span', { class: 'sev ' + x.severity, title: SEVERITY[x.severity] }),
            h('div', { class: 'act-t' }, h('a', { href: '#/bugs/' + x.id }, '#' + x.id + ' ' + x.title), x.merged ? [' ', mergedTag(x)] : null),
            pill(BUG_STATUS[x.status] || x.status, BUG_BADGE[x.status]))))) : null,
        !can('builds') ? null : h('div', { class: 'sc' }, cardHead(T('Aktueller Build'), b ? fmtDate(b.created_at) + (b.commit_hash ? ' · ' + b.commit_hash : '') + ' · ' + fmtSize(b.size) : null),
          b ? h('div', { class: 'stack' }, h('b', { style: 'font-size:17px' }, b.label),
            b.notes ? clip(rich(b.notes), 170) : null,
            h('div', { class: 'row' },
              b.downloadable ? h('a', { class: 'btn primary small', href: 'api/builds/' + b.id + '/download' }, T('Herunterladen')) : badge(T('Kein Download')),
              h('a', { class: 'btn small', href: '#/test' }, T('Testplan')), h('a', { class: 'btn small', href: '#/builds' }, T('Alle Builds'))))
            : h('p', { class: 'muted' }, T('Es ist noch kein Build eingetragen.'))))));
  }

  // ------------------------------------------------------------ Kommentare

  function commentsBlock(path, list, reload) {
    const text = richArea('', 90, T('Kommentar schreiben …'));
    const items = h('div', {});
    let all = list.length <= 8;
    const drawItems = () => add(clear(items), [all ? null : h('div', { class: 'more-row' }, btn((list.length - 5) + T(' ältere Kommentare anzeigen'), () => { all = true; drawItems(); }, 'ghost')),
      (all ? list : list.slice(-5)).map((c) => h('div', { class: 'comment' },
        h('div', { class: 'by' }, ava(c.author, 22), h('b', {}, c.author), ' · ', fmtDate(c.created_at),
          isAdmin() ? btn(T('Löschen'), async () => { if (confirm(T('Kommentar löschen?')) && await run(() => api('DELETE', 'comments/' + c.id))) reload(); }, 'ghost') : null),
        clip(rich(c.body), 300)))]);
    drawItems();
    return h('div', { class: 'card' }, h('h2', {}, T('Kommentare (') + list.length + ')'), items,
      !canWrite(path.startsWith('bugs') ? 'bugs' : location.hash.startsWith('#/story') ? 'story/ideen' : 'ideen') ? h('p', { class: 'muted small' }, T('Du darfst hier nur lesen.')) : h('div', { class: 'form' }, text,
        h('div', {}, btn(T('Kommentar senden'), async () => {
          if (!text.value.trim()) return;
          if (await run(() => api('POST', path + '/comments', { body: text.value }))) reload();
        }, 'primary'))));
  }

  // ------------------------------------------------------------ Bugs

  const bugFilter = { scope: 'offen', build: '', text: '', special: '' };
  const PRIO = { dringend: T('Dringend'), hoch: T('Hoch'), normal: T('Normal'), tief: T('Tief') };
  const PRIO_BADGE = { dringend: 'hot', hoch: 'warn', normal: '', tief: '' };
  const SOURCE = { spiel: T('Aus dem Spiel'), absturz: T('Absturz (automatisch)') };
  const savedFilters = () => { try { return JSON.parse(localStorage.getItem('dom-bugfilters') || '[]'); } catch (e) { return []; } };

  async function bugsView(main, parts) {
    if (parts[0] === 'neu') return bugForm(main, null);
    if (parts[0]) return bugDetail(main, parts[0], parts[1] === 'bearbeiten');
    const [{ bugs }, { builds }] = await Promise.all([api('GET', 'bugs'), api('GET', 'builds')]);
    const listBox = h('div', {});
    const board = viewPref('bugs') === 'kanban';
    const draw = () => {
      const q = bugFilter.text.trim().toLowerCase();
      const kan = viewPref('bugs') === 'kanban';
      seg.style.display = kan ? 'none' : '';
      menu.style.display = kan ? 'none' : '';
      const shown = bugs.filter((b) => {
        const open = BUG_OPEN.includes(b.status);
        if (!kan && bugFilter.scope === 'offen' && !open) return false;
        if (!kan && bugFilter.scope === 'erledigt' && open) return false;
        if (bugFilter.build && String(b.build_id) !== bugFilter.build) return false;
        if (bugFilter.special === 'mir' && b.assignee_id !== state.user.id) return false;
        if (bugFilter.special === 'spiel' && !b.source) return false;
        if (bugFilter.special === 'absturz' && b.source !== 'absturz') return false;
        if (bugFilter.special === 'dringend' && !['dringend', 'hoch'].includes(b.priority)) return false;
        return !q || (b.title + ' ' + b.description + ' #' + b.id + ' ' + b.reporter + ' ' + b.area + ' ' + (b.plan || '') + ' ' + (BUG_STATUS[b.status] || '')).toLowerCase().includes(q);
      });
      const DONE = ['geschlossen', 'nicht_reproduzierbar', 'duplikat'];
      if (kan) {
        clear(listBox).append(kanban(shown, [['neu', T('Neu')], ['bestaetigt', T('Bestätigt')], ['in_arbeit', T('In Arbeit')], ['behoben', T('Behoben')], ['zu', T('Abgeschlossen')]], {
          status: (b) => (DONE.includes(b.status) ? 'zu' : b.status), canMove: isAdmin(),
          move: async (b, k) => { const st = k === 'zu' ? 'geschlossen' : k; if (await run(() => api('PATCH', 'bugs/' + b.id, { status: st }), T('Status geändert.'))) { b.status = st; draw(); } },
          card: (b) => h('div', { class: 'kcard', onclick: () => go('#/bugs/' + b.id) },
            h('div', { class: 'kid' }, h('span', { class: 'sev ' + b.severity, title: SEVERITY[b.severity] }), '#' + b.id, b.area ? ' · ' + b.area : ''),
            h('b', {}, b.title),
            h('div', { class: 'kmeta' }, ava(b.assignee || b.reporter, 18), b.build_label ? h('span', {}, b.build_label) : null, b.comments ? h('span', {}, b.comments + ' 💬') : null,
              b.metoo ? h('span', { title: T('Ich auch') }, '+' + b.metoo) : null, ['dringend', 'hoch'].includes(b.priority) ? badge(PRIO[b.priority], PRIO_BADGE[b.priority]) : null)),
        }));
        return;
      }
      const pg = paged(shown, 'bugs', draw);
      clear(listBox).append(shown.length
        ? listTable('bugs', bugCols, pg.items, (b) => '#/bugs/' + b.id)
        : h('div', { class: 'empty' }, bugs.length ? T('Kein Bug passt zu diesem Filter.') : T('Noch keine Bugs gemeldet.')), pg.nav);
    };
    const bugCols = [
      { id: 'nr', label: T('Nr.'), fixed: true, cell: (b) => '#' + b.id },
      { id: 'title', label: T('Titel'), fixed: true, cell: (b) => h('div', { class: 'tcell' },
        b.thumb ? h('img', { class: 'dthumb', src: 'api/files/' + b.thumb, alt: '', loading: 'lazy' }) : h('span', { class: 'dthumb none' }, icon('bug')),
        h('div', {}, h('b', {}, b.title, b.merged ? [' ', mergedTag(b)] : null), h('small', {}, h('span', { class: 'sev ' + b.severity }), SEVERITY[b.severity] + (b.area ? ' · ' + b.area : '') + (b.source ? ' · ' + (b.source === 'absturz' ? T('Absturz') : T('aus dem Spiel')) : '') + (b.metoo ? ' · +' + b.metoo + ' auch' : '')))) },
      { id: 'prio', label: T('Priorität'), cell: (b) => (b.priority && b.priority !== 'normal' ? badge(PRIO[b.priority], PRIO_BADGE[b.priority]) : h('span', { class: 'nil' }, T('Normal'))) },
      { id: 'assignee', label: T('Zuständig'), cell: (b) => (b.assignee ? h('span', { title: b.assignee }, ava(b.assignee, 24)) : h('span', { class: 'nil' }, '–')) },
      { id: 'build', label: T('Build'), cell: (b) => (b.build_label ? h('span', { class: 'tag' }, b.build_label) : h('span', { class: 'nil' }, '–')) },
      { id: 'status', label: T('Status'), cell: (b) => pill(BUG_STATUS[b.status] || b.status, BUG_BADGE[b.status]) },
      { id: 'plan', label: T('Vermerk'), cell: (b) => planNote(b) },
      { id: 'who', label: T('Gemeldet'), cell: (b) => person(b.reporter, b.created_at) },
      { id: 'act', label: T('Aktivität'), cell: (b) => counts(b.comments, b.attachments) },
    ];
    const menu = colMenu('bugs', bugCols, () => draw());
    const seg = h('div', { class: 'seg' });
    const drawSeg = () => add(clear(seg), [['offen', T('Offen')], ['alle', T('Alle')], ['erledigt', T('Erledigt')]].map(([k, l]) =>
      btn(l, () => { bugFilter.scope = k; pageOf.bugs = 1; drawSeg(); draw(); }, bugFilter.scope === k ? 'on' : '')));
    drawSeg();
    // Feste und selbst gespeicherte Filter
    const applyFilter = (f) => { Object.assign(bugFilter, { scope: 'offen', build: '', text: '', special: '' }, f); pageOf.bugs = 1; bugsView(main, []); };
    const filterSel = () => select([['', T('Filter …')], ['s:mir', T('Mir zugewiesen')], ['s:dringend', T('Dringend und hoch')], ['s:spiel', T('Aus dem Spiel gemeldet')], ['s:absturz', T('Abstürze')],
      ...savedFilters().map((f, i) => ['u:' + i, '★ ' + f.name]), ['save', T('＋ Aktuellen Filter speichern …')], ...(savedFilters().length ? [['del', T('✕ Gespeicherten Filter löschen …')]] : []), ['reset', T('Filter zurücksetzen')]],
      bugFilter.special ? 's:' + bugFilter.special : '', { title: T('Feste und gespeicherte Filter'), onchange: (e) => {
        const v = e.target.value, list = savedFilters();
        if (v.startsWith('s:')) applyFilter({ special: v.slice(2) });
        else if (v.startsWith('u:')) applyFilter(list[Number(v.slice(2))].f);
        else if (v === 'reset') applyFilter({});
        else if (v === 'save') {
          const name = (prompt(T('Name für diesen Filter:')) || '').trim();
          if (name) { list.push({ name: name.slice(0, 40), f: Object.assign({}, bugFilter) }); localStorage.setItem('dom-bugfilters', JSON.stringify(list)); toast(T('Filter gespeichert.')); }
          bugsView(main, []);
        } else if (v === 'del') {
          const name = (prompt(T('Welchen Filter löschen?\n') + list.map((f) => '– ' + f.name).join('\n')) || '').trim();
          localStorage.setItem('dom-bugfilters', JSON.stringify(list.filter((f) => f.name !== name)));
          bugsView(main, []);
        }
      } });
    clear(main).append(
      header(T('Bugs'), T('Jede Meldung gehört zu einem Build.'), h('a', { class: 'btn primary', href: '#/bugs/neu' }, T('Bug melden'))),
      h('div', { class: 'toolbar' }, viewSeg('bugs', () => { listBox.parentNode.className = viewPref('bugs') === 'kanban' ? '' : 'card flat dt-card'; draw(); }), seg,
        select([['', T('Alle Builds')], ...builds.map((b) => [b.id, b.label])], bugFilter.build, { onchange: (e) => { bugFilter.build = e.target.value; pageOf.bugs = 1; draw(); } }),
        h('input', { type: 'search', placeholder: T('Suchen …'), value: bugFilter.text, oninput: (e) => { bugFilter.text = e.target.value; pageOf.bugs = 1; draw(); } }),
        filterSel(),
        h('span', { class: 'tb-right' }, autoMatchButton('bug', () => bugs, bugText, (b) => '#/bugs/' + b.id, (b) => pill(BUG_STATUS[b.status] || b.status, BUG_BADGE[b.status]), () => bugsView(main, [])), menu)),
      h('div', { class: board ? '' : 'card flat dt-card' }, listBox));
    draw();
  }

  async function uploadFiles(bugId, files) {
    for (const f of files) {
      const type = f.type || (/\.(txt|log)$/i.test(f.name) ? 'text/plain' : '');
      await api('PUT', 'bugs/' + bugId + T('/files?name=') + encodeURIComponent(f.name || 'bild.png'), undefined, { body: f, type: type || 'application/octet-stream' });
    }
  }

  async function bugForm(main, bug) {
    const { builds } = await api('GET', 'builds');
    if (!builds.length) {
      clear(main).append(header(T('Bug melden')), h('div', { class: 'empty' }, T('Es ist noch kein Build eingetragen. '), isAdmin() ? h('a', { href: '#/builds' }, T('Build eintragen')) : T('Bitte einen Admin darum.')));
      return;
    }
    const v = bug || { title: '', description: '', steps: '', expected: '', build_id: builds[0].id, severity: 'mittel', area: '' };
    const title = h('input', { type: 'text', value: v.title, maxlength: 160, required: true, placeholder: T('Kurz: Was geht schief?') });
    const build = select(builds.map((b) => [b.id, b.label + ' (' + fmtDate(b.created_at, true) + ')']), v.build_id, { required: true });
    const sev = select(Object.entries(SEVERITY), v.severity);
    const area = select([['', T('– wählen –')], ...AREAS.map((a) => [a, T(a)])], v.area);
    const desc = richArea(v.description, 150, T('Was ist passiert?'));
    const steps = richArea(v.steps, 110, T('Schritt für Schritt, am besten als nummerierte Liste'));
    const expected = richArea(v.expected, 70, T('Was hättest du erwartet? Wie wäre es richtig?'));
    // Art und Häufigkeit: nur bei neuen Meldungen, sie stehen danach als erste Zeile in der Beschreibung.
    const kind = select([['Fehler', T('Fehler')], ['Wunsch', T('Wunsch')], ['Grundsatz', T('Grundsatz (gilt für alles Ähnliche)')]], 'Fehler');
    const often = select([['jedes Mal', T('jedes Mal')], ['manchmal', T('manchmal')], ['einmal', T('einmal')]], 'jedes Mal');
    const pending = [];
    const pendBox = h('div', {});
    // Gewählte Dateien als Vorschaubilder, jedes lässt sich vor dem Absenden wieder entfernen.
    const drawPending = () => {
      pendBox.querySelectorAll('img').forEach((img) => URL.revokeObjectURL(img.src));
      clear(pendBox).append(pending.length
        ? h('div', { class: 'thumbs pend' }, pending.map((f, n) => {
          const name = f.name || T('Bild aus der Zwischenablage');
          const drop = h('button', { type: 'button', class: 'tdrop', title: T('Entfernen'), 'aria-label': name + T(' entfernen'), onclick: () => { pending.splice(n, 1); drawPending(); } }, '×');
          return (f.type || '').startsWith('image/')
            ? h('figure', { title: name }, h('img', { src: URL.createObjectURL(f), alt: name }), drop)
            : h('figure', { class: 'file', title: name }, '📄 ' + name, drop);
        }))
        : h('div', { class: 'small muted' }, T('Keine Dateien gewählt. Bildschirmfotos lassen sich auch mit Strg+V einfügen.')));
    };
    const fileIn = h('input', { type: 'file', multiple: true, accept: 'image/png,image/jpeg,image/webp,image/gif,.txt,.log', onchange: () => { pending.push(...fileIn.files); fileIn.value = ''; drawPending(); } });
    drawPending();
    const err = h('div', {});
    const form = h('form', { class: 'card form', onpaste: (e) => {
      for (const item of (e.clipboardData || {}).items || []) if (item.kind === 'file' && item.type.startsWith('image/')) { pending.push(item.getAsFile()); drawPending(); }
    }, onsubmit: async (e) => {
      e.preventDefault();
      clear(err);
      const head = bug ? '' : T('**Art:** ') + kind.value + T(' · **Wie oft:** ') + often.value + '\n\n';
      const body = { title: title.value, build_id: Number(build.value), severity: sev.value, area: area.value, description: head + desc.value, steps: steps.value, expected: expected.value };
      try {
        let id = bug && bug.id;
        if (bug) await api('PATCH', 'bugs/' + id, body); else id = (await api('POST', 'bugs', body)).id;
        try { await uploadFiles(id, pending); } catch (ex) { toast(T('Meldung gespeichert, aber eine Datei wurde abgelehnt: ') + ex.message, true); }
        toast(bug ? T('Gespeichert.') : T('Danke, Bug #') + id + ' ist gemeldet.');
        go('#/bugs/' + id);
      } catch (ex) { err.append(h('div', { class: 'error' }, ex.message)); }
    } },
      field(T('Titel'), title),
      h('div', { class: 'cols' }, field(T('Build'), build, T('In welcher Version tritt es auf?')), field(T('Schweregrad'), sev), field(T('Bereich'), area)),
      bug ? null : h('div', { class: 'cols' }, field(T('Art'), kind, T('Fehler, Wunsch oder eine Regel für alles Ähnliche?')), field(T('Wie oft'), often, T('Tritt es immer auf?'))),
      bug ? null : h('p', { class: 'small muted' }, T('Bitte ein Thema pro Meldung. Auf Bildern einkreisen, worum es geht.')),
      fieldBox(T('Beschreibung'), desc), fieldBox(T('Schritte zum Nachstellen'), steps), fieldBox(T('Erwartetes Verhalten'), expected),
      field(T('Bildschirmfotos / Protokoll'), fileIn, T('PNG, JPG, WEBP, GIF, .txt, .log – je höchstens 12 MB')), pendBox, err,
      h('div', { class: 'row' }, h('button', { type: 'submit', class: 'primary' }, bug ? T('Speichern') : T('Bug melden')), h('a', { class: 'btn', href: bug ? '#/bugs/' + bug.id : '#/bugs' }, T('Abbrechen'))));
    // Rechte Spalte: beim Tippen ähnliche Bugs zeigen, damit nichts doppelt gemeldet wird.
    const simList = h('div', { class: 'stack' }, h('p', { class: 'muted small' }, T('Schreib einen Titel – dann zeigt das Portal hier ähnliche Meldungen.')));
    const all = (await api('GET', 'bugs')).bugs.filter((b) => !b.dup_of);
    const idx = dupIndex(all, bugText);
    let timer = 0;
    const drawSim = () => {
      const found = idx.match(title.value + ' ' + title.value + ' ' + title.value + ' ' + desc.value, bug ? bug.id : null);
      add(clear(simList), [found.length ? [h('p', { class: 'small muted' }, T('Ist einer davon dein Problem? Dann ergänze lieber dort – mit Kommentar oder Bildschirmfoto.')),
        found.map(({ it, score }) => h('div', { class: 'sim' },
          h('div', { class: 'row' }, h('span', { class: 'simscore', title: T('Ähnlichkeit') }, Math.round(score * 100) + ' %'),
            h('div', { class: 'grow' }, h('a', { href: '#/bugs/' + it.id, target: '_blank' }, h('b', {}, '#' + it.id + ' ' + it.title)), ' ', badge(BUG_STATUS[it.status] || it.status, BUG_BADGE[it.status])),
            bug ? null : h('a', { class: 'btn ghost', href: '#/bugs/' + it.id }, T('Dort ergänzen'))),
          it.description ? h('div', { class: 'small muted sim-snip' }, it.description.length > 200 ? it.description.slice(0, 200) + ' …' : it.description) : null))]
        : h('p', { class: 'muted small' }, title.value.trim().length < 4 ? T('Schreib einen Titel – dann zeigt das Portal hier ähnliche Meldungen.') : T('Nichts Ähnliches gefunden. Danke für die neue Meldung!'))]);
    };
    const refresh = () => { clearTimeout(timer); timer = setTimeout(drawSim, 300); };
    title.addEventListener('input', refresh);
    desc.addEventListener('input', refresh);
    if (bug) drawSim();
    clear(main).append(header(bug ? T('Bug #') + bug.id + ' bearbeiten' : T('Bug melden')),
      h('div', { class: 'simgrid' }, form, h('div', { class: 'card flat simpanel' }, h('h2', {}, T('Gibt es das schon?')), simList)));
  }

  async function bugDetail(main, id, edit) {
    const { bug } = await api('GET', 'bugs/' + encodeURIComponent(id));
    if (edit) return bugForm(main, bug);
    const reload = () => bugDetail(main, id);
    const mine = bug.user_id === state.user.id;
    const text = (label, value) => (value ? h('div', {}, h('h2', {}, label), rich(value)) : null);
    let adminBox = null;
    if (isAdmin()) {
      const { builds } = await api('GET', 'builds');
      const patch = (body, ok) => run(() => api('PATCH', 'bugs/' + bug.id, body), ok).then((done) => done && reload());
      adminBox = h('div', { class: 'card' }, h('h2', {}, T('Bearbeitung (Admin)')),
        h('div', { class: 'cols' },
          field(T('Status'), select(Object.entries(BUG_STATUS), bug.status, { onchange: (e) => patch({ status: e.target.value }, T('Status geändert.')) })),
          field(T('Schweregrad'), select(Object.entries(SEVERITY), bug.severity, { onchange: (e) => patch({ severity: e.target.value }, T('Gespeichert.')) }), T('Wie schlimm ist der Fehler?')),
          field(T('Priorität'), select(Object.entries(PRIO), bug.priority || 'normal', { onchange: (e) => patch({ priority: e.target.value }, T('Gespeichert.')) }), T('Wie bald kommt er dran?')),
          field(T('Zuständig'), select([['', T('– niemand –')], ...[...people.byId.values()].map((u) => [u.id, u.display_name])], bug.assignee_id || '', { onchange: (e) => patch({ assignee_id: e.target.value ? Number(e.target.value) : null }, T('Gespeichert.')) })),
          field(T('Vermerk (gelesen, geplant in …)'), h('input', { type: 'text', value: bug.plan || '', maxlength: 200, onchange: (e) => patch({ plan: e.target.value }, T('Gespeichert.')) })),
          field(T('Behoben in Build'), select([['', '–'], ...builds.map((b) => [b.id, b.label])], bug.fixed_build_id || '', { onchange: (e) => patch({ fixed_build_id: e.target.value ? Number(e.target.value) : null }, T('Gespeichert.')) }))),
        h('div', { style: 'margin-top:12px' }, btn(T('Bug löschen'), async () => { if (confirm(T('Bug #') + bug.id + T(' endgültig löschen?')) && await run(() => api('DELETE', 'bugs/' + bug.id), T('Gelöscht.'))) go('#/bugs'); }, 'danger')));
    }
    const fileIn = h('input', { type: 'file', multiple: true, style: 'display:none', accept: 'image/png,image/jpeg,image/webp,image/gif,.txt,.log', onchange: async () => { if (await run(() => uploadFiles(bug.id, [...fileIn.files]), T('Hochgeladen.'))) reload(); } });
    clear(main).append(
      header('#' + bug.id + ' ' + bug.title, null,
        !mine && canWrite('bugs') ? btn((bug.metoo_mine ? '✓ ' : '') + T('Ich auch') + (bug.metoo ? ' · ' + bug.metoo : ''), async () => {
          const note = bug.metoo_mine ? '' : (prompt(T('Hast du denselben Fehler? Optional ein Satz dazu (Build, Umstände):')) || '');
          if (await run(() => api('POST', 'bugs/' + bug.id + '/metoo', { note }), bug.metoo_mine ? T('Zurückgenommen.') : T('Danke, gezählt. Du erfährst, wenn sich hier etwas tut.'))) reload();
        }, bug.metoo_mine ? 'primary' : '') : null,
        (mine || isAdmin()) ? h('a', { class: 'btn', href: '#/bugs/' + bug.id + '/bearbeiten' }, T('Bearbeiten')) : null, h('a', { class: 'btn', href: '#/bugs' }, T('Zur Liste'))),
      h('div', { class: 'stack' },
        dupBanner(bug),
        h('div', { class: 'card' },
          h('div', { class: 'meta' },
            h('div', {}, h('span', {}, T('Status')), badge(BUG_STATUS[bug.status] || bug.status, BUG_BADGE[bug.status])),
            h('div', {}, h('span', {}, T('Schweregrad')), h('span', { class: 'sev ' + bug.severity }), SEVERITY[bug.severity]),
            h('div', {}, h('span', {}, T('Build')), bug.build_label || '–'),
            h('div', {}, h('span', {}, T('Bereich')), bug.area || '–'),
            h('div', {}, h('span', {}, T('Priorität')), badge(PRIO[bug.priority] || T('Normal'), PRIO_BADGE[bug.priority])),
            h('div', {}, h('span', {}, T('Zuständig')), bug.assignee ? byline(bug.assignee, 20) : h('span', { class: 'muted' }, T('Niemand'))),
            bug.source ? h('div', {}, h('span', {}, T('Herkunft')), badge(SOURCE[bug.source] || bug.source, 'cy')) : null,
            bug.metoo ? h('div', {}, h('span', {}, T('Ich auch')), h('span', { title: bug.metoo_names.join(', ') }, bug.metoo + ' · ' + bug.metoo_names.slice(0, 4).join(', '))) : null,
            h('div', {}, h('span', {}, T('Gemeldet von')), byline(bug.reporter, 20), ' ' + fmtDate(bug.created_at)),
            bug.fixed_label ? h('div', {}, h('span', {}, T('Behoben in')), bug.fixed_label) : null,
            h('div', {}, h('span', {}, T('Bearbeitung')), bug.plan ? planTag(bug) : h('span', { class: 'muted' }, T('Noch nicht gelesen'))),
            bug.merged ? h('div', {}, h('span', {}, T('Zusammengeführt')), mergedTag(bug)) : null)),
        h('div', { class: 'card stack' },
          text(T('Beschreibung'), bug.description), text(T('Schritte zum Nachstellen'), bug.steps), text(T('Erwartetes Verhalten'), bug.expected),
          !(bug.description || bug.steps || bug.expected) ? h('p', { class: 'muted' }, T('Keine weitere Beschreibung.')) : null,
          h('div', {}, h('h2', {}, T('Anhänge')),
            bug.files.length ? h('div', { class: 'thumbs' }, bug.files.map((f) => f.mime.startsWith('image/')
              ? h('a', { href: 'api/files/' + f.id, target: '_blank', rel: 'noopener', title: f.name + ' · ' + f.author }, h('img', { src: 'api/files/' + f.id, alt: f.name, loading: 'lazy' }))
              : h('a', { class: 'file', href: 'api/files/' + f.id }, '📄 ' + f.name + ' (' + fmtSize(f.size) + ')'))) : h('p', { class: 'muted small' }, T('Keine Anhänge.')),
            h('div', { style: 'margin-top:10px' }, fileIn, btn(T('Datei anhängen'), () => fileIn.click())))),
        adminBox,
        linksCard('bug', bug.id, bug),
        commentsBlock('bugs/' + bug.id, bug.comment_list, reload)));
  }

  // ------------------------------------------------------------ Ideen

  let ideaSort = 'beliebt';

  const IDEAS_CTX = { base: '#/ideen/', list: '#/ideen', story: false };
  async function ideasView(main, parts) {
    if (parts[0] === 'neu') return ideaForm(main, null, IDEAS_CTX);
    if (parts[0]) return ideaDetail(main, parts[0], parts[1] === 'bearbeiten', IDEAS_CTX);
    const ideas = (await api('GET', 'ideas')).ideas.filter((i) => i.category !== 'Story' && i.status !== 'duplikat');
    const reload = () => ideasView(main, []);
    const sorted = [...ideas].sort((a, b) => (ideaSort === 'beliebt' ? b.votes - a.votes || b.id - a.id : b.id - a.id));
    const list = ideaList('ideen', sorted, IDEAS_CTX, reload, T('Noch keine Ideen. Mach den Anfang.'));
    clear(main).append(
      header(T('Spielideen'), T('Vorschläge fürs Spiel: Einheiten, Karten, Abläufe. Mit ▲ stimmst du für eine Idee. Ideen zur Geschichte stehen unter Story-Ideen.'), h('a', { class: 'btn primary', href: '#/ideen/neu' }, T('Idee einreichen'))),
      h('div', { class: 'toolbar' }, list.tools, select([['beliebt', T('Beliebteste zuerst')], ['neu', T('Neueste zuerst')]], ideaSort, { onchange: (e) => { ideaSort = e.target.value; reload(); } }),
        h('span', { class: 'tb-right' }, list.menu)),
      list.box);
  }
  function voteButton(i, reload) {
    return h('button', { type: 'button', class: 'vote' + (i.voted ? ' on' : ''), title: i.voted ? T('Stimme zurücknehmen') : T('Dafür stimmen'),
      onclick: async () => { if (await run(() => api('POST', 'ideas/' + i.id + '/vote', {}))) reload(); } }, '▲', h('b', {}, i.votes));
  }
  async function ideaForm(main, idea, ctx) {
    ctx = ctx || IDEAS_CTX;
    const v = idea || { title: '', body: '', category: ctx.story ? T('Story') : '' };
    const title = h('input', { type: 'text', value: v.title, maxlength: 160, required: true, placeholder: ctx.story ? T('z. B. Die Hauptfigur war Ärztin im Konzernlabor') : '' });
    const cat = select([['', T('– wählen –')], ...IDEA_CATS.map((c) => [c, T(c)])], v.category);
    const body = richArea(v.body, 220, ctx.story ? T('Deine Idee für die Geschichte: Figuren, Ereignisse, Wendungen, Missionen …') : T('Was soll ins Spiel, und warum macht es das Spiel besser?'));
    const err = h('div', {});
    const sim = similarPanel(() => title.value + '\n' + title.value + '\n' + body.value, idea ? idea.id : null);
    title.addEventListener('input', sim.refresh);
    body.addEventListener('input', sim.refresh);
    sim.refresh();
    clear(main).append(header(idea ? (ctx.story ? T('Story-Idee bearbeiten') : T('Idee bearbeiten')) : (ctx.story ? T('Story-Idee einreichen') : T('Idee einreichen')),
      ctx.story ? T('Während du schreibst, sucht das Portal nach Ähnlichem in den Story-Ideen, der Story und im Weltdossier.') : null),
      h('div', { class: 'simgrid' },
        h('form', { class: 'card form', onsubmit: async (e) => {
          e.preventDefault();
          clear(err);
          try {
            const data = { title: title.value, category: cat.value, body: body.value };
            let id = idea && idea.id;
            if (idea) await api('PATCH', 'ideas/' + id, data); else id = (await api('POST', 'ideas', data)).id;
            for (const m of sim.picked()) await api('POST', 'ideas/' + id + '/xrefs', { kind: m.kind, target_id: m.target_id, block_index: m.block_index });
            toast(T('Gespeichert.')); go(ctx.base + id);
          } catch (ex) { err.append(h('div', { class: 'error' }, ex.message)); }
        } }, field(T('Titel'), title), ctx.story && !idea ? null : field(T('Kategorie'), cat), fieldBox(T('Beschreibung'), body), err,
          h('div', { class: 'row' }, h('button', { type: 'submit', class: 'primary' }, idea ? T('Speichern') : (ctx.story ? T('Story-Idee einreichen') : T('Idee einreichen'))), h('a', { class: 'btn', href: idea ? ctx.base + idea.id : ctx.list }, T('Abbrechen')))),
        sim.el));
  }
  async function ideaDetail(main, id, edit, ctx) {
    ctx = ctx || IDEAS_CTX;
    const { idea } = await api('GET', 'ideas/' + encodeURIComponent(id));
    if (edit) return ideaForm(main, idea, ctx);
    const reload = () => ideaDetail(main, id, false, ctx);
    const mine = idea.user_id === state.user.id;
    clear(main).append(
      header(idea.title, idea.author + ' · ' + fmtDate(idea.created_at), (mine || isAdmin()) ? h('a', { class: 'btn', href: ctx.base + idea.id + '/bearbeiten' }, T('Bearbeiten')) : null, h('a', { class: 'btn', href: ctx.list }, T('Zur Liste'))),
      h('div', { class: 'stack' },
        dupBanner(idea),
        h('div', { class: 'card idea' }, voteButton(idea, reload),
          h('div', { class: 'grow stack' },
            h('div', { class: 'row' }, badge(IDEA_STATUS[idea.status] || idea.status, IDEA_BADGE[idea.status]), idea.category ? badge(idea.category) : null, idea.plan ? planTag(idea) : h('span', { class: 'small muted' }, T('Noch nicht gelesen')), mergedTag(idea)),
            rich(idea.body || T('Keine Beschreibung.')))),
        isAdmin() ? h('div', { class: 'card' }, h('h2', {}, T('Bearbeitung (Admin)')), h('div', { class: 'row' },
          h('div', { class: 'grow', style: 'min-width:220px' }, field(T('Vermerk (gelesen, geplant in …)'), h('input', { type: 'text', value: idea.plan || '', maxlength: 200, onchange: async (e) => { if (await run(() => api('PATCH', 'ideas/' + idea.id, { plan: e.target.value }), T('Gespeichert.'))) reload(); } }))),
          h('div', { style: 'min-width:220px' }, field(T('Status'), select(Object.entries(IDEA_STATUS), idea.status, { onchange: async (e) => { if (await run(() => api('PATCH', 'ideas/' + idea.id, { status: e.target.value }), T('Status geändert.'))) reload(); } }))),
          btn(T('Idee löschen'), async () => { if (confirm(T('Diese Idee endgültig löschen?')) && await run(() => api('DELETE', 'ideas/' + idea.id), T('Gelöscht.'))) go(ctx.list); }, 'danger right'))) : null,
        linksCard('idea', idea.id, idea),
        xrefCard(idea, reload),
        commentsBlock('ideas/' + idea.id, idea.comment_list, reload)));
  }

  // ------------------------------------------------------------ Ähnlichkeit, Vergleich, Querverweise

  // Einfache Textähnlichkeit (TF-IDF und Kosinus) über Wortstämme, ganz im Browser.
  const STOP = new Set((T('aber alle allem allen aller alles als also am an ander andere anderen auch auf aus bei beim bin bis bist da dabei damit dann das dass dein deine dem den denn der des dich die dies diese diesem diesen dieser dieses dir doch dort du durch ein eine einem einen einer eines einmal er es etwas euch euer für gegen gibt hab habe haben hat hatte hätte hier hin hinter ich ihm ihn ihr ihre ihrem ihren ihrer im in indem ins ist ja jede jedem jeden jeder jedes jetzt kann kein keine keinem keinen können könnte man manche mehr mein meine mich mir mit muss müssen nach nicht nichts noch nun nur ob oder ohne sehr sein seine seinem seinen seiner sich sie sind so solche soll sollte sondern sonst über um und uns unser unter vom von vor wann war waren warum was weil weiter welche welchem welchen welcher wenn wer werden wie wieder will wir wird wo wurde würde zu zum zur zwar zwischen eher ganz immer schon sowie wäre heute noch dass einer kommt geht macht steht wird')).split(' '));
  function stem(w) {
    for (const suf of ['ungen', 'ung', 'heit', 'keit', 'lich', 'isch', 'ern', 'en', 'er', 'es', 'em', 'e', 'n', 's']) if (w.length - suf.length >= 4 && w.endsWith(suf)) return w.slice(0, -suf.length);
    return w;
  }
  function terms(text) {
    const out = [];
    for (const raw of (text || '').toLowerCase().match(/[a-zäöüß]{3,}/g) || []) if (!STOP.has(raw)) out.push(stem(raw.replace(/ß/g, 'ss')));
    return out;
  }
  const Sim = {
    docs: null, idf: null, loading: null,
    async load(force) {
      if (this.docs && !force) return;
      if (!this.loading || force) this.loading = api('GET', 'story-corpus').then((c) => {
        const docs = [];
        c.ideas.forEach((i) => docs.push({ kind: 'idea', target_id: i.id, block_index: null, title: i.title, text: plain(i.body), label: i.category === 'Story' ? T('Story-Idee') : T('Idee'), href: (i.category === 'Story' ? '#/story/ideen/' : '#/ideen/') + i.id, meta: i.author + ' · ' + (IDEA_STATUS[i.status] || i.status), t: terms(i.title + ' ' + i.title + ' ' + i.body) }));
        c.blocks.forEach((b) => { if (!/^#{1,6}\s/.test(b.text) || b.text.includes('\n')) docs.push({ kind: 'chapter', target_id: b.chapter_id, block_index: b.block_index, title: b.title, text: plain(b.text), label: b.book === 'story' ? T('Story') : T('Weltdossier'), href: '#/' + b.book + '/' + b.chapter_id, meta: T('Absatz ') + (b.block_index + 1), t: terms(b.title + ' ' + b.text) }); });
        const df = new Map();
        docs.forEach((d) => new Set(d.t).forEach((w) => df.set(w, (df.get(w) || 0) + 1)));
        const n = docs.length;
        this.idf = (w) => Math.log((n + 1) / ((df.get(w) || 0) + 1)) + 1;
        docs.forEach((d) => { d.vec = this.vec(d.t); });
        this.docs = docs;
      });
      await this.loading;
    },
    vec(t) {
      const tf = new Map();
      t.forEach((w) => tf.set(w, (tf.get(w) || 0) + 1));
      let norm = 0;
      for (const [w, c] of tf) { const x = (1 + Math.log(c)) * this.idf(w); tf.set(w, x); norm += x * x; }
      tf.norm = Math.sqrt(norm) || 1;
      return tf;
    },
    match(text, skipIdea, limit) {
      const t = terms(text);
      if (!this.docs || t.length < 3) return [];
      const q = this.vec(t);
      const out = [];
      for (const d of this.docs) {
        if (d.kind === 'idea' && d.target_id === skipIdea) continue;
        let dot = 0;
        const shared = [];
        for (const [w, x] of q) { const y = d.vec.get(w); if (y) { dot += x * y; shared.push([w, x * y]); } }
        const score = dot / (q.norm * d.vec.norm);
        if (score >= 0.1 && shared.length >= 2) out.push(Object.assign({}, d, { score, shared: shared.sort((a, b) => b[1] - a[1]).map((s) => s[0]) }));
      }
      return out.sort((a, b) => b.score - a.score).slice(0, limit || 6);
    },
  };
  const plain = (t) => (t || '').replace(/\*\*|`/g, '').replace(/^#{1,6}\s+/gm, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  const simKey = (m) => m.kind + ':' + m.target_id + ':' + (m.block_index == null ? '' : m.block_index);

  // Text mit hervorgehobenen gemeinsamen Begriffen
  function marked(text, stems) {
    const set = new Set(stems);
    return h('div', { class: 'pre cmp-text' }, (text || '').split(/([A-Za-zÄÖÜäöüß]+)/).map((part) => {
      const low = part.toLowerCase();
      return part.length >= 3 && !STOP.has(low) && set.has(stem(low.replace(/ß/g, 'ss'))) ? h('mark', {}, part) : part;
    }));
  }
  function compareNode(mineTitle, mineText, m) {
    return h('div', { class: 'cmp' },
      h('div', {}, h('div', { class: 'small muted' }, T('Deine Idee')), h('b', {}, mineTitle || T('(ohne Titel)')), marked(mineText, m.shared)),
      h('div', {}, h('div', { class: 'small muted' }, m.label + ' · ' + m.meta), h('b', {}, h('a', { href: m.href, target: '_blank' }, m.title)), marked(m.text, m.shared)),
      h('div', { class: 'small muted cmp-foot' }, T('Gemeinsame Begriffe: '), m.shared.slice(0, 12).join(', ')));
  }
  function simItem(m, actions, mine) {
    const box = h('div', {});
    let open = false;
    const toggle = () => { open = !open; clear(box); if (open) box.append(compareNode(mine().title, mine().text, m)); cmpBtn.textContent = open ? T('Vergleich schliessen') : T('Vergleichen'); };
    const cmpBtn = btn(T('Vergleichen'), toggle, 'ghost');
    return h('div', { class: 'sim' },
      h('div', { class: 'row' },
        h('span', { class: 'simscore', title: T('Ähnlichkeit') }, Math.round(m.score * 100) + ' %'),
        h('div', { class: 'grow' }, badge(m.label, m.kind === 'idea' ? 'warn' : 'cy'), ' ', h('a', { href: m.href, target: '_blank' }, h('b', {}, m.title)), h('span', { class: 'small muted' }, ' · ' + m.meta)),
        cmpBtn, actions),
      h('div', { class: 'small muted sim-snip' }, m.text.length > 220 ? m.text.slice(0, 220) + ' …' : m.text),
      box);
  }
  // Rechte Spalte im Formular: sucht beim Tippen nach Ähnlichem; Treffer lassen sich als Querverweis merken.
  function similarPanel(getText, skipIdea) {
    const list = h('div', { class: 'stack' });
    const picked = new Map();
    const el = h('div', { class: 'card flat simpanel' }, h('h2', {}, T('Gibt es das schon?')), list);
    let timer = 0;
    const mine = () => { const t = getText().split('\n'); return { title: t[0], text: t.slice(2).join('\n') }; };
    const draw = async () => {
      try { await Sim.load(); } catch (e) { clear(list).append(h('p', { class: 'muted small' }, T('Vergleich nicht möglich: ') + e.message)); return; }
      const found = Sim.match(getText(), skipIdea);
      add(clear(list), [found.length ? found.map((m) => {
        const key = simKey(m);
        const cb = h('input', { type: 'checkbox', checked: picked.has(key), onchange: (e) => { if (e.target.checked) picked.set(key, m); else picked.delete(key); } });
        const plus = m.kind === 'idea' && !skipIdea ? btn('+1 statt neu', async () => {
          await run(async () => {
            const { idea: other } = await api('GET', 'ideas/' + m.target_id);
            if (!other.voted) await api('POST', 'ideas/' + m.target_id + '/vote', {});
            go(m.href);
          }, T('Deine Stimme zählt jetzt dort.'));
        }, 'primary small') : null;
        return simItem(m, [plus, h('label', { class: 'small pick', title: T('Beim Speichern als Querverweis setzen') }, cb, T(' Querverweis'))], mine);
      }) : h('p', { class: 'muted small' }, terms(getText()).length < 3 ? T('Schreib ein paar Sätze – dann zeigt das Portal hier ähnliche Story-Ideen und passende Stellen aus Story und Weltdossier.') : T('Nichts Ähnliches gefunden. Deine Idee ist neu.'))]);
    };
    return { el, refresh: () => { clearTimeout(timer); timer = setTimeout(draw, 350); }, picked: () => [...picked.values()] };
  }
  // Auf der Seite einer Idee: gesetzte Querverweise, Rückverweise und weitere ähnliche Stellen
  function xrefCard(idea, reload) {
    const sim = h('div', { class: 'stack' }, h('p', { class: 'loading small' }, T('Sucht Ähnliches …')));
    const have = new Set(idea.xrefs.map(simKey));
    const mine = () => ({ title: idea.title, text: idea.body });
    const link = (x) => (x.kind === 'idea' ? '#/ideen/' + x.target_id : '#/' + (x.book || 'story') + '/' + x.target_id);
    Sim.load(true).then(() => {
      const found = Sim.match(idea.title + '\n' + idea.title + '\n' + idea.body, idea.id, 8).filter((m) => !have.has(simKey(m)));
      add(clear(sim), [found.length ? found.map((m) => simItem(m, [btn(T('Verweis setzen'), async () => {
        if (await run(() => api('POST', 'ideas/' + idea.id + '/xrefs', { kind: m.kind, target_id: m.target_id, block_index: m.block_index }), T('Querverweis gesetzt.'))) reload();
      }), m.kind === 'idea' ? mergeButtons('idea', idea, { id: m.target_id }, m.href) : null], mine)) : h('p', { class: 'muted small' }, T('Keine weiteren ähnlichen Stellen.'))]);
    }).catch((e) => clear(sim).append(h('p', { class: 'muted small' }, e.message)));
    return h('div', { class: 'card flat' },
      h('h2', {}, T('Stellen in Story und Weltdossier')),
      idea.xrefs.length ? h('div', { class: 'stack' }, idea.xrefs.map((x) => h('div', { class: 'sim' },
        h('div', { class: 'row' }, h('div', { class: 'grow' }, badge(x.kind === 'idea' ? T('Idee') : x.book === 'welt' ? T('Weltdossier') : T('Story'), x.kind === 'idea' ? 'warn' : 'cy'), ' ',
          x.missing ? h('span', { class: 'muted' }, T('(gelöscht)')) : h('a', { href: link(x) }, h('b', {}, x.title)),
          h('span', { class: 'small muted' }, (x.block_index != null ? T(' · Absatz ') + (x.block_index + 1) : '') + T(' · gesetzt von ') + x.author)),
          btn(T('Entfernen'), async () => { if (await run(() => api('DELETE', 'xrefs/' + x.id), T('Entfernt.'))) reload(); }, 'ghost')),
        x.snippet ? h('div', { class: 'small muted sim-snip' }, plain(x.snippet).slice(0, 260) + (x.snippet.length > 260 ? ' …' : '')) : null)))
        : h('p', { class: 'muted small' }, T('Noch keine Querverweise.')),
      idea.backrefs.length ? h('div', { style: 'margin-top:12px' }, h('div', { class: 'small muted' }, T('Diese Ideen verweisen hierher:')),
        h('ul', {}, idea.backrefs.map((b) => h('li', {}, h('a', { href: '#/ideen/' + b.idea_id }, b.title), b.note ? ' – ' + b.note : '')))) : null,
      h('h2', { style: 'margin-top:18px' }, T('Ähnliches im Portal')), sim);
  }

  // ------------------------------------------------------------ Story

  // Zwei Bücher mit derselben Mechanik: «story» = Einzelspieler-Kampagne, «welt» = Weltdossier.
  const BOOKS = {
    story: { title: T('Story-Entwurf'), sub: T('Die Geschichte der Einzelspieler-Kampagne, Kapitel für Kapitel.'), empty: T('Zur Kampagne steht noch nichts. Ein Admin legt das erste Kapitel an.') },
    welt: { title: T('Weltdossier'), sub: T('Spielwelt, Rassen, Einheiten und Regeln – das Nachschlagewerk zum Spiel.'), empty: T('Noch kein Kapitel.') },
  };
  let BOOK = 'story';
  const SB = () => '#/' + BOOK + '/';

  const STORY_IDEAS_CTX = { base: '#/story/ideen/', list: '#/story/ideen', story: true };
  async function storyIdeas(content, parts) {
    if (parts[0] === 'neu') return ideaForm(content, null, STORY_IDEAS_CTX);
    if (parts[0]) return ideaDetail(content, parts[0], parts[1] === 'bearbeiten', STORY_IDEAS_CTX);
    const ideas = (await api('GET', 'ideas')).ideas.filter((i) => i.category === 'Story' && i.status !== 'duplikat');
    const reload = () => storyIdeas(content, []);
    ideas.sort((a, b) => b.votes - a.votes || b.id - a.id);
    const list = ideaList('storyideen', ideas, STORY_IDEAS_CTX, reload, T('Noch keine Story-Ideen. Schreib die erste – Figuren, Wendungen, Missionen.'));
    clear(content).append(
      header(T('Story-Ideen'), T('Ideen für die Geschichte der Kampagne. Beim Schreiben zeigt das Portal, ob es schon Ähnliches gibt.'), h('a', { class: 'btn primary', href: '#/story/ideen/neu' }, T('Story-Idee einreichen'))),
      h('div', { class: 'toolbar' }, list.tools, h('span', { class: 'tb-right' }, list.menu)),
      list.box);
  }

  async function storyView(main, parts, book) {
    const all = (await api('GET', 'story')).chapters;
    // Story-Ideen haben einen eigenen Menüpunkt; ihre Seite braucht keine zweite Leiste.
    if (book === 'story' && parts[0] === 'ideen') {
      BOOK = 'story';
      const content = h('div', {}, h('p', { class: 'loading' }, T('Lädt …')));
      clear(main).append(content);
      return storyIdeas(content, parts.slice(1));
    }
    // Leiste neben dem Text: nur die Kapitel.
    const storySide = (chapters, currentId) => h('div', { class: 'card flat chapters' },
      h('div', { class: 'chsec' }, h('span', {}, T('Kapitel')), h('em', {}, chapters.length)),
      chapters.map((c) => h('a', { href: SB() + c.id, class: c.id === currentId ? 'on' : '' }, h('span', {}, c.title), c.open ? h('span', { class: 'cnt', title: T('offene Vorschläge') }, c.open) : null)));
    // Ein Kapitel-Link zeigt immer ins richtige Buch, auch wenn er noch die alte Adresse trägt.
    const wanted = all.find((c) => c.id === Number(parts[0]));
    if (wanted && wanted.book !== book) { go('#/' + wanted.book + '/' + parts.join('/')); return; }
    BOOK = book;
    const info = BOOKS[book];
    const chapters = all.filter((c) => c.book === book);
    const hint = isAdmin() ? T(' Du schreibst und entscheidest über Vorschläge.') : T(' Lesen und zu jedem Absatz Änderungen vorschlagen.');
    if (!chapters.length) {
      clear(main).append(header(info.title, info.sub, book === 'story' ? h('a', { class: 'btn', href: '#/story/ideen' }, T('Story-Ideen')) : null, isAdmin() ? btn(T('Neues Kapitel'), () => newChapter(main), 'primary') : null), h('div', { class: 'empty' }, info.empty));
      return;
    }
    const currentId = wanted ? wanted.id : chapters[0].id;
    const mode = parts[1] || '';
    const content = h('div', { class: 'grow' }, h('p', { class: 'loading' }, T('Lädt …')));
    clear(main).append(
      header(info.title, info.sub + hint,
        book === 'story' ? h('a', { class: 'btn', href: '#/story/ideen/neu' }, T('Story-Idee einreichen')) : null,
        isAdmin() ? btn(T('Neues Kapitel'), () => newChapter(main), 'primary') : null),
      h('div', { class: 'story' },
        storySide(chapters, currentId),
        content));
    const { chapter } = await api('GET', 'story/' + currentId);
    if (mode === 'bearbeiten' && isAdmin()) return chapterEdit(content, chapter, chapters);
    if (mode === 'versionen') return chapterVersions(content, chapter);
    chapterRead(content, chapter);
  }

  function newChapter(main) {
    const title = prompt(T('Titel des neuen Kapitels:'));
    if (!title || !title.trim()) return;
    run(async () => { const r = await api('POST', 'story', { title: title.trim(), body: '', book: BOOK }); go(SB() + r.id + '/bearbeiten'); });
  }

  function suggestionCard(s, reload, stale) {
    const mine = s.user_id === state.user.id;
    const decide = (action, ok) => async () => {
      let note = '';
      if (action === 'reject') { note = prompt(T('Begründung (freiwillig):'), ''); if (note === null) return; }
      if (await run(() => api('POST', 'suggestions/' + s.id + '/decide', { action, note }), ok)) reload();
    };
    return h('div', { class: 'sug' },
      h('div', { class: 'by' }, h('span', {}, T('Vorschlag von '), h('b', {}, s.author), ' · ' + fmtDate(s.created_at)), stale ? badge(T('Absatz inzwischen geändert'), 'warn') : null,
        h('span', { class: 'row right' },
          isAdmin() && !stale ? btn(T('Annehmen'), decide('accept', T('Vorschlag übernommen.')), 'primary') : null,
          isAdmin() ? btn(T('Ablehnen'), decide('reject', T('Vorschlag abgelehnt.'))) : null,
          mine ? btn(T('Zurückziehen'), decide('withdraw', T('Vorschlag zurückgezogen.')), 'ghost') : null)),
      s.proposed ? diffNode(s.original, s.proposed) : h('div', { class: 'diff' }, h('del', {}, s.original), h('div', { class: 'muted small' }, T('(Absatz streichen)'))),
      s.comment ? h('div', { class: 'cmt' }, '«' + s.comment + '»') : null);
  }

  function chapterRead(box, ch) {
    const reload = () => go(SB() + ch.id);
    const doc = h('div', { class: 'doc' });
    const used = new Set();
    ch.blocks.forEach((text, index) => {
      const sugs = ch.suggestions.filter((s) => !used.has(s.id) && s.original === text);
      sugs.forEach((s) => used.add(s.id));
      const blk = h('div', { class: 'blk' + (sugs.length ? ' has' : '') });
      const showRead = () => clear(blk).append(renderBlock(text), h('button', { type: 'button', class: 'ghost sug-btn', title: T('Änderung vorschlagen'), onclick: () => showEdit() }, '✎'));
      const showEdit = () => {
        const ta = h('textarea', { style: 'min-height:' + Math.min(420, 90 + text.length / 3) + 'px' }, text);
        const cmt = h('input', { type: 'text', maxlength: 2000, placeholder: T('Warum? (freiwillig)') });
        clear(blk).append(h('div', { class: 'sug form' },
          h('div', { class: 'by' }, h('b', {}, T('Änderung vorschlagen')), h('span', {}, T('Text anpassen. Leer = Absatz streichen. Leerzeile = neuer Absatz.'))),
          ta, cmt,
          h('div', { class: 'row' },
            btn(T('Vorschlag senden'), async () => {
              if (await run(() => api('POST', 'story/' + ch.id + '/suggestions', { original: text, proposed: ta.value, comment: cmt.value, block_index: index }), T('Vorschlag gesendet.'))) reload();
            }, 'primary'), btn(T('Abbrechen'), showRead))));
        ta.focus();
      };
      showRead();
      const refs = (ch.xrefs || []).filter((x) => x.block_index === index);
      const refNode = refs.length ? h('div', { class: 'xref-mark small' }, T('💡 Story-Ideen dazu: '), refs.map((x, i) => [i ? ', ' : '', h('a', { href: '#/story/ideen/' + x.idea_id }, x.title)])) : null;
      add(doc, [blk, refNode, sugs.map((s) => suggestionCard(s, reload, false))]);
    });
    const stale = ch.suggestions.filter((s) => !used.has(s.id));
    const decidedLabel = { accepted: [T('Angenommen'), 'good'], rejected: [T('Abgelehnt'), 'bad'], withdrawn: [T('Zurückgezogen'), ''] };
    clear(box).append(h('div', { class: 'card flat stack' },
      h('div', { class: 'row' }, h('h2', { class: 'grow', style: 'font-size:22px' }, ch.title),
        h('a', { class: 'btn', href: SB() + ch.id + '/versionen' }, T('Versionen')),
        isAdmin() ? h('a', { class: 'btn primary', href: SB() + ch.id + '/bearbeiten' }, T('Bearbeiten')) : null),
      h('p', { class: 'muted small' }, T('Zuletzt geändert ') + fmtDate(ch.updated_at) + (ch.editor ? T(' von ') + ch.editor : '') +
        ' · ' + ch.suggestions.length + T(' offene Vorschläge · Mit ✎ am Absatz schlägst du eine Änderung vor.')),
      (ch.xrefs || []).some((x) => x.block_index == null) ? h('div', { class: 'xref-mark small' }, T('💡 Story-Ideen zu diesem Kapitel: '),
        ch.xrefs.filter((x) => x.block_index == null).map((x, i) => [i ? ', ' : '', h('a', { href: '#/story/ideen/' + x.idea_id }, x.title)])) : null,
      stale.length ? h('div', {}, h('h2', {}, T('Vorschläge zu geänderten Absätzen')), stale.map((s) => suggestionCard(s, reload, true))) : null,
      ch.blocks.length ? doc : h('div', { class: 'empty' }, T('Dieses Kapitel ist noch leer.')),
      ch.decided.length ? h('details', {}, h('summary', { class: 'muted' }, T('Erledigte Vorschläge (') + ch.decided.length + ')'),
        ch.decided.map((s) => h('div', { class: 'sug' },
          h('div', { class: 'by' }, badge(decidedLabel[s.status][0], decidedLabel[s.status][1]), h('span', {}, T('von '), h('b', {}, s.author), T(' · entschieden ') + fmtDate(s.decided_at) + (s.decider ? T(' von ') + s.decider : ''))),
          s.proposed ? diffNode(s.original, s.proposed) : h('div', { class: 'diff' }, h('del', {}, s.original)),
          s.comment ? h('div', { class: 'cmt' }, '«' + s.comment + '»') : null,
          s.decide_note ? h('div', { class: 'small muted' }, T('Begründung: ') + s.decide_note) : null))) : null),
      linksCard('chapter', ch.id));
  }

  function chapterEdit(box, ch, chapters) {
    const title = h('input', { type: 'text', value: ch.title, maxlength: 160 });
    const editor = window.k9Editor(ch.body);
    const body = { get value() { return editor.value(); } };
    const idx = chapters.findIndex((c) => c.id === ch.id);
    const move = (dir) => async () => {
      const other = chapters[idx + dir];
      if (!other) return;
      const beyond = chapters[idx + dir * 2];
      const pos = beyond ? (other.position + beyond.position) / 2 : other.position + dir;
      if (await run(() => api('PATCH', 'story/' + ch.id, { position: pos }), T('Verschoben.'))) go(SB() + ch.id + '/bearbeiten');
    };
    clear(box).append(h('div', { class: 'card flat form editor' },
      h('div', { class: 'row' }, h('h2', { class: 'grow' }, T('Kapitel bearbeiten')), btn(T('↑ nach oben'), move(-1)), btn(T('↓ nach unten'), move(1))),
      ch.suggestions.length ? h('div', { class: 'note' }, T('Zu diesem Kapitel gibt es ') + ch.suggestions.length + T(' offene Vorschläge. Änderst du einen betroffenen Absatz, lässt sich der Vorschlag nicht mehr automatisch übernehmen.')) : null,
      field(T('Titel'), title),
      editor.el,
      h('div', { class: 'row' },
        btn(T('Speichern'), async () => { if (await run(() => api('PATCH', 'story/' + ch.id, { title: title.value, body: body.value }), T('Gespeichert.'))) go(SB() + ch.id); }, 'primary'),
        h('a', { class: 'btn', href: SB() + ch.id }, T('Abbrechen')),
        btn(T('Kapitel löschen'), async () => { if (confirm(T('Kapitel «') + ch.title + T('» endgültig löschen?')) && await run(() => api('DELETE', 'story/' + ch.id), T('Gelöscht.'))) go('#/' + BOOK); }, 'danger right'))));
  }

  async function chapterVersions(box, ch) {
    const { revisions } = await api('GET', 'story/' + ch.id + '/revisions');
    const view = h('div', {});
    const show = async (r) => {
      const { revision } = await api('GET', 'revisions/' + r.id);
      clear(view).append(h('div', { class: 'card flat stack', style: 'margin-top:14px' },
        h('div', { class: 'row' }, h('h3', { class: 'grow' }, T('Version vom ') + fmtDate(r.created_at) + T(' – Unterschied zum heutigen Text')),
          isAdmin() ? btn(T('Diese Version wiederherstellen'), async () => { if (confirm(T('Den Text dieser Version wiederherstellen?')) && await run(() => api('POST', 'revisions/' + r.id + '/restore', {}), T('Wiederhergestellt.'))) go(SB() + ch.id); }) : null),
        h('p', { class: 'muted small' }, T('Rot durchgestrichen: stand damals da und fehlt heute. Grün: ist seither dazugekommen.')),
        diffNode(revision.body, ch.body)));
    };
    clear(box).append(h('div', { class: 'card flat stack' },
      h('div', { class: 'row' }, h('h2', { class: 'grow' }, T('Versionen: ') + ch.title), h('a', { class: 'btn', href: SB() + ch.id }, T('Zurück zum Kapitel'))),
      h('table', { class: 'list' }, h('tr', {}, h('th', {}, T('Wann')), h('th', {}, T('Wer')), h('th', {}, T('Was')), h('th', {}, '')),
        revisions.map((r) => h('tr', {}, h('td', {}, fmtDate(r.created_at)), h('td', {}, r.author || '–'), h('td', {}, r.reason), h('td', {}, btn(T('Vergleichen'), () => run(() => show(r))))))),
      view));
  }

  // ------------------------------------------------------------ Builds

  async function buildsView(main) {
    const { builds, keep } = await api('GET', 'builds');
    const reload = () => buildsView(main);
    const editBuild = (b) => {
      const label = h('input', { type: 'text', value: b ? b.label : '', maxlength: 80, placeholder: T('z. B. Paket 17') });
      const notes = richArea(b ? b.notes : '', 170, T('Was ist neu? Was ist bekannt kaputt?'));
      const box = h('div', { class: 'card form' }, h('h2', {}, b ? T('Build bearbeiten') : T('Build ohne Datei eintragen')), field(T('Name'), label), fieldBox(T('Änderungen / Hinweise'), notes),
        h('div', { class: 'row' }, btn(T('Speichern'), async () => {
          const data = { label: label.value, notes: notes.value };
          if (await run(() => (b ? api('PATCH', 'builds/' + b.id, data) : api('POST', 'builds', data)), T('Gespeichert.'))) reload();
        }, 'primary'), btn(T('Abbrechen'), reload)));
      main.insertBefore(box, main.children[1]);
      label.focus();
    };
    clear(main).append(
      header(T('Builds'), T('Die letzten ') + keep + T(' Builds stehen zum Herunterladen bereit.'), isAdmin() ? btn(T('Build eintragen'), () => editBuild(null)) : null),
      h('div', { class: 'note', style: 'margin-bottom:16px' }, h('b', {}, T('So startest du das Spiel: ')), T('Zip herunterladen, ganz entpacken, im Ordner «Windows» die Datei «Dominion spielen.bat» starten. Beim ersten Start fragt die Windows-Firewall nach Zugriff – erlauben, sonst klappt der Mehrspieler nicht. Die Steuerung steht in LIESMICH.txt.')),
      builds.length ? moreList(builds.map((b, i) => [b, i]), ([b, i]) => h('div', { class: 'card' + (i ? ' flat' : '') },
        h('div', { class: 'row' },
          h('div', { class: 'grow' }, h('h3', { style: 'font-size:20px' }, b.label, i === 0 ? [' ', badge(T('Aktuell'), 'hot')] : null),
            h('div', { class: 'muted small' }, fmtDate(b.created_at) + (b.commit_hash ? T(' · Stand ') + b.commit_hash : '') + (b.size ? ' · ' + fmtSize(b.size) : ''))),
          b.downloadable ? h('a', { class: 'btn ' + (i === 0 ? 'primary' : ''), href: 'api/builds/' + b.id + '/download' }, T('Herunterladen')) : badge(b.file ? T('Nicht mehr verfügbar') : T('Ohne Datei')),
          h('a', { class: 'btn', href: '#/bugs/neu' }, T('Bug melden')),
          isAdmin() ? btn(T('Bearbeiten'), () => editBuild(b)) : null),
        b.notes ? h('div', { style: 'margin-top:12px' }, clip(rich(b.notes), i ? 130 : 420)) : null), 5, 'stack', T('Ältere Builds anzeigen'))
        : h('div', { class: 'empty' }, T('Es ist noch kein Build eingetragen.')));
  }

  // ------------------------------------------------------------ Changelog und Übergaben (schreibt meist Claude)

  const NOTES = {
    changelog: { kind: 'changelog', title: T('Changelog'), one: T('Eintrag'), sub: T('Was sich am Spiel geändert hat. Claude trägt hier nach jeder Arbeitssitzung ein, was neu ist.'), empty: T('Noch kein Eintrag im Changelog.') },
    leistungsheft: { kind: 'spec', title: T('Leistungsheft'), one: T('Fassung'), sub: T('Was das Spiel werden soll und in welchen Schritten wir dorthin kommen. Grundlage sind die Fragerunden zu Beginn; die Ideen aus dem Portal sind den Schritten zugeteilt.'), empty: T('Das Leistungsheft ist noch nicht eingestellt.') },
    uebergaben: { kind: 'handover', title: T('Übergaben'), one: T('Übergabe'), sub: T('Der Arbeitsstand zwischen zwei Claude-Sitzungen: was erledigt ist, was offen ist, worauf man achten muss. So geht beim Wechsel nichts verloren.'), empty: T('Noch keine Übergabe gespeichert.') },
    testberichte: { kind: 'testbericht', title: T('Testberichte'), one: T('Testbericht'), sub: T('Berichte von Testrunden, ob von Menschen oder KI-Agenten: mit Bildern, Logs und verknüpften Bugs. Neuste zuerst; die Suche oben findet auch Text in den Berichten.'), empty: T('Noch kein Testbericht gespeichert.') },
  };
  // Bildzeilen ![Text](Adresse) erscheinen als Galerie, alles andere wie gewohnt.
  const IMG_LINE = /^!\[([^\]]*)\]\(((?:https?:\/\/|api\/media\/)[^\s)]+)\)$/;
  const docOf = (blocks) => h('div', { class: 'doc' }, blocks.map((b) => {
    const ls = b.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!ls.length || !ls.every((l) => IMG_LINE.test(l))) return renderBlock(b);
    return h('div', { class: 'tb-gal' + (ls.length === 1 ? ' one' : '') }, ls.map((l) => {
      const m = IMG_LINE.exec(l);
      return h('figure', {}, h('a', { href: m[2], target: '_blank', rel: 'noopener' }, h('img', { src: m[2], alt: m[1], loading: 'lazy' })), m[1] ? h('figcaption', {}, m[1]) : null);
    }));
  }));

  async function notesView(main, parts, page) {
    const cfg = NOTES[page];
    const back = () => go('#/' + page);
    const edit = (n) => {
      const title = h('input', { type: 'text', value: n ? n.title : '', maxlength: 160, placeholder: page === 'changelog' ? T('z. B. Paket 17: Spiel hat einen neuen Namen') : T('z. B. Übergabe 08.12.2026') });
      const editor = window.k9Editor(n ? n.body : '');
      clear(main).append(header(n ? cfg.one + ' bearbeiten' : T('Neuer ') + cfg.one, null, btn(T('Abbrechen'), n ? () => go('#/' + page + '/' + n.id) : back)),
        h('div', { class: 'card flat form editor' }, field(T('Titel'), title), editor.el,
          h('div', { class: 'row' }, btn(T('Speichern'), async () => {
            const data = { title: title.value, body: editor.value(), kind: cfg.kind };
            let id = n && n.id;
            if (await run(async () => { if (n) await api('PATCH', 'notes/' + n.id, data); else id = (await api('POST', 'notes', data)).id; }, T('Gespeichert.'))) go('#/' + page + '/' + id);
          }, 'primary'), btn(T('Abbrechen'), n ? () => go('#/' + page + '/' + n.id) : back))));
      title.focus();
    };
    if (parts[0] === 'neu') { if (isAdmin()) edit(null); else back(); return; }
    // Leistungsheft: Kapitel links zum Durchklicken wie im Weltdossier, rechts nur das gewählte Kapitel.
    if (page === 'leistungsheft' && (!parts[0] || parts[0] === 'k')) {
      const { notes } = await api('GET', T('notes?kind=') + cfg.kind);
      const n = notes[0];
      if (!n) { clear(main).append(header(cfg.title, cfg.sub, isAdmin() ? btn(cfg.add, () => go('#/' + page + '/neu'), 'primary') : null), h('div', { class: 'empty' }, cfg.empty)); return; }
      const headOf = (b, re) => { const m = re.exec(b.split('\n')[0]); return m ? m[1].replace(/[*`]/g, '').trim() : null; };
      const chapters = [];
      for (const b of n.blocks) {
        const t = headOf(b, /^##\s+(.*)$/);
        if (t != null || !chapters.length) chapters.push({ title: t != null ? t : T('Einleitung'), blocks: [] });
        chapters[chapters.length - 1].blocks.push(b);
      }
      const cur = Math.max(0, Math.min(chapters.length - 1, Number(parts[1]) || 0));
      const ch = chapters[cur];
      const doc = docOf(ch.blocks);
      // Unterpunkte des Kapitels (### …) als Sprungmarken in der Leiste.
      const subs = [];
      ch.blocks.forEach((b, i) => { const t = headOf(b, /^###\s+(.*)$/); if (t != null && doc.children[i]) subs.push([t, doc.children[i]]); });
      const link = (i) => '#/' + page + '/k/' + i;
      const side = h('div', { class: 'card flat chapters' },
        h('div', { class: 'chsec' }, h('span', {}, T('Kapitel')), h('em', {}, chapters.length)),
        chapters.map((c, i) => [h('a', { href: link(i), class: i === cur ? 'on' : '' }, h('span', {}, c.title)),
          i === cur ? subs.map(([t, node]) => h('a', { href: link(i), class: 'chsub', onclick: (e) => { e.preventDefault(); node.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, h('span', {}, t))) : null]));
      const step = (i, label) => (i >= 0 && i < chapters.length ? h('a', { class: 'btn', href: link(i) }, label) : h('span', {}));
      clear(main).append(
        header(n.title, T('Kapitel ') + (cur + 1) + T(' von ') + chapters.length + ' · ' + (n.author || '–') + T(' · geändert ') + fmtDate(n.updated_at),
          can('aufgaben') ? h('a', { class: 'btn', href: '#/aufgaben' }, T('Aufgaben') + (bell.tasks ? ' (' + bell.tasks + ')' : '')) : null,
          h('a', { class: 'btn', href: '#/' + page + '/' + n.id }, T('Alles auf einer Seite')),
          isAdmin() ? btn(T('Bearbeiten'), () => go('#/' + page + '/' + n.id + '/bearbeiten')) : null),
        h('div', { class: 'story' }, side, h('div', { class: 'grow' }, h('div', { class: 'card flat' }, doc),
          h('div', { class: 'row chstep' }, step(cur - 1, '← ' + (chapters[cur - 1] || {}).title), step(cur + 1, (chapters[cur + 1] || {}).title + ' →')))));
      return;
    }
    if (parts[0]) {
      const { note: n } = await api('GET', 'notes/' + encodeURIComponent(parts[0]));
      if (parts[1] === 'bearbeiten' && isAdmin()) { edit(n); return; }
      clear(main).append(
        header(n.title, (n.author || '–') + ' · ' + fmtDate(n.created_at) + (n.updated_at !== n.created_at ? T(' · geändert ') + fmtDate(n.updated_at) : ''),
          btn('← ' + cfg.title, back),
          isAdmin() ? btn(T('Bearbeiten'), () => go('#/' + page + '/' + n.id + '/bearbeiten')) : null,
          isAdmin() ? btn(T('Löschen'), async () => { if (confirm(T('Diesen Eintrag wirklich löschen?')) && await run(() => api('DELETE', 'notes/' + n.id), T('Gelöscht.'))) back(); }, 'danger') : null),
        h('div', { class: 'card flat' + (page === 'changelog' ? ' typed' : '') }, n.blocks.length ? docOf(n.blocks) : h('p', { class: 'muted' }, '(leer)')));
      return;
    }
    const { notes } = await api('GET', T('notes?kind=') + cfg.kind);
    const holder = h('div', {});
    // Changelog als Zeitleiste: Überfahren zeigt den Eintrag, Klick hält ihn offen.
    if (page === 'changelog' && notes.length) {
      const CAT = { neu: ['+ neu', 'good'], besser: ['~ verbessert', 'hot'], fix: [T('! behoben'), 'cy'] };
      const catOf = (n) => { const t = (n.title + ' ' + n.blocks.join(' ')).toLowerCase(), c = (w) => t.split(w).length - 1;
        const fix = c('behoben') + c('repariert') + c('behebt'), neu = c('neu');
        return fix > neu ? 'fix' : neu ? 'neu' : T('besser'); };
      let build = null;
      if (can('builds')) { try { build = ((await api('GET', 'builds')).builds || [])[0] || null; } catch (e) { build = null; } }
      let openId = null, pinId = null, timer = 0;
      const rowsById = new Map();
      const sync = () => rowsById.forEach((r, id) => {
        const on = id === openId;
        r.li.className = 'cl-item' + (on ? ' on' : '') + (id === pinId ? ' pin' : '');
        r.chip.className = 'cl-chip' + (on ? ' badge ' + r.cls : '');
        r.trigger.setAttribute('aria-expanded', on ? 'true' : 'false');
      });
      const setOpen = (id) => { if (openId !== id) { openId = id; sync(); } };
      let lastMonth = '';
      const items = [];
      notes.forEach((n) => {
        const d = new Date(n.created_at), month = d.toLocaleDateString(k9Lang.locale, { month: 'long', year: 'numeric' });
        if (month !== lastMonth) { lastMonth = month; items.push(h('li', { class: 'cl-month' }, month)); }
        const [label, cls] = CAT[catOf(n)];
        const chip = h('span', { class: 'cl-chip' }, label), mark = h('span', { class: 'cl-mark' });
        const trigger = h('button', { type: 'button', class: 'cl-row', title: n.title,
          onclick: () => { clearTimeout(timer); pinId = pinId === n.id ? null : n.id; openId = pinId; sync(); } },
          h('span', { class: 'cl-node' }, h('i', {})), h('time', {}, d.toLocaleDateString(k9Lang.locale, { day: '2-digit', month: '2-digit' })), chip, h('span', { class: 'cl-title' }, n.title), mark);
        const li = h('li', { class: 'cl-item', onmouseenter: () => { if (pinId) return; clearTimeout(timer); timer = setTimeout(() => setOpen(n.id), 140); } },
          trigger,
          h('div', { class: 'cl-body' }, h('div', { class: 'cl-clip' }, h('div', { class: 'cl-copy typed' }, n.blocks.length ? docOf(n.blocks) : h('p', { class: 'muted' }, '(leer)'),
            h('p', { class: 'small' }, h('a', { href: '#/' + page + '/' + n.id }, T('Eintrag öffnen →')), h('span', { class: 'muted' }, ' · ' + (n.author || '–') + ' · ' + fmtDate(n.created_at)))))));
        rowsById.set(n.id, { li, chip, mark, trigger, cls });
        items.push(li);
      });
      const oldest = notes[notes.length - 1];
      clear(main).append(header(cfg.title, cfg.sub, isAdmin() ? btn(cfg.one + T(' schreiben'), () => go('#/' + page + '/neu'), 'primary') : null),
        h('div', { class: 'card cl' },
          h('div', { class: 'cl-head' }, h('span', { class: 'cl-ico' }, icon('log')),
            h('div', { class: 'grow' }, h('h2', {}, T('Was ist neu')), h('p', { class: 'muted small' }, notes.length + (notes.length === 1 ? T(' Eintrag') : T(' Einträge')) + T(' seit ') + fmtDate(oldest.created_at, true))),
            h('span', { class: 'muted small cl-hint' }, T('Überfahren zum Lesen · Klick hält offen'))),
          build ? h('div', { class: 'cl-live' }, h('i', { class: 'cl-pulse' }), h('b', {}, 'aktuell'), h('span', {}, '/'), h('a', { href: '#/builds' }, build.label),
            h('span', {}, T('· veröffentlicht ') + ago(build.created_at)), build.commit_hash ? h('span', {}, '· ' + build.commit_hash) : null) : null,
          h('ol', { class: 'cl-list', onmouseleave: () => { clearTimeout(timer); if (!pinId) timer = setTimeout(() => setOpen(null), 200); } }, items)));
      return;
    }
    const drawList = () => { const pg = paged(page === 'leistungsheft' ? notes.slice(0, 1) : notes, 'notes-' + page, drawList, page === 'changelog' ? 6 : PAGE);
    const list = page !== 'uebergaben'
      ? h('div', { class: 'stack' + (page === 'changelog' ? ' typed' : '') }, pg.items.map((n) => [n, notes.indexOf(n)]).map(([n, i]) => h('div', { class: 'card' + (i ? ' flat' : '') },
          h('div', { class: 'row' }, h('div', { class: 'grow' }, h('h3', { class: 'ntitle' }, h('a', { href: '#/' + page + '/' + n.id }, n.title), i === 0 && page === 'changelog' ? [' ', badge(T('Neu'), 'hot')] : null),
            h('div', { class: 'muted small' }, (n.author || '–') + ' · ' + fmtDate(n.created_at)))),
          n.blocks.length ? h('div', { style: 'margin-top:10px' }, page === 'leistungsheft' ? docOf(n.blocks) : clip(docOf(n.blocks), i ? 220 : 560)) : null)))
      : h('div', { class: 'card flat' }, h('table', { class: 'list' }, h('tr', {}, h('th', {}, T('Übergabe')), h('th', {}, T('Von')), h('th', {}, T('Datum')), h('th', {}, T('Länge'))),
          pg.items.map((n) => [n, notes.indexOf(n)]).map(([n, i]) => h('tr', {}, h('td', {}, h('a', { href: '#/uebergaben/' + n.id }, h('b', {}, n.title)), i === 0 ? [' ', badge(T('Aktuell'), 'hot')] : null),
            h('td', {}, n.author || '–'), h('td', { class: 'small muted' }, fmtDate(n.created_at)), h('td', { class: 'small muted' }, Math.max(1, Math.round(n.length / 1000)) + T(' KB'))))));
    add(clear(holder), [list, pg.nav]); };
    drawList();
    clear(main).append(header(cfg.title, cfg.sub, isAdmin() ? btn(cfg.one + T(' schreiben'), () => go('#/' + page + '/neu'), 'primary') : null),
      notes.length ? holder : h('div', { class: 'empty' }, cfg.empty));
  }

  // ------------------------------------------------------------ Umfragen
  // Admins stellen dem Team Fragen mit festen Antworten; wer zur Umfrage gehört, stimmt ab (einfach oder mehrfach), solange sie läuft.
  const umFilter = { scope: 'laufend', text: '', sort: 'neu' };
  const UM_RESULTS = [['nach_abstimmung', T('Nach der eigenen Antwort')], ['immer', T('Immer, auch vor der Antwort')], ['nach_ende', T('Erst wenn die Umfrage beendet ist')]];
  const umLeft = (iso) => {
    const ms = Date.parse(iso) - Date.now();
    if (!(ms > 0)) return T('abgelaufen');
    const m = Math.floor(ms / 60000), hh = Math.floor(m / 60), d = Math.floor(hh / 24);
    return d >= 2 ? T('noch ') + d + T(' Tage') : hh >= 1 ? T('noch ') + hh + T(' Std. ') + (m % 60) + T(' Min.') : T('noch ') + Math.max(1, m) + T(' Min.');
  };
  const umState = (p) => p.open ? badge(p.closes_at ? T('Läuft · ') + umLeft(p.closes_at) : T('Läuft'), 'good') : badge(T('Beendet'), '');
  const umBar = (part, all, cls) => h('div', { class: 'um-bar ' + (cls || '') }, h('i', { style: 'width:' + (all ? Math.round(part * 100 / all) : 0) + '%' }));
  const umPct = (part, all) => (all ? Math.round(part * 100 / all) : 0) + ' %';
  // datetime-local <-> UTC-Zeitstempel des Servers
  const umLocal = (iso) => { if (!iso) return ''; const d = new Date(iso), p2 = (n) => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + 'T' + p2(d.getHours()) + ':' + p2(d.getMinutes()); };
  const umIso = (val) => { const d = new Date(val); return isNaN(d) ? '' : d.toISOString().replace(/\.\d+Z$/, 'Z'); };
  // Läuft der Countdown noch auf dieser Seite? Alle 30 s die «noch …»-Texte auffrischen.
  const umTick = (hash, fn) => { const t = setInterval(() => { if (location.hash !== hash) { clearInterval(t); return; } fn(); }, 30000); };

  async function pollsView(main, p) {
    if (p[0] === 'neu') return pollForm(main, null);
    if (p[0] && p[1] === 'bearbeiten') return pollForm(main, p[0]);
    if (p[0]) return pollView(main, p[0]);
    const d = await api('GET', 'polls');
    const polls = d.polls;
    const running = polls.filter((x) => x.open), forMe = running.filter((x) => x.can_vote && !x.mine);
    const rate = (() => { const ps = polls.filter((x) => x.eligible); return ps.length ? Math.round(ps.reduce((s, x) => s + x.answered / x.eligible, 0) * 100 / ps.length) + ' %' : '–'; })();
    const kpi = (n, label, cls, scope) => h('button', { type: 'button', class: 'card um-kpi ' + (cls || ''), onclick: scope ? () => { umFilter.scope = scope; drawSeg(); draw(); } : null },
      h('b', {}, String(n)), h('span', {}, label));
    const box = h('div', { class: 'um-list' });
    const seg = h('div', { class: 'seg' });
    const draw = () => {
      const q = umFilter.text.trim().toLowerCase();
      let shown = polls.filter((x) => (umFilter.scope === 'alle' || (umFilter.scope === 'laufend' && x.open) || (umFilter.scope === 'beendet' && !x.open)
        || (umFilter.scope === 'fuer-mich' && x.open && x.can_vote && !x.mine))
        && (!q || (x.title + ' ' + x.body + ' ' + x.author + ' #' + x.id).toLowerCase().includes(q)));
      const by = { neu: (a, b) => b.id - a.id, alt: (a, b) => a.id - b.id, ende: (a, b) => ((a.open && a.closes_at) || '9') < ((b.open && b.closes_at) || '9') ? -1 : 1,
        antworten: (a, b) => b.answered - a.answered, beteiligung: (a, b) => (b.eligible ? b.answered / b.eligible : 0) - (a.eligible ? a.answered / a.eligible : 0) };
      shown = [...shown].sort(by[umFilter.sort] || by.neu);
      add(clear(box), [shown.length ? shown.map((x) => h('a', { class: 'card um-card' + (x.open ? '' : ' zu'), href: '#/umfragen/' + x.id },
        h('div', { class: 'um-tags' }, umState(x), x.multi ? badge(T('Mehrfachauswahl'), '') : null, x.anonymous ? badge(T('Anonym'), '') : null,
          x.limited ? badge(T('Ausgewählte Personen'), '') : null, x.can_vote ? (x.mine ? badge(T('Beantwortet'), 'good') : x.open ? badge(T('Offen für dich'), 'hot') : null) : null),
        h('h3', {}, x.title),
        x.body ? h('p', { class: 'muted' }, x.body.replace(/[*#`>_]/g, '').slice(0, 160)) : null,
        h('div', { class: 'um-foot' }, umBar(x.answered, x.eligible),
          h('small', { class: 'muted' }, x.answered + T(' von ') + x.eligible + T(' beantwortet · ') + x.options + T(' Antworten zur Wahl · ') + x.author + ', ' + fmtDate(x.created_at, true)))))
        : h('div', { class: 'empty' }, polls.length ? T('Keine Umfrage passt zu diesem Filter.') : isAdmin() ? T('Noch keine Umfrage. Mit «Neue Umfrage» stellst du dem Team eine Frage.') : T('Noch keine Umfrage.'))]);
    };
    const drawSeg = () => add(clear(seg), [['laufend', T('Laufend')], ['fuer-mich', T('Offen für mich')], ['beendet', T('Beendet')], ['alle', T('Alle')]].map(([k, l]) =>
      btn(l, () => { umFilter.scope = k; drawSeg(); draw(); }, umFilter.scope === k ? 'on' : '')));
    drawSeg();
    const sort = select([['neu', T('Neueste zuerst')], ['alt', T('Älteste zuerst')], ['ende', T('Endet bald')], ['antworten', T('Meiste Antworten')], ['beteiligung', T('Höchste Beteiligung')]], umFilter.sort,
      { onchange: (e) => { umFilter.sort = e.target.value; draw(); } });
    draw();
    clear(main).append(
      header(T('Umfragen'), T('Fragen ans Team mit festen Antworten. Wer zur Umfrage gehört, stimmt ab, solange sie läuft; die Ergebnisse stehen gleich daneben.'),
        isAdmin() ? btn(T('Neue Umfrage'), () => go('#/umfragen/neu'), 'primary') : null),
      h('div', { class: 'um-kpis' }, kpi(running.length, T('laufen'), 'good', 'laufend'), kpi(forMe.length, T('offen für dich'), forMe.length ? 'hot' : '', 'fuer-mich'),
        kpi(polls.length - running.length, T('beendet'), '', 'beendet'), kpi(rate, T('Beteiligung im Schnitt'), '', null)),
      h('div', { class: 'row um-tools' }, seg, h('input', { type: 'search', placeholder: T('Suchen …'), value: umFilter.text, oninput: (e) => { umFilter.text = e.target.value; draw(); } }), sort),
      box);
    umTick('#/umfragen', draw);
  }

  async function pollView(main, id) {
    const d = await api('GET', 'polls/' + id);
    const p = d.poll, reload = () => pollView(main, id);
    const mine = new Set(d.mine);
    const pick = new Set(d.mine);
    const voteBox = h('div', { class: 'um-vote' });
    const drawVote = () => {
      const top = Math.max(0, ...d.options.map((o) => o.count || 0));
      const canVote = d.can_vote && p.open;
      const hint = p.multi ? (p.max_choices ? T('Bis zu ') + p.max_choices + T(' Antworten wählen.') : T('Mehrere Antworten möglich.')) : T('Eine Antwort wählen.');
      add(clear(voteBox), [
        h('h2', {}, canVote ? (mine.size ? T('Deine Antwort') : T('Abstimmen')) : T('Antworten')),
        canVote ? h('p', { class: 'muted small' }, hint) : null,
        d.options.map((o) => {
          const on = pick.has(o.id);
          const total = d.voters;
          return h('label', { class: 'um-opt' + (on ? ' on' : '') + (canVote ? '' : ' ro') },
            canVote ? h('input', { type: p.multi ? 'checkbox' : 'radio', name: 'um', checked: on, onchange: (e) => {
              if (!p.multi) pick.clear();
              if (e.target.checked) {
                if (p.multi && p.max_choices && pick.size >= p.max_choices) { e.target.checked = false; toast(T('Höchstens ') + p.max_choices + T(' Antworten.'), true); return; }
                pick.add(o.id);
              } else pick.delete(o.id);
              drawVote();
            } }) : mine.has(o.id) ? h('span', { class: 'um-mark' }, icon('check')) : h('span', { class: 'um-mark' }),
            h('div', { class: 'um-opt-b' },
              h('div', { class: 'um-opt-h' }, h('span', {}, o.label), d.show ? h('b', {}, o.count + ' · ' + umPct(o.count, total)) : null),
              d.show ? umBar(o.count, total, mine.has(o.id) ? 'mine' : (!p.open && top && o.count === top) ? 'win' : '') : null,
              d.show && o.names.length ? h('small', { class: 'muted' }, o.names.join(', ')) : null));
        }),
        d.show ? null : h('p', { class: 'muted small' }, p.results === 'nach_ende' ? T('Die Ergebnisse erscheinen, wenn die Umfrage beendet ist.') : T('Die Ergebnisse siehst du nach deiner Antwort.')),
        canVote ? h('div', { class: 'row' },
          btn(mine.size ? T('Antwort ändern') : T('Abstimmen'), async () => {
            if (!pick.size) { toast(T('Bitte zuerst eine Antwort wählen.'), true); return; }
            if (await run(() => api('POST', 'polls/' + id + '/vote', { options: [...pick] }), mine.size ? T('Antwort geändert.') : T('Danke, deine Antwort ist gespeichert.'))) reload();
          }, 'primary'),
          mine.size ? btn(T('Antwort zurückziehen'), async () => { if (confirm(T('Deine Antwort zurückziehen?')) && await run(() => api('POST', 'polls/' + id + '/vote', { options: [] }), T('Antwort zurückgezogen.'))) reload(); }, 'ghost') : null)
          : !d.can_vote ? h('p', { class: 'muted small' }, T('Diese Umfrage ist an ausgewählte Personen gerichtet; du siehst sie als Admin.')) : null]);
    };
    drawVote();
    const left = h('span', {});
    const drawLeft = () => { left.textContent = p.open ? (p.closes_at ? fmtDate(p.closes_at) + ' (' + umLeft(p.closes_at) + ')' : T('unbefristet')) : T('beendet ') + fmtDate(p.closed_at || p.closes_at); };
    drawLeft();
    const shift = (ms) => async () => {
      const base = p.closes_at && Date.parse(p.closes_at) > Date.now() ? Date.parse(p.closes_at) : Date.now();
      if (await run(() => api('PATCH', 'polls/' + id, { closes_at: umIso(new Date(base + ms)) }), T('Frist verlängert.'))) reload();
    };
    const admin = isAdmin() ? h('div', { class: 'row' },
      btn(T('Bearbeiten'), () => go('#/umfragen/' + id + '/bearbeiten'), 'ghost'),
      p.open ? btn(T('Jetzt beenden'), async () => { if (confirm(T('Die Umfrage jetzt beenden? Danach kann niemand mehr abstimmen.')) && await run(() => api('PATCH', 'polls/' + id, { close: true }), T('Umfrage beendet.'))) reload(); }, 'ghost')
        : btn(T('Wieder öffnen'), async () => { if (await run(() => api('PATCH', 'polls/' + id, { reopen: true }), T('Umfrage läuft wieder.'))) reload(); }, 'ghost'),
      btn(T('Löschen'), async () => { if (confirm(T('Die Umfrage «') + p.title + T('» mit allen Antworten löschen?')) && await run(() => api('DELETE', 'polls/' + id), T('Umfrage gelöscht.'))) go('#/umfragen'); }, 'ghost')) : null;
    const done = p.people.filter((x) => x.answered), wait = p.people.filter((x) => !x.answered);
    clear(main).append(
      header(p.title, null, btn(T('Alle Umfragen'), () => go('#/umfragen'), 'ghost'), admin),
      h('div', { class: 'um-detail' },
        h('div', {},
          p.body ? h('div', { class: 'card' }, docOf(p.body.split(/\n\s*\n/))) : null,
          h('div', { class: 'card' }, voteBox)),
        h('aside', { class: 'card um-side' },
          h('div', { class: 'um-tags' }, umState(p), p.multi ? badge(T('Mehrfachauswahl'), '') : null, p.anonymous ? badge(T('Anonym'), '') : null),
          sideRow('flag', T('Endet'), left),
          isAdmin() && p.open ? h('div', { class: 'row um-shift' }, h('small', { class: 'muted' }, T('Verlängern:')), btn(T('+1 Std.'), shift(3600e3), 'ghost'), btn(T('+1 Tag'), shift(86400e3), 'ghost'), btn(T('+1 Woche'), shift(7 * 86400e3), 'ghost')) : null,
          sideRow('user', T('Erstellt'), p.author + ', ' + fmtDate(p.created_at)),
          sideRow('check', T('Auswahl'), p.multi ? (p.max_choices ? T('mehrfach, bis ') + p.max_choices : T('mehrfach')) : T('eine Antwort')),
          sideRow('lock', T('Namen'), p.anonymous ? T('anonym (niemand sieht, wer was gewählt hat)') : T('sichtbar')),
          sideRow('bars', T('Ergebnisse'), (UM_RESULTS.find((r) => r[0] === p.results) || ['', p.results])[1]),
          h('div', { class: 'um-part' }, h('div', { class: 'um-opt-h' }, h('span', {}, T('Beteiligung')), h('b', {}, d.answered + T(' von ') + d.eligible)), umBar(d.answered, d.eligible)),
          p.people.length ? h('div', { class: 'um-people' },
            h('h3', {}, T('Beantwortet (') + done.length + ')'), done.length ? h('div', {}, done.map((x) => h('span', { class: 'um-who ok' }, ava(x.name, 22), x.name))) : h('p', { class: 'muted small' }, T('Noch niemand.')),
            h('h3', {}, T('Ausstehend (') + wait.length + ')'), wait.length ? h('div', {}, wait.map((x) => h('span', { class: 'um-who' }, ava(x.name, 22), x.name))) : h('p', { class: 'muted small' }, T('Alle haben geantwortet.'))) : null)));
    umTick('#/umfragen/' + id, drawLeft);
  }

  async function pollForm(main, id) {
    if (!isAdmin()) { clear(main).append(h('div', { class: 'empty' }, T('Umfragen erstellen dürfen nur Admins.'))); return; }
    const list = await api('GET', 'polls');
    const d = id ? await api('GET', 'polls/' + id) : null;
    const p = d ? d.poll : { title: '', body: '', multi: 0, max_choices: 0, anonymous: 0, results: 'nach_abstimmung', closes_at: '', audience_ids: [] };
    const title = h('input', { type: 'text', value: p.title, maxlength: 160, placeholder: T('z. B. Welche Funktion sollen wir als Nächstes bauen?') });
    const body = h('textarea', { rows: 4, maxlength: 8000, placeholder: T('Worum geht es? Was hängt von der Antwort ab? (freiwillig)') }, p.body);
    const opts = d ? d.options.map((o) => ({ id: o.id, label: o.label, count: o.count })) : [{ label: '' }, { label: '' }];
    const optBox = h('div', { class: 'um-edit-opts' });
    const drawOpts = (focusLast) => {
      add(clear(optBox), [opts.map((o, i) => h('div', { class: 'um-edit-opt' },
        h('span', { class: 'um-num' }, String(i + 1)),
        h('input', { type: 'text', value: o.label, maxlength: 200, placeholder: T('Antwort ') + (i + 1), oninput: (e) => { o.label = e.target.value; },
          onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); if (i === opts.length - 1) { opts.push({ label: '' }); drawOpts(true); } else optBox.querySelectorAll('input')[i + 1].focus(); } } }),
        o.count ? h('small', { class: 'muted' }, o.count + T(' Stimmen')) : null,
        h('button', { type: 'button', class: 'ghost um-x', title: T('Antwort entfernen'), disabled: opts.length <= 2, onclick: () => {
          if (o.count && !confirm(T('Für diese Antwort gibt es schon ') + o.count + T(' Stimmen. Trotzdem entfernen?'))) return;
          opts.splice(i, 1); drawOpts();
        } }, '×'))),
      btn(T('+ Antwort hinzufügen'), () => { opts.push({ label: '' }); drawOpts(true); }, 'ghost')]);
      if (focusLast) { const ins = optBox.querySelectorAll('input'); ins[ins.length - 1].focus(); }
    };
    drawOpts();
    const multi = h('input', { type: 'checkbox', checked: !!p.multi });
    const maxc = h('input', { type: 'number', min: 0, max: 50, value: p.max_choices || '', placeholder: 'unbegrenzt', style: 'width:110px' });
    const maxRow = h('label', { class: 'um-inline' }, T('höchstens'), maxc, T('Antworten (leer = beliebig viele)'));
    const syncMulti = () => { maxRow.style.display = multi.checked ? '' : 'none'; };
    multi.onchange = syncMulti; syncMulti();
    const anon = h('input', { type: 'checkbox', checked: !!p.anonymous });
    const results = select(UM_RESULTS, p.results);
    // Frist
    let timed = !!p.closes_at;
    const when = h('input', { type: 'datetime-local', value: umLocal(p.closes_at) });
    const timeSeg = h('div', { class: 'seg' }), timeRow = h('div', { class: 'row um-when' });
    const quick = (label, ms) => btn(label, () => { when.value = umLocal(new Date(ms())); }, 'ghost');
    const drawTime = () => {
      add(clear(timeSeg), [[false, T('Unbefristet')], [true, T('Endet am …')]].map(([k, l]) => btn(l, () => { timed = k; if (k && !when.value) when.value = umLocal(new Date(Date.now() + 86400e3)); drawTime(); }, timed === k ? 'on' : '')));
      timeRow.style.display = timed ? '' : 'none';
    };
    add(timeRow, [when, quick(T('in 1 Std.'), () => Date.now() + 3600e3), quick('heute 23:59', () => { const x = new Date(); x.setHours(23, 59, 0, 0); return x; }),
      quick(T('in 1 Tag'), () => Date.now() + 86400e3), quick(T('in 3 Tagen'), () => Date.now() + 3 * 86400e3), quick(T('in 1 Woche'), () => Date.now() + 7 * 86400e3)]);
    drawTime();
    // Teilnehmende
    const chosen = new Set(p.audience_ids || []);
    let limited = chosen.size > 0;
    const audSeg = h('div', { class: 'seg' }), audBox = h('div', { class: 'um-aud' });
    let audQ = '';
    const drawAud = () => {
      add(clear(audSeg), [[false, T('Alle mit Zugang zur Seite')], [true, T('Ausgewählte Personen')]].map(([k, l]) => btn(l, () => { limited = k; drawAud(); }, limited === k ? 'on' : '')));
      if (!limited) { clear(audBox).append(h('p', { class: 'muted small' }, T('Alle Konten, für die die Seite «Umfragen» freigegeben ist, können abstimmen und bekommen einen Hinweis in der Glocke.'))); return; }
      const ppl = list.people.filter((x) => !audQ || x.display_name.toLowerCase().includes(audQ));
      clear(audBox).append(
        h('div', { class: 'row' }, h('input', { type: 'search', placeholder: T('Person suchen …'), value: audQ, oninput: (e) => { audQ = e.target.value.toLowerCase(); drawAud(); const s = audBox.querySelector('input[type=search]'); s.focus(); s.setSelectionRange(s.value.length, s.value.length); } }),
          btn(T('Alle wählen'), () => { ppl.forEach((x) => chosen.add(x.id)); drawAud(); }, 'ghost'), btn(T('Keine'), () => { chosen.clear(); drawAud(); }, 'ghost'),
          h('small', { class: 'muted' }, chosen.size + T(' gewählt'))),
        h('div', { class: 'um-aud-grid' }, ppl.map((x) => h('label', { class: 'um-who' + (chosen.has(x.id) ? ' ok' : '') },
          h('input', { type: 'checkbox', checked: chosen.has(x.id), onchange: (e) => { if (e.target.checked) chosen.add(x.id); else chosen.delete(x.id); drawAud(); } }), ava(x.display_name, 22), x.display_name))));
    };
    drawAud();
    const save = async () => {
      const labels = opts.map((o) => ({ ...o, label: o.label.trim() })).filter((o) => o.label);
      if (title.value.trim().length < 3) { toast(T('Bitte einen Titel angeben.'), true); title.focus(); return; }
      if (labels.length < 2) { toast(T('Bitte mindestens zwei Antworten angeben.'), true); return; }
      if (timed && !umIso(when.value)) { toast(T('Bitte ein Enddatum wählen oder «Unbefristet».'), true); return; }
      if (timed && !id && Date.parse(umIso(when.value)) <= Date.now()) { toast(T('Das Enddatum liegt in der Vergangenheit.'), true); return; }
      if (limited && !chosen.size) { toast(T('Bitte mindestens eine Person wählen.'), true); return; }
      const bodyJ = { title: title.value, body: body.value, multi: multi.checked, max_choices: multi.checked ? Number(maxc.value) || 0 : 0, anonymous: anon.checked,
        results: results.value, closes_at: timed ? umIso(when.value) : '', audience: limited ? [...chosen] : [], options: id ? labels.map((o) => ({ id: o.id, label: o.label })) : labels.map((o) => o.label) };
      let nid = id;
      if (await run(async () => { const r = await api(id ? 'PATCH' : 'POST', id ? 'polls/' + id : 'polls', bodyJ); nid = id || r.id; }, id ? T('Umfrage gespeichert.') : T('Umfrage erstellt.'))) go('#/umfragen/' + nid);
    };
    clear(main).append(
      header(id ? T('Umfrage bearbeiten') : T('Neue Umfrage'), id ? null : T('Frage, Antworten, wer abstimmt und bis wann. Alles lässt sich später noch ändern.'),
        btn(T('Abbrechen'), () => go(id ? '#/umfragen/' + id : '#/umfragen'), 'ghost'), btn(id ? T('Speichern') : T('Umfrage starten'), save, 'primary')),
      h('div', { class: 'card um-form' },
        field(T('Frage / Titel'), title), field(T('Beschreibung'), body, T('Absätze mit Leerzeile; **fett** und Links gehen.')),
        h('div', { class: 'f' }, h('span', {}, T('Antworten')), optBox, h('small', {}, T('Enter springt zur nächsten Antwort und legt am Ende eine neue an.')))),
      h('div', { class: 'card um-form' }, h('h2', {}, T('Einstellungen')),
        h('label', { class: 'um-check' }, multi, h('span', {}, h('b', {}, T('Mehrfachauswahl')), h('small', { class: 'muted' }, T('Jede Person darf mehrere Antworten wählen.')))), maxRow,
        h('label', { class: 'um-check' }, anon, h('span', {}, h('b', {}, T('Anonym')), h('small', { class: 'muted' }, T('Niemand sieht, wer was gewählt hat, auch Admins nicht. Du siehst nur, wer schon geantwortet hat.')))),
        field(T('Ergebnisse sichtbar'), results)),
      h('div', { class: 'card um-form' }, h('h2', {}, T('Zeitlimit')), timeSeg, timeRow,
        h('p', { class: 'muted small' }, T('Zur Frist schliesst die Umfrage von selbst. Beenden, verlängern und wieder öffnen geht jederzeit auf der Seite der Umfrage.'))),
      h('div', { class: 'card um-form' }, h('h2', {}, T('Wer stimmt ab?')), audSeg, audBox));
    title.focus();
  }

  // ------------------------------------------------------------ Assets: alles, was das Spiel zeigt und hören lässt
  const assetFilter = { group: '', state: '' };
  // Assets: eine Kachel je Asset zeigt die neuste Fassung; mit ‹ › durch höchstens vier Fassungen blättern.
  // Die Fassungen kommen aus dem Katalog (POST api/assets): je Eintrag versions[] mit img, label, date; neuste zuerst.
  function assetPic(i, zoom) {
    const vs = (i.versions || []).slice(0, 4);
    if (!vs.length) {
      return h('div', { class: 'apic' + (i.img ? '' : ' none') },
        i.img ? h('img', { src: i.img, alt: i.name, loading: 'lazy', onclick: () => zoom(i) }) : i.icon ? h('img', { class: 'aicon-big', src: i.icon, alt: '' }) : h('span', { class: 'muted small' }, T('Noch kein Bild')),
        i.img && i.icon ? h('img', { class: 'aicon', src: i.icon, alt: '', title: T('Symbol im Spiel') }) : null);
    }
    let k = 0;
    const img = h('img', { alt: i.name, loading: 'lazy', onclick: () => zoom({ name: i.name + ' – ' + vs[k].label + ' (' + avDate(vs[k].date) + ')', img: vs[k].img, wide: true }) });
    const cap = h('span', { class: 'av-cap' });
    const dots = h('span', { class: 'av-dots' }, vs.map(() => h('i')));
    const prev = h('button', { type: 'button', class: 'av-nav l', title: T('Neuere Fassung'), 'aria-label': T('Neuere Fassung'), onclick: (e) => { e.stopPropagation(); go(k - 1); } }, '‹');
    const next = h('button', { type: 'button', class: 'av-nav r', title: T('Ältere Fassung'), 'aria-label': T('Ältere Fassung'), onclick: (e) => { e.stopPropagation(); go(k + 1); } }, '›');
    const box = h('div', { class: 'apic av' + (vs.length > 1 ? ' multi' : '') }, img,
      i.icon ? h('img', { class: 'aicon', src: i.icon, alt: '', title: T('Symbol im Spiel') }) : null,
      vs.length > 1 ? [prev, next, dots] : null, cap);
    function go(n) {
      k = Math.max(0, Math.min(vs.length - 1, n));
      img.src = vs[k].img;
      clear(cap).append(k === 0 ? h('b', {}, T('Aktuell')) : h('b', {}, T('Fassung ') + (vs.length - k)), ' · ' + vs[k].label + ' · ' + avDate(vs[k].date));
      prev.disabled = k === 0;
      next.disabled = k === vs.length - 1;
      [...dots.children].forEach((d, j) => d.classList.toggle('on', j === k));
    }
    // Wischen auf dem Handy
    let x0 = null;
    box.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) go(k + (dx < 0 ? 1 : -1)); });
    go(0);
    return box;
  }
  const avDate = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ''); return m ? +m[3] + '.' + +m[2] + '.' + m[1] : ''; };
  async function assetsView(main) {
    const d = await api('GET', 'assets');
    const cat = d.catalog;
    if (!cat) { clear(main).append(header(T('Assets'), T('Alle Modelle, Bilder und Töne des Spiels.')), h('div', { class: 'empty' }, T('Der Katalog ist noch nicht eingestellt.'))); return; }
    const draw = () => assetsView.paint(main, d);
    assetsView.paint = (m, data) => {
      const c = data.catalog;
      const segBtn = (label, on, fn) => h('button', { type: 'button', class: on ? 'on' : '', onclick: () => { fn(); draw(); } }, label);
      const groups = c.groups.filter((g) => !assetFilter.group || g.title === assetFilter.group);
      const show = (i) => !assetFilter.state || i.state === assetFilter.state;
      const card = (i) => h('div', { class: 'card flat asset' },
        assetPic(i, zoom),
        h('div', { class: 'abody' },
          h('div', { class: 'row' }, h('h3', { class: 'grow' }, i.name), badge(i.state_label, i.state_cls)),
          h('div', { class: 'akind' }, i.kind),
          h('p', {}, i.role),
          h('p', { class: 'muted small' }, h('b', {}, T('Herkunft: ')), i.source),
          i.note ? h('p', { class: 'muted small' }, i.note) : null,
          i.concept ? h('a', { class: 'small', href: '#', onclick: (e) => { e.preventDefault(); zoom({ name: i.name + T(' – Konzeptbild'), img: i.concept, tall: true }); } }, T('Konzeptbild ansehen')) : null));
      const sections = groups.map((g) => {
        const secs = g.sections.map((sec) => ({ title: sec.title, items: sec.items.filter(show) })).filter((sec) => sec.items.length);
        if (!secs.length) return null;
        return h('section', { class: 'agroup' }, h('h2', {}, g.title),
          secs.map((sec) => [g.sections.length > 1 ? h('h4', { class: 'asec' }, sec.title + ' · ' + sec.items.length) : null, h('div', { class: 'agrid' }, sec.items.map(card))]));
      });
      const showExtras = !assetFilter.state && !assetFilter.group;
      const art = c.artwork || [];
      const artDays = [];
      art.forEach((x) => { const last = artDays[artDays.length - 1]; if (last && last.date === x.date) last.items.push(x); else artDays.push({ date: x.date, items: [x] }); });
      const artSection = h('section', { class: 'agroup' }, h('h2', {}, T('Artwork · Fortschritt in Bildern')),
        art.length ? artDays.map((d) => [h('h4', { class: 'asec' }, fmtDate(d.date) + ' · ' + d.items.length),
          h('div', { class: 'agrid art' }, d.items.map((x) => h('div', { class: 'card flat asset' },
            h('div', { class: 'apic' }, h('img', { src: x.img, alt: x.title, loading: 'lazy', onclick: () => zoom({ name: x.date + ' ' + x.time + ' – ' + x.title, img: x.img, wide: true }) })),
            h('div', { class: 'abody' }, h('div', { class: 'row' }, h('h3', { class: 'grow' }, x.title), h('span', { class: 'muted small' }, x.time)), x.text ? h('p', { class: 'small' }, x.text) : null))))])
          : h('div', { class: 'empty' }, T('Noch keine Bilder.')));
      const fmtLen = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
      const med = c.media || { music: [], trailers: [] };
      const musicSection = h('section', { class: 'agroup' }, h('h2', {}, T('Musik · ') + med.music.length + T(' Stücke')),
        med.music.length ? h('div', { class: 'card flat' }, med.music.map((x) => h('div', { class: 'mrow' },
          h('div', { class: 'mtxt' }, h('b', {}, x.title), h('span', { class: 'muted small' }, x.role + ' · ' + fmtLen(x.seconds))),
          h('audio', { controls: true, preload: 'none', src: 'api/media/' + x.file })))) : h('div', { class: 'empty' }, T('Noch keine Musik eingestellt.')));
      const trailerSection = h('section', { class: 'agroup' }, h('h2', {}, T('Trailer · ') + med.trailers.length),
        med.trailers.length ? h('div', { class: 'agrid art' }, med.trailers.map((x) => h('div', { class: 'card flat asset' },
          h('video', { controls: true, preload: 'none', poster: x.poster ? 'api/media/' + x.poster : null, src: 'api/media/' + x.file, class: 'tvideo' }),
          h('div', { class: 'abody' }, h('div', { class: 'row' }, h('h3', { class: 'grow' }, x.title), h('span', { class: 'muted small' }, fmtLen(x.seconds) + ' · ' + x.mb + T(' MB'))), h('p', { class: 'small' }, x.note)))))
          : h('div', { class: 'empty' }, T('Noch kein Trailer eingestellt.')));
      clear(m).append(
        header(T('Assets'), T('Alles, was das Spiel zeigt und hören lässt: nach Rasse, Gattung und Gebäude, mit Herkunft und Stand. ') + c.total + T(' Einträge, ') + c.photos + T(' mit Foto aus dem Spiel. Stand ') + fmtDate(data.updated_at) + '.'),
        h('div', { class: 'grid tiles asum' }, c.summary.map((x) => h('a', { class: 'card tile' + (assetFilter.state === x.state ? ' hot' : ''), href: '#', onclick: (e) => { e.preventDefault(); assetFilter.state = assetFilter.state === x.state ? '' : x.state; draw(); } },
          h('b', {}, nf(x.n)), h('span', {}, x.label)))),
        h('div', { class: 'toolbar' },
          h('div', { class: 'seg' }, segBtn(T('Alle'), !assetFilter.group, () => { assetFilter.group = ''; }), c.groups.map((g) => segBtn(g.title, assetFilter.group === g.title, () => { assetFilter.group = g.title; })), segBtn(T('Artwork'), assetFilter.group === '#art', () => { assetFilter.group = '#art'; assetFilter.state = ''; }),
            segBtn(T('Musik'), assetFilter.group === '#music', () => { assetFilter.group = '#music'; assetFilter.state = ''; }), segBtn(T('Trailer'), assetFilter.group === '#trailer', () => { assetFilter.group = '#trailer'; assetFilter.state = ''; })),
          assetFilter.state ? btn(T('Filter «') + (c.summary.find((x) => x.state === assetFilter.state) || {}).label + T('» aufheben'), () => { assetFilter.state = ''; draw(); }) : null),
        assetFilter.group === '#art' ? artSection : assetFilter.group === '#music' ? musicSection : assetFilter.group === '#trailer' ? trailerSection : sections.some(Boolean) ? h('div', {}, sections) : h('div', { class: 'empty' }, T('Nichts mit diesem Filter.')),
        showExtras && med.trailers.length ? trailerSection : null,
        showExtras && med.music.length ? musicSection : null,
        showExtras && art.length ? artSection : null,
        showExtras ? h('section', { class: 'agroup' }, h('h2', {}, T('Symbole der Oberfläche')),
          c.icons.map((grp) => [h('h4', { class: 'asec' }, grp.title + ' · ' + grp.icons.length), h('div', { class: 'aicons' }, grp.icons.map((ic) => h('figure', {}, h('img', { src: ic.img, alt: ic.name, loading: 'lazy' }), h('figcaption', {}, ic.name))))])) : null,
        showExtras ? h('section', { class: 'agroup' }, h('h2', {}, T('Pakete und Quellen')),
          h('div', { class: 'card flat' }, h('table', { class: 'list' }, h('tr', {}, h('th', {}, T('Paket')), h('th', {}, T('Quelle')), h('th', {}, T('Verwendet für')), h('th', {}, T('Dateien')), h('th', {}, T('Grösse'))),
            c.packs.map((p) => h('tr', {}, h('td', {}, h('b', {}, p.name), ' ', badge(p.state_label, p.state_cls)), h('td', { class: 'small muted' }, p.origin), h('td', { class: 'small' }, p.use),
              h('td', { class: 'small muted' }, nf(p.files)), h('td', { class: 'small muted' }, nf(p.mb) + T(' MB'))))))) : null);
    };
    function zoom(i) {
      const close = () => box.remove();
      const box = h('div', { class: 'azoom', onclick: close }, h('figure', {}, h('img', { src: i.img, alt: i.name, class: i.tall ? 'tall' : i.wide ? 'wide' : '' }), h('figcaption', {}, i.name)));
      document.body.append(box);
    }
    draw();
  }

  // ------------------------------------------------------------ Team

  const inviteLink = (token) => location.origin + location.pathname + '#/einladung/' + token;
  function linkBox(token, text) {
    const input = h('input', { type: 'text', readonly: true, value: inviteLink(token), onfocus: (e) => e.target.select() });
    return h('div', { class: 'note stack' }, h('div', {}, text),
      h('div', { class: 'linkbox' }, input, btn(T('Kopieren'), async () => {
        try { await navigator.clipboard.writeText(input.value); toast(T('Link kopiert.')); } catch (e) { input.select(); document.execCommand('copy'); toast(T('Link kopiert.')); }
      }, 'primary')));
  }

  // KI-Zugänge: ein Konto (z. B. «ChatGPT») bekommt einen Schlüssel und arbeitet über die Schnittstelle mit.
  function aiCard(users, keys, reload) {
    const who = select(users.filter((u) => !u.disabled).map((u) => [u.id, u.display_name + ' (' + (ROLES[u.role] || u.role) + ')']),
      (users.find((u) => /chatgpt|gpt/i.test(u.username)) || {}).id);
    const name = h('input', { type: 'text', maxlength: 60, value: T('ChatGPT'), placeholder: T('z. B. ChatGPT') });
    const out = h('div', {});
    const schema = location.origin + location.pathname.replace(/[^/]*$/, '') + 'api/openapi.json';
    const copyRow = (label, value) => {
      const input = h('input', { type: 'text', readonly: true, value, onfocus: (e) => e.target.select() });
      return field(label, h('div', { class: 'linkbox' }, input, btn(T('Kopieren'), async () => {
        try { await navigator.clipboard.writeText(value); toast(T('Kopiert.')); } catch (e) { input.select(); document.execCommand('copy'); toast(T('Kopiert.')); }
      })));
    };
    const make = async () => {
      await run(async () => {
        const r = await api('POST', 'apikeys', { user_id: Number(who.value), name: name.value });
        clear(out).append(h('div', { class: 'note stack' },
          h('b', {}, T('Schlüssel erzeugt – er wird nur jetzt angezeigt.')),
          copyRow(T('Schlüssel'), r.key),
          copyRow(T('Schema-Adresse'), r.openapi || schema),
          copyRow(T('MCP-Adresse (Claude, Gemini, ChatGPT-Connector)'), schema.replace('openapi.json', 'mcp')),
          h('p', { class: 'hint' }, T('Claude, Gemini und andere Assistenten verbinden sich über die MCP-Adresse; der Schlüssel kommt in den Header X-Api-Key oder als «Authorization: Bearer …». Schritt für Schritt steht es in der Datei docs/KI-ANBINDUNG.md des Quellcodes. ChatGPT als eigener GPT:')),
          h('ol', { class: 'steps' },
            h('li', {}, T('In ChatGPT: «GPTs» → «Erstellen» → Reiter «Konfigurieren» → ganz unten «Neue Aktion erstellen».')),
            h('li', {}, T('«Aus URL importieren» und die Schema-Adresse oben einfügen.')),
            h('li', {}, T('Bei «Authentifizierung»: «API-Schlüssel», Typ «Benutzerdefiniert», Header-Name '), h('code', {}, T('X-Api-Key')), T(', Schlüssel einfügen, speichern.')),
            h('li', {}, T('In die Anweisungen des GPT z. B.: «Du arbeitest mit mir an der Story von ') + brand.name + T('. Lies Kapitel mit getChapter, schlage Änderungen pro Absatz mit suggestChange vor und reiche neue Ideen mit createIdea (category Story) ein.»')),
            h('li', {}, T('Den GPT nur für dich freigeben («Nur ich»). Wer den Schlüssel hat, arbeitet im Portal als dieses Konto.')))));
        reload_keys();
      });
    };
    const list = h('div', {});
    const drawKeys = (ks) => add(clear(list), [ks.length
      ? h('table', { class: 'list' }, h('tr', {}, h('th', {}, T('Name')), h('th', {}, T('Konto')), h('th', {}, T('Erstellt')), h('th', {}, T('Zuletzt benutzt')), h('th', {}, '')),
        ks.map((k) => h('tr', {}, h('td', {}, h('b', {}, k.name), h('div', { class: 'muted small' }, k.prefix + '…')), h('td', {}, k.user, ' ', badge(ROLES[k.role] || k.role, k.role === 'admin' ? 'hot' : '')),
          h('td', { class: 'small muted' }, fmtDate(k.created_at)), h('td', { class: 'small muted' }, k.last_used ? fmtDate(k.last_used) : T('noch nie')),
          h('td', {}, btn(T('Widerrufen'), async () => { if (confirm(T('Schlüssel «') + k.name + T('» widerrufen? Danach kommt dieser Zugang nicht mehr ins Portal.')) && await run(() => api('DELETE', 'apikeys/' + k.id), T('Widerrufen.'))) reload_keys(); }, 'danger')))))
      : h('p', { class: 'muted' }, T('Noch keine Schlüssel.'))]);
    const reload_keys = async () => drawKeys((await api('GET', 'apikeys')).keys);
    drawKeys(keys);
    return h('div', { class: 'card flat' }, h('h2', {}, T('KI-Zugänge (ChatGPT u. a.)')),
      h('p', { class: 'muted small csub' }, T('So arbeitet z. B. ChatGPT an Story, Story-Ideen und Weltdossier mit. Zuerst oben ein Konto anlegen (z. B. «chatgpt»). Als Mitarbeiter macht es Vorschläge, über die du entscheidest; als Admin darf es Kapitel direkt ändern.')),
      h('div', { class: 'row' }, h('div', { class: 'grow' }, field(T('Konto'), who)), h('div', { class: 'grow' }, field(T('Name des Schlüssels'), name)),
        btn(T('Schlüssel erzeugen'), make, 'primary')),
      h('div', { style: 'margin-top:12px' }, out),
      h('h3', { class: 'mini', style: 'margin-top:18px' }, T('Aktive Schlüssel')), list);
  }

  async function teamView(main) {
    const { users } = await api('GET', 'users');
    const reload = () => teamView(main);
    if (!isAdmin()) {
      clear(main).append(header(T('Team')), h('div', { class: 'card flat' }, h('table', { class: 'list' }, h('tr', {}, h('th', {}, T('Name')), h('th', {}, T('Rolle')), h('th', {}, T('Zuletzt da'))),
        users.map((u) => h('tr', {}, h('td', {}, byline(u.display_name, 24)), h('td', {}, badge(ROLES[u.role] || u.role, u.role === 'admin' ? 'hot' : '')), h('td', { class: 'small' }, seenTag(u.display_name)))))));
      return;
    }
    const [{ invites, now }, { keys }] = await Promise.all([api('GET', 'invites'), api('GET', 'apikeys')]);
    const result = h('div', {});
    const role = select([['member', T('Mitarbeiter (lesen, melden, vorschlagen)')], ['admin', T('Admin (alles, inkl. Story und Weltdossier bearbeiten)')]], 'member');
    const note = h('input', { type: 'text', maxlength: 80, placeholder: T('Für wen? (nur als Notiz)') });
    const patch = (u, body, ok) => async () => { if (await run(() => api('PATCH', 'users/' + u.id, body), ok)) reload(); };
    const ROLE_OPTS = [['member', T('Mitarbeiter (lesen, melden, vorschlagen)')], ['admin', T('Admin (alles, inkl. Story und Weltdossier bearbeiten)')]];
    // Konto direkt anlegen
    const nName = h('input', { type: 'text', maxlength: 24, autocomplete: 'off', placeholder: T('z. B. mark') });
    const nDisplay = h('input', { type: 'text', maxlength: 40, placeholder: T('z. B. Mark') });
    const nRole = select(ROLE_OPTS, 'member');
    const nPw = h('input', { type: 'text', maxlength: 200, autocomplete: 'new-password', placeholder: 'leer lassen = wird erzeugt' });
    const created = h('div', {});
    const createUser = async () => {
      await run(async () => {
        const r = await api('POST', 'users', { username: nName.value.trim(), display_name: nDisplay.value.trim(), role: nRole.value, password: nPw.value });
        const pw = r.password || nPw.value;
        const text = T('Portal: ') + location.origin + location.pathname + T('\nBenutzer: ') + r.user.username + T('\nPasswort: ') + pw;
        clear(created).append(credBox(r.user.display_name + T(' ist angelegt. Diese Angaben jetzt weitergeben – das Passwort wird nicht mehr angezeigt. Ändern kann es die Person unter «Konto».'), text));
        nName.value = nDisplay.value = nPw.value = '';
        refreshUsers();
      }, T('Konto angelegt.'));
    };
    const usersCard = h('div', {});
    async function refreshUsers() { const r = await api('GET', 'users'); clear(usersCard).append(accountsTable(r.users)); }
    function credBox(text, cred) {
      const area = h('textarea', { readonly: true, rows: 3, value: cred, onfocus: (e) => e.target.select(), class: 'cred' });
      return h('div', { class: 'note stack' }, h('div', {}, text), area,
        h('div', { class: 'row' }, btn(T('Kopieren'), async () => {
          try { await navigator.clipboard.writeText(cred); toast(T('Kopiert.')); } catch (e) { area.select(); document.execCommand('copy'); toast(T('Kopiert.')); }
        }, 'primary')));
    }
    const setPassword = (u) => async () => {
      const pw = prompt(T('Neues Passwort für ') + u.display_name + T(' (mindestens 8 Zeichen).\nLeer lassen, dann wird eines erzeugt:'), '');
      if (pw === null) return;
      await run(async () => {
        const r = await api('POST', 'users/' + u.id + '/password', { password: pw });
        clear(result).append(credBox(T('Neues Passwort für ') + u.display_name + T(' ist gesetzt; bestehende Anmeldungen sind beendet.'), T('Benutzer: ') + u.username + T('\nPasswort: ') + (r.password || pw)));
        window.scrollTo(0, 0);
      }, T('Passwort gesetzt.'));
    };
    function accountsTable(list) {
      return h('table', { class: 'list' }, h('tr', {}, h('th', {}, T('Name')), h('th', {}, T('Benutzer')), h('th', {}, T('Rolle')), h('th', {}, T('Zuletzt da')), h('th', {}, '')),
        list.map((u) => h('tr', {},
          h('td', {}, h('span', { class: 'byline' }, ava(people.byId.get(u.id) || u, 26), h('b', {}, u.display_name)), u.disabled ? [' ', badge(T('Gesperrt'), 'bad')] : null),
          h('td', { class: 'muted' }, u.username),
          h('td', {}, badge(ROLES[u.role] || u.role, u.role === 'admin' ? 'hot' : '')),
          h('td', { class: 'small' }, seenTag(people.byId.get(u.id) || u)),
          h('td', {}, u.id === state.user.id ? h('span', { class: 'muted small' }, T('Das bist du')) : h('div', { class: 'row' },
            btn(u.role === 'admin' ? T('Zum Mitarbeiter machen') : T('Zum Admin machen'), patch(u, { role: u.role === 'admin' ? 'member' : 'admin' }, T('Rolle geändert.'))),
            btn(u.disabled ? T('Entsperren') : T('Sperren'), patch(u, { disabled: !u.disabled }, u.disabled ? T('Entsperrt.') : T('Gesperrt.')), u.disabled ? '' : 'danger'),
            u.role === 'admin' ? null : btn(u.pages && u.pages !== '*' ? T('Seiten (eingeschränkt)') : T('Seiten'), () => editPages(u)),
            btn(T('Passwort setzen'), setPassword(u)),
            btn(T('Passwort-Link'), async () => {
              await run(async () => {
                const r = await api('POST', 'users/' + u.id + '/reset', {});
                clear(result).append(linkBox(r.token, T('Link zum Zurücksetzen des Passworts von ') + u.display_name + T(' (3 Tage gültig, einmalig):')));
                window.scrollTo(0, 0);
              });
            }, 'ghost'))))));
    }
    usersCard.append(accountsTable(users));
    // Welche Seiten darf ein Mitarbeiter sehen? Öffnet die Auswahl oberhalb der Kontenliste.
    function editPages(u) {
      const pick = pagesPicker(!u.pages || u.pages === '*' ? null : u.pages.split(','));
      clear(result).append(h('div', { class: 'card' }, h('h2', {}, T('Seiten für ') + u.display_name),
        h('p', { class: 'muted small csub' }, T('Je Seite wählen: nicht sichtbar, nur lesen oder lesen und schreiben. Übersicht, Team und Konto sieht jeder.')),
        pick.el,
        h('div', { class: 'row', style: 'margin-top:12px' },
          btn(T('Speichern'), async () => { if (await run(() => api('PATCH', 'users/' + u.id, { pages: pick.value() }), T('Seiten gespeichert.'))) reload(); }, 'primary'),
          btn(T('Abbrechen'), () => clear(result), 'ghost'))));
      window.scrollTo(0, 0);
    }
    const iPages = pagesPicker(null);
    const iName = h('input', { type: 'text', maxlength: 40, placeholder: T('Vorname oder Spitzname') });
    const iMail = h('input', { type: 'email', maxlength: 120, placeholder: T('name@beispiel.ch') });
    const invite = (send) => run(async () => {
      const r = await api('POST', 'invites', { role: role.value, name: iName.value, email: iMail.value, send, pages: role.value === 'admin' ? null : iPages.value() });
      const hint = T('Der Link gilt 14 Tage und nur einmal. Er wird nur jetzt angezeigt.');
      clear(result).append(...[
        r.sent ? h('div', { class: 'card' }, h('p', {}, T('Einladung an '), h('b', {}, iMail.value), T(' gesendet. Falls sie nicht ankommt (Spam-Ordner prüfen), hier der Link zum Weitergeben:'))) : null,
        send && !r.sent ? h('div', { class: 'error' }, (r.mail_error || T('Die Mail konnte nicht gesendet werden.')) + T(' Der Link unten funktioniert trotzdem.')) : null,
        linkBox(r.token, r.sent ? hint : T('Diesen Link an die Person schicken. ') + hint)].filter(Boolean));
      if (r.sent) { toast(T('Einladung gesendet.')); iName.value = ''; iMail.value = ''; }
    });
    clear(main).append(
      header(T('Team'), T('Am einfachsten: Name und E-Mail eintragen und einladen. Die Person wählt nur noch ihr Passwort.')),
      h('div', { class: 'stack' },
        h('details', { class: 'card' }, h('summary', {}, h('b', {}, T('Erscheinungsbild')), h('span', { class: 'muted small' }, T('  Name, Untertitel, Logo und Farbe des Portals'))), brandForm(() => render())),
        h('div', { class: 'grid gh', style: 'margin-top:0' },
          h('div', { class: 'card' }, h('h2', {}, T('Konto anlegen')),
            h('div', { class: 'grid g2c' }, field(T('Benutzername'), nName, T('Zum Anmelden. 3–24 Zeichen: a–z, Ziffern, Punkt, Strich')), field(T('Anzeigename'), nDisplay, T('So sehen ihn die anderen. Leer = Benutzername.')),
              field(T('Rolle'), nRole), field(T('Passwort'), nPw, T('Mindestens 8 Zeichen. Leer = sicheres Passwort wird erzeugt.'))),
            h('div', { class: 'row', style: 'margin-top:12px' }, btn(T('Konto anlegen'), createUser, 'primary')),
            h('div', { style: 'margin-top:12px' }, created)),
          h('div', { class: 'card' }, h('h2', {}, T('Jemanden einladen')),
            h('p', { class: 'muted small csub' }, T('Name und E-Mail eintragen und die Einladung senden, oder nur einen Link erzeugen und selbst weitergeben. Die Person wählt dann nur noch ihr Passwort.')),
            h('div', { class: 'grid g2c' }, field(T('Name'), iName, T('So heisst die Person im Portal.')), field(T('E-Mail'), iMail, T('Nur für den Versand per Mail nötig.'))),
            field(T('Rolle'), role),
            h('details', { class: 'pagedet' }, h('summary', {}, T('Sichtbare Seiten (Standard: alle)')), iPages.el),
            h('div', { class: 'row', style: 'margin-top:12px' },
              btn(T('Einladung per Mail senden'), () => invite(true), 'primary'),
              btn(T('Nur Link erzeugen'), () => invite(false))))),
        result,
        h('div', { class: 'card flat' }, h('h2', {}, T('Konten')), usersCard),
        aiCard(users, keys, reload),
        h('div', { class: 'card flat' }, h('h2', {}, T('Einladungen')),
          invites.length ? h('table', { class: 'list' }, h('tr', {}, h('th', {}, T('Erstellt')), h('th', {}, T('Rolle')), h('th', {}, T('Für')), h('th', {}, T('Stand')), h('th', {}, '')),
            invites.map((i) => {
              const open = !i.used_at && i.expires > now;
              return h('tr', {}, h('td', {}, fmtDate(i.created_at)), h('td', {}, ROLES[i.role]), h('td', {}, [i.name, i.email].filter(Boolean).join(' · ') || i.note || '–'),
                h('td', {}, i.used_at ? badge(T('Eingelöst von ') + (i.used_name || '?'), 'good') : open ? badge(T('Offen'), 'hot') : badge(T('Abgelaufen'))),
                h('td', {}, open ? btn(T('Zurückziehen'), async () => { if (await run(() => api('DELETE', 'invites/' + i.id), T('Einladung zurückgezogen.'))) reload(); }, 'ghost') : null));
            })) : h('p', { class: 'muted' }, T('Noch keine Einladungen.')))));
  }

  // ------------------------------------------------------------ Konto

  async function accountView(main) {
    const display = h('input', { type: 'text', value: state.user.display_name, maxlength: 40 });
    const old = h('input', { type: 'password', autocomplete: 'current-password' });
    const pw = h('input', { type: 'password', autocomplete: 'new-password', minlength: 8 });
    const pw2 = h('input', { type: 'password', autocomplete: 'new-password', minlength: 8 });
    const fileIn = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp', style: 'display:none' });
    // Bild im Browser auf 256 x 256 zuschneiden (Mitte), damit der Upload klein bleibt.
    fileIn.addEventListener('change', async () => {
      const f = fileIn.files[0];
      if (!f) return;
      await run(async () => {
        const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Das Bild lässt sich nicht lesen.')); i.src = URL.createObjectURL(f); });
        const side = Math.min(img.naturalWidth, img.naturalHeight), c = document.createElement('canvas');
        c.width = c.height = 256;
        c.getContext('2d').drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, 256, 256);
        const blob = await new Promise((res) => c.toBlob(res, 'image/webp', 0.9));
        const r = await api('PUT', 'me/avatar', undefined, { body: blob, type: blob.type || 'image/png' });
        state.user = r.user; await loadPeople(); render();
      }, T('Bild gespeichert.'));
    });
    clear(main).append(header(T('Konto'), T('Angemeldet als ') + state.user.username + ' (' + (ROLES[state.user.role] || state.user.role) + ')', btn(T('Abmelden'), logout)),
      h('div', { class: 'card avatar-card' }, ava(state.user, 72),
        h('div', { class: 'stack' }, h('h2', {}, T('Profilbild')), h('p', { class: 'muted small' }, T('Erscheint bei deinen Bugs, Ideen, Kommentaren und im Team. Das Bild wird quadratisch zugeschnitten.')),
          h('div', { class: 'row' }, fileIn, btn(state.user.avatar ? T('Anderes Bild wählen') : T('Bild wählen'), () => fileIn.click(), 'primary'),
            state.user.avatar ? btn(T('Entfernen'), async () => { await run(async () => { const r = await api('DELETE', 'me/avatar'); state.user = r.user; await loadPeople(); render(); }, T('Bild entfernt.')); }, 'ghost') : null))),
      h('div', { class: 'grid g2', style: 'margin-top:16px' },
        h('div', { class: 'card form' }, h('h2', {}, T('Anzeigename')), field(T('So sehen dich die anderen'), display),
          h('div', {}, btn(T('Speichern'), async () => { await run(async () => { const r = await api('PATCH', 'me', { display_name: display.value }); state.user = r.user; render(); }, T('Gespeichert.')); }, 'primary'))),
        h('div', { class: 'card form' }, h('h2', {}, T('Passwort ändern')), field(T('Bisheriges Passwort'), old), field(T('Neues Passwort'), pw, T('Mindestens 8 Zeichen')), field(T('Neues Passwort wiederholen'), pw2),
          h('div', {}, btn(T('Passwort ändern'), async () => {
            if (pw.value !== pw2.value) { toast(T('Die beiden neuen Passwörter sind nicht gleich.'), true); return; }
            if (await run(() => api('POST', 'password', { old: old.value, new: pw.value }), T('Passwort geändert.'))) { old.value = pw.value = pw2.value = ''; }
          }, 'primary')))));
  }

  // ------------------------------------------------------------ Cockpit: Projektstand auf einen Blick

  const nf = (n, d) => (n == null ? '–' : Number(n).toLocaleString(k9Lang.locale, { maximumFractionDigits: d == null ? 0 : d }));
  const SEV_ORDER = ['blocker', 'hoch', 'mittel', 'niedrig'];
  const MS_STATUS = { geplant: T('Geplant'), in_arbeit: T('In Arbeit'), erledigt: T('Erledigt'), pausiert: T('Pausiert') };
  const MS_BADGE = { geplant: '', in_arbeit: 'cy', erledigt: 'good', pausiert: 'warn' };
  const SVGNS = 'http://www.w3.org/2000/svg';
  const sv = (tag, attrs, text) => { const e = document.createElementNS(SVGNS, tag); for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, v); if (text != null) e.textContent = text; return e; };
  const dayLabel = (d, long) => new Date(d + 'T12:00:00Z').toLocaleDateString(k9Lang.locale, long ? { weekday: 'short', day: '2-digit', month: '2-digit' } : { day: '2-digit', month: '2-digit' });
  const fmtMb = (mb) => (mb >= 1024 ? nf(mb / 1024, 1) + T(' GB') : nf(mb, mb < 10 ? 1 : 0) + T(' MB'));

  // Ein Hinweisfeld für alle Diagramme; folgt der Maus.
  let tipNode = null;
  function tip(node, text) {
    node.addEventListener('mousemove', (e) => {
      if (!tipNode) { tipNode = h('div', { class: 'ctip' }); document.body.append(tipNode); }
      tipNode.textContent = text;
      tipNode.style.display = 'block';
      tipNode.style.left = Math.min(e.clientX + 14, window.innerWidth - tipNode.offsetWidth - 8) + 'px';
      tipNode.style.top = (e.clientY + 18) + 'px';
    });
    node.addEventListener('mouseleave', () => { if (tipNode) tipNode.style.display = 'none'; });
    return node;
  }
  window.addEventListener('hashchange', () => { if (tipNode) tipNode.style.display = 'none'; });
  function dataTable(head, list) {
    return h('table', { class: 'list compact' }, h('thead', {}, h('tr', {}, head.map((x, i) => h('th', { class: i ? 'num' : '' }, x)))),
      h('tbody', {}, list.map((r) => h('tr', {}, r.map((x, i) => h('td', { class: i ? 'num' : '' }, x))))));
  }
  function chartCard(title, sub, body, table, extra) {
    return h('div', { class: 'card' }, h('h2', {}, title), sub ? h('p', { class: 'muted small csub' }, sub) : null, body, extra || null,
      table && table.rows.length ? h('details', { class: 'dtable' }, h('summary', {}, T('Als Tabelle')), dataTable(table.head, table.rows)) : null);
  }
  // Waagrechte Balken, eine Farbe, Wert rechts daneben.
  function hbars(items, fmt, empty) {
    if (!items.length) return h('p', { class: 'muted' }, empty || T('Noch keine Daten.'));
    const max = Math.max(1, ...items.map((i) => i.n));
    const f = fmt || nf;
    return h('div', { class: 'hbars' }, items.map((i) => tip(h('div', { class: 'hb' },
      h('span', { class: 'hb-k' }, i.label || i.k, i.sub ? h('small', {}, i.sub) : null),
      h('span', { class: 'hb-track' }, h('span', { class: 'hb-fill', style: 'width:' + Math.max(1.5, (i.n / max) * 100) + '%' })),
      h('span', { class: 'hb-v' }, f(i.n))), (i.label || i.k) + ': ' + f(i.n) + (i.sub ? ' · ' + i.sub : ''))));
  }
  function lastDays(map, endIso, count) {
    const end = endIso ? new Date(endIso) : new Date();
    const out = [];
    for (let i = count - 1; i >= 0; i--) {
      const k = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate() - i)).toISOString().slice(0, 10);
      out.push({ d: k, n: map[k] || 0 });
    }
    return out;
  }
  // Säulen pro Tag (SVG), abgerundet nur oben, Hinweis beim Darüberfahren.
  function columns(data, unit) {
    const W = 600, H = 150, top = 16, base = H - 22, slot = (W - 4) / data.length, bw = Math.min(14, slot - 4);
    const max = Math.max(1, ...data.map((x) => x.n));
    const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'cols', role: 'img', 'aria-label': unit + T(' pro Tag') });
    svg.append(sv('line', { x1: 0, x2: W, y1: top + 0.5, y2: top + 0.5, class: 'gl' }), sv('text', { x: W, y: top - 5, class: 'lbl', 'text-anchor': 'end' }, nf(max)),
      sv('line', { x1: 0, x2: W, y1: base + 0.5, y2: base + 0.5, class: 'ax' }));
    data.forEach((x, i) => {
      const cx = 2 + i * slot + slot / 2, hh = x.n ? Math.max(2, ((base - top) * x.n) / max) : 0, r = Math.min(4, hh, bw / 2), x0 = cx - bw / 2, y0 = base - hh;
      const g = sv('g', { class: 'c' });
      g.append(sv('rect', { x: cx - slot / 2, y: 0, width: slot, height: base, class: 'hit' }));
      if (hh) g.append(sv('path', { class: 'col', d: `M${x0},${base}V${y0 + r}Q${x0},${y0} ${x0 + r},${y0}H${x0 + bw - r}Q${x0 + bw},${y0} ${x0 + bw},${y0 + r}V${base}Z` }));
      svg.append(tip(g, dayLabel(x.d, true) + ': ' + nf(x.n) + ' ' + unit));
      if (i % 7 === (data.length - 1) % 7) svg.append(sv('text', { x: cx, y: H - 6, class: 'lbl', 'text-anchor': 'middle' }, dayLabel(x.d)));
    });
    return svg;
  }
  // Verlauf einer Zahl über die Schnappschüsse (Linie, 2px).
  function trend(points, unit) {
    const W = 600, H = 120, top = 14, base = H - 22, l = 4, r = W - 4;
    const vals = points.map((p) => p.v), min = Math.min(...vals), max = Math.max(...vals), span = max - min || 1;
    const t0 = new Date(points[0].at).getTime(), t1 = new Date(points[points.length - 1].at).getTime(), ts = t1 - t0 || 1;
    const X = (p) => l + ((new Date(p.at).getTime() - t0) / ts) * (r - l), Y = (p) => base - ((p.v - min) / span) * (base - top);
    const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'cols', role: 'img', 'aria-label': unit + T(' im Verlauf') });
    svg.append(sv('line', { x1: 0, x2: W, y1: base + 0.5, y2: base + 0.5, class: 'ax' }), sv('text', { x: W, y: top - 4, class: 'lbl', 'text-anchor': 'end' }, nf(max)),
      sv('text', { x: 0, y: H - 6, class: 'lbl' }, fmtDate(points[0].at, true)), sv('text', { x: W, y: H - 6, class: 'lbl', 'text-anchor': 'end' }, fmtDate(points[points.length - 1].at, true)),
      sv('path', { class: 'ln', d: points.map((p, i) => (i ? 'L' : 'M') + X(p).toFixed(1) + ',' + Y(p).toFixed(1)).join('') }));
    points.forEach((p) => {
      const g = sv('g', { class: 'pt' });
      g.append(sv('circle', { cx: X(p), cy: Y(p), r: 12, class: 'hit' }), sv('circle', { cx: X(p), cy: Y(p), r: 4, class: 'dot' }));
      svg.append(tip(g, fmtDate(p.at) + ': ' + nf(p.v) + ' ' + unit));
    });
    return svg;
  }
  // Offene Bugs nach Schwere: ein unterteilter Balken, Farben nur mit Zeichen und Namen in der Legende.
  function severityBar(list) {
    const by = Object.fromEntries(list.map((x) => [x.k, x.n]));
    const segs = SEV_ORDER.map((k) => ({ k, n: by[k] || 0, label: SEVERITY[k] }));
    const total = segs.reduce((a, x) => a + x.n, 0);
    if (!total) return h('p', { class: 'muted' }, T('Keine offenen Bugs.'));
    return h('div', { class: 'sevwrap' },
      h('div', { class: 'sevbar' }, segs.filter((x) => x.n).map((x) => tip(h('span', { class: x.k, style: 'flex:' + x.n }), x.label + ': ' + x.n + T(' offen')))),
      h('div', { class: 'legend' }, segs.map((x) => h('span', {}, h('i', { class: 'sev ' + x.k }), x.label + ' ', h('b', {}, x.n)))));
  }
  function pbar(pct, done, big) {
    return h('div', { class: 'pbar' + (big ? ' big' : ''), role: 'progressbar', 'aria-valuenow': pct, 'aria-valuemin': 0, 'aria-valuemax': 100 },
      h('span', { class: done ? 'done' : '', style: 'width:' + Math.max(0, Math.min(100, pct)) + '%' }));
  }

  function milestoneBox(list, reload) {
    const box = h('div', { class: 'ms-list' });
    const row = (m) => {
      const node = h('div', { class: 'ms' },
        h('div', { class: 'ms-top' }, h('b', {}, m.title), badge(MS_STATUS[m.status] || m.status, MS_BADGE[m.status]),
          m.target ? h('span', { class: 'muted small' }, T('Ziel: ') + m.target) : null,
          h('span', { class: 'ms-pct' }, m.progress + ' %', h('small', { title: T('Anteil am Gesamtaufwand') }, T(' · Gewicht ') + (m.weight || 0))),
          isAdmin() ? btn(T('Bearbeiten'), () => node.replaceWith(form(m)), 'ghost') : null),
        pbar(m.progress, m.status === 'erledigt'),
        m.body ? h('p', { class: 'muted small ms-body' }, m.body) : null);
      return node;
    };
    const form = (m) => {
      const t = h('input', { type: 'text', value: m ? m.title : '', maxlength: 120, required: true });
      const b = h('textarea', { rows: 2, maxlength: 2000, value: m ? m.body : '' });
      const st = select(Object.entries(MS_STATUS), m ? m.status : 'geplant');
      const p = h('input', { type: 'number', min: 0, max: 100, step: 5, value: m ? m.progress : 0 });
      const tg = h('input', { type: 'text', value: m ? m.target : '', maxlength: 40, placeholder: T('z. B. Frühling 2027') });
      const wt = h('input', { type: 'number', min: 0, max: 100, step: 1, value: m ? m.weight : 5 });
      const save = async () => {
        const body = { title: t.value, body: b.value, status: st.value, progress: Number(p.value) || 0, target: tg.value, weight: Number(wt.value) || 0 };
        if (await run(() => (m ? api('PATCH', 'milestones/' + m.id, body) : api('POST', 'milestones', body)), T('Gespeichert.'))) reload();
      };
      return h('div', { class: 'ms ms-edit stack' }, field(T('Meilenstein'), t), field(T('Beschreibung'), b),
        h('div', { class: 'grid g4' }, field(T('Status'), st), field(T('Fortschritt in %'), p), field(T('Gewicht'), wt, T('Aufwand im Vergleich')), field(T('Ziel'), tg)),
        h('div', { class: 'row' }, btn(T('Speichern'), save, 'primary'), btn(T('Abbrechen'), draw, 'ghost'),
          m ? btn(T('Löschen'), async () => { if (confirm(T('Meilenstein «') + m.title + T('» löschen?')) && await run(() => api('DELETE', 'milestones/' + m.id), T('Gelöscht.'))) reload(); }, 'danger right') : null));
    };
    function draw() {
      add(clear(box), [list.length ? list.map(row) : h('p', { class: 'muted' }, T('Noch keine Meilensteine.')),
        isAdmin() ? h('div', { class: 'row ms-add' }, btn(T('+ Meilenstein'), (e) => { e.currentTarget.parentNode.replaceWith(form(null)); }, 'ghost')) : null]);
    }
    draw();
    return box;
  }

  function raceBlock(r) {
    const built = [...(r.built['Einheiten'] || []), ...(r.built['Gebäude'] || [])];
    const have = new Set(built);
    const planned = Object.values(r.planned).flat();
    const extra = built.filter((x) => !planned.includes(x));
    const research = r.built['Forschung'] || [];
    return h('div', { class: 'race' },
      h('div', { class: 'ms-top' }, h('b', {}, r.name), r.playable ? badge(T('✓ Spielbar'), 'good') : badge(r.core_done ? T('Begonnen') : T('Geplant'), r.core_done ? 'cy' : ''),
        h('span', { class: 'ms-pct' }, r.core_done + T(' von ') + r.core_total)),
      pbar(Math.round((r.core_done / Math.max(1, r.core_total)) * 100), r.core_done === r.core_total),
      h('ul', {}, Object.entries(r.planned).map(([grp, names]) => names.map((n) => tip(h('li', { class: have.has(n) ? 'ok' : '' }, n), grp + ': ' + n + (have.has(n) ? T(' – im Spiel') : T(' – noch nicht gebaut')))))),
      extra.length || research.length ? h('p', { class: 'muted small' }, extra.length ? T('Zusätzlich im Spiel: ') + extra.join(', ') + '. ' : '', research.length ? T('Forschung: ') + research.join(', ') + '.' : '') : null);
  }

  // ------------------------------------------------------------ Statistik-Bausteine: Zahlenband, Tagesfeld, Wochenkarte
  const calm = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function whenSeen(el, fn) {
    if (calm() || !window.IntersectionObserver) { setTimeout(fn, 0); return; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); } }, { threshold: 0.25 });
    io.observe(el);
  }
  // Zahlenband: Kennzahlen zählen beim ersten Sichtkontakt hoch, darunter ein kleines Bild, das die Zahl belegt.
  function statsBand(stats) {
    const band = h('div', { class: 'card sb' });
    const runs = [];
    stats.forEach((st, i) => {
      const fmt = st.fmt || ((v) => nf(Math.round(v)));
      const live = h('span', { class: 'sb-live' }, st.text != null ? st.text : fmt(st.value));
      if (st.text == null) runs.push({ live, fmt, value: st.value, delay: i * 90 });
      let vis = null;
      if (st.visual && st.visual.values && st.visual.values.length) {
        const vals = st.visual.values, max = Math.max(...vals, 1), min = Math.min(...vals, 0);
        if (st.visual.kind === 'trend' && vals.length > 1) {
          const pts = vals.map((v, j) => [(j / (vals.length - 1)) * 100, 36 - ((v - min) / ((max - min) || 1)) * 32]);
          const line = pts.map((q, j) => (j ? 'L' : 'M') + q[0].toFixed(2) + ' ' + q[1].toFixed(2)).join(' ');
          vis = h('div', { class: 'sb-vis sb-trend' });
          vis.innerHTML = T('<svg viewBox="0 0 100 40" preserveAspectRatio="none"><path class="sb-area" d="') + line + T(' L100 40 L0 40 Z"/><path class="sb-line" pathLength="1" d="') + line + T('" vector-effect="non-scaling-stroke"/></svg>');
        } else {
          vis = h('div', { class: 'sb-vis sb-bars' }, vals.map((v, j) => h('i', { class: st.visual.ink && st.visual.ink(v, j) ? 'ink' : '', style: '--h:' + Math.max(0.06, v / max).toFixed(3) + ';--j:' + (j / vals.length).toFixed(3) })));
        }
      }
      band.append(h(st.href ? 'a' : 'div', { class: 'sb-stat' + (st.context ? ' ctx' : ''), href: st.href || null, tabindex: st.href ? null : st.context ? '0' : null },
        h('span', { class: 'sb-label' }, st.label),
        h('span', { class: 'sb-num ' + (st.cls || '') }, st.prefix ? h('small', {}, st.prefix) : null, live, st.suffix ? h('small', {}, st.suffix) : null),
        h('span', { class: 'sb-cap' }, h('span', { class: 'sb-detail' }, st.detail || ''), st.context ? h('span', { class: 'sb-context' }, st.context) : null),
        vis || h('div', { class: 'sb-vis' })));
    });
    if (!stats.some((st) => st.visual && st.visual.values && st.visual.values.length)) band.classList.add('plain');
    if (!calm()) runs.forEach((r) => { r.live.textContent = r.fmt(0); });
    whenSeen(band, () => {
      band.classList.add('in');
      if (calm()) return;
      const t0 = performance.now(), dur = 1500;
      const step = (now) => {
        let busy = false;
        runs.forEach((r) => {
          const k = Math.min(1, Math.max(0, (now - t0 - r.delay) / dur));
          r.live.textContent = r.fmt(r.value * (1 - Math.pow(1 - k, 4)));
          if (k < 1) busy = true;
        });
        if (busy) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    return band;
  }
  // Tagesfeld: jeder Tag ein Quadrat; Berührung schickt eine Welle durchs Feld, die Serien lassen sich anleuchten.
  function streakField(o) {
    const days = o.days, n = days.length;
    const dt = (i) => new Date(days[i].d + 'T12:00:00Z');
    const lead = (dt(0).getUTCDay() + 6) % 7, cols = Math.ceil((n + lead) / 7);
    const top = Math.max(...days.map((x) => x.n), 1);
    const level = (v) => (v <= 0 ? 0 : Math.min(4, Math.ceil((v / top) * 4)));
    const all = [];
    let start = -1;
    days.forEach((x, i) => { if (x.n > 0 && start < 0) start = i; if ((x.n <= 0 || i === n - 1) && start >= 0) { all.push({ from: start, to: x.n > 0 ? i : i - 1 }); start = -1; } });
    const none = { from: n, to: n - 1 };
    const longest = all.reduce((a, b) => (b.to - b.from > a.to - a.from ? b : a), all[0] || none);
    const last = all[all.length - 1];
    const current = last && last.to >= n - 2 ? last : none;
    const total = days.reduce((a, x) => a + x.n, 0), active = days.filter((x) => x.n > 0).length;
    const short = (i) => dt(i).toLocaleDateString(k9Lang.locale, { day: 'numeric', month: 'short', timeZone: T('UTC') });
    const field = h('div', { class: 'sf-field', style: '--cols:' + cols });
    const tip = h('span', { class: 'sf-tip' }, T('Tag berühren für Einzelheiten'));
    const cells = [];
    let lastWave = 0, waveK = 0;
    days.forEach((x, i) => {
      const c = Math.floor((i + lead) / 7), r = (i + lead) % 7;
      const text = dt(i).toLocaleDateString(k9Lang.locale, { weekday: 'short', day: 'numeric', month: 'short', timeZone: T('UTC') }) + ': ' + (x.n > 0 ? nf(x.n) + ' ' + (x.n === 1 ? o.unit : o.units) : T('Ruhetag'));
      const cell = h('i', { class: 'sf-cell l' + level(x.n), style: 'grid-column:' + (c + 1) + T(';grid-row:') + (r + 1) + ';--c:' + c + ';--r:' + r, title: text,
        onmouseenter: () => {
          tip.textContent = text;
          const now = performance.now();
          if (calm() || now - lastWave < 240) return;
          lastWave = now; waveK += 1;
          field.style.setProperty('--oc', c); field.style.setProperty('--or', r);
          field.dataset.wave = waveK % 2 ? 'a' : 'b';
        } });
      cells.push(cell); field.append(cell);
    });
    const months = h('div', { class: 'sf-months', style: '--cols:' + cols });
    for (let i = 0; i < n; i++) if (dt(i).getUTCDate() === 1) months.append(h('span', { style: 'grid-column:' + (Math.floor((i + lead) / 7) + 1) }, dt(i).toLocaleDateString(k9Lang.locale, { month: 'short', timeZone: T('UTC') })));
    let lit = null;
    const buttons = {};
    const light = (key, run) => {
      lit = lit === key ? null : key;
      Object.keys(buttons).forEach((k) => buttons[k].classList.toggle('on', k === lit));
      cells.forEach((cell, i) => { const on = lit && i >= run.from && i <= run.to; cell.classList.toggle('run', !!on); cell.style.setProperty('--s', on ? i - run.from : 0); });
      field.classList.toggle('lit', !!lit);
    };
    const runBtn = (key, title, run) => {
      const len = Math.max(0, run.to - run.from + 1);
      const b = h('button', { type: 'button', class: 'sf-run', disabled: len ? null : true, onclick: () => light(key, run) },
        h('span', { class: 'sf-run-k' }, title), h('span', { class: 'sf-run-v' }, String(len), h('small', {}, len === 1 ? T(' Tag') : T(' Tage'))),
        h('span', { class: 'sf-run-d' }, len ? short(run.from) + ' – ' + short(run.to) : T('läuft gerade nicht')));
      buttons[key] = b;
      return b;
    };
    const scroller = h('div', { class: 'sf-scroll' }, h('div', { class: 'sf-frame' },
      months,
      h('div', { class: 'sf-body' }, h('div', { class: 'sf-days' }, [T('Mo'), '', T('Mi'), '', T('Fr'), '', ''].map((x) => h('span', {}, x))), field)));
    const card = h('div', { class: 'card sf' },
      h('div', { class: 'sf-side' },
        h('p', { class: 'sf-eyebrow' }, o.label),
        h('p', { class: 'sf-total' }, h('b', {}, nf(total)), ' ' + o.units),
        h('p', { class: 'muted small' }, active + (active === 1 ? T(' aktiver Tag') : T(' aktive Tage')) + ' in den letzten ' + Math.round(n / 7) + T(' Wochen')),
        h('div', { class: 'sf-runs' }, runBtn('longest', T('Längste Serie'), longest), runBtn('current', T('Aktuelle Serie'), current))),
      h('div', { class: 'sf-main' }, scroller,
        h('p', { class: 'sf-legend' }, tip, h('span', { class: 'sf-key' }, T('weniger '), [0, 1, 2, 3, 4].map((l) => h('i', { class: 'sf-cell l' + l })), ' mehr'))));
    // Feldgrösse an die Breite anpassen; reicht der Platz nicht, steht das Neuste (rechts) im Blick.
    const fit = () => { const w = scroller.clientWidth; if (!w) return; card.style.setProperty('--sf', Math.max(8, Math.min(16, Math.floor((w - 32) / cols) - 3)) + 'px'); scroller.scrollLeft = scroller.scrollWidth; };
    if (window.ResizeObserver) new ResizeObserver(fit).observe(scroller); else setTimeout(fit, 0);
    return card;
  }
  // Wochenkarte: die letzten sieben Tage als Balken neben den sieben davor.
  function weekCard(o) {
    const days = lastDays(o.map, o.now, 14), prev = days.slice(0, 7), cur = days.slice(7);
    const sum = (a) => a.reduce((t, x) => t + x.n, 0), a = sum(cur), b = sum(prev);
    const change = b ? Math.round(((a - b) / b) * 1000) / 10 : null;
    const max = Math.max(...days.map((x) => x.n), 1);
    const chart = h('div', { class: 'wk-chart' }, cur.map((x, i) => h('div', { class: 'wk-col', title: dayLabel(x.d, true) + ': ' + nf(x.n) + T(' · Vorwoche: ') + nf(prev[i].n) },
      h('div', { class: 'wk-pair' },
        h('i', { class: 'wk-bar cur', style: '--h:' + ((x.n / max) * 100).toFixed(1) + '%;--i:' + i }),
        h('i', { class: 'wk-bar old', style: '--h:' + ((prev[i].n / max) * 100).toFixed(1) + '%;--i:' + i })),
      h('span', {}, new Date(x.d + 'T12:00:00Z').toLocaleDateString(k9Lang.locale, { weekday: 'short', timeZone: T('UTC') }).slice(0, 2)))));
    const card = h('div', { class: 'card wk' },
      h('div', { class: 'row' }, h('h2', { class: 'grow' }, o.title), o.href ? h('a', { class: 'btn ghost small', href: o.href }, '→') : null),
      h('p', { class: 'wk-main' }, nf(a), h('small', {}, ' ' + o.units)),
      h('p', { class: 'wk-change ' + (change == null ? '' : change > 0 ? 'up' : change < 0 ? 'down' : '') },
        change == null ? '–' : (change > 0 ? '↗ ' : change < 0 ? '↘ ' : '→ ') + nf(Math.abs(change), 1) + ' %', h('span', { class: 'muted' }, T(' gegenüber den 7 Tagen davor (') + nf(b) + ')')),
      chart,
      h('p', { class: 'wk-legend muted small' }, h('i', { class: 'wk-dot cur' }), T('letzte 7 Tage'), h('i', { class: 'wk-dot old' }), T('7 Tage davor'), o.note ? h('span', {}, ' · ' + o.note) : null));
    whenSeen(card, () => card.classList.add('in'));
    return card;
  }

  // Entwicklungsstand: Zahlenband, ein Balken mit einem Abschnitt je Meilenstein (Breite = Gewicht), darunter die Meilensteine zweispaltig.
  function devSection(ms, overall, reload) {
    const count = (st) => ms.filter((m) => m.status === st).length;
    const running = ms.filter((m) => m.status === 'in_arbeit');
    const seg = h('div', { class: 'dv-seg' }, ms.map((m, i) => tip(h('i', { class: m.status === 'erledigt' ? 'done' : '', style: 'flex:' + Math.max(0.5, m.weight || 0) + ';--p:' + Math.max(0, Math.min(100, m.progress)) + '%;--i:' + i }, h('span', {})),
      m.title + ': ' + m.progress + T(' % · Gewicht ') + (m.weight || 0))));
    return h('div', { class: 'dv' },
      h('h2', { class: 'dv-h' }, T('Entwicklungsstand')),
      statsBand([
        { label: T('Gesamtfortschritt'), value: overall, suffix: ' %', detail: T('gewichteter Mittelwert'), context: T('grosse Brocken zählen mehr') },
        { label: T('Erreicht'), value: count('erledigt'), suffix: '/' + ms.length, cls: 'good', detail: T('Meilensteine erledigt') },
        { label: T('In Arbeit'), value: running.length, detail: T('Meilensteine laufen'), context: running.length ? T('im Mittel bei ') + Math.round(running.reduce((a, m) => a + m.progress, 0) / running.length) + ' %' : null,
          visual: { kind: 'bars', values: running.map((m) => m.progress) } },
        { label: T('Geplant'), value: count('geplant') + count('pausiert'), detail: T('noch nicht begonnen') + (count('pausiert') ? ' oder pausiert' : '') },
      ]),
      h('div', { class: 'card dv-card' },
        seg,
        h('p', { class: 'muted small dv-note' }, T('Ein Abschnitt je Meilenstein, die Breite ist sein Gewicht. Fortschritt und Gewichte sind Schätzungen; Admins passen sie an.')),
        milestoneBox(ms, reload)));
  }
  // Rassen: je Rasse eine Zelle mit Zähler und einem Quadrat pro geplanter Einheit oder Gebäude.
  function racesSection(snap) {
    if (!snap) return h('div', { class: 'dv' }, h('h2', { class: 'dv-h' }, T('Rassen')), h('div', { class: 'card' }, h('p', { class: 'muted' }, T('Kommt mit dem ersten Projektstand.'))));
    const cell = (r, ri) => {
      const built = [...(r.built['Einheiten'] || []), ...(r.built['Gebäude'] || [])];
      const have = new Set(built);
      const planned = Object.values(r.planned).flat();
      const missing = planned.filter((x) => !have.has(x));
      const extra = built.filter((x) => !planned.includes(x));
      const research = r.built['Forschung'] || [];
      const rest = missing.length ? T('Fehlt: ') + missing.join(', ') : T('Alles Geplante ist im Spiel');
      const note = h('span', { class: 'rc-tip' }, rest);
      const live = h('span', {}, String(r.core_done));
      let k = 0;
      const node = h('div', { class: 'rc', onmouseleave: () => { note.textContent = rest; } },
        h('div', { class: 'rc-top' }, h('span', { class: 'sb-label' }, r.name), r.playable ? badge(T('✓ Spielbar'), 'good') : badge(r.core_done ? T('Begonnen') : T('Geplant'), r.core_done ? 'cy' : '')),
        h('div', { class: 'sb-num' + (r.core_done === r.core_total ? ' good' : '') }, live, h('small', {}, '/' + r.core_total)),
        Object.entries(r.planned).map(([grp, names]) => h('div', { class: 'rc-grp' }, h('span', { class: 'rc-gl' }, grp + ' · ' + names.filter((x) => have.has(x)).length + '/' + names.length),
          h('div', { class: 'rc-sq' }, names.map((x) => h('i', { class: 'rc-c' + (have.has(x) ? ' ok' : ''), style: '--i:' + (k++), title: x + (have.has(x) ? T(' – im Spiel') : T(' – noch nicht gebaut')),
            onmouseenter: () => { note.textContent = grp + ': ' + x + (have.has(x) ? T(' – im Spiel') : T(' – noch nicht gebaut')); } }))))),
        h('p', { class: 'rc-note' }, note),
        h('details', { class: 'rc-all' }, h('summary', {}, T('Alle Namen')),
          h('ul', {}, planned.map((x) => h('li', { class: have.has(x) ? 'ok' : '' }, x))),
          extra.length || research.length ? h('p', { class: 'muted small' }, extra.length ? T('Zusätzlich im Spiel: ') + extra.join(', ') + '. ' : '', research.length ? T('Forschung: ') + research.join(', ') + '.' : '') : null));
      whenSeen(node, () => {
        node.classList.add('in');
        if (calm()) return;
        const t0 = performance.now() + ri * 90;
        const step = (now) => { const q = Math.min(1, Math.max(0, (now - t0) / 1400)); live.textContent = String(Math.round(r.core_done * (1 - Math.pow(1 - q, 4)))); if (q < 1) requestAnimationFrame(step); };
        live.textContent = '0'; requestAnimationFrame(step);
      });
      return node;
    };
    return h('div', { class: 'dv' },
      h('h2', { class: 'dv-h' }, T('Rassen')),
      h('div', { class: 'card rc-band' }, snap.game.races.map(cell)),
      statsBand([
        { label: T('Karten'), value: snap.game.maps, detail: 'spielbar' },
        { label: T('Spieler'), value: snap.game.max_players, prefix: T('bis '), detail: (snap.game.modes || []).join(' · ') },
        { label: T('Bot-Stufen'), value: snap.game.bot_levels.length, detail: snap.game.bot_levels.join(' · ') },
        { label: T('Engine'), text: T('UE ') + snap.engine, detail: T('Unreal Engine') },
      ]));
  }

  async function cockpitView(main) {
    const d = await api('GET', 'cockpit');
    const snap = d.snapshot;
    const reload = () => cockpitView(main);
    const ms = d.milestones;
    const wsum = ms.reduce((a, m) => a + (m.weight || 0), 0);
    const overall = wsum ? Math.round(ms.reduce((a, m) => a + m.progress * (m.weight || 0), 0) / wsum) : 0;
    const books = d.story.books || {};
    const words = (b) => (books[b] ? books[b].words : 0);
    const st = snap && snap.selftest;
    const tile = (value, label, sub, cls, href, valueCls) => h(href ? 'a' : 'div', { class: 'card tile ' + (cls || ''), href: href || null },
      h('b', { class: valueCls || '' }, value), h('span', {}, label), sub ? h('small', { class: 'tsub' }, sub) : null);

    let yearDays = null;
    try { yearDays = (await api('GET', 'dashboard')).days || null; } catch (e) { yearDays = null; }
    const act = lastDays(Object.fromEntries(d.activity.map((x) => [x.d, x.n])), d.now, 30);
    const commits = snap ? lastDays(snap.git.per_day || {}, snap.collected_at || snap.at, 30) : [];
    const ideaItems = Object.keys(IDEA_STATUS).map((k) => ({ k, label: IDEA_STATUS[k], n: (d.ideas.by_status.find((x) => x.k === k) || {}).n || 0 })).filter((x) => x.n);
    const bugsByBuild = Object.fromEntries(d.bugs.by_build.map((x) => [x.k, x.n]));
    const fixed = d.bugs.fixed_days.slice().sort((a, b) => a - b);
    const median = fixed.length ? fixed[Math.floor(fixed.length / 2)] : null;
    const running = (list) => { let t = 0; return list.map((x) => (t += x.n)); };
    const stats = [
      { label: T('Offene Bugs'), value: d.bugs.open, detail: T('von ') + nf(d.bugs.total) + T(' gemeldeten'), context: median != null ? T('behoben im Mittel nach ') + nf(median, 1) + T(' Tagen') : null, href: '#/bugs',
        visual: { kind: 'bars', values: d.bugs.open_by_area.map((x) => x.n) } },
      { label: T('Ideen'), value: d.ideas.total, detail: nf((d.ideas.by_status.find((x) => x.k === 'umgesetzt') || {}).n || 0) + T(' umgesetzt'), href: '#/ideen', visual: { kind: 'bars', values: ideaItems.map((x) => x.n) } },
      { label: T('Wörter Story & Welt'), value: words('story') + words('welt'), detail: T('Story ') + nf(words('story')) + T(' · Welt ') + nf(words('welt')), href: '#/story', visual: { kind: 'bars', values: [words('story'), words('welt')] } },
    ];
    if (!snap) stats.push({ label: T('Neustes Paket'), text: d.builds.length ? d.builds[0].label : '–', detail: d.builds.length ? fmtDate(d.builds[0].created_at, true) : T('noch keins'), href: '#/builds' });
    if (snap) {
      const b = snap.budget || {};
      stats.push(
        { label: T('Commits'), value: snap.git.commits, detail: snap.git.last ? T('zuletzt ') + fmtDate(snap.git.last.at, true) : '', context: nf(commits.reduce((t, x) => t + x.n, 0)) + T(' in 30 Tagen'), visual: { kind: 'trend', values: running(commits) } },
        { label: T('Zeilen Code'), value: snap.code.total, detail: nf(snap.git.added_30d) + T(' neu in 30 Tagen'), context: '+' + nf(snap.git.added_30d) + ' / −' + nf(snap.git.removed_30d) + T(' Zeilen'), visual: { kind: 'bars', values: snap.code.parts.map((c) => c.lines) } },
        { label: T('Assets'), value: snap.assets.total_mb, fmt: fmtMb, detail: nf(snap.assets.total) + T(' Dateien in ') + snap.assets.folders.length + (snap.assets.folders.length === 1 ? T(' Paket') : T(' Paketen')), context: nf(snap.assets.ui_graphics) + T(' eigene UI-Grafiken') },
        st ? { label: T('Selbsttest'), value: st.passed, suffix: '/' + (st.passed + st.failed), cls: st.failed ? 'bad' : 'good', detail: st.failed ? st.failed + ' fehlgeschlagen' : T('alles bestanden'), context: fmtDate(st.at, true),
          visual: { kind: 'bars', values: Array.from({ length: st.passed + st.failed }, () => 1), ink: (v, j) => j >= st.passed } }
          : { label: T('Selbsttest'), text: '–', detail: T('noch kein Lauf gefunden') },
        { label: T('Budget ausgegeben'), value: b.spent_chf || 0, prefix: T('CHF '), detail: T('von CHF ') + nf(b.total_chf), context: b.recommended_usd ? T('Einkaufsliste USD ') + nf(b.recommended_usd, 2) : null });
    }
    const workMap = Object.assign({}, yearDays || Object.fromEntries(d.activity.map((x) => [x.d, x.n])));
    if (snap) Object.entries(snap.git.per_day || {}).forEach(([k, v]) => { workMap[k] = (workMap[k] || 0) + v; });

    clear(main).append(
      header(T('Cockpit'), snap ? T('Projektstand vom ') + fmtDate(snap.collected_at || snap.at) + T(' · Portal-Zahlen live') : T('Portal-Zahlen live · Projektstand vom Entwicklungsrechner fehlt noch')),
      devSection(ms, overall, reload),
      racesSection(snap),
      h('h2', { class: 'dv-h' }, T('Projekt in Zahlen')),
      statsBand(stats),
      streakField({ days: lastDays(workMap, d.now, 364), label: T('Arbeit am Projekt · Portal und Commits'), unit: T('Aktion'), units: T('Aktionen') }),
      h('div', { class: 'grid gh' },
        chartCard(T('Offene Bugs'), nf(d.bugs.open) + T(' offen') + (median != null ? T(' · behoben im Mittel nach ') + nf(median, 1) + T(' Tagen') : ''),
          h('div', {}, h('h3', { class: 'mini' }, T('Nach Schwere')), severityBar(d.bugs.open_by_severity), h('h3', { class: 'mini' }, T('Nach Bereich')),
            hbars(d.bugs.open_by_area.map((x) => ({ k: x.k, n: x.n })), null, T('Keine offenen Bugs.'))),
          { head: ['Bereich', T('Offen')], rows: d.bugs.open_by_area.map((x) => [x.k, x.n]) }),
        chartCard(T('Ideen'), nf(d.ideas.total) + T(' eingereicht'),
          h('div', {}, h('h3', { class: 'mini' }, T('Nach Status')), hbars(ideaItems, null, T('Noch keine Ideen.')),
            d.ideas.top.length ? [h('h3', { class: 'mini' }, T('Meiste Stimmen')), h('ol', { class: 'toplist' }, d.ideas.top.map((i) => h('li', {}, h('a', { href: '#/ideen/' + i.id }, i.title), h('span', { class: 'muted small' }, ' ' + i.votes + ' ★ · ' + (IDEA_STATUS[i.status] || i.status)))))] : null),
          { head: ['Status', T('Ideen')], rows: ideaItems.map((x) => [x.label, x.n]) })),
      h('div', { class: 'grid gh' },
        weekCard({ title: T('Aktivität im Portal'), map: yearDays || Object.fromEntries(d.activity.map((x) => [x.d, x.n])), now: d.now, units: T('Einträge'), note: nf(act.reduce((t, x) => t + x.n, 0)) + T(' in 30 Tagen') }),
        snap ? weekCard({ title: T('Commits'), map: snap.git.per_day || {}, now: d.now, units: T('Commits'),
          note: '+' + nf(snap.git.added_30d) + ' / −' + nf(snap.git.removed_30d) + T(' Zeilen in 30 Tagen') + (snap.git.uncommitted ? ' · ' + nf(snap.git.uncommitted) + T(' Dateien nicht eingecheckt') : '') }) : h('div', {})),
      snap ? h('div', { class: 'grid gh' },
        chartCard(T('Assets'), fmtMb(snap.assets.total_mb) + ' in ' + nf(snap.assets.total) + T(' Dateien · ') + nf(snap.assets.ui_graphics) + T(' eigene UI-Grafiken'),
          hbars(snap.assets.folders.slice().sort((a, b) => b.mb - a.mb).map((f) => ({ k: f.k, n: f.mb, sub: f.origin + ' · ' + nf(f.assets) + T(' Dateien') })), fmtMb),
          { head: ['Paket', T('Grösse'), T('Dateien'), T('Herkunft')], rows: snap.assets.folders.map((f) => [f.k, fmtMb(f.mb), nf(f.assets), f.origin]) },
          h('p', { class: 'muted small tail' }, T('Gekauft: ') + (snap.budget && snap.budget.bought ? 'ja' : T('noch nichts')) + T(' · Einkaufsliste mit ') + nf(snap.budget ? snap.budget.items : 0) + T(' Posten im Ordner Dokumente.'))),
        chartCard(T('Code'), nf(snap.code.total) + T(' Zeilen ohne Leerzeilen'),
          hbars(snap.code.parts.map((c) => ({ k: c.k, n: c.lines, sub: nf(c.files) + T(' Dateien') }))),
          { head: ['Teil', T('Umfang'), T('Dateien')], rows: snap.code.parts.map((c) => [c.k, nf(c.lines) + T(' Zeilen'), nf(c.files)]).concat(snap.code.docs.map((x) => [x.k, nf(x.words) + T(' Wörter'), ''])) },
          d.history.length >= 2 ? [h('h3', { class: 'mini' }, T('Zeilen Code im Verlauf')), trend(d.history.map((x) => ({ at: x.at, v: x.code })), T('Zeilen'))] : null)) : null,
      h('div', { class: 'grid gh' },
        h('div', { class: 'card' }, h('h2', {}, T('Pakete')),
          d.builds.length ? dataTable(['Paket', T('Datum'), T('Grösse'), T('Bugs')], d.builds.slice(0, 8).map((b) => [h('a', { href: '#/builds' }, b.label), fmtDate(b.created_at, true), fmtSize(b.size), nf(bugsByBuild[b.label] || 0)]))
            : h('p', { class: 'muted' }, T('Noch keine Pakete.')),
          snap && snap.package && snap.package.built_at ? h('p', { class: 'muted small tail' }, T('Auf dem Entwicklungsrechner: Paket vom ') + fmtDate(snap.package.built_at) + ', ' + nf(snap.package.zip_mb) + T(' MB gepackt.')) : null),
        h('div', { class: 'card' }, h('h2', {}, T('Team')),
          dataTable(['Name', T('Bugs'), T('Ideen'), T('Kommentare'), T('Textarbeit'), T('Zuletzt da')], d.team.map((u) => [
            h('span', { class: 'byline' }, ava(people.byId.get(u.id) || u.display_name, 20), u.display_name, ' ', u.bot ? badge(T('KI'), 'cy') : u.role === 'admin' ? badge(T('Admin')) : null),
            nf(u.bugs), nf(u.ideas), nf(u.comments), nf(u.suggestions + u.edits), seenTag(people.byId.get(u.id) || u)])),
          h('p', { class: 'muted small tail' }, nf(d.notes.changelog) + T(' Changelog-Einträge · ') + nf(d.notes.handover) + T(' Übergaben · ') + nf(d.story.xrefs) + T(' Querverweise · ') + nf(d.story.suggestions_open) + T(' offene Textvorschläge')))));
  }

  async function playtestView(main, parts) {
    const d = await api('GET', 'playtest' + (parts[0] ? T('?build=') + encodeURIComponent(parts[0]) : ''));
    if (!d.build) { clear(main).append(header(T('Testplan'), null), h('div', { class: 'empty' }, T('Es ist noch kein Build eingetragen.'))); return; }
    const reload = () => playtestView(main, parts), bid = d.build.id, write = canWrite('test');
    const setRes = async (it, result) => {
      const same = it.mine && it.mine.result === result;
      const note = !same && result === 'fehler' ? (prompt(T('Was ist schiefgegangen? (kurz, optional)')) || '') : '';
      if (await run(() => api('POST', 'playtest/result', { build_id: bid, item_id: it.id, result: same ? '' : result, note }))) reload();
    };
    const done = d.items.filter((i) => i.active && i.mine).length, total = d.items.filter((i) => i.active).length;
    const newTitle = h('input', { type: 'text', placeholder: T('Neuer Prüfpunkt, z. B. «Partie gegen Bot bis zum Sieg»'), maxlength: 200 });
    const newBody = h('input', { type: 'text', placeholder: T('Hinweis dazu (optional)'), maxlength: 1000 });
    const newQ = h('input', { type: 'text', placeholder: T('Neue Frage'), maxlength: 300 });
    const newKind = select([['skala', T('Skala 1–5')], ['text', T('Freitext')]], 'skala');
    clear(main).append(
      header(T('Testplan'), T('Prüfliste und kurze Umfrage zu einem Build. Jeder hakt für sich ab.'),
        select(d.builds.map((b) => [b.id, b.label]), bid, { onchange: (e) => go('#/test/' + e.target.value) })),
      h('div', { class: 'stack' },
        h('div', { class: 'card' }, h('h2', {}, T('Prüfliste – ') + d.build.label),
          h('p', { class: 'muted small' }, total ? T('Du hast ') + done + T(' von ') + total + T(' Punkten geprüft · ') + d.testers + (d.testers === 1 ? T(' Person hat') : T(' Personen haben')) + T(' diesen Build getestet.') : T('Noch keine Prüfpunkte.') + (isAdmin() ? T(' Lege unten welche an.') : '')),
          total ? h('div', { class: 'proj-bar', style: 'margin:8px 0 14px' }, h('i', { style: 'width:' + (total ? (done / total) * 100 : 0) + '%' })) : null,
          h('ul', { class: 'tp' }, d.items.map((it) => h('li', { class: (it.active ? '' : 'off ') + (it.mine ? it.mine.result : '') },
            h('div', { class: 'tp-t' }, h('b', {}, it.title), it.body ? h('small', {}, it.body) : null,
              it.notes.length ? h('div', { class: 'tp-n' }, it.notes.map((n) => h('span', {}, h('b', {}, n.name + ': '), n.note || T('Fehler'), ' '))) : null),
            h('span', { class: 'tp-c' }, h('span', { class: 'ok' }, '✓ ' + it.ok), h('span', { class: 'bad' }, '✗ ' + it.fail)),
            write && it.active ? h('span', { class: 'seg' }, btn(T('In Ordnung'), () => setRes(it, 'ok'), it.mine && it.mine.result === 'ok' ? 'on' : ''), btn(T('Fehler'), () => setRes(it, 'fehler'), it.mine && it.mine.result === 'fehler' ? 'on' : '')) : null,
            it.mine && it.mine.result === 'fehler' ? h('a', { class: 'btn small', href: '#/bugs/neu' }, T('Bug melden')) : null,
            isAdmin() ? btn(it.active ? T('Ausblenden') : T('Einblenden'), async () => { if (await run(() => api('PATCH', 'playtest/items/' + it.id, { active: !it.active }))) reload(); }, 'ghost small') : null))),
          isAdmin() ? h('form', { class: 'row', style: 'margin-top:12px', onsubmit: async (e) => { e.preventDefault(); if (await run(() => api('POST', 'playtest/items', { title: newTitle.value, body: newBody.value }), T('Prüfpunkt angelegt.'))) reload(); } },
            newTitle, newBody, h('button', { type: 'submit' }, T('Hinzufügen'))) : null),
        h('div', { class: 'card' }, h('h2', {}, T('Umfrage – ') + d.build.label),
          h('p', { class: 'muted small' }, T('Fünf kurze Fragen nach dem Spielen. Deine Antworten werden sofort gespeichert.')),
          h('div', { class: 'sv' }, d.questions.map((qu) => h('div', { class: 'sv-q' + (qu.active ? '' : ' off') },
            h('div', { class: 'sv-h' }, h('b', {}, qu.text), qu.kind === 'skala' ? h('span', { class: 'muted small' }, qu.avg != null ? T('Schnitt ') + nf(qu.avg, 1) + T(' von 5 · ') + qu.n + (qu.n === 1 ? T(' Antwort') : T(' Antworten')) : T('Noch keine Antwort')) : null,
              isAdmin() ? btn(qu.active ? T('Ausblenden') : T('Einblenden'), async () => { if (await run(() => api('PATCH', 'playtest/questions/' + qu.id, { active: !qu.active }))) reload(); }, 'ghost small') : null),
            qu.kind === 'skala'
              ? h('div', { class: 'sv-s' }, h('span', { class: 'muted small' }, 'schlecht'), [1, 2, 3, 4, 5].map((v) => h('button', { type: 'button', disabled: !write, class: qu.mine && qu.mine.value === v ? 'on' : '',
                onclick: async () => { if (await run(() => api('POST', 'playtest/answer', { build_id: bid, question_id: qu.id, value: qu.mine && qu.mine.value === v ? null : v }))) reload(); } }, String(v))), h('span', { class: 'muted small' }, T('sehr gut')))
              : [h('textarea', { rows: 2, disabled: !write, placeholder: T('Deine Antwort …'), maxlength: 2000, onchange: (e) => run(() => api('POST', 'playtest/answer', { build_id: bid, question_id: qu.id, text: e.target.value }), T('Gespeichert.')) }, qu.mine ? qu.mine.text : ''),
                qu.texts.length ? h('ul', { class: 'sv-a' }, qu.texts.map((t) => h('li', {}, h('b', {}, t.name + ': '), t.text))) : null]))),
          isAdmin() ? h('form', { class: 'row', style: 'margin-top:12px', onsubmit: async (e) => { e.preventDefault(); if (await run(() => api('POST', 'playtest/questions', { text: newQ.value, kind: newKind.value }), T('Frage angelegt.'))) reload(); } },
            newQ, newKind, h('button', { type: 'submit' }, T('Frage hinzufügen'))) : null)));
  }

  // Das Spiel öffnet diese Seite mit einem Einmal-Code; nach der Bestätigung holt es sich seinen Schlüssel ab.
  async function linkGameView(main, parts) {
    const code = parts[0] || '';
    const box = h('div', { class: 'card stack', style: 'max-width:560px' },
      h('h2', {}, T('Spiel mit dem Portal verbinden')),
      h('p', {}, brand.name + T(' möchte Meldungen in deinem Namen ('), h('b', {}, state.user.display_name), T(') ans Portal schicken: Bugs mit Bildschirmfoto und Protokoll per F8, Abstürze und anonyme Partiezahlen.')),
      h('p', { class: 'muted small' }, T('Bestätige nur, wenn du gerade selbst im Spiel auf «Mit Portal verbinden» gedrückt hast.')),
      /^[0-9a-fA-F]{24,64}$/.test(code)
        ? btn(T('Verbinden'), async () => { if (await run(() => api('POST', 'game/link', { code }))) add(clear(box), [h('h2', {}, T('Verbunden')), h('p', {}, T('Du kannst dieses Fenster schliessen und ins Spiel zurückkehren. Mit F8 meldest du dort einen Bug.'))]); }, 'primary')
        : h('div', { class: 'error' }, T('Der Verbindungscode fehlt oder ist ungültig. Bitte im Spiel neu auf «Mit Portal verbinden» drücken.')));
    clear(main).append(header(T('Spiel verbinden'), null), box);
  }

  async function matchesCard(main) {
    let m; try { m = await api('GET', 'matches'); } catch (e) { return; }
    const mmss = (sec) => Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
    main.append(h('div', { class: 'card', style: 'margin-top:16px' }, h('h2', {}, T('Partien (Zahlen aus dem Spiel)')),
      !m.count ? h('p', { class: 'muted' }, T('Noch keine Partiedaten. Sobald Tester mit einem verbundenen Spiel Partien beenden, erscheinen hier Dauer, Sieger und gebaute Einheiten.'))
        : [h('p', { class: 'muted small csub' }, m.count + (m.count === 1 ? T(' Partie') : T(' Partien')) + T(' · mittlere Dauer ') + mmss(m.avg_duration) + T(' Min.')),
          h('div', { class: 'grid g2' },
            h('div', {}, h('h3', {}, T('Siegquote je Rasse')), hbars(Object.entries(m.races).map(([k, r]) => ({ label: k, sub: r.wins + T(' von ') + r.games, n: Math.round((r.wins / r.games) * 100) })), (n) => n + ' %', T('Noch keine Rassen-Daten.'))),
            h('div', {}, h('h3', {}, T('Meistgebaute Einheiten')), hbars(m.units.map(([k, n]) => ({ label: k, n })), null, T('Noch keine Einheiten-Daten.')))),
          h('details', { class: 'dtable' }, h('summary', {}, T('Letzte Partien')), dataTable(['Wann', T('Spieler'), T('Build'), T('Karte'), T('Rasse'), T('Ergebnis'), T('Dauer')],
            m.recent.map((r) => [fmtDate(r.created_at), r.player || '–', r.build || '–', r.map || '–', r.race || '–', r.result || r.winner || '–', mmss(r.duration)])))]));
  }

  // ------------------------------------------------------------ Aufgaben des Projektleiters
  // Entscheide, Prüfpunkte und Fragen an einem Ort: Auswahl anklicken oder abhaken, Claude übernimmt es beim nächsten Abgleich.
  const TASK_KIND = { entscheid: [T('Entscheid'), 'hot'], pruefen: [T('Bitte prüfen'), 'cy'], frage: [T('Frage'), 'warn'] };
  let taskTab = 'offen', taskArea = '';
  // Bereich einer Aufgabe: der Teil der Gruppe vor dem Gedankenstrich («Story – Konzern» gehört zu «Story»).
  const areaOf = (t) => (t.grp || T('Allgemein')).split(' – ')[0];
  const storyHintText = () => (bell.story === 1 ? T('1 Story-Aufgabe wartet auf dich') : bell.story + T(' Story-Aufgaben warten auf dich'));
  async function tasksView(main, parts) {
    if (parts && parts[0]) { taskArea = parts[0] === 'story' ? T('Story') : ''; history.replaceState(null, '', '#/aufgaben'); }
    const tasks = (await api('GET', 'tasks')).tasks;
    const reload = async () => { await tasksView(main); loadBell(); };
    const save = async (t, body, okText) => { if (await run(() => api('PATCH', 'tasks/' + t.id, body), okText)) await reload(); };
    const editForm = (t) => {
      const title = h('input', { value: t ? t.title : '', maxlength: 160 }), body = h('textarea', { value: t ? t.body : '', style: 'min-height:80px' });
      const grp = h('input', { value: t ? t.grp : '', maxlength: 60, placeholder: T('z. B. Spielregeln') }), link = h('input', { value: t ? t.link : '', placeholder: '#/bugs/56' });
      const kind = select(Object.entries(TASK_KIND).map(([k, v]) => [k, v[0]]), t ? t.kind : 'entscheid');
      const opts = h('input', { value: t ? t.options.join(' | ') : '', placeholder: T('Ja | Nein | Später') });
      const box = h('div', { class: 'card stack task-edit' }, h('h2', {}, t ? T('Aufgabe bearbeiten') : T('Neue Aufgabe')),
        field(T('Titel'), title), field(T('Beschreibung'), body), h('div', { class: 'grid g2' }, field(T('Gruppe'), grp), field(T('Art'), kind)),
        field(T('Auswahl'), opts, T('Mögliche Antworten, getrennt mit |. Leer lassen für eine freie Antwort.')), field(T('Link'), link, T('Seite im Portal (#/…) oder Adresse mit https://')),
        h('div', { class: 'row' }, btn(T('Speichern'), async () => {
          const data = { title: title.value, body: body.value, grp: grp.value, kind: kind.value, link: link.value.trim(), options: opts.value.split('|').map((x) => x.trim()).filter(Boolean) };
          if (await run(() => (t ? api('PATCH', 'tasks/' + t.id, data) : api('POST', 'tasks', data)), T('Gespeichert.'))) await reload();
        }, 'primary'), btn(T('Abbrechen'), () => box.remove(), 'ghost'),
        t ? btn(T('Löschen'), async () => { if (confirm(T('Aufgabe «') + t.title + T('» löschen?')) && await run(() => api('DELETE', 'tasks/' + t.id))) await reload(); }, 'ghost danger') : null));
      return box;
    };
    const card = (t) => {
      const done = t.status === 'erledigt', [kindLabel, kindCls] = TASK_KIND[t.kind] || TASK_KIND.entscheid;
      let choice = t.answer || '';
      const note = h('textarea', { value: t.note || '', placeholder: t.options.length || t.kind === 'pruefen' ? T('Bemerkung (freiwillig)') : T('Deine Antwort'), class: 'task-note' });
      const optBox = h('div', { class: 'task-opts' });
      const drawOpts = () => add(clear(optBox), t.options.map((o) => btn(o, () => { choice = choice === o ? '' : o; drawOpts(); }, 'task-opt' + (choice === o ? ' on' : ''))));
      drawOpts();
      const check = h('input', { type: 'checkbox', checked: done, title: done ? T('Wieder öffnen') : T('Als erledigt abhaken'),
        onchange: () => save(t, done ? { status: 'offen' } : { status: 'erledigt', answer: choice, note: note.value }, done ? T('Wieder offen.') : T('Erledigt.')) });
      const holder = h('div', {});
      return h('div', { class: 'card task' + (done ? ' done' : '') },
        h('div', { class: 'task-head' }, h('label', { class: 'task-check' }, check), h('div', { class: 'task-title' }, h('b', {}, t.title),
          h('div', { class: 'row task-meta' }, badge(kindLabel, kindCls),
            t.link ? h('a', { href: t.link, target: t.link.startsWith('#/') ? null : '_blank', rel: 'noopener', class: 'task-link' }, T('Öffnen →')) : null,
            done && t.processed_at ? badge(T('✓ Von Claude übernommen'), 'good') : done ? badge(T('Wartet auf Claude'), '') : null)),
          btn('✎', () => { if (!holder.firstChild) holder.append(editForm(t)); }, 'ghost small')),
        t.body ? h('div', { class: 'doc task-body' }, t.body.split(/\n[ \t]*\n+/).filter((b) => b.trim()).map((b) => renderBlock(b.trim()))) : null,
        done
          ? h('div', { class: 'task-answer' }, t.answer ? h('p', {}, h('b', {}, T('Entscheid: ')), t.answer) : null, t.note ? h('p', {}, h('b', {}, T('Bemerkung: ')), t.note) : null,
            h('p', { class: 'muted small' }, T('Erledigt ') + fmtDate(t.done_at) + (t.done_name ? T(' von ') + t.done_name : '')))
          : [t.options.length ? optBox : null, note,
            h('div', { class: 'row' }, btn(t.kind === 'pruefen' ? T('Geprüft, erledigt') : T('Entscheid speichern'), () => {
              if (t.options.length && !choice && !note.value.trim()) return toast(T('Bitte eine Antwort wählen oder eine Bemerkung schreiben.'), true);
              if (!t.options.length && t.kind !== 'pruefen' && !note.value.trim()) return toast(T('Bitte eine Antwort schreiben.'), true);
              save(t, { status: 'erledigt', answer: choice, note: note.value }, T('Gespeichert. Claude übernimmt es beim nächsten Abgleich.'));
            }, 'primary'))],
        holder);
    };
    const areas = [...new Set(tasks.map(areaOf))];
    if (taskArea && !areas.includes(taskArea)) taskArea = '';
    const inArea = tasks.filter((t) => !taskArea || areaOf(t) === taskArea);
    const open = inArea.filter((t) => t.status !== 'erledigt'), done = inArea.filter((t) => t.status === 'erledigt');
    const list = taskTab === 'offen' ? open : done.slice().sort((a, b) => (b.done_at || '').localeCompare(a.done_at || ''));
    const openIn = (a) => tasks.filter((t) => t.status !== 'erledigt' && (!a || areaOf(t) === a)).length;
    const groups = [];
    for (const t of list) { const g = t.grp || T('Allgemein'); let e = groups.find((x) => x[0] === g); if (!e) groups.push(e = [g, []]); e[1].push(t); }
    const newHolder = h('div', {});
    add(clear(main), [
      header(T('Aufgaben'), T('Was auf deinen Entscheid wartet. Antwort anklicken oder abhaken; Claude liest es beim nächsten Abgleich und führt Leistungsheft, Bugs und Ideen nach.'),
        btn(T('Neue Aufgabe'), () => { if (!newHolder.firstChild) newHolder.append(editForm(null)); }, 'primary')),
      h('div', { class: 'seg', style: 'margin-bottom:14px' },
        btn(T('Offen (') + open.length + ')', () => { taskTab = 'offen'; tasksView(main); }, taskTab === 'offen' ? 'on' : ''),
        btn(T('Erledigt (') + done.length + ')', () => { taskTab = 'erledigt'; tasksView(main); }, taskTab === 'erledigt' ? 'on' : '')),
      areas.length > 1 ? h('div', { class: 'task-areas' }, [['', T('Alle')], ...areas.map((a) => [a, T(a)])].map(([a, label]) =>
        btn(label + ' (' + openIn(a) + ')', () => { taskArea = a; tasksView(main); }, 'task-area' + (taskArea === a ? ' on' : '')))) : null,
      newHolder,
      list.length ? groups.map(([g, items]) => h('section', { class: 'task-grp' }, h('h2', {}, g, h('span', { class: 'muted small' }, ' · ' + items.length)), items.map(card)))
        : h('div', { class: 'card' }, h('p', { class: 'muted' }, taskTab === 'offen' ? T('Nichts offen. Alles entschieden.') : T('Noch nichts erledigt.')))]);
  }
  // Hinweis auf der Übersicht, solange Aufgaben offen sind (nur für Admins sichtbar).
  async function homeView(main, parts) {
    await dashboardView(main, parts);
    // Der aktuelle Build gehört nach oben: gleich unter die Kopfzeile, über die ganze Breite.
    const buildCard = [...main.querySelectorAll('.sc')].find((e) => e.textContent.trim().startsWith(T('Aktueller Build')));
    const top = main.querySelector('.dash');
    if (buildCard && top) { buildCard.classList.add('sc-top'); top.prepend(buildCard); }
    await lagebildCard(main);
    if (!can('aufgaben')) return;
    const hint = h('a', { href: '#/aufgaben', class: 'card taskhint', id: 'taskhint', style: bell.tasks ? '' : 'display:none' }, icon('check'),
      h('span', {}, h('b', {}, bell.tasks === 1 ? T('1 Aufgabe wartet auf dich') : bell.tasks + T(' Aufgaben warten auf dich')), h('span', { class: 'muted' }, T(' Entscheide und Prüfpunkte ansehen →'))));
    const head = main.querySelector('.head');
    if (head) head.after(hint); else main.prepend(hint);
  }

  // Auf den Story-Seiten: Hinweis auf offene Story-Aufgaben (Fragen mit Vorschlägen, die Antworten wandern ins Dossier).
  async function storyWithTasks(main, parts, book) {
    await storyView(main, parts, book);
    if (!can('aufgaben') || (book === 'story' && parts[0] === 'ideen')) return;
    const hint = h('a', { href: '#/aufgaben/story', class: 'card taskhint', id: 'storyhint', style: bell.story ? '' : 'display:none' }, icon('check'),
      h('span', {}, h('b', {}, storyHintText()), h('span', { class: 'muted' }, T(' Fragen mit Vorschlägen beantworten, Claude schreibt die Antworten ins Dossier →'))));
    const head = main.querySelector('.head');
    if (head) head.after(hint);
  }

  // ---------- Projekte (Gildwerk): Auswahl oben rechts, Seite «Projekte» mit Anlegen und Archivieren
  function projectPicker() {
    const sel = h('select', { class: 'projpick', title: T('Projekt wechseln'), 'aria-label': T('Projekt') });
    sel.addEventListener('change', () => {
      if (sel.value === '+') { sel.value = proj.cur; go('#/projekte/neu'); } else setProject(sel.value);
    });
    const fill = () => {
      const list = proj.list.filter((p) => !p.archived || p.slug === proj.cur);
      sel.replaceChildren(...list.map((p) => h('option', { value: p.slug }, p.name)), ...(isAdmin() ? [h('option', { value: '+' }, T('+ Neues Projekt …'))] : []));
      sel.value = proj.cur;
      sel.style.display = list.length > 1 || isAdmin() ? '' : 'none';
    };
    sel.style.display = 'none';
    if (proj.list) fill(); else api('GET', 'projects').then((d) => { proj.list = d.projects; fill(); }).catch(() => {});
    return sel;
  }
  const ENGINES = [['unreal', 'Unreal Engine'], ['unity', 'Unity'], ['godot', 'Godot'], ['andere', T('Andere / eigene Engine')]];
  const engineName = (e) => (ENGINES.find(([k]) => k === e) || [, e || '–'])[1];

  async function projectsView(main, parts) {
    if (parts[0] === 'neu') return newProjectView(main);
    if (parts[0] === 'start') return projectStartView(main);
    const d = await api('GET', 'projects');
    proj.list = d.projects;
    const rowOf = (p) => h('div', { class: 'card flat proj-row' + (p.archived ? ' muted' : '') },
      h('div', {}, h('b', {}, p.name), ' ', p.slug === proj.cur ? badge(T('aktiv'), 'ok') : null, p.archived ? badge(T('archiviert')) : null,
        h('div', { class: 'muted small' }, T('Kurzname: ') + p.slug + ' · ' + T('Engine: ') + engineName(p.engine))),
      h('div', { class: 'row' },
        p.slug !== proj.cur ? btn(T('Öffnen'), () => setProject(p.slug)) : null,
        p.slug !== 'main' ? btn(p.archived ? T('Zurückholen') : T('Archivieren'), () => run(async () => { await api('PATCH', 'projects/' + p.slug, { archived: !p.archived }); render(); })) : null));
    clear(main).append(
      header(T('Projekte'), T('Jedes Projekt hat eigene Bugs, Ideen, Builds, Agenten und Aufträge. Konten und Team gelten für alle Projekte.'),
        h('a', { class: 'btn primary', href: '#/projekte/neu' }, T('Neues Projekt'))),
      h('div', { class: 'stack' }, d.projects.map(rowOf)));
  }
  // Einrichtungsassistent nach dem Anlegen: Agenten, Anbindung, Anweisungsdateien, Team. Jeder Schritt lässt sich überspringen.
  async function projectStartView(main) {
    const [ag, b] = await Promise.all([api('GET', 'agents'), api('GET', 'branding')]);
    const done = (k) => { try { return localStorage.getItem('gw-start-' + proj.cur + '-' + k) === '1'; } catch (e) { return false; } };
    const mark = (k) => { try { localStorage.setItem('gw-start-' + proj.cur + '-' + k, '1'); } catch (e) { /* privat */ } };
    const step = (n, k, title, text, ...actions) => h('div', { class: 'card gw-step' + (done(k) ? ' done' : '') },
      h('div', { class: 'gw-stepn' }, done(k) ? '✓' : String(n)), h('div', { class: 'stack' }, h('h2', {}, title), h('p', { class: 'muted' }, text), h('div', { class: 'row' }, actions)));
    if (ag.agents.length) mark('agenten');
    clear(main).append(header(T('Projekt einrichten: ') + b.name, T('Vier kurze Schritte. Du kannst jeden später nachholen; alles findest du auch im Menü unter «Agenten».')),
      step(1, 'agenten', T('KI-Team zusammenstellen'), T('Der Chef-Generator legt einen Chef-Agenten und Agenten für Entwicklung, Test und Prüfung an, jeweils mit Grundanweisung.'),
        ag.agents.length ? badge(T('erledigt'), 'ok') : btn(T('Standard-Team anlegen'), () => run(async () => { await api('POST', 'agents/generate', {}); mark('agenten'); render(); }), 'primary'),
        h('a', { class: 'btn', href: '#/agenten' }, T('Selbst zusammenstellen'))),
      step(2, 'anbindung', T('Spiel anbinden'), T('Erzeuge einen Schlüssel und gib den fertigen Prompt deinem KI-Werkzeug: Es baut die Meldefunktion (F8: Bug oder Idee mit Bildschirmfoto) in dein Spiel ein.'),
        h('a', { class: 'btn primary', href: '#/anbindung', onclick: () => mark('anbindung') }, T('Zur Anbindung'))),
      step(3, 'dateien', T('Anweisungsdateien ins Repo legen'), T('CLAUDE.md und AGENTS.md sagen jedem Agenten, wie er mit dem Portal arbeitet. Lege sie ins Hauptverzeichnis deines Spiel-Repos.'),
        btn(T('CLAUDE.md herunterladen'), () => run(async () => { saveFile('CLAUDE.md', (await api('GET', 'agents/files')).claude_md); mark('dateien'); render(); }), 'primary'),
        btn(T('AGENTS.md herunterladen'), () => run(async () => { saveFile('AGENTS.md', (await api('GET', 'agents/files')).agents_md); mark('dateien'); render(); }))),
      step(4, 'team', T('Team einladen'), T('Konten gelten für alle Projekte. Lade Mitspieler, Tester und Entwickler über die Seite Team ein und gib ihnen die passenden Seiten frei.'),
        h('a', { class: 'btn primary', href: '#/team', onclick: () => mark('team') }, T('Zum Team'))),
      h('div', { class: 'row' }, h('a', { class: 'btn', href: '#/' }, T('Fertig, zur Übersicht'))));
  }
  // Neues Projekt: Name und Engine; der Assistent führt danach durch Anbindung, Agenten und Anweisungsdateien.
  async function newProjectView(main) {
    const name = h('input', { type: 'text', maxlength: 60, placeholder: T('z. B. Mein Weltraumspiel'), required: true });
    const engine = select(ENGINES, 'unreal');
    const form = h('form', { class: 'card stack', onsubmit: (e) => { e.preventDefault(); run(async () => {
      const r = await api('POST', 'projects', { name: name.value.trim(), engine: engine.value });
      proj.list = null; setProject(r.slug, true); location.hash = '#/projekte/start'; location.reload();
    }); } },
      field(T('Name des Projekts'), name), field(T('Engine'), engine, T('Bestimmt, welches Beispiel für die Spielanbindung du bekommst.')),
      h('div', { class: 'row' }, h('button', { type: 'submit', class: 'primary' }, T('Projekt anlegen')), h('a', { class: 'btn', href: '#/projekte' }, T('Abbrechen'))));
    clear(main).append(header(T('Neues Projekt')), form);
    name.focus();
  }
  // ---------- Gildwerk: Hilfen
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); toast(T('Kopiert.')); }
    catch (e) { const ta = h('textarea', {}, text); document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); toast(T('Kopiert.')); }
  }
  function saveFile(name, text) {
    const a = h('a', { href: URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' })), download: name });
    document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  const codeBox = (text) => h('pre', { class: 'gw-code' }, text);
  const JOB_ST = { offen: T('Offen'), in_arbeit: T('In Arbeit'), pruefen: T('Prüfen'), erledigt: T('Erledigt'), abgebrochen: T('Abgebrochen') };
  const JOB_PR = { hoch: T('hoch'), normal: T('normal'), niedrig: T('niedrig') };
  const jobBadge = (s) => badge(JOB_ST[s] || s, { offen: '', in_arbeit: 'cy', pruefen: 'warn', erledigt: 'ok', abgebrochen: 'muted' }[s] || '');

  // ---------- Agenten und Rollen: Chef-Generator, Agenten, Grundsätze, Projektwissen, Anweisungsdateien
  async function agentsView(main) {
    const d = await api('GET', 'agents');
    const roleOpts = Object.entries(d.templates).map(([k, v]) => [k, T(v.label)]);
    const provOpts = Object.entries(d.providers).map(([k, v]) => [k, T(v)]);
    // Chef-Generator
    const picks = roleOpts.map(([k, label]) => { const c = h('input', { type: 'checkbox', checked: ['chef', 'entwickler', 'tester', 'pruefer'].includes(k) }); return [k, h('label', { class: 'gw-chk' }, c, ' ', label), c]; });
    const genProv = select(provOpts, 'claude-code');
    const gen = h('div', { class: 'card stack' }, h('h2', {}, T('Team zusammenstellen (Chef-Generator)')),
      h('p', { class: 'muted' }, T('Wähle die Rollen. Der Generator legt je Rolle einen Agenten mit passender Grundanweisung an; der Chef-Agent verteilt danach die Arbeit über das Auftragsbrett.')),
      h('div', { class: 'gw-chks' }, picks.map((p) => p[1])), field(T('Werkzeug'), genProv),
      h('div', { class: 'row' }, btn(T('Agenten anlegen'), () => run(async () => {
        const r = await api('POST', 'agents/generate', { roles: picks.filter((p) => p[2].checked).map((p) => p[0]), provider: genProv.value });
        toast(r.created.length ? T('Angelegt: ') + r.created.join(', ') : T('Diese Rollen gibt es schon.')); render();
      }), 'primary')));
    // Liste der Agenten
    const agentCard = (a) => {
      const name = h('input', { type: 'text', value: a.name, maxlength: 60 });
      const role = h('input', { type: 'text', value: a.role, maxlength: 30 });
      const prov = select(provOpts, a.provider);
      const model = h('input', { type: 'text', value: a.model, maxlength: 80, placeholder: T('z. B. claude-opus-5-5, gpt-6, llama4') });
      const instr = h('textarea', { rows: 6 }, a.instructions);
      return h('details', { class: 'card flat gw-agent' + (a.active ? '' : ' muted') },
        h('summary', {}, h('b', {}, a.name), ' · ', T((d.templates[a.role] || {}).label || a.role), ' · ', T(d.providers[a.provider] || a.provider),
          a.active ? null : [' ', badge(T('pausiert'))], a.last_seen ? h('span', { class: 'muted small' }, ' · ' + T('zuletzt aktiv ') + fmtDate(a.last_seen)) : null),
        h('div', { class: 'stack' }, h('div', { class: 'gw-grid' }, field(T('Name'), name), field(T('Rolle'), role), field(T('Werkzeug'), prov), field(T('Modell'), model)),
          field(T('Anweisungen für diese Rolle'), instr),
          h('div', { class: 'row' },
            btn(T('Speichern'), () => run(async () => { await api('PATCH', 'agents/' + a.id, { name: name.value, role: role.value, provider: prov.value, model: model.value, instructions: instr.value }); render(); }, T('Gespeichert.')), 'primary'),
            btn(a.active ? T('Pausieren') : T('Aktivieren'), () => run(async () => { await api('PATCH', 'agents/' + a.id, { active: !a.active }); render(); })),
            btn(T('Löschen'), () => { if (confirm(T('Agent löschen?'))) run(async () => { await api('DELETE', 'agents/' + a.id); render(); }); }, 'danger'))));
    };
    const newName = h('input', { type: 'text', maxlength: 60, placeholder: T('Name') });
    const newRole = select(roleOpts, 'entwickler');
    const newProv = select(provOpts, 'claude-code');
    const addOne = h('div', { class: 'row gw-add' }, newName, newRole, newProv, btn(T('Agent hinzufügen'), () => run(async () => {
      await api('POST', 'agents', { name: newName.value.trim(), role: newRole.value, provider: newProv.value }); render();
    })));
    // Grundsätze und Projektwissen
    const rules = h('textarea', { rows: 6, placeholder: T('z. B. Kein Code ohne Test. Texte im Spiel immer zweisprachig. Keine Zugangsdaten ins Repo.') }, d.rules);
    const know = h('textarea', { rows: 6, placeholder: T('Was Agenten über das Projekt wissen sollen. Agenten ergänzen es selbst über api/agents/memory.') }, d.knowledge);
    const settings = h('div', { class: 'card stack' }, h('h2', {}, T('Grundsätze und Projektwissen')),
      field(T('Grundsätze (gelten für alle Agenten)'), rules), field(T('Projektwissen (Gedächtnis)'), know, T('Agenten hängen hier Gelerntes an; du kannst es kürzen und ordnen.')),
      h('div', { class: 'row' }, btn(T('Speichern'), () => run(() => api('PATCH', 'agents/settings', { rules: rules.value, knowledge: know.value }), T('Gespeichert.')), 'primary')));
    // Anweisungsdateien
    const files = h('div', { class: 'card stack' }, h('h2', {}, T('Anweisungsdateien')),
      h('p', { class: 'muted' }, T('CLAUDE.md (Claude Code) und AGENTS.md (Codex und andere Agenten) entstehen aus Projekt, Rollen, Grundsätzen und Projektwissen. Lege sie ins Hauptverzeichnis deines Spiel-Repos und erzeuge sie neu, wenn sich hier etwas ändert.')),
      h('div', { class: 'row' },
        btn(T('CLAUDE.md herunterladen'), () => run(async () => saveFile('CLAUDE.md', (await api('GET', 'agents/files')).claude_md)), 'primary'),
        btn(T('AGENTS.md herunterladen'), () => run(async () => saveFile('AGENTS.md', (await api('GET', 'agents/files')).agents_md))),
        btn(T('Vorschau'), () => run(async () => { const f = await api('GET', 'agents/files'); prev.replaceChildren(codeBox(f.claude_md)); }))),
      h('div', { id: 'gw-prev' }));
    const prev = files.querySelector('#gw-prev');
    clear(main).append(header(T('Agenten und Rollen'), T('Wer arbeitet am Projekt mit, mit welchem Werkzeug und nach welchen Regeln.'), h('a', { class: 'btn', href: '#/auftraege' }, T('Zum Auftragsbrett'))),
      ...[d.agents.length ? null : gen,
      h('div', { class: 'stack' }, h('h2', {}, T('Agenten')), d.agents.length ? d.agents.map(agentCard) : h('div', { class: 'empty' }, T('Noch keine Agenten.')), addOne),
      d.agents.length ? gen : null, settings, files].filter(Boolean));
  }

  // ---------- Auftragsbrett: Menschen und Chef-Agent legen Aufträge an, Agenten holen sie sich ab
  async function jobsView(main, parts) {
    if (parts[0] === 'neu') return jobForm(main);
    if (parts[0]) return jobView(main, +parts[0]);
    const filter = { status: sessionStorage.getItem('gw-jobst') || '' };
    const d = await api('GET', 'jobs');
    const cols = ['offen', 'in_arbeit', 'pruefen', 'erledigt'];
    const card = (j) => h('a', { class: 'card flat gw-job', href: '#/auftraege/' + j.id },
      h('b', {}, '#' + j.id + ' ' + j.title),
      h('div', { class: 'muted small' }, [j.role ? (d.roles[j.role] ? T(d.roles[j.role]) : j.role) : T('alle Rollen'), j.priority !== 'normal' ? T('Priorität ') + JOB_PR[j.priority] : null, j.worker || j.agent_name].filter(Boolean).join(' · ')));
    const board = h('div', { class: 'gw-board' }, cols.map((c) => {
      const list = d.jobs.filter((j) => j.status === c);
      return h('div', { class: 'gw-col' }, h('div', { class: 'gw-colh' }, JOB_ST[c], h('span', { class: 'muted' }, ' ' + list.length)), (c === 'erledigt' ? list.slice(0, 15) : list).map(card));
    }));
    void filter;
    clear(main).append(header(T('Auftragsbrett'), T('Aufträge für Agenten und Menschen. Agenten holen sich mit der Chef-CLI oder über die KI-Anbindung den nächsten offenen Auftrag ihrer Rolle.'),
      h('a', { class: 'btn primary', href: '#/auftraege/neu' }, T('Neuer Auftrag'))), board);
  }
  async function jobForm(main, job) {
    const d = await api('GET', 'agents');
    const title = h('input', { type: 'text', maxlength: 160, required: true, value: job ? job.title : '' });
    const body = h('textarea', { rows: 8, placeholder: T('Was soll erreicht werden? Woran erkennt man, dass es fertig ist?') }, job ? job.body : '');
    const role = select([['', T('alle Rollen')], ...Object.entries(d.templates).map(([k, v]) => [k, T(v.label)])], job ? job.role : 'entwickler');
    const prio = select(Object.entries(JOB_PR), job ? job.priority : 'normal');
    const form = h('form', { class: 'card stack', onsubmit: (e) => { e.preventDefault(); run(async () => {
      const b = { title: title.value.trim(), body: body.value, role: role.value, priority: prio.value };
      const r = job ? await api('PATCH', 'jobs/' + job.id, b) : await api('POST', 'jobs', b);
      go('#/auftraege/' + (job ? job.id : r.id));
    }); } }, field(T('Titel'), title), field(T('Beschreibung'), body), h('div', { class: 'gw-grid' }, field(T('Rolle'), role), field(T('Priorität'), prio)),
      h('div', { class: 'row' }, h('button', { type: 'submit', class: 'primary' }, job ? T('Speichern') : T('Auftrag anlegen')), h('a', { class: 'btn', href: job ? '#/auftraege/' + job.id : '#/auftraege' }, T('Abbrechen'))));
    clear(main).append(header(job ? T('Auftrag bearbeiten') : T('Neuer Auftrag')), form);
  }
  async function jobView(main, id) {
    const { job: j } = await api('GET', 'jobs/' + id);
    if (location.hash.endsWith('/bearbeiten')) return jobForm(main, j);
    const setSt = (s) => run(async () => { await api('PATCH', 'jobs/' + id, { status: s }); render(); });
    const note = h('textarea', { rows: 3, placeholder: T('Ergebnis, Rückfrage oder Hinweis …') });
    clear(main).append(
      header('#' + j.id + ' ' + j.title, null, h('a', { class: 'btn', href: '#/auftraege' }, T('← Auftragsbrett')), h('a', { class: 'btn', href: '#/auftraege/' + id + '/bearbeiten' }, T('Bearbeiten')),
        isAdmin() ? btn(T('Löschen'), () => { if (confirm(T('Auftrag löschen?'))) run(async () => { await api('DELETE', 'jobs/' + id); go('#/auftraege'); }); }, 'danger') : null),
      h('div', { class: 'gw-two' },
        h('div', { class: 'stack' },
          h('div', { class: 'card' }, j.body ? h('div', { class: 'gw-pre' }, j.body) : h('span', { class: 'muted' }, T('Keine Beschreibung.'))),
          h('div', { class: 'card stack' }, h('h2', {}, T('Ergebnis und Verlauf')), j.result ? h('div', { class: 'gw-pre' }, j.result) : h('span', { class: 'muted' }, T('Noch nichts gemeldet.')),
            note, h('div', { class: 'row' }, btn(T('Hinzufügen'), () => run(async () => { await api('POST', 'jobs/' + id + '/done', { status: j.status, result: note.value }); render(); }))))),
        h('div', { class: 'card stack' },
          sideRow('flag', T('Status'), jobBadge(j.status)), sideRow('bars', T('Priorität'), JOB_PR[j.priority]), sideRow('team', T('Rolle'), j.role || T('alle Rollen')),
          sideRow('user', T('Bearbeitet von'), j.worker || null), sideRow('user', T('Erstellt von'), j.creator || null), sideRow('log', T('Erstellt'), fmtDate(j.created_at)),
          j.ref ? sideRow('globe', T('Bezug'), h('a', { href: j.ref }, j.ref.replace('#/', ''))) : null,
          h('div', { class: 'row' }, Object.keys(JOB_ST).filter((s) => s !== j.status).map((s) => btn(JOB_ST[s], () => setSt(s), 'small'))))));
  }

  // ---------- Anbindung: Spiel ans Portal (Engine-Beispiel, Prompt, Schlüssel) und KI-Agenten (MCP, Chef-CLI)
  async function connectView(main) {
    const d = await api('GET', 'integration');
    let key = '';
    const engine = select([['unreal', 'Unreal Engine'], ['unity', 'Unity'], ['godot', 'Godot'], ['other', T('Andere / eigene Engine')]], d.engine || 'unreal');
    const promptBox = h('div');
    const fillKey = (t) => (key ? t.replace(/<API_KEY>/g, key) : t);
    const draw = () => {
      const p = fillKey(d.prompts[engine.value] || d.prompts.other || '');
      promptBox.replaceChildren(
        h('p', {}, T('Gib diesen Auftrag deinem KI-Werkzeug (Claude Code, Codex …) im Ordner deines Spiels. Es baut die Meldefunktion selbst ein.')),
        codeBox(p), h('div', { class: 'row' }, btn(T('Prompt kopieren'), () => copyText(p), 'primary'),
          d.engines.includes(engine.value) ? h('a', { class: 'btn', href: 'api/integration/' + engine.value + '.zip' }, T('Beispielcode herunterladen')) : null));
    };
    engine.addEventListener('change', () => { draw(); if (isAdmin()) api('PATCH', 'agents/settings', { engine: engine.value }).catch(() => {}); });
    const keyOut = h('div');
    const keyBtn = isAdmin() ? btn(T('Schlüssel für dieses Projekt erzeugen'), () => run(async () => {
      key = (await api('POST', 'integration/key', { scope: 'game', name: T('Spiel') })).key;
      keyOut.replaceChildren(h('p', { class: 'warn-box' }, T('Der Schlüssel wird nur jetzt angezeigt und steht schon im Prompt unten. Er darf nur Meldungen schicken, weil er im Spiel steckt. Lege ihn nie ins Repo.')), codeBox(key));
      draw();
    }), 'primary') : null;
    const agentOut = h('div');
    const agentBtn = isAdmin() ? btn(T('Schlüssel für Agenten erzeugen'), () => run(async () => {
      const k = (await api('POST', 'integration/key', { scope: 'agent', name: T('Agenten') })).key;
      agentOut.replaceChildren(h('p', { class: 'warn-box' }, T('Nur jetzt sichtbar. Dieser Schlüssel hat deine Rechte in diesem Projekt: nur in Umgebungsvariablen oder der Einstellung des KI-Werkzeugs ablegen, nie ins Repo oder ins Spiel.')), codeBox(k));
    })) : null;
    const test = 'curl.exe -X POST "' + d.portal + '/api/game/report" -H "X-Api-Key: <API_KEY>" -H "Content-Type: application/json" --data "{\\"title\\": \\"Testmeldung\\", \\"want\\": \\"idea\\"}"';
    draw();
    clear(main).append(header(T('Anbindung'), T('Spiel und KI-Agenten mit diesem Projekt verbinden.')),
      h('div', { class: 'card stack' }, h('h2', {}, T('1. Spielschlüssel')), h('p', { class: 'muted' }, T('Das Spiel meldet sich mit einem Schlüssel, der nur Bugs und Ideen an dieses Projekt schicken darf. Spieler können ihr Spiel auch selbst verbinden (F8 › «Mit Portal verbinden»); dann braucht es keinen gemeinsamen Schlüssel.')), keyBtn, keyOut),
      h('div', { class: 'card stack' }, h('h2', {}, T('2. Meldungen aus dem Spiel')), field(T('Engine'), engine), promptBox,
        h('details', {}, h('summary', {}, T('Von Hand testen (PowerShell)')), codeBox(test))),
      h('div', { class: 'card stack' }, h('h2', {}, T('3. KI-Agenten')),
        h('p', { class: 'muted' }, T('Agenten brauchen einen eigenen Schlüssel (nicht den Spielschlüssel).')), agentBtn, agentOut,
        h('p', {}, T('KI-Werkzeuge mit MCP (Claude Code, Claude Desktop, ChatGPT, Gemini) verbinden sich mit dieser Adresse und dem Schlüssel:')), codeBox(d.mcp),
        h('p', {}, T('Claude Code im Ordner des Spiels:')), codeBox('claude mcp add --transport http gildwerk ' + d.mcp + ' --header "X-Api-Key: <API_KEY>"' + (d.project !== 'main' ? ' --header "X-K9-Project: ' + d.project + '"' : '')),
        h('p', {}, T('Chef-CLI (Python, ohne Zusatzpakete) aus dem Gildwerk-Ordner tools: Aufträge holen, abschliessen, Agenten laufen lassen.')),
        codeBox('$env:GILDWERK_URL = "' + d.portal + '"\n$env:GILDWERK_KEY = "<API_KEY>"' + (d.project !== 'main' ? '\n$env:GILDWERK_PROJECT = "' + d.project + '"' : '') + '\npython gildwerk.py status\npython gildwerk.py claim --role entwickler\npython gildwerk.py run --role entwickler --cmd "claude -p"'),
        h('div', { class: 'row' }, h('a', { class: 'btn', href: '#/agenten' }, T('Agenten und Anweisungsdateien →')))));
  }

  // ---------- Lagebild auf der Übersicht
  async function lagebildCard(main) {
    let d;
    if (!can('bugs') && !can('ideen')) return;
    try { d = await api('GET', 'lagebild'); } catch (e) { return; }
    const tile = (n, label, href, cls) => h('a', { class: 'gw-tile ' + (cls || ''), href }, h('b', {}, String(n)), h('span', {}, label));
    const card = h('div', { class: 'card gw-lage' }, h('h2', {}, T('Lagebild')),
      h('div', { class: 'gw-tiles' },
        tile(d.bugs.open, T('offene Bugs'), '#/bugs', d.bugs.blocker ? 'bad' : ''), tile(d.bugs.blocker, T('davon dringend'), '#/bugs', d.bugs.blocker ? 'bad' : ''),
        tile(d.bugs.new_week, T('neue Bugs (7 Tage)'), '#/bugs'), tile(d.ideas.open, T('offene Ideen'), '#/ideen'),
        can('auftraege') ? tile(d.jobs.offen, T('Aufträge offen'), '#/auftraege') : null, can('auftraege') ? tile(d.jobs.in_arbeit, T('in Arbeit'), '#/auftraege') : null,
        can('auftraege') ? tile(d.jobs.pruefen, T('zu prüfen'), '#/auftraege', d.jobs.pruefen ? 'warn' : '') : null, tile(d.agents, T('aktive Agenten'), '#/agenten')),
      d.bugs.top.length ? h('div', { class: 'small' }, h('b', {}, T('Dringendste Bugs: ')), d.bugs.top.slice(0, 3).map((b, i) => [i ? ' · ' : '', h('a', { href: '#/bugs/' + b.id }, '#' + b.id + ' ' + b.title)])) : null);
    const head = main.querySelector('.head');
    if (head) head.after(card); else main.prepend(card);
  }
  const VIEWS = { projekte: projectsView, agenten: agentsView, auftraege: jobsView, anbindung: connectView, aufgaben: tasksView, test: playtestView, verbinden: linkGameView, '': homeView, cockpit: async (m, p) => { await cockpitView(m, p); await matchesCard(m); }, assets: assetsView, bugs: bugsView, ideen: ideasView, story: (m, p) => storyWithTasks(m, p, 'story'), welt: (m, p) => storyWithTasks(m, p, 'welt'), builds: buildsView, changelog: (m, p) => notesView(m, p, 'changelog'), uebergaben: (m, p) => notesView(m, p, 'uebergaben'), testberichte: (m, p) => notesView(m, p, 'testberichte'), leistungsheft: (m, p) => notesView(m, p, 'leistungsheft'), team: teamView, konto: accountView, chat: chatView, umfragen: pollsView };

  // ------------------------------------------------------------ Start

  window.addEventListener('hashchange', render);
  (async () => {
    try { applyBrand(await api('GET', 'branding')); } catch (e) { applyBrand(); }
    try { state.user = (await api('GET', 'me')).user; } catch (e) { state.user = null; }
    render();
  })();
})();

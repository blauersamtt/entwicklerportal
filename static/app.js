// Gildwerk (Oberflaeche). Reines JavaScript ohne Bauschritt. made by zerokool.ch
// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';

  const $app = document.getElementById('app');
  const state = { user: null };
  // Erscheinungsbild (Name, Untertitel, Logo, Akzentfarbe): kommt vom Server (api/branding), der Admin stellt es ein.
  const brand = { name: 'Gildwerk', subtitle: 'Gildwerk', accent: '', login_text: '', logo: '', setup: false };
  const wizard = { step: 0 };

  // <gw-wiki> ---------- Hilfe: Seite im Portal -> Artikel im Wiki (DE und EN haben dieselben Dateinamen).
  // Neue Seite im Portal? Hier eintragen und den Artikel unter docs/wiki/de|en anlegen (tools/wiki_check.py prueft das).
  const GW_WIKI_DEFAULT = 'https://wikigw.zerokool.ch';
  const GW_WIKI_MAP = {
    // <gw-wiki:map>
    '': 'uebersicht',
    'cockpit': 'cockpit',
    'statistik': 'statistik',
    'braingraph': 'braingraph',
    'sperren': 'sperren',
    'statistik/team': 'statistik-team',
    'statistik/ki': 'ki-nutzung',
    'statistik/spiel': 'spielzeit-messen',
    'statistik/ausgaben': 'ausgaben-budget',
    'statistik/agenten': 'ki-nutzung#agenten',
    'leistungsheft': 'leistungsheft',
    'aufgaben': 'aufgaben',
    'bugs': 'bugs',
    'ideen': 'ideen',
    'gesamtbild': 'gesamtbild',
    'story': 'story',
    'story/ideen': 'story-ideen',
    'storybauer': 'storybauer',
    'welt': 'weltdossier',
    'builds': 'builds',
    'code': 'code',
    'code/audits': 'audits',
    'assets': 'assets',
    'assets/werkstatt': 'asset-werkstatt',  // <gw-runde4:map>
    'test': 'testplan',
    'kitest': 'ki-testspieler',
    'testrechner': 'testrechner',
    'testberichte': 'testberichte',
    'umfragen': 'umfragen',
    'memory': 'ki-memory',
    'changelog': 'changelog-uebergaben',
    'uebergaben': 'changelog-uebergaben#uebergaben',
    'chat': 'chat-erwaehnungen',
    'team': 'team',
    'team/rollen': 'teamrollen',
    'konto': 'konto-profil',
    'agenten': 'agenten',
    'agenten/uebersicht': 'agenten-uebersicht',
    'agenten/rollen': 'rollen-generator',
    'auftraege': 'auftragsbrett',
    'anbindung': 'anbindung',
    'anbindung/ki': 'anbindung#ki-zugaenge',  // <gw-kizugang:map>
    'projekte': 'projekte',
    'projekte/start': 'einrichtungs-assistent',  // <gw-runde3:map>
    'einrichten': 'erster-start#portal-assistent',
    'verbinden': 'spieler-verbinden',
    // </gw-wiki:map>
  };
  function gwWikiBase() {
    const u = String((brand && brand.wiki_url) || GW_WIKI_DEFAULT).trim().replace(/\/+$/, '');
    return /^https:\/\/[^\s"'<>]+$/.test(u) ? u : GW_WIKI_DEFAULT;
  }
  // Adresse der passenden Hilfe zur Seite (path wie «bugs/12» oder «code/audits») in der aktuellen Sprache.
  function gwHelpUrl(path) {
    const parts = String(path == null ? (location.hash || '').replace(/^#\/?/, '') : path).split('?')[0].split('/').filter(Boolean);
    let slug = 'willkommen';
    for (let n = Math.min(parts.length, 2); n >= 0; n--) {
      const key = parts.slice(0, n).join('/');
      if (Object.prototype.hasOwnProperty.call(GW_WIKI_MAP, key)) { slug = GW_WIKI_MAP[key]; break; }
    }
    const lang = (window.k9Lang && k9Lang.current === 'en') ? 'en' : 'de';
    const [file, anchor] = slug.split('#');
    return gwWikiBase() + '/' + lang + '/' + file + '.html' + (anchor ? '#' + anchor : '');
  }
  function gwHelpOpen() { window.open(gwHelpUrl(), '_blank', 'noopener'); }
  function gwHelpBtn() {
    return h('a', { class: 'tb-ic tb-help', href: gwHelpUrl(), target: '_blank', rel: 'noopener', title: T('Hilfe zu dieser Seite (Wiki)'), 'aria-label': T('Hilfe'),
      onclick: (e) => { e.preventDefault(); gwHelpOpen(); } }, h('span', { 'aria-hidden': 'true', class: 'tb-help-q' }, '?'));
  }
  // </gw-wiki>

  const BUG_STATUS = { neu: T('Neu'), bestaetigt: T('Bestätigt'), in_arbeit: T('In Arbeit'), behoben: T('Behoben'), geschlossen: T('Geschlossen'), nicht_reproduzierbar: T('Nicht reproduzierbar'), duplikat: T('Duplikat') };
  const BUG_OPEN = ['neu', 'bestaetigt', 'in_arbeit'];
  const BUG_BADGE = { neu: 'hot', bestaetigt: 'warn', in_arbeit: 'cy', behoben: 'good', geschlossen: '', nicht_reproduzierbar: '', duplikat: '' };
  const SEVERITY = { blocker: T('Blocker'), hoch: T('Hoch'), mittel: T('Mittel'), niedrig: T('Niedrig') };
  const AREAS = ['Spielablauf', 'Figuren', 'Welt / Level', 'Bot / KI', 'Netzwerk', 'Oberfläche', 'Steuerung', 'Grafik', 'Ton', 'Absturz', 'Leistung', 'Sonstiges'];
  const IDEA_STATUS = { neu: T('Neu'), diskussion: T('In Diskussion'), geplant: T('Geplant'), umgesetzt: T('Umgesetzt'), abgelehnt: T('Abgelehnt'), duplikat: T('Duplikat') };
  const PAGE = 22;
  const pageOf = {};
  const IDEA_BADGE = { neu: 'hot', diskussion: 'warn', geplant: 'cy', umgesetzt: 'good', abgelehnt: '' };
  const IDEA_CATS = ['Spielablauf', 'Figuren', 'Welt / Level', 'Rassen', 'Karte', 'Story', 'Oberfläche', 'Netzwerk', 'Ton & Grafik', 'Sonstiges'];
  const ROLES = { admin: T('Admin'), member: T('Teammitglied') };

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
  // Der Vermerk führt zur passenden Stelle im Leistungsheft (Schritt, Paket oder Grundsatz), wenn die Seite freigegeben ist.
  const planTag = (x) => (!(x && x.plan) ? null : can('leistungsheft')
    ? h('a', { class: 'badge cy planlink', href: '#/leistungsheft/ref/' + encodeURIComponent(x.plan), title: T('Von Claude gelesen und eingeplant – öffnet die Stelle im Leistungsheft') }, T('✓ Gelesen · ') + x.plan + ' →')
    : h('span', { class: 'badge cy', title: T('Von Claude gelesen und eingeplant') }, T('✓ Gelesen · ') + x.plan));
  // Auswahl eines Builds: nur die drei neuesten, weiter zurück weiss niemand mehr Bescheid. Ein schon gewählter älterer bleibt wählbar.
  const lastBuilds = (list, keep) => { const s = [...list].sort((x, y) => y.id - x.id); return s.filter((b, i) => i < 3 || String(b.id) === String(keep)); };
  // Bildbetrachter für alle Anhänge und Aufgabenbilder: öffnet im Portal, ‹ › und Pfeiltasten blättern, Esc schliesst.
  function showPics(pics, at) {
    let i = at;
    const img = h('img', { alt: '' }), cap = h('figcaption', {});
    const show = (n) => { i = (n + pics.length) % pics.length; img.src = pics[i].src; cap.textContent = (pics.length > 1 ? (i + 1) + ' / ' + pics.length + (pics[i].cap ? ' · ' : '') : '') + (pics[i].cap || ''); };
    const close = () => { box.remove(); document.removeEventListener('keydown', key, true); };
    const key = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (e.key === 'ArrowRight') { e.preventDefault(); show(i + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1); }
    };
    const nav = (label, step) => (pics.length > 1 ? h('button', { type: 'button', class: 'tk-zoomnav', title: label, 'aria-label': label, onclick: (e) => { e.stopPropagation(); show(i + step); } }, icon(step < 0 ? 'chevL' : 'chevR')) : null);
    const box = h('div', { class: 'azoom tk-zoom', role: 'dialog', 'aria-label': T('Bildbetrachter'), onclick: close },
      nav(T('Vorheriges Bild'), -1), h('figure', { onclick: (e) => e.stopPropagation() }, img, cap), nav(T('Nächstes Bild'), 1),
      h('button', { type: 'button', class: 'tk-zoomx', title: T('Schliessen (Esc)'), 'aria-label': T('Schliessen (Esc)'), onclick: (e) => { e.stopPropagation(); close(); } }, '×'));
    document.addEventListener('keydown', key, true);
    document.body.append(box);
    show(at);
  }
  // Klick auf ein Vorschaubild eines Anhangs (api/files/…): im Portal zeigen statt in einem neuen Fenster, mit der ganzen Reihe.
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const link = e.target.closest ? e.target.closest('a[href^="api/files/"], a[href^="api/media/"]') : null;
    if (!link || !link.querySelector('img')) return;
    e.preventDefault();
    const all = [...(link.parentNode || document).querySelectorAll('a[href^="api/files/"], a[href^="api/media/"]')].filter((x) => x.querySelector('img'));
    showPics(all.map((x) => ({ src: x.getAttribute('href'), cap: (x.getAttribute('title') || '').split(' · ')[0] })), Math.max(0, all.indexOf(link)));
  });
  // Zeit fürs Melden: Das Portal misst, wie lange ein Meldeformular offen war; das Feld «Zeitaufwand» korrigiert den Wert.
  let reportOpened = Date.now(), reportInput = null;
  const reportMinutes = () => Math.max(1, Math.round((Date.now() - reportOpened) / 60000));
  function reportTimeField() {
    reportOpened = Date.now();
    reportInput = h('input', { type: 'number', min: '0', step: '1', placeholder: T('wird gemessen'), style: 'width:140px' });
    return h('label', { class: 'f' }, h('span', {}, T('Zeitaufwand in Minuten')), reportInput,
      h('small', {}, T('Leer lassen: Das Portal trägt die Zeit ein, die dieses Formular offen war. Oder selbst eintragen, wenn es mehr oder weniger war.')));
  }
  async function logReportTime(ref, note) {
    if (!reportInput) return;
    const typed = reportInput.value !== '' ? Number(reportInput.value) : null;
    const measured = reportMinutes(), minutes = typed != null && typed >= 0 ? typed : measured;
    reportInput = null;
    try { await api('POST', 'stats/entries', { kind: 'zeit', category: 'melden', minutes, ref, source: 'meldung', note: note + (typed != null ? ' (' + T('gemessen ') + measured + T(' Min., angegeben ') + typed + ')' : ' (' + T('gemessen') + ')') }); } catch (e) { /* Statistik darf das Melden nie aufhalten */ }
  }
  // Nummer zum Bezugnehmen: ein Klick kopiert «Bug #12» bzw. «Idee #7».
  const idChip = (kind, id) => h('button', { type: 'button', class: 'idchip', title: T('Nummer kopieren – zum Bezugnehmen'),
    onclick: async (e) => { e.stopPropagation(); try { await navigator.clipboard.writeText(kind + ' #' + id); toast(kind + ' #' + id + T(' kopiert.')); } catch (x) { toast(kind + ' #' + id); } } }, '#' + id);
  const iconBtn = (ic, label, onclick, cls) => h('button', { type: 'button', class: 'ibtn ' + (cls || ''), title: label, onclick }, icon(ic), h('span', {}, label));
  const iconLink = (ic, label, href, cls) => h('a', { class: 'btn ibtn ' + (cls || ''), href, title: label }, icon(ic), h('span', {}, label));
  const gallery = (files) => h('div', { class: 'thumbs gal' }, files.map((f) => (f.mime || '').startsWith('image/')
    ? h('a', { href: 'api/files/' + f.id, title: f.name + (f.author ? ' · ' + f.author : '') }, h('img', { src: 'api/files/' + f.id, alt: f.name, loading: 'lazy' }))
    : h('a', { class: 'dfile', href: 'api/files/' + f.id }, icon('file'), h('span', {}, f.name), h('small', { class: 'muted' }, fmtSize(f.size)))));
  const field = (label, input, hint) => h('label', { class: 'f' }, h('span', {}, label), input, hint ? h('small', {}, hint) : null);
  // Zeile «Bezeichnung: Wert» in einer Seitenspalte (z. B. Umfragen); ohne Wert keine Zeile.
  const sideRow = (ic, label, val) => {
    if (val == null) return null;
    if (val instanceof Element && /^(SELECT|INPUT)$/.test(val.tagName) && !val.getAttribute('aria-label')) val.setAttribute('aria-label', label);  // <gw-sectest:a11y>
    return h('div', { class: 'ds-row' }, h('span', { class: 'ds-l' }, icon(ic), label), h('div', { class: 'ds-v' }, val));
  };
  function select(options, value, attrs) {
    return h('select', attrs || {}, options.map(([v, label]) => h('option', { value: v, selected: String(v) === String(value) }, label)));
  }
  const btn = (label, onclick, cls) => h('button', { type: 'button', class: cls || '', onclick }, label);
  // Aufklappmenü an einem Knopf. items: Liste oder Funktion, die die Liste liefert; Einträge {label, hint, danger, checked, sep, disabled, run}.
  function popMenu(trigger, items, align) {
    let el = null;
    const close = (focus) => {
      if (!el) return;
      el.remove(); el = null; trigger.setAttribute('aria-expanded', 'false'); trigger.classList.remove('open');
      document.removeEventListener('pointerdown', onDown, true); document.removeEventListener('keydown', onKey, true);
      window.removeEventListener('resize', onMove); window.removeEventListener('scroll', onMove, true);
      if (focus) trigger.focus();
    };
    const onDown = (e) => { if (el && !el.contains(e.target) && !trigger.contains(e.target)) close(false); };
    const onMove = (e) => { if (!el || !e.target || !el.contains(e.target)) close(false); };
    const onKey = (e) => {
      if (!el) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); return; }
      if (e.key === 'Tab') { close(false); return; }
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Home' && e.key !== 'End') return;
      e.preventDefault();
      const list = [...el.querySelectorAll('button:not(:disabled)')], i = list.indexOf(document.activeElement);
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? list.length - 1 : e.key === 'ArrowDown' ? (i + 1) % list.length : (i - 1 + list.length) % list.length;
      if (list[next]) list[next].focus();
    };
    const open = () => {
      const list = (typeof items === 'function' ? items() : items).filter(Boolean);
      el = h('div', { class: 'mt-menu', role: 'menu' }, list.map((it, i) => [
        it.sep || (it.danger && i > 0 && !list[i - 1].danger) ? h('div', { class: 'mt-rule' }) : null,
        h('button', { type: 'button', role: 'menuitem', class: 'mt-item' + (it.danger ? ' danger' : ''), disabled: !!it.disabled,
          onclick: (e) => { e.stopPropagation(); close(true); it.run(); } },
          h('span', { class: 'mt-itxt' }, h('b', {}, it.label), it.hint ? h('small', {}, it.hint) : null),
          it.checked ? h('span', { class: 'mt-check' }, '✓') : null)]));
      document.body.append(el);
      const r = trigger.getBoundingClientRect(), w = el.offsetWidth, hh = el.offsetHeight;
      const left = Math.min(Math.max(8, align === 'start' ? r.left : r.right - w), window.innerWidth - w - 8);
      const up = window.innerHeight - r.bottom - 14 < hh && r.top - 14 > hh;
      el.style.left = left + 'px'; el.style.top = (up ? r.top - 6 - hh : r.bottom + 6) + 'px';
      trigger.setAttribute('aria-expanded', 'true'); trigger.classList.add('open');
      document.addEventListener('pointerdown', onDown, true); document.addEventListener('keydown', onKey, true);
      window.addEventListener('resize', onMove); window.addEventListener('scroll', onMove, true);
      const first = el.querySelector('button:not(:disabled)'); if (first) first.focus();
    };
    trigger.setAttribute('aria-haspopup', 'menu'); trigger.setAttribute('aria-expanded', 'false');
    trigger.addEventListener('click', (e) => { e.stopPropagation(); if (el) close(true); else open(); });
    return trigger;
  }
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
    const off = p.session === false;  // <gw-runde5:online> abgemeldet: nicht mehr «online», auch wenn er eben noch da war
    const text = ms < ONLINE_MS && !off ? 'online' : min < 1 ? T('gerade eben') : min < 60 ? k9Lang.ago(min, 'Min.') : hrs < 24 ? k9Lang.ago(hrs, 'Std.')
      : days === 1 ? T('gestern') : days < 30 ? k9Lang.ago(days, 'Tagen') : fmtDate(p.last_seen, true);
    return { online: ms < ONLINE_MS && !off, text, at: p.last_seen };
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
    const style = 'width:' + px + 'px;height:' + px + 'px;font-size:' + Math.max(8, Math.round(px * 0.42)) + 'px';
    if (p.avatar && p.id) return h('img', { class: 'ava', src: 'api/avatars/' + p.id + '?v=' + encodeURIComponent(p.avatar), alt: '', style, title: name, loading: 'lazy' });
    let hash = 0;
    for (const c of name) hash = (hash * 31 + c.charCodeAt(0)) | 0;
    const ini = name.split(/[\s._-]+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';
    return h('span', { class: 'ava ini', style: style + ';--h:' + (Math.abs(hash) % 360), title: name, 'aria-hidden': 'true' }, ini);
  }
  const byline = (name, px) => h('span', { class: 'byline' }, ava(name, px || 18), h('span', {}, name));

  // <gw-erwaehnungen> ---------- Erwähnungen: @Name im Chat und in Kommentaren
  // Gespeichert als @[Anzeigename](user:ID) bzw. @[alle](group:alle); angezeigt als Namensschild. Die Auswahlliste zeigt nur Leute,
  // die den Ort sehen dürfen (fragt der Server, je Ort zwei Minuten zwischengespeichert).
  const MENTION_SRC = '@\\[([^\\]\\n]{1,80})\\]\\((user|group):([A-Za-z0-9]{1,12})\\)';
  const MENTION_NOTE = / hat (dich|alle) (im Chat #|in Bug #|bei Idee #|bei Auftrag #)\S+ erwähnt|^.{1,80} hat (dir geschrieben|dich angerufen)\.$/;
  const mentionCache = new Map();
  async function mentionList(place) {
    const hit = mentionCache.get(place);
    if (hit && Date.now() - hit.at < 120000) return hit.data;
    const data = await api('GET', 'mentions/people?place=' + encodeURIComponent(place));
    mentionCache.set(place, { at: Date.now(), data });
    return data;
  }
  const mentionPlaceOf = (path) => { const m = /^(bugs|ideas|jobs)\/(\d+)/.exec(path || ''); return m ? { bugs: 'bug', ideas: 'idea', jobs: 'job' }[m[1]] + ':' + m[2] : ''; };
  const mentionNorm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function mentionMine(body, author) {
    if (!state.user || author === state.user.id) return false;
    return new RegExp('@\\[[^\\]\\n]{1,80}\\]\\((user:' + state.user.id + '|group:alle)\\)').test(body || '');
  }
  function mentionChip(name, kind, ref) {
    if (kind === 'group') return h('span', { class: 'mention all', title: T('Alle, die den Kanal sehen') }, '@' + T('alle'));
    const id = Number(ref), p = people.byId.get(id);
    const chip = h('button', { type: 'button', class: 'mention' + (state.user && state.user.id === id ? ' me' : ''), title: T('Profil anzeigen') }, '@' + ((p && p.display_name) || name));
    chip.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); mentionCard(chip, id, name); });
    return chip;
  }
  // Text -> Stücke (Text und Namensschilder)
  function mentionNodes(text) {
    const out = [], re = new RegExp(MENTION_SRC, 'g');
    let last = 0, m;
    while ((m = re.exec(text || ''))) {
      if (m.index > last) out.push(text.slice(last, m.index));
      out.push(mentionChip(m[1], m[2], m[3]));
      last = re.lastIndex;
    }
    if (last < (text || '').length) out.push(text.slice(last));
    return out;
  }
  // Fertig gesetzten Text (rich) nachträglich mit Namensschildern versehen.
  function mentionize(root) {
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), hits = [];
    while (walk.nextNode()) if (walk.currentNode.nodeValue.indexOf('@[') >= 0) hits.push(walk.currentNode);
    hits.forEach((n) => { const parts = mentionNodes(n.nodeValue); if (parts.some((x) => typeof x !== 'string')) n.replaceWith(...parts); });
    return root;
  }
  // Kleine Personenkarte beim Klick auf ein Namensschild.
  function mentionCard(anchor, id, name) {
    document.querySelectorAll('.mention-card').forEach((x) => x.remove());
    const p = people.byId.get(id) || { id, display_name: name };
    const link = h('a', { class: 'btn small', href: '#/team' }, T('Im Team ansehen'));
    const card = h('div', { class: 'mention-card', role: 'dialog', 'aria-label': p.display_name },
      ava(p, 44), h('div', { class: 'mc-t' }, h('b', {}, p.display_name), h('span', { class: 'muted small' }, ROLES[p.role] || (p.bot ? T('KI-Konto') : '')), seenTag(p), h('div', { class: 'row' }, link, chatMayDm(p) ? btn(T('Anschreiben'), () => { close(); chatTo(p.id); }, 'small primary') : null)));
    document.body.append(card);
    const r = anchor.getBoundingClientRect();
    card.style.left = Math.max(8, Math.min(r.left, window.innerWidth - card.offsetWidth - 8)) + 'px';
    card.style.top = (r.bottom + card.offsetHeight + 10 > window.innerHeight ? Math.max(8, r.top - card.offsetHeight - 6) : r.bottom + 6) + 'px';
    const close = () => { card.remove(); document.removeEventListener('pointerdown', off, true); document.removeEventListener('keydown', esc, true); window.removeEventListener('hashchange', close); };
    const off = (e) => { if (!card.contains(e.target)) close(); };
    const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); anchor.focus(); } };
    setTimeout(() => { document.addEventListener('pointerdown', off, true); document.addEventListener('keydown', esc, true); window.addEventListener('hashchange', close); });
    link.focus();
  }
  // Auswahlliste an ein Textfeld oder den Editor (richArea) hängen. Tippt man «@», erscheinen die Leute, die den Ort sehen dürfen.
  function mentionAttach(el, place) {
    if (!el || !place) return el;
    const sheet = /^(TEXTAREA|INPUT)$/.test(el.tagName) ? null : el.querySelector('.rt-sheet');
    const target = sheet || el;
    const st = { place, data: null, picked: new Map(), items: [], idx: 0, hit: null, pop: null, seq: 0 };
    el._gwm = st;
    const load = async () => {
      if (!st.data) { try { st.data = await mentionList(place); } catch (e) { st.data = { people: [], all: false }; } }
      return st.data;
    };
    const RX = /(?:^|[\s( ])@([^\s@[\]()]{0,30}(?:[  ][^\s@[\]()]{0,30})?)$/;
    const query = () => {
      if (sheet) {
        const sel = window.getSelection();
        if (!sel || !sel.rangeCount || !sel.isCollapsed) return null;
        const node = sel.anchorNode;
        if (!node || node.nodeType !== 3 || !sheet.contains(node)) return null;
        const m = RX.exec(node.nodeValue.slice(0, sel.anchorOffset));
        return m ? { q: m[1], node, end: sel.anchorOffset } : null;
      }
      if (el.selectionStart == null || el.selectionStart !== el.selectionEnd) return null;
      const m = RX.exec(el.value.slice(0, el.selectionStart));
      return m ? { q: m[1], end: el.selectionStart } : null;
    };
    const close = () => { if (st.pop) st.pop.remove(); st.pop = null; st.hit = null; target.removeAttribute('aria-activedescendant'); };
    const pick = (item) => {
      const hit = st.hit;
      if (!hit || !item) return close();
      const word = item.group ? T('alle') : item.display_name;
      st.picked.set(word, item.group ? 'group:alle' : 'user:' + item.id);
      const start = hit.end - hit.q.length - 1;
      if (sheet) {
        const v = hit.node.nodeValue;
        hit.node.nodeValue = v.slice(0, start) + '@' + word + ' ' + v.slice(hit.end);
        const r = document.createRange();
        r.setStart(hit.node, start + word.length + 2); r.collapse(true);
        const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
      } else {
        const v = el.value;
        el.value = v.slice(0, start) + '@' + word + ' ' + v.slice(hit.end);
        el.selectionStart = el.selectionEnd = start + word.length + 2;
      }
      close();
      target.dispatchEvent(new Event('input', { bubbles: true }));
      target.focus();
    };
    const mark = () => {
      if (!st.pop) return;
      [...st.pop.children].forEach((c, i) => { c.classList.toggle('on', i === st.idx); c.setAttribute('aria-selected', i === st.idx ? 'true' : 'false'); });
      const on = st.pop.children[st.idx];
      if (on) { on.scrollIntoView({ block: 'nearest' }); target.setAttribute('aria-activedescendant', on.id); }
    };
    const place_ = () => {
      let r = target.getBoundingClientRect();
      if (sheet) { const sel = window.getSelection(); if (sel.rangeCount) { const cr = sel.getRangeAt(0).getBoundingClientRect(); if (cr.width || cr.height) r = cr; } }
      const pop = st.pop, below = window.innerHeight - r.bottom, w = Math.min(320, window.innerWidth - 16);
      pop.style.left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8)) + 'px';
      if (below < 230 && r.top > below) { pop.style.top = ''; pop.style.bottom = (window.innerHeight - r.top + 4) + 'px'; }
      else { pop.style.bottom = ''; pop.style.top = (r.bottom + 4) + 'px'; }
    };
    const update = async () => {
      const seq = ++st.seq;
      let hit = query();
      if (!hit || !target.isConnected) return close();
      const data = await load();
      if (seq !== st.seq) return;
      hit = query();
      if (!hit) return close();
      const q = mentionNorm(hit.q);
      const list = data.people.filter((p) => !state.user || p.id !== state.user.id)
        .map((p) => ({ p, n: mentionNorm(p.display_name) })).filter((x) => !q || x.n.includes(q))
        .sort((a, b) => (b.n.startsWith(q) - a.n.startsWith(q)) || a.n.localeCompare(b.n)).slice(0, 8).map((x) => x.p);
      if (data.all && ['alle', 'all', 'here', 'hier', mentionNorm(T('alle'))].some((w) => w.startsWith(q))) list.push({ group: true, id: 'alle', display_name: '@' + T('alle') });
      if (!list.length) return close();
      st.hit = hit; st.items = list; st.idx = Math.min(st.idx, list.length - 1);
      if (!st.pop) {
        st.pop = h('div', { class: 'mention-pop', role: 'listbox', id: 'gwm-' + Math.random().toString(36).slice(2, 8), 'aria-label': T('Person erwähnen') });
        document.body.append(st.pop);
        st.idx = 0;
      }
      add(clear(st.pop), list.map((p, i) => {
        const opt = h('div', { class: 'mention-opt', role: 'option', id: st.pop.id + '-' + i },
          p.group ? h('span', { class: 'ava ini mention-allava' }, '@') : avaImg(p, 24), h('span', {}, p.display_name),
          p.group ? h('small', {}, T('alle im Kanal')) : null);
        opt.addEventListener('pointerdown', (e) => e.preventDefault());
        opt.addEventListener('click', () => pick(p));
        return opt;
      }));
      mark(); place_();
    };
    target.addEventListener('keydown', (e) => {
      if (!st.pop) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { st.idx = (st.idx + (e.key === 'ArrowDown' ? 1 : -1) + st.items.length) % st.items.length; mark(); }
      else if (e.key === 'Enter' || e.key === 'Tab') pick(st.items[st.idx]);
      else if (e.key === 'Escape') close();
      else return;
      e.preventDefault(); e.stopImmediatePropagation();
    }, true);
    target.addEventListener('input', update);
    target.addEventListener('click', update);
    target.addEventListener('keyup', (e) => { if (/^(ArrowLeft|ArrowRight|Home|End)$/.test(e.key)) update(); });
    target.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== target) close(); }, 150));
    target.setAttribute('aria-autocomplete', 'list');
    return el;
  }
  // Vor dem Senden: «@Name» (ausgewählt oder genau so getippt) in das gespeicherte Zeichen umwandeln.
  function mentionEncode(el, text) {
    const st = el && el._gwm;
    if (!st || !text || text.indexOf('@') < 0) return text;
    const names = new Map();
    ((st.data && st.data.people) || []).forEach((p) => names.set(p.display_name, 'user:' + p.id));
    st.picked.forEach((v, k) => names.set(k, v));
    const keys = [...names.keys()].filter(Boolean).sort((a, b) => b.length - a.length);
    if (!keys.length) return text;
    const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp('(^|[\\s(\\u00a0])@(' + keys.map(esc).join('|') + ')(?![\\w\\u00c0-\\u024f])', 'g');
    return text.replace(re, (all, pre, name) => pre + '@[' + name.replace(/[[\]()*`]/g, ' ').trim() + '](' + names.get(name) + ')');
  }
  // Sprung aus der Glocke: Nachricht (m123) oder Kommentar (c45) hervorheben.
  function mentionFocus(root, part) {
    const m = /^([mc])(\d+)$/.exec(part || '');
    if (!m || !root) return;
    const el = root.querySelector(m[1] === 'm' ? '[data-mid="' + m[2] + '"]' : '#gwc-' + m[2]);
    if (!el) { if (m[1] === 'm') toast(T('Diese Nachricht ist nicht mehr da oder liegt weiter zurück.')); return; }
    el.classList.remove('mention-flash'); void el.offsetWidth; el.classList.add('mention-flash');
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  // Text der Glocke übersetzen (gespeichert ist er deutsch).
  function mentionText(s) {
    const dm = /^(.{1,80})( hat dir geschrieben\.| hat dich angerufen\.)$/.exec(s || '');  // <gw-chat2>
    if (dm) return dm[1] + T(dm[2]);
    const m = /^(.+?) hat (dich|alle) (im Chat #|in Bug #|bei Idee #|bei Auftrag #)(\S+) erwähnt(?:: «([\s\S]*)»)?$/.exec(s || '');
    if (!m) return s;
    const where = { 'im Chat #': T('im Chat #'), 'in Bug #': T('in Bug #'), 'bei Idee #': T('bei Idee #'), 'bei Auftrag #': T('bei KI-Auftrag #') }[m[3]] + m[4];
    const tpl = m[2] === 'alle' ? T('{wer} hat alle {wo} erwähnt') : T('{wer} hat dich {wo} erwähnt');
    return tpl.replace('{wer}', m[1]).replace('{wo}', where) + (m[5] != null ? ': «' + m[5] + '»' : '');
  }
  // Browser-Hinweise: nur wenn hier eingeschaltet und vom Browser erlaubt. Keine E-Mails.
  const mentionPushOn = () => { try { return localStorage.getItem('gw-mention-push') === '1'; } catch (e) { return false; } };
  const mentionPushCan = () => 'Notification' in window && window.isSecureContext;
  const mentionLast = {};
  function mentionPush(items) {
    const list = items || [], top = list.reduce((a, n) => Math.max(a, n.id), 0), key = proj.cur;
    const last = mentionLast[key];
    mentionLast[key] = Math.max(last || 0, top);
    if (last == null) return;  // erster Abruf: Altes nicht nochmals melden
    const fresh = list.filter((n) => n.id > last && !n.read_at && MENTION_NOTE.test(n.text)).slice(0, 3);
    if (!fresh.length) return;
    if (document.visibilityState === 'visible') { fresh.forEach((n) => toast(mentionText(n.text))); return; }
    if (!mentionPushCan() || Notification.permission !== 'granted' || !mentionPushOn()) return;
    fresh.forEach((n) => {
      try {
        const x = new Notification(T('Erwähnung'), { body: mentionText(n.text), tag: 'gw-m-' + key + '-' + n.id, icon: 'icon-192.png' });
        x.onclick = () => { window.focus(); location.hash = n.link || '#/'; x.close(); };
      } catch (e) { /* Browser lässt es nicht zu */ }
    });
  }
  setInterval(() => { if (document.visibilityState !== 'visible' && mentionPushOn() && mentionPushCan() && Notification.permission === 'granted') loadBell(); }, 60000);
  function mentionPushRow() {
    const can = mentionPushCan();
    const box = h('input', { type: 'checkbox' });
    box.checked = can && mentionPushOn() && Notification.permission === 'granted';
    box.disabled = !can;
    const note = h('small', {}, !('Notification' in window) ? T('Dieser Browser kann keine Benachrichtigungen anzeigen.')
      : !window.isSecureContext ? T('Nur über eine sichere Verbindung (https) möglich.')
        : Notification.permission === 'denied' ? T('Im Browser blockiert. In den Website-Einstellungen erlauben.') : T('Nur auf diesem Gerät, keine E-Mails.'));
    const save = (on) => { try { localStorage.setItem('gw-mention-push', on ? '1' : '0'); } catch (e) { /* privat */ } };
    box.addEventListener('change', async () => {
      if (!box.checked) { save(false); return; }
      let perm = Notification.permission;
      if (perm === 'default') { try { perm = (await Notification.requestPermission()) || Notification.permission; } catch (e) { perm = 'denied'; } }
      if (perm !== 'granted') { box.checked = false; save(false); note.textContent = T('Im Browser blockiert. In den Website-Einstellungen erlauben.'); return; }
      save(true); note.textContent = T('Nur auf diesem Gerät, keine E-Mails.'); toast(T('Browser-Hinweise bei Erwähnungen sind an.'));
    });
    return h('label', { class: 'mention-push' }, box, h('span', {}, h('b', {}, T('Browser-Hinweis, wenn mich jemand erwähnt')), note));
  }
  // </gw-erwaehnungen>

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
    rtFold(ed.el, hint);  // <gw-oberflaeche>
    return ed.el;
  }
  const fieldBox = (label, node, hint) => {
    if (!(node && node.fold)) return h('div', { class: 'f' }, h('span', {}, label), node, hint ? h('small', {}, hint) : null);
    // <gw-oberflaeche> Die Beschriftung klappt den Editor auf und zu; der Zustand bleibt je Feld
    const lab = h('span', { class: 'f-fold', role: 'button', tabindex: '0', title: T('Auf- oder zuklappen') }, label);
    const flip = () => node.fold(!node.classList.contains('zu'));
    lab.addEventListener('click', flip);
    lab.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
    node.foldLabel = lab;
    const ph = (node.querySelector('.rt-sheet') || node).getAttribute('data-ph') || '';
    node.dataset.fold = (typeof label === 'string' ? label : lab.textContent) + (ph ? ' · ' + ph.slice(0, 40) : '');
    if (rtZu()[node.dataset.fold]) node.fold(true);
    return h('div', { class: 'f' }, lab, node, hint ? h('small', {}, hint) : null);
  };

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
      }), list.length ? null : h('div', { class: 'kempty' }, T('leer')),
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
          !ctx.story && i.category ? badge(T(i.category)) : null)),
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
          const { targets } = await api('GET', 'link-targets?q=' + encodeURIComponent(qv));
          const list = targets.filter((t) => !(t.kind === kind && t.id === Number(id)));
          add(clear(res), [list.length ? list.map((t) => h('button', { type: 'button', class: 'lnk-opt', onclick: async () => {
            if (await run(() => api('POST', 'links', { a_kind: kind, a_id: Number(id), b_kind: t.kind, b_id: t.id, note: note.value }), T('Querverweis gesetzt.'))) load();
          } }, targetBadge(t), h('span', {}, targetTitle(t)))) : h('p', { class: 'muted small' }, T('Nichts gefunden.'))]);
        }, 220);
      });
      return h('div', { class: 'lnk-add' }, h('div', { class: 'row' }, h('div', { class: 'grow' }, input), h('div', { class: 'grow' }, note)), res);
    };
    async function load() {
      const { links } = await api('GET', 'links?kind=' + kind + '&id=' + id);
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

  // <gw-marke> Bildmarke «Build-Schichten» als Inline-SVG: folgt der Akzentfarbe (currentColor),
  // solange kein eigenes Logo hochgeladen ist. Quelle: docs/brand/ (Brandbook).
  const GW_MARK = '<svg class="gw-mark" viewBox="5 5 86 86" aria-hidden="true" focusable="false"><g fill="none" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><polyline points="17.94,63.03 8,68 48,88 88,68 78.06,63.03" stroke="currentColor" opacity="0.4"/><polyline points="17.94,43.03 8,48 48,68 88,48 78.06,43.03" stroke="currentColor" opacity="0.7"/><polygon points="8,28 48,8 88,28 48,48" stroke="currentColor"/></g><circle cx="48" cy="28" r="6" fill="currentColor"/></svg>';
  function gwMark() {
    const t = document.createElement('template');
    t.innerHTML = GW_MARK;
    return t.content.firstChild;
  }
  // </gw-marke>
  function logo() {
    return h('div', { class: 'brand' }, (brand.logo ? h('img', { src: 'api/logo?v=' + encodeURIComponent(brand.logo), alt: '' }) : gwMark()),
      h('div', {}, h('b', brand.name.length > 9 ? { style: 'font-size:' + (brand.name.length > 16 ? 12 : brand.name.length > 12 ? 14 : 17) + 'px;letter-spacing:.08em' } : {}, brand.name.toUpperCase()), h('span', {}, T(brand.subtitle))));
  }
  // Fester Herkunfts- und Lizenzhinweis (AGPL 3.0). Nicht einstellbar.
  function credit() {
    return h('div', { class: 'credit' }, h('a', { href: 'https://zerokool.ch', target: '_blank', rel: 'noopener' }, 'made with ', h('span', { class: 'heart', 'aria-label': 'love' }, '\u2665'), ' by zerokool.ch'),
      ' · ', h('a', { href: 'https://www.gnu.org/licenses/agpl-3.0.html', target: '_blank', rel: 'noopener' }, T('AGPL 3.0')),
      ' · ', h('a', { href: 'api/source' }, T('Quellcode')),
      isAdmin() ? [' · ', h('a', { href: '#', title: T('Nach einer neuen Gildwerk-Version suchen'), onclick: (e) => { e.preventDefault(); updCheck(true); } }, T('Updates'))] : null);
  }
  // <gw-update> Neue Gildwerk-Version: Hinweis oben für Admins, Installieren direkt im Portal (wo möglich)
  let updInfo = null, updAsked = false;
  async function updCheck(force) {
    try { updInfo = await api('GET', 'portal/update' + (force ? '?jetzt=1' : '')); }
    catch (e) { if (force) toast(e.message, true); return; }
    if (force) {
      try { localStorage.removeItem('gw-upd-skip'); } catch (e) { /* privat */ }
      if (!updInfo.available) toast(updInfo.error ? T('GitHub ist gerade nicht erreichbar: ') + updInfo.error : T('Gildwerk ') + updInfo.current + T(' ist aktuell.'), !!updInfo.error);
    }
    const m = document.querySelector('.main');
    if (m) updBar(m);
  }
  function updBar(main) {
    if (!isAdmin()) return;
    if (!updInfo) { if (!updAsked) { updAsked = true; updCheck(false); } return; }
    const old = document.querySelector('.gw-upd'); if (old) old.remove();
    if (!updInfo.available) return;
    try { if (localStorage.getItem('gw-upd-skip') === updInfo.latest) return; } catch (e) { /* privat */ }
    const bar = h('div', { class: 'gw-upd', role: 'status' });
    const install = async () => {
      if (!confirm(T('Gildwerk ') + updInfo.latest + T(' jetzt installieren? Das Portal startet dabei neu und ist etwa eine Minute nicht erreichbar. Deine Daten bleiben, der alte Stand wird gesichert.'))) return;
      clear(bar).append(h('span', { class: 'gw-upd-txt' }, h('b', {}, T('Update wird installiert …')), ' ', T('Das Portal startet gleich neu, die Seite lädt danach von selbst.')));
      try { await api('POST', 'portal/update'); }
      catch (e) { toast(e.message, true); updInfo = null; updAsked = false; updBar(main); return; }
      const want = updInfo.latest, until = Date.now() + 120000;
      const poll = async () => {
        try { const r = await api('GET', 'portal/update'); if (r.current === want) { location.reload(); return; } } catch (e) { /* startet noch */ }
        if (Date.now() < until) setTimeout(poll, 2500);
        else clear(bar).append(h('span', { class: 'gw-upd-txt' }, T('Das Portal antwortet noch nicht. Bitte in einer Minute neu laden oder das Portal von Hand neu starten.')));
      };
      setTimeout(poll, 4000);
    };
    bar.append(icon('box'), h('span', { class: 'gw-upd-txt' }, h('b', {}, T('Neue Version: Gildwerk ') + updInfo.latest), ' ', h('span', { class: 'muted' }, T('(installiert: ') + updInfo.current + ')'),
      !updInfo.can_install && updInfo.hint ? h('span', { class: 'muted small gw-upd-hint' }, T(updInfo.hint)) : null),
      h('a', { href: GW_WIKI_DEFAULT + '/' + (window.k9Lang && k9Lang.current === 'en' ? 'en' : 'de') + '/neuigkeiten.html', target: '_blank', rel: 'noopener' }, T('Was ist neu?')),
      updInfo.can_install ? btn(T('Jetzt installieren'), install, 'primary') : null,
      btn(T('Später'), () => { try { localStorage.setItem('gw-upd-skip', updInfo.latest); } catch (e) { /* privat */ } bar.remove(); }, 'ghost'));
    main.before(bar);
  }
  function applyBrand(b) {
    if (b) Object.assign(brand, b);
    document.title = brand.name + ' – ' + brand.subtitle;
    gwBrandColors();  // <gw-oberflaeche> Akzentfarbe, Name und Bild für die Handy-App
    const icon = document.querySelector('link[rel="icon"]');
    if (icon) {
      icon.href = brand.logo ? 'api/logo?v=' + encodeURIComponent(brand.logo) : 'favicon.svg';
      if (brand.logo) icon.removeAttribute('type'); else icon.type = 'image/svg+xml';
    }
  }
  // Einstellungen zum Erscheinungsbild: im Einrichtungsassistenten und für Admins auf der Seite «Team».
  function brandForm(onSaved, saveLabel) {
    const name = h('input', { type: 'text', maxlength: 40, required: true, value: brand.name });
    const sub = h('input', { type: 'text', maxlength: 40, value: brand.subtitle });
    const accent = h('input', { type: 'color', value: brand.accent || '#7dff9a' });
    let accentSet = !!brand.accent;
    accent.oninput = () => { accentSet = true; };
    const text = h('textarea', { rows: 2, maxlength: 300, value: brand.login_text, placeholder: T('z. B. Zugang nur für das Testteam.') });
    const fig = h('input', { type: 'checkbox', checked: brand.figure !== false });  // <gw-oberflaeche>
    const wikiIn = h('input', { type: 'url', maxlength: 200, value: brand.wiki_url || GW_WIKI_DEFAULT, placeholder: GW_WIKI_DEFAULT });  // <gw-wiki>
    const fileIn = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp' });
    const preview = h('div', { class: 'brandpreview' }, logo());
    const redraw = () => clear(preview).append(logo());
    const save = async () => {
      if (!name.value.trim()) { toast(T('Bitte einen Namen eingeben.'), true); return; }
      const ok = await run(async () => {
        applyBrand(await api('PATCH', 'settings', { name: name.value.trim(), subtitle: sub.value.trim() || 'Gildwerk', accent: accentSet ? accent.value : '', login_text: text.value.trim(), figure: fig.checked ? '1' : '0', wiki_url: wikiIn.value.trim() /* <gw-wiki> */ }));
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
      h('label', { class: 'check' }, fig, ' ', T('Figur unten in der Seitenleiste zeigen (zeigt, was im Portal gerade läuft)')),
      field(T('Adresse des Hilfe-Wikis'), wikiIn, T('Der Knopf «?» oben rechts öffnet hier die passende Hilfe. https; http nur für eine Kopie auf diesem Rechner. Vorgabe: ') + GW_WIKI_DEFAULT),  // <gw-wiki>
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
    let land = h('select', { required: true }, h('option', { value: '' }, T('Lädt …')));
    api('GET', 'invite/' + encodeURIComponent(token)).then((inv) => { const n = countrySelect(inv.countries || [], countryGuess()); land.replaceWith(n); land = n; }).catch(() => {});
    box.append(logo(), head(1), h('h2', {}, T('Dein Admin-Konto')),
      h('form', { class: 'form', onsubmit: async (e) => {
        e.preventDefault();
        clear(err);
        if (pw.value !== pw2.value) { err.append(h('div', { class: 'error' }, T('Die beiden Passwörter sind nicht gleich.'))); return; }
        try {
          const r = await api('POST', 'register', { token, username: name.value, display_name: display.value, password: pw.value, country: land.value });
          state.user = r.user; brand.setup = false; wizard.step = 2; go('#/');
        } catch (ex) { err.append(h('div', { class: 'error' }, ex.message === 'Diese Einladung ist nicht mehr gültig.' ? T('Der Einrichtungscode stimmt nicht.') : ex.message), h('p', {}, h('a', { href: '#/' }, T('Code neu eingeben')))); }
      } },
        field(T('Benutzername'), name, T('3 bis 24 Zeichen: Buchstaben, Ziffern, Punkt, Strich')),
        field(T('Anzeigename'), display, T('So sehen dich die anderen. Leer = Benutzername.')),
        h('div', { class: 'field-land' }, field(T('Land'), land, T('Bestimmt die Währung des Projekts und in der du Beträge siehst.'))),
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
    bug: 'M9 7a3 3 0 0 1 6 0M7 10h10v5a5 5 0 0 1-10 0zM12 10v10M3 13h4M17 13h4M4 8l3 2M20 8l-3 2M4 19l3-2M20 19l-3-2',
    layers: 'M12 3l9 4.5-9 4.5-9-4.5zM3 12l9 4.5 9-4.5M3 16.5l9 4.5 9-4.5',
    bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z',
    book: 'M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2zM4 20a2 2 0 0 0 2 1h13v-3',
    spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
    globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.6 3.5 5.6 3.5 9s-1 6.4-3.5 9c-2.5-2.6-3.5-5.6-3.5-9s1-6.4 3.5-9z',
    box: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
    cube: 'M4 5h7v7H4zM13 5h7v7h-7zM4 14h7v5H4zM13 14h7v5h-7z',
    log: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
    chat: 'M4 5h16v11H9l-5 4z',
    clip: 'M20 11.5l-8 8a5 5 0 0 1-7-7l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7L9.8 17.1a1.7 1.7 0 0 1-2.4-2.4l7.6-7.6',
    cols: 'M4 5h16v14H4zM9.5 5v14M14.5 5v14',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    hand: 'M4 7h12l-3-3M20 17H8l3 3',
    team: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.5-3.5 3.2-5.5 6.5-5.5s6 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.8c2 .7 3.2 2.5 3.5 5.2',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c.7-4 3.8-6.5 8-6.5s7.3 2.5 8 6.5',
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
    bell: 'M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5h4',
    flask: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3M7.5 15h9',
    poll: 'M4 20h16M6 16V9M11 16V5M16 16v-4M20 16v-7',
    bars: 'M4 20h16M7 20v-6M12 20V6M17 20v-10',
    lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
    brain: 'M9 4.5a3 3 0 0 0-3 3 3 3 0 0 0-2 5.2A3.2 3.2 0 0 0 9 18v1.5M15 4.5a3 3 0 0 1 3 3 3 3 0 0 1 2 5.2A3.2 3.2 0 0 1 15 18v1.5M9 4.5a3 3 0 0 1 3 1.5 3 3 0 0 1 3-1.5M12 6v13',
    flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
  };
  // Weitere Symbole aus dem Dominion-Portal (Detailseiten, Kontenliste, Bildbetrachter).
  Object.entries({
    chevL: 'M15 5l-7 7 7 7', chevD: 'M5 9l7 7 7-7', pen: 'M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10zM14 7l3 3',
    send: 'M4 12l16-8-6 16-2.5-6.5z', swap: 'M4 8h13l-3-3M20 16H7l3 3', hash: 'M9 4L7 20M17 4l-2 16M4.5 9h16M3.5 15h16',
    camera: 'M4 8h3.5L9 5.5h6L16.5 8H20v11H4zM12 16.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', key: 'M14.5 10a4.5 4.5 0 1 1-1.3-3.2M13 10.5L21 18.5M18 15.5l2-2M15.5 13l1.8-1.8',
    out: 'M10 5H5v14h5M15 8l4 4-4 4M19 12H9', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.5 2', tag: 'M3 12V4h8l10 10-8 8zM7.5 7.5h.01',
    phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z', x: 'M6 6l12 12M18 6L6 18',
    mic: 'M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zM6 11.5a6 6 0 0 0 12 0M12 17.5V21M9 21h6', micoff: 'M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zM6 11.5a6 6 0 0 0 12 0M12 17.5V21M9 21h6M4 3l16 18',
    window: 'M4 5h16v14H4zM12 11h8v8h-8z', expand: 'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7',
    disk: 'M4 5h16v14H4zM4 15h16M8 18h.01', star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
    alert: 'M12 3l10 18H2zM12 10v5M12 18h.01', copy: 'M8 8h12v12H8zM4 16V4h12', dots: 'M5 12h.01M12 12h.01M19 12h.01',
    file: 'M6 3h8l4 4v14H6zM14 3v4h4', dl: 'M12 4v11M7 10l5 5 5-5M5 20h14', trash: 'M4 7h16M10 7V4h4v3M6 7l1 13h10l1-13', chevR: 'M9 6l6 6-6 6',
  }).forEach(([k, v]) => { if (!ICONS[k]) ICONS[k] = v; });
  const icon = (name) => { const s = sv('svg', { viewBox: '0 0 24 24', class: 'ico', 'aria-hidden': 'true' }); s.append(sv('path', { d: ICONS[name] || '' })); return s; };
  const NAV = [  // <gw-oberflaeche:nav> Agenten, Konto, Audits und Testrechner: siehe NAV_MORE
    [T('Projekt'), [['', T('Übersicht'), 'home'], ['cockpit', T('Cockpit'), 'gauge'], ['statistik', T('Statistik'), 'bars'], ['braingraph', T('Braingraph'), 'brain'], ['leistungsheft', T('Leistungsheft'), 'book'], ['aufgaben', T('Aufgaben'), 'check']]],
    [T('Rückmeldungen'), [['bugs', T('Bugs'), 'bug'], ['ideen', T('Spielideen'), 'bulb'], ['gesamtbild', T('Gesamtbild'), 'layers']]],
    [T('Geschichte'), [['story', T('Story-Entwurf'), 'book'], ['story/ideen', T('Story-Ideen'), 'spark'], ['storybauer', T('Storybauer'), 'chat'], ['welt', T('Weltdossier'), 'globe']]],
    [T('Entwicklung'), [['builds', T('Builds'), 'box'], ['code', T('Code'), 'code'], ['assets', T('Assets'), 'cube'], ['test', T('Testplan'), 'flask'], ['kitest', T('A.I Testspieler'), 'spark'], ['testberichte', T('Testberichte'), 'log'], ['umfragen', T('Umfragen'), 'poll'], ['memory', T('A.I Memory'), 'brain'], ['changelog', T('Changelog'), 'log'], ['uebergaben', T('Übergaben'), 'hand']]],
    [T('Leute'), [['chat', T('Chat'), 'chat'], ['team', T('Team'), 'team']]],
  ];

  // Seitenrechte: Admins sehen alles; bei Mitarbeitern kann ein Admin einzelne Seiten freigeben (Übersicht, Team, Konto immer).
  const PAGES = [['cockpit', T('Cockpit')], ['statistik', T('Statistik')], ['leistungsheft', T('Leistungsheft')], ['bugs', T('Bugs')], ['ideen', T('Spielideen')], ['story', T('Story-Entwurf')], ['story/ideen', T('Story-Ideen')],
    ['welt', T('Weltdossier')], ['builds', T('Builds')], ['assets', T('Assets')], ['changelog', T('Changelog')], ['uebergaben', T('Übergaben')], ['testberichte', T('Testberichte')], ['code', T('Code')], ['testrechner', T('Testrechner')], ['umfragen', T('Umfragen')], ['auftraege', T('KI-Aufträge')], ['chat', T('Chat')]];
  const ADMIN_ONLY = ['kitest', 'memory', 'gesamtbild', 'aufgaben', 'projekte', 'agenten'];
  if (ADMIN_ONLY.includes('agenten')) ADMIN_ONLY.splice(ADMIN_ONLY.indexOf('agenten'), 1);  // <gw-teamagenten:page> eigene Agenten: alle mit Auftragsbrett
  // <gw-sicherheit2:new5> «alle Seiten» (pages null) eines Mitglieds umfasst diese fünf nicht; sie gelten nur ausdrücklich (pages_x).
  const GW_NEW5 = ['kitest', 'memory', 'gesamtbild', 'aufgaben', 'projekte'];
  const can = (key) => (key && GW_NEW5.includes(key) && state.user && state.user.role !== 'admin' && !state.user.pages) ? (state.user.pages_x || []).includes(key) : key === 'storybauer' ? !!(state.user && state.user.storybauer) : ADMIN_ONLY.includes(key) ? !!(state.user && state.user.role === 'admin') : !key || key === 'team' || key === 'konto' || key === 'verbinden' || key === 'braingraph' || key === 'sperren' || !state.user || !state.user.pages || state.user.pages.includes(key)
    || (key === 'code/audits' && state.user.pages.includes('code')) /* <gw-entwicklung:can> */
    || (key === 'agenten' && state.user.pages.includes('auftraege')) /* <gw-teamagenten:can> */
    || (key === 'agenten/uebersicht' && (state.user.pages.includes('auftraege') || state.user.pages.includes('agenten'))) /* <gw-agentenbereich:can> */
    || (key === 'test' && (state.user.pages.includes('builds') || state.user.pages.includes('bugs')));
  // Kästchen zum Auswählen der Seiten. value() gibt null zurück, wenn alle angehakt sind.
  // Auf diesen Seiten können Mitarbeiter etwas schreiben; nur hier ergibt «nur lesen» einen Unterschied.
  const WRITABLE = ['bugs', 'ideen', 'story', 'story/ideen', 'welt', 'chat', 'umfragen', 'auftraege'];
  WRITABLE.push('assets');  // <gw-assets> Hochladen und Freigeben lässt sich auf «nur lesen» stellen
  const canWrite = (key) => can(key) && !(state.user && (state.user.readonly || []).includes(key));
  // Auswahl je Seite: nicht sichtbar, nur lesen oder lesen und schreiben. current: Liste wie ['bugs', 'ideen:r'], null = alles.
  function pagesPicker(current) {
    const rowsOf = PAGES.map(([key, label]) => {
      const opts = [['', 'nicht sichtbar'], ...(WRITABLE.includes(key) ? [[key + ':r', 'nur lesen'], [key, T('lesen und schreiben')]] : [[key, 'sichtbar']])];
      const star = !current || current.includes('*');  // <gw-sicherheit2> «*» = alle bisherigen Seiten, die neuen nur ausdrücklich
      const value = current && current.includes(key) ? key : current && current.includes(key + ':r') ? (WRITABLE.includes(key) ? key + ':r' : key) : star && !GW_NEW5.includes(key) ? key : '';
      return [key, label, select(opts, value)];
    });
    const el = h('div', { class: 'pagepick' }, h('p', { class: 'muted small gw-sec2-hint' }, gwSec2Hint()), rowsOf.map(([, label, sel]) => h('label', { class: 'pagerow' }, h('span', {}, label), sel)));
    return { el, value: () => { const v = rowsOf.map(([, , sel]) => sel.value).filter(Boolean); return v;  /* <gw-sicherheit2> immer als Liste: «alle» umfasst die neuen Seiten nicht */ } };
  }

  function shell(path) {
    // Der längste passende Eintrag ist aktiv: «story/ideen/3» gehört zu Story-Ideen, «story/3» zum Entwurf.
    let active = '';
    for (const [, items] of NAV) for (const [key] of items) if (key && (path === key || path.startsWith(key + '/')) && key.length > active.length) active = key;
    if (!active && path) active = GW_ALIAS[path.split('/')[0]] || '-';  // <gw-oberflaeche> Testrechner gehört zum Testplan; Agenten-Seiten, Konto: nichts hervorheben
    return h('aside', { class: 'side' },
      logo(),
      h('nav', { class: 'nav' }, NAV.map(([group, items]) => [group, items.filter(([key]) => can(key))]).filter(([, items]) => items.length).map(([group, items]) => h('div', { class: 'navgrp' }, h('div', { class: 'navlbl' }, group),
        items.map(([key, label, ic]) => h('a', { href: '#/' + key, class: key === active ? 'on' : '' }, icon(ic), h('span', {}, label), key === 'chat' ? h('em', { class: 'navcount', id: 'chatcount' }, chat.unread || '') : key === 'aufgaben' ? h('em', { class: 'navcount', id: 'taskcount' }, bell.tasks || '') : null))))),
      onlineBox(),
      liveBox(),
      gwFigure(),
      credit());  // <gw-oberflaeche> Konto, Abmelden, Sprache und Hell/Dunkel stehen oben rechts bzw. unter «Konto»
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
    mentionPush(bell.items);  // <gw-erwaehnungen>
  }
  setInterval(() => { if (document.visibilityState === 'visible') loadBell(); }, 60000);
  function bellPanel(anchor) {
    const old = document.getElementById('bellpop');
    if (old) { old.remove(); return; }
    const pop = h('div', { class: 'pop', id: 'bellpop' });
    const draw = () => add(clear(pop), [
      h('div', { class: 'pop-h' }, h('b', {}, T('Mitteilungen')), bell.unread ? btn(T('Alle gelesen'), async () => { await api('POST', 'notifications/read', {}); await loadBell(); draw(); }, 'ghost small') : null),
      bell.items.length ? h('ul', { class: 'pop-l' }, bell.items.map((n) => h('li', { class: n.read_at ? '' : 'new' },
        h('a', { href: n.link || '#/', onclick: () => { pop.remove(); if (!n.read_at) api('POST', 'notifications/read', { id: n.id }).then(loadBell); } }, h('span', {}, mentionText(n.text)), h('time', {}, ago(n.created_at))))))
        : h('p', { class: 'muted', style: 'padding:14px' }, T('Noch keine Mitteilungen. Hier erfährst du, wenn sich bei deinen Bugs und Ideen etwas tut.')), mentionPushRow()]);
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
        let r; try { r = await api('GET', 'search?q=' + encodeURIComponent(q)); } catch (e) { return; }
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
    label = gwTitle(path);  // <gw-oberflaeche>
    const bellBtn = h('button', { type: 'button', class: 'tb-ic', title: T('Mitteilungen'), 'aria-label': T('Mitteilungen'), onclick: () => bellPanel(bellBtn) }, icon('bell'),
      h('em', { id: 'bellcount', style: bell.unread ? '' : 'display:none' }, bell.unread > 9 ? '9+' : bell.unread || ''));
    return h('header', { class: 'topbar' },
      h('div', { class: 'tb-crumb' }, h('span', { class: 'tb-home' }, gwHome()), h('span', { class: 'tb-sep' }, '/'), h('h1', { id: 'toptitle' }, label)),
      h('div', { class: 'tb-r' },
        projectPicker(),
        canWrite('bugs') ? h('a', { class: 'btn primary small', href: '#/bugs/neu' }, T('Bug melden')) : null,
        themeIcon(),
        h('button', { type: 'button', class: 'tb-ic', title: T('Suchen (Strg+K)'), 'aria-label': T('Suchen'), onclick: searchDialog }, icon('search')),
        can('chat') ? h('button', { type: 'button', class: 'tb-ic cw-launch', title: T('Chatfenster'), 'aria-label': T('Chatfenster'), 'aria-pressed': 'false', onclick: cwToggle }, icon('chat'), h('em', { class: 'cw-count' }, chat.unread > 99 ? '99+' : chat.unread || '')) : null,
        h('span', { class: 'tb-bell' }, bellBtn),
        gwHelpBtn(),  // <gw-wiki>
        agentsMenu(path),
        h('a', { href: '#/konto', class: 'tb-me', title: state.user.display_name }, ava(state.user, 32))));
  }

  // Wer ist gerade da? Aktualisiert sich mit dem Lebenszeichen jede Minute.
  function onlineBox() {
    const box = h('div', { class: 'online' });
    const draw = () => {
      const on = [...people.byId.values()].filter((p) => p.id !== state.user.id && seen(p).online);
      add(clear(box), [h('div', { class: 'navlbl' }, T('Auch online'), h('em', {}, on.length || '')),
        on.length ? null : h('div', { class: 'muted small' }, T('Sonst niemand. '), h('a', { href: '#/team' }, T('Wer war zuletzt da?'))),
        h('div', { class: 'online-list' }, on.map((p) => h(chatMayDm(p) ? 'button' : 'span', chatMayDm(p) ? { type: 'button', class: 'online-p', title: p.display_name + ' – ' + T('anschreiben'), 'aria-label': p.display_name + ' – ' + T('anschreiben'), onclick: () => chatTo(p.id) } : { class: 'online-p', title: p.display_name }, avaImg(p, 26), h('i', { class: 'ava-on' }))))]);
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
  // Kein Dauerprozess auf dem Server: Eine Schleife fragt für alles (Zähler, offene Unterhaltung, Chatfenster, Anrufe) nach Neuem:
  // alle 4 Sekunden, wenn eine Unterhaltung offen ist, sonst alle 10, im Hintergrund alle 20.
  const chat = { unread: 0, channels: [], calls: [], panes: new Set(), subs: new Set(), seq: 0 };
  async function chatCount() {
    if (!state.user || !can('chat')) return;
    const seq = ++chat.seq;
    try {
      const { channels, calls } = await api('GET', 'chat/pulse');
      if (seq !== chat.seq) return channels;  // eine neuere Abfrage ist unterwegs
      chat.channels = channels; chat.calls = calls;
      chat.unread = channels.reduce((n, c) => n + c.unread, 0);
      document.querySelectorAll('#chatcount, .cw-count').forEach((el) => { el.textContent = chat.unread > 99 ? '99+' : chat.unread || ''; el.classList.toggle('at', channels.some((c) => c.mentions > 0)); });
      for (const p of chat.panes) {
        if (!p.el.isConnected) { chat.panes.delete(p); continue; }
        const ch = channels.find((c) => c.id === p.id);
        if (ch && ch.last_id > p.last() && chatVisible(p.el)) p.poll();
      }
      chat.subs.forEach((fn) => fn());
      callRing();
      return channels;
    } catch (e) { return null; }
  }
  const chatVisible = (el) => document.visibilityState === 'visible' && el.isConnected && el.getClientRects().length > 0;
  let chatTimer = null;
  function chatTick() {
    clearTimeout(chatTimer);
    const open = [...chat.panes].some((p) => chatVisible(p.el));
    chatTimer = setTimeout(async () => { await chatCount(); chatTick(); }, open ? 4000 : document.visibilityState === 'visible' ? 10000 : 20000);
  }
  chatTick();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') chatCount(); });
  // Solange das Element in der Seite steckt, bei jeder Abfrage neu zeichnen
  function chatWatch(el, fn) {
    let was = false;
    const f = () => { if (el.isConnected) { was = true; fn(); } else if (was) chat.subs.delete(f); };
    chat.subs.add(f);
  }

  // Text mit anklickbaren Adressen; alles andere bleibt reiner Text.
  function chatText(body) {
    const out = [];
    mentionNodes(body).forEach((seg) => (typeof seg !== 'string' ? out.push(seg) :  // <gw-erwaehnungen>
      seg.split(/(https?:\/\/[^\s<>"]+)/g).forEach((part, i) => out.push(i % 2 ? h('a', { href: part, target: '_blank', rel: 'noopener noreferrer' }, part) : part))));
    return out;
  }

  // <gw-chat2> Symbol, Name und Untertitel einer Unterhaltung (Kanal oder Direktnachricht)
  const chatWho = (c) => people.byId.get(c.dm) || { id: c.dm, display_name: c.name };
  const chatIcon = (c, px) => (c.dm ? ava(chatWho(c), px || 20) : icon(c.private ? 'lock' : 'hash'));
  const chatSub = (c) => (c.dm ? seen(chatWho(c)).text : (c.topic && T(c.topic)) || (c.private ? T('Privater Kanal') : T('Offener Kanal für alle')));
  const chatCall = (c) => chat.calls.find((x) => x.channel_id === c.id);
  // Liste aller Unterhaltungen: Kanäle oben, Direktnachrichten darunter. item(c) baut den Link oder Knopf.
  function chatListNodes(channels, curId, item, newDirect) {
    const row = (c) => item(c, 'chat-ch' + (c.id === curId ? ' on' : ''), [
      h('span', { class: 'chat-ch-n' }, chatIcon(c), h('span', { class: 'chat-ch-t' }, c.name)),
      chatCall(c) ? h('i', { class: 'chat-live', title: T('Hier läuft ein Anruf') }, icon('phone')) : null,
      c.mentions && c.id !== curId ? h('em', { class: 'at', title: T('Du wurdest erwähnt') }, '@') : null,
      c.unread && c.id !== curId ? h('em', {}, c.unread) : null]);
    const dms = channels.filter((c) => c.dm).sort((a, b) => (b.last_id || 0) - (a.last_id || 0));
    return [h('div', { class: 'chat-side-h' }, T('Kanäle')), channels.filter((c) => !c.dm).map(row),
      canWrite('chat') ? h('a', { href: '#/chat/neu', class: 'chat-ch chat-new' }, h('span', { class: 'chat-ch-n' }, T('+ Neuer Kanal'))) : null,
      h('div', { class: 'chat-side-h dm' }, T('Direkt')), dms.map(row),
      canWrite('chat') ? h('button', { type: 'button', class: 'chat-ch chat-new', onclick: newDirect }, h('span', { class: 'chat-ch-n' }, T('+ Person anschreiben'))) : null];
  }
  // Person auswählen und die Direktnachricht öffnen; open(id des Kanals, gleich anrufen ja/nein)
  async function chatPick(open) {
    let ids = [];
    if (!await run(async () => { ids = (await api('GET', 'chat/people')).people; })) return;
    const dlg = h('dialog', { class: 'dlg cw-pick', 'aria-label': T('Person anschreiben') });
    const find = h('input', { type: 'search', placeholder: T('Name suchen …'), 'aria-label': T('Name suchen …') });
    const box = h('div', { class: 'cw-people' });
    const start = (id, ring) => run(async () => { const r = await api('POST', 'chat/direct', { user: id }); await chatCount(); dlg.close(); open(r.id, ring); });
    const draw = () => {
      const q = mentionNorm(find.value);
      const list = ids.map((id) => people.byId.get(id)).filter((p) => p && !p.bot && mentionNorm(p.display_name).includes(q))
        .sort((a, b) => (seen(b).online - seen(a).online) || a.display_name.localeCompare(b.display_name));
      add(clear(box), list.length ? list.map((p) => h('div', { class: 'cw-person' },
        h('button', { type: 'button', class: 'cw-person-b', onclick: () => start(p.id, false) }, ava(p, 34), h('span', {}, h('b', {}, p.display_name), seenTag(p))),
        h('button', { type: 'button', class: 'tb-ic', title: T('Anrufen'), 'aria-label': p.display_name + ': ' + T('Anrufen'), onclick: () => start(p.id, true) }, icon('phone'))))
        : [h('p', { class: 'muted' }, T('Niemand gefunden.'))]);
    };
    find.addEventListener('input', draw);
    draw();
    dlg.append(h('h2', {}, T('Person anschreiben')), h('p', { class: 'muted small' }, T('Direktnachrichten seht im Portal nur ihr zwei, auch Admins nicht.')), find, box,
      h('div', { class: 'row' }, h('a', { class: 'btn ghost', href: '#/chat/neu', onclick: () => dlg.close() }, T('Gruppe erstellen (privater Kanal)')), btn(T('Schliessen'), () => dlg.close(), 'ghost')));
    dlg.addEventListener('close', () => dlg.remove());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    document.body.append(dlg); dlg.showModal(); find.focus();
  }
  // Person direkt im Chatfenster anschreiben (Personenkarte, «Auch online»)
  const chatTo = (id) => run(async () => { const r = await api('POST', 'chat/direct', { user: id }); await chatCount(); cwOpen(r.id); });
  const chatMayDm = (p) => !!p && !p.bot && p.id !== state.user.id && canWrite('chat');

  // Eine Unterhaltung: Verlauf und Eingabefeld. Wird von der Chat-Seite und vom Chatfenster benutzt.
  function chatPane(current) {
    const name = current.dm ? current.name : '#' + current.name;
    const log = h('div', { class: 'chat-log' });
    const input = h('textarea', { rows: 1, maxlength: 4000, placeholder: T('Nachricht an ') + name + ' …', title: T('Enter sendet, Umschalt+Enter neue Zeile') });
    input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 180) + 'px'; });
    if (!canWrite('chat')) { input.disabled = true; input.placeholder = T('Du darfst im Chat nur lesen.'); }
    else mentionAttach(input, 'chat:' + current.id);  // <gw-erwaehnungen>
    let lastId = 0, firstId = 0, lastDay = '', lastAuthor = 0, lastTime = 0, busy = Promise.resolve();
    const row = (m) => {
      const day = m.created_at.slice(0, 10), when = Date.parse(m.created_at);
      const out = [];
      if (day !== lastDay) { out.push(h('div', { class: 'chat-day' }, fmtDate(m.created_at, true))); lastAuthor = 0; }
      const grouped = m.user_id === lastAuthor && when - lastTime < 5 * 60000;
      lastDay = day; lastAuthor = m.user_id; lastTime = when;
      const del = ((isAdmin() && !current.dm) || m.user_id === state.user.id) ? h('button', { class: 'ghost chat-del', type: 'button', title: T('Nachricht löschen'), 'aria-label': T('Nachricht löschen'), onclick: async () => {
        if (confirm(T('Diese Nachricht löschen?')) && await run(() => api('DELETE', 'chat/messages/' + m.id))) el.remove();
      } }, '×') : null;
      const el = h('div', { class: 'chat-msg' + (grouped ? ' grouped' : '') + (mentionMine(m.body, m.user_id) ? ' mentioned' : ''), 'data-mid': m.id },
        grouped ? h('span', { class: 'chat-gap' }) : ava(people.byId.get(m.user_id) || m.author || '?', 30),
        h('div', { class: 'chat-body' },
          grouped ? null : h('div', { class: 'chat-head' }, h('b', {}, m.author || T('Unbekannt')), h('time', {}, new Date(m.created_at).toLocaleTimeString(k9Lang.locale, { hour: '2-digit', minute: '2-digit' }))),
          h('div', { class: 'chat-text' }, chatText(m.body))), del);
      out.push(el);
      return out;
    };
    const append = (msgs) => {
      const stick = log.scrollHeight - log.scrollTop - log.clientHeight < 80;
      const em = msgs.length ? log.querySelector('.chat-empty') : null;
      if (em) em.remove();  // <gw-runde4:chat> Hinweis «Noch keine Nachrichten» weg, sobald eine da ist
      msgs.forEach((m) => { if (m.id > lastId) { add(log, row(m)); lastId = m.id; } });
      if (stick) log.scrollTop = log.scrollHeight;
    };
    const url = 'chat/channels/' + current.id + '/messages';
    // Eine Abfrage nach der anderen, damit die Reihenfolge stimmt
    const poll = () => (busy = busy.then(async () => {
      try { append((await api('GET', url + '?after=' + lastId)).messages); } catch (e) { /* nächster Versuch beim nächsten Takt */ }
    }));
    const send = async () => {
      const body = input.value.trim();
      if (!body) return;
      input.value = ''; input.style.height = 'auto';
      if (!await run(() => api('POST', url, { body: mentionEncode(input, body) }))) { input.value = body; return; }
      await poll();
      log.scrollTop = log.scrollHeight;
      chatCount();
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); } });
    const el = h('div', { class: 'chat-pane' }, log, h('div', { class: 'chat-send' }, h('div', { class: 'chat-box' }, input,
      h('button', { type: 'button', class: 'chat-go', title: T('Senden (Enter)'), 'aria-label': T('Senden'), disabled: !canWrite('chat'), onclick: send }, icon('send')))));
    const load = async (focusPart) => {
      const first = await api('GET', url);
      if (first.messages.length) firstId = first.messages[0].id;
      if (first.messages.length >= first.page) {
        log.append(h('div', { class: 'chat-more' }, btn(T('Ältere Nachrichten laden'), async (e) => {
          const older = (await api('GET', url + '?before=' + firstId)).messages;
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
      if (!first.messages.length) log.append(h('div', { class: 'empty chat-empty' }, T('Noch keine Nachrichten in ') + name + T('. Schreib die erste.')));
      first.messages.forEach((m) => { add(log, row(m)); lastId = m.id; });
      log.scrollTop = log.scrollHeight;
      chat.panes.add(pane);
      chatCount(); chatTick();
      if (!window.matchMedia('(pointer: coarse)').matches) input.focus({ preventScroll: true });
      if (focusPart) mentionFocus(log, focusPart);  // <gw-erwaehnungen>
    };
    const pane = { id: current.id, el, log, input, load, poll, last: () => lastId };
    return pane;
  }
  // Anrufknopf einer Unterhaltung: anrufen oder dem laufenden Anruf beitreten
  function chatCallBtn(c) {
    const el = h('span', { class: 'chat-callb' });
    let sig = null;
    el.draw = () => {
      const on = chatCall(c), mine = call.cur && call.cur.channel === c.id;
      const s = !canWrite('chat') || mine ? '-' : on ? 'on' + on.people.length : 'ruf';
      if (s === sig) return;
      sig = s;
      add(clear(el), [s === '-' ? null : on
        ? h('button', { type: 'button', class: 'btn small primary', onclick: () => callStart(c.id, c.name, c.dm) }, icon('phone'), ' ' + T('Beitreten') + ' (' + on.people.length + ')')
        : h('button', { type: 'button', class: 'tb-ic', title: c.dm ? T('Anrufen') : T('Anruf in diesem Kanal starten'), 'aria-label': c.dm ? T('Anrufen') : T('Anruf in diesem Kanal starten'), onclick: () => callStart(c.id, c.name, c.dm) }, icon('phone'))]);
    };
    el.draw();
    return el;
  }

  async function chatView(main, parts) {
    const channels = (await chatCount()) || [];
    if (parts[0] === 'neu') return chatChannelForm(main, null);
    if (parts[0] === 'anrufe') return chatCallServer(main);
    if (!channels.length) { clear(main).append(header(T('Chat')), h('div', { class: 'empty' }, T('Noch kein Kanal.'))); return; }
    const current = channels.find((c) => String(c.id) === parts[0]) || channels.find((c) => !c.dm) || channels[0];
    if (parts[1] === 'bearbeiten' && !current.dm) return chatChannelForm(main, current);
    const mine = !current.dm && (isAdmin() || current.created_by === state.user.id);
    const list = h('div', { class: 'chat-list' });
    const pane = chatPane(current), callB = chatCallBtn(current);
    const direct = () => chatPick((id, ring) => { go('#/chat/' + id); if (ring) callStart(id); });
    const drawList = () => { add(clear(list), chatListNodes(chat.channels, current.id, (c, cls, kids) => h('a', { href: '#/chat/' + c.id, class: cls }, kids), direct)); callB.draw(); };
    clear(main).append(
      h('div', { class: 'chat' },
        h('div', { class: 'chat-side' }, list, isAdmin() ? h('a', { href: '#/chat/anrufe', class: 'small muted chat-cfg' }, T('Anrufe einrichten')) : null),
        h('div', { class: 'chat-main' },
          h('div', { class: 'chat-top' }, h('span', { class: 'chat-top-ic' + (current.dm ? ' dm' : '') }, chatIcon(current, 36)),
            h('div', { class: 'chat-top-t' }, h('b', {}, current.name), h('small', {}, chatSub(current))), callB,
            h('button', { type: 'button', class: 'tb-ic cw-pop', title: T('Als Fenster über allen Seiten öffnen'), 'aria-label': T('Als Fenster über allen Seiten öffnen'), onclick: () => { cw.st.open = true; cw.st.cid = current.id; cwSave(); cw.fresh = true; go('#/'); } }, icon('window')),
            mine ? h('a', { class: 'btn ibtn ghost only', href: '#/chat/' + current.id + '/bearbeiten', title: T('Kanal bearbeiten'), 'aria-label': T('Kanal bearbeiten') }, icon('pen')) : null),
          pane.el)));
    drawList();
    chatWatch(list, drawList);
    await pane.load(parts[1]);
  }

  // ---------- Chatfenster: liegt ausserhalb der Seite und bleibt darum beim Wechseln der Seiten offen
  const cw = { el: null, st: { open: false, cid: 0, x: null, y: null }, seq: 0 };
  try { Object.assign(cw.st, JSON.parse(localStorage.getItem('gw-chatwin') || '{}')); } catch (e) { /* Standard */ }
  const cwSave = () => { try { localStorage.setItem('gw-chatwin', JSON.stringify(cw.st)); } catch (e) { /* privat */ } };
  const onChatPage = () => /^#\/?chat(\/|$)/.test(location.hash);
  function cwOpen(cid) {
    if (onChatPage()) { if (cid) go('#/chat/' + cid); return; }
    cw.st.open = true;
    if (cid !== undefined) cw.st.cid = cid;
    cwSave(); cw.fresh = true; cwSync();
  }
  function cwClose() { cw.st.open = false; cwSave(); cwSync(); const b = document.querySelector('.cw-launch'); if (b) b.focus(); }
  function cwToggle() { if (onChatPage()) return; if (cw.st.open) cwClose(); else cwOpen(); }
  // Fenster an Anmeldung, Recht und Seite anpassen; auf der Chat-Seite selbst ist es ausgeblendet
  function cwSync() {
    const may = !!state.user && can('chat');
    const show = may && cw.st.open && !onChatPage();
    document.body.classList.toggle('cw-on', show);
    document.querySelectorAll('.cw-launch').forEach((b) => b.setAttribute('aria-pressed', String(show)));
    if (cw.el && (!may || cw.uid !== state.user.id)) { cw.el.remove(); cw.el = null; }
    if (!show) { if (cw.el) cw.el.hidden = true; return; }
    if (!cw.el) {
      cw.uid = state.user.id; cw.fresh = true;
      cw.el = h('section', { class: 'cw', 'aria-label': T('Chatfenster') });
      document.body.append(cw.el);
      chatWatch(cw.el, () => cw.draw && cw.draw());
    }
    cw.el.hidden = false;
    cwPlace();
    if (cw.fresh) { cw.fresh = false; cwDraw(); }
  }
  function cwPlace() {
    if (!cw.el || cw.el.hidden) return;
    const el = cw.el, st = cw.st, free = st.x != null && window.innerWidth > 980;
    el.classList.toggle('moved', free);
    el.style.left = free ? Math.max(8, Math.min(st.x, window.innerWidth - el.offsetWidth - 8)) + 'px' : '';
    el.style.top = free ? Math.max(8, Math.min(st.y, window.innerHeight - el.offsetHeight - 8)) + 'px' : '';
  }
  window.addEventListener('resize', cwPlace);
  function cwDrag(head) {
    head.addEventListener('pointerdown', (e) => {
      if (e.button || e.target.closest('button, a') || window.innerWidth <= 980) return;
      const r = cw.el.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      head.setPointerCapture(e.pointerId);
      const move = (ev) => { cw.st.x = ev.clientX - dx; cw.st.y = ev.clientY - dy; cwPlace(); };
      const up = () => { head.removeEventListener('pointermove', move); head.removeEventListener('pointerup', up); head.removeEventListener('pointercancel', up); cwSave(); };
      head.addEventListener('pointermove', move); head.addEventListener('pointerup', up); head.addEventListener('pointercancel', up);
    });
    head.addEventListener('dblclick', (e) => { if (!e.target.closest('button, a')) { cw.st.x = cw.st.y = null; cwSave(); cwPlace(); } });
  }
  async function cwDraw() {
    const el = cw.el, seq = ++cw.seq;
    if (!chat.channels.length || (cw.st.cid && !chat.channels.some((c) => c.id === cw.st.cid))) await chatCount();
    if (seq !== cw.seq || cw.el !== el) return;
    const cur = cw.st.cid ? chat.channels.find((c) => c.id === cw.st.cid) : null;
    const ib = (ic, label, fn, cls) => h('button', { type: 'button', class: 'tb-ic' + (cls ? ' ' + cls : ''), title: label, 'aria-label': label, onclick: fn }, icon(ic));
    const open = (id, ring) => { cw.st.cid = id; cwSave(); cwDraw(); if (ring) callStart(id); };
    const others = h('em', { class: 'cw-others' }), callB = cur ? chatCallBtn(cur) : null;
    const head = h('header', { class: 'cw-h', title: T('Ziehen verschiebt das Fenster, Doppelklick setzt es zurück') },
      cur ? ib('chevL', T('Alle Unterhaltungen'), () => open(0), 'cw-back') : null, cur ? others : null,
      h('span', { class: 'cw-ic' }, cur ? chatIcon(cur, 28) : icon('chat')), h('div', { class: 'cw-t' }, h('b', {}, cur ? cur.name : T('Chat')), cur ? h('small', {}, chatSub(cur)) : null),
      callB, h('a', { class: 'tb-ic', href: '#/chat' + (cur ? '/' + cur.id : ''), title: T('Auf der Chat-Seite öffnen'), 'aria-label': T('Auf der Chat-Seite öffnen') }, icon('expand')), ib('x', T('Chatfenster schliessen'), cwClose));
    cwDrag(head);
    clear(el).append(head);
    if (cur) {
      const pane = chatPane(cur);
      el.append(pane.el);
      cw.draw = () => { callB.draw(); others.textContent = chat.channels.reduce((s, c) => s + (c.id === cur.id ? 0 : c.unread), 0) || ''; };
      cw.draw();
      try { await pane.load(); } catch (e) { pane.log.append(h('div', { class: 'error' }, e.message)); }
    } else {
      const list = h('div', { class: 'cw-list chat-list' });
      el.append(list);
      cw.draw = () => add(clear(list), chatListNodes(chat.channels, 0, (c, cls, kids) => h('button', { type: 'button', class: cls, onclick: () => open(c.id) }, kids), () => chatPick(open)));
      cw.draw();
    }
  }

  // ---------- Anrufe: Der Ton läuft direkt zwischen den Browsern (WebRTC); der Server vermittelt nur den Aufbau.
  const call = { cur: null, ring: null, no: new Set(), bar: null, sig: '' };
  async function callStart(channel, name, dm) {
    if (call.cur) {
      if (call.cur.channel === channel || !confirm(T('Du bist schon in einem Anruf. Diesen beenden und wechseln?'))) return;
      callEnd();
    }
    if (!(window.RTCPeerConnection && navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) {
      toast(window.isSecureContext ? T('Dieser Browser kann keine Anrufe.') : T('Anrufe brauchen eine Adresse mit https. Über http gibt der Browser das Mikrofon nicht frei.'), true);
      return;
    }
    const known = chat.channels.find((x) => x.id === channel);
    const c = call.cur = { channel, name: name || (known && known.name) || '', dm: dm || (known && known.dm) || 0, id: 0, peer: '', pcs: new Map(), out: [], after: 0, muted: false, t0: 0, alone: Date.now(), fails: 0, levels: new Map() };
    callRing(); callDraw();
    const stop = () => c.mic && c.mic.getTracks().forEach((t) => t.stop());
    try { c.mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    catch (e) {
      if (call.cur === c) { call.cur = null; callDraw(); }
      toast(e.name === 'NotFoundError' ? T('Kein Mikrofon gefunden.') : T('Der Browser hat das Mikrofon nicht freigegeben. Erlaube es beim Symbol links neben der Adresse.'), true);
      return;
    }
    if (call.cur !== c) return stop();  // inzwischen aufgelegt
    try {
      const r = await api('POST', 'chat/calls', { channel });
      if (call.cur !== c) { stop(); api('POST', 'chat/calls/' + r.id + '/leave', { peer: r.peer }).catch(() => {}); return; }
      Object.assign(c, { id: r.id, peer: r.peer, ice: r.ice, alone: r.peers.length ? 0 : Date.now() });
      c.mic.getAudioTracks().forEach((t) => { t.enabled = !c.muted; });
      callLevel(c, 'me', c.mic);
      for (const p of r.peers) await callOffer(c, callPeer(c, p.peer, p.user_id, true));
      chatCount(); callDraw(); callSync(c);
    } catch (e) { if (call.cur === c) callEnd(); toast(e.message, true); }
  }
  // Verbindung zu einer Person; first = wir melden uns bei ihr (wer neu dazukommt, meldet sich bei allen anderen)
  function callPeer(c, peer, uid, first) {
    const pc = new RTCPeerConnection({ iceServers: c.ice });
    const p = { peer, uid, pc, first, wait: [], audio: new Audio(), muted: false, up: false, bad: false, tries: 0, t: Date.now() };
    p.audio.autoplay = true;
    c.pcs.set(peer, p);
    c.mic.getTracks().forEach((t) => pc.addTrack(t, c.mic));
    pc.onicecandidate = (e) => { if (e.candidate) callOut(c, peer, { ice: e.candidate.toJSON() }); };
    pc.ontrack = (e) => { p.audio.srcObject = e.streams[0]; p.audio.play().catch(() => {}); callLevel(c, peer, e.streams[0]); };
    pc.onconnectionstatechange = () => {
      const s = pc.connectionState;
      p.up = s === 'connected'; p.bad = s === 'failed';
      if (p.up && !c.t0) c.t0 = Date.now();
      if (p.bad && p.first && ++p.tries < 4) callOffer(c, p, true);
      callDraw();
    };
    return p;
  }
  function callOut(c, to, data) { c.out.push({ to, data }); if (c.kick) c.kick(); }
  async function callOffer(c, p, restart) {
    try {
      await p.pc.setLocalDescription(await p.pc.createOffer({ iceRestart: !!restart }));
      callOut(c, p.peer, { sdp: p.pc.localDescription.toJSON() });
    } catch (e) { /* Verbindung schon zu */ }
  }
  async function callSignal(c, s, peers) {
    let p = c.pcs.get(s.from);
    if (!p) {
      const who = peers.find((x) => x.peer === s.from);
      if (!who) return;
      p = callPeer(c, s.from, who.user_id, false);
    }
    try {
      if (s.data.sdp) {
        await p.pc.setRemoteDescription(s.data.sdp);
        for (const i of p.wait.splice(0)) await p.pc.addIceCandidate(i);
        if (s.data.sdp.type === 'offer') {
          await p.pc.setLocalDescription(await p.pc.createAnswer());
          callOut(c, s.from, { sdp: p.pc.localDescription.toJSON() });
        }
      } else if (s.data.ice) {
        if (p.pc.remoteDescription) await p.pc.addIceCandidate(s.data.ice); else p.wait.push(s.data.ice);
      }
    } catch (e) { console.warn('Anruf', e); }
  }
  function callDrop(c, peer) {
    const p = c.pcs.get(peer);
    if (!p) return;
    p.pc.onconnectionstatechange = null; p.pc.close(); p.audio.srcObject = null;
    c.pcs.delete(peer); c.levels.delete(peer);
  }
  async function callSync(c) {
    while (call.cur === c) {
      const signals = c.out.splice(0, 60);
      try {
        const r = await api('POST', 'chat/calls/' + c.id + '/sync', { peer: c.peer, muted: c.muted, after: c.after, signals });
        if (call.cur !== c) return;
        c.fails = 0;
        if (r.ended) { const none = c.dm && !c.t0; callEnd(true); toast(none ? T('Nicht erreicht: Der Anruf wurde nicht angenommen.') : T('Der Anruf ist zu Ende.')); return; }
        for (const s of r.signals) { c.after = Math.max(c.after, s.id); await callSignal(c, s, r.peers); }
        for (const id of [...c.pcs.keys()]) if (!r.peers.some((x) => x.peer === id)) callDrop(c, id);
        r.peers.forEach((x) => { const p = c.pcs.get(x.peer); if (p) p.muted = !!x.muted; });
        if (r.peers.length) c.alone = 0; else if (!c.alone) c.alone = Date.now();
        if (c.dm && c.alone && Date.now() - c.alone > 60000) { callEnd(); toast(T('Nicht erreicht: Der Anruf wurde nicht angenommen.')); return; }
        callDraw();
      } catch (e) {
        c.out.unshift(...signals);
        if (call.cur !== c) return;
        if (!state.user || ++c.fails > 8) { callEnd(); toast(T('Die Verbindung zum Portal ist abgerissen. Der Anruf ist beendet.'), true); return; }
      }
      // Solange verbunden wird, jede Sekunde nachfragen, danach gemächlicher
      const busy = [...c.pcs.values()].some((p) => !p.up && Date.now() - p.t < 60000);
      await new Promise((ok) => {
        const t = setTimeout(ok, c.alone ? 2000 : busy ? 1000 : 3000);
        c.kick = () => { clearTimeout(t); c.kick = null; setTimeout(ok, 150); };
      });
      c.kick = null;
    }
  }
  function callEnd(gone) {
    const c = call.cur;
    if (!c) return;
    call.cur = null;
    [...c.pcs.keys()].forEach((p) => callDrop(c, p));
    if (c.mic) c.mic.getTracks().forEach((t) => t.stop());
    if (c.actx) c.actx.close().catch(() => {});
    if (c.kick) c.kick();
    if (c.id && !gone) api('POST', 'chat/calls/' + c.id + '/leave', { peer: c.peer }).catch(() => {}).then(chatCount); else if (state.user) chatCount();
    callDraw();
  }
  // Beim Schliessen oder Neuladen nachfragen und sauber auflegen
  window.addEventListener('beforeunload', (e) => { if (call.cur) { e.preventDefault(); e.returnValue = ''; } });
  window.addEventListener('pagehide', () => {
    const c = call.cur;
    if (c && c.id) fetch('api/chat/calls/' + c.id + '/leave', { method: 'POST', keepalive: true, credentials: 'same-origin', headers: { 'X-K9': '1', 'X-K9-Project': proj.cur, 'Content-Type': 'application/json' }, body: JSON.stringify({ peer: c.peer }) });
  });
  // Wer gerade spricht: Lautstärke messen
  function callLevel(c, id, stream) {
    try {
      if (!c.actx) c.actx = new AudioContext();
      const an = c.actx.createAnalyser(); an.fftSize = 16384; // rund 340 ms: länger als der Takt unten, damit kein kurzer Laut verloren geht
      c.actx.createMediaStreamSource(stream).connect(an);
      c.levels.set(id, { an, buf: new Uint8Array(an.fftSize) });
    } catch (e) { /* ohne Anzeige weiter */ }
  }
  setInterval(() => {
    const c = call.cur;
    if (!c || !call.bar) return;
    const t = call.bar.querySelector('.cb-time');
    if (t && c.t0) {
      const s = Math.floor((Date.now() - c.t0) / 1000), two = (n) => String(n).padStart(2, '0');
      t.textContent = (s >= 3600 ? Math.floor(s / 3600) + ':' + two(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + two(s % 60);
    }
    c.levels.forEach((l, id) => {
      l.an.getByteTimeDomainData(l.buf);
      let m = 0;
      for (const v of l.buf) m = Math.max(m, Math.abs(v - 128));
      const el = call.bar.querySelector('[data-peer="' + id + '"]');
      if (el) el.classList.toggle('talk', m > 9 && !(id === 'me' && c.muted));
    });
  }, 250);
  // Leiste unten in der Mitte: klingelnder oder laufender Anruf, auf jeder Seite sichtbar
  function callDraw() {
    const c = call.cur, r = call.ring;
    const sig = c ? JSON.stringify([c.channel, c.id, c.name, c.muted, !!c.t0, !!c.mic, [...c.pcs.values()].map((p) => [p.peer, p.up, p.bad, p.muted])]) : r ? 'r' + r.id : '';
    if (call.sig === sig) return;
    call.sig = sig;
    chat.subs.forEach((fn) => fn());
    if (!sig) { if (call.bar) call.bar.remove(); call.bar = null; return; }
    const had = call.bar;
    if (!had) { call.bar = h('section', { class: 'callbar', 'aria-label': T('Anruf') }); document.body.append(call.bar); }
    const bar = clear(call.bar);
    bar.classList.toggle('ring', !c);
    const round = (ic, label, fn, cls) => h('button', { type: 'button', class: 'cb-b ' + (cls || ''), title: label, 'aria-label': label, onclick: fn }, icon(ic));
    if (!c) {
      const who = people.byId.get(r.by) || { display_name: '?' };
      add(bar, [ava(who, 40), h('div', { class: 'cb-t', role: 'alert' }, h('b', {}, who.display_name), h('small', {}, r.dm ? T('ruft dich an') : T('ruft an in #') + r.channel)),
        round('phone', T('Ablehnen'), () => { call.no.add(r.id); if (r.dm) api('POST', 'chat/calls/' + r.id + '/decline', {}).catch(() => {}); callRing(); }, 'bad hang'),
        round('phone', T('Annehmen'), () => { call.no.add(r.id); callStart(r.channel_id, r.dm ? who.display_name : r.channel, r.dm); }, 'good')]);
      return;
    }
    const face = (id, p, o) => h('span', { class: 'cb-p' + (o.wait ? ' wait' : '') + (o.bad ? ' bad' : ''), 'data-peer': id,
      title: p.display_name + (o.bad ? ' – ' + T('keine Verbindung') : o.wait ? ' – ' + T('verbindet …') : o.muted ? ' – ' + T('stumm') : '') }, avaImg(p, 34), o.muted ? h('i', {}, icon('micoff')) : null);
    const ps = [...c.pcs.values()];
    add(bar, [h('div', { class: 'cb-ps' }, face('me', state.user, { muted: c.muted }), ps.map((p) => face(p.peer, people.byId.get(p.uid) || { display_name: '?' }, { wait: !p.up, bad: p.bad, muted: p.muted }))),
      h('button', { type: 'button', class: 'cb-t', title: T('Unterhaltung öffnen'), onclick: () => cwOpen(c.channel) }, h('b', {}, (c.dm || !c.name ? '' : '#') + (c.name || T('Anruf'))),
        h('small', { class: c.t0 ? 'cb-time' : '' }, c.t0 ? ' ' : !c.mic ? T('Mikrofon wird freigegeben …') : ps.length ? T('verbindet …') : c.dm ? T('klingelt …') : T('wartet auf andere …'))),
      ps.some((p) => p.bad) ? h('small', { class: 'cb-warn' }, T('Keine direkte Verbindung möglich. Ein Admin kann im Chat unter «Anrufe einrichten» ein Relais (TURN) eintragen.')) : null,
      round(c.muted ? 'micoff' : 'mic', c.muted ? T('Mikrofon einschalten') : T('Stummschalten'), () => {
        c.muted = !c.muted;
        if (c.mic) c.mic.getAudioTracks().forEach((t) => { t.enabled = !c.muted; });
        if (c.kick) c.kick();
        callDraw();
      }, c.muted ? 'off' : ''),
      round('phone', T('Auflegen'), () => callEnd(), 'bad hang')]);
  }
  // Klingelt ein Anruf für mich? Ton, Vibration und Browser-Hinweis
  function callRing() {
    const r = (!call.cur && state.user && canWrite('chat') && chat.calls.find((x) => x.ring && !call.no.has(x.id))) || null;
    const neu = r && (!call.ring || call.ring.id !== r.id);
    call.ring = r;
    if (!call.cur) callDraw();
    if (!r || neu) { clearInterval(call.tone); call.tone = null; if (call.note) { call.note.close(); call.note = null; } }
    if (!neu) return;
    callTone(); call.tone = setInterval(callTone, 2800);
    if (document.visibilityState !== 'visible' && mentionPushCan() && mentionPushOn() && Notification.permission === 'granted') {
      try {
        call.note = new Notification((people.byId.get(r.by) || {}).display_name || '?', { body: T('ruft dich an'), tag: 'gw-call-' + r.id, icon: 'icon-192.png', requireInteraction: true });
        call.note.onclick = () => window.focus();
      } catch (e) { /* lässt der Browser nicht zu */ }
    }
  }
  function callTone() {
    if (!call.ring) return;
    try {
      const a = call.actx || (call.actx = new AudioContext());
      if (a.state === 'suspended') { a.resume().catch(() => {}); if (a.state === 'suspended' && !(navigator.userActivation && navigator.userActivation.hasBeenActive)) return; }
      [[660, 0], [880, 0.22], [660, 0.44]].forEach(([f, t]) => {
        const o = a.createOscillator(), g = a.createGain(), at = a.currentTime + t;
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.12, at + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.2);
        o.connect(g).connect(a.destination); o.start(at); o.stop(at + 0.22);
      });
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    } catch (e) { /* ohne Ton */ }
  }
  // Admin: Server für den Aufbau der Anrufe
  async function chatCallServer(main) {
    if (!isAdmin()) { clear(main).append(h('div', { class: 'empty' }, T('Das dürfen nur Admins.'))); return; }
    const d = await api('GET', 'chat/callserver');
    const inp = (v, ph, type) => h('input', { type: type || 'text', value: v || '', placeholder: ph || '', autocomplete: type ? 'new-password' : 'off' });
    const stun = inp(d.stun, 'stun:stun.example.com:3478'), turn = inp(d.turn, 'turn:turn.example.com:3478'), user = inp(d.turn_user), pass = inp('', d.turn_pass_set ? T('gespeichert, leer lassen = behalten') : '', 'password');
    clear(main).append(header(T('Anrufe einrichten'), T('Der Ton läuft direkt zwischen den Browsern, nicht über das Portal.')),
      h('div', { class: 'card form' },
        field(T('STUN-Server'), stun, T('Hilft den Browsern, sich übers Internet zu finden. Er sieht nur die Internetadressen, nie den Ton. Leer = Anrufe nur im eigenen Netz.')),
        field(T('TURN-Server (optional)'), turn, T('Relais für strenge Firmennetze, in denen keine direkte Verbindung klappt, z. B. ein eigener coturn.')),
        field(T('TURN-Benutzername'), user),
        field(T('TURN-Passwort'), pass, T('Wer an einem Anruf teilnimmt, erhält diese Zugangsdaten im Browser. Nimm eigene, nur für diesen Zweck.')),
        h('div', { class: 'row', style: 'margin-top:14px' },
          btn(T('Speichern'), async () => {
            if (await run(() => api('PATCH', 'chat/callserver', { stun: stun.value, turn: turn.value, turn_user: user.value, turn_pass: pass.value }), T('Gespeichert.'))) go('#/chat');
          }, 'primary'),
          h('a', { class: 'btn ghost', href: '#/chat' }, T('Abbrechen')))));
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
  // <gw-waehrung> Land und Währung: jede Person sieht Beträge in der Währung ihres Landes (Kurse vom Server, je 1 USD)
  const FX = { uid: 0, currency: 'CHF', rates: {}, countries: {}, date: '', source: '' };
  async function fxLoad() { try { Object.assign(FX, await api('GET', 'fx')); } catch (e) { /* ohne Kurse: Originalwährungen */ } }
  const countryName = (c) => { try { return new Intl.DisplayNames([k9Lang.locale || 'de'], { type: 'region' }).of(c) || c; } catch (e) { return c; } };
  const countryGuess = () => { const m = /-([A-Z]{2})$/.exec(navigator.language || ''); return m ? m[1] : ''; };
  function countrySelect(codes, value) {
    const list = [...codes].map((c) => [c, countryName(c)]).sort((a, b) => a[1].localeCompare(b[1], k9Lang.locale || 'de'));
    const sel = h('select', { required: true }, h('option', { value: '' }, T('Land wählen …')), list.map(([c, n]) => h('option', { value: c }, n)));
    sel.value = value && codes.includes(value) ? value : '';
    return sel;
  }
  // Betrag in die Währung der Person umrechnen (null, wenn kein Kurs bekannt)
  function fxConv(n, cur) {
    const c = String(cur || '').slice(0, 3).toUpperCase();
    if (!c || c === FX.currency) return Number(n || 0);
    const a = FX.rates[c], b = FX.rates[FX.currency];
    return a && b ? Number(n || 0) / a * b : null;
  }
  // {Währung: Betrag} als Text in der eigenen Währung; fremde Originalbeträge in Klammern, ohne Kurs bleiben sie für sich
  function fxText(m, fmt, short) {
    const f = fmt || ((n) => Number(n || 0).toLocaleString(k9Lang.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
    let total = 0, has = false; const orig = [], loose = [];
    Object.entries(m || {}).forEach(([c, v]) => {
      const x = fxConv(v, c), cc = String(c).slice(0, 3).toUpperCase();
      if (x === null) { loose.push(cc + ' ' + f(v)); return; }
      total += x; has = true; orig.push([cc, v]);
    });
    const foreign = orig.some(([c]) => c !== FX.currency);
    const main = has ? FX.currency + ' ' + f(total) + (foreign && !short ? ' (' + orig.map(([c, v]) => c + ' ' + f(v)).join(' + ') + ')' : '') : '';
    return [main].concat(loose).filter(Boolean).join(' · ') || FX.currency + ' ' + f(0);
  }
  const fxSum = (m) => Object.entries(m || {}).reduce((a, [c, v]) => a + (fxConv(v, c) || 0), 0);
  // Wer noch kein Land hat, wählt es einmal (danach sieht er alles in seiner Währung)
  function countryAsk() {
    if (!state.user || state.user.country || !Object.keys(FX.countries).length || document.querySelector('.dlg.land')) return;
    const sel = countrySelect(Object.keys(FX.countries), countryGuess());
    const dlg = h('dialog', { class: 'dlg land' });
    const err = h('div');
    dlg.append(h('h2', {}, T('In welchem Land bist du?')), h('p', { class: 'muted' }, T('Danach zeigt das Portal alle Beträge in deiner Währung, umgerechnet zum aktuellen Kurs. Ändern kannst du es jederzeit im Profil.')),
      h('form', { class: 'form', onsubmit: async (e) => { e.preventDefault(); clear(err);
        try { state.user = (await api('PATCH', 'me', { country: sel.value })).user; await fxLoad(); dlg.close(); dlg.remove(); render(); }
        catch (ex) { err.append(h('div', { class: 'error' }, ex.message)); } } },
      field(T('Land'), sel, ''), err, h('button', { type: 'submit', class: 'primary' }, T('Speichern'))));
    dlg.addEventListener('cancel', (e) => e.preventDefault());
    document.body.append(dlg); dlg.showModal();
  }
  async function render() {
    const seq = ++renderSeq;
    let parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map((p) => { try { return decodeURIComponent(p); } catch (e) { return p; } });
    document.getElementById('toasts').className = '';
    if (wizard.step >= 2 && state.user) { clear($app); return setupView(); }
    if (!state.user) {
      callEnd(true); cwSync();
      clear($app);
      if (brand.setup) return setupView(parts[0] === 'einladung' ? parts[1] : '');
      if (parts[0] === 'einladung' && parts[1]) return inviteView(parts[1]);
      return loginView();
    }
    if (parts[0] === 'einladung') { toast(T('Du bist bereits angemeldet. Zum Einlösen bitte zuerst abmelden.'), true); parts = []; }
    if (!people.loaded) await loadPeople();
    if (FX.uid !== state.user.id || FX.forCountry !== (state.user.country || '')) { FX.uid = state.user.id; FX.forCountry = state.user.country || ''; await fxLoad(); }
    if (!state.user.country && !state.user.key_scope) setTimeout(countryAsk, 400);
    const main = h('main', { class: 'main' }, h('p', { class: 'loading' }, T('Lädt …')));
    clear($app).append(h('div', { class: 'layout' }, shell(parts.join('/')), h('div', { class: 'col' }, topbar(parts.join('/')), gwSubTabs(parts.join('/')), main)));
    $app.querySelector('.layout').append(mobNav(parts.join('/')));  // <gw-oberflaeche> Handy
    updBar(main);
    loadBell();
    cwSync(); if (!chat.channels.length) chatCount();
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
    const land = countrySelect(inv.countries || [], countryGuess());
    box.append(h('form', { class: 'form', onsubmit: async (e) => {
      e.preventDefault();
      clear(err);
      if (pw.value !== pw2.value) { err.append(h('div', { class: 'error' }, T('Die beiden Passwörter sind nicht gleich.'))); return; }
      try {
        const r = await api('POST', 'register', { token, username: name.value, display_name: display.value, password: pw.value, country: inv.reset ? '' : land.value });
        state.user = r.user; toast(T('Willkommen, ') + r.user.display_name + '!'); go('#/');
      } catch (ex) { err.append(h('div', { class: 'error' }, ex.message)); }
    } },
      inv.reset
        ? h('p', {}, T('Neues Passwort für das Konto '), h('b', {}, inv.username), ' festlegen.')
        : h('p', {}, inv.name ? T('Hallo ') + inv.name + '! ' : '', T('Du wurdest als '), h('b', {}, ROLES[inv.role]), T(' eingeladen.'), inv.name ? T(' Wähle nur noch ein Passwort.') : T(' Lege dein Konto an.')),
      inv.reset ? null : field(T('Benutzername'), name, T('3 bis 24 Zeichen: Buchstaben, Ziffern, Punkt, Strich')),
      inv.reset ? null : field(T('Anzeigename'), display, T('So sehen dich die anderen. Leer = Benutzername.')),
      inv.reset ? null : field(T('Land'), land, T('Darin siehst du alle Beträge, umgerechnet in deine Währung.')),
      field(T('Passwort'), pw, T('Mindestens 8 Zeichen')), field(T('Passwort wiederholen'), pw2), err,
      h('button', { type: 'submit', class: 'primary' }, inv.reset ? T('Passwort speichern') : T('Konto anlegen'))));
  }

  // ------------------------------------------------------------ Übersicht

  const ago = (iso) => {
    const ms = Date.now() + people.skew - Date.parse(iso), min = Math.floor(ms / 60000), hrs = Math.floor(min / 60), days = Math.floor(hrs / 24);
    return isNaN(ms) ? '' : min < 1 ? T('gerade eben') : min < 60 ? k9Lang.ago(min, 'Min.') : hrs < 24 ? k9Lang.ago(hrs, 'Std.') : days === 1 ? T('gestern') : days < 30 ? k9Lang.ago(days, 'Tagen') : fmtDate(iso, true);
  };
  const dashHead = (title, sub, action) => h('div', { class: 'dash-h' }, h('div', {}, h('h2', {}, title), sub ? h('p', {}, sub) : null), action || null);
  // <gw-runde5:actT> Aktivitätstexte speichert der Server auf Deutsch; in der englischen Oberfläche übersetzt actT() die bekannten
  // Vorlagen. Titel, Namen und Pfade bleiben, wie sie sind. Unbekannte Texte erscheinen unverändert.
  const ACT_W = { neu: 'new', bestaetigt: 'confirmed', 'in arbeit': 'in progress', in_arbeit: 'in progress', behoben: 'fixed', geschlossen: 'closed',
    'nicht reproduzierbar': 'not reproducible', duplikat: 'duplicate', diskussion: 'discussion', geplant: 'planned', umgesetzt: 'done', abgelehnt: 'rejected',
    offen: 'open', pruefen: 'review', erledigt: 'done', abgebrochen: 'cancelled', freigegeben: 'approved', 'nicht mehr freigegeben': 'no longer approved',
    'wieder zu prüfen': 'to review again', 'freigegeben (jetzt spielen)': 'released (play now)', 'in den Zeitplan gelegt': 'scheduled',
    'zurückgehalten': 'held back', fertig: 'finished', 'mit Fehler beendet': 'ended with an error', 'Konzept freigegeben': 'concept approved',
    'Änderung gewünscht': 'change requested', 'Import ins Spiel beauftragt': 'import into the game requested', 'im Spiel': 'in the game',
    Absturz: 'Crash', Bug: 'Bug', Idee: 'Idea', Changelog: 'Changelog', Übergabe: 'Handover', Leistungsheft: 'Specification', Testbericht: 'Test report',
    'nur auf Knopfdruck': 'only on demand', ausgeschaltet: 'switched off', 'keine Tage': 'no days' };
  const actW = (w) => ACT_W[w] || ACT_W[String(w).toLowerCase()] || w;
  const ACT_DAYS = { Mo: 'Mon', Di: 'Tue', Mi: 'Wed', Do: 'Thu', Fr: 'Fri', Sa: 'Sat', So: 'Sun' };
  const ACT_RULES = [
    [/^Auftrag #(\d+) wieder offen \(kein Herzschlag\): ([\s\S]*)$/, (m) => `Job #${m[1]} open again (no heartbeat): ${m[2]}`],
    [/^Auftrag #(\d+): ([\s\S]*) \((offen|in_arbeit|pruefen|erledigt|abgebrochen)\)$/, (m) => `Job #${m[1]}: ${m[2]} (${actW(m[3])})`],
    [/^Auftrag #(\d+): ([\s\S]*)$/, (m) => `Job #${m[1]}: ${m[2]}`],
    [/^Kommentar zu Auftrag #(\d+)$/, (m) => `Comment on job #${m[1]}`],
    [/^([\s\S]+) übernimmt Auftrag #(\d+)$/, (m) => `${m[1]} takes job #${m[2]}`],
    [/^Bug #(\d+) gemeldet: ([\s\S]*)$/, (m) => `Bug #${m[1]} reported: ${m[2]}`],
    [/^(Bug|Idee) #(\d+): Status «([^»]*)»$/, (m) => `${actW(m[1])} #${m[2]}: status “${actW(m[3])}”`],
    [/^(Absturz|Bug|Idee) #(\d+) aus dem Spiel gemeldet: ([\s\S]*)$/, (m) => `${actW(m[1])} #${m[2]} reported from the game: ${m[3]}`],
    [/^Absturz #(\d+) erneut gemeldet( – wieder geöffnet)?$/, (m) => `Crash #${m[1]} reported again${m[2] ? ' – reopened' : ''}`],
    [/^Neue Idee: ([\s\S]*)$/, (m) => `New idea: ${m[1]}`],
    [/^Kommentar zu (Bug|Idee) #(\d+)$/, (m) => `Comment on ${actW(m[1]).toLowerCase()} #${m[2]}`],
    [/^(Bug|Idee) #(\d+) in #(\d+) zusammengeführt(?: – #(\d+) wieder geöffnet)?$/, (m) => `${actW(m[1])} #${m[2]} merged into #${m[3]}${m[4] ? ` – #${m[4]} reopened` : ''}`],
    [/^Idee #(\d+) in Bug #(\d+) umgewandelt: ([\s\S]*)$/, (m) => `Idea #${m[1]} turned into bug #${m[2]}: ${m[3]}`],
    [/^Bug #(\d+) in Idee #(\d+) umgewandelt: ([\s\S]*)$/, (m) => `Bug #${m[1]} turned into idea #${m[2]}: ${m[3]}`],
    [/^Neuer Build: ([\s\S]*)$/, (m) => `New build: ${m[1]}`],
    [/^Build «unbekannt» automatisch angelegt \(noch kein Build eingetragen\)$/, () => 'Build “unknown” created automatically (no build entered yet)'],
    [/^Neuer Code-Stand ([\s\S]*) \((\d+) Dateien\)$/, (m) => `New code snapshot ${m[1]} (${m[2]} files)`],
    [/^Audit: ([\s\S]*) \((\d+) Funde\)$/, (m) => `Audit: ${m[1]} (${m[2]} findings)`],
    [/^Gesamtbild neu erstellt: (\d+) zu klären, (\d+) doppelt$/, (m) => `Big picture rebuilt: ${m[1]} to clarify, ${m[2]} duplicate`],
    [/^Neues Gesamtbild angefordert \(Auftrag #(\d+)(, Zeitplan)?\)$/, (m) => `New big picture requested (job #${m[1]}${m[2] ? ', schedule' : ''})`],
    [/^Zeitplan des Gesamtbilds: alle (\d+) Stunden$/, (m) => `Big picture schedule: every ${m[1]} hours`],
    [/^Zeitplan des Gesamtbilds: (täglich|werktags) um ([\d:]+) \(([^)]*)\)$/, (m) => `Big picture schedule: ${m[1] === 'täglich' ? 'daily' : 'on weekdays'} at ${m[2]} (${m[3]})`],
    [/^Zeitplan des Gesamtbilds: ([\s\S]*)$/, (m) => `Big picture schedule: ${actW(m[1])}`],
    [/^Übergabe hochgeladen(?: \(Agent ([^)]*)\))?: ([\s\S]*)$/, (m) => `Handover uploaded${m[1] ? ` (agent ${m[1]})` : ''}: ${m[2]}`],
    [/^Neues Asset gewünscht: ([\s\S]*)$/, (m) => `New asset requested: ${m[1]}`],
    [/^Werkstatt ([\s\S]*): (Konzept freigegeben|Änderung gewünscht|Import ins Spiel beauftragt|im Spiel)$/, (m) => `Workshop ${m[1]}: ${actW(m[2])}`],
    [/^Asset gelöscht: ([\s\S]*)$/, (m) => `Asset deleted: ${m[1]}`],
    [/^Asset zu prüfen: ([\s\S]*) \(Fassung (\d+)\)$/, (m) => `Asset to review: ${m[1]} (version ${m[2]})`],
    [/^Asset ([\s\S]*), Fassung (\d+): (freigegeben|abgelehnt|wieder zu prüfen)([\s\S]*)$/, (m) => `Asset ${m[1]}, version ${m[2]}: ${actW(m[3])}${m[4]}`],
    [/^hat ([\s\S]*) ins Team aufgenommen\.$/, (m) => `added ${m[1]} to the team.`],
    [/^Neue Teamrolle: ([\s\S]*)\.$/, (m) => `New team role: ${m[1]}.`],
    [/^Teamrolle ([\s\S]*) geändert\.$/, (m) => `Team role ${m[1]} changed.`],
    [/^Teamrolle ([\s\S]*) gelöscht\.$/, (m) => `Team role ${m[1]} deleted.`],
    [/^hat einen eigenen Agenten angelegt: ([\s\S]*) \(([^)]*)\)\.$/, (m) => `created their own agent: ${m[1]} (${m[2]}).`],
    [/^Agent ([\s\S]*) (freigegeben|nicht mehr freigegeben)\.$/, (m) => `Agent ${m[1]} ${actW(m[2])}.`],
    [/^Das Konto von ([\s\S]*) wurde gelöscht\.$/, (m) => `The account of ${m[1]} was deleted.`],
    [/^ist dem Team beigetreten\.$/, () => 'joined the team.'],
    [/^Zeitplan der A\.I-Testspiele: ausgeschaltet$/, () => 'AI test play schedule: switched off'],
    [/^Zeitplan der A\.I-Testspiele: ([\s\S]*), ([\d:]+)–([\d:]+) Uhr \(([^)]*)\)$/, (m) => `AI test play schedule: ${m[1] === 'keine Tage' ? 'no days' : m[1].split(', ').map((d) => ACT_DAYS[d] || d).join(', ')}, ${m[2]}–${m[3]} (${m[4]})`],
    [/^Einstellungen der A\.I-Testspiele geändert$/, () => 'AI test play settings changed'],
    [/^Abholer meldet sich \(Rechner ([^)]*)\)$/, (m) => `Runner checking in (machine ${m[1]})`],
    [/^A\.I-Test #(\d+) gestartet( im Zeitfenster)?: ([\s\S]*)$/, (m) => `AI test #${m[1]} started${m[2] ? ' in the time window' : ''}: ${m[3]}`],
    [/^A\.I-Testauftrag #(\d+): ([\s\S]*)$/, (m) => `AI test job #${m[1]}: ${m[2]}`],
    [/^A\.I-Test #(\d+) gelöscht: ([\s\S]*)$/, (m) => `AI test #${m[1]} deleted: ${m[2]}`],
    [/^A\.I-Test #(\d+) (freigegeben \(jetzt spielen\)|in den Zeitplan gelegt|zurückgehalten|abgebrochen|fertig|mit Fehler beendet): ([\s\S]*)$/, (m) => `AI test #${m[1]} ${actW(m[2])}: ${m[3]}`],
    [/^Neue Umfrage: ([\s\S]*)$/, (m) => `New survey: ${m[1]}`],
    [/^Umfrage beendet: ([\s\S]*)$/, (m) => `Survey closed: ${m[1]}`],
    [/^Antwort auf die Umfrage «([\s\S]*)»$/, (m) => `Answer to the survey “${m[1]}”`],
    [/^Umfrage zum Build ausgefüllt$/, () => 'Build survey filled in'],
    [/^Neues Kapitel: ([\s\S]*)$/, (m) => `New chapter: ${m[1]}`],
    [/^Kapitel bearbeitet: ([\s\S]*)$/, (m) => `Chapter edited: ${m[1]}`],
    [/^Änderungsvorschlag zu «([\s\S]*)»$/, (m) => `Change suggestion for “${m[1]}”`],
    [/^Vorschlag angenommen in «([\s\S]*)»$/, (m) => `Suggestion accepted in “${m[1]}”`],
    [/^A\.I Memory geändert: ([\s\S]*)$/, (m) => `A.I Memory changed: ${m[1]}`],
    [/^A\.I Memory neu: ([\s\S]*)$/, (m) => `A.I Memory new: ${m[1]}`],
    [/^Meilenstein erreicht: ([\s\S]*)$/, (m) => `Milestone reached: ${m[1]}`],
    [/^Aufgabe erledigt: ([\s\S]*)$/, (m) => `Task done: ${m[1]}`],
    [/^(Changelog|Übergabe|Leistungsheft|Testbericht): ([\s\S]*)$/, (m) => `${actW(m[1])}: ${m[2]}`],
  ];
  const actT = (text) => {
    if (k9Lang.current === 'de' || typeof text !== 'string') return text;
    for (const [re, fn] of ACT_RULES) { const m = text.match(re); if (m) return fn(m); }
    return T(text);
  };
  window.gwActT = actT;  // fuer die Pruefung (test.py)
  function feedCard(d) {
    const box = h('div', { class: 'sc' });
    const draw = (data, page) => add(clear(box), [h('div', { class: 'sc-h' }, h('div', {}, h('h3', {}, T('Letzte Aktivität')), h('p', {}, T('Was im Team zuletzt passiert ist')))),
      data.activity.length
        ? h('ul', { class: 'act' }, data.activity.map((a) => h('li', {}, a.author ? ava(a.author, 32) : h('span', { class: 'ava ini', style: 'width:32px;height:32px;--h:210' }, '·'),
          h('div', { class: 'act-t' }, h('p', {}, a.author ? h('b', {}, a.author + ' ') : null, a.link ? h('a', { href: a.link }, actT(a.text)) : actT(a.text)),
            h('time', { title: fmtDate(a.created_at) }, ago(a.created_at))))))
        : h('p', { class: 'muted' }, T('Noch nichts passiert.')),
      pager(page, data.activity_total || 0, async (p) => { const nd = await api('GET', 'dashboard?page=' + p); draw(nd, p); }, data.page_size)]);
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
    const grad = sv('linearGradient', { id: 'flowfill', x1: 0, y1: 0, x2: 0, y2: 1 });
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
    const peak = aktivKarte({ period: localStorage.getItem('gw-aktiv') || 'Woche', series: aktivSeries(days, today),  // <gw-rueckmeldungen>
      updated: T('Stand ') + new Date().toLocaleTimeString(k9Lang.locale, { hour: '2-digit', minute: '2-digit' }) });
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
    if (tt) {  // <gw-runde4:gruss> beim allerersten Besuch «Willkommen», danach «Willkommen zurück»
      const wk = 'gw-welcomed-' + state.user.id;
      let seenBefore = false;
      try { seenBefore = !!localStorage.getItem(wk); localStorage.setItem(wk, '1'); } catch (e) { seenBefore = true; }
      tt.textContent = (seenBefore ? T('Willkommen zurück, ') : T('Willkommen, ')) + state.user.display_name.split(' ')[0];
    }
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
        peak,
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
              d.starter_url ? h('a', { class: 'btn primary small', href: d.starter_url, title: T('Lädt den Starter; er holt den neusten Build selbst') }, T('Herunterladen'))  // Übersicht lädt den Starter, wenn es einen gibt
                : b.downloadable ? h('a', { class: 'btn primary small', href: 'api/builds/' + b.id + '/download' }, T('Herunterladen')) : badge(T('Kein Download')),
              d.starter_url && b.downloadable ? h('a', { class: 'btn small', href: 'api/builds/' + b.id + '/download' }, T('Nur den Build (Zip)')) : null,
              h('a', { class: 'btn small', href: '#/test' }, T('Testplan')), h('a', { class: 'btn small', href: '#/builds' }, T('Alle Builds'))))
            : h('p', { class: 'muted' }, T('Es ist noch kein Build eingetragen.'))))));
  }

  // ------------------------------------------------------------ Kommentare

  // «Dort ergänzen» im Formular «Bug melden»: das schon Geschriebene (und gewählte Dateien) wandert in den Kommentar des bestehenden Bugs.
  let carryDraft = null;
  function commentsBlock(path, list, reload) {
    const carry = carryDraft && path === 'bugs/' + carryDraft.id ? carryDraft : null;
    if (carry) carryDraft = null;
    const text = mentionAttach(richArea(carry ? carry.body : '', carry ? 160 : 90, T('Kommentar schreiben … (@ erwähnt jemanden)')), mentionPlaceOf(path));  // <gw-erwaehnungen>
    const items = h('div', {});
    let all = list.length <= 8 || /\/c\d+$/.test(location.hash);
    const drawItems = () => add(clear(items), [all ? null : h('div', { class: 'more-row' }, btn((list.length - 5) + T(' ältere Kommentare anzeigen'), () => { all = true; drawItems(); }, 'ghost')),
      (all ? list : list.slice(-5)).map((c) => h('div', { class: 'comment' + (mentionMine(c.body, c.user_id) ? ' mentioned' : ''), id: 'gwc-' + c.id },
        h('div', { class: 'by' }, ava(c.author, 22), h('b', {}, c.author), ' · ', fmtDate(c.created_at),
          isAdmin() ? btn(T('Löschen'), async () => { if (confirm(T('Kommentar löschen?')) && await run(() => api('DELETE', 'comments/' + c.id))) reload(); }, 'ghost') : null),
        clip(mentionize(rich(c.body)), 300)))]);
    setTimeout(() => mentionFocus(items, location.hash.split('/').pop()), 80);
    drawItems();
    const cardNode = h('div', { class: 'card' }, h('h2', {}, T('Kommentare (') + list.length + ')'), items,
      !canWrite(path.startsWith('jobs') ? 'auftraege' : path.startsWith('bugs') ? 'bugs' : location.hash.startsWith('#/story') ? 'story/ideen' : 'ideen') ? h('p', { class: 'muted small' }, T('Du darfst hier nur lesen.')) : h('div', { class: 'form' },
        carry ? h('p', { class: 'small carry-note' }, T('Aus deiner angefangenen Meldung übernommen') + (carry.files.length ? T(', samt ') + carry.files.length + (carry.files.length === 1 ? T(' Datei') : T(' Dateien')) : '') + T('. Noch nicht gesendet: prüfen, anpassen und «Kommentar senden» drücken.')) : null,
        text,
        h('div', {}, btn(T('Kommentar senden'), async () => {
          if (!text.value.trim()) return;
          if (await run(() => api('POST', path + '/comments', { body: mentionEncode(text, text.value) }))) {
            if (carry && carry.files.length) { try { await uploadFiles(carry.id, carry.files); } catch (ex) { toast(T('Kommentar gespeichert, aber eine Datei wurde abgelehnt: ') + ex.message, true); } }
            reload();
          }
        }, 'primary'))));
    if (carry) setTimeout(() => cardNode.scrollIntoView({ block: 'center' }), 60);
    return cardNode;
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
            h('div', { class: 'kid' }, h('span', { class: 'sev ' + b.severity, title: SEVERITY[b.severity] }), '#' + b.id, b.area ? ' · ' + T(b.area) : ''),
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
        h('div', {}, h('b', {}, b.title, b.merged ? [' ', mergedTag(b)] : null), h('small', {}, h('span', { class: 'sev ' + b.severity }), SEVERITY[b.severity] + (b.area ? ' · ' + T(b.area) : '') + (b.source ? ' · ' + (b.source === 'absturz' ? T('Absturz') : T('aus dem Spiel')) : '') + (b.metoo ? ' · +' + b.metoo + ' auch' : '')))) },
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
        select([['', T('Alle Builds')], ...builds.map((b) => [b.id, b.label])], bugFilter.build, { 'aria-label': T('Build'), onchange: (e) => { bugFilter.build = e.target.value; pageOf.bugs = 1; draw(); } }),
        h('input', { type: 'search', placeholder: T('Suchen …'), value: bugFilter.text, oninput: (e) => { bugFilter.text = e.target.value; pageOf.bugs = 1; draw(); } }),
        filterSel(),
        h('span', { class: 'tb-right' }, autoMatchButton('bug', () => bugs, bugText, (b) => '#/bugs/' + b.id, (b) => pill(BUG_STATUS[b.status] || b.status, BUG_BADGE[b.status]), () => bugsView(main, [])), menu)),
      h('div', { class: board ? '' : 'card flat dt-card' }, listBox));
    draw();
  }

  async function uploadFiles(bugId, files) {
    for (const f of files) {
      const type = f.type || (/\.(txt|log)$/i.test(f.name) ? 'text/plain' : '');
      await api('PUT', 'bugs/' + bugId + '/files?name=' + encodeURIComponent(f.name || 'bild.png'), undefined, { body: f, type: type || 'application/octet-stream' });
    }
  }

  async function bugForm(main, bug) {
    const { builds } = await api('GET', 'builds');
    // <gw-runde4:f3> Ohne Build trotzdem melden: das Portal legt beim Absenden den Build «unbekannt» an.
    const v = bug || { title: '', description: '', steps: '', expected: '', build_id: builds.length ? builds[0].id : '', severity: 'mittel', area: '' };
    const title = h('input', { type: 'text', value: v.title, maxlength: 160, required: true, placeholder: T('Kurz: Was geht schief?') });
    const build = builds.length ? select(lastBuilds(builds, v.build_id).map((b) => [b.id, b.label + ' (' + fmtDate(b.created_at, true) + ')']), v.build_id, { required: true })
      : select([['', T('unbekannt (noch kein Build eingetragen)')]], '');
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
        if (bug) await api('PATCH', 'bugs/' + id, body); else { id = (await api('POST', 'bugs', body)).id; await logReportTime('#/bugs/' + id, 'Bug gemeldet'); }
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
      field(T('Bildschirmfotos / Protokoll'), fileIn, T('PNG, JPG, WEBP, GIF, .txt, .log – je höchstens 12 MB')), pendBox, bug ? null : reportTimeField(), err,
      h('div', { class: 'row' }, h('button', { type: 'submit', class: 'primary' }, bug ? T('Speichern') : T('Bug melden')), h('a', { class: 'btn', href: bug ? '#/bugs/' + bug.id : '#/bugs' }, T('Abbrechen'))));
    reportCheck('bug', () => ({ title: title.value, text: desc.value, steps: steps.value, expected: expected.value, files: pending.length }), !bug).attach(form, err);  // <gw-rueckmeldungen>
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
            bug ? null : h('a', { class: 'btn ghost', href: '#/bugs/' + it.id, onclick: () => {
              const nl = String.fromCharCode(10), val = (x) => (x.value || '').trim();
              const body = [val(title) ? '**' + val(title) + '**' : '', val(desc),
                val(steps) ? '**' + T('Schritte zum Nachstellen') + '**' + nl + nl + val(steps) : '', val(expected) ? '**' + T('Erwartet') + '**' + nl + nl + val(expected) : ''].filter(Boolean).join(nl + nl);
              if (!body && !pending.length) return;
              const opt = build.selectedOptions && build.selectedOptions[0];
              carryDraft = { id: it.id, files: pending.slice(), body: body + (body ? nl + nl : '') + (opt && build.value ? T('Build: ') + opt.textContent.trim() + ' · ' : '') + T('Art: ') + T(kind.value) + T(' · Wie oft: ') + T(often.value) };
            } }, T('Dort ergänzen'))),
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
    const mine = bug.user_id === state.user.id, admin = isAdmin();
    const builds = admin ? (await api('GET', 'builds')).builds : [];
    const patch = (body, ok) => run(() => api('PATCH', 'bugs/' + bug.id, body), ok || T('Gespeichert.')).then((done) => done && reload());
    const pick = (opts, val, key, ok) => select(opts, val, { class: 'ds-sel', onchange: (e) => patch({ [key]: e.target.value === '' ? null : (/_id$/.test(key) ? Number(e.target.value) : e.target.value) }, ok) });
    const text = (label, value) => (value ? h('section', { class: 'dsec' }, h('h3', {}, label), rich(value)) : null);
    const fileIn = h('input', { type: 'file', multiple: true, style: 'display:none', accept: 'image/png,image/jpeg,image/webp,image/gif,.txt,.log', onchange: async () => { if (await run(() => uploadFiles(bug.id, [...fileIn.files]), T('Hochgeladen.'))) reload(); } });
    const side = h('aside', { class: 'card flat dside' },
      h('h3', { class: 'ds-h' }, T('Details')),
      sideRow('flag', T('Status'), admin ? pick(Object.entries(BUG_STATUS), bug.status, 'status', T('Status geändert.')) : badge(BUG_STATUS[bug.status] || bug.status, BUG_BADGE[bug.status])),
      sideRow('alert', T('Schwere'), admin ? pick(Object.entries(SEVERITY), bug.severity, 'severity') : h('span', { class: 'ds-sev' }, h('span', { class: 'sev ' + bug.severity }), SEVERITY[bug.severity])),
      sideRow('star', T('Priorität'), admin ? pick(Object.entries(PRIO), bug.priority || 'normal', 'priority') : badge(PRIO[bug.priority] || T('Normal'), PRIO_BADGE[bug.priority])),
      sideRow('user', T('Zuständig'), admin ? pick([['', T('– niemand –')], ...[...people.byId.values()].map((u) => [u.id, u.display_name])], bug.assignee_id || '', 'assignee_id')
        : bug.assignee ? byline(bug.assignee, 20) : h('span', { class: 'muted' }, T('Niemand'))),
      sideRow('box', T('Build'), bug.build_label || '–'),
      sideRow('check', T('Behoben in'), admin ? pick([['', '–'], ...builds.map((b) => [b.id, b.label])], bug.fixed_build_id || '', 'fixed_build_id') : (bug.fixed_label || null)),
      sideRow('layers', T('Bereich'), bug.area ? T(bug.area) : '–'),
      sideRow('book', T('Vermerk'), admin ? h('input', { type: 'text', class: 'ds-in', value: bug.plan || '', maxlength: 200, placeholder: T('gelesen, geplant in …'), onchange: (e) => patch({ plan: e.target.value }) })
        : bug.plan ? null : h('span', { class: 'muted' }, T('Noch nicht gelesen'))),
      bug.plan ? h('div', { class: 'ds-plan' }, planTag(bug)) : null,
      sideRow('user', T('Gemeldet'), h('span', { class: 'ds-who' }, byline(bug.reporter, 20), h('small', { class: 'muted' }, fmtDate(bug.created_at)))),
      bug.metoo ? sideRow('team', T('Ich auch'), h('span', { title: (bug.metoo_names || []).join(', ') }, bug.metoo + ' · ' + (bug.metoo_names || []).slice(0, 3).join(', '))) : null,
      bug.source ? sideRow('flask', T('Herkunft'), badge(SOURCE[bug.source] || bug.source, 'cy')) : null,
      bug.merged ? sideRow('swap', T('Zusammengeführt'), mergedTag(bug)) : null,
      admin ? h('div', { class: 'ds-danger' }, iconBtn('trash', T('Bug löschen'), async () => { if (confirm(T('Bug #') + bug.id + T(' endgültig löschen?')) && await run(() => api('DELETE', 'bugs/' + bug.id), T('Gelöscht.'))) go('#/bugs'); }, 'danger ghost small')) : null);
    add(clear(main), [
      h('div', { class: 'dhead' },
        h('div', { class: 'dhead-t' },
          h('div', { class: 'dhead-k' }, iconLink('chevL', T('Bugs'), '#/bugs', 'ghost back'), idChip(T('Bug'), bug.id), badge(BUG_STATUS[bug.status] || bug.status, BUG_BADGE[bug.status])),
          h('h1', {}, bug.title)),
        h('div', { class: 'dhead-a row' },
          !mine && canWrite('bugs') ? h('button', { type: 'button', class: 'ibtn' + (bug.metoo_mine ? ' primary' : ''), onclick: async () => {
            const note = bug.metoo_mine ? '' : (prompt(T('Hast du denselben Fehler? Optional ein Satz dazu (Build, Umstände):')) || '');
            if (await run(() => api('POST', 'bugs/' + bug.id + '/metoo', { note }), bug.metoo_mine ? T('Zurückgenommen.') : T('Danke, gezählt. Du erfährst, wenn sich hier etwas tut.'))) reload();
          } }, icon('team'), h('span', {}, (bug.metoo_mine ? T('Du auch') : T('Ich auch')) + (bug.metoo ? ' · ' + bug.metoo : ''))) : null,
          r4JobFrom('bug', bug.id),
          (mine || admin) ? iconLink('pen', T('Bearbeiten'), '#/bugs/' + bug.id + '/bearbeiten') : null)),
      dupBanner(bug),
      h('div', { class: 'dgrid' },
        h('div', { class: 'dmain' },
          h('div', { class: 'card flat dtext' },
            text(T('Beschreibung'), bug.description), text(T('Schritte zum Nachstellen'), bug.steps), text(T('Erwartetes Verhalten'), bug.expected),
            !(bug.description || bug.steps || bug.expected) ? h('p', { class: 'muted' }, T('Keine weitere Beschreibung.')) : null),
          h('div', { class: 'card flat' },
            h('div', { class: 'dsec-h' }, h('h3', {}, T('Anhänge'), bug.files.length ? h('span', { class: 'dcount' }, bug.files.length) : null), fileIn,
              canWrite('bugs') ? iconBtn('clip', T('Datei anhängen'), () => fileIn.click(), 'small') : null),
            bug.files.length ? gallery(bug.files) : h('p', { class: 'muted small' }, T('Keine Anhänge. Bildschirmfotos helfen beim Nachstellen.'))),
          linksCard('bug', bug.id, bug),
          commentsBlock('bugs/' + bug.id, bug.comment_list, reload)),
        side)]);
    bugExtras(main, bug);  // <gw-rueckmeldungen>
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
      h('div', { class: 'toolbar' }, list.tools, select([['beliebt', T('Beliebteste zuerst')], ['neu', T('Neueste zuerst')]], ideaSort, { 'aria-label': T('Sortierung'), onchange: (e) => { ideaSort = e.target.value; reload(); } }),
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
            if (idea) await api('PATCH', 'ideas/' + id, data); else { id = (await api('POST', 'ideas', data)).id; await logReportTime(ctx.base + id, ctx.story ? 'Story-Idee eingereicht' : 'Idee eingereicht'); }
            for (const m of sim.picked()) await api('POST', 'ideas/' + id + '/xrefs', { kind: m.kind, target_id: m.target_id, block_index: m.block_index });
            toast(T('Gespeichert.')); go(ctx.base + id);
          } catch (ex) { err.append(h('div', { class: 'error' }, ex.message)); }
        } }, field(T('Titel'), title), ctx.story && !idea ? null : field(T('Kategorie'), cat), fieldBox(T('Beschreibung'), body), idea ? null : reportTimeField(), err,
          h('div', { class: 'row' }, h('button', { type: 'submit', class: 'primary' }, idea ? T('Speichern') : (ctx.story ? T('Story-Idee einreichen') : T('Idee einreichen'))), h('a', { class: 'btn', href: idea ? ctx.base + idea.id : ctx.list }, T('Abbrechen')))),
        sim.el));
    reportCheck(ctx.story ? 'story' : 'idea', () => ({ title: title.value, text: body.value }), !idea).attach(main.querySelector('form'), err);  // <gw-rueckmeldungen>
  }
  async function ideaDetail(main, id, edit, ctx) {
    ctx = ctx || IDEAS_CTX;
    const { idea } = await api('GET', 'ideas/' + encodeURIComponent(id));
    if (edit) return ideaForm(main, idea, ctx);
    const reload = () => ideaDetail(main, id, false, ctx);
    const mine = idea.user_id === state.user.id, admin = isAdmin();
    const files = idea.files || [];
    const mayAdd = (mine || admin) && canWrite(ctx.story ? 'story/ideen' : 'ideen');
    const kind = ctx.story ? T('Story-Idee') : T('Idee');
    const fileIn = h('input', { type: 'file', multiple: true, style: 'display:none', accept: 'image/png,image/jpeg,image/webp,image/gif', onchange: async () => { if (await run(() => uploadIdeaFiles(idea.id, [...fileIn.files]), T('Hochgeladen.'))) reload(); } });
    const patch = (body, ok) => run(() => api('PATCH', 'ideas/' + idea.id, body), ok || T('Gespeichert.')).then((done) => done && reload());
    const side = h('aside', { class: 'card flat dside' },
      h('h3', { class: 'ds-h' }, T('Details')),
      sideRow('star', T('Stimmen'), voteButton(idea, reload)),
      sideRow('flag', T('Status'), admin ? select(Object.entries(IDEA_STATUS), idea.status, { class: 'ds-sel', onchange: (e) => patch({ status: e.target.value }, T('Status geändert.')) }) : badge(IDEA_STATUS[idea.status] || idea.status, IDEA_BADGE[idea.status])),
      idea.category ? sideRow('tag', T('Kategorie'), h('span', { class: 'tag' }, T(idea.category))) : null,
      sideRow('book', T('Vermerk'), admin ? h('input', { type: 'text', class: 'ds-in', value: idea.plan || '', maxlength: 200, placeholder: T('gelesen, geplant in …'), onchange: (e) => patch({ plan: e.target.value }) })
        : idea.plan ? null : h('span', { class: 'muted' }, T('Noch nicht gelesen'))),
      idea.plan ? h('div', { class: 'ds-plan' }, planTag(idea)) : null,
      sideRow('user', T('Eingereicht'), h('span', { class: 'ds-who' }, byline(idea.author, 20), h('small', { class: 'muted' }, fmtDate(idea.created_at)))),
      idea.merged ? sideRow('swap', T('Zusammengeführt'), mergedTag(idea)) : null,
      admin ? h('div', { class: 'ds-danger' }, iconBtn('trash', ctx.story ? T('Story-Idee löschen') : T('Idee löschen'), async () => { if (confirm(T('Diese Idee endgültig löschen?')) && await run(() => api('DELETE', 'ideas/' + idea.id), T('Gelöscht.'))) go(ctx.list); }, 'danger ghost small')) : null);
    add(clear(main), [
      h('div', { class: 'dhead' },
        h('div', { class: 'dhead-t' },
          h('div', { class: 'dhead-k' }, iconLink('chevL', ctx.story ? T('Story-Ideen') : T('Spielideen'), ctx.list, 'ghost back'), idChip(kind, idea.id), badge(IDEA_STATUS[idea.status] || idea.status, IDEA_BADGE[idea.status])),
          h('h1', {}, idea.title)),
        h('div', { class: 'dhead-a row' },
          ctx.list === '#/ideen' ? r4JobFrom('idea', idea.id) : null,
          (mine || admin) ? iconLink('pen', T('Bearbeiten'), ctx.base + idea.id + '/bearbeiten') : null)),
      dupBanner(idea),
      h('div', { class: 'dgrid' },
        h('div', { class: 'dmain' },
          h('div', { class: 'card flat dtext' }, h('section', { class: 'dsec' }, h('h3', {}, T('Beschreibung')), rich(idea.body || T('Keine Beschreibung.')))),
          files.length || mayAdd ? h('div', { class: 'card flat' },
            h('div', { class: 'dsec-h' }, h('h3', {}, T('Bilder'), files.length ? h('span', { class: 'dcount' }, files.length) : null), mayAdd ? [fileIn, iconBtn('camera', T('Bild anhängen'), () => fileIn.click(), 'small')] : null),
            files.length ? gallery(files) : h('p', { class: 'muted small' }, T('Noch keine Bilder. Beim Bearbeiten lassen sich Bildschirmfotos auch mit Strg+V einfügen.'))) : null,
          linksCard('idea', idea.id, idea),
          xrefCard(idea, reload),
          commentsBlock('ideas/' + idea.id, idea.comment_list, reload)),
        side)]);
    ideaExtras(main, idea, ctx, reload);  // <gw-rueckmeldungen>
  }

  // ------------------------------------------------------------ Ähnlichkeit, Vergleich, Querverweise

  // Einfache Textähnlichkeit (TF-IDF und Kosinus) über Wortstämme, ganz im Browser.
  const STOP = new Set(('aber alle allem allen aller alles als also am an ander andere anderen auch auf aus bei beim bin bis bist da dabei damit dann das dass dein deine dem den denn der des dich die dies diese diesem diesen dieser dieses dir doch dort du durch ein eine einem einen einer eines einmal er es etwas euch euer für gegen gibt hab habe haben hat hatte hätte hier hin hinter ich ihm ihn ihr ihre ihrem ihren ihrer im in indem ins ist ja jede jedem jeden jeder jedes jetzt kann kein keine keinem keinen können könnte man manche mehr mein meine mich mir mit muss müssen nach nicht nichts noch nun nur ob oder ohne sehr sein seine seinem seinen seiner sich sie sind so solche soll sollte sondern sonst über um und uns unser unter vom von vor wann war waren warum was weil weiter welche welchem welchen welcher wenn wer werden wie wieder will wir wird wo wurde würde zu zum zur zwar zwischen eher ganz immer schon sowie wäre heute noch dass einer kommt geht macht steht wird' + ' the and for with from this that these those into onto have has had was were are is be been not but or of to in on at by an as it its can will would should could when what which who why how all any some more most also just than then there here our your their they them we you he she his her').split(' '));  // <gw-runde5> deutsche und englische Fuellwoerter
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
      chapters.map((c) => h('a', { href: SB() + c.id, class: c.id === currentId ? 'on' : '' }, h('span', {}, T(c.title)), c.open ? h('span', { class: 'cnt', title: T('offene Vorschläge') }, c.open) : null)));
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
    const { builds, keep, starter } = await api('GET', 'builds');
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
    const mayEdit = isAdmin() || trPerm('builds');
    const [top, ...rest] = builds;
    const meta = (b) => [
      h('span', { class: 'bchip' }, icon('clock'), fmtDate(b.created_at)),
      b.commit_hash ? h('span', { class: 'bchip mono', title: T('Stand (Commit)') }, icon('git'), b.commit_hash.slice(0, 10)) : null,
      b.size ? h('span', { class: 'bchip' }, icon('disk'), fmtSize(b.size)) : null];
    const dl = (b, primary) => (b.downloadable ? h('a', { class: 'btn ibtn ' + (primary ? 'primary' : ''), href: 'api/builds/' + b.id + '/download' }, icon('dl'), h('span', {}, T('Herunterladen')))
      : h('span', { class: 'bgone' }, b.file ? T('Nicht mehr verfügbar') : T('Ohne Datei')));
    const st = starter && starter.exe ? starter : null;
    const setup = isAdmin() ? starterButton(starter, reload) : null;
    add(clear(main), [
      header(T('Builds'), T('Spielbare Pakete von ') + brand.name + T('. Die letzten ') + keep + T(' Builds stehen zum Herunterladen bereit.'),
        setup ? setup[1] : null, mayEdit ? iconBtn('box', T('Build eintragen'), () => editBuild(null)) : null),
      top ? h('div', { class: 'bhero' },
        h('div', { class: 'bhero-main' },
          h('div', { class: 'bhero-k' }, h('span', { class: 'bpill' }, T('Aktueller Build')), meta(top)),
          h('h2', {}, top.label),
          top.notes ? h('div', { class: 'bhero-notes' }, clip(rich(top.notes), 240)) : h('p', { class: 'muted' }, T('Keine Hinweise zu diesem Build.')),
          h('div', { class: 'bhero-a' },
            st ? h('a', { class: 'btn ibtn primary', href: st.page_url, download: st.file, title: st.file + (st.version ? ' · ' + T('Version ') + st.version : '') }, icon('dl'), h('span', {}, T('Starter herunterladen'))) : null,
            dl(top, !st), can('test') ? iconLink('flask', T('Testplan'), '#/test/' + top.id) : null, can('bugs') ? iconLink('bug', T('Bug melden'), '#/bugs/neu') : null,
            mayEdit ? iconBtn('pen', T('Bearbeiten'), () => editBuild(top), 'ghost') : null),
          st ? h('p', { class: 'muted small', style: 'margin-top:10px' }, T('Der Starter wird einmal installiert und hält das Spiel danach selbst aktuell. Bei einem neuen Build lädt er nur, was sich geändert hat, statt jedes Mal das ganze Zip.')) : null),
        h('ol', { class: 'bsteps' },
          h('li', {}, h('b', {}, T('Herunterladen')), h('span', {}, st ? T('Den Starter oder das Zip des aktuellen Builds laden.') : T('Das Zip des aktuellen Builds laden.'))),
          h('li', {}, h('b', {}, T('Ganz entpacken')), h('span', {}, T('Dann das Spiel mit der Startdatei im entpackten Ordner starten. Hinweise stehen in der Beschreibung des Builds.'))),
          h('li', {}, h('b', {}, T('Firewall erlauben')), h('span', {}, T('Beim ersten Start Zugriff erlauben, sonst klappt der Mehrspieler nicht.'))))) : h('div', { class: 'empty' }, T('Es ist noch kein Build eingetragen.')),
      rest.length ? h('h3', { class: 'bsub' }, T('Frühere Builds')) : null,
      rest.length ? moreList(rest, (b) => h('div', { class: 'brow' + (b.downloadable ? '' : ' gone') },
        h('span', { class: 'brow-ic' }, icon('box')),
        h('div', { class: 'brow-t' }, h('b', {}, b.label), h('div', { class: 'brow-m' }, meta(b)), b.notes ? h('details', { class: 'brow-n' }, h('summary', {}, T('Hinweise')), clip(rich(b.notes), 130)) : null),
        h('div', { class: 'brow-a' }, dl(b, false),
          mayEdit ? h('button', { type: 'button', class: 'ibtn ghost only', title: T('Bearbeiten'), 'aria-label': T('Bearbeiten'), onclick: () => editBuild(b) }, icon('pen')) : null)), 6, 'blist', T('Ältere Builds anzeigen')) : null]);
  }

  // ------------------------------------------------------------ Changelog und Übergaben (schreibt meist Claude)

  const NOTES = {
    changelog: { kind: 'changelog', title: T('Changelog'), one: T('Eintrag'), add: T('Neuer Eintrag'), sub: T('Was sich am Spiel geändert hat. Claude trägt hier nach jeder Arbeitssitzung ein, was neu ist.'), empty: T('Noch kein Eintrag im Changelog.') },
    leistungsheft: { kind: 'spec', title: T('Leistungsheft'), one: T('Fassung'), add: T('Neuer Eintrag'), sub: T('Was das Spiel werden soll und in welchen Schritten wir dorthin kommen. Grundlage sind die Fragerunden zu Beginn; die Ideen aus dem Portal sind den Schritten zugeteilt.'), empty: T('Das Leistungsheft ist noch nicht eingestellt.') },
    uebergaben: { kind: 'handover', title: T('Übergaben'), one: T('Übergabe'), add: T('Neuer Eintrag'), sub: T('Der Arbeitsstand zwischen zwei Claude-Sitzungen: was erledigt ist, was offen ist, worauf man achten muss. So geht beim Wechsel nichts verloren.'), empty: T('Noch keine Übergabe gespeichert.') },
    testberichte: { kind: 'testbericht', title: T('Testberichte'), one: T('Testbericht'), add: T('Neuer Eintrag'), sub: T('Berichte von Testrunden, ob von Menschen oder KI-Agenten: mit Bildern, Logs und verknüpften Bugs. Neuste zuerst; die Suche oben findet auch Text in den Berichten.'), empty: T('Noch kein Testbericht gespeichert.') },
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
      clear(main).append(header(n ? T('Bearbeiten') + ': ' + cfg.one : cfg.add, null,  /* <gw-sectest:ui> */ btn(T('Abbrechen'), n ? () => go('#/' + page + '/' + n.id) : back)),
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
    if (page === 'leistungsheft' && (!parts[0] || parts[0] === 'k' || parts[0] === 'ref')) {
      const { notes } = await api('GET', 'notes?kind=' + cfg.kind);
      const n = notes[0];
      if (!n) { clear(main).append(header(cfg.title, cfg.sub, isAdmin() ? btn(cfg.add, () => go('#/' + page + '/neu'), 'primary') : null), h('div', { class: 'empty' }, cfg.empty)); return; }
      const headOf = (b, re) => { const m = re.exec(b.split('\n')[0]); return m ? m[1].replace(/[*`]/g, '').trim() : null; };
      const chapters = [];
      for (const b of n.blocks) {
        const t = headOf(b, /^##\s+(.*)$/);
        if (t != null || !chapters.length) chapters.push({ title: t != null ? t : T('Einleitung'), blocks: [] });
        chapters[chapters.length - 1].blocks.push(b);
      }
      let cur = Math.max(0, Math.min(chapters.length - 1, Number(parts[1]) || 0));
      // Sprung aus einem Vermerk («Schritt 4 – …», «Paket 62», «G7»): Kapitel und Abschnitt dazu suchen.
      let jump = -1, refText = '';
      if (parts[0] === 'ref') {
        try { refText = decodeURIComponent(parts.slice(1).join('/')); } catch (e) { refText = parts.slice(1).join('/'); }
        const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const tests = [];
        const st = /(?:Schritt|Step)\s+(\d+)/i.exec(refText);
        if (st) tests.push(new RegExp('^#{2,4}\\s+(?:Schritt|Step)\\s+' + st[1] + '(?!\\d)', 'i'));
        for (const m of refText.matchAll(/(?:Paket|Package)\s+(\d+)/gi)) tests.push(new RegExp('^#{2,4}\\s.*(?:Paket|Package)\\s+' + m[1] + '(?!\\d)', 'i'));
        const g = /\b(G\d+)\b/.exec(refText);
        if (g) tests.push(new RegExp('^#{2,4}\\s.*\\b' + g[1] + '\\b'), new RegExp('^\\s*[-*]?\\s*\\**' + g[1] + '\\b'));
        if (g || /Grundsatz|Grundsätze|Principle/i.test(refText)) tests.push(/^#{2,3}\s.*(Grundsatz|Grundsätze|Principle)/i);
        const words = refText.replace(/^[^A-Za-zÀ-ÿ0-9]+/, '').split(/\s+[–-]\s+|·/)[0].trim();
        if (words.length >= 4) tests.push(new RegExp('^#{2,4}\\s.*' + esc(words), 'i'));
        cur = -1;
        for (const re of tests) {
          chapters.some((c, ci) => c.blocks.some((b, bi) => (re.test(b.split('\n')[0]) ? ((cur = ci), (jump = bi), true) : false)));
          if (cur >= 0) break;
        }
        if (cur < 0) cur = 0;
      }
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
      if (parts[0] === 'ref') {
        const node = jump >= 0 ? doc.children[jump] : null;
        if (node) { node.classList.add('ref-hit'); setTimeout(() => node.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80); }
        else toast(T('Zu «') + refText + T('» gibt es keinen eigenen Abschnitt – hier ist der Anfang des Leistungshefts.'));
      }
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
        h('div', { class: 'card flat' + (page === 'changelog' ? ' typed' : '') }, n.blocks.length ? docOf(n.blocks) : h('p', { class: 'muted' }, T('(leer)'))));
      return;
    }
    const { notes } = await api('GET', 'notes?kind=' + cfg.kind);
    const holder = h('div', {});
    // Changelog als Zeitleiste: Überfahren zeigt den Eintrag, Klick hält ihn offen.
    if (page === 'changelog' && notes.length) {
      const CAT = { neu: [T('+ neu'), 'good'], besser: [T('~ verbessert'), 'hot'], fix: [T('! behoben'), 'cy'] };  // <gw-runde5:cl> Schluessel bleiben deutsch, nur die Anzeige wird uebersetzt
      const catOf = (n) => { const t = (n.title + ' ' + n.blocks.join(' ')).toLowerCase(), c = (w) => t.split(w).length - 1;
        const fix = c('behoben') + c('repariert') + c('behebt') + c('fixed') + c('fix '), neu = c('neu') + c('new');
        return fix > neu ? 'fix' : neu ? 'neu' : 'besser'; };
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
          h('div', { class: 'cl-body' }, h('div', { class: 'cl-clip' }, h('div', { class: 'cl-copy typed' }, n.blocks.length ? docOf(n.blocks) : h('p', { class: 'muted' }, T('(leer)')),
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
          build ? h('div', { class: 'cl-live' }, h('i', { class: 'cl-pulse' }), h('b', {}, T('aktuell')), h('span', {}, '/'), h('a', { href: '#/builds' }, build.label),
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
      { 'aria-label': T('Sortierung'), onchange: (e) => { umFilter.sort = e.target.value; draw(); } });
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
  async function assetsCatalog(main) {  // <gw-assets> Katalog des Spielprojekts, unter den hochgeladenen Assets
    const d = await api('GET', 'assets');
    const cat = d.catalog;
    if (!cat) { clear(main); return; }
    const draw = () => assetsCatalog.paint(main, d);
    assetsCatalog.paint = (m, data) => {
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
        gwaCatHead(T('Alles, was das Spiel zeigt und hören lässt: nach Rasse, Gattung und Gebäude, mit Herkunft und Stand. ') + c.total + T(' Einträge, ') + c.photos + T(' mit Foto aus dem Spiel. Stand ') + fmtDate(data.updated_at) + '.'),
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

  // ---------- Assets: hochladen, Fassungen, Freigabe <gw-assets>
  // Vier Wege in dieselbe Liste: Browser, Schnittstelle (API-Schlüssel), Chef-CLI, Grafik-Agent (Status «zu prüfen»).
  // Darunter folgt, falls vorhanden, der Katalog, den ein Werkzeug des Spielprojekts mit POST api/assets schickt.
  const gwaFilter = { cat: '', status: '', q: '' };
  const GWA_STATUS = { frei: [T('Freigegeben'), 'good'], pruefen: [T('Zu prüfen'), 'warn'], abgelehnt: [T('Abgelehnt'), 'bad'] };
  const GWA_SOURCE = { browser: T('Browser'), api: T('Schnittstelle'), cli: T('Chef-CLI'), agent: T('Agent'), mcp: T('KI-Anbindung') };
  const gwaCatHead = (sub) => h('div', { class: 'gwa-cathead' }, h('h2', {}, T('Katalog aus dem Spielprojekt')), h('p', { class: 'muted small' }, sub));
  async function assetsView(main) {
    const d = await api('GET', 'assets/items');
    const reload = async () => { const y = window.scrollY; await assetsView(main); window.scrollTo(0, y); };
    const catBox = h('div', { class: 'gwa-catalog' });
    const listBox = h('div', {});
    const drawList = () => clear(listBox).append(gwaList(d, reload, drawList));
    drawList();
    add(clear(main), [
      header(T('Assets'), T('Bilder, Töne, 3D-Modelle und andere Dateien des Spiels. Jedes Asset behält seine letzten Fassungen; neue Fassungen von Agenten warten auf Freigabe.')),
      gwaHow(d, reload), canWrite('assets') ? gwaDrop(d, reload) : null, listBox, catBox]);
    try { await assetsCatalog(catBox); } catch (e) { clear(catBox); }
  }
  // Kurze Erklärung «So kommen Assets ins Portal», zuklappbar (Zustand bleibt im Browser).
  function gwaHow(d, reload) {
    let open = false;  // standardmässig zu; der Browser merkt sich, wenn du sie aufklappst
    try { const s = localStorage.getItem('gwa-how2'); if (s) open = s === '1'; } catch (e) { /* privat */ }
    const base = location.origin + location.pathname.replace(/[^/]*$/, '');
    const code = (txt) => h('code', { class: 'gwa-code' }, txt);
    const lim = d.limits;
    const way = (n, title, ...body) => h('li', {}, h('b', {}, n + '. ' + title), h('div', { class: 'small' }, body));
    const box = h('details', { class: 'card gwa-how', open: open || null, ontoggle: () => { try { localStorage.setItem('gwa-how2', box.open ? '1' : '0'); } catch (e) { /* privat */ } } },
      h('summary', {}, h('b', {}, T('So kommen Assets ins Portal')), h('span', { class: 'muted small' }, T(' – vier Wege, alle landen in derselben Liste mit Fassungen'))),
      h('ol', { class: 'gwa-ways' },
        way(1, T('Im Browser'), T('Dateien unten ins Feld ziehen oder anklicken und auswählen, auch mehrere oder ganze Ordner. Bilder und Töne zeigen eine Vorschau. Eine Datei mit gleichem Namen wird eine neue Fassung, kein Doppel.')),
        way(2, T('Über die Schnittstelle (Build-Rechner, Werkzeuge)'), T('Mit einem API-Schlüssel (Seite Anbindung) die Datei als Inhalt schicken; path bestimmt das Asset, category die Kategorie:'),
          code('curl -T held.png -H "X-Api-Key: $GILDWERK_KEY" "' + base + 'api/assets/upload?path=figuren/held.png&category=Figuren"'),
          T('Beschrieben in '), h('a', { href: 'api/openapi.json', target: '_blank', rel: 'noopener' }, 'api/openapi.json'), T(' und über die KI-Anbindung (MCP) sichtbar.')),
        way(3, T('Mit der Chef-CLI'), T('Gleicht einen Ordner des Spielprojekts ab und lädt nur geänderte Dateien hoch (Prüfsumme). --dry-run zeigt nur, was passieren würde:'),
          code('python tools/gildwerk.py assets push Assets/Figuren --kategorie Figuren'), code('python tools/gildwerk.py assets list')),
        way(4, T('Durch den Grafik-Agenten'), T('Ein Agent der Rolle «grafik» lädt erzeugte Dateien mit review=1 hoch. Sie stehen dann auf «zu prüfen», bis jemand sie hier freigibt oder mit Kommentar ablehnt.'),
          ' ', h('a', { href: '#/agenten' }, T('Zu den Agenten')))),
      h('p', { class: 'muted small' }, T('Grösste Datei: ') + lim.max_mb + T(' MB. Fassungen je Asset: ') + lim.keep + T('. Steht ein Reverse-Proxy (z. B. nginx) vor dem Portal, muss dessen Grenze mindestens so gross sein. Spielschlüssel dürfen keine Assets hochladen.')),
      h('p', { class: 'muted small' }, T('Erlaubte Endungen: ') + lim.exts.join(' ')),
      isAdmin() ? gwaLimits(lim, reload) : null);
    return box;
  }
  function gwaLimits(lim, reload) {
    const mb = h('input', { type: 'number', min: 1, max: lim.hard_mb, value: lim.max_mb, class: 'gwa-num' });
    const keep = h('input', { type: 'number', min: 1, max: 20, value: lim.keep, class: 'gwa-num' });
    return h('div', { class: 'row gwa-limits' }, field(T('Grösste Datei (MB)'), mb), field(T('Fassungen je Asset'), keep),
      btn(T('Speichern'), async () => { if (await run(() => api('PATCH', 'assets/settings', { max_mb: Number(mb.value), keep: Number(keep.value) }), T('Gespeichert.'))) reload(); }, 'ghost small'));
  }
  // Hochladen mit Fortschritt (XMLHttpRequest, weil fetch keinen Upload-Fortschritt meldet).
  function gwaPut(url, file, onprog) {
    return new Promise((resolve, reject) => {
      const x = new XMLHttpRequest();
      x.open('PUT', url);
      x.setRequestHeader('X-K9', '1');
      x.setRequestHeader('X-K9-Project', proj.cur);
      x.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
      x.upload.onprogress = (e) => { if (e.lengthComputable) onprog(e.loaded / e.total); };
      x.onload = () => { let r = {}; try { r = JSON.parse(x.responseText || '{}'); } catch (e) { /* leer */ } if (x.status === 200) resolve(r); else reject(new Error(T(r.error || '') || T('Fehler ') + x.status)); };
      x.onerror = () => reject(new Error(T('Der Server ist nicht erreichbar.')));
      x.send(file);
    });
  }
  // Ordner aus dem Ziehen und Ablegen lesen (mit Unterordnern; der Pfad wird zum Pfad des Assets).
  async function gwaEntries(items) {
    const out = [];
    const walk = async (entry, prefix) => {
      if (!entry) return;
      if (entry.isFile) { const f = await new Promise((res, rej) => entry.file(res, rej)); out.push({ file: f, path: prefix + f.name }); return; }
      if (entry.isDirectory) {
        const reader = entry.createReader();
        for (;;) {
          const batch = await new Promise((res, rej) => reader.readEntries(res, rej));
          if (!batch.length) break;
          for (const e of batch) if (!e.name.startsWith('.')) await walk(e, prefix + entry.name + '/');
        }
      }
    };
    for (const it of items) await walk(it, '');
    return out;
  }
  function gwaDrop(d, reload) {
    const exts = new Set(d.limits.exts);
    const input = h('input', { type: 'file', multiple: true, class: 'gwa-hidden', onchange: () => { send([...input.files].map((f) => ({ file: f, path: f.name }))); input.value = ''; } });
    const cat = h('input', { type: 'text', list: 'gwa-cats', maxlength: 60, placeholder: T('Kategorie (optional)') });
    const label = h('input', { type: 'text', maxlength: 200, placeholder: T('Notiz zur Fassung (optional)') });
    const log = h('div', { class: 'gwa-log' });
    let busy = false;
    const zone = h('div', { class: 'gwa-drop', tabindex: 0, role: 'button', 'aria-label': T('Dateien hochladen'),
      onclick: () => { if (!busy) input.click(); }, onkeydown: (e) => { if ((e.key === 'Enter' || e.key === ' ') && !busy) { e.preventDefault(); input.click(); } },
      ondragover: (e) => { e.preventDefault(); zone.classList.add('over'); }, ondragleave: () => zone.classList.remove('over'),
      ondrop: async (e) => {
        e.preventDefault(); zone.classList.remove('over');
        if (busy) return;
        const ents = [...(e.dataTransfer.items || [])].map((i) => (i.webkitGetAsEntry ? i.webkitGetAsEntry() : null)).filter(Boolean);
        const list = ents.length ? await gwaEntries(ents) : [...e.dataTransfer.files].map((f) => ({ file: f, path: f.name }));
        send(list);
      } },
      h('b', {}, T('Dateien hierher ziehen')), h('span', { class: 'muted small' }, T('oder klicken und auswählen. Mehrere Dateien und Ordner gehen; gleicher Name ergibt eine neue Fassung.')));
    async function send(list) {
      if (!list.length) return;
      busy = true; zone.classList.add('busy'); clear(log);
      let done = 0, failed = 0;
      for (const { file, path } of list) {
        const ext = (/\.[^./]+$/.exec(file.name) || [''])[0].toLowerCase();
        const line = h('div', { class: 'gwa-line' }, h('span', { class: 'gwa-name' }, path), h('span', { class: 'gwa-st muted small' }, T('wartet …')));
        log.append(line);
        const st = line.lastChild;
        if (!exts.has(ext)) { st.textContent = T('Dateityp nicht vorgesehen'); line.classList.add('bad'); failed++; continue; }
        if (file.size > d.limits.max_mb * 1048576) { st.textContent = T('zu gross (Grenze ') + d.limits.max_mb + T(' MB)'); line.classList.add('bad'); failed++; continue; }
        const url = 'api/assets/upload?path=' + encodeURIComponent(path) + (path.includes('/') ? '' : '&match=name') +
          (cat.value.trim() ? '&category=' + encodeURIComponent(cat.value.trim()) : '') + (label.value.trim() ? '&label=' + encodeURIComponent(label.value.trim()) : '');
        try {
          const r = await gwaPut(url, file, (p) => { st.textContent = Math.round(p * 100) + ' %'; });
          st.textContent = r.unchanged ? T('unverändert (gleicher Inhalt)') : r.new_item ? T('neu') : T('neue Fassung ') + r.no;
          line.classList.add('good'); done++;
        } catch (err) { st.textContent = err.message; line.classList.add('bad'); failed++; }
      }
      busy = false; zone.classList.remove('busy');
      toast(done + T(' hochgeladen') + (failed ? ', ' + failed + T(' mit Fehler') : '.'), failed > 0);
      if (done) { await reload(); }
    }
    return h('div', { class: 'card gwa-up' }, zone, input,
      h('div', { class: 'row gwa-opts' }, cat, label, h('datalist', { id: 'gwa-cats' }, d.categories.map((c) => h('option', { value: c })))), log);
  }
  function gwaList(d, reload, redraw) {
    const segBtn = (lbl, on, fn) => h('button', { type: 'button', class: on ? 'on' : '', onclick: () => { fn(); redraw(); } }, lbl);
    const words = gwaFilter.q.trim().toLowerCase();
    const shown = d.items.filter((it) => (!gwaFilter.cat || it.category === gwaFilter.cat) && (!gwaFilter.status || it.versions.some((v) => v.status === gwaFilter.status))
      && (!words || (it.name + ' ' + it.path + ' ' + it.category).toLowerCase().includes(words)));
    const search = h('input', { type: 'search', placeholder: T('Suchen …'), value: gwaFilter.q, class: 'gwa-search',
      oninput: () => { gwaFilter.q = search.value; clearTimeout(gwaList.t); gwaList.t = setTimeout(() => { redraw(); const s = document.querySelector('.gwa-search'); if (s) { s.focus(); s.setSelectionRange(s.value.length, s.value.length); } }, 250); } });
    const groups = new Map();
    shown.forEach((it) => { const k = it.category || T('Ohne Kategorie'); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(it); });
    return h('section', { class: 'agroup gwa-list' },
      h('h2', {}, T('Hochgeladene Assets · ') + d.items.length + (d.pending ? T(' · ') + d.pending + T(' zu prüfen') : '')),
      d.items.length ? h('div', { class: 'toolbar' },
        h('div', { class: 'seg' }, segBtn(T('Alle'), !gwaFilter.cat, () => { gwaFilter.cat = ''; }), d.categories.map((c) => segBtn(c, gwaFilter.cat === c, () => { gwaFilter.cat = c; }))),
        h('div', { class: 'seg' }, segBtn(T('Jeder Status'), !gwaFilter.status, () => { gwaFilter.status = ''; }),
          segBtn(T('Zu prüfen') + (d.pending ? ' (' + d.pending + ')' : ''), gwaFilter.status === 'pruefen', () => { gwaFilter.status = 'pruefen'; }),
          segBtn(T('Abgelehnt'), gwaFilter.status === 'abgelehnt', () => { gwaFilter.status = 'abgelehnt'; })), search) : null,
      !d.items.length ? h('div', { class: 'empty' }, T('Noch keine Assets hochgeladen. Oben steht, wie sie ins Portal kommen.'))
        : !shown.length ? h('div', { class: 'empty' }, T('Nichts mit diesem Filter.'))
          : [...groups].map(([g, list]) => [h('h4', { class: 'asec' }, g + ' · ' + list.length), h('div', { class: 'agrid' }, list.map((it) => gwaCard(it, reload)))]));
  }
  function gwaPreview(v, it) {
    if (v.preview === 'image') return h('img', { src: v.url, alt: it.name, loading: 'lazy', onclick: () => window.open(v.url, '_blank', 'noopener') });
    if (v.preview === 'audio') return h('div', { class: 'gwa-audio' }, h('span', { class: 'gwa-ext' }, v.ext.toUpperCase()), h('audio', { controls: true, preload: 'none', src: v.url }));
    if (v.preview === 'video') return h('video', { controls: true, preload: 'none', src: v.url, class: 'gwa-video' });
    return h('a', { class: 'gwa-file', href: v.url + '?download=1', title: T('Herunterladen') }, h('span', { class: 'gwa-ext' }, v.ext.toUpperCase()),
      h('span', { class: 'muted small' }, { model: T('3D-Modell'), archive: T('Archiv'), image: T('Bild (ohne Vorschau)'), audio: T('Ton'), video: T('Video') }[v.kind] || T('Datei')));
  }
  function gwaCard(it, reload) {
    const vs = it.versions;
    let k = vs.findIndex((v) => v.status === 'pruefen');
    if (k < 0 || gwaFilter.status !== 'pruefen') k = 0;
    const pic = h('div', { class: 'gwa-pic' });
    const cap = h('span', { class: 'av-cap' });
    const dots = h('span', { class: 'av-dots' }, vs.map(() => h('i')));
    const prev = h('button', { type: 'button', class: 'av-nav l', title: T('Neuere Fassung'), 'aria-label': T('Neuere Fassung'), onclick: () => show(k - 1) }, '‹');
    const next = h('button', { type: 'button', class: 'av-nav r', title: T('Ältere Fassung'), 'aria-label': T('Ältere Fassung'), onclick: () => show(k + 1) }, '›');
    const box = h('div', { class: 'apic av gwa-box' + (vs.length > 1 ? ' multi' : '') }, pic, vs.length > 1 ? [prev, next, dots] : null, cap);
    const info = h('div', { class: 'gwa-info' });
    const title = h('div', { class: 'row' }, h('h3', { class: 'grow', title: it.path }, it.name), h('span', { class: 'gwa-badge' }));
    function show(n) {
      k = Math.max(0, Math.min(vs.length - 1, n));
      const v = vs[k];
      clear(pic).append(gwaPreview(v, it));
      clear(cap).append(h('b', {}, k === 0 ? T('Aktuell') : T('Fassung ') + v.no), ' · ' + fmtDate(v.created_at, true));
      prev.disabled = k === 0; next.disabled = k === vs.length - 1;
      [...dots.children].forEach((x, j) => x.classList.toggle('on', j === k));
      const st = GWA_STATUS[v.status] || [v.status, ''];
      clear(title.lastChild).append(badge(st[0], st[1]));
      add(clear(info), [
        h('div', { class: 'muted small gwa-path' }, it.path),
        h('div', { class: 'small' }, T('Fassung ') + v.no + ' · ' + fmtSize(v.size) + ' · ' + (GWA_SOURCE[v.source] || v.source) + (v.by ? ' · ' + v.by : '') + ' · ' + fmtDate(v.created_at)),
        v.label ? h('p', { class: 'small' }, v.label) : null,
        v.job_id ? h('a', { class: 'small', href: '#/auftraege/' + v.job_id }, T('KI-Auftrag #') + v.job_id) : null,
        v.review_note || v.reviewed_by ? h('p', { class: 'small gwa-note ' + st[1] }, h('b', {}, (v.reviewed_by || '') + ': '), v.review_note || st[0]) : null,
        v.status === 'pruefen' && canWrite('assets') ? gwaReview(v, reload) : null,
        h('div', { class: 'row gwa-actions' }, h('a', { class: 'small', href: v.url + '?download=1' }, T('Herunterladen')),
          v.status !== 'pruefen' && canWrite('assets') ? h('a', { class: 'small', href: '#', onclick: (e) => { e.preventDefault(); gwaDecide(v, 'pruefen', '', reload); } }, T('Wieder prüfen')) : null,
          isAdmin() && k === 0 ? h('a', { class: 'small gwa-del', href: '#', onclick: async (e) => { e.preventDefault(); if (confirm(T('Dieses Asset mit allen Fassungen löschen?'))) { if (await run(() => api('DELETE', 'assets/items/' + it.id), T('Gelöscht.'))) reload(); } } }, T('Löschen')) : null)]);
    }
    let x0 = null;
    box.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) show(k + (dx < 0 ? 1 : -1)); });
    show(k);
    return h('div', { class: 'card flat asset gwa-card' + (it.versions.some((v) => v.status === 'pruefen') ? ' gwa-pending' : '') }, box, h('div', { class: 'abody' }, title, info));
  }
  async function gwaDecide(v, decision, comment, reload) {
    if (await run(() => api('POST', 'assets/versions/' + v.id + '/review', { decision, comment }),
      decision === 'frei' ? T('Freigegeben.') : decision === 'abgelehnt' ? T('Abgelehnt.') : T('Wieder auf «zu prüfen» gesetzt.'))) reload();
  }
  function gwaReview(v, reload) {
    const note = h('textarea', { rows: 2, maxlength: 2000, placeholder: T('Kommentar (bei Ablehnung nötig)') });
    return h('div', { class: 'gwa-review' }, note, h('div', { class: 'row' },
      btn(T('Freigeben'), () => gwaDecide(v, 'frei', note.value, reload), 'primary small'),
      btn(T('Ablehnen'), () => { if (note.value.trim().length < 2) { toast(T('Bitte kurz begründen, warum die Fassung abgelehnt wird.'), true); note.focus(); return; } gwaDecide(v, 'abgelehnt', note.value, reload); }, 'ghost small')));
  }

  // ------------------------------------------------------------ Team

  const inviteLink = (token, lang) => location.origin + location.pathname + (lang === 'en' || lang === 'de' ? '?lang=' + lang : '') + '#/einladung/' + token;
  function linkBox(token, text, lang) {
    const input = h('input', { type: 'text', readonly: true, value: inviteLink(token, lang), onfocus: (e) => e.target.select() });
    return h('div', { class: 'note stack' }, h('div', {}, text),
      h('div', { class: 'linkbox' }, input, btn(T('Kopieren'), async () => {
        try { await navigator.clipboard.writeText(input.value); toast(T('Link kopiert.')); } catch (e) { input.select(); document.execCommand('copy'); toast(T('Link kopiert.')); }
      }, 'primary')));
  }

  // <gw-kizugang> ------------------------------------------------------------ KI-Zugänge (Seite Anbindung, nur Admins)
  // Ein Konto (z. B. «chatgpt») bekommt einen Schlüssel; ChatGPT, Gemini, Claude Desktop … arbeiten damit über MCP/OpenAPI mit.
  // Früher als Karte auf der Team-Seite; jetzt eigener Schritt auf Agenten › Anbindung (#/anbindung/ki), dazu alle Schlüssel mit Art.
  const KZ_KINDS = { ki: T('KI-Zugang'), agent: T('Agenten-Schlüssel'), projekt: T('Projekt-Schlüssel für Agenten'), spiel: T('Spielschlüssel') };
  function kzKindBadge(k) {
    if (k.kind === 'agent') return badge(T('Agent: ') + (k.agent_name || '?'), 'cy');
    return badge(KZ_KINDS[k.kind] || k.kind, k.kind === 'ki' ? 'good' : k.kind === 'spiel' ? 'warn' : '');
  }
  // Kleiner Verweis auf der Team-Seite (Admins).
  function kzTeamHint() {
    return h('p', { class: 'muted small kz-teamhint' }, T('KI-Zugänge (ChatGPT, Gemini, Claude Desktop …) findest du unter '),
      h('a', { href: '#/anbindung/ki' }, T('Agenten › Anbindung')), T('. Das Konto für die KI legst du weiterhin hier an.'));
  }
  // Kleiner Verweis in der Agenten-Übersicht (Admins), unter «Was als Nächstes tun».
  function kzOverviewHint(main) {
    if (main.querySelector('.kz-ovhint')) return;
    const host = main.querySelector('.gwh-next') || main;
    host.append(h('p', { class: 'muted small kz-ovhint' }, T('ChatGPT, Gemini oder Claude Desktop ohne eigenen Agenten verbinden? '),
      h('a', { href: '#/anbindung/ki' }, T('Weitere KI-Zugänge'))));
  }
  // Schritt «Weitere KI-Zugänge» unter den Schritten der Seite Anbindung (nur Admins: apikeys ist admin-only).
  function kzConnectStep(main, parts) {
    if (!isAdmin()) return;
    const host = main.querySelector('.gwh-steps') || main;
    if (host.querySelector('.kz-step')) return;
    const want = !!(parts && parts[0] === 'ki');
    const body = h('div', { class: 'stack' }, h('p', { class: 'loading' }, T('Lädt …')));
    const step = gwhStep(host.querySelectorAll('.gwh-step').length + 1, T('Weitere KI-Zugänge (ChatGPT, Gemini, Claude Desktop …)'), 'opt',
      T('Assistenten ohne eigenen Agenten über ein Konto mit dem Portal verbinden. Nur für Admins.'), want, body);
    step.classList.add('kz-step');
    step.id = 'ki-zugaenge';
    host.append(step);
    kzFill(body);
    if (want) setTimeout(() => { if (step.isConnected) step.scrollIntoView({ block: 'start' }); }, 80);
  }
  async function kzFill(body) {
    let users, keys;
    try { [{ users }, { keys }] = await Promise.all([api('GET', 'users'), api('GET', 'apikeys')]); }
    catch (e) { body.replaceChildren(h('div', { class: 'error' }, e.message)); return; }
    const who = select(users.filter((u) => !u.disabled).map((u) => [u.id, u.display_name + ' (' + (ROLES[u.role] || u.role) + ')']),
      (users.find((u) => !u.disabled && /chatgpt|gpt/i.test(u.username)) || users.find((u) => !u.disabled && u.role !== 'admin' && /gemini|claude/i.test(u.username)) || {}).id);
    const name = h('input', { type: 'text', maxlength: 60, value: T('ChatGPT'), placeholder: T('z. B. ChatGPT') });
    const out = h('div', {});
    const schema = location.origin + location.pathname.replace(/[^/]*$/, '') + 'api/openapi.json';
    const copyRow = (label, value) => {
      const input = h('input', { type: 'text', readonly: true, value, onfocus: (e) => e.target.select() });
      return field(label, h('div', { class: 'linkbox' }, input, btn(T('Kopieren'), async () => {
        try { await navigator.clipboard.writeText(value); toast(T('Kopiert.')); } catch (e) { input.select(); document.execCommand('copy'); toast(T('Kopiert.')); }
      })));
    };
    const here = (k) => (k.project || 'main') === (proj.cur || 'main');
    const kiList = h('div', {}), allList = h('div', {}), allCount = h('span', { class: 'muted' });
    const kindSel = select([['', T('Alle Arten')], ['ki', T('KI-Zugänge')], ['agent', T('Agenten-Schlüssel')], ['projekt', T('Projekt-Schlüssel für Agenten')], ['spiel', T('Spielschlüssel')]], '');
    const reloadKeys = async () => { keys = (await api('GET', 'apikeys')).keys; draw(); };
    const revoke = async (k) => {
      const msg = k.kind === 'agent'
        ? T('Das ist der Schlüssel des Agenten «') + (k.agent_name || k.name) + T('». Neu erzeugen oder sperren geht auch auf der Karte des Agenten (Seite Agenten). Trotzdem hier widerrufen?')
        : T('Schlüssel «') + k.name + T('» widerrufen? Danach kommt dieser Zugang nicht mehr ins Portal.');
      if (confirm(msg) && await run(() => api('DELETE', 'apikeys/' + k.id), T('Widerrufen.'))) reloadKeys();
    };
    const table = (ks, withKind) => h('div', { class: 'kz-wrap' }, h('table', { class: 'list kz-keys' },
      h('tr', {}, h('th', {}, T('Name')), withKind ? h('th', {}, T('Art')) : null, h('th', {}, T('Konto')), h('th', {}, T('Erstellt')), h('th', {}, T('Zuletzt benutzt')), h('th', {}, '')),
      ks.map((k) => h('tr', {},
        h('td', {}, h('b', {}, k.name), h('div', { class: 'muted small' }, k.prefix + '…')),
        withKind ? h('td', {}, kzKindBadge(k), k.kind === 'agent' ? h('div', { class: 'small' }, h('a', { href: '#/agenten' }, T('Zur Agenten-Karte'))) : null) : null,
        h('td', {}, k.user, ' ', badge(ROLES[k.role] || k.role, k.role === 'admin' ? 'hot' : '')),
        h('td', { class: 'small muted' }, fmtDate(k.created_at)), h('td', { class: 'small muted' }, k.last_used ? fmtDate(k.last_used) : T('noch nie')),
        h('td', {}, btn(T('Widerrufen'), () => revoke(k), 'danger small'))))));
    function draw() {
      const mine = keys.filter(here);
      const ki = mine.filter((k) => k.kind === 'ki');
      const shown = mine.filter((k) => !kindSel.value || k.kind === kindSel.value);
      const other = keys.length - mine.length;
      kiList.replaceChildren(ki.length ? table(ki, false) : h('p', { class: 'muted' }, T('Noch keine KI-Zugänge in diesem Projekt.')));
      allCount.textContent = ' (' + mine.length + ')';
      allList.replaceChildren(...[shown.length ? table(shown, true) : h('p', { class: 'muted' }, T('Keine Schlüssel dieser Art.')),
        other ? h('p', { class: 'muted small' }, T('Schlüssel anderer Projekte: ') + other + T('. Du siehst sie, wenn du das jeweilige Projekt öffnest.')) : null].filter(Boolean));
    }
    kindSel.addEventListener('change', draw);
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
        await reloadKeys();
      });
    };
    draw();
    body.replaceChildren(
      h('p', {}, T('Für Assistenten, die ohne eigenen Agenten mit dir arbeiten – z. B. ChatGPT als eigener GPT, Gemini oder Claude Desktop. Sie verbinden sich über MCP oder die OpenAPI-Schnittstelle und arbeiten als ein Konto im Portal mit, etwa an Story, Story-Ideen, Weltdossier, Bugs und Ideen.')),
      h('div', { class: 'kz-which' },
        h('div', { class: 'kz-opt' }, h('b', {}, T('Eigener Agent (Seite Agenten)')),
          h('p', { class: 'muted small' }, T('Für KI-Werkzeuge, die KI-Aufträge abholen und im Code arbeiten (Claude Code, Codex, Gemini CLI …). Jeder Entwickler verbindet seine Agenten mit eigenem Agenten-Schlüssel; der hat nie Admin-Rechte.')),
          h('a', { class: 'btn small', href: '#/agenten' }, T('Zu den Agenten'))),
        h('div', { class: 'kz-opt' }, h('b', {}, T('KI-Zugang (hier)')),
          h('p', { class: 'muted small' }, T('Für Assistenten im Chat, die mit dir an Inhalten arbeiten. Der Schlüssel gehört zu einem Konto und hat genau dessen Rechte: Ohne Admin macht die KI Vorschläge, über die du entscheidest; als Admin darf sie Kapitel direkt ändern.')))),
      h('p', {}, T('Zuerst unter Team ein Konto für die KI anlegen (z. B. «chatgpt», ohne Admin, mit passender Teamrolle empfohlen).'), ' ', h('a', { href: '#/team' }, T('Zum Team'))),
      h('div', { class: 'row kz-form' }, h('div', { class: 'grow' }, field(T('Konto'), who)), h('div', { class: 'grow' }, field(T('Name des Schlüssels'), name)),
        btn(T('Schlüssel erzeugen'), make, 'primary')),
      out,
      h('h3', { class: 'mini' }, T('KI-Zugänge in diesem Projekt')), kiList,
      h('details', { class: 'gwh-more kz-all' }, h('summary', {}, T('Alle Schlüssel des Projekts'), allCount),
        h('p', { class: 'muted small' }, T('Spielschlüssel, Agenten-Schlüssel, gemeinsame Projekt-Schlüssel für Agenten und KI-Zugänge, jeweils mit Art. Agenten-Schlüssel erneuerst oder sperrst du am besten auf der Karte des Agenten.')),
        h('div', { class: 'kz-filter' }, field(T('Art'), kindSel)), allList));
  }
  // </gw-kizugang>

  async function teamView(main) {
    const { users } = await api('GET', 'users');
    const reload = () => teamView(main);
    if (!isAdmin()) {
      await trLoad();  // <gw-runde3:teamlist> Teamrollen und Admin-Abzeichen statt «Mitarbeiter»
      clear(main).append(header(T('Team')), h('div', { class: 'card flat' }, h('table', { class: 'list' }, h('tr', {}, h('th', {}, T('Name')), h('th', {}, T('Rolle im Team')), h('th', {}, T('Zuletzt da'))),
        users.map((u) => h('tr', {}, h('td', {}, h('button', { type: 'button', class: 'pf-name', onclick: () => pfShow(u) }, byline(u.display_name, 24))), h('td', {}, r3RoleCell(u)), h('td', { class: 'small' }, seenTag(u.display_name)))))));
      return;
    }
    const { invites, now } = await api('GET', 'invites');  // <gw-kizugang:nokeys>
    await trLoad(true); const trInv = r3RolePick([], false, true), trNew = r3RolePick([], false, false);  // <gw-runde3:rolepick> Admin-Wahl + Teamrollen statt Dropdown
    const result = h('div', {});
    const note = h('input', { type: 'text', maxlength: 80, placeholder: T('Für wen? (nur als Notiz)') });
    const patch = (u, body, ok) => async () => { if (await run(() => api('PATCH', 'users/' + u.id, body), ok)) reload(); };
    // Konto direkt anlegen
    const nName = h('input', { type: 'text', maxlength: 24, autocomplete: 'off', placeholder: T('z. B. mark') });
    const nDisplay = h('input', { type: 'text', maxlength: 40, placeholder: T('z. B. Mark') });
    const nPw = h('input', { type: 'text', maxlength: 200, autocomplete: 'new-password', placeholder: 'leer lassen = wird erzeugt' });
    const created = h('div', {});
    const createUser = async () => {
      await run(async () => {
        const r = await api('POST', 'users', { username: nName.value.trim(), display_name: nDisplay.value.trim(), password: nPw.value, ...trNew.body() });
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
        result.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }, T('Passwort gesetzt.'));
    };
    // ---- Kontenliste: Suche und Filter oben, je Zeile ein Menü, Mehrfachauswahl mit Rückfrage vor dem Ausführen.
    const tbl = { q: '', role: 'all', status: 'all', sel: new Set(), pending: null, list: users };
    const isMe = (u) => u.id === state.user.id;
    const nKonten = (n) => n + ' ' + (n === 1 ? T('Konto') : T('Konten'));
    const showResult = (node) => { clear(result).append(node); result.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
    const resetLink = async (u) => {
      await run(async () => {
        const r = await api('POST', 'users/' + u.id + '/reset', {});
        showResult(linkBox(r.token, T('Link zum Zurücksetzen des Passworts von ') + u.display_name + T(' (3 Tage gültig, einmalig):')));
      });
    };
    const change = async (u, body, ok) => { if (await run(() => api('PATCH', 'users/' + u.id, body), ok)) refreshUsers(); };
    const removeUser = async (u) => {
      if (!confirm(u.display_name + T(': Konto endgültig löschen? Beiträge bleiben unter dem Namen stehen, Anmeldung und Schlüssel verschwinden.'))) return;
      if (await run(() => api('DELETE', 'users/' + u.id), T('Konto gelöscht.'))) { tbl.sel.delete(u.id); await loadPeople(); refreshUsers(); }
    };
    const rowMenu = (u) => () => [
      u.bot ? null : { label: T('Rolle & Rechte …'), hint: T('Admin, Teamrollen, Seiten, Profil'), run: () => trUserEditor(u, result, refreshUsers) },
      { label: T('Profil ansehen'), run: () => pfShow(u) },
      { label: T('Passwort setzen …'), sep: true, run: setPassword(u) },
      { label: T('Passwort-Link erzeugen'), hint: T('Die Person wählt selbst ein neues'), run: () => resetLink(u) },
      { label: u.disabled ? T('Entsperren') : T('Sperren'), hint: u.disabled ? T('Anmelden wieder erlauben') : T('Anmelden verbieten, Konto bleibt'), sep: true,
        run: () => change(u, { disabled: !u.disabled }, u.disabled ? T('Entsperrt.') : T('Gesperrt.')) },
      u.bot ? null : { label: T('Konto löschen …'), danger: true, run: () => removeUser(u) }];
    // Was eine Sammelaktion wirklich täte: wen sie trifft und wen sie auslässt – mit Grund, bevor sie läuft.
    function plan(kind, picked, value) {
      const applies = [], skips = new Map();
      const skip = (u, why) => { if (!skips.has(why)) skips.set(why, []); skips.get(why).push(u); };
      for (const u of picked) {
        if (isMe(u)) skip(u, T('das eigene Konto lässt sich hier nicht ändern'));
        else if (kind === 'delete' && u.bot) skip(u, T('gehört zum Portal'));
        else if (kind === 'role' && u.role === value) skip(u, T('ist schon ') + ROLES[value]);
        else if (kind === 'disabled' && !!u.disabled === value) skip(u, value ? T('ist schon gesperrt') : T('ist nicht gesperrt'));
        else applies.push(u);
      }
      return { kind, value, applies, skips };
    }
    const planTitle = (p) => p.kind === 'delete' ? nKonten(p.applies.length) + T(' löschen')
      : p.kind === 'role' ? nKonten(p.applies.length) + T(' zu ') + ROLES[p.value] + T(' machen')
      : nKonten(p.applies.length) + (p.value ? T(' sperren') : T(' entsperren'));
    async function runPlan(p) {
      let done = 0, failed = '';
      for (const u of p.applies) {
        try {
          if (p.kind === 'delete') await api('DELETE', 'users/' + u.id);
          else await api('PATCH', 'users/' + u.id, p.kind === 'role' ? { role: p.value } : { disabled: p.value });
          done++;
        } catch (e) { failed = u.display_name + ': ' + e.message; break; }
      }
      if (failed) toast(done + T(' erledigt, dann Abbruch bei ') + failed, true); else toast(nKonten(done) + (p.kind === 'delete' ? T(' gelöscht.') : T(' geändert.')));
      tbl.sel.clear(); tbl.pending = null;
      if (p.kind === 'delete') await loadPeople();
      refreshUsers();
    }
    function accountsTable(list) {
      list = trFiltered(list);  // <gw-teamrollen:filter>
      tbl.list = list;
      for (const id of [...tbl.sel]) if (!list.some((u) => u.id === id)) tbl.sel.delete(id);
      const search = h('input', { type: 'search', class: 'mt-search', placeholder: T('Name oder Benutzername suchen'), value: tbl.q, 'aria-label': T('Konten durchsuchen') });
      const roleBtn = h('button', { type: 'button', class: 'mt-filter' });
      const statusBtn = h('button', { type: 'button', class: 'mt-filter' });
      const ROLE_F = [['all', T('Jede Rolle')], ['admin', ROLES.admin], ['member', ROLES.member]];
      const STATUS_F = [['all', T('Jeder Status')], ['active', T('Aktiv')], ['disabled', T('Gesperrt')], ['never', T('Noch nie angemeldet')]];
      const bulk = h('div', {}), rowsBox = h('div', { class: 'mt-rows' }), all = h('input', { type: 'checkbox', 'aria-label': T('Alle angezeigten auswählen') });
      const count = h('span', { class: 'mt-count' });
      const visible = () => {
        const q = tbl.q.trim().toLowerCase();
        return tbl.list.filter((u) => (tbl.role === 'all' || u.role === tbl.role)
          && (tbl.status === 'all' || (tbl.status === 'disabled' ? !!u.disabled : tbl.status === 'never' ? !u.last_seen : !u.disabled))
          && (!q || (u.display_name || '').toLowerCase().includes(q) || (u.username || '').toLowerCase().includes(q)));
      };
      const filterItems = (opts, key) => () => opts.map(([v, label]) => ({ label, checked: tbl[key] === v, run: () => { tbl[key] = v; tbl.pending = null; draw(); } }));
      popMenu(roleBtn, filterItems(ROLE_F, 'role'), 'start'); popMenu(statusBtn, filterItems(STATUS_F, 'status'), 'start');
      function draw() {
        const vis = visible(), picked = vis.filter((u) => tbl.sel.has(u.id));
        add(clear(roleBtn), [tbl.role === 'all' ? T('Rolle') : ROLES[tbl.role], h('span', { class: 'mt-caret' }, '▾')]); roleBtn.classList.toggle('on', tbl.role !== 'all');
        add(clear(statusBtn), [tbl.status === 'all' ? T('Status') : STATUS_F.find((x) => x[0] === tbl.status)[1], h('span', { class: 'mt-caret' }, '▾')]); statusBtn.classList.toggle('on', tbl.status !== 'all');
        count.textContent = vis.length === tbl.list.length ? nKonten(vis.length) : vis.length + T(' von ') + tbl.list.length;
        all.checked = vis.length > 0 && picked.length === vis.length; all.indeterminate = picked.length > 0 && picked.length < vis.length; all.disabled = !vis.length;
        clear(bulk);
        if (picked.length) {
          const roleMenu = popMenu(h('button', { type: 'button', class: 'mt-bbtn' }, T('Rolle ändern') + ' ', h('span', { class: 'mt-caret' }, '▾')),
            () => ['admin', 'member'].map((r) => ({ label: T('Zu ') + ROLES[r] + T(' machen'), run: () => { tbl.pending = plan('role', visible().filter((u) => tbl.sel.has(u.id)), r); draw(); } })), 'start');
          const p = tbl.pending;
          bulk.append(h('div', { class: 'mt-bulk' },
            h('div', { class: 'mt-bulkrow' }, h('b', {}, picked.length + T(' ausgewählt')), roleMenu,
              h('button', { type: 'button', class: 'mt-bbtn', onclick: () => { tbl.pending = plan('disabled', picked, true); draw(); } }, T('Sperren')),
              h('button', { type: 'button', class: 'mt-bbtn', onclick: () => { tbl.pending = plan('disabled', picked, false); draw(); } }, T('Entsperren')),
              h('button', { type: 'button', class: 'mt-bbtn danger', onclick: () => { tbl.pending = plan('delete', picked); draw(); } }, T('Löschen')),
              h('button', { type: 'button', class: 'mt-bbtn quiet', onclick: () => { tbl.sel.clear(); tbl.pending = null; draw(); } }, T('× Auswahl aufheben'))),
            p ? h('div', { class: 'mt-confirm' },
              h('div', { class: 'mt-ctext' }, h('b', {}, planTitle(p)),
                p.kind === 'delete' && p.applies.length ? h('small', {}, T('Die Beiträge der Personen bleiben unter ihrem Namen stehen. Das lässt sich nicht rückgängig machen.')) : null,
                p.skips.size ? h('small', {}, T('Ausgelassen: ') + [...p.skips].map(([why, who]) => (who.length === 1 ? who[0].display_name : nKonten(who.length)) + ' – ' + why).join('; ')) : null),
              h('div', { class: 'mt-cbtns' }, h('button', { type: 'button', class: 'mt-bbtn quiet', onclick: () => { tbl.pending = null; draw(); } }, T('Abbrechen')),
                h('button', { type: 'button', class: 'mt-go' + (p.kind === 'delete' ? ' danger' : ''), disabled: !p.applies.length, onclick: () => runPlan(p) },
                  !p.applies.length ? T('Nichts zu tun') : (p.kind === 'delete' ? T('Löschen: ') : T('Anwenden auf ')) + p.applies.length))) : null));
        }
        add(clear(rowsBox), vis.length ? vis.map((u) => {
          const box = h('input', { type: 'checkbox', checked: tbl.sel.has(u.id), 'aria-label': u.display_name + T(' auswählen'),
            onchange: (e) => { if (e.target.checked) tbl.sel.add(u.id); else tbl.sel.delete(u.id); tbl.pending = null; draw(); } });
          const who = people.byId.get(u.id) || u;
          return h('div', { class: 'mt-row' + (tbl.sel.has(u.id) ? ' sel' : '') + (u.disabled ? ' off' : '') }, h('span', { class: 'mt-c-check' }, box),
            h('div', { class: 'mt-c-who' }, ava(who, 32),
              h('div', { class: 'mt-names' },
                h('span', { class: 'mt-name' }, h('button', { type: 'button', class: 'pf-name', onclick: () => pfShow(u) }, h('b', {}, u.display_name)), isMe(u) ? h('span', { class: 'mt-tag' }, T('du')) : null, u.bot ? h('span', { class: 'mt-tag' }, T('KI')) : null),
                h('span', { class: 'mt-sub' }, u.username))),
            h('span', { class: 'mt-c-role' }, r3RoleCell(u)),  // <gw-runde3:col> Admin-Abzeichen und Teamrollen in einer Spalte
            h('span', { class: 'mt-c-status' + (u.disabled ? ' bad' : '') }, u.disabled ? T('Gesperrt') : T('Aktiv')),
            h('span', { class: 'mt-c-seen' }, u.disabled ? '–' : seenTag(who)),
            h('span', { class: 'mt-c-menu' }, isMe(u) ? null : popMenu(h('button', { type: 'button', class: 'mt-dots', 'aria-label': T('Aktionen für ') + u.display_name, title: T('Aktionen') }, '⋯'), rowMenu(u))));
        }) : [h('div', { class: 'mt-none' }, T('Niemand passt dazu. Suche oder Filter zurücksetzen, um alle zu sehen.'))]);
      }
      search.addEventListener('input', () => { tbl.q = search.value; tbl.pending = null; draw(); });
      all.addEventListener('change', () => { const vis = visible(); if (all.checked) vis.forEach((u) => tbl.sel.add(u.id)); else vis.forEach((u) => tbl.sel.delete(u.id)); tbl.pending = null; draw(); });
      draw();
      return h('div', { class: 'mt' },
        h('div', { class: 'mt-bar' }, search, roleBtn, statusBtn, count), bulk,
        h('div', { class: 'mt-head' }, h('span', { class: 'mt-c-check' }, all), h('span', { class: 'mt-c-who' }, T('Person')), h('span', { class: 'mt-c-role' }, T('Rolle im Team')),
          h('span', { class: 'mt-c-status' }, T('Status')), h('span', { class: 'mt-c-seen' }, T('Zuletzt da')), h('span', { class: 'mt-c-menu' })),
        rowsBox);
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
    const iLang = invLangSel();
    const invite = (send) => run(async () => {
      const rb = trInv.body();  // <gw-runde3:invite> Admin-Wahl + Teamrollen; Seitenauswahl nur als Ausnahme
      const r = await api('POST', 'invites', { name: iName.value, email: iMail.value, send, lang: iLang.value, ...rb, pages: rb.admin || (rb.team_roles.length && !rb.custom) ? null : iPages.value() });
      const hint = T('Der Link gilt 14 Tage und nur einmal. Er wird nur jetzt angezeigt.');
      clear(result).append(...[
        r.sent ? h('div', { class: 'card' }, h('p', {}, T('Einladung an '), h('b', {}, iMail.value), T(' gesendet. Falls sie nicht ankommt (Spam-Ordner prüfen), hier der Link zum Weitergeben:'))) : null,
        send && !r.sent ? h('div', { class: 'error' }, (r.mail_error || T('Die Mail konnte nicht gesendet werden.')) + T(' Der Link unten funktioniert trotzdem.')) : null,
        linkBox(r.token, r.sent ? hint : T('Diesen Link an die Person schicken. ') + hint, iLang.value)].filter(Boolean));
      if (r.sent) { toast(T('Einladung gesendet.')); iName.value = ''; iMail.value = ''; }
    });
    clear(main).append(
      header(T('Team'), T('Am einfachsten: Name und E-Mail eintragen und einladen. Die Person wählt nur noch ihr Passwort.')),
      h('div', { class: 'stack' },
        h('details', { class: 'card' }, h('summary', {}, h('b', {}, T('Erscheinungsbild')), h('span', { class: 'muted small' }, T('  Name, Untertitel, Logo und Farbe des Portals'))), brandForm(() => render())),
        h('div', { class: 'grid gh' },  // <gw-runde3:gap> kein margin-top:0 mehr: die Karten klebten am Erscheinungsbild
          h('div', { class: 'card' }, h('h2', {}, T('Konto anlegen')),
            h('div', { class: 'grid g2c' }, field(T('Benutzername'), nName, T('Zum Anmelden. 3–24 Zeichen: a–z, Ziffern, Punkt, Strich')), field(T('Anzeigename'), nDisplay, T('So sehen ihn die anderen. Leer = Benutzername.')),
              field(T('Passwort'), nPw, T('Mindestens 8 Zeichen. Leer = sicheres Passwort wird erzeugt.'))),
            h('div', { class: 'f' }, h('span', {}, T('Rolle im Team')), trNew.el),  // <gw-runde3:create>
            h('div', { class: 'row', style: 'margin-top:12px' }, btn(T('Konto anlegen'), createUser, 'primary')),
            h('div', { style: 'margin-top:12px' }, created)),
          h('div', { class: 'card' }, h('h2', {}, T('Jemanden einladen')),
            h('p', { class: 'muted small csub' }, T('Name und E-Mail eintragen und die Einladung senden, oder nur einen Link erzeugen und selbst weitergeben. Die Person wählt dann nur noch ihr Passwort.')),
            h('div', { class: 'grid g2c' }, field(T('Name'), iName, T('So heisst die Person im Portal.')), field(T('E-Mail'), iMail, T('Nur für den Versand per Mail nötig.'))),
            field(T('Sprache der Einladung'), iLang, T('Sprache der Mail und der Seite, die der Link öffnet.')),
            h('div', { class: 'f' }, h('span', {}, T('Rolle im Team')), trInv.el),  // <gw-runde3:inv>
            h('details', { class: 'pagedet' }, h('summary', {}, T('Nur für Ausnahmen: eigene Seitenauswahl')), h('p', { class: 'muted small' }, T('Gilt nur ohne Teamrolle oder mit «Angepasst». Sonst bestimmen die Teamrollen, was die Person sieht.')), iPages.el),
            h('div', { class: 'row', style: 'margin-top:12px' },
              btn(T('Einladung per Mail senden'), () => invite(true), 'primary'),
              btn(T('Nur Link erzeugen'), () => invite(false))))),
        result,
        h('div', { class: 'card flat mt-card' }, h('div', { class: 'tr-konhead' }, h('h2', {}, T('Konten')), trFilterSel(() => refreshUsers())), usersCard),  // <gw-teamrollen:filtersel>
        kzTeamHint(),  // <gw-kizugang:team> KI-Zugänge liegen jetzt unter Agenten › Anbindung
        h('div', { class: 'card flat' }, h('h2', {}, T('Einladungen')),
          invites.length ? h('table', { class: 'list' }, h('tr', {}, h('th', {}, T('Erstellt')), h('th', {}, T('Rolle im Team')), h('th', {}, T('Für')), h('th', {}, T('Stand')), h('th', {}, '')),
            invites.map((i) => {
              const open = !i.used_at && i.expires > now;
              return h('tr', {}, h('td', {}, fmtDate(i.created_at)), h('td', {}, i.role === 'admin' ? badge(T('Admin'), 'hot') : null, trInviteBadges(i) || (i.role === 'admin' ? null : h('span', { class: 'muted small' }, T('ohne Teamrolle')))), h('td', {}, [i.name, i.email].filter(Boolean).join(' · ') || i.note || '–'),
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
    const u = state.user;
    const pwBox = h('div', { class: 'acc-pw', hidden: true }, field(T('Bisheriges Passwort'), old), h('div', { class: 'acc-2' }, field(T('Neues Passwort'), pw, T('Mindestens 8 Zeichen')), field(T('Neues Passwort wiederholen'), pw2)),
      h('div', { class: 'row' }, btn(T('Passwort ändern'), async () => {
        if (pw.value !== pw2.value) { toast(T('Die beiden neuen Passwörter sind nicht gleich.'), true); return; }
        if (await run(() => api('POST', 'password', { old: old.value, new: pw.value }), T('Passwort geändert.'))) { old.value = pw.value = pw2.value = ''; pwBox.hidden = true; }
      }, 'primary'), btn(T('Abbrechen'), () => { pwBox.hidden = true; }, 'ghost')));
    const row = (ic, title, sub2, ctl) => h('div', { class: 'acc-row' }, h('span', { class: 'acc-ic' }, icon(ic)), h('div', { class: 'acc-t' }, h('b', {}, title), sub2 ? h('small', {}, sub2) : null), h('div', { class: 'acc-c' }, ctl));
    clear(main).append(
      header(T('Konto'), T('Dein Profil und deine Zugangsdaten.')),
      h('div', { class: 'acc' },
        h('div', { class: 'card flat acc-hero' }, fileIn,
          h('button', { type: 'button', class: 'acc-ava', title: T('Profilbild ändern'), 'aria-label': T('Profilbild ändern'), onclick: () => fileIn.click() }, ava(u, 88), h('span', { class: 'acc-cam' }, icon('camera'))),
          h('div', { class: 'acc-who' }, h('h2', {}, u.display_name), h('div', { class: 'acc-sub' }, h('span', { class: 'mono' }, '@' + u.username), badge(ROLES[u.role] || u.role, u.role === 'admin' ? 'hot' : 'cy')),
            h('small', { class: 'muted' }, T('Erscheint bei deinen Bugs, Ideen, Kommentaren und im Team. Das Bild wird quadratisch zugeschnitten.'))),
          h('div', { class: 'acc-hero-a' }, iconBtn('camera', u.avatar ? T('Anderes Bild wählen') : T('Bild wählen'), () => fileIn.click()),
            u.avatar ? iconBtn('trash', T('Entfernen'), async () => { await run(async () => { const r = await api('DELETE', 'me/avatar'); state.user = r.user; await loadPeople(); render(); }, T('Bild entfernt.')); }, 'ghost') : null)),
        h('div', { class: 'card flat acc-list' },
          h('h3', { class: 'acc-h' }, T('Anmeldung')),
          row('hash', T('Benutzername'), T('Damit meldest du dich an.'), h('span', { class: 'mono muted' }, u.username)),
          row('key', T('Passwort'), T('Mindestens 8 Zeichen'), btn(T('Ändern'), () => { pwBox.hidden = !pwBox.hidden; if (!pwBox.hidden) old.focus(); })),
          pwBox,
          row('out', T('Abmelden'), T('Beendet die Sitzung in diesem Browser.'), iconBtn('out', T('Abmelden'), logout, 'danger')))),
      pfAccountCards());  // <gw-teamrollen:konto> Profil (Anzeigename, Angaben) und Kontakt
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
      h('span', { class: 'hb-k' }, i.icon ? h('span', { class: 'kiname' }, i.icon, i.label || i.k) : i.label || i.k, i.sub ? h('small', {}, i.sub) : null),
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
          vis.innerHTML = '<svg viewBox="0 0 100 40" preserveAspectRatio="none"><path class="sb-area" d="' + line + ' L100 40 L0 40 Z"/><path class="sb-line" pathLength="1" d="' + line + '" vector-effect="non-scaling-stroke"/></svg>';
        } else {
          vis = h('div', { class: 'sb-vis sb-bars' + (st.visual.good ? ' good' : '') }, vals.map((v, j) => h('i', { class: st.visual.ink && st.visual.ink(v, j) ? 'ink' : '', style: '--h:' + Math.max(0.06, v / max).toFixed(3) + ';--j:' + (j / vals.length).toFixed(3) })));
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
      const cell = h('i', { class: 'sf-cell l' + level(x.n), style: 'grid-column:' + (c + 1) + ';grid-row:' + (r + 1) + ';--c:' + c + ';--r:' + r, title: text,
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
        { label: T('Budget ausgegeben'), value: fxConv(b.spent_chf || 0, 'CHF') ?? (b.spent_chf || 0), prefix: (FX.rates.CHF ? FX.currency : 'CHF') + ' ', detail: T('von ') + (FX.rates.CHF ? FX.currency + ' ' + nf(fxConv(b.total_chf, 'CHF')) : 'CHF ' + nf(b.total_chf)), context: b.recommended_usd ? T('Einkaufsliste ') + fxText({ USD: b.recommended_usd }) : null });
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
          d.history.length >= 2 ? [h('h3', { class: 'mini' }, T('Zeilen Code im Verlauf')), trend(d.history.map((x) => ({ at: x.at, v: x.code })), T('Zeilen'))] : null)) : '',  // <gw-feinschliff:null2>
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
    const d = await api('GET', 'playtest' + (parts[0] ? '?build=' + encodeURIComponent(parts[0]) : ''));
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
    const newKind = select([['skala', T('Skala 1–5')], ['text', T('Freitext')]], 'skala', { 'aria-label': T('Art der Frage') });
    clear(main).append(
      header(T('Testplan'), T('Prüfliste und kurze Umfrage zu einem Build. Jeder hakt für sich ab.'),
        h('div', { class: 'seg buildseg', role: 'group', 'aria-label': T('Build') }, lastBuilds(d.builds, bid).map((b) => h('a', { href: '#/test/' + b.id, class: 'segbtn' + (b.id === bid ? ' on' : ''), 'aria-current': b.id === bid ? 'page' : null }, icon('box'), b.label))),
        d.builds.length > 3 ? select(d.builds.map((b) => [b.id, b.label]), bid, { onchange: (e) => go('#/test/' + e.target.value), 'aria-label': T('Ältere Builds') }) : null),
      h('div', { class: 'stack' },
        h('div', { class: 'card' }, h('h2', {}, T('Prüfliste – ') + d.build.label),
          h('p', { class: 'muted small' }, total ? T('Du hast ') + done + T(' von ') + total + T(' Punkten geprüft · ') + d.testers + (d.testers === 1 ? T(' Person hat') : T(' Personen haben')) + T(' diesen Build getestet.') : T('Noch keine Prüfpunkte.') + (isAdmin() ? T(' Lege unten welche an.') : '')),
          total ? h('div', { class: 'proj-bar', style: 'margin:8px 0 14px' }, h('i', { style: 'width:' + (total ? (done / total) * 100 : 0) + '%' })) : null,
          h('ul', { class: 'tp' }, d.items.map((it) => h('li', { class: (it.active ? '' : 'off ') + (it.mine ? it.mine.result : '') },
            h('span', { class: 'tp-dot' }, icon(it.mine && it.mine.result === 'fehler' ? 'alert' : 'check')),
            h('div', { class: 'tp-t' }, h('b', {}, T(it.title)), it.body ? h('small', {}, it.body) : null,
              it.notes.length ? h('div', { class: 'tp-n' }, it.notes.map((n) => h('span', {}, h('b', {}, n.name + ': '), n.note || T('Fehler'), ' '))) : null),
            h('span', { class: 'tp-c' }, h('span', { class: 'ok', title: T('In Ordnung') }, icon('check'), it.ok), h('span', { class: 'bad', title: T('Fehler') }, icon('alert'), it.fail)),
            write && it.active ? h('span', { class: 'seg' }, btn([icon('check'), T('In Ordnung')], () => setRes(it, 'ok'), 'tp-ok' + (it.mine && it.mine.result === 'ok' ? ' on' : '')), btn([icon('alert'), T('Fehler')], () => setRes(it, 'fehler'), 'tp-bad' + (it.mine && it.mine.result === 'fehler' ? ' on' : ''))) : null,
            it.mine && it.mine.result === 'fehler' ? h('a', { class: 'btn small', href: '#/bugs/neu' }, T('Bug melden')) : null,
            isAdmin() ? btn(it.active ? T('Ausblenden') : T('Einblenden'), async () => { if (await run(() => api('PATCH', 'playtest/items/' + it.id, { active: !it.active }))) reload(); }, 'ghost small') : null))),
          isAdmin() ? h('form', { class: 'row', style: 'margin-top:12px', onsubmit: async (e) => { e.preventDefault(); if (await run(() => api('POST', 'playtest/items', { title: newTitle.value, body: newBody.value }), T('Prüfpunkt angelegt.'))) reload(); } },
            newTitle, newBody, h('button', { type: 'submit' }, T('Hinzufügen'))) : null),
        h('div', { class: 'card' }, h('h2', {}, T('Umfrage – ') + d.build.label),
          h('p', { class: 'muted small' }, T('Fünf kurze Fragen nach dem Spielen. Deine Antworten werden sofort gespeichert.')),
          h('div', { class: 'sv' }, d.questions.map((qu) => h('div', { class: 'sv-q' + (qu.active ? '' : ' off') },
            h('div', { class: 'sv-h' }, h('b', {}, T(qu.text)), qu.kind === 'skala' ? h('span', { class: 'muted small' }, qu.avg != null ? T('Schnitt ') + nf(qu.avg, 1) + T(' von 5 · ') + qu.n + (qu.n === 1 ? T(' Antwort') : T(' Antworten')) : T('Noch keine Antwort')) : null,
              isAdmin() ? btn(qu.active ? T('Ausblenden') : T('Einblenden'), async () => { if (await run(() => api('PATCH', 'playtest/questions/' + qu.id, { active: !qu.active }))) reload(); }, 'ghost small') : null),
            qu.kind === 'skala'
              ? h('div', { class: 'sv-s' }, h('span', { class: 'muted small' }, T('schlecht')), [1, 2, 3, 4, 5].map((v) => h('button', { type: 'button', disabled: !write, class: qu.mine && qu.mine.value === v ? 'on' : '',
                onclick: async () => { if (await run(() => api('POST', 'playtest/answer', { build_id: bid, question_id: qu.id, value: qu.mine && qu.mine.value === v ? null : v }))) reload(); } }, String(v))), h('span', { class: 'muted small' }, T('sehr gut')))
              : [h('textarea', { rows: 2, disabled: !write, placeholder: T('Deine Antwort …'), maxlength: 2000, onchange: (e) => run(() => api('POST', 'playtest/answer', { build_id: bid, question_id: qu.id, text: e.target.value }), T('Gespeichert.')) }, qu.mine ? qu.mine.text : ''),
                qu.texts.length ? h('ul', { class: 'sv-a' }, qu.texts.map((t) => h('li', {}, h('b', {}, t.name + ': '), t.text))) : null]))),
          isAdmin() ? h('form', { class: 'row', style: 'margin-top:12px', onsubmit: async (e) => { e.preventDefault(); if (await run(() => api('POST', 'playtest/questions', { text: newQ.value, kind: newKind.value }), T('Frage angelegt.'))) reload(); } },
            newQ, newKind, h('button', { type: 'submit' }, T('Frage hinzufügen'))) : null)));
  }

  // Das Spiel öffnet diese Seite mit einem Einmal-Code; nach der Bestätigung holt es sich seinen Schlüssel ab.
  // Das Spiel (oder der Starter: #/verbinden/<code>/starter) öffnet diese Seite mit einem Einmal-Code; nach der Bestätigung holt es sich seinen Schlüssel ab.
  async function linkGameView(main, parts) {
    const code = parts[0] || '';
    const st = parts[1] === 'starter';  // der Starter bekommt einen eigenen, beschränkten Schlüssel
    const box = h('div', { class: 'card stack', style: 'max-width:560px' },
      h('h2', {}, st ? T('Starter mit dem Portal verbinden') : T('Spiel mit dem Portal verbinden')),
      st ? h('p', {}, T('Der Starter von ') + brand.name + T(' möchte in deinem Namen ('), h('b', {}, state.user.display_name), T(') nachsehen, welcher Build der neuste ist, und ihn herunterladen.'))
        : h('p', {}, brand.name + T(' möchte Meldungen in deinem Namen ('), h('b', {}, state.user.display_name), T(') ans Portal schicken: Bugs mit Bildschirmfoto und Protokoll per F8, Abstürze und anonyme Partiezahlen.')),
      h('p', { class: 'muted small' }, st ? T('Bestätige nur, wenn du gerade selbst im Starter auf «Mit Portal verbinden» gedrückt hast.') : T('Bestätige nur, wenn du gerade selbst im Spiel auf «Mit Portal verbinden» gedrückt hast.')),
      /^[0-9a-fA-F]{24,64}$/.test(code)
        ? btn(T('Verbinden'), async () => {
          if (await run(() => api('POST', 'game/link', st ? { code, app: 'starter' } : { code }))) add(clear(box), [h('h2', {}, T('Verbunden')),
            h('p', {}, st ? T('Du kannst dieses Fenster schliessen. Der Starter holt jetzt den neusten Build.') : T('Du kannst dieses Fenster schliessen und ins Spiel zurückkehren. Mit F8 meldest du dort einen Bug.'))]);
        }, 'primary')
        : h('div', { class: 'error' }, st ? T('Der Verbindungscode fehlt oder ist ungültig. Bitte im Starter neu auf «Mit Portal verbinden» drücken.') : T('Der Verbindungscode fehlt oder ist ungültig. Bitte im Spiel neu auf «Mit Portal verbinden» drücken.')));
    clear(main).append(header(st ? T('Starter verbinden') : T('Spiel verbinden'), null), box);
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
  let taskTab = 'offen', taskArea = '', taskAreasAll = false;
  // Bereich einer Aufgabe: der Teil der Gruppe vor dem Gedankenstrich («Story – Konzern» gehört zu «Story»).
  const areaOf = (t) => (t.grp || T('Allgemein')).split(' – ')[0];
  const storyHintText = () => (bell.story === 1 ? T('1 Story-Aufgabe wartet auf dich') : bell.story + T(' Story-Aufgaben warten auf dich'));
  let taskSel = 0;
  const TASK_PLACE = { leistungsheft: T('Leistungsheft'), welt: T('Weltdossier'), story: T('Story-Entwurf'), changelog: T('Changelog'), assets: T('Assets'), cockpit: T('Cockpit'), builds: T('Builds') };
  async function tasksView(main, parts) {
    if (parts && parts[0]) { taskArea = parts[0] === 'story' ? T('Story') : ''; history.replaceState(null, '', '#/aufgaben'); }
    const tasks = taFilter(await api('GET', 'tasks'));  // <gw-teamrollen:tav>
    const reload = async () => { await tasksView(main); loadBell(); };
    const save = async (t, body, okText) => { if (await run(() => api('PATCH', 'tasks/' + t.id, body), okText)) await reload(); };
    // Mehrfachwahl: bei Entscheiden und Fragen erlaubt, bei Prüfpunkten nicht; je Aufgabe übersteuerbar (multi 1 / 0, sonst automatisch).
    const isMulti = (t) => t.multi === 1 || t.multi === true || (t.multi !== 0 && t.multi !== false && t.kind !== 'pruefen');
    const picked = (t) => (t.answer || '').split('\n').filter((o) => o);
    const opts = (t) => (Array.isArray(t.options) ? t.options : []);
    const refPath = (r) => '#/' + (r.kind === 'bug' ? 'bugs/' : 'ideen/') + r.id;
    const refName = (r) => (r.kind === 'bug' ? T('Bug ') : T('Idee ')) + r.id;
    // Bilder zur Aufgabe: die mitgelieferten zuerst, dann die Bildschirmfotos der verknüpften Bugs und Ideen.
    const picsOf = (t) => [
      ...(Array.isArray(t.images) ? t.images : []).map((i) => (typeof i === 'string' ? { file: i } : i || {})).filter((i) => i.file)
        .map((i) => ({ src: 'api/media/' + i.file, cap: i.caption || '', own: true })),
      ...(Array.isArray(t.refs) ? t.refs : []).flatMap((r) => (r.images || []).map((id) => ({ src: 'api/files/' + id, cap: T('Aus ') + refName(r) + ': ' + r.title })))];
    const editForm = (t) => {
      const title = h('input', { value: t ? t.title : '', maxlength: 160 }), body = h('textarea', { value: t ? t.body : '', style: 'min-height:80px' });
      const grp = h('input', { value: t ? t.grp : '', maxlength: 60, placeholder: T('z. B. Spielregeln') }), link = h('input', { value: t ? t.link : '', placeholder: '#/bugs/56' });
      const kind = select(Object.entries(TASK_KIND).map(([k, v]) => [k, v[0]]), t ? t.kind : 'entscheid');
      const mv = !t || t.multi == null || t.multi < 0 ? 'auto' : t.multi ? 'ja' : 'nein';
      const multi = select([['auto', T('Automatisch (bei Entscheid und Frage)')], ['ja', T('Ja, mehrere Antworten')], ['nein', T('Nein, nur eine Antwort')]], mv);
      const optIn = h('input', { value: t ? opts(t).join(opts(t).some((x) => x.includes(',')) ? ' | ' : ', ') : '', placeholder: T('Ja, Nein, Später') });
      const asg = taPick(t);  // <gw-teamrollen:tapick>
      const box = h('div', { class: 'card stack task-edit' }, h('h2', {}, t ? T('Aufgabe bearbeiten') : T('Neue Aufgabe')),
        field(T('Titel'), title, T('Steht «Bug 12» oder «Idee 7» im Titel, wird die Meldung samt ihren Bildern direkt angezeigt.')), field(T('Beschreibung'), body),
        h('div', { class: 'grid g2' }, field(T('Gruppe'), grp), field(T('Art'), kind)),
        asg.el,
        h('div', { class: 'grid g2' }, field(T('Auswahl'), optIn, T('Mögliche Antworten, getrennt mit Komma. Leer lassen für eine freie Antwort.')), field(T('Mehrfachwahl'), multi)),
        field(T('Link'), link, T('Seite im Portal (#/…) oder Adresse mit https://')),
        h('div', { class: 'row' }, btn(T('Speichern'), async () => {
          const data = { title: title.value, body: body.value, grp: grp.value, kind: kind.value, link: link.value.trim(), multi: multi.value === 'auto' ? null : multi.value === 'ja',
            options: optIn.value.split(optIn.value.includes('|') ? '|' : ',').map((x) => x.trim()).filter(Boolean), ...asg.body() };
          if (await run(() => (t ? api('PATCH', 'tasks/' + t.id, data) : api('POST', 'tasks', data)), T('Gespeichert.'))) await reload();
        }, 'primary'), btn(T('Abbrechen'), () => box.remove(), 'ghost'),
        t ? btn(T('Löschen'), async () => { if (confirm(T('Aufgabe «') + t.title + T('» löschen?')) && await run(() => api('DELETE', 'tasks/' + t.id))) await reload(); }, 'ghost danger') : null));
      return box;
    };
    const isDone = (t) => t.status === 'erledigt';
    const areas = [...new Set(tasks.map(areaOf))];
    if (taskArea && !areas.includes(taskArea)) taskArea = '';
    const inArea = tasks.filter((t) => !taskArea || areaOf(t) === taskArea);
    const open = inArea.filter((t) => !isDone(t)), done = inArea.filter(isDone);
    const sorted = taskTab === 'offen' ? open : done.slice().sort((a, b) => (b.done_at || '').localeCompare(a.done_at || ''));
    const openIn = (a) => tasks.filter((t) => !isDone(t) && (!a || areaOf(t) === a)).length;
    const groups = [];
    for (const t of sorted) { const g = t.grp || T('Allgemein'); let e = groups.find((x) => x[0] === g); if (!e) groups.push(e = [g, []]); e[1].push(t); }
    const list = groups.flatMap((g) => g[1]);
    if (!list.some((t) => t.id === taskSel)) taskSel = list.length ? list[0].id : 0;

    const detail = h('section', { class: 'tk-detail' }), rowEls = new Map();
    const pick = (id, jump) => {
      taskSel = id;
      rowEls.forEach((el, k) => el.classList.toggle('on', k === id));
      drawDetail();
      const el = rowEls.get(id);
      if (el && !jump) el.scrollIntoView({ block: 'nearest' });
      if (jump && window.matchMedia('(max-width: 900px)').matches) detail.scrollIntoView({ block: 'start', behavior: 'smooth' });
    };
    const row = (t) => {
      const kc = (TASK_KIND[t.kind] || TASK_KIND.entscheid)[1], kl = (TASK_KIND[t.kind] || TASK_KIND.entscheid)[0], pics = picsOf(t).length;
      const who = t.assignee_name || (t.assignee_role_name ? T(t.assignee_role_name) : '');
      const sub = [kl, who ? '→ ' + who : null, ...(t.refs || []).map(refName), pics ? pics + (pics === 1 ? T(' Bild') : T(' Bilder')) : null,
        isDone(t) ? (t.processed_at ? T('übernommen') : T('wartet auf Claude')) : null].filter(Boolean).join(' · ');
      const el = h('button', { type: 'button', class: 'tk-row' + (t.id === taskSel ? ' on' : '') + (t.mine ? ' mine' : ''), onclick: () => pick(t.id, true) },
        h('span', { class: 'tk-dot ' + kc }), h('span', { class: 'tk-rtxt' }, h('b', {}, t.title), h('span', { class: 'tk-rsub' }, sub)));
      rowEls.set(t.id, el);
      return el;
    };
    function drawDetail() {
      const t = list.find((x) => x.id === taskSel);
      clear(detail);
      if (!t) return;
      const idx = list.indexOf(t), [kl, kc] = TASK_KIND[t.kind] || TASK_KIND.entscheid, multi = isMulti(t), pics = picsOf(t), o = opts(t), may = taMay(t);
      const sel = new Set(picked(t).filter((x) => o.includes(x)));
      const note = h('textarea', { value: t.note || '', class: 'tk-note', maxlength: 1200, placeholder: o.length || t.kind === 'pruefen' ? T('Bemerkung (freiwillig)') : T('Deine Antwort') });
      const optBox = h('div', { class: 'tk-opts', role: multi ? 'group' : 'radiogroup' });
      const drawOpts = () => add(clear(optBox), o.map((x) => h('button', { type: 'button', class: 'tk-opt' + (sel.has(x) ? ' on' : '') + (multi ? ' multi' : ''), 'aria-pressed': sel.has(x) ? 'true' : 'false', onclick: () => {
        if (sel.has(x)) sel.delete(x); else { if (!multi) sel.clear(); sel.add(x); }
        drawOpts();
      } }, h('span', { class: 'tk-box' }, sel.has(x) ? icon('check') : null), h('span', { class: 'tk-otxt' }, x))));
      drawOpts();
      const step = (d) => list[(idx + d + list.length) % list.length].id;
      const submit = async () => {
        if (o.length && !sel.size && !note.value.trim()) return toast(T('Bitte eine Antwort wählen oder eine Bemerkung schreiben.'), true);
        if (!o.length && t.kind !== 'pruefen' && !note.value.trim()) return toast(T('Bitte eine Antwort schreiben.'), true);
        const body = { status: 'erledigt', answer: o.filter((x) => sel.has(x)).join('\n'), note: note.value };
        if (await run(() => api('PATCH', 'tasks/' + t.id, body), T('Gespeichert. Die KI-Agenten sehen es beim nächsten Abruf.'))) { taskSel = list.length > 1 ? step(1) : 0; await reload(); }
      };
      const link = (t.link || '').replace(/^#\/ideas\//, '#/ideen/');
      const refs = (t.refs || []).map((r) => h('a', { class: 'tk-ref', href: refPath(r) },
        h('span', { class: 'tk-refico ' + r.kind }, icon(r.kind === 'bug' ? 'bug' : 'bulb')),
        h('span', { class: 'tk-reftxt' }, h('b', {}, refName(r)), h('span', {}, r.title)),
        badge((r.kind === 'bug' ? BUG_STATUS : IDEA_STATUS)[r.status] || r.status, ''), h('span', { class: 'tk-go' }, '→')));
      if (link && !(t.refs || []).some((r) => link === refPath(r))) {
        const seg = link.replace(/^#\//, '').split('/'), place = link.startsWith('#/') ? TASK_PLACE[seg[0]] : '';
        const item = !link.startsWith('#/') ? '' : seg[0] === 'bugs' && seg[1] ? T('Bug ') + seg[1] : seg[0] === 'ideen' && seg[1] ? T('Idee ') + seg[1] : '';
        refs.push(h('a', { class: 'tk-ref', href: link, target: link.startsWith('#/') ? null : '_blank', rel: 'noopener' },
          h('span', { class: 'tk-refico' }, icon(link.startsWith('#/') ? 'book' : 'globe')),
          h('span', { class: 'tk-reftxt' }, h('b', {}, item || place || T('Link')), h('span', {}, item ? T('Meldung öffnen') : place ? T('Die Stelle öffnen: ') + place : link)), h('span', { class: 'tk-go' }, '→')));
      }
      const holder = h('div', {}), chosen = picked(t);
      // Mitgelieferte Bilder gross und unbeschnitten, Bildschirmfotos aus den Meldungen als Reihe kleiner Vorschauen.
      const gal = (own) => {
        const part = pics.filter((p) => !!p.own === own);
        return part.length ? h('div', { class: 'tk-gal ' + (own ? 'own n' + Math.min(part.length, 3) : 'shots') }, part.map((p) =>
          h('figure', { class: 'tk-pic', title: T('Vergrössern'), tabindex: '0', role: 'button',
            onclick: () => showPics(pics, pics.indexOf(p)), onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showPics(pics, pics.indexOf(p)); } } },
          h('img', { src: p.src, alt: p.cap, loading: 'lazy' }), p.cap && own ? h('figcaption', {}, p.cap) : null))) : null;
      };
      add(detail, [
        h('div', { class: 'tk-top' }, badge(kl, kc), taBadge(t), h('span', { class: 'tk-grpname' }, t.grp || T('Allgemein')),
          h('span', { class: 'tk-pos' }, (idx + 1) + T(' von ') + list.length),
          list.length > 1 ? h('button', { type: 'button', class: 'tk-nav', title: T('Vorherige Aufgabe'), 'aria-label': T('Vorherige Aufgabe'), onclick: () => pick(step(-1)) }, icon('chevL')) : null,
          list.length > 1 ? h('button', { type: 'button', class: 'tk-nav', title: T('Nächste Aufgabe'), 'aria-label': T('Nächste Aufgabe'), onclick: () => pick(step(1)) }, icon('chevR')) : null,
          canWrite('aufgaben') ? h('button', { type: 'button', class: 'tk-nav', title: T('Aufgabe bearbeiten'), 'aria-label': T('Aufgabe bearbeiten'), onclick: () => { if (!holder.firstChild) holder.append(editForm(t)); } }, icon('pen')) : null),
        h('h2', { class: 'tk-title' }, t.title),
        refs.length ? h('div', { class: 'tk-refs' }, refs) : null,
        t.body ? h('div', { class: 'doc tk-body' }, t.body.split(/\n[ \t]*\n+/).filter((b) => b.trim()).map((b) => renderBlock(b.trim()))) : null,
        gal(true), gal(false),
        isDone(t)
          ? [h('div', { class: 'tk-answer' }, h('div', { class: 'tk-hint' }, T('Dein Entscheid')),
            chosen.length ? h('div', { class: 'tk-chosen' }, chosen.map((x) => h('span', { class: 'tk-chip' }, icon('check'), h('span', {}, x)))) : null,
            t.note ? h('p', {}, h('b', {}, chosen.length ? T('Bemerkung: ') : T('Antwort: ')), t.note) : chosen.length ? null : h('p', { class: 'muted' }, T('Abgehakt.')),
            h('p', { class: 'muted small' }, T('Erledigt ') + fmtDate(t.done_at) + (t.done_name ? T(' von ') + t.done_name : '') + ' · ' + (t.processed_at ? T('von Claude übernommen') : T('wartet auf Claude')))),
          may ? h('div', { class: 'row tk-actions' }, btn(T('Wieder öffnen'), () => save(t, { status: 'offen' }, T('Wieder offen.')), 'ghost')) : null]
          : !may ? h('p', { class: 'muted small' }, T('Nur lesen: Diese Aufgabe ist jemand anderem zugewiesen.'))
          : [o.length ? h('div', {}, h('div', { class: 'tk-hint' }, multi ? T('Deine Antwort · mehrere möglich') : T('Deine Antwort · eine wählen')), optBox) : null,
            note,
            h('div', { class: 'row tk-actions' }, btn(t.kind === 'pruefen' ? T('Geprüft – speichern und weiter') : T('Speichern und weiter'), submit, 'primary'),
              list.length > 1 ? btn(T('Überspringen'), () => pick(step(1)), 'ghost') : null)],
        holder]);
    }
    const total = inArea.length, pct = total ? Math.round(done.length * 100 / total) : 0, waiting = done.filter((t) => !t.processed_at).length;
    const newHolder = h('div', {});
    add(clear(main), [
      header(T('Aufgaben'), T('Was auf deinen Entscheid wartet, mit Bildern und der Meldung dazu. Die KI-Agenten sehen deine Antworten beim nächsten Abruf und führen Leistungsheft, Bugs und Ideen nach.'),
        canWrite('aufgaben') ? btn(T('Neue Aufgabe'), () => { if (!newHolder.firstChild) newHolder.append(editForm(null)); }, 'primary') : null),
      taBar(() => tasksView(main)),  // <gw-teamrollen:tabar>
      h('div', { class: 'card flat tk-sum' },
        h('div', { class: 'tk-sumnum' }, h('b', {}, String(open.length)), h('span', {}, open.length === 1 ? T('Aufgabe offen') : T('Aufgaben offen'))),
        h('div', { class: 'tk-prog' }, h('div', { class: 'tk-bar' }, h('i', { style: 'width:' + pct + '%' })),
          h('span', { class: 'muted small' }, done.length + T(' von ') + total + T(' erledigt') + (waiting ? ' · ' + waiting + (waiting === 1 ? T(' wartet auf Claude') : T(' warten auf Claude')) : ''))),
        h('div', { class: 'seg' },
          btn(T('Offen (') + open.length + ')', () => { taskTab = 'offen'; tasksView(main); }, taskTab === 'offen' ? 'on' : ''),
          btn(T('Erledigt (') + done.length + ')', () => { taskTab = 'erledigt'; tasksView(main); }, taskTab === 'erledigt' ? 'on' : ''))),
      areas.length > 1 ? (() => {  // höchstens 12 Gruppen (die mit den meisten offenen zuerst), der Rest hinter «Mehr»
        const byOpen = areas.slice().sort((x, y) => openIn(y) - openIn(x)), MAXA = 12;
        const shown = taskAreasAll ? byOpen : byOpen.slice(0, MAXA);
        if (taskArea && !shown.includes(taskArea)) shown.push(taskArea);
        const rest = areas.length - shown.length;
        return h('div', { class: 'task-areas' }, [['', T('Alle')], ...shown.map((a) => [a, T(a)])].map(([a, label]) =>
          btn(label + ' (' + openIn(a) + ')', () => { taskArea = a; tasksView(main); }, 'task-area' + (taskArea === a ? ' on' : ''))),
          rest > 0 ? btn(T('Mehr') + ' (' + rest + ')', () => { taskAreasAll = true; tasksView(main); }, 'task-area ghost')
            : (taskAreasAll && areas.length > MAXA ? btn(T('Weniger'), () => { taskAreasAll = false; tasksView(main); }, 'task-area ghost') : null));
      })() : null,
      newHolder,
      list.length ? h('div', { class: 'tk' },
        h('aside', { class: 'tk-list' }, groups.map(([g, items]) => [h('div', { class: 'tk-grp' }, h('span', {}, g), h('i', {}, String(items.length))), items.map(row)])),
        detail)
        : h('div', { class: 'card' }, h('p', { class: 'muted' }, taskTab === 'offen' ? T('Nichts offen. Alles entschieden.') : T('Noch nichts erledigt.')))]);
    drawDetail();
    const cur = rowEls.get(taskSel);
    if (cur) cur.scrollIntoView({ block: 'nearest' });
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
      sel.replaceChildren(h('button', { type: 'button' }, document.createElement('selectedcontent')), ...list.map((p) => h('option', { value: p.slug }, p.name)), ...(isAdmin() ? [h('option', { value: '+' }, T('+ Neues Projekt …'))] : []));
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
    if (gwReal(ag.agents).length) mark('agenten');
    clear(main).append(header(T('Projekt einrichten: ') + b.name, T('Vier kurze Schritte. Du kannst jeden später nachholen; alles findest du auch im Menü unter «Agenten».')),
      step(1, 'agenten', T('KI-Team zusammenstellen'), T('Der Chef-Generator legt einen Chef-Agenten und Agenten für Entwicklung, Test und Prüfung an, jeweils mit Grundanweisung.'),
        gwReal(ag.agents).length ? badge(T('erledigt'), 'ok') : btn(T('Standard-Team anlegen'), () => run(async () => { await api('POST', 'agents/generate', {}); mark('agenten'); render(); }), 'primary'),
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
  const JOB_ST = { offen: T('Offen'), in_arbeit: T('In Arbeit'), pruefen: T('Zu prüfen'), erledigt: T('Erledigt'), abgebrochen: T('Abgebrochen') };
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
      h('p', { class: 'muted' }, T('Wähle die Rollen. Der Generator legt je Rolle einen Agenten mit passender Grundanweisung an; der Chef-Agent verteilt danach die Arbeit als KI-Aufträge.')),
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
      field(T('Grundsätze (gelten für alle Agenten)'), rules), field(T('Projektwissen (Gedächtnis)'), know, [T('Agenten hängen hier Gelerntes an; du kannst es kürzen und ordnen.'), ' ', h('a', { href: '#/memory/Gildwerk/Projektwissen.md' }, T('Frühere Fassungen unter A.I Memory'))]),
      h('div', { class: 'row' }, btn(T('Speichern'), () => run(() => api('PATCH', 'agents/settings', { rules: rules.value, knowledge: know.value }), T('Gespeichert.')), 'primary')));
    // Anweisungsdateien
    const files = h('div', { class: 'card stack' }, h('h2', {}, T('Anweisungsdateien')),
      h('p', { class: 'muted' }, T('CLAUDE.md (Claude Code) und AGENTS.md (Codex und andere Agenten) entstehen aus Projekt, Rollen, Grundsätzen und Projektwissen. Lege sie ins Hauptverzeichnis deines Spiel-Repos und erzeuge sie neu, wenn sich hier etwas ändert.')),
      h('div', { class: 'row' },
        btn(T('CLAUDE.md herunterladen'), () => run(async () => saveFile('CLAUDE.md', (await api('GET', 'agents/files')).claude_md)), 'primary'),
        btn(T('AGENTS.md herunterladen'), () => run(async () => saveFile('AGENTS.md', (await api('GET', 'agents/files')).agents_md))),
        btn(T('Vorschau'), () => run(async () => { const f = await api('GET', 'agents/files'); gwhPut(clear(prev), r4ForeignNote(f), codeBox(f.claude_md)); }))),
      h('div', { id: 'gw-prev' }));
    const prev = files.querySelector('#gw-prev');
    clear(main).append(header(T('Agenten und Rollen'), T('Wer arbeitet am Projekt mit, mit welchem Werkzeug und nach welchen Regeln.'), h('a', { class: 'btn', href: '#/auftraege' }, T('Zu den KI-Aufträgen'))),
      ...[gwReal(d.agents).length ? null : gen,
      h('div', { class: 'stack' }, h('h2', {}, T('Agenten')), gwReal(d.agents).length ? gwReal(d.agents).map(agentCard) : h('div', { class: 'empty' }, T('Noch keine Agenten.')), addOne),
      gwReal(d.agents).length ? gen : null, settings, files].filter(Boolean));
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
      h('div', { class: 'muted small' }, [j.role ? (d.roles[j.role] ? T(d.roles[j.role]) : j.role) : T('alle Rollen'), j.priority !== 'normal' ? T('Priorität ') + JOB_PR[j.priority] : null, (j.status === 'in_arbeit' && j.claimed_name ? null : j.worker || j.agent_name), j.assignee_name ? T('für ') + j.assignee_name : null].filter(Boolean).join(' · ')), gwJobLive(j) /* <gw-teamagenten:card> */);
    const board = h('div', { class: 'gw-board' }, cols.map((c) => {
      const list = d.jobs.filter((j) => j.status === c);
      return h('div', { class: 'gw-col' }, h('div', { class: 'gw-colh' }, JOB_ST[c], h('span', { class: 'muted' }, ' ' + list.length)), (c === 'erledigt' ? list.slice(0, 15) : list).map(card));
    }));
    void filter;
    clear(main).append(header(T('KI-Aufträge'), T('KI-Agenten holen sich über die Chef-CLI oder die KI-Anbindung jeweils den nächsten offenen KI-Auftrag ihrer Rolle.'),
      h('a', { class: 'btn primary', href: '#/auftraege/neu' }, T('Neuer KI-Auftrag'))), board);
  }
  async function jobForm(main, job) {
    const d = await api('GET', 'agents');
    const title = h('input', { type: 'text', maxlength: 160, required: true, value: job ? job.title : '' });
    const body = h('textarea', { rows: 8, placeholder: T('Was soll erreicht werden? Woran erkennt man, dass es fertig ist?') }, job ? job.body : '');
    const role = select([['', T('alle Rollen')], ...Object.entries(d.templates).map(([k, v]) => [k, T(v.label)])], job ? job.role : 'entwickler');
    const prio = select(Object.entries(JOB_PR), job ? job.priority : 'normal');
    const assg = gwAssignSelect(d, job);  // <gw-teamagenten:assg>
    const form = h('form', { class: 'card stack', onsubmit: (e) => { e.preventDefault(); run(async () => {
      const b = { title: title.value.trim(), body: body.value, role: role.value, priority: prio.value };
      Object.assign(b, gwAssignValue(assg));  // <gw-teamagenten:assv>
      const r = job ? await api('PATCH', 'jobs/' + job.id, b) : await api('POST', 'jobs', b);
      go('#/auftraege/' + (job ? job.id : r.id));
    }); } }, field(T('Titel'), title), field(T('Beschreibung'), body), h('div', { class: 'gw-grid' }, field(T('Rolle'), role), field(T('Priorität'), prio), field(T('Für'), assg) /* <gw-teamagenten:assf> */),
      h('div', { class: 'row' }, h('button', { type: 'submit', class: 'primary' }, job ? T('Speichern') : T('KI-Auftrag anlegen')), h('a', { class: 'btn', href: job ? '#/auftraege/' + job.id : '#/auftraege' }, T('Abbrechen'))));
    clear(main).append(header(job ? T('KI-Auftrag bearbeiten') : T('Neuer KI-Auftrag')), form);
  }
  async function jobView(main, id) {
    const { job: j } = await api('GET', 'jobs/' + id);
    if (location.hash.endsWith('/bearbeiten')) return jobForm(main, j);
    const setSt = (s) => run(async () => { await api('PATCH', 'jobs/' + id, { status: s }); render(); });
    const note = h('textarea', { rows: 3, placeholder: T('Ergebnis, Rückfrage oder Hinweis …') });
    clear(main).append(
      header('#' + j.id + ' ' + j.title, null, h('a', { class: 'btn', href: '#/auftraege' }, T('← KI-Aufträge')), h('a', { class: 'btn', href: '#/auftraege/' + id + '/bearbeiten' }, T('Bearbeiten')),
        isAdmin() ? btn(T('Löschen'), () => { if (confirm(T('KI-Auftrag löschen?'))) run(async () => { await api('DELETE', 'jobs/' + id); go('#/auftraege'); }); }, 'danger') : null),
      h('div', { class: 'gw-two' },
        h('div', { class: 'stack' },
          h('div', { class: 'card' }, j.body ? h('div', { class: 'gw-pre' }, j.body) : h('span', { class: 'muted' }, T('Keine Beschreibung.'))),
          h('div', { class: 'card stack' }, h('h2', {}, T('Ergebnis und Verlauf')), j.result ? h('div', { class: 'gw-pre' }, j.result) : h('span', { class: 'muted' }, T('Noch nichts gemeldet.')),
            note, h('div', { class: 'row' }, btn(T('Hinzufügen'), () => run(async () => { await api('POST', 'jobs/' + id + '/done', { status: j.status, result: note.value }); render(); }))))),
        h('div', { class: 'card stack' },
          sideRow('flag', T('Status'), jobBadge(j.status)), sideRow('bars', T('Priorität'), JOB_PR[j.priority]), sideRow('team', T('Rolle'), j.role || T('alle Rollen')),
          sideRow('user', T('Bearbeitet von'), j.worker || null), gwJobRows(j) /* <gw-teamagenten:rows> */, sideRow('user', T('Erstellt von'), j.creator || null), sideRow('log', T('Erstellt'), fmtDate(j.created_at)),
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

  // ---------- Rückmeldungen: Gesamtbild, Storybauer, Checkliste <gw-rueckmeldungen>
  // Aktivitätskarte der Übersicht, Checkliste vor dem Absenden, Bilder an Ideen, Umwandeln Bug <-> Idee, Gesamtbild, Storybauer.

  // Aktivitätskarte: Zahl mit Vergleich zur Vorperiode, Balken je Tag (Woche/Monat) oder je Monat (Jahr), Schnitt.
  const AK_LABEL = { Woche: T('Woche'), Monat: T('Monat'), Jahr: T('Jahr') };
  function aktivKarte(o) {
    let per = o.series[o.period] ? o.period : 'Woche';
    const sum = (a) => a.reduce((t, x) => t + x, 0);
    const num = h('b', {}), delta = h('span', { class: 'ak-delta' }), cap = h('div', { class: 'ak-cap' });
    const svg = sv('svg', { viewBox: '0 0 320 150', class: 'ak-chart', role: 'img', 'aria-label': T('Aktivität im Portal') });
    let lastW = 0, anim = true;
    const leg = h('div', { class: 'ak-leg' }), foot = h('div', { class: 'ak-foot' });
    const seg = h('div', { class: 'ak-seg' }, Object.keys(o.series).map((k) => h('button', { type: 'button', 'data-k': k,
      onclick: () => { per = k; try { localStorage.setItem('gw-aktiv', k); } catch (e) { /* privat */ } anim = true; draw(); } }, AK_LABEL[k] || k)));
    const card = h('div', { class: 'sc ak' },
      h('div', { class: 'ak-h' }, h('div', {}, h('h3', {}, T('Aktivität im Portal')), h('p', {}, o.updated)), seg),
      h('div', { class: 'ak-num' }, num, delta), cap, svg, leg, foot);
    const acts = (n) => nf(n) + (n === 1 ? T(' Aktion') : T(' Aktionen'));
    function draw() {
      const s = o.series[per], v = s.bars.map((b) => b.v), n = v.length, tot = sum(v), ptot = s.prev ? sum(s.prev) : null;
      seg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.k === per));
      num.textContent = nf(tot);
      if (ptot == null) delta.style.display = 'none';
      else {
        const dd = tot - ptot;
        delta.style.display = '';
        delta.className = 'ak-delta' + (dd > 0 ? ' up' : dd < 0 ? ' down' : '');
        delta.textContent = (dd > 0 ? '▲ ' : dd < 0 ? '▼ ' : '± ') + (ptot ? nf(Math.abs(Math.round((dd / ptot) * 100))) + ' %' : nf(Math.abs(dd)));
        delta.title = T('Gegenüber ') + s.vs + ': ' + nf(ptot);
      }
      const base = s.caption + (ptot != null ? ' · ' + s.vs + ' ' + nf(ptot) : '');
      cap.textContent = base;
      clear(svg);
      const W = lastW || 320, H = 150;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svg.classList.toggle('anim', anim); if (lastW) anim = false;
      const TOP = 10, B = 22, gap = n > 12 ? 2.5 : 7, bw = (W - gap * (n - 1)) / n;
      const mx = Math.max(1, ...v, ...(s.prev || []));
      const y = (x) => TOP + (H - TOP - B) * (1 - x / mx), X = (i) => i * (bw + gap);
      [0.5, 1].forEach((f) => svg.append(sv('line', { class: 'ak-grid', x1: 0, x2: W, y1: y(mx * f), y2: y(mx * f) })));
      svg.append(sv('line', { class: 'ak-base', x1: 0, x2: W, y1: H - B, y2: H - B }));
      const bars = v.map((x, i) => {
        const hgt = x > 0 ? Math.max(3, H - B - y(x)) : 2;
        const r = sv('rect', { class: 'ak-bar' + (s.bars[i].now ? ' now' : '') + (x ? '' : ' zero'), x: X(i), y: H - B - hgt, width: bw, height: hgt,
          rx: Math.min(4, bw / 2.5), style: 'animation-delay:' + Math.round(i * (n > 12 ? 12 : 40)) + 'ms' });
        svg.append(r);
        return r;
      });
      if (s.prev) s.prev.forEach((pv, i) => svg.append(sv('line', { class: 'ak-prev', x1: X(i) - 1, x2: X(i) + bw + 1, y1: y(pv), y2: y(pv) })));
      const avg = tot / n;
      if (tot) svg.append(sv('line', { class: 'ak-avg', x1: 0, x2: W, y1: y(avg), y2: y(avg) }));
      s.bars.forEach((b, i) => { if (b.ax) svg.append(sv('text', { class: 'ak-ax' + (b.now ? ' now' : ''), x: X(i) + bw / 2, y: H - 6, 'text-anchor': 'middle' }, b.ax)); });
      s.bars.forEach((b, i) => {
        const hit = sv('rect', { class: 'ak-hit', x: X(i) - gap / 2, y: 0, width: bw + gap, height: H });
        hit.addEventListener('pointerenter', () => {
          bars.forEach((r, k) => r.classList.toggle('dim', k !== i));
          cap.textContent = b.tip + ': ' + acts(b.v) + (s.prev ? ' · ' + s.vs + ' ' + nf(s.prev[i]) : '');
          cap.classList.add('hot');
        });
        svg.append(hit);
      });
      svg.onpointerleave = () => { bars.forEach((r) => r.classList.remove('dim')); cap.textContent = base; cap.classList.remove('hot'); };
      clear(leg).append(h('span', {}, h('i', { class: 'lg-bar' }), s.month ? T('Aktionen je Monat') : T('Aktionen je Tag')),
        s.prev ? h('span', {}, h('i', { class: 'lg-prev' }), s.vs) : '', h('span', {}, h('i', { class: 'lg-avg' }), T('Schnitt')));
      const mi = v.indexOf(Math.max(...v)), active = v.filter((x) => x > 0).length;
      clear(foot).append(
        h('div', {}, h('span', {}, s.month ? T('Ø pro Monat') : T('Ø pro Tag')), h('b', {}, nf(avg, avg < 10 ? 1 : 0))),
        h('div', {}, h('span', {}, T('Spitze')), h('b', {}, tot ? nf(v[mi]) : '–'), h('small', {}, tot ? s.bars[mi].tip : '')),
        h('div', {}, h('span', {}, s.month ? T('Aktive Monate') : T('Aktive Tage')), h('b', {}, active + ' / ' + n)));
    }
    draw();
    if (window.ResizeObserver) new ResizeObserver(() => { const w = Math.round(svg.getBoundingClientRect().width); if (w > 40 && Math.abs(w - lastW) > 1) { lastW = w; draw(); } }).observe(svg);
    return card;
  }
  // Daten der Karte aus der Tagesliste des Dashboards ({ 'JJJJ-MM-TT': Anzahl }).
  function aktivSeries(days, today) {
    const key = (dt) => dt.toISOString().slice(0, 10);
    const shift = (dt, n) => { const x = new Date(dt); x.setUTCDate(x.getUTCDate() + n); return x; };
    const span = (i0, n) => { const a = []; for (let i = i0 + n - 1; i >= i0; i--) { const k = key(shift(today, -i)); a.push({ k, v: (days || {})[k] || 0 }); } return a; };
    const wd = (k) => new Date(k + 'T12:00:00Z').toLocaleDateString(k9Lang.locale, { weekday: 'short', timeZone: 'UTC' }).replace('.', '');
    const dm = (k) => new Date(k + 'T12:00:00Z').toLocaleDateString(k9Lang.locale, { day: '2-digit', month: '2-digit', timeZone: 'UTC' });
    const w = span(0, 7), wp = span(7, 7), m = span(0, 30), mp = span(30, 30), yr = [];
    for (let i = 11; i >= 0; i--) {
      const first = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - i, 1)), ym = key(first).slice(0, 7);
      yr.push({ v: Object.entries(days || {}).reduce((t, [k, v]) => t + (k.startsWith(ym) ? v : 0), 0),
        label: first.toLocaleDateString(k9Lang.locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }),
        short: first.toLocaleDateString(k9Lang.locale, { month: 'short', timeZone: 'UTC' }).replace('.', '') });
    }
    return {
      Woche: { bars: w.map((x, i) => ({ v: x.v, ax: wd(x.k), tip: wd(x.k) + ' ' + dm(x.k), now: i === 6 })), prev: wp.map((x) => x.v),
        caption: T('Aktionen in 7 Tagen'), vs: T('Vorwoche') },
      Monat: { bars: m.map((x, i) => ({ v: x.v, ax: [0, 7, 14, 21, 29].includes(i) ? dm(x.k) : '', tip: wd(x.k) + ' ' + dm(x.k), now: i === 29 })),
        prev: mp.map((x) => x.v), caption: T('Aktionen in 30 Tagen'), vs: T('30 Tage davor') },
      Jahr: { bars: yr.map((x, i) => ({ v: x.v, ax: x.short, tip: x.label, now: i === 11 })), prev: null, month: true, caption: T('Aktionen in 12 Monaten') },
    };
  }

  // Checkliste vor dem Absenden. Je Projekt einstellbar (Admin, Knopf «Checkliste einrichten» im Formular); leer = keine.
  // Aufbau: «## Gruppe @bug @idee @story» beginnt eine Gruppe (ohne @… gilt sie überall), «- Punkt | Hinweis | Erkennung».
  // Erkennung: Wörter mit Komma (stehen sie im Text, ist der Punkt erfüllt) oder titel, schritte, erwartet, bild.
  const CK_SAMPLE = T('## Das Nötigste @bug\n- Titel sagt, was schiefgeht | Nicht «Fehler», sondern z. B. «Figur bleibt an der Treppe hängen». | titel\n- Schritte zum Nachstellen | So genau, dass es jemand nachmachen kann. | schritte\n- Was wäre richtig? | Ein Satz genügt. | erwartet\n- Bild angehängt | Strg+V fügt ein Bildschirmfoto ein. Einkreisen, worum es geht. | bild\n- Richtiger Build gewählt | Stimmt die Version im Spiel mit dem Feld «Build» überein? |\n## Neue Idee @idee @story\n- Titel sagt, was neu ist | | titel\n- Wozu? | Was wird dadurch besser, welches Problem löst es? | weil, damit, besser, sonst\n- Vorbild oder Skizze | Ein Spiel, in dem es so etwas gibt, oder ein Bild. | wie in, wie bei, skizze, beispiel\n## Für alle\n- Ein Thema pro Meldung | Zwei Themen, zwei Meldungen. |');
  const ckCfg = { text: null, at: 0 };
  async function ckLoad(force) {
    if (force || ckCfg.text == null || Date.now() - ckCfg.at > 60000) {
      try { ckCfg.text = (await api('GET', 'checkliste')).text || ''; } catch (e) { ckCfg.text = ''; }
      ckCfg.at = Date.now();
    }
    return ckCfg.text;
  }
  function ckParse(text, kind) {
    const want = { bug: 'bug', idea: 'idee', story: 'story' }[kind] || kind;
    const groups = [];
    let g = null;
    String(text || '').split('\n').forEach((raw, n) => {
      const line = raw.trim();
      if (!line) return;
      const head = /^#{1,6}\s*(.*)$/.exec(line);
      if (head) {
        const tags = (head[1].match(/@\S+/g) || []).map((t) => t.slice(1).toLowerCase());
        g = { t: head[1].replace(/@\S+/g, '').trim(), on: !tags.length || tags.includes(want), items: [] };
        groups.push(g);
        return;
      }
      if (!g) { g = { t: '', on: true, items: [] }; groups.push(g); }
      const [label, hint, rule] = line.replace(/^[-*]\s*/, '').split('|').map((x) => (x || '').trim());
      if (label) g.items.push({ id: 'ck' + n, label, hint, rule: (rule || '').toLowerCase() });
    });
    return groups.filter((x) => x.on && x.items.length);
  }
  function ckDone(rule, c) {
    if (!rule) return false;
    if (rule === 'titel') return c.title.length >= 12 && !/^(fehler|bug|problem|test|frage|idee)\b/.test(c.title);
    if (rule === 'schritte') return c.steps.length >= 20;
    if (rule === 'erwartet') return c.expected.length >= 8;
    if (rule === 'bild') return c.files > 0;
    return rule.split(',').map((w) => w.trim()).filter(Boolean).some((w) => c.all.includes(w));
  }
  function ckEdit(onSaved) {
    const dlg = h('dialog', { class: 'dlg ck-edit' });
    const close = () => { dlg.close(); dlg.remove(); };
    const area = h('textarea', { rows: 16, maxlength: 20000, value: ckCfg.text || '' });
    dlg.append(h('div', { class: 'dlg-head' }, h('h2', {}, T('Checkliste vor dem Absenden')), btn('×', close, 'ghost dlg-x')),
      h('p', { class: 'muted small' }, T('Gilt für dieses Projekt. Leer = keine Checkliste. «## Gruppe @bug @idee @story» beginnt eine Gruppe (ohne @… gilt sie überall), jede Zeile «- Punkt | Hinweis | Erkennung» ist ein Punkt. Erkennung: Wörter mit Komma, oder titel, schritte, erwartet, bild.')),
      area,
      h('div', { class: 'row dlg-foot' },
        btn(T('Speichern'), async () => { if (await run(async () => { ckCfg.text = (await api('PATCH', 'checkliste', { text: area.value })).text; ckCfg.at = Date.now(); }, T('Checkliste gespeichert.'))) { close(); if (onSaved) onSaved(); } }, 'primary'),
        btn(T('Beispiel einfügen'), () => { area.value = CK_SAMPLE; }), btn(T('Abbrechen'), close)));
    document.body.append(dlg);
    dlg.addEventListener('close', () => dlg.remove());
    dlg.showModal();
  }
  // kind: 'bug' | 'idea' | 'story'; read(): { title, text, steps, expected, files }; gate === false: nie anhalten (Bearbeiten).
  function reportCheck(kind, read, gate) {
    const ticked = new Set();
    let groups = [], warned = '', open = false, alarm = false, timer = 0;
    const bar = h('div', { class: 'ck-bar' });
    const dr = h('aside', { class: 'ck-dr', 'aria-label': T('Checkliste') });
    const gone = () => { dr.remove(); window.removeEventListener('hashchange', gone); };
    window.addEventListener('hashchange', gone);
    const flat = (s) => String(s || '').replace(/[*_#>`]/g, ' ').replace(/\s+/g, ' ').trim();
    const scan = () => {
      const r = read();
      const c = { title: flat(r.title).toLowerCase(), steps: flat(r.steps), expected: flat(r.expected), files: r.files || 0 };
      c.all = (c.title + ' ' + flat(r.text) + ' ' + c.steps + ' ' + c.expected).toLowerCase();
      const gs = groups.map((g) => ({ t: g.t, items: g.items.map((i) => Object.assign({}, i, { done: ckDone(i.rule, c), tick: ticked.has(i.id) })) }));
      const list = gs.flatMap((g) => g.items);
      return { groups: gs, todo: list.filter((i) => !i.done && !i.tick), empty: c.all.trim().length < 8 };
    };
    const row = (i) => h('label', { class: 'ck-i' + (i.done || i.tick ? ' ok' : '') },
      h('input', { type: 'checkbox', checked: i.done || i.tick, disabled: i.done, onchange: (e) => { if (e.target.checked) ticked.add(i.id); else ticked.delete(i.id); draw(); } }),
      h('span', {}, h('b', {}, i.label), i.done ? h('em', {}, T(' – im Text gefunden')) : (i.tick ? h('em', {}, T(' – passt so')) : (i.hint ? h('small', {}, i.hint) : null))));
    const send = () => { const f = bar.closest('form'); alarm = false; open = false; warned = scan().todo.map((i) => i.id).join(','); draw(); if (f) f.requestSubmit(); };
    function draw() {
      if (!groups.length) {
        clear(bar);
        if (isAdmin()) bar.append(btn(T('☑ Checkliste einrichten'), () => ckEdit(reload), 'ghost small'), h('span', { class: 'small muted' }, T('Für dieses Projekt ist keine Checkliste eingestellt.')));
        dr.remove();
        return { groups: [], todo: [], empty: true };
      }
      const s = scan();
      const n = s.todo.length;
      add(clear(bar), [
        h('button', { type: 'button', class: 'ck-btn' + (n && !s.empty ? ' bad' : ''), 'aria-expanded': open ? 'true' : 'false', onclick: () => { open = !open; alarm = false; draw(); } },
          h('b', {}, T('☑ Checkliste')), s.empty ? null : h('span', {}, n ? n + T(' offen') : T('vollständig'))),
        h('span', { class: 'small muted' }, s.empty ? T('Prüft beim Schreiben mit, ob etwas fehlt.') : (n ? T('Evtl. vergessen: ') + s.todo.slice(0, 3).map((i) => i.label).join(' · ') + (n > 3 ? ' …' : '') : T('Nichts vergessen.'))),
        isAdmin() ? btn(T('Bearbeiten'), () => ckEdit(reload), 'ghost small') : null]);
      if (!open) { dr.remove(); return s; }
      add(clear(dr), [
        h('header', {}, h('b', {}, T('Checkliste')), h('span', { class: 'ck-n ' + (n ? 'bad' : 'good') }, n ? n + T(' offen') : T('vollständig')),
          h('button', { type: 'button', class: 'ck-x', title: T('Schliessen'), 'aria-label': T('Checkliste schliessen'), onclick: () => { open = false; alarm = false; draw(); } }, '×')),
        alarm ? h('div', { class: 'ck-warn' }, h('b', {}, T('Du hast evtl. etwas vergessen.')), T(' Ergänze es im Text oder hake ab, was so passt.'),
          h('div', { class: 'row' }, h('button', { type: 'button', class: 'primary', onclick: () => { alarm = false; open = true; draw(); } }, T('Ergänzen')), h('button', { type: 'button', onclick: send }, T('Trotzdem senden')))) : null,
        h('div', { class: 'ck-body' }, s.groups.map((g) => h('section', {}, h('h4', {}, g.t || T('Checkliste'), h('span', {}, g.items.filter((i) => i.done || i.tick).length + '/' + g.items.length)),
          g.items.filter((i) => !i.done && !i.tick).map(row), g.items.filter((i) => i.done || i.tick).map(row))))]);
      if (!dr.isConnected) document.body.append(dr);
      return s;
    }
    async function reload() { groups = ckParse(await ckLoad(true), kind); draw(); }
    ckLoad().then((text) => { groups = ckParse(text, kind); draw(); });
    const refresh = () => { clearTimeout(timer); timer = setTimeout(() => { if (!bar.isConnected) { gone(); return; } draw(); }, 300); };
    // true = darf gesendet werden. Hält genau einmal je Stand der offenen Punkte an.
    const pass = () => {
      if (gate === false || !groups.length) return true;
      const k = scan().todo.map((i) => i.id).join(',');
      if (!k || k === warned) { open = false; draw(); return true; }
      warned = k; open = true; alarm = true; draw();
      return false;
    };
    return {
      el: bar, refresh, pass,
      // Ins Formular einhängen: Leiste vor «before», mitlesen bei Eingaben, beim Absenden einmal anhalten.
      attach(form, before) {
        if (!form) return;
        if (before && before.parentNode) before.parentNode.insertBefore(bar, before); else form.append(bar);
        ['input', 'change', 'keyup', 'paste'].forEach((ev) => form.addEventListener(ev, refresh));
        form.addEventListener('submit', (e) => { if (!pass()) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
      },
    };
  }

  // Bilder an Ideen (wie bei Bugs) und Umwandeln Bug <-> Idee, nachträglich in die Detailseiten eingehängt.
  async function uploadIdeaFiles(ideaId, files) {
    for (const f of files) await api('PUT', 'ideas/' + ideaId + '/files?name=' + encodeURIComponent(f.name || 'bild.png'), undefined, { body: f, type: f.type || 'application/octet-stream' });
  }
  function ideaExtras(main, idea, ctx, reload) {
    const mine = idea.user_id === state.user.id;
    const page = ctx && ctx.story ? 'story/ideen' : 'ideen';
    if ((mine || isAdmin()) && canWrite(page)) {
      const fileIn = h('input', { type: 'file', multiple: true, style: 'display:none', accept: 'image/png,image/jpeg,image/webp,image/gif',
        onchange: async () => { if (await run(() => uploadIdeaFiles(idea.id, [...fileIn.files]), T('Hochgeladen.'))) reload(); } });
      const box = main.querySelector('.card.idea .grow') || main.querySelector('.card.idea');
      if (box) box.append(h('div', { class: 'row ib-row' }, fileIn, btn(T('Bild anhängen'), () => fileIn.click(), 'small')));
    }
    const acts = main.querySelector('.dhead-a') || main.querySelector('.head .row');
    if (acts && (mine || isAdmin()) && canWrite('bugs') && canWrite(page)) {
      acts.append(iconBtn('swap', T('In Bug umwandeln'), async () => {
        if (!confirm(T('Diese Idee in einen Bug umwandeln? Text, Kommentare, Bilder und Stimmen wandern mit; die Idee verschwindet.'))) return;
        let r; if (await run(async () => { r = await api('POST', 'ideas/' + idea.id + '/convert', {}); }, T('In Bug umgewandelt.'))) go(r.link || '#/bugs/' + r.id);
      }));
    }
  }
  function bugExtras(main, bug) {
    const mine = bug.user_id === state.user.id;
    const acts = main.querySelector('.dhead-a') || main.querySelector('.head .row');
    if (acts && (mine || isAdmin()) && canWrite('bugs') && canWrite('ideen')) {
      acts.append(iconBtn('swap', T('In Idee umwandeln'), async () => {
        if (!confirm(T('Diesen Bug in eine Idee umwandeln? Text, Kommentare, Anhänge und «Ich auch» wandern mit; Build und Schweregrad stehen danach am Ende des Textes.'))) return;
        let r; if (await run(async () => { r = await api('POST', 'bugs/' + bug.id + '/convert', {}); }, T('In Idee umgewandelt.'))) go(r.link || '#/ideen/' + r.id);
      }));
    }
  }

  // ---------- Gesamtbild (nur Admins): Zahlen-Lagebild und darüber die Zusammenfassung eines KI-Agenten mit Verweisen.
  // «Neu analysieren» legt einen Auftrag für die Rolle «chef» aufs Auftragsbrett; der Agent schickt das Lagebild mit POST gesamtbild.
  const gbAll = {};
  const GB_BUG_DONE = ['behoben', 'geschlossen', 'nicht_reproduzierbar'];
  const GB_ART = { widerspruch: [T('Widerspruch'), 'bad'], vergessen: [T('Vergessen'), 'w'], liegt: [T('Liegt ohne Vermerk'), 'o'] };
  const GB_SRC = [['alle', T('Alle Quellen')], ['B', T('Bugs')], ['I', T('Ideen')], ['A', T('Aufgaben')], ['J', T('KI-Aufträge')], ['LH', T('Leistungsheft')], ['W', T('Weltdossier & Story')]];
  const GB_JOB = { offen: T('wartet auf den Chef-Agenten'), in_arbeit: T('in Arbeit'), pruefen: T('abgeschlossen, wird geprüft'), erledigt: T('erledigt'), abgebrochen: T('abgebrochen') };
  const gbF = (() => { const d = { tab: 'klaeren', src: 'alle', q: '', stand: 'alle', art: 'alle' }; try { return Object.assign(d, JSON.parse(localStorage.getItem('gw.gb') || '{}')); } catch (e) { return d; } })();
  const gbSave = () => { try { localStorage.setItem('gw.gb', JSON.stringify(Object.assign({}, gbF, { q: '' }))); } catch (e) { /* privat */ } };
  function gbCols(key, title, href, cols, sub) {
    const total = cols.reduce((n, c) => n + c.list.length, 0) || 1;
    const pct = (n) => Math.round((n / total) * 100);
    const col = (c) => {
      const box = h('section', { class: 'iu-col' });
      const k = key + ':' + c.key;
      const draw = () => {
        const all = !!gbAll[k];
        clear(box).append(
          h('div', { class: 'iu-h' }, h('span', { class: 'iu-dot ' + c.tone }), h('b', {}, c.title), h('span', { class: 'iu-n' }, String(c.list.length))),
          c.list.length ? h('ul', {}, (all ? c.list : c.list.slice(0, 5)).map((i) => h('li', {},
            h('a', { href: c.link(i) }, h('span', { class: 'idno' }, '#' + i.id), h('span', {}, i.title)),
            c.note && c.note(i) ? h('small', {}, String(c.note(i)).slice(0, 110)) : null)))
            : h('p', { class: 'muted small' }, T('Nichts.')));
        if (c.list.length > 5) box.append(h('button', { type: 'button', class: 'iu-more', onclick: () => { gbAll[k] = !all; draw(); } }, all ? T('Weniger zeigen') : T('Alle zeigen') + ' (' + c.list.length + ')'));
      };
      draw();
      return box;
    };
    const done = cols.find((c) => c.key === 'done'), work = cols.find((c) => c.key === 'work');
    return h('div', { class: 'card iu' },
      h('div', { class: 'iu-top' }, h('h2', {}, h('a', { href }, title)), h('span', { class: 'muted small' }, sub)),
      h('div', { class: 'iu-bar' }, done ? h('i', { class: 'd', style: 'width:' + pct(done.list.length) + '%' }) : null,
        work ? h('i', { class: 'w', style: 'width:' + pct(work.list.length) + '%' }) : null),
      h('div', { class: 'iu-cols', style: 'grid-template-columns: repeat(' + cols.length + ', minmax(0, 1fr))' }, cols.map(col)));
  }
  // Aufgabe «Was gilt nun?» zu einem Punkt (Kennzeichen GB-…, damit sie beim nächsten Lagebild wiedererkannt wird).
  async function gbRef(p) {
    const t = (p.frage || p.text || '').toLowerCase().replace(/[^\p{L}\p{N}_]+/gu, ' ').trim();
    let hx = '';
    try { const d = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(t)); hx = [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join(''); }
    catch (e) { let x = 0; for (const ch of t) x = (x * 31 + ch.codePointAt(0)) >>> 0; hx = x.toString(16).padStart(10, '0'); }
    return 'GB-' + hx.slice(0, 10);
  }
  function gbTask(p, ref, n) {
    const r = p.refs || [], first = (pre, base) => { const x = r.find((v) => new RegExp('^' + pre + '\\d+$').test(v)); return x ? base + x.slice(1) : null; };
    const art = (GB_ART[p.art] || [T('Zu klären')])[0];
    return { ref, grp: T('Gesamtbild: Was gilt nun?'), kind: 'entscheid', position: 5000 + n, title: (p.frage || p.text).slice(0, 150),
      body: (art + ': ' + p.text + '\n\n' + T('Warum: ') + (p.warum || '–') + '\n\n' + T('Verweise: ') + (r.join(', ') || '–')).slice(0, 3900),
      options: p.optionen && p.optionen.length ? p.optionen : [T('So umsetzen, wie gewünscht'), T('Wie gebaut lassen'), T('Streichen')],
      link: first('B', '#/bugs/') || first('I', '#/ideen/') || '#/gesamtbild' };
  }
  async function gesamtbildView(main) {
    if (!can('gesamtbild') /* <gw-teamrollen:tagb> */) { clear(main).append(header(T('Gesamtbild'), T('Diese Seite ist nur für Admins.'))); return; }
    const [gb, bd, idd, td0, jd] = await Promise.all([api('GET', 'gesamtbild'), api('GET', 'bugs').catch(() => ({ bugs: [] })), api('GET', 'ideas').catch(() => ({ ideas: [] })), /* <gw-teamrollen:tagb2> */
      api('GET', 'tasks').catch(() => ({ tasks: [] })), api('GET', 'jobs').catch(() => ({ jobs: [] }))]);
    let td = td0;
    const reload = () => gesamtbildView(main);
    const bugs = bd.bugs.filter((b) => !b.dup_of && b.status !== 'duplikat');
    const ideasAll = idd.ideas.filter((i) => !i.dup_of && i.status !== 'duplikat');
    const jobs = jd.jobs || [];
    const bugById = new Map(bd.bugs.map((b) => [b.id, b])), ideaById = new Map(idd.ideas.map((i) => [i.id, i])), jobById = new Map(jobs.map((j) => [j.id, j]));
    const a = gb.analyse, titles = (a && a.titel) || {};
    const recent = (x, y) => (y.updated_at || '').localeCompare(x.updated_at || '') || y.id - x.id;
    let taskBy = new Map();
    const indexTasks = () => { taskBy = new Map(); (td.tasks || []).forEach((t) => { taskBy.set('A' + t.id, t); if (t.ref) taskBy.set(t.ref, t); }); };
    indexTasks();
    const klaer = (a && a.vergessen) || [];
    await Promise.all(klaer.map(async (p) => { if (!p.aufgabe_ref) p.aufgabe_ref = await gbRef(p); }));
    const taskOf = (p) => taskBy.get(p.aufgabe_ref) || null;
    const standOf = (p) => { const t = taskOf(p); return !t ? 'ohne' : t.status === 'erledigt' ? 'entschieden' : 'offen'; };

    // Verweis «B12», «I45», «A3», «J7», «W:7», «ST:1», «LH:Abschnitt» als Chip mit Ziel und Titel.
    const chip = (r) => {
      let m, href = null, label = r, tip = titles[r] || '', tone = '';
      if ((m = /^B(\d+)$/.exec(r))) {
        const b = bugById.get(+m[1]); href = '#/bugs/' + m[1]; label = T('Bug ') + m[1];
        if (b) { tip = b.title + ' · ' + (BUG_STATUS[b.status] || b.status); tone = BUG_OPEN.includes(b.status) ? (b.status === 'in_arbeit' ? 'w' : 'o') : 'd'; }
      } else if ((m = /^I(\d+)$/.exec(r))) {
        const i = ideaById.get(+m[1]); const story = i && i.category === 'Story';
        href = (story ? '#/story/ideen/' : '#/ideen/') + m[1]; label = (story ? T('Story-Idee ') : T('Idee ')) + m[1];
        if (i) { tip = i.title + ' · ' + (IDEA_STATUS[i.status] || i.status); tone = IDEA_OPEN.includes(i.status) ? (i.status === 'geplant' ? 'w' : 'o') : 'd'; }
      } else if ((m = /^A(\d+)$/.exec(r))) { const t = taskBy.get(r); href = '#/aufgaben'; label = T('Aufgabe ') + m[1]; if (t) { tip = t.title + (t.answer ? ' · ' + T('Antwort: ') + t.answer : ''); tone = t.status === 'erledigt' ? 'd' : 'o'; } }
      else if ((m = /^J(\d+)$/.exec(r))) { const j = jobById.get(+m[1]); href = '#/auftraege/' + m[1]; label = T('KI-Auftrag ') + m[1]; if (j) { tip = j.title; tone = j.status === 'erledigt' ? 'd' : j.status === 'in_arbeit' ? 'w' : 'o'; } }
      else if ((m = /^W:(\d+)$/.exec(r))) { href = '#/welt/' + m[1]; label = T('Weltdossier') + (titles[r] ? ': ' + titles[r] : ' ' + m[1]); }
      else if ((m = /^ST:(\d+)$/.exec(r))) { href = '#/story/' + m[1]; label = T('Story') + (titles[r] ? ': ' + titles[r] : ' ' + m[1]); }
      else if ((m = /^LH(?::(.+))?$/.exec(r))) { href = '#/leistungsheft'; label = T('Leistungsheft') + (m[1] ? ' · ' + m[1] : ''); }
      return h(href ? 'a' : 'span', { class: 'gb-ref' + (tone ? ' t-' + tone : ''), href: href || undefined, title: tip || label }, tone ? h('i', {}) : null, label.length > 42 ? label.slice(0, 42) + ' …' : label);
    };
    const srcOk = (refs) => gbF.src === 'alle' || (refs || []).some((r) => (gbF.src === 'W' ? /^(W|ST):/.test(r) : gbF.src === 'LH' ? r.startsWith('LH') : new RegExp('^' + gbF.src + '\\d').test(r)));
    const qOk = (...parts) => { const q = gbF.q.trim().toLowerCase(); return !q || parts.join(' ').toLowerCase().includes(q); };
    const refText = (refs) => (refs || []).map((r) => r + ' ' + (titles[r] || '')).join(' ');
    const pick = (list) => (list || []).filter((p) => srcOk(p.refs) && qOk(p.text, p.warum || '', p.frage || '', refText(p.refs)));

    // ---- Zu klären: Frage, Antwortknöpfe, Aufgabe.
    const answer = async (t, text) => {
      if (!(await run(() => api('PATCH', 'tasks/' + t.id, { answer: text, status: 'erledigt' }), T('Entschieden: ') + text))) return;
      t.answer = text; t.status = 'erledigt'; drawBody();
    };
    const fileTasks = async (items) => {
      const list = await Promise.all(items.map(async (p, n) => gbTask(p, p.aufgabe_ref || (await gbRef(p)), n)));
      if (!(await run(() => api('POST', 'tasks/sync', { tasks: list }), list.length === 1 ? T('Als Aufgabe gestellt.') : list.length + T(' Aufgaben gestellt.')))) return;
      td = await api('GET', 'tasks'); indexTasks(); drawBody();
    };
    const klaerRow = (p) => {
      const t = taskOf(p), st = standOf(p), art = GB_ART[p.art] || [T('Zu klären'), 'o'];
      let own;
      const act = st === 'entschieden'
        ? h('div', { class: 'gb-decided' }, T('✓ Entschieden: '), h('b', {}, t.answer || T('erledigt')), ' ', h('a', { href: '#/aufgaben', class: 'small' }, T('Aufgabe ') + t.id))
        : st === 'offen'
          ? h('div', { class: 'gb-opts' }, (t.options && t.options.length ? t.options : p.optionen || []).map((o, i) => btn(o, () => answer(t, o), i ? 'small' : 'small primary')),
            own = h('input', { type: 'text', class: 'gb-own', placeholder: T('Oder eigene Antwort, Enter …'), onkeydown: (e) => { if (e.key === 'Enter' && own.value.trim()) answer(t, own.value.trim()); } }),
            h('a', { href: '#/aufgaben', class: 'small muted' }, T('Aufgabe ') + t.id))
          : h('div', { class: 'gb-opts' }, btn(T('Als Aufgabe stellen'), () => fileTasks([p]), 'small primary'), h('span', { class: 'small muted' }, T('Noch nicht gefragt')));
      return h('li', { class: 'gb-item st-' + st },
        h('div', { class: 'gb-head' }, h('span', { class: 'gb-art t-' + art[1] }, art[0]), h('b', {}, p.text)),
        p.frage ? h('div', { class: 'gb-q' }, p.frage) : null,
        p.warum ? h('div', { class: 'gb-why' }, p.warum) : null,
        p.refs && p.refs.length ? h('div', { class: 'gb-refs' }, p.refs.map(chip)) : null,
        act);
    };
    const plainRow = (p) => h('li', { class: 'gb-item' }, h('div', {}, p.text), p.warum ? h('div', { class: 'gb-why' }, p.warum) : null,
      p.refs && p.refs.length ? h('div', { class: 'gb-refs' }, p.refs.map(chip)) : null);

    // ---- Doppelt: Paare des Agenten, einzeln oder alle zusammenführen; dazu der Auto-Abgleich über die ganze Liste.
    const dup = (a && a.doppelt) || [];
    const dupMap = (d) => (d.art === 'bug' ? bugById : ideaById);
    const dupOpen = (d) => { const x = dupMap(d).get(d.behalten), y = dupMap(d).get(d.zusammenfuehren); return x && y && !x.dup_of && !y.dup_of && y.status !== 'duplikat'; };
    const dupRefs = (d) => { const p = d.art === 'bug' ? 'B' : 'I'; return [p + d.zusammenfuehren, p + d.behalten]; };
    const mergeOne = (d) => api('POST', (d.art === 'bug' ? 'bugs/' : 'ideas/') + d.zusammenfuehren + '/merge', { into: d.behalten });
    const dupRow = (d) => {
      const x = dupMap(d).get(d.behalten), y = dupMap(d).get(d.zusammenfuehren), open = dupOpen(d), [r1, r2] = dupRefs(d);
      return h('li', { class: 'gb-item' + (open ? '' : ' gb-done') },
        h('div', { class: 'gb-pair' }, chip(r1), h('span', { class: 'gb-arrow' }, T('geht auf in')), chip(r2)),
        h('div', { class: 'small' }, h('b', {}, y ? y.title : '#' + d.zusammenfuehren), ' → ', x ? x.title : '#' + d.behalten),
        d.grund ? h('div', { class: 'gb-why' }, d.grund) : null,
        open ? h('div', { class: 'gb-opts' }, btn(T('Zusammenführen'), async () => { if (await run(() => mergeOne(d), T('Zusammengeführt.'))) reload(); }, 'small primary'))
          : h('span', { class: 'small muted' }, T('✓ erledigt')));
    };

    // ---- Direkt aus dem Portal (ohne KI, immer aktuell): In Arbeit, Noch offen, Erledigt.
    const ideaCols = (list, base) => {
      const live = list.filter((i) => i.status !== 'abgelehnt');
      const link = (i) => base + i.id;
      return [
        { key: 'work', title: T('In Arbeit'), tone: 'w', list: live.filter((i) => i.status === 'geplant').sort(recent), link, note: (i) => i.plan },
        { key: 'open', title: T('Noch offen'), tone: 'o', list: live.filter((i) => IDEA_OPEN.includes(i.status) && i.status !== 'geplant').sort((x, y) => x.id - y.id), link, note: (i) => i.plan || IDEA_STATUS[i.status] },
        { key: 'done', title: T('Erledigt'), tone: 'd', list: live.filter((i) => !IDEA_OPEN.includes(i.status)).sort(recent), link, note: (i) => i.plan },
      ];
    };
    const blink = (b) => '#/bugs/' + b.id;
    const bugNote = (b) => b.plan || [SEVERITY[b.severity], b.area && T(b.area)].filter(Boolean).join(' · ');
    const sevRank = { blocker: 0, hoch: 1, mittel: 2, niedrig: 3 };
    const portalPart = () => {
      const q = (x) => qOk(x.title, x.plan || '', x.body || x.description || '');
      const bb = bugs.filter(q), ii = ideasAll.filter(q), tt = (td.tasks || []).filter((t) => qOk(t.title, t.answer || '')), jj = jobs.filter((j) => qOk(j.title, j.role || ''));
      const spiel = ii.filter((i) => i.category !== 'Story'), story = ii.filter((i) => i.category === 'Story');
      const want = (k) => gbF.src === 'alle' || gbF.src === k;
      const unread = [...bb.filter((b) => BUG_OPEN.includes(b.status) && !b.plan).map((b) => Object.assign({}, b, { _k: 'b' })),
        ...ii.filter((i) => IDEA_OPEN.includes(i.status) && !i.plan).map((i) => Object.assign({}, i, { _k: 'i' }))]
        .filter((x) => gbF.src === 'alle' || (gbF.src === 'B' ? x._k === 'b' : gbF.src === 'I' ? x._k === 'i' : false));
      const out = [
        unread.length || gbF.src === 'alle' ? h('div', { class: 'card gb-unread' },
          h('div', { class: 'iu-top' }, h('h2', {}, T('Noch nicht gelesen')), h('span', { class: 'muted small' }, unread.length + T(' offene Einträge ohne Vermerk'))),
          unread.length ? h('ul', { class: 'gb-flat' }, unread.sort((x, y) => (y.created_at || '').localeCompare(x.created_at || '')).map((x) => h('li', {},
            h('a', { href: (x._k === 'b' ? '#/bugs/' : x.category === 'Story' ? '#/story/ideen/' : '#/ideen/') + x.id }, h('span', { class: 'idno' }, (x._k === 'b' ? T('Bug ') : T('Idee ')) + x.id), ' ', x.title),
            h('small', { class: 'muted' }, ' · ' + fmtDate(x.created_at, true)))))
            : h('p', { class: 'muted small' }, T('Alles gelesen: Jeder offene Bug und jede offene Idee hat einen Vermerk.'))) : null,
        want('B') ? gbCols('bugs', T('Bugs'), '#/bugs', [
          { key: 'work', title: T('In Arbeit'), tone: 'w', list: bb.filter((b) => b.status === 'in_arbeit').sort(recent), link: blink, note: bugNote },
          { key: 'open', title: T('Noch offen'), tone: 'o', list: bb.filter((b) => b.status === 'neu' || b.status === 'bestaetigt').sort((x, y) => (sevRank[x.severity] ?? 4) - (sevRank[y.severity] ?? 4) || y.id - x.id), link: blink, note: bugNote },
          { key: 'done', title: T('Erledigt'), tone: 'd', list: bb.filter((b) => GB_BUG_DONE.includes(b.status)).sort(recent), link: blink, note: bugNote },
        ], bb.length + T(' Meldungen')) : null,
        want('I') ? gbCols('ideen', T('Spielideen'), '#/ideen', ideaCols(spiel, '#/ideen/'), spiel.length + T(' Ideen')) : null,
        want('I') && story.length ? gbCols('storyideen', T('Story-Ideen'), '#/story/ideen', ideaCols(story, '#/story/ideen/'), story.length + T(' Ideen')) : null,
        want('J') && jj.length ? gbCols('jobs', T('KI-Aufträge'), '#/auftraege', [
          { key: 'work', title: T('In Arbeit'), tone: 'w', list: jj.filter((j) => j.status === 'in_arbeit' || j.status === 'pruefen'), link: (j) => '#/auftraege/' + j.id, note: (j) => [j.role, j.worker || j.agent_name].filter(Boolean).join(' · ') },
          { key: 'open', title: T('Noch offen'), tone: 'o', list: jj.filter((j) => j.status === 'offen'), link: (j) => '#/auftraege/' + j.id, note: (j) => j.role },
          { key: 'done', title: T('Erledigt'), tone: 'd', list: jj.filter((j) => j.status === 'erledigt' || j.status === 'abgebrochen'), link: (j) => '#/auftraege/' + j.id, note: (j) => j.role },
        ], jj.length + T(' KI-Aufträge')) : null,
        want('A') && tt.length ? gbCols('aufgaben', T('Aufgaben'), '#/aufgaben', [
          { key: 'open', title: T('Wartet auf dich'), tone: 'o', list: tt.filter((t) => t.status === 'offen'), link: () => '#/aufgaben' },
          { key: 'work', title: T('Beantwortet, noch nicht übernommen'), tone: 'w', list: tt.filter((t) => t.status === 'erledigt' && !t.processed_at), link: () => '#/aufgaben' },
          { key: 'done', title: T('Erledigt'), tone: 'd', list: tt.filter((t) => t.status === 'erledigt' && t.processed_at).reverse(), link: () => '#/aufgaben' },
        ], tt.length + T(' Aufgaben')) : null,
      ].filter(Boolean);
      return out.length ? out : [h('div', { class: 'card' }, h('p', { class: 'muted small' }, T('Für diese Quelle gibt es hier keine Liste. Leistungsheft, Weltdossier und Story stehen in den Reitern mit dem Lagebild.')))];
    };

    // ---- Kopf: KI-Lagebild mit Anforderung, darunter das Zahlen-Lagebild, dann Reiter und Filter.
    const job = gb.job;
    const pending = !!(gb.anfrage && (!a || gb.anfrage.at > (a.gespeichert || '')));
    const jobOpen = job && (job.status === 'offen' || job.status === 'in_arbeit');
    const ask = btn(pending && jobOpen ? T('Angefordert …') : T('Neu analysieren'), async () => {
      if (await run(() => api('POST', 'gesamtbild/anfordern', {}), T('Angefordert: Der KI-Auftrag liegt für den Chef-Agenten bereit.'))) reload();
    }, 'primary');
    if (pending && jobOpen) ask.disabled = true;
    const r3gb = r3GbSetup(gb, reload, ask, pending && jobOpen);  // <gw-runde3:gb> Agent Pflicht, Zeitplan, Status
    if (pending && jobOpen) {
      const was = (a && a.gespeichert) || '';
      const look = async () => {
        if (!location.hash.startsWith('#/gesamtbild') || !main.isConnected) return;
        try { const g = await api('GET', 'gesamtbild'); if (((g.analyse && g.analyse.gespeichert) || '') !== was) { toast(T('Neues Lagebild ist da.')); reload(); return; } } catch (e) { /* später nochmals */ }
        setTimeout(look, 20000);
      };
      setTimeout(look, 20000);
    }
    const jobLine = pending && job ? h('p', { class: 'small gb-wait' }, T('Angefordert am ') + fmtDate(gb.anfrage.at) + (gb.anfrage.von ? T(' von ') + gb.anfrage.von : '') + ': ',
      h('a', { href: '#/auftraege/' + job.id }, T('KI-Auftrag ') + '#' + job.id), ' · ' + (GB_JOB[job.status] || job.status) + (job.worker ? ' (' + job.worker + ')' : '') + '. ',
      jobOpen ? T('Ein Agent mit der Rolle «chef» holt ihn ab, z. B. die Chef-CLI: python gildwerk.py run --role chef --cmd "…".') : T('Der KI-Auftrag ist abgeschlossen, aber es kam kein Lagebild an. Ergebnis im KI-Auftrag ansehen oder neu anfordern.')) : null;
    const u = (a && a.umfang) || {};
    const lage = a ? h('div', { class: 'gb-lage clamp' }, a.lage.split(/\n{2,}/).filter((x) => x.trim()).map((x) => renderBlock(x.trim()))) : null;
    const kiCard = a ? h('div', { class: 'card gb-ki' },
      h('div', { class: 'iu-top' }, h('h2', {}, T('Zusammenfassung')),
        h('span', { class: 'muted small', title: Object.entries(u).map(([k, v]) => k + ': ' + v).join(', ') },
          (a.modell ? a.modell + ' · ' : '') + fmtDate(a.erstellt || a.gespeichert) + (a.kosten_usd != null ? ' · ' + a.kosten_usd.toFixed(2) + ' $' : ''))),
      lage, h('button', { type: 'button', class: 'iu-more', onclick: (e) => { const c = lage.classList.toggle('clamp'); e.target.textContent = c ? T('Ganzer Text') : T('Kürzer'); } }, T('Ganzer Text')),
      jobLine)
      : h('div', { class: 'card gb-ki' }, h('h2', {}, T('Zusammenfassung')),
        h('p', { class: 'muted' }, T('Noch keine Zusammenfassung. «Neu analysieren» legt einen KI-Auftrag für den Chef-Agenten an: Er liest alles im Portal und schreibt das Lagebild hierher.')), jobLine);

    const TABS = [
      ['klaeren', T('Zu klären'), 'bad', () => pick(klaer).filter((p) => (gbF.art === 'alle' || p.art === gbF.art) && (gbF.stand === 'alle' || standOf(p) === gbF.stand))],
      ['in_arbeit', T('In Arbeit'), 'w', () => pick(a && a.in_arbeit)],
      ['offen', T('Noch offen'), 'o', () => pick(a && a.offen)],
      ['naechste', T('Nächste Schritte'), 'w', () => pick(a && a.naechste_schritte)],
      ['erledigt', T('Erledigt'), 'd', () => pick(a && a.erledigt)],
      ['doppelt', T('Doppelt'), 'o', () => dup.filter((d) => srcOk(dupRefs(d)) && qOk(d.grund || '', refText(dupRefs(d)), (dupMap(d).get(d.behalten) || {}).title || ''))],
      ['portal', T('Direkt aus dem Portal'), '', null],
    ];
    if (!TABS.some((t) => t[0] === gbF.tab)) gbF.tab = 'klaeren';
    const tabBar = h('div', { class: 'gb-tabs', role: 'tablist' });
    const body = h('div', { class: 'gb-body' });
    const chips = (list, key) => h('div', { class: 'gb-chips' }, list.map(([v, label, n]) => h('button', {
      type: 'button', class: 'gb-chip' + (gbF[key] === v ? ' on' : ''), onclick: () => { gbF[key] = v; gbSave(); drawBody(); } }, label, n != null ? h('em', {}, String(n)) : null)));
    const search = h('input', { type: 'search', class: 'gb-search', placeholder: T('Suchen …'), value: gbF.q, oninput: () => { gbF.q = search.value; drawBody(); } });
    const srcBox = h('div', { class: 'gb-srcbox' });
    function drawTabs() {
      clear(tabBar).append(...TABS.map(([k, label, tone, get]) => {
        const n = get ? get().length : null;
        const open = k === 'klaeren' ? pick(klaer).filter((p) => standOf(p) !== 'entschieden').length : null;
        return h('button', { type: 'button', role: 'tab', class: 'gb-tab' + (gbF.tab === k ? ' on' : ''), onclick: () => { gbF.tab = k; gbSave(); drawBody(); } },
          tone ? h('span', { class: 'iu-dot ' + tone }) : null, label, n != null ? h('em', {}, k === 'klaeren' && open !== n ? open + '/' + n : String(n)) : null);
      }));
    }
    function drawBody() {
      drawTabs();
      clear(srcBox).append(chips(GB_SRC, 'src'));
      const tab = TABS.find((t) => t[0] === gbF.tab);
      if (gbF.tab === 'portal') { clear(body).append(...portalPart()); return; }
      if (!a) { clear(body).append(h('div', { class: 'card' }, h('p', { class: 'muted' }, T('Erst mit einer Zusammenfassung gibt es hier etwas zu sehen. «Direkt aus dem Portal» geht schon jetzt.')))); return; }
      const list = tab[3]();
      const empty = h('p', { class: 'muted small gb-empty' }, gbF.q || gbF.src !== 'alle' || gbF.stand !== 'alle' || gbF.art !== 'alle' ? T('Nichts für diesen Filter.') : T('Nichts.'));
      if (gbF.tab === 'klaeren') {
        const all = pick(klaer), cnt = (f) => all.filter(f).length;
        const missing = all.filter((p) => standOf(p) === 'ohne');
        clear(body).append(h('div', { class: 'card gb-list' },
          h('div', { class: 'gb-sub' },
            chips([['alle', T('Alle'), all.length], ['ohne', T('Noch nicht gefragt'), cnt((p) => standOf(p) === 'ohne')], ['offen', T('Wartet auf Antwort'), cnt((p) => standOf(p) === 'offen')], ['entschieden', T('Entschieden'), cnt((p) => standOf(p) === 'entschieden')]], 'stand'),
            chips([['alle', T('Jede Art')]].concat(Object.entries(GB_ART).map(([k, v]) => [k, v[0], cnt((p) => p.art === k)])).filter((c) => c[0] === 'alle' || c[2]), 'art'),
            missing.length ? btn(T('Alle als Aufgabe stellen') + ' (' + missing.length + ')', () => fileTasks(missing), 'small') : null),
          h('p', { class: 'muted small gb-hint' }, T('Jeder Punkt ist eine Frage an dich. Ein Klick auf eine Antwort entscheidet die Aufgabe; der Agent setzt es um und nimmt es beim nächsten Lagebild heraus.')),
          list.length ? h('ul', { class: 'gb-items' }, list.map(klaerRow)) : empty));
      } else if (gbF.tab === 'doppelt') {
        const left = list.filter(dupOpen);
        const am = h('div', { class: 'row gb-am' },
          autoMatchButton('bug', () => bugs, bugText, (b) => '#/bugs/' + b.id, (b) => pill(BUG_STATUS[b.status] || b.status, BUG_BADGE[b.status]), reload),
          autoMatchButton('idea', () => ideasAll.filter((i) => i.category !== 'Story'), (i) => i.title + ' ' + i.title + ' ' + i.title + ' ' + (i.body || ''), (i) => '#/ideen/' + i.id, (i) => pill(IDEA_STATUS[i.status] || i.status, IDEA_BADGE[i.status]), reload));
        [...am.querySelectorAll('button')].forEach((b, i) => { b.textContent = i ? T('⇄ Auto-Abgleich Ideen') : T('⇄ Auto-Abgleich Bugs'); });
        clear(body).append(h('div', { class: 'card gb-list' },
          h('div', { class: 'gb-sub' }, am,
            left.length > 1 ? btn(T('Alle zusammenführen') + ' (' + left.length + ')', async () => {
              if (!confirm(T('Alle Paare zusammenführen? Der jeweils neuere Eintrag geht im älteren auf; Kommentare, Anhänge und Stimmen wandern mit.'))) return;
              let ok = 0, bad = 0;
              for (const d of left) { try { await mergeOne(d); ok++; } catch (e) { bad++; } }
              toast(ok + T(' zusammengeführt') + (bad ? ', ' + bad + T(' fehlgeschlagen') : '') + '.', !!bad); reload();
            }, 'small primary') : null),
          h('p', { class: 'muted small gb-hint' }, T('Diese Paare hat der Agent gefunden. Der Auto-Abgleich sucht zusätzlich nach ähnlichem Wortlaut in der ganzen Liste.')),
          list.length ? h('ul', { class: 'gb-items' }, list.map(dupRow)) : empty));
      } else {
        clear(body).append(h('div', { class: 'card gb-list' }, list.length ? h('ul', { class: 'gb-items' }, list.map(plainRow)) : empty));
      }
    }
    clear(main).append(
      header(T('Gesamtbild'), T('Alles an einem Ort: die Zahlen des Portals und die Zusammenfassung eines KI-Agenten über Bugs, Ideen, Aufgaben, KI-Aufträge, Leistungsheft, Weltdossier und Story. Widersprüche entscheidest du direkt hier.'), ask),
      r3gb, kiCard, h('div', { class: 'gb-bar' }, tabBar, h('div', { class: 'gb-filter' }, srcBox, search)), body);
    drawBody();
    await lagebildCard(main);
    const lc = main.querySelector('.gw-lage');
    if (lc) kiCard.after(lc);
  }

  // ---------- Storybauer: Gespräch mit einer KI über die Geschichte. Die KI läuft bei einer Brücke (Agent oder Werkzeug mit
  // API-Schlüssel); das Portal legt die Frage ab und zeigt die Antwort, sobald die Brücke sie geliefert hat.
  const sb = { timer: null };
  const SB_CHECK = T('Prüfe den aktuellen Stand auf Unstimmigkeiten: Vergleiche Story-Entwurf und Story-Ideen mit dem Weltdossier, dem Leistungsheft und dem Asset-Katalog. Liste jeden Widerspruch einzeln auf – mit Fundstelle (Kapitel oder Abschnitt), was sich widerspricht und einem Vorschlag, wie man ihn auflöst. Nenne auch Lücken: Dinge, die im Spiel vorkommen, in der Geschichte aber noch keine Erklärung haben.');
  async function storybauerView(main, parts) {
    clearInterval(sb.timer); sb.timer = null;
    const home = await api('GET', 'storybauer');
    const bridgeTag = (b) => (b.online ? badge(T('Brücke verbunden'), 'good') : badge(T('Brücke nicht verbunden'), 'bad'));
    const modelsOf = (b) => b.models || [];
    const newForm = () => {
      const title = h('input', { type: 'text', maxlength: 120, placeholder: T('Thema, z. B. «Woher kommt die Bedrohung?»') });
      return h('form', { class: 'card', onsubmit: async (e) => {
        e.preventDefault();
        let r = null;
        if (await run(async () => { r = await api('POST', 'storybauer/threads', { title: title.value.trim() }); })) go('#/storybauer/' + r.id);
      } }, h('h3', {}, T('Neues Thema')), h('p', { class: 'muted small' }, T('Ein Thema ist ein eigenes Gespräch. Die KI bekommt bei jeder Frage den aktuellen Stand von Weltdossier, Story-Entwurf, Story-Ideen, Leistungsheft und Asset-Katalog mit.')),
        h('div', { class: 'row' }, title, h('button', { class: 'btn primary', type: 'submit' }, T('Anlegen'))));
    };
    const list = h('div', { class: 'chat-list' });
    const drawList = (currentId) => add(clear(list), [
      home.threads.map((t) => h('a', { href: '#/storybauer/' + t.id, class: 'chat-ch' + (t.id === currentId ? ' on' : '') }, h('span', {}, t.title), t.waiting ? h('em', {}, '…') : null)),
      h('a', { href: '#/storybauer/neu', class: 'chat-ch chat-new' }, T('+ Neues Thema'))]);
    const offlineHelp = () => h('div', { class: 'empty sb-help' }, h('b', {}, T('Die Brücke ist nicht verbunden.')), h('br'),
      T('Der Storybauer antwortet, solange eine Brücke läuft: ein Agent oder Werkzeug mit API-Schlüssel (Konto mit Storybauer-Recht), das wartende Fragen abholt. Zum Beispiel die Chef-CLI aus dem Ordner tools:'),
      h('pre', { class: 'sb-cmd' }, 'python gildwerk.py storybauer --bot "claude=claude -p" --bot "lokal=ollama run llama3"'),
      T('Jedes --bot nennt ein Modell und den Befehl, der die Frage über die Eingabe bekommt. Fragen, die du jetzt stellst, bleiben liegen, bis die Brücke da ist.'),
      isAdmin() ? [' ', h('a', { href: '#/anbindung' }, T('Schlüssel unter Anbindung'))] : null);

    if (parts[0] === 'neu' || !home.threads.length) {
      add(clear(main), [header(T('Storybauer'), T('Die Geschichte im Gespräch mit einer KI entwickeln'), bridgeTag(home.bridge)),
        home.bridge.online ? null : offlineHelp(), newForm(),
        home.threads.length ? h('div', { class: 'card' }, h('h3', {}, T('Themen')), home.threads.map((t) => h('p', {}, h('a', { href: '#/storybauer/' + t.id }, t.title), ' ', h('span', { class: 'muted small' }, t.count + T(' Nachrichten'))))) : null]);
      return;
    }
    const tid = Number(parts[0]) || home.threads[0].id;
    let data = await api('GET', 'storybauer/threads/' + tid);
    const thread = data.thread;
    const log = h('div', { class: 'chat-log sb-log' });
    const status = h('span', {});
    const input = h('textarea', { rows: 3, maxlength: 20000, placeholder: T('Deine Idee oder Frage …  (Strg+Enter sendet)') });
    const who = h('div', { class: 'row sb-who' });
    const picked = new Set(thread.model ? [thread.model] : []);
    const drawWho = () => {
      const models = modelsOf(data.bridge);
      if (!picked.size && models.length) picked.add(models[0].id);
      add(clear(who), [h('span', { class: 'muted small' }, T('Es antwortet:')),
        models.length ? models.map((m) => h('label', { class: 'sb-pick' }, h('input', { type: 'checkbox', checked: picked.has(m.id), onchange: (e) => { if (e.target.checked) picked.add(m.id); else picked.delete(m.id); } }), ' ', m.label))
          : h('span', { class: 'muted small' }, T('Noch keine KI gemeldet – die Brücke war noch nie verbunden.'))]);
    };
    const adopt = (m) => btn(T('Als Story-Idee übernehmen'), async () => {
      const title = prompt(T('Titel der Story-Idee:'), thread.title);
      if (!title) return;
      await run(() => api('POST', 'ideas', { title, body: m.body + '\n\n(' + T('Aus dem Storybauer, Thema') + ' «' + thread.title + '», ' + T('Antwort von') + ' ' + m.author + ')', category: 'Story' }), T('Als Story-Idee gespeichert.'));
    }, 'ghost');
    const row = (m) => {
      const mine = m.role === 'user';
      const body = m.status === 'pending' ? h('p', { class: 'muted' }, T('Wartet auf die Brücke …'))
        : m.status === 'working' ? h('p', { class: 'muted' }, m.author + T(' denkt nach …'))
        : m.status === 'error' ? h('div', { class: 'error' }, T(m.body || '') || T('Fehler ohne Angabe.'))
        : h('div', { class: 'prose sb-text' }, m.body.split(/\n{2,}/).filter((b) => b.trim()).map((b) => renderBlock(b.replace(/^\n+|\n+$/g, ''))));
      return h('div', { class: 'chat-msg sb-msg' + (mine ? ' sb-mine' : '') },
        mine ? ava(people.byId.get(m.user_id) || m.author || '?', 30) : h('span', { class: 'sb-ai' }, T('KI')),
        h('div', { class: 'chat-body' },
          h('div', { class: 'chat-head' }, h('b', {}, m.author || T('Unbekannt')), h('time', {}, fmtDate(m.done_at || m.created_at))),
          body,
          !mine && m.status === 'done' ? h('div', { class: 'row sb-act' }, adopt(m),
            btn(T('Kopieren'), async () => { try { await navigator.clipboard.writeText(m.body); toast(T('Kopiert.')); } catch (e) { toast(T('Kopieren nicht möglich.'), true); } }, 'ghost')) : null),
        h('button', { class: 'ghost chat-del', type: 'button', title: T('Nachricht löschen'), onclick: async () => {
          if (confirm(T('Diese Nachricht löschen?')) && await run(() => api('DELETE', 'storybauer/messages/' + m.id))) refresh(true);
        } }, '×'));
    };
    const help = offlineHelp();
    let shown = '';
    const draw = (force) => {
      const key = data.messages.map((m) => m.id + m.status).join(',');
      add(clear(status), [bridgeTag(data.bridge)]);
      help.style.display = data.bridge.online ? 'none' : '';
      if (key === shown && !force) return;
      const stick = !shown || log.scrollHeight - log.scrollTop - log.clientHeight < 120;
      shown = key;
      add(clear(log), [data.messages.length ? data.messages.map(row) : h('div', { class: 'empty chat-empty' }, T('Noch nichts in diesem Thema. Schreib deine erste Idee – oder lass den Stand auf Unstimmigkeiten prüfen.'))]);
      if (stick) log.scrollTop = log.scrollHeight;
    };
    const refresh = async (force) => {
      try {
        data = await api('GET', 'storybauer/threads/' + tid); draw(force);
        const ms = modelsOf(data.bridge);
        if (!ms.every((m) => who.textContent.includes(m.label)) || (!who.querySelector('input') && ms.length)) drawWho();
      } catch (e) { /* nächster Takt */ }
    };
    const send = async (text) => {
      const body = (text || input.value).trim();
      if (!body) return;
      if (!picked.size) { toast(T('Bitte wählen, wer antworten soll.'), true); return; }
      if (!await run(() => api('POST', 'storybauer/threads/' + tid + '/messages', { body, models: [...picked] }))) return;
      if (!text) input.value = '';
      await refresh(true);
      log.scrollTop = log.scrollHeight;
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); send(); } });
    clear(main).append(
      header(T('Storybauer'), thread.title, status,
        btn(T('Umbenennen'), async () => { const t = prompt(T('Neuer Name des Themas:'), thread.title); if (t && await run(() => api('PATCH', 'storybauer/threads/' + tid, { title: t }))) render(); }, 'ghost'),
        btn(T('Thema löschen'), async () => { if (confirm(T('Dieses Thema mit allen Nachrichten löschen?')) && await run(() => api('DELETE', 'storybauer/threads/' + tid))) go('#/storybauer'); }, 'danger')),
      help,
      h('div', { class: 'chat' }, list,
        h('div', { class: 'chat-main card flat' }, log,
          h('div', { class: 'sb-send' }, who, input,
            h('div', { class: 'row' }, btn(T('Senden'), () => send(), 'primary'), btn(T('Unstimmigkeiten prüfen'), () => send(SB_CHECK)),
              h('span', { class: 'muted small' }, T('Die KI sieht bei jeder Frage den aktuellen Stand des Portals. Sie ändert nichts; was dir gefällt, übernimmst du selbst.')))))));
    drawList(tid); drawWho(); draw(true);
    input.focus();
    sb.timer = setInterval(() => {
      if (!log.isConnected) { clearInterval(sb.timer); sb.timer = null; return; }
      if (document.visibilityState === 'visible') refresh();
    }, 3000);
  }

  // Builds: «Starter herunterladen». Der Starter liegt im Unterordner starter/ des Build-Ordners; sein Dateiname kommt aus der
  // Einstellung des Projekts (sonst <Projektname>-Starter.exe). Er holt mit GET game/update den neusten Build.
  function starterButton(st, reload) {
    if (!st) return null;
    const dl = st.exe ? h('a', { class: 'btn', href: st.page_url, download: st.file, title: st.file + (st.version ? ' · ' + T('Version ') + st.version : '') }, T('Starter herunterladen')) : null;
    if (!isAdmin()) return dl;
    const setup = btn(st.exe ? '⚙' : T('Starter einrichten'), () => {
      const dlg = h('dialog', { class: 'dlg' });
      const close = () => { dlg.close(); dlg.remove(); };
      const name = h('input', { type: 'text', maxlength: 80, value: st.file, placeholder: 'Spiel-Starter.exe' });
      dlg.append(h('div', { class: 'dlg-head' }, h('h2', {}, T('Starter')), btn('×', close, 'ghost dlg-x')),
        h('p', { class: 'muted small' }, T('Der Starter ist ein kleines Programm für Tester: Es fragt das Portal nach dem neusten Build (GET api/game/update) und lädt nur geänderte Dateien. Leg die Datei in den Unterordner «starter» des Build-Ordners; Einzeldateien eines Builds liegen in starter/<Zip-Name ohne .zip>/ mit einer manifest.txt.')),
        field(T('Dateiname'), name, T('Leer = Projektname + «-Starter.exe»')),
        h('p', { class: 'small' }, st.exe ? T('Gefunden: ') + st.file : T('Noch nicht vorhanden: ') + st.file),
        h('div', { class: 'row dlg-foot' }, btn(T('Speichern'), async () => { if (await run(() => api('PATCH', 'settings', { starter_file: name.value.trim() }), T('Gespeichert.'))) { close(); reload(); } }, 'primary'), btn(T('Abbrechen'), close)));
      document.body.append(dlg);
      dlg.addEventListener('close', () => dlg.remove());
      dlg.showModal();
    }, 'ghost');
    setup.title = T('Starter einrichten');
    return [dl, setup];
  }

  // ---------- Lagebild auf der Übersicht
  async function lagebildCard(main) {
    let d;
    if (!can('bugs') && !can('ideen')) return;
    try { d = await api('GET', 'lagebild'); } catch (e) { return; }
    const tile = (n, label, href, cls) => h('a', { class: 'gw-tile ' + (cls || ''), href }, h('b', {}, String(n)), h('span', {}, label));
    const card = h('div', { class: 'card gw-lage' }, h('h2', {}, T('Lagebild')),
      h('div', { class: 'gw-tiles' },
        ...(d.bugs.hidden ? [] : [tile(d.bugs.open, T('offene Bugs'), '#/bugs', d.bugs.blocker ? 'bad' : ''), tile(d.bugs.blocker, T('davon dringend'), '#/bugs', d.bugs.blocker ? 'bad' : ''),
        tile(d.bugs.new_week, T('neue Bugs (7 Tage)'), '#/bugs')]), d.ideas.hidden ? null : tile(d.ideas.open, T('offene Ideen'), '#/ideen'),  /* <gw-sicherheit2:lb> */
        can('auftraege') ? tile(d.jobs.offen, T('Aufträge offen'), '#/auftraege') : null, can('auftraege') ? tile(d.jobs.in_arbeit, T('in Arbeit'), '#/auftraege') : null,
        can('auftraege') ? tile(d.jobs.pruefen, T('zu prüfen'), '#/auftraege', d.jobs.pruefen ? 'warn' : '') : null, tile(d.agents_online != null ? d.agents_online : d.agents, d.agents_online != null ? T('Agenten online') : T('aktive Agenten'), '#/agenten'),
        d.play_week && d.play_week.minutes ? tile(Math.round(d.play_week.minutes / 60 * 10) / 10 + ' h', T('gespielt (7 Tage), ') + d.play_week.players + ' ' + T('Spieler'), '#/cockpit') : null),
      d.bugs.top.length ? h('div', { class: 'small' }, h('b', {}, T('Dringendste Bugs: ')), d.bugs.top.slice(0, 3).map((b, i) => [i ? ' · ' : '', h('a', { href: '#/bugs/' + b.id }, '#' + b.id + ' ' + b.title)])) : null);
    const head = main.querySelector('.head');
    if (head) head.after(card); else main.prepend(card);
  }
  // <gw-statistik> ------------------------------------------------------------ Statistik: Zeit, Spielzeit, KI-Verbrauch, Ausgaben
  // Arbeitszeit im Portal: läuft von selbst mit, solange sich etwas bewegt (Maus, Tasten, Scrollen), und hält an, sobald eine Minute
  // nichts geschieht. Tasten, Klicks und Scrollrad zählen immer, die blosse Mausbewegung nur mit Fokus. Gezählt wird im gewählten Projekt.
  let stLastAct = Date.now(), stLastBeat = 0, stLastX = -1, stLastY = -1, stLastEv = 'laden';
  const stSendBeat = (seconds) => { stLastBeat = Date.now(); Promise.resolve(api('POST', 'stats/beat', { seconds, v: 3, ev: stLastEv })).then(() => liveSync()).catch(() => {}); };
  ['mousemove', 'keydown', 'click', 'wheel', 'touchstart', 'touchmove'].forEach((ev) => window.addEventListener(ev, (e) => {
    // Auch wenn sich nur die Seite unter dem ruhenden Zeiger neu zeichnet, meldet der Browser eine Mausbewegung: nur echte Bewegung zählt.
    if (ev === 'mousemove') { const moved = e.screenX !== stLastX || e.screenY !== stLastY; stLastX = e.screenX; stLastY = e.screenY; if (!moved || !document.hasFocus()) return; }
    else if (!e.isTrusted) return;
    stLastAct = Date.now(); stLastEv = ev;
    if (state.user && stLastAct - stLastBeat > 60000) stSendBeat(10);
  }, { passive: true, capture: true }));
  setInterval(() => {
    if (state.user && document.visibilityState === 'visible' && Date.now() - stLastAct < 60000 && Date.now() - stLastBeat > 45000) stSendBeat(60);
  }, 15000);
  // Eigene Zeit von heute als laufende Uhr (Seitenleiste): eine fürs Portal, eine fürs Spiel. Der Server liefert Minuten und letzte Meldung.
  let liveData = null, liveSkew = 0, liveProj = '';
  const hms = (s) => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 3600) + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const liveVal = (p, k) => { const last = p[k + '_last'] ? Date.parse(p[k + '_last']) : 0, age = last ? (Date.now() + liveSkew - last) / 1000 : 1e9, on = age < (k === 'portal' ? 90 : 150); return { on, last, sec: (p[k] || 0) * 60 + (on ? Math.max(0, age) : 0) }; };
  const liveDot = (on) => h('i', { class: 'st-dot' + (on ? ' on' : '') });
  const liveRow = (label, v) => h('div', { class: 'small st-liverow', title: v.on ? T('läuft') : T('steht') }, liveDot(v.on), h('span', {}, label), h('span', { class: 'st-clock' + (v.on ? ' on' : '') }, hms(v.sec)));
  async function liveSync() { if (!state.user) return; const p = proj.cur; try { const r = await api('GET', 'stats/live'); if (r && r.me) { liveData = r; liveProj = p; liveSkew = Date.parse(r.now) - Date.now(); } } catch (e) { /* die Uhr bleibt einfach stehen */ } }
  function liveBox() { const box = h('div', { class: 'online', id: 'livebox' }); if (!liveData || liveProj !== proj.cur) liveSync(); return box; }
  setInterval(() => {
    const box = document.getElementById('livebox');
    if (box && liveData) add(clear(box), [h('div', { class: 'navlbl' }, T('Deine Zeit heute')),
      liveRow(T('Portal'), (() => { const v = liveVal(liveData.me, 'portal'); if (Date.now() - stLastAct > 60000) { v.on = false; v.sec = (liveData.me.portal || 0) * 60; } return v; })()),
      liveRow(T('Spiel'), liveVal(liveData.me, 'spiel'))]);
  }, 1000);
  setInterval(() => { if (document.visibilityState === 'visible') liveSync(); }, 30000);

  const ST_KIND = { zeit: T('Zeit'), verbrauch: T('Verbrauch'), ausgabe: T('Ausgabe') };
  const ST_ACTOR = { entwickler: T('Entwickler'), mitarbeiter: T('Mitarbeiter'), agent: T('KI-Agenten'), ki: T('Weitere KI') };
  const ST_SOURCE = { manuell: T('von Hand'), stoppuhr: T('Stoppuhr'), spiel: T('vom Spiel gemeldet'), meldung: T('beim Melden'), 'ki-log': T('KI-Protokoll'), 'claude-log': T('KI-Protokoll'), import: T('Import'), portal: T('Portal, automatisch') };
  const ST_KICO = { zeit: 'gauge', verbrauch: 'spark', ausgabe: 'box' };
  const ST_CATS = ['entwickeln', 'testen', 'spielen', 'melden', 'besprechen', 'assets', 'story', 'sonstiges'];
  const ST_CAT_LABEL = { entwickeln: T('entwickeln'), prompten: T('prompten'), testen: T('testen'), spielen: T('spielen'), melden: T('melden'), besprechen: T('besprechen'), assets: T('assets'), story: T('story'), sonstiges: T('sonstiges'), portal: T('portal'), abo: T('abo'), ki: T('KI'), einmalkauf: T('einmalkauf'), lizenz: T('lizenz') };
  const stCat = (c) => (c ? ST_CAT_LABEL[c] || c : T('ohne Kategorie'));
  const stIco = (name) => { const s = icon(name); s.classList.add('st-ico'); return s; };
  const stDur = (min) => { const m = Math.round(min); return m < 60 ? m + T(' Min.') : Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0'); };
  const stNum = (n) => Number(n).toLocaleString(k9Lang.locale, { maximumFractionDigits: 2 });
  const stMoney = (n) => Number(n || 0).toLocaleString(k9Lang.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });  // <gw-runde4:geld> CHF 49.90 statt 49.9
  // Zähler aus dem Spiel (data.stats je Partie): Schlüssel wie units_built werden lesbar gemacht.
  const stCounter = (k) => { const s = String(k).replace(/[_-]+/g, ' ').trim(); return s.charAt(0).toUpperCase() + s.slice(1); };
  let stRange = 'alles', stFilter = 'alle', stView = 'main';
  // Symbol der KI vor ihrem Namen. Eigene, schlichte Zeichen je Anbieterfamilie (wie bei den Agenten: Claude, OpenAI, Gemini, Ollama, andere).
  const kiKind = (who) => { const w = String(who || '').toLowerCase(); return /codex|openai|chatgpt|gpt/.test(w) ? 'openai' : /claude|anthropic|opus|sonnet|haiku/.test(w) ? 'claude' : /gemini|google/.test(w) ? 'gemini' : /ollama|llama/.test(w) ? 'ollama' : 'ki'; };
  const KI_FAMILY = { claude: 'Claude', openai: 'OpenAI', gemini: 'Gemini', ollama: 'Ollama', ki: T('Andere') };
  function kiIcon(who) {
    const k = kiKind(who);
    const svg = sv('svg', { viewBox: '0 0 24 24', class: 'kiico ' + k, 'aria-hidden': 'true' });
    const add2 = (tag, at) => svg.appendChild(sv(tag, at));
    if (k === 'claude') { for (let i = 0; i < 10; i++) add2('line', { x1: 12, y1: 1.5, x2: 12, y2: 9.5, 'stroke-width': 2.6, 'stroke-linecap': 'round', transform: 'rotate(' + i * 36 + ' 12 12)' }); add2('circle', { cx: 12, cy: 12, r: 3 }); }
    else if (k === 'openai') { for (let i = 0; i < 6; i++) add2('ellipse', { cx: 12, cy: 7.6, rx: 3.1, ry: 5, fill: 'none', 'stroke-width': 1.7, transform: 'rotate(' + i * 60 + ' 12 12)' }); }
    else if (k === 'gemini') { add2('path', { d: 'M12 2c.6 5.4 4.6 9.4 10 10-5.4.6-9.4 4.6-10 10-.6-5.4-4.6-9.4-10-10 5.4-.6 9.4-4.6 10-10z' }); }
    else if (k === 'ollama') { add2('path', { d: 'M7 20v-9a5 5 0 0 1 10 0v9M9 6V3M15 6V3', fill: 'none', 'stroke-width': 2.2, 'stroke-linecap': 'round' }); }
    else { add2('circle', { cx: 12, cy: 12, r: 4 }); add2('circle', { cx: 12, cy: 12, r: 8.5, fill: 'none', 'stroke-width': 1.6 }); }
    return svg;
  }
  const kiName = (who) => h('span', { class: 'kiname' }, kiIcon(who), h('span', {}, who));
  // Unterseite für Admins: wer gerade im Portal oder im Spiel ist, mit laufender Uhr je Konto.
  async function statsLive(main, viewSeg) {
    const box = h('div', { class: 'card' });
    let data = await api('GET', 'stats/live'), n = 0;
    const cell = (x, cls) => h('td', { class: 'st-td' + (cls ? ' ' + cls : '') }, x);
    const clock = (v) => h('span', { class: 'st-clock' + (v.on ? ' on' : '') }, liveDot(v.on), ' ', hms(v.sec), v.on ? h('span', { class: 'muted small' }, ' ' + T('läuft')) : null);
    const draw = () => {
      const list = data.users.map((u) => ({ u, p: liveVal(u, 'portal'), g: liveVal(u, 'spiel') })).sort((x, y) => (y.p.on + y.g.on) - (x.p.on + x.g.on) || Math.max(y.p.last, y.g.last) - Math.max(x.p.last, x.g.last));
      const act = list.filter((x) => x.p.on || x.g.on).length;
      clear(box).append(h('div', { class: 'row st-head' }, h('h2', {}, T('Heute')), h('span', { class: 'muted small' }, act + T(' von ') + list.length + T(' gerade aktiv'))),
        h('div', { class: 'st-scroll' }, h('table', { class: 'list compact st-table' },
          h('thead', {}, h('tr', {}, [T('Konto'), T('Im Portal'), T('Im Spiel'), T('Zusammen'), T('Letzte Meldung')].map((x) => h('th', { class: 'st-td' }, x)))),
          h('tbody', {}, list.map(({ u, p, g }) => { const last = Math.max(p.last, g.last); return h('tr', {}, cell(h('b', {}, u.name)), cell(clock(p)), cell(clock(g)), cell(hms(p.sec + g.sec), 'st-num'), cell(last ? new Date(last).toLocaleTimeString(k9Lang.locale, { hour: '2-digit', minute: '2-digit' }) : T('heute noch nicht'), 'muted')); })))),
        h('p', { class: 'muted small' }, T('Portal: läuft, solange sich im Portal etwas bewegt. Spiel: läuft, solange das Spiel regelmässig über game/session meldet. Der Tag wechselt um Mitternacht UTC. Gezählt wird je Projekt.')));
    };
    clear(main).append(header(T('Statistik · Live'), T('Wer gerade im Portal oder im Spiel ist und wie viel Zeit heute zusammengekommen ist.'), viewSeg), box);
    draw();
    const t = setInterval(async () => {
      if (!box.isConnected) { clearInterval(t); return; }
      n++;
      if (n % 10 === 0) { try { data = await api('GET', 'stats/live'); } catch (e) { /* nächster Versuch */ } }
      if (box.isConnected) draw();
    }, 1000);
  }
  function stBounds() {
    const iso = (d) => d.toISOString().slice(0, 10), t = new Date();
    if (stRange === '7') return { from: iso(new Date(t - 6 * 864e5)), to: iso(t) };
    if (stRange === '30') return { from: iso(new Date(t - 29 * 864e5)), to: iso(t) };
    if (stRange === 'monat') return { from: iso(t).slice(0, 8) + '01', to: iso(t) };
    if (stRange.includes('..')) { const [a, b] = stRange.split('..'); return { from: a, to: b }; }
    return {};
  }
  async function statsView(main) {
    const b = stBounds();
    const d = await api('GET', 'stats' + (b.from ? '?from=' + b.from + '&to=' + b.to : ''));
    const reload = () => statsView(main);
    const viewSeg = h('span', { class: 'seg' }, [['main', T('Auswertung')], ['live', T('Live')]].map(([k, l]) => btn(l, () => { stView = k; reload(); }, stView === k ? 'on' : '')));
    if (d.admin && stView === 'live') return statsLive(main, viewSeg);
    const a = d.time.actors, sumAll = Object.values(a).reduce((x, y) => x + y, 0);
    const spendTotals = {}; d.spend.forEach((s) => { spendTotals[s.currency] = (spendTotals[s.currency] || 0) + s.amount; });

    // Zeitraum
    const from = h('input', { type: 'date', value: b.from || '', class: 'st-date', title: T('Von') }), to = h('input', { type: 'date', value: b.to || '', class: 'st-date', title: T('Bis') });
    const setRange = () => { if (from.value && to.value) { stRange = from.value + '..' + to.value; reload(); } };
    from.onchange = setRange; to.onchange = setRange;
    const rangeBar = h('div', { class: 'row st-range' },
      d.admin ? viewSeg : null,
      h('span', { class: 'seg' }, [['alles', T('Gesamt')], ['7', T('7 Tage')], ['30', T('30 Tage')], ['monat', T('Monat')]].map(([k, l]) => btn(l, () => { stRange = k; reload(); }, stRange === k ? 'on' : ''))),
      from, to);

    // Stoppuhr
    const tCat = select(ST_CATS.filter((c) => c !== 'spielen').map((c) => [c, stCat(c)]), d.timer ? d.timer.category : 'testen'), tNote = h('input', { placeholder: T('Woran? (freiwillig)'), maxlength: 200, value: d.timer ? d.timer.note : '' });
    const tAdj = h('input', { type: 'number', step: '1', value: '0', class: 'st-adj', title: T('Minuten dazu (+) oder weg (−), z. B. −10 für eine Pause') });
    const clock = h('b', { class: 'st-bigclock' }, '');
    const tick = () => { if (!document.body.contains(clock)) return; clock.textContent = hms((Date.now() - new Date(d.timer.started_at)) / 1000); setTimeout(tick, 1000); };
    const timerCard = h('div', { class: 'card stack' }, h('h2', {}, T('Stoppuhr')),
      h('p', { class: 'muted small csub' }, T('Die Zeit im Portal läuft von selbst mit, solange du darin arbeitest. Die Stoppuhr ist für Arbeit ausserhalb. Überschneidungen (auch mit der Spielzeit) zählen nur einmal.')),
      d.timer
        ? [h('div', { class: 'row st-wrap' }, clock, h('span', { class: 'muted' }, T('läuft seit ') + fmtDate(d.timer.started_at) + ' · ' + stCat(d.timer.category))),
          h('div', { class: 'row st-wrap st-end' }, field(T('Notiz'), tNote), field(T('Korrektur ± Min.'), tAdj),
            btn(T('Stoppen und eintragen'), async () => { if (await run(() => api('POST', 'stats/timer', { action: 'stop', note: tNote.value, adjust: Number(tAdj.value) || 0 }), T('Zeit eingetragen.'))) reload(); }, 'primary'),
            btn(T('Verwerfen'), async () => { if (confirm(T('Laufende Stoppuhr verwerfen?')) && await run(() => api('POST', 'stats/timer', { action: 'cancel' }))) reload(); }, 'ghost'))]
        : h('div', { class: 'row st-wrap st-end' }, field(T('Tätigkeit'), tCat), field(T('Notiz'), tNote),
          btn(T('Starten'), async () => { if (await run(() => api('POST', 'stats/timer', { action: 'start', category: tCat.value, note: tNote.value }))) reload(); }, 'primary')));
    if (d.timer) tick();

    // Eintrag von Hand (für alles)
    const entryForm = (e) => {
      const kinds = d.admin ? Object.entries(ST_KIND) : [['zeit', T('Zeit')]];
      const kind = select(kinds, e ? e.kind : 'zeit'), day = h('input', { type: 'date', value: e ? e.day : new Date().toISOString().slice(0, 10) });
      const actor = select(Object.entries(ST_ACTOR), e ? e.actor : 'entwickler'), who = h('input', { value: e ? e.who : '', maxlength: 60, placeholder: T('z. B. Name der KI, des Anbieters oder einer Person'), list: 'st-who' });
      const cat = h('input', { value: e ? e.category : '', maxlength: 40, placeholder: T('z. B. testen, assets, abo, ki'), list: 'st-cats' });
      const hours = h('input', { type: 'number', step: '1', min: '0', value: e ? Math.floor(e.minutes / 60) : '', class: 'st-small' }), mins = h('input', { type: 'number', step: '1', min: '0', value: e ? Math.round(e.minutes % 60) : '', class: 'st-small' });
      const amount = h('input', { type: 'number', step: 'any', value: e ? e.amount : '' }), unit = h('input', { value: e ? e.unit : '', maxlength: 20, placeholder: T('Tokens, Credits, % Kontingent, CHF …'), list: 'st-units' });
      const ref = h('input', { value: e ? e.ref : '', maxlength: 200, placeholder: T('Beleg oder Link, z. B. #/bugs/99 oder Rechnungsnummer') }), note = h('input', { value: e ? e.note : '', maxlength: 1000 });
      const fTime = h('div', { class: 'row st-end' }, field(T('Stunden'), hours), field(T('Minuten'), mins));
      const fAmount = h('div', { class: 'grid g2' }, field(T('Menge / Betrag'), amount), field(T('Einheit / Währung'), unit));
      const fActor = d.admin ? field(T('Wer'), actor) : null;
      const fWho = d.admin ? field(T('Name'), who, T('Bei Verbrauch und Ausgaben: welche KI oder welcher Anbieter. Bei Zeit leer lassen für dich selbst.')) : null;
      const show = () => { fTime.style.display = kind.value === 'zeit' ? '' : 'none'; fAmount.style.display = kind.value === 'zeit' ? 'none' : ''; if (kind.value === 'ausgabe' && !unit.value) unit.value = d.currency || 'CHF'; };
      kind.onchange = show; show();
      const box = h('div', { class: 'card stack' }, h('h2', {}, e ? T('Eintrag bearbeiten') : T('Eigener Eintrag')),
        h('datalist', { id: 'st-cats' }, ST_CATS.concat(['abo', 'ki', 'einmalkauf', 'lizenz']).map((c) => h('option', { value: c }))),
        h('datalist', { id: 'st-units' }, ['Tokens', 'Credits', '% Kontingent', T('Bilder'), T('Minuten Audio'), 'CHF', 'EUR', 'USD'].map((c) => h('option', { value: c }))),
        h('datalist', { id: 'st-who' }, [...new Set((d.providers || []).concat(d.agents || [], (d.users || []).map((u) => u.display_name)))].map((c) => h('option', { value: c }))),
        h('div', { class: 'grid g2' }, field(T('Art'), kind), field(T('Tag'), day)), d.admin ? h('div', { class: 'grid g2' }, fActor, fWho) : null,
        field(T('Kategorie'), cat), fTime, fAmount, field(T('Beleg / Bezug'), ref), field(T('Bemerkung'), note),
        h('div', { class: 'row' }, btn(T('Speichern'), async () => {
          const body = { kind: kind.value, day: day.value, category: cat.value, ref: ref.value, note: note.value };
          if (kind.value === 'zeit') body.minutes = (Number(hours.value) || 0) * 60 + (Number(mins.value) || 0); else { body.amount = Number(amount.value) || 0; body.unit = unit.value; }
          if (d.admin) { body.actor = kind.value === 'zeit' ? actor.value : (actor.value === 'entwickler' || actor.value === 'mitarbeiter' ? 'ki' : actor.value); body.who = who.value; }
          if (await run(() => (e ? api('PATCH', 'stats/entries/' + e.id, body) : api('POST', 'stats/entries', body)), T('Gespeichert.'))) reload();
        }, 'primary'), btn(T('Abbrechen'), () => box.remove(), 'ghost'),
        e ? btn(T('Löschen'), async () => { if (confirm(T('Eintrag löschen? Er bleibt im Hintergrund mit Löschvermerk erhalten.')) && await run(() => api('DELETE', 'stats/entries/' + e.id))) reload(); }, 'ghost danger') : null));
      return box;
    };
    const formSlot = h('div', {});

    // Einstellungen (Admins): welche Konten als KI-Agent zählen, Währung für Ausgaben.
    const setCard = () => {
      const s = d.settings || {};
      const bots = h('input', { value: s.stats_agents || '', maxlength: 300, placeholder: 'claude' }), cur = h('input', { value: s.stats_currency || '', maxlength: 8, placeholder: 'CHF', class: 'st-small' });
      const box = h('div', { class: 'card stack' }, h('h2', {}, T('Einstellungen der Statistik')),
        field(T('Konten der KI-Agenten'), bots, T('Benutzernamen, durch Komma getrennt. Ihre Zeit zählt als «KI-Agenten», nicht als Arbeitszeit von Menschen. «-» = keines.')),
        field(T('Währung für Ausgaben'), cur),
        h('div', { class: 'row' }, btn(T('Speichern'), async () => { if (await run(() => api('PATCH', 'stats/settings', { stats_agents: bots.value, stats_currency: cur.value }), T('Gespeichert.'))) reload(); }, 'primary'),
          btn(T('Abbrechen'), () => box.remove(), 'ghost')));
      return box;
    };

    // Liste der Einträge mit Herkunft
    const value = (e) => e.kind === 'zeit' ? stDur(e.minutes) : stNum(e.amount) + ' ' + e.unit;
    const mayEdit = (e) => d.admin || (state.user && e.user_id === state.user.id);
    let shown = [], page = 0;
    const PER = 15;
    const csv = () => {
      const q = (x) => { let t = String(x == null ? '' : x); if (/^[=+\-@\t\r]/.test(t) && !/^-?[0-9]+(\.[0-9]+)?$/.test(t)) t = "'" + t; return '"' + t.replace(/"/g, '""') + '"'; };  // <gw-sectest:csv> keine Tabellenformeln
      const lines = [[T('Nr'), T('Tag'), T('Art'), T('Wer'), T('Name'), T('Kategorie'), T('Minuten'), T('Menge'), T('Einheit'), T('Quelle'), T('Bezug'), T('Bemerkung'), T('Beginn'), T('Ende'), T('Erfasst von'), T('Erfasst am'), T('Geändert von'), T('Geändert am')].map(q).join(';')]
        .concat(shown.map((e) => [e.id, e.day, ST_KIND[e.kind], ST_ACTOR[e.actor] || e.actor, e.who, e.category, e.kind === 'zeit' ? e.minutes : '', e.kind === 'zeit' ? '' : e.amount, e.unit, ST_SOURCE[e.source] || e.source, e.ref, e.note, e.started_at, e.ended_at, e.created_name, e.created_at, e.updated_name, e.updated_at].map(q).join(';')));
      const link = h('a', { href: URL.createObjectURL(new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv' })), download: 'statistik-' + (d.project && d.project !== 'main' ? d.project + '-' : '') + (d.from > '0' ? d.from + '_' + d.to : 'gesamt') + '.csv' });
      document.body.append(link); link.click(); link.remove();
    };
    // Die Liste zeichnet sich beim Filtern selbst neu. Wer einen Eintrag erfasst hat, steht im Hinweis beim Darüberfahren.
    const list = h('div', {});
    const cell = (x, cls) => h('td', { class: 'st-td' + (cls ? ' ' + cls : '') }, x);
    const drawList = () => {
      shown = d.entries.filter((e) => stFilter === 'alle' || e.kind === stFilter || e.actor === stFilter);
      clear(list).append(h('div', { class: 'card' },
        h('div', { class: 'row st-head st-wrap' }, h('h2', {}, T('Alle Einträge')),
          h('span', { class: 'muted small' }, shown.length + T(' von ') + d.entry_count), h('span', { class: 'grow' }),
          h('span', { class: 'seg' }, [['alle', T('Alle')], ['zeit', T('Zeit')], ['verbrauch', T('Verbrauch')], ['ausgabe', T('Ausgaben')], ['entwickler', T('Entwickler')], ['mitarbeiter', T('Mitarbeiter')], ['agent', T('KI-Agenten')], ['ki', T('Weitere KI')]]
            .filter(([k]) => d.admin || k !== 'ausgabe').map(([k, l]) => btn(l, () => { stFilter = k; page = 0; drawList(); }, stFilter === k ? 'on' : ''))),
          btn(T('CSV'), csv, 'ghost small')),
        shown.length ? h('div', { class: 'st-scroll' }, h('table', { class: 'list compact st-table st-entries' },
          h('thead', {}, h('tr', {}, [T('Tag'), T('Wert'), T('Wer'), T('Tätigkeit'), T('Quelle'), T('Bezug / Bemerkung'), ''].map((x) => h('th', { class: 'st-td' }, x)))),
          h('tbody', {}, shown.slice(page * PER, page * PER + PER).map((e) => {
            const row = h('tr', { title: T('Nr. ') + e.id + T(' · erfasst von ') + (e.created_name || '–') + ', ' + fmtDate(e.created_at) + (e.updated_at ? T(' · geändert von ') + (e.updated_name || '–') + ', ' + fmtDate(e.updated_at) : '') },
              cell(dayLabel(e.day)), cell([stIco(ST_KICO[e.kind]), h('b', {}, value(e))]),
              cell(e.kind === 'zeit' ? (e.who || ST_ACTOR[e.actor] || e.actor) : kiName(e.who)), cell(stCat(e.category), 'muted'), cell(ST_SOURCE[e.source] || e.source, 'muted'),
              cell([e.ref && e.ref.startsWith('#/') ? h('a', { href: e.ref }, e.ref.slice(2)) : (e.ref || ''), e.ref && e.note ? ' · ' : '', e.note || ''], 'muted st-note'),
              cell(mayEdit(e) ? btn('✎', () => { clear(formSlot).append(entryForm(e)); formSlot.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 'ghost small') : null, 'st-right'));
            row.children[5].title = (e.ref ? e.ref + ' · ' : '') + (e.note || '');
            return row;
          }))))
          : h('p', { class: 'muted' }, T('Noch keine Einträge in diesem Zeitraum.')),
        shown.length > PER ? h('div', { class: 'row st-pager' },
          h('span', { class: 'muted small' }, (page * PER + 1) + '–' + Math.min(shown.length, page * PER + PER) + T(' von ') + shown.length + T(' · alle in der CSV-Datei')),
          btn(T('‹ Neuere'), () => { if (page > 0) { page--; drawList(); } }, 'ghost small'), btn(T('Ältere ›'), () => { if ((page + 1) * PER < shown.length) { page++; drawList(); } }, 'ghost small')) : null));
    };
    drawList();

    const g = d.game, cKeys = Object.keys(g.counters || {});
    const today = new Date().toISOString().slice(0, 10);
    const runUp = (keys) => { let t = 0; return d.time.days.slice(-30).map((r) => (t += keys.reduce((s, k) => s + (r[k] || 0), 0))); };
    const band = [
      { label: T('Entwickler'), value: a.entwickler || 0, fmt: stDur, detail: T('erfasste Zeit'), visual: { kind: 'trend', values: runUp(['entwickler']) } },
      { label: T('Mitarbeiter'), value: a.mitarbeiter || 0, fmt: stDur, detail: T('erfasst und gespielt'), visual: { kind: 'trend', values: runUp(['mitarbeiter']) } },
      { label: T('KI-Agenten'), value: a.agent || 0, fmt: stDur, detail: T('aktive Arbeitszeit'), context: T('aus Protokollen und Konten der Agenten'), visual: { kind: 'trend', values: runUp(['agent']) } },
      { label: T('Weitere KI'), value: a.ki || 0, fmt: stDur, detail: T('von Hand oder per Import erfasst'), visual: { kind: 'trend', values: runUp(['ki']) } },
      { label: T('Gespielt'), value: g.match_seconds / 60, fmt: stDur, detail: nf(g.matches) + (g.matches === 1 ? T(' Partie') : T(' Partien')), context: g.open_minutes ? T('Spielzeit gemeldet ') + stDur(g.open_minutes) : null, visual: { kind: 'bars', values: g.builds.map((x) => x.seconds) } },
    ];
    if (d.admin) {
      const cur = Object.entries(spendTotals).sort((x, y) => y[1] - x[1]);
      band.push(cur.length ? { label: T('Ausgaben'), value: fxSum(spendTotals), fmt: stMoney, prefix: FX.currency + ' ', detail: cur.some(([c]) => c !== FX.currency) ? fxText(spendTotals, stMoney) : T('Assets, KI, Software'), visual: { kind: 'bars', values: d.spend.map((s) => s.amount) } }
        : { label: T('Ausgaben'), text: '–', detail: T('noch nichts erfasst') });
    }
    const minMap = Object.fromEntries(d.time.days.map((r) => [r.day, Math.round((r.entwickler || 0) + (r.mitarbeiter || 0) + (r.agent || 0) + (r.ki || 0))]));
    const gameBand = [
      { label: T('Partien'), value: g.matches, detail: nf(g.with_stats) + T(' mit Zählern'), visual: { kind: 'bars', values: g.builds.map((x) => x.matches) } },
      { label: T('Gespielt'), value: g.match_seconds / 60, fmt: stDur, detail: g.open_minutes ? T('Spielzeit gemeldet ') + stDur(g.open_minutes) : T('Partiedauer'), visual: { kind: 'bars', values: g.builds.map((x) => x.seconds) } },
      { label: T('Spieler'), value: g.players.length, detail: g.players.slice(0, 3).map((x) => x.name || T('unbekannt')).join(' · ') || T('noch keine'), visual: { kind: 'bars', values: g.players.map((x) => x.seconds) } },
      { label: T('Builds gespielt'), value: g.builds.length, detail: g.builds.length ? T('zuletzt ') + (g.builds[0].name || T('unbekannt')) : T('noch keiner') },
    ].concat(cKeys.slice(0, 4).map((k) => ({ label: stCounter(k), value: g.counters[k], detail: T('Summe aus data.stats') })));

    // KI und Kosten: Tokens je Anbieterfamilie, Rechenwert, bezahlte Beträge und Kontingente (Rest gross, Verbrauch klein).
    const use = (test) => d.usage.filter(test), sumOf = (l) => l.reduce((t, u) => t + u.amount, 0);
    const tok = use((u) => /^tokens/i.test(u.unit)), worth = use((u) => /^(USD|EUR|CHF)\b/.test(u.unit)), quota = use((u) => u.unit.startsWith('%'));
    const big = (v) => (v >= 1e9 ? nf(v / 1e9, 2) + T(' Mrd.') : v >= 1e6 ? nf(v / 1e6, 1) + T(' Mio.') : nf(v));
    const fam = {}; tok.forEach((u) => { const k = kiKind(u.who); fam[k] = (fam[k] || 0) + u.amount; });
    const qLeft = (u) => Math.max(0, Math.min(100, 100 - u.amount)), qUntil = (u) => (u.who.split(' bis ')[1] ? T(' · bis ') + dayLabel(u.who.split(' bis ')[1]) : '');
    const qCell = (label, u) => ({ label, value: qLeft(u), suffix: T(' % übrig'), cls: qLeft(u) < 15 ? 'bad' : '', detail: stNum(u.amount) + T(' % verbraucht') + qUntil(u), visual: { kind: 'bars', good: qLeft(u) >= 15, values: Array.from({ length: 20 }, () => 1), ink: (v, j) => j < Math.round(qLeft(u) / 5) } });
    // Je Anbieter und Zeitfenster nur der neuste Stand. Schreibweise im Feld «Name»: «Anbieter · Fenster bis JJJJ-MM-TT».
    const quotaNow = () => { const m = {}; quota.forEach((u) => { const k = u.who.split(' bis ')[0], until = u.who.split(' bis ')[1] || ''; if (!m[k] || until > m[k].until || (until === m[k].until && u.amount > m[k].u.amount)) m[k] = { u, until, label: k }; }); return Object.values(m).sort((x, y) => (x.label < y.label ? -1 : 1)); };
    const kiBand = [
      { label: T('Tokens'), value: sumOf(tok), fmt: big, detail: tok.length ? Object.entries(fam).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([k, v]) => KI_FAMILY[k] + ' ' + big(v)).join(' · ') : T('noch nichts erfasst'), visual: { kind: 'bars', values: tok.map((u) => u.amount) } },
      { label: T('Rechenwert der Tokens'), value: sumOf(worth), prefix: (worth[0] ? worth[0].unit : 'USD') + ' ', detail: T('zum Listenpreis · nicht unbedingt bezahlt') },
    ].concat(quotaNow().length ? quotaNow().slice(0, 3).map(({ u, label }) => qCell(T('Kontingent ') + label, u)) : [{ label: T('Kontingent'), text: '–', detail: T('noch nicht erfasst') }]);
    // Karten mit Reitern: nur der Inhalt der Karte wechselt, die Seite bleibt stehen.
    const tabCard = (title, tabs) => {
      let cur = 0;
      const seg = h('span', { class: 'seg' }), body = h('div', { class: 'st-tabbody' });
      const draw = () => { clear(seg).append(...tabs.map(([l], i) => btn(l, () => { cur = i; draw(); }, i === cur ? 'on' : ''))); clear(body).append(tabs[cur][1]()); };
      draw();
      return h('div', { class: 'card' }, h('div', { class: 'row st-head st-wrap' }, h('h2', {}, title), h('span', { class: 'grow' }), seg), body);
    };
    const none = (t) => h('p', { class: 'muted' }, t);
    const usageTab = () => { const gr = {}; d.usage.filter((x) => !x.unit.startsWith('%')).forEach((x) => { const who = x.who.split(' · ')[0], k = who + '|' + x.unit; (gr[k] = gr[k] || { who, unit: x.unit, amount: 0 }).amount += x.amount; }); const u = Object.values(gr); return u.length ? dataTable([T('KI'), T('Einheit'), T('Menge')], u.map((x) => [kiName(x.who), x.unit, stNum(x.amount)])) : none(T('Noch kein Verbrauch erfasst.')); };
    const quotaTab = () => (quota.length ? h('div', {}, quotaNow().map(({ u, label }) => h('div', { class: 'st-quota' },
      h('div', { class: 'row st-head' }, h('b', {}, kiName(label)), h('span', { class: 'muted small' }, stNum(u.amount) + T(' % verbraucht') + qUntil(u)), h('span', { class: 'grow' }), h('b', {}, stNum(qLeft(u)) + T(' % übrig'))),
      h('div', { class: 'st-qbar' }, h('div', { class: 'st-qfill' + (qLeft(u) < 15 ? ' low' : ''), style: 'width:' + qLeft(u) + '%' })))),
      h('p', { class: 'muted small' }, T('Stand, wie ihn ein Werkzeug oder jemand zuletzt eingetragen hat. Das Portal fragt die Kontingente nicht selbst ab.'))) : none(T('Noch kein Stand erfasst.')));
    const sw = d.spend_who || [], spendCats = [...new Set(sw.map((x) => x.category))];
    const money = (list2) => { const t = {}; list2.forEach((x) => { t[x.currency] = (t[x.currency] || 0) + x.amount; }); return fxText(t, stMoney); };
    const entriesTxt = (n) => n + (n === 1 ? T(' Eintrag') : T(' Einträge'));
    const spendTotal = () => (sw.length ? h('div', {}, h('div', { class: 'st-money' }, money(sw)), h('div', { class: 'muted small st-moneysub' }, T('Total aller Ausgaben im Zeitraum')),
      hbars(d.spend.map((x) => ({ label: stCat(x.category), sub: fxText({ [x.currency]: x.amount }, stMoney) + ' · ' + entriesTxt(x.entries), n: fxConv(x.amount, x.currency) ?? x.amount })), stMoney, '')) : none(T('Noch keine Ausgaben erfasst.')));
    const spendCat = (k) => { const list2 = sw.filter((x) => x.category === k); return h('div', {}, h('div', { class: 'st-money' }, money(list2)), h('div', { class: 'muted small st-moneysub' }, T('Wer oder was die Kosten verursacht hat')),
      hbars(list2.map((x) => ({ label: x.who || T('ohne Angabe'), icon: k === 'ki' && x.who ? kiIcon(x.who) : null, sub: fxText({ [x.currency]: x.amount }, stMoney) + ' · ' + entriesTxt(x.entries), n: fxConv(x.amount, x.currency) ?? x.amount })), stMoney, '')); };
    if (d.admin) kiBand.splice(2, 0, { label: T('Bezahlt für KI'), text: money(sw.filter((x) => x.category === 'ki')), detail: T('Ausgaben der Kategorie «ki»') });
    // Je Abschnitt ein (i), das die Rechnung offenlegt.
    const infoHead = (title, lines) => {
      const box = h('div', { class: 'card st-info', style: 'display:none' }, h('ul', { class: 'small' }, lines.map((l) => h('li', {}, h('b', {}, l[0] + ': '), l[1]))));
      const ib = btn('i', () => { box.style.display = box.style.display === 'none' ? '' : 'none'; }, 'ghost small st-ibtn');
      ib.title = T('Wie wird das berechnet?');
      return h('div', {}, h('h2', { class: 'dv-h' }, title, ib), box);
    };
    const INFO_TIME = [
      [T('Entwickler und Mitarbeiter'), T('Das Portal zählt jede Minute, in der sich Maus, Tasten oder Scrollrad bewegen. Dazu kommen Stoppuhr, Einträge von Hand und bei Mitarbeitern die Spielzeit.')],
      [T('KI-Agenten'), T('Zeit der Konten, die unter «Einstellungen der Statistik» als Agent gelten, und Einträge aus Protokollen der Agenten (Import).')],
      [T('Überschneidungen'), T('Läuft bei einer Person mehreres gleichzeitig (z. B. Portal und Stoppuhr), zählt die Zeit nur einmal.')],
      [T('Gespielt'), T('Dauer der Partien, wie sie das Spiel am Ende jeder Partie meldet.')],
      [T('Ausgaben'), T('Summe aller Einträge der Art «Ausgabe» im gewählten Zeitraum. Nur für Admins sichtbar.')],
      [T('Projekt'), T('Alle Zahlen gelten für das gewählte Projekt; auch die Zeit im Portal wird dem Projekt zugerechnet, in dem du gerade arbeitest.')],
      [T('Nachprüfen'), T('Jede Zahl setzt sich aus den Einträgen unter «Nachweis» zusammen; dort steht je Eintrag Quelle, Bemerkung und wer ihn erfasst hat.')]];
    const INFO_GAME = [
      [T('Partien und Spielzeit'), T('Das Spiel meldet jede beendete Partie mit Dauer, Build und Spielern ans Portal (matches).')],
      [T('Spielzeit gemeldet'), T('Das Spiel meldet regelmässig und beim Beenden, wie lange gespielt wurde (game/session) – auch ohne Partie.')],
      [T('Zähler'), T('Zahlen, die das Spiel je Partie unter data.stats mitschickt (z. B. gebaut, verloren), werden über den Zeitraum zusammengezählt.')]];
    const INFO_KI = [
      [T('Tokens'), T('Einträge der Art «Verbrauch» mit der Einheit «Tokens …», von Hand oder per Import (z. B. aus den Protokollen der Agenten). Aufgeteilt nach Anbieter.')],
      [T('Rechenwert der Tokens'), T('Verbrauchs-Einträge mit einer Währung als Einheit: was die Tokens zum Listenpreis gekostet hätten. Im Abo nicht unbedingt bezahlt.')],
      [T('Bezahlt für KI'), T('Summe der Ausgaben-Einträge der Kategorie «ki»: Abo-Preise, Zusatzverbrauch, API-Rechnungen. Abos müssen von Hand oder per Import erfasst werden.')],
      [T('Kontingent'), T('Wie viel vom Abo im laufenden Fenster noch übrig ist (gross) und wie viel verbraucht ist (klein). Erfasst als Verbrauch mit Einheit «% Kontingent» und Name «Anbieter · Fenster bis JJJJ-MM-TT». Kein Live-Wert.')]];
    // An KI delegiert: wer wie lange KIs Anweisungen geschrieben hat und wie lange die KIs daraufhin gearbeitet haben
    function delegCard(list) {
      const fac = (p) => p.factor ? ' · ×' + String(p.factor).replace('.', ',') : '';
      const body = h('div', {},
        h('h3', { class: 'mini' }, T('Je Person')),
        hbars(list.map((p) => ({ label: p.name, sub: T('selbst gepromptet ') + stDur(p.prompt_min) + fac(p), n: p.ki_min })), stDur,
          T('Noch nichts delegiert. Claude-Arbeit kommt mit dem Werkzeug «gildwerk_ki_usage.py» in die Statistik (siehe Wiki «KI-Nutzung»).')),
        list.length ? h('h3', { class: 'mini' }, T('Je KI')) : '',
        list.length ? hbars([].concat(...list.map((p) => p.kis.map((k) => ({ label: k.label, sub: T('von ') + p.name, n: k.minutes })))), stDur, '') : '');
      return h('div', { class: 'st-gap' }, chartCard(T('An KI delegiert'),
        T('Wie lange die KI für jemanden gearbeitet hat; darunter, wie lange die Person dafür selbst geschrieben hat (×: so viel mehr Arbeit hat die KI gemacht)'), body,
        { head: [T('Wer'), T('KI'), T('KI-Arbeit'), T('Selbst gepromptet')],
          rows: [].concat(...list.map((p) => p.kis.map((k, i) => [p.name, k.label, stDur(k.minutes), i ? '' : stDur(p.prompt_min)]))) }));
    }
    clear(main).append(header(T('Statistik'), T('Wer wie viel Zeit investiert hat, wie lange gespielt wurde, was die KIs verbraucht haben und was das Projekt gekostet hat.'), rangeBar),
      infoHead(T('Aufwand in Zahlen'), INFO_TIME),
      statsBand(band),
      streakField({ days: lastDays(minMap, today, 364), label: T('Erfasste Zeit · alle Beteiligten'), unit: T('Minute'), units: T('Minuten') }),
      infoHead(T('Test-Builds'), INFO_GAME),
      statsBand(gameBand),
      infoHead(T('KI und Kosten'), INFO_KI),
      statsBand(kiBand),
      delegCard(d.delegation || []),
      h('h2', { class: 'dv-h' }, T('Erfassen')),
      h('div', { class: 'grid gh' }, timerCard, h('div', { class: 'card' }, h('h2', {}, T('Eigener Eintrag')),
        h('p', { class: 'muted small csub' }, d.admin ? T('Zeit, KI-Verbrauch (Tokens, Credits, Kontingent) oder eine Ausgabe von Hand nachtragen – für dich, einen Mitarbeiter oder eine KI.') : T('Zeit von Hand nachtragen, wenn die automatische Messung nicht lief.')),
        h('div', { class: 'row' }, btn(T('Eintrag erfassen'), () => clear(formSlot).append(entryForm(null)), 'primary'),
          d.admin ? btn(T('Einstellungen'), () => clear(formSlot).append(setCard()), 'ghost') : null))),
      formSlot,
      h('h2', { class: 'dv-h' }, T('Im Einzelnen')),
      h('div', { class: 'grid gh' },
        chartCard(T('Zeit je Person'), T('Zusammen ') + stDur(sumAll) + (d.time.overlap ? ' · ' + stDur(d.time.overlap) + T(' Überschneidung nur einmal gezählt') : ''),
          hbars(d.time.people.map((p) => ({ label: p.who, sub: ST_ACTOR[p.actor] || p.actor, n: p.minutes })), stDur, T('Noch keine Zeit erfasst.')),
          { head: [T('Wer'), T('Art'), T('Zeit')], rows: d.time.people.map((p) => [p.who, ST_ACTOR[p.actor] || p.actor, stDur(p.minutes)]) }),
        chartCard(T('Zeit je Tätigkeit'), T('Wofür die Zeit eingesetzt wurde'),
          hbars(d.time.categories.map((x) => ({ label: stCat(x.category), n: x.minutes })), stDur, T('Noch keine Zeit erfasst.')),
          { head: [T('Tag'), T('Entwickler'), T('Mitarbeiter'), T('KI-Agenten'), T('Weitere KI')], rows: d.time.days.slice(-60).reverse().map((r) => [dayLabel(r.day, true), stDur(r.entwickler), stDur(r.mitarbeiter), stDur(r.agent), stDur(r.ki)]) })),
      h('div', { class: 'grid gh' },
        chartCard(T('Gespielt'), T('Partiedauer, wie sie das Spiel am Ende jeder Partie meldet'),
          h('div', {}, h('h3', { class: 'mini' }, T('Je Build')), hbars(g.builds.map((x) => ({ label: x.name || T('unbekannt'), sub: x.matches + T(' Partien'), n: x.seconds / 60 })), stDur, T('Noch keine Partien gemeldet.')),
            h('h3', { class: 'mini' }, T('Je Spieler')), hbars(g.players.map((x) => ({ label: x.name || T('unbekannt'), sub: x.matches + T(' Partien'), n: x.seconds / 60 })), stDur, T('Noch keine Partien gemeldet.'))),
          { head: [T('Spieler'), T('Partien'), T('Zeit')], rows: g.players.map((x) => [x.name || T('unbekannt'), nf(x.matches), stDur(x.seconds / 60)]) }),
        d.admin ? tabCard(T('Ausgaben'), [[T('Übersicht'), spendTotal]].concat(spendCats.map((k) => [stCat(k), () => spendCat(k)]))) : tabCard(T('KI-Verbrauch'), [[T('Verbrauch'), usageTab], [T('Abos'), quotaTab]])),
      d.admin ? h('div', { class: 'st-gap' }, tabCard(T('KI-Verbrauch'), [[T('Verbrauch'), usageTab], [T('Abos'), quotaTab]])) : '',
      h('h2', { class: 'dv-h' }, T('Nachweis')),
      list);
  }
  // </gw-statistik>
  // <gw-kitest-views>
  // ---------- A.I Testspieler: Testaufträge für einen KI-Spieler (allgemein gehalten).
  // Ein Admin legt fest, WAS die KI tun soll (Ziel in eigenen Worten), mit welchen Spiel-Einstellungen (Felder des Projekts
  // oder JSON) und WAS aufgezeichnet wird. Ein Abholer auf dem Testrechner (tools/gildwerk_kitest.py) holt freigegebene
  // Aufträge ab, lässt die KI spielen und meldet Ergebnis und Auffälligkeiten zurück. Jeder Durchgang erscheint auch auf dem Auftragsbrett.
  const KT_STATUS = { entwurf: [T('Entwurf'), ''], offen: [T('Freigegeben'), 'cy'], geplant: [T('Im Zeitplan'), 'cy'], laeuft: [T('Läuft'), 'warn'], fertig: [T('Fertig'), 'good'], fehler: [T('Fehler'), 'bad'], abgebrochen: [T('Abgebrochen'), ''] };
  const KT_DAYS = [T('Mo'), T('Di'), T('Mi'), T('Do'), T('Fr'), T('Sa'), T('So')];
  const KT_THINK = { low: T('knapp (schnell, spart Kontingent)'), medium: T('mittel'), high: T('gründlich (langsam)') };
  const KT_COST = { ohne: T('ohne KI'), ki: T('mit KI'), nein: T('noch nicht möglich') };
  const KT_REC = {
    werte: [T('Spielwerte'), T('Zahlen aus dem Spiel je Durchlauf (z. B. Punkte, Rohstoffe, Lebenspunkte)')],
    aktionen: [T('Aktionen der KI'), T('wie viele Aktionen das Spiel ausgeführt oder abgelehnt hat, mit den häufigsten Gründen')],
    plan: [T('Plan der KI'), T('was sich die KI Schritt für Schritt vornimmt')],
    notizen: [T('Beobachtungen der KI'), T('was der KI auffällt (sie meldet Ungewöhnliches und mögliche Fehler als Notiz)')],
    fehler: [T('Fehler im Spielprotokoll'), T('Abstürze, Fehler- und Warnmeldungen aus dem Protokoll des Spiels')],
    ki_zeit: [T('Denkzeit der KI'), T('wie lange die KI je Schritt zum Entscheiden braucht')],
    bilder: [T('Bildschirmfotos'), T('Bilder von auffälligen Stellen (Adresse im Portal oder im Netz)')],
  };
  const KT_PICKUP = T('python tools/gildwerk_kitest.py --dauernd --cmd "<dein Spieler>"');
  const ktWin = (w) => { const a = new Date(w[0]); return KT_DAYS[(a.getDay() + 6) % 7] + ' ' + a.getDate() + '.' + (a.getMonth() + 1) + '. ' + w[0].slice(11) + '–' + w[1].slice(11) + T(' Uhr'); };
  const ktAgo = (iso) => { const m = Math.round((Date.now() - new Date(iso)) / 60000); return m < 2 ? T('gerade eben') : m < 120 ? k9Lang.ago(m, 'Min.') : k9Lang.ago(Math.round(m / 60), 'Std.'); };
  const ktVal = (v) => (v === true ? T('ja') : v === false ? T('nein') : v == null || v === '' ? '–' : typeof v === 'object' ? JSON.stringify(v) : String(v));
  const ktGameText = (s, felder) => {
    const sp = s.spiel || {}, known = new Set((felder || []).map((f) => f.key));
    const parts = (felder || []).filter((f) => sp[f.key] !== undefined && sp[f.key] !== '' && sp[f.key] !== false).map((f) => (f.type === 'bool' ? T(f.label) : T(f.label) + ': ' + ktVal(sp[f.key])));
    Object.keys(sp).filter((k) => !known.has(k)).forEach((k) => parts.push(k + ': ' + ktVal(sp[k])));
    return parts.join(' · ');
  };
  const ktRunText = (s) => s.durchlaeufe + (s.durchlaeufe === 1 ? T(' Durchlauf') : T(' Durchläufe')) + T(' à ') + Math.round(s.dauer / 60) + T(' Min.');
  const ktKi = (s, prov) => (s.ki === 'ohne' ? T('Ohne KI (eingebauter Bot oder Skript)') : T((prov || {})[s.ki] || s.ki) + (s.modell ? ' · ' + s.modell : '') + ' · ' + T('Denken') + ' ' + (KT_THINK[s.denken] || s.denken));

  function ktPlanCard(d) {
    const p = d.plan, days = new Set(p.tage);
    const aktiv = h('input', { type: 'checkbox', checked: p.aktiv });
    const von = h('input', { type: 'time', value: p.von, step: 300 }), bis = h('input', { type: 'time', value: p.bis, step: 300 });
    const browserZone = (Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');
    const zone = h('input', { type: 'text', value: p.zone && p.zone !== 'UTC' ? p.zone : browserZone, maxlength: 60, style: 'width:180px' });
    const chips = KT_DAYS.map((n, i) => { const b = h('button', { type: 'button', class: 'kt-day' + (days.has(i) ? ' on' : ''), 'aria-pressed': String(days.has(i)) }, n);
      b.onclick = () => { days.has(i) ? days.delete(i) : days.add(i); b.classList.toggle('on', days.has(i)); b.setAttribute('aria-pressed', String(days.has(i))); }; return b; });
    const save = async () => { if (await run(() => api('POST', 'kitest/plan', { aktiv: aktiv.checked, tage: [...days].sort(), von: von.value, bis: bis.value, zone: zone.value.trim(), ...(R3.vorm ? { vormerken: true } : {}) }), T('Zeitplan gespeichert.'))) go('#/kitest'); };
    const live = d.abholer && (Date.now() - new Date(d.abholer.at)) < 5 * 60000;
    const state = !p.aktiv ? h('p', { class: 'muted small' }, T('Ausgeschaltet: Es spielt nur, was du mit «Jetzt spielen» freigibst.'))
      : d.fenster ? h('p', { class: 'small' }, badge(T('Zeitfenster offen'), 'good'), T(' bis ') + d.fenster[1].slice(11) + T(' Uhr – geplante Aufträge laufen jetzt.'))
        : h('p', { class: 'small' }, T('Nächstes Zeitfenster: '), h('b', {}, d.naechstes ? ktWin(d.naechstes) : T('keins (kein Tag gewählt)')));
    return h('div', { class: 'card kt-plan' },
      h('div', { class: 'row', style: 'gap:10px;align-items:center' }, h('h2', { style: 'margin:0' }, T('Zeitplan')), h('span', { class: 'grow' }),
        h('label', { class: 'kt-switch' }, aktiv, h('span', {}, T('automatisch spielen')))),
      h('p', { class: 'muted small' }, T('In diesen Zeitfenstern spielt die KI die Aufträge «Im Zeitplan» von selbst; über Mitternacht geht auch (z. B. 22:00–06:00). Alles andere spielt nur, wenn du es freigibst.')),
      h('div', { class: 'kt-days' }, chips),
      h('div', { class: 'row', style: 'gap:12px;align-items:end;flex-wrap:wrap' }, field(T('von'), von), field(T('bis'), bis), field(T('Zeitzone'), zone), h('span', { class: 'grow' }), btn(T('Zeitplan speichern'), save, 'primary')),
      state,
      h('p', { class: 'small' }, live ? badge(T('Abholer aktiv'), 'good') : badge(d.abholer ? T('Abholer still') : T('kein Abholer'), 'warn'), ' ',
        d.abholer ? T('Zuletzt gemeldet ') + ktAgo(d.abholer.at) + T(' (Rechner ') + (d.abholer.rechner || '?') + '). ' : '',
        live ? '' : h('span', { class: 'muted' }, T('Damit der Zeitplan greift, muss auf dem Testrechner der Abholer laufen: '), h('code', {}, KT_PICKUP))));
  }

  async function kitestView(main, parts) {
    if (!can('kitest') /* <gw-teamrollen:takitest> */) { add(clear(main), [header(T('A.I Testspieler'), null), h('div', { class: 'empty' }, T('Diese Seite ist nur für Admins.'))]); return; }
    if (parts && parts[0] === 'neu') return ktForm(main, null);
    if (parts && parts[0] === 'einstellungen') return ktSettings(main);
    if (parts && parts[0] && parts[1] === 'bearbeiten') return ktForm(main, (await api('GET', 'kitest/' + parts[0])).job);
    if (parts && parts[0]) return ktDetail(main, parts[0]);
    const d = await api('GET', 'kitest');
    const card = (j) => h('a', { class: 'card flat kt-job', href: '#/kitest/' + j.id },
      h('div', { class: 'row', style: 'gap:8px;align-items:center' }, h('b', {}, j.title), h('span', { class: 'grow' }), j.setup.wiederholen ? h('span', { class: 'muted small', title: T('spielt in jedem Zeitfenster erneut') }, T('↻ wiederkehrend')) : null, badge(KT_STATUS[j.status][0], KT_STATUS[j.status][1])),
      h('div', { class: 'muted small' }, [ktKi(j.setup, d.providers), ktRunText(j.setup), ktGameText(j.setup, d.felder)].filter(Boolean).join(' · ')),
      j.goal ? h('p', { class: 'kt-goal' }, j.goal.length > 220 ? j.goal.slice(0, 220) + ' …' : j.goal) : null,
      h('div', { class: 'row small muted', style: 'gap:14px;flex-wrap:wrap' },
        h('span', {}, '#' + j.id + ' · ' + fmtDate(j.created_at)),
        j.result && j.result.gespielt ? h('span', {}, j.result.gespielt + T(' gespielt · ') + (j.result.erfolge || 0) + T(' erfolgreich')) : null,
        j.result && j.result.auffaelligkeiten && j.result.auffaelligkeiten.length ? h('span', { class: 'kt-flag' }, j.result.auffaelligkeiten.length + T(' Auffälligkeiten')) : null));
    add(clear(main), [
      header(T('A.I Testspieler'), T('Was die KI im Spiel tun und was sie aufzeichnen soll. Gespielt wird nur auf deine Freigabe oder im Zeitplan.'),
        btn(T('Einstellungen'), () => go('#/kitest/einstellungen'), 'ghost'), btn(T('Neuer Auftrag'), () => go('#/kitest/neu'), 'primary')),
      ktPlanCard(d),
      h('div', { class: 'card kt-how' }, h('b', {}, T('So läuft es')),
        h('ol', {}, h('li', {}, T('Auftrag anlegen: Ziel in eigenen Worten, Spiel-Einstellungen und was aufgezeichnet wird.')),
          h('li', {}, T('Freigeben: «Jetzt spielen» startet ihn beim nächsten Abholen, «Im Zeitplan spielen» im nächsten Zeitfenster. Ein Entwurf spielt nie.')),
          h('li', {}, T('Der Abholer auf dem Testrechner holt ihn ab (POST api/kitest/abholen), lässt die KI spielen und meldet Ergebnis und Auffälligkeiten hierher (POST api/kitest/<id>/ergebnis). Eine Auffälligkeit wird auf Knopfdruck ein Bug.')),
          h('li', {}, T('Jeder Durchgang erscheint zusätzlich unter KI-Aufträge (Rolle «tester»), damit Chef- und Prüf-Agenten ihn sehen; abgeholt wird er nur hier.')))),
      d.jobs.length ? h('div', { class: 'kt-list' }, d.jobs.map(card)) : h('div', { class: 'empty' }, T('Noch kein Auftrag. Lege den ersten an.')),
      ktLog(d.log)]);
  }
  // Aktivität: was zuletzt mit den Testspielen geschah, neuste zuoberst.
  function ktLog(log) {
    log = log || [];
    return h('div', { class: 'card kt-log' }, h('h2', {}, T('Aktivität')),
      log.length ? h('ul', {}, log.map((a) => h('li', {}, h('time', {}, fmtDate(a.created_at)),
        a.link && a.link !== '#/kitest' ? h('a', { href: a.link }, gwActT(a.text)) : h('span', {}, gwActT(a.text)),
        a.author ? h('small', {}, a.author) : null)))
        : h('p', { class: 'muted small' }, T('Noch nichts geschehen. Hier erscheint, wann Aufträge angelegt, freigegeben, gestartet und fertig wurden und wann sich der Abholer meldet.')));
  }

  // Eingabe eines Feldes der Spiel-Einstellungen; gibt [Element, () => Wert] zurück.
  function ktFieldInput(f, v) {
    if (f.type === 'bool') { const c = h('input', { type: 'checkbox', checked: !!v }); return [h('label', { class: 'kt-check' }, c, h('span', {}, h('b', {}, T(f.label)))), () => c.checked, true]; }
    if (f.type === 'select') { const s = select((f.options || []).map((o) => [o, T(o)]), v); return [s, () => s.value]; }
    if (f.type === 'number') { const n = h('input', { type: 'number', value: v == null ? '' : v, min: f.min, max: f.max, style: 'width:130px' }); return [n, () => (n.value === '' ? null : +n.value)]; }
    const t = h('input', { type: 'text', value: v == null ? '' : v, maxlength: 200 }); return [t, () => t.value];
  }

  async function ktForm(main, job) {
    const d = await api('GET', 'kitest');
    const s = job ? job.setup : { ki: 'claude-code', modell: '', denken: 'low', durchlaeufe: 1, dauer: 900, wiederholen: false, spiel: {} };
    const sp = s.spiel || {};
    const rec = new Set(job ? job.record : d.record);
    const title = h('input', { value: job ? job.title : '', maxlength: 120, placeholder: T('z. B. Speichern im Bosskampf') });
    const goal = h('textarea', { rows: 7, maxlength: 4000, placeholder: T('Was soll die KI tun, ausprobieren oder beobachten? In eigenen Worten.') }, job ? job.goal : '');
    const num = (v, min, max) => h('input', { type: 'number', value: v, min, max, style: 'width:110px' });
    const ki = select(Object.entries(d.providers).map(([k, v]) => [k, T(v)]), s.ki);
    const modell = h('input', { type: 'text', value: s.modell || '', maxlength: 80, placeholder: T('leer = Vorgabe des Werkzeugs') });
    const denken = select(Object.entries(KT_THINK), s.denken);
    const runs = num(s.durchlaeufe, 1, 20), dauer = num(Math.round(s.dauer / 60), 1, 240);
    const wieder = h('input', { type: 'checkbox', checked: !!s.wiederholen });
    const when = select([['entwurf', T('Erst auf meine Freigabe (Entwurf)')], ['offen', T('Jetzt spielen (sofort freigeben)')], ['geplant', T('Im Zeitplan (nächstes Zeitfenster)')]], 'entwurf');
    const kiRows = [field(T('Modell'), modell), field(T('Denken'), denken)];
    ki.onchange = () => kiRows.forEach((r) => { r.style.display = ki.value === 'ohne' ? 'none' : ''; });
    ki.onchange();
    // Spiel-Einstellungen: Felder des Projekts, dazu freies JSON für alles Weitere
    const known = new Set(d.felder.map((f) => f.key));
    const inputs = d.felder.map((f) => [f, ...ktFieldInput(f, sp[f.key] !== undefined ? sp[f.key] : f.default)]);
    const extra = {};
    Object.keys(sp).filter((k) => !known.has(k)).forEach((k) => { extra[k] = sp[k]; });
    const json = h('textarea', { rows: 4, class: 'kt-json', spellcheck: 'false', placeholder: '{ "seed": 42, "modus": "koop" }' }, Object.keys(extra).length ? JSON.stringify(extra, null, 2) : '');
    // Testbereiche: Vorlagen für das Ziel
    let katLast = '';
    const areaGoal = (b, i) => [T('Testbereich') + ' ' + (i + 1) + ' · ' + T(b.name), '', T('Was du tust: ') + T(b.tut), T('Was ein Fund ist: ') + T(b.fund)]
      .concat(b.hinweis ? [T('Hinweis: ') + T(b.hinweis)] : []).concat(d.achten.length ? ['', T('Worauf achten bei jedem Fund:')].concat(d.achten.map((a) => '- ' + T(a))) : []).join('\n');
    const katBtns = d.bereiche.map((b, i) => {
      const off = b.kosten === 'nein';
      const el = h('button', { type: 'button', class: 'kt-kat-b' + (off ? ' off' : ''), disabled: off,
        title: off ? T('Noch nicht möglich: ') + T(b.hinweis || '') : T('Ins Ziel übernehmen') },
        h('span', { class: 'n' }, T('Bereich') + ' ' + (i + 1)), h('b', {}, T(b.name)), h('small', {}, T(b.tut)),
        h('span', { class: 'kk ' + b.kosten }, KT_COST[b.kosten] || b.kosten));
      if (!off) el.addEventListener('click', () => {
        const cur = goal.value.trim();
        if (cur && cur !== katLast && !confirm(T('Das Ziel enthält schon Text. Durch diesen Bereich ersetzen?'))) return;
        goal.value = areaGoal(b, i); katLast = goal.value;
        const t = title.value.trim();
        if (!t || d.bereiche.some((x) => t === T(x.name))) title.value = T(b.name);
        if (b.kosten === 'ohne') ki.value = 'ohne';
        else if (ki.value === 'ohne') ki.value = Object.keys(d.providers).find((k) => k !== 'ohne') || 'claude-code';
        ki.onchange();
        katBtns.forEach((x) => x.classList.toggle('on', x === el));
      });
      return el;
    });
    const katBox = d.bereiche.length ? h('div', { class: 'kt-kat' },
      h('div', { class: 'kt-kat-h' }, h('b', {}, T('Testbereiche')),
        h('span', { class: 'muted small' }, T('Bereich wählen: Tätigkeit, Fund-Kriterien und «Worauf achten» kommen ins Ziel. Die Liste lässt sich unter Einstellungen anpassen.'))),
      h('div', { class: 'kt-kat-g' }, katBtns)) : null;
    const checks = Object.entries(KT_REC).map(([k, [label, hint]]) => { const c = h('input', { type: 'checkbox', checked: rec.has(k) }); c.onchange = () => (c.checked ? rec.add(k) : rec.delete(k)); return h('label', { class: 'kt-check' }, c, h('span', {}, h('b', {}, label), h('small', {}, hint))); });
    const save = async () => {
      let more = {};
      if (json.value.trim()) {
        try { more = JSON.parse(json.value); } catch (e) { toast(T('Die weiteren Einstellungen sind kein gültiges JSON.'), true); return; }
        if (!more || typeof more !== 'object' || Array.isArray(more)) { toast(T('Die weiteren Einstellungen müssen ein JSON-Objekt sein, z. B. { "seed": 42 }.'), true); return; }
      }
      const spiel = Object.assign({}, more);
      inputs.forEach(([f, , get]) => { spiel[f.key] = get(); });
      const body = { title: title.value, goal: goal.value, record: [...rec], setup: { ki: ki.value, modell: modell.value.trim(), denken: denken.value,
        durchlaeufe: +runs.value || 1, dauer: (+dauer.value || 15) * 60, wiederholen: wieder.checked, spiel } };
      if (!job) body.status = when.value;
      if (R3.vorm) body.vormerken = true;  // <gw-runde3:vorm> Admin: trotz fehlendem Testspieler-Agenten vormerken
      let id = job && job.id;
      if (await run(async () => { if (job) await api('PATCH', 'kitest/' + job.id, body); else id = (await api('POST', 'kitest', body)).id; }, job ? T('Gespeichert.') : T('Auftrag angelegt.'))) go('#/kitest/' + id);
    };
    add(clear(main), [
      header(job ? T('Auftrag bearbeiten') : T('Neuer A.I-Testauftrag'), T('Je genauer das Ziel, desto gezielter spielt und beobachtet die KI.'), btn(T('Zurück'), () => go(job ? '#/kitest/' + job.id : '#/kitest'), 'ghost')),
      h('div', { class: 'card kt-form' },
        h('h2', {}, T('1 · Was soll die KI tun?')),
        job ? null : katBox,
        field(T('Titel'), title),
        field(T('Ziel und Beobachtungsauftrag'), goal, T('Wird wörtlich an die KI gegeben. Sie meldet von sich aus alles, was wie ein Fehler aussieht.')),
        h('h2', {}, T('2 · Wer spielt, wie oft?')),
        h('div', { class: 'kt-grid' }, field(T('Wer spielt'), ki), ...kiRows, field(T('Durchläufe'), runs, T('nacheinander')), field(T('Dauer je Durchlauf (Min.)'), dauer, T('danach Abbruch ohne Ergebnis'))),
        h('h2', {}, T('3 · Spiel-Einstellungen')),
        d.felder.length ? h('div', { class: 'kt-grid' }, inputs.map(([f, el, , isBool]) => (isBool ? el : field(T(f.label), el)))) : null,
        field(T('Weitere Einstellungen (JSON)'), json, T('Geht so an den Abholer, zusammen mit den Feldern oben. Felder lassen sich unter Einstellungen festlegen.')),
        h('h2', {}, T('4 · Was aufzeichnen?')),
        h('p', { class: 'muted small' }, T('Ergebnis, Dauer und Grund des Endes werden immer festgehalten.')),
        h('div', { class: 'kt-checks' }, checks),
        h('h2', {}, T('5 · Wann spielen?')),
        job ? h('p', { class: 'muted small' }, T('Freigeben oder in den Zeitplan legen geht auf der Seite des Auftrags.')) : field(T('Start'), when, T('Ohne Freigabe oder Zeitplan spielt die KI nie von selbst.')),
        h('label', { class: 'kt-check' }, wieder, h('span', {}, h('b', {}, T('In jedem Zeitfenster wiederholen')), h('small', {}, T('für Dauertests: spielt im Zeitplan in jedem Zeitfenster einmal erneut')))),
        h('div', { class: 'row right', style: 'margin-top:16px' }, btn(job ? T('Speichern') : T('Auftrag anlegen'), save, 'primary')))]);
  }

  // Einstellungen des Projekts: Felder der Spiel-Einstellungen, Testbereiche, «Worauf achten».
  async function ktSettings(main) {
    const d = await api('GET', 'kitest');
    const types = [['text', T('Text')], ['number', T('Zahl')], ['bool', T('Ja/Nein')], ['select', T('Auswahl')]];
    const fBox = h('div', { class: 'kt-rows' }), aBox = h('div', { class: 'kt-rows' });
    const fRows = [], aRows = [];
    const addField = (f) => {
      const key = h('input', { type: 'text', value: f.key || '', maxlength: 40, placeholder: T('schluessel') });
      const label = h('input', { type: 'text', value: f.label ? T(f.label) : '', maxlength: 80, placeholder: T('Bezeichnung') });
      const type = select(types, f.type || 'text');
      const opts = h('input', { type: 'text', value: (f.options || []).join(', '), placeholder: T('Möglichkeiten, mit Komma getrennt') });
      const def = h('input', { type: 'text', value: f.default == null ? '' : String(f.default), placeholder: T('Vorgabe') });
      const range = h('input', { type: 'text', value: f.min != null || f.max != null ? (f.min != null ? f.min : '') + '-' + (f.max != null ? f.max : '') : '', placeholder: T('min-max'), style: 'width:90px' });
      const row = h('div', { class: 'kt-frow' }, key, label, type, opts, range, def, btn('×', () => { row.remove(); fRows.splice(fRows.indexOf(r), 1); }, 'ghost small'));
      const sync = () => { opts.style.display = type.value === 'select' ? '' : 'none'; range.style.display = type.value === 'number' ? '' : 'none'; };
      type.onchange = sync; sync();
      const r = () => {
        const out = { key: key.value.trim(), label: label.value.trim() || key.value.trim(), type: type.value };
        if (type.value === 'select') out.options = opts.value.split(',').map((x) => x.trim()).filter(Boolean);
        if (type.value === 'number') { const m = /^\s*(-?[\d.]*)\s*-\s*(-?[\d.]*)\s*$/.exec(range.value); if (m && m[1] !== '') out.min = +m[1]; if (m && m[2] !== '') out.max = +m[2]; }
        out.default = type.value === 'bool' ? /^(1|ja|yes|true)$/i.test(def.value.trim()) : type.value === 'number' ? (def.value.trim() === '' ? null : +def.value) : def.value;
        return out;
      };
      fRows.push(r); fBox.append(row);
    };
    const addArea = (b) => {
      const name = h('input', { type: 'text', value: b.name ? T(b.name) : '', maxlength: 80, placeholder: T('Name des Bereichs') });
      const kosten = select(Object.entries(KT_COST), b.kosten || 'ki');
      const tut = h('textarea', { rows: 2, maxlength: 600, placeholder: T('Was die KI tut') }, b.tut ? T(b.tut) : '');
      const fund = h('textarea', { rows: 2, maxlength: 600, placeholder: T('Was ein Fund ist') }, b.fund ? T(b.fund) : '');
      const hinweis = h('input', { type: 'text', value: b.hinweis ? T(b.hinweis) : '', maxlength: 300, placeholder: T('Hinweis (optional)') });
      const row = h('div', { class: 'card flat kt-arow' }, h('div', { class: 'row' }, name, kosten, h('span', { class: 'grow' }), btn(T('Entfernen'), () => { row.remove(); aRows.splice(aRows.indexOf(r), 1); }, 'ghost small')), tut, fund, hinweis);
      const r = () => ({ name: name.value.trim(), kosten: kosten.value, tut: tut.value.trim(), fund: fund.value.trim(), hinweis: hinweis.value.trim() });
      aRows.push(r); aBox.append(row);
    };
    d.felder.forEach(addField);
    d.bereiche.forEach(addArea);
    const achten = h('textarea', { rows: 4 }, d.achten.map((a) => T(a)).join('\n'));
    const save = () => run(async () => {
      await api('POST', 'kitest/einstellungen', { felder: fRows.map((r) => r()).filter((f) => f.key), bereiche: aRows.map((r) => r()).filter((b) => b.name),
        achten: achten.value.split('\n').map((x) => x.trim()).filter(Boolean) });
      go('#/kitest');
    }, T('Einstellungen gespeichert.'));
    const reset = () => { if (confirm(T('Felder, Testbereiche und «Worauf achten» auf die Vorgaben zurücksetzen?'))) run(async () => { await api('POST', 'kitest/einstellungen', { reset: true }); render(); }, T('Vorgaben wiederhergestellt.')); };
    add(clear(main), [
      header(T('Einstellungen der A.I-Testspiele'), T('Gelten für dieses Projekt: welche Spiel-Einstellungen ein Auftrag hat und welche Testbereiche das Formular anbietet.'),
        btn(T('Zurück'), () => go('#/kitest'), 'ghost'), btn(T('Vorgaben wiederherstellen'), reset, 'ghost'), btn(T('Speichern'), save, 'primary')),
      h('div', { class: 'card stack' }, h('h2', {}, T('Spiel-Einstellungen (Felder)')),
        h('p', { class: 'muted small' }, T('Jedes Feld erscheint im Formular eines Auftrags und geht unter «spiel» an den Abholer, z. B. Level, Schwierigkeit, Spielfigur, Seed. Schlüssel: Buchstaben, Ziffern, Unterstrich.')),
        fBox, h('div', { class: 'row' }, btn(T('+ Feld'), () => addField({ type: 'text' }), 'ghost'))),
      h('div', { class: 'card stack' }, h('h2', {}, T('Testbereiche')),
        h('p', { class: 'muted small' }, T('Vorlagen für das Ziel eines Auftrags. «ohne KI» stellt den Spieler auf den eingebauten Bot, «mit KI» auf einen KI-Anbieter, «noch nicht möglich» ist sichtbar, aber nicht wählbar.')),
        aBox, h('div', { class: 'row' }, btn(T('+ Bereich'), () => addArea({ kosten: 'ki' }), 'ghost'))),
      h('div', { class: 'card stack' }, h('h2', {}, T('Worauf achten (bei jedem Fund)')), field(T('Eine Zeile je Punkt'), achten))]);
  }

  async function ktDetail(main, id) {
    const [jr, d] = await Promise.all([api('GET', 'kitest/' + id), api('GET', 'kitest')]);
    const j = jr.job, r = j.result || {}, rec = new Set(j.record);
    const reload = () => ktDetail(main, id);
    const setStatus = async (status, okText) => { if (await run(() => api('PATCH', 'kitest/' + j.id, { status, ...(R3.vorm ? { vormerken: true } : {}) }), okText)) reload(); };  // <gw-runde3:vorm>
    const done = ['fertig', 'fehler', 'abgebrochen'].includes(j.status);
    const again = (status, okText) => () => { if (!done || confirm(T('Den Auftrag erneut spielen? Das letzte Ergebnis wird ersetzt (frühere Durchgänge bleiben).'))) setStatus(status, okText); };
    const bugs = r.bugs || {};
    const flagRow = (a) => h('li', { class: 'kt-flagrow' }, h('span', { class: 'grow' }, a),
      bugs[a.slice(0, 500)] ? h('a', { class: 'btn small ghost', href: '#/bugs/' + bugs[a.slice(0, 500)] }, T('Bug #') + bugs[a.slice(0, 500)])
        : btn(T('Als Bug melden'), async () => { if (await run(() => api('POST', 'kitest/' + j.id + '/bug', { text: a }), T('Bug angelegt.'))) reload(); }, 'small'));
    const tile = (label, value, sub) => h('div', { class: 'kt-tile' }, h('span', {}, label), h('b', {}, value), sub ? h('small', {}, sub) : null);
    const mmss = (s) => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
    const RES = { gewonnen: [T('gewonnen'), 'good'], erfolg: [T('erfolgreich'), 'good'], verloren: [T('verloren'), 'bad'], abgestuerzt: [T('abgestürzt'), 'bad'], abgebrochen: [T('abgebrochen'), ''], unentschieden: [T('unentschieden'), ''] };
    // Werte: {Name: Zahl} oder Tabelle {spalten: [...], zeilen: [[...], ...]}
    const werte = (w) => (w && Array.isArray(w.spalten) && Array.isArray(w.zeilen) ? dataTable(w.spalten.map(String), w.zeilen.map((z) => (Array.isArray(z) ? z : [z]).map(ktVal)))
      : w && typeof w === 'object' ? dataTable([T('Wert'), ''], Object.entries(w).map(([k, v]) => [k, typeof v === 'number' ? nf(v, 2) : ktVal(v)])) : null);
    const lines = (list) => h('ul', { class: 'kt-lines' }, list.map((n) => h('li', {}, n.t != null ? h('span', { class: 'muted' }, mmss(n.t) + ' ') : null, typeof n === 'string' ? n : n.text)));
    const partie = (p, i, open) => {
      const ex = RES[p.ergebnis] || [p.ergebnis ? String(p.ergebnis) : T('ohne Ergebnis'), ''];
      return h('details', { class: 'kt-part', open },
        h('summary', {}, h('b', {}, T('Durchlauf ') + (p.nr || i + 1)), ' · ', badge(ex[0], ex[1]),
          h('span', { class: 'muted small' }, ' ' + (p.sekunden != null ? mmss(p.sekunden) + T(' Spielzeit · ') : '') + (p.grund || ''))),
        rec.has('werte') && p.werte ? werte(p.werte) : null,
        rec.has('aktionen') && p.aktionen ? h('p', { class: 'small' }, h('b', {}, T('Aktionen: ')), nf(p.aktionen.schritte) + T(' Schritte, ') + nf(p.aktionen.ok) + T(' ausgeführt, ') + nf(p.aktionen.abgelehnt) + T(' abgelehnt')
          + (Object.keys(p.aktionen.gruende || {}).length ? T(' – häufigste Gründe: ') + Object.entries(p.aktionen.gruende).map(([k, v]) => k + ' (' + v + ')').join(', ') : '')) : null,
        rec.has('ki_zeit') && p.ki_zeit ? h('p', { class: 'small' }, h('b', {}, T('Denkzeit: ')), T('im Mittel ') + p.ki_zeit.avg + T(' s, längste ') + p.ki_zeit.max + T(' s je Schritt') + (p.ki_zeit.fehler ? ', ' + p.ki_zeit.fehler + T(' Antworten fehlerhaft') : '')) : null,
        rec.has('fehler') && p.fehler ? h('div', { class: 'small' }, h('b', {}, T('Spielprotokoll: ')), Object.entries(p.fehler.zaehler || {}).filter(([, n]) => n).map(([k, n]) => k + ' ' + n).join(' · ') || T('keine Fehler'),
          p.fehler.zeilen && p.fehler.zeilen.length ? h('pre', { class: 'kt-pre' }, p.fehler.zeilen.join('\n')) : null) : null,
        rec.has('notizen') && p.notizen && p.notizen.length ? h('div', { class: 'small' }, h('b', {}, T('Beobachtungen der KI')), lines(p.notizen)) : null,
        rec.has('plan') && p.plaene && p.plaene.length ? h('details', { class: 'small' }, h('summary', {}, T('Plan der KI (') + p.plaene.length + T(' Schritte)')), lines(p.plaene)) : null,
        rec.has('bilder') && p.bilder && p.bilder.length ? h('div', { class: 'kt-shots' }, p.bilder.filter((u) => /^(api\/media\/|https?:\/\/)/.test(u)).map((u) => h('a', { href: u, target: '_blank', rel: 'noopener' }, h('img', { src: u, alt: '', loading: 'lazy' })))) : null,
        p.ordner ? h('p', { class: 'muted small' }, T('Ordner: '), h('code', {}, p.ordner)) : null);
    };
    const gameText = ktGameText(j.setup, d.felder);
    add(clear(main), [
      header(j.title, [ktKi(j.setup, d.providers), ktRunText(j.setup)].join(' · '),
        badge(KT_STATUS[j.status][0], KT_STATUS[j.status][1]),
        j.status !== 'laeuft' ? btn(T('Bearbeiten'), () => go('#/kitest/' + j.id + '/bearbeiten'), 'ghost') : null,
        j.status === 'entwurf' || j.status === 'geplant' || done ? btn(done ? T('Noch einmal spielen') : T('Jetzt spielen'), again('offen', T('Freigegeben – spielt beim nächsten Abholen.')), 'primary') : null,
        j.status === 'entwurf' || done ? btn(T('Im Zeitplan spielen'), again('geplant', T('Spielt im nächsten Zeitfenster.')), 'ghost') : null,
        j.status === 'offen' || j.status === 'geplant' ? btn(T('Zurückhalten'), () => setStatus('entwurf', T('Zurückgehalten – spielt nicht.')), 'ghost') : null,
        j.status === 'laeuft' ? btn(T('Abbrechen'), () => setStatus('abgebrochen', T('Abgebrochen.')), 'ghost') : null,
        j.status !== 'laeuft' ? btn(T('Löschen'), async () => { if (confirm(T('Auftrag löschen?')) && await run(() => api('DELETE', 'kitest/' + j.id), T('Gelöscht.'))) go('#/kitest'); }, 'ghost danger') : null),
      h('div', { class: 'kt-cols' },
        h('div', { class: 'card' }, h('h2', {}, T('Auftrag')), j.goal ? h('p', { class: 'kt-goal' }, j.goal) : h('p', { class: 'muted' }, T('Kein Ziel angegeben – die KI spielt einfach.')),
          h('p', { class: 'small' }, h('b', {}, T('Spieler: ')), ktKi(j.setup, d.providers)),
          h('p', { class: 'small' }, h('b', {}, T('Spiel-Einstellungen: ')), gameText || T('keine')),
          h('p', { class: 'small' }, h('b', {}, T('Aufzeichnen: ')), Object.entries(KT_REC).filter(([k]) => rec.has(k)).map(([, x]) => x[0]).join(', ') || T('nur das Ergebnis')),
          j.setup.wiederholen ? h('p', { class: 'small' }, h('b', {}, T('Wiederholen: ')), T('im Zeitplan in jedem Zeitfenster einmal')) : null,
          j.job_id ? h('p', { class: 'small' }, h('b', {}, T('KI-Auftrag: ')), h('a', { href: '#/auftraege/' + j.job_id }, '#' + j.job_id)) : null,
          h('p', { class: 'muted small' }, T('Angelegt ') + fmtDate(j.created_at) + (j.started_at ? T(' · gestartet ') + fmtDate(j.started_at) : '') + (j.finished_at ? T(' · fertig ') + fmtDate(j.finished_at) : '') + (r.rechner ? T(' · Rechner ') + r.rechner : ''))),
        h('div', { class: 'card' }, h('h2', {}, T('Ergebnis')),
          j.status === 'entwurf' ? h('p', { class: 'muted' }, T('Entwurf – spielt erst, wenn du «Jetzt spielen» oder «Im Zeitplan spielen» wählst.')) : null,
          j.status === 'offen' ? h('p', { class: 'muted' }, T('Freigegeben – startet, sobald der Abholer auf dem Testrechner ihn abholt.')) : null,
          j.status === 'geplant' ? h('p', { class: 'muted' }, T('Spielt im nächsten Zeitfenster des Zeitplans.')) : null,
          r.fenster ? h('p', { class: 'muted small' }, T('Gestartet im Zeitfenster ab ') + r.fenster.replace('T', ' ') + T(' Uhr.')) : null,
          h('div', { class: 'kt-tiles' }, tile(T('Gespielt'), (r.gespielt || 0) + ' / ' + j.setup.durchlaeufe), tile(T('Erfolgreich'), String(r.erfolge || 0), r.entschieden ? T('von ') + r.entschieden + T(' entschiedenen') : null),
            tile(T('Auffälligkeiten'), String((r.auffaelligkeiten || []).length))),
          r.meldung ? h('p', { class: 'small' }, r.meldung) : null,
          (r.auffaelligkeiten || []).length ? h('div', {}, h('h3', {}, T('Auffälligkeiten')), h('ul', { class: 'kt-flags' }, r.auffaelligkeiten.map(flagRow))) : null)),
      ...[(r.partien || []).length ? h('div', { class: 'card' }, h('h2', {}, T('Durchläufe')), r.partien.map((p, i) => partie(p, i, i === r.partien.length - 1))) : null,
        (r.verlauf || []).length ? h('div', { class: 'card' }, h('h2', {}, T('Frühere Durchgänge')),
          dataTable([T('Fertig'), T('Zeitfenster'), T('Gespielt'), T('Erfolgreich'), T('Auffälligkeiten')], r.verlauf.slice().reverse().map((v) => [v.fertig ? fmtDate(v.fertig) : '–', v.fenster ? v.fenster.replace('T', ' ') : T('freigegeben'), nf(v.gespielt || 0), nf(v.erfolge || 0), nf(v.auffaelligkeiten || 0)]))) : null].filter(Boolean)]);
    // Testberichte, die auf diesen Auftrag verweisen (Link #/kitest/<id> im Kopf des Berichts)
    api('GET', 'notes?kind=testbericht').then((x) => {
      const hits = (x.notes || []).filter((n) => new RegExp('#/kitest/' + j.id + '(?![0-9])').test(n.kopf || ''));
      if (!hits.length || location.hash !== '#/kitest/' + j.id) return;
      main.append(h('div', { class: 'card tb-kt' }, h('h2', {}, T('Testberichte zu diesem Auftrag')),
        h('ul', {}, hits.map((n) => h('li', {}, h('a', { href: '#/testberichte/' + n.id }, n.title), h('span', { class: 'muted small' }, ' · ' + fmtDate(n.created_at)))))));
    }).catch(() => {});
    if (j.status === 'laeuft') setTimeout(() => { if (location.hash === '#/kitest/' + j.id) reload(); }, 15000);
  }
  // ---------- A.I Memory: die Gedächtnis-Dateien der Agenten ansehen und bearbeiten.
  // tools/gildwerk_memory.py gleicht sie mit dem Rechner ab, in beide Richtungen; jede ersetzte Fassung bleibt erhalten.
  // Der Ordner «Gildwerk» gehört dem Portal: Projektwissen (dieselbe Wahrheit wie auf der Seite Agenten) sowie CLAUDE.md und
  // AGENTS.md, wie Gildwerk sie erzeugt (nur lesen).
  const memAgo = (iso, nowIso) => {
    const ms = (nowIso ? Date.parse(nowIso) : Date.now()) - Date.parse(iso);
    if (isNaN(ms)) return '';
    const min = Math.round(ms / 60000), hrs = Math.round(min / 60);
    return min < 1 ? T('gerade eben') : min < 60 ? k9Lang.ago(min, 'Min.') : hrs < 36 ? k9Lang.ago(hrs, 'Std.') : fmtDate(iso);
  };
  const memName = (p) => p.split('/').pop();
  const memHref = (p) => '#/memory/' + p.split('/').map(encodeURIComponent).join('/');
  // Lebenszeichen des Abgleichs: still, wenn der Rechner seit über 5 Minuten nichts gemeldet hat.
  function memSyncBadge(ab, nowIso) {
    if (!ab) return badge(T('noch kein Abgleich'), 'warn');
    const old = (Date.parse(nowIso) - Date.parse(ab.at)) > 5 * 60000;
    return h('span', { title: T('Letzter Abgleich mit ') + (ab.rechner || T('dem Rechner')) + ': ' + fmtDate(ab.at) }, badge((old ? T('Abgleich still · ') : T('Abgleich aktiv · ')) + memAgo(ab.at, nowIso), old ? 'warn' : 'good'));
  }
  // Wartet eine Änderung aus dem Portal noch darauf, dass der Rechner sie übernimmt? (nicht für den Ordner Gildwerk)
  const memPending = (f, ab) => f.origin === 'portal' && !f.path.startsWith('Gildwerk/') && (!ab || Date.parse(ab.at) < Date.parse(f.updated_at) || !f.synced);

  async function memoryView(main, parts) {
    if (!can('memory') /* <gw-teamrollen:tamemory> */) { add(clear(main), [header(T('A.I Memory'), null), h('div', { class: 'empty' }, T('Diese Seite ist nur für Admins.'))]); return; }
    const d = await api('GET', 'memory');
    const hd = header(T('A.I Memory'), T('Was sich die KI-Agenten zum Projekt merken. Jede Datei lässt sich hier lesen und ändern; der Rechner übernimmt Änderungen beim nächsten Abgleich.'),
      memSyncBadge(d.abgleich, d.now), btn(T('Neue Datei'), () => memNew(d), 'ghost'));
    const roots = new Map((d.roots || []).map((r) => [r.key, r]));
    const byPath = new Map(d.files.map((f) => [f.path, f]));
    const want = (parts || []).map((x) => { try { return decodeURIComponent(x); } catch (e) { return x; } }).join('/');
    const picked = byPath.has(want);  // Ordner sind zu, ausser der Ordner einer ausdrücklich gewählten Datei
    const path = picked ? want : (d.files.find((f) => f.path.endsWith('/MEMORY.md')) || d.files.find((f) => f.path === 'Gildwerk/Projektwissen.md') || d.files[0]).path;
    // Baum: oberste Ebene = Ort (Gildwerk, Claude-Memory, Repo …), darunter Ordner und Dateien; MEMORY.md (das Inhaltsverzeichnis) zuerst.
    const tree = Object.create(null);
    for (const f of d.files) {
      const seg = f.path.split('/');
      let node = tree[seg[0]] = tree[seg[0]] || { dirs: Object.create(null), files: [] };
      seg.slice(1, -1).forEach((s) => { node = node.dirs[s] = node.dirs[s] || { dirs: Object.create(null), files: [] }; });
      node.files.push(f);
    }
    const count = (n) => n.files.length + Object.values(n.dirs).reduce((t, x) => t + count(x), 0);
    const sortF = (a, b) => (memName(a.path) === 'MEMORY.md' ? -1 : memName(b.path) === 'MEMORY.md' ? 1 : memName(a.path).localeCompare(memName(b.path)));
    const fileLink = (f) => h('a', { href: memHref(f.path), class: 'mm-file' + (f.path === path ? ' on' : ''), title: f.path + ' · ' + fmtSize(f.size) + (f.updated_by ? ' · ' + f.updated_by : '') },
      h('span', { class: 'mm-name' }, memName(f.path)), f.readonly ? h('small', { class: 'muted' }, T('erzeugt')) : null,
      memPending(f, d.abgleich) ? h('span', { class: 'mm-dot', title: T('Im Portal geändert, wartet auf den Abgleich') }) : null);
    const sub = (node, prefix) => [
      Object.keys(node.dirs).sort().map((name) => h('details', { class: 'mm-dir', open: picked && path.startsWith(prefix + name + '/') ? true : null },
        h('summary', {}, h('span', { class: 'mm-name' }, name), h('small', { class: 'muted' }, count(node.dirs[name]))),
        h('div', { class: 'mm-kids' }, sub(node.dirs[name], prefix + name + '/')))),
      node.files.sort(sortF).map(fileLink)];
    const order = [...new Set([...(d.roots || []).map((r) => r.key), ...Object.keys(tree)])].filter((k) => tree[k]);
    const treeEls = order.map((k) => h('details', { class: 'mm-dir mm-root', open: picked && path.startsWith(k + '/') ? true : null },
      h('summary', { title: (roots.get(k) || {}).ort || k }, h('span', { class: 'mm-name' }, T((roots.get(k) || {}).label || k)), h('small', { class: 'muted' }, count(tree[k]))),
      h('div', { class: 'mm-kids' }, sub(tree[k], k + '/'))));
    const body = h('div', { class: 'mm-body' }, h('p', { class: 'loading small' }, T('Lädt …')));
    const status = h('div', { class: 'mm-status small muted' });
    const tools = h('div', { class: 'row mm-tools' });
    add(clear(main), [hd,
      d.abgleich ? null : h('div', { class: 'card kt-how' }, h('b', {}, T('Abgleich einrichten')),
        h('p', { class: 'small' }, T('Auf dem Rechner mit den Gedächtnis-Dateien (z. B. Claude-Memory, CLAUDE.md und AGENTS.md im Repo) dieses Werkzeug laufen lassen; es gleicht jede Minute in beide Richtungen ab:')),
        h('pre', { class: 'gw-code' }, 'python tools/gildwerk_memory.py --dauernd --repo ' + T('<Ordner des Spiel-Repos>')),
        h('p', { class: 'muted small' }, T('Bis dahin siehst du hier das Projektwissen und die erzeugten Anweisungsdateien.'))),
      h('div', { class: 'card mm' },
        h('nav', { class: 'mm-tree' }, h('div', { class: 'mm-tree-h small muted' }, nf(d.files.length) + T(' Dateien · ') + fmtSize(d.files.reduce((t, f) => t + (f.size || 0), 0))), treeEls),
        h('div', { class: 'mm-ed' },
          h('div', { class: 'row mm-head' }, h('b', { class: 'mm-title' }, memName(path)), h('i', { class: 'mm-dirty', title: T('Nicht gespeichert') }), h('span', { class: 'muted small mm-crumb' }, path), h('span', { class: 'grow' }), tools),
          body, status))]);
    const on = main.querySelector('.mm-file.on');
    if (on) on.scrollIntoView({ block: 'nearest' });

    let f;
    try { f = await api('GET', 'memory/file?path=' + encodeURIComponent(path)); }
    catch (ex) { add(clear(body), [h('div', { class: 'error' }, ex.message)]); return; }
    let base = f.sha, saved = f.content.replace(/\r\n/g, '\n');
    const ta = h('textarea', { class: 'mm-ta', spellcheck: 'false', wrap: 'off', readonly: f.readonly ? true : null, 'aria-label': T('Inhalt von ') + memName(path) });
    ta.value = saved;
    const gutter = h('pre', { class: 'mm-gut', 'aria-hidden': 'true' });
    const note = h('div', { class: 'mm-note' });
    add(clear(body), [note,
      f.readonly ? h('div', { class: 'mm-banner' }, T('Diese Datei erzeugt Gildwerk aus der Seite Agenten (Rollen, Grundsätze, Projektwissen). Ändern dort; ins Repo kommt sie mit «python tools/gildwerk.py instructions».'), ' ', h('a', { href: '#/agenten' }, T('Zur Seite Agenten'))) : null,
      path === 'Gildwerk/Projektwissen.md' ? h('div', { class: 'mm-banner good' }, T('Dasselbe Projektwissen wie auf der Seite Agenten: Agenten ergänzen es über api/agents/memory, es steht in CLAUDE.md und AGENTS.md. Hier mit allen früheren Fassungen.')) : null,
      h('div', { class: 'mm-edwrap' }, gutter, ta)]);
    const head = main.querySelector('.mm-head');
    const dirty = () => ta.value !== saved;
    const lines = () => { const n = ta.value.split('\n').length; if (gutter.textContent.split('\n').length !== n) gutter.textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n'); };
    const saveBtn = btn(T('Speichern'), () => save(), 'primary small');
    const undoBtn = btn(T('Verwerfen'), () => { if (confirm(T('Deine Änderungen verwerfen?'))) { ta.value = saved; refresh(); } }, 'ghost small');
    const revBtn = btn(T('Fassungen') + (f.revs.length ? ' (' + f.revs.length + ')' : ''), () => memRevs(f, (txt) => { ta.value = txt; refresh(); ta.focus(); }), 'ghost small');
    saveBtn.title = T('Speichern (Ctrl+S)');
    add(clear(tools), f.readonly ? [] : [undoBtn, revBtn, saveBtn]);
    const drawStatus = (extra) => add(clear(status), [
      h('span', {}, T('Stand ') + fmtDate(f.updated_at) + (f.updated_by ? ' · ' + f.updated_by : '')),
      memPending(f, f.abgleich) ? h('span', { class: 'mm-wait' }, T('wartet auf den Abgleich mit dem Rechner')) : null,
      h('span', { class: 'grow' }), extra || null, h('span', {}, nf(ta.value.split('\n').length) + T(' Zeilen')), h('span', {}, 'Markdown · UTF-8')]);
    const refresh = () => {
      lines();
      const x = dirty();
      head.classList.toggle('is-dirty', x);
      saveBtn.disabled = !x; undoBtn.disabled = !x;
      drawStatus(x ? h('span', { class: 'mm-wait' }, T('ungespeichert')) : null);
    };
    const save = async () => {
      if (!dirty() || f.readonly) return;
      saveBtn.disabled = true;
      try {
        await api('POST', 'memory/file', { path, content: ta.value, base });
        saved = ta.value.replace(/\r\n/g, '\n');
        f = await api('GET', 'memory/file?path=' + encodeURIComponent(path));
        base = f.sha;
        toast(path.startsWith('Gildwerk/') ? T('Gespeichert.') : T('Gespeichert. Der Rechner übernimmt die Änderung beim nächsten Abgleich.'));
        clear(note);
      } catch (ex) { toast(ex.message, true); }
      refresh();
    };
    ta.addEventListener('input', refresh);
    ta.addEventListener('scroll', () => { gutter.scrollTop = ta.scrollTop; });
    ta.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(); }
      else if (e.key === 'Tab' && !e.shiftKey && !f.readonly) { e.preventDefault(); ta.setRangeText('  ', ta.selectionStart, ta.selectionEnd, 'end'); refresh(); }
    });
    // Nicht unbemerkt weg von ungespeicherten Änderungen (anderer Menüpunkt, andere Datei, Tab schliessen)
    const leave = (e) => { if (dirty() && main.isConnected) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', leave);
    main.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a[href^="#/"]');
      if (a && dirty() && !confirm(T('Ungespeicherte Änderungen verwerfen?'))) e.preventDefault();
    }, true);
    refresh();
    // Agenten schreiben jederzeit in die Dateien: alle 20 s nachsehen. Ohne eigene Änderungen gleich nachladen, sonst nur melden.
    const timer = setInterval(async () => {
      if (!main.isConnected || !location.hash.startsWith('#/memory')) { clearInterval(timer); window.removeEventListener('beforeunload', leave); return; }
      if (document.visibilityState !== 'visible' || f.readonly) return;
      let n;
      try { n = await api('GET', 'memory/file?path=' + encodeURIComponent(path)); } catch (ex) { return; }
      if (n.sha === base) { f = n; refresh(); return; }
      if (!dirty()) {
        const top = ta.scrollTop;
        f = n; base = n.sha; saved = n.content.replace(/\r\n/g, '\n'); ta.value = saved; ta.scrollTop = top;
        refresh();
        add(clear(note), [h('div', { class: 'mm-banner good' }, T('Gerade aktualisiert (') + (n.updated_by || T('Rechner')) + ', ' + fmtDate(n.updated_at) + ').')]);
      } else {
        add(clear(note), [h('div', { class: 'mm-banner' }, T('Diese Datei wurde inzwischen geändert (') + (n.updated_by || T('Rechner')) + T('). Deine Änderungen sind noch nicht gespeichert. '),
          h('button', { type: 'button', class: 'ghost small', onclick: () => { if (confirm(T('Deine Änderungen verwerfen und die neue Fassung laden?'))) { f = n; base = n.sha; saved = n.content; ta.value = saved; clear(note); refresh(); } } }, T('Neue Fassung laden')))]);
      }
    }, 20000);
  }

  function memRevs(f, use) {
    const view = h('pre', { class: 'mm-revtext' }, T('Fassung links wählen.'));
    let picked = null;
    const takeBtn = h('button', { type: 'button', class: 'primary', disabled: true, onclick: () => { if (picked) { use(picked.content); dlg.close(); toast(T('In den Editor übernommen – zum Behalten noch speichern.')); } } }, T('In den Editor übernehmen'));
    const list = h('div', { class: 'mm-revlist' }, f.revs.length ? f.revs.map((r) => h('button', { type: 'button', class: 'mm-rev', onclick: async (e) => {
      list.querySelectorAll('.mm-rev').forEach((b) => b.classList.remove('on')); e.currentTarget.classList.add('on');
      view.textContent = T('Lädt …');
      try { picked = await api('GET', 'memory/rev/' + r.id); view.textContent = picked.content; takeBtn.disabled = false; } catch (ex) { view.textContent = ex.message; }
    } }, h('b', {}, fmtDate(r.at)), h('span', {}, (r.by || '–') + ' · ' + fmtSize(r.size)), h('small', {}, T(r.reason)))) : h('p', { class: 'muted' }, T('Noch keine früheren Fassungen.')));
    const dlg = h('dialog', { class: 'dlg mm-dlg' },
      h('div', { class: 'row' }, h('h2', {}, T('Frühere Fassungen · ') + memName(f.path)), h('span', { class: 'grow' }), btn(T('Schliessen'), () => dlg.close(), 'ghost small')),
      h('p', { class: 'muted small' }, T('Jede Fassung, die ersetzt wurde (im Portal oder auf dem Rechner), bleibt hier erhalten. Die jüngste steht oben.')),
      h('div', { class: 'mm-revs' }, list, view),
      h('div', { class: 'row right' }, takeBtn));
    dlg.addEventListener('close', () => dlg.remove());
    document.body.append(dlg);
    dlg.showModal();
  }

  function memNew(d) {
    const roots = (d.roots || []).filter((r) => r.key !== 'Gildwerk');
    if (!roots.length) { toast(T('Der Rechner hat noch keine Ordner gemeldet. Zuerst den Abgleich einrichten.'), true); return; }
    const where = select(roots.map((r) => [r.key, T(r.label)]), roots[0].key);
    const name = h('input', { type: 'text', placeholder: T('z. B. feedback-kurze-antworten.md'), autocomplete: 'off' });
    const err = h('p', { class: 'error small', style: 'display:none' });
    const dlg = h('dialog', { class: 'dlg' }, h('form', { class: 'stack', onsubmit: async (e) => {
      e.preventDefault();
      let n = name.value.trim().replace(/\s+/g, '-');
      if (n && !/\.md$/i.test(n)) n += '.md';
      if (!/^[A-Za-z0-9._()-]{1,120}$/.test(n)) { err.textContent = T('Nur Buchstaben, Ziffern, Punkt, Binde- und Unterstrich; endet auf .md.'); err.style.display = ''; return; }
      const path = where.value + '/' + n;
      if (d.files.some((x) => x.path === path)) { err.textContent = T('Diese Datei gibt es schon.'); err.style.display = ''; return; }
      const slug = n.replace(/\.md$/i, '');
      const text = '---\nname: ' + slug + '\ndescription: \n---\n\n';
      if (await run(() => api('POST', 'memory/file', { path, content: text }), T('Angelegt. Trag sie auch ins Inhaltsverzeichnis (z. B. MEMORY.md) ein, damit der Agent sie findet.'))) { dlg.close(); go(memHref(path)); }
    } },
      h('h2', {}, T('Neue Memory-Datei')),
      field(T('Ort'), where), field(T('Dateiname'), name, T('Eine Datei je Erinnerung.')), err,
      h('div', { class: 'row right' }, btn(T('Abbrechen'), () => dlg.close(), 'ghost'), h('button', { type: 'submit', class: 'primary' }, T('Anlegen')))));
    dlg.addEventListener('close', () => dlg.remove());
    document.body.append(dlg);
    dlg.showModal();
    name.focus();
  }
  // </gw-kitest-views>
  const VIEWS = { kitest: kitestView, memory: memoryView, gesamtbild: gesamtbildView, storybauer: storybauerView, statistik: statsView, projekte: projectsView, agenten: agentsView, auftraege: jobsView, anbindung: connectView, aufgaben: tasksView, test: playtestView, verbinden: linkGameView, '': homeView, cockpit: async (m, p) => { await cockpitView(m, p); await matchesCard(m); }, assets: assetsView, bugs: bugsView, ideen: ideasView, story: (m, p) => storyWithTasks(m, p, 'story'), welt: (m, p) => storyWithTasks(m, p, 'welt'), builds: buildsView, changelog: (m, p) => notesView(m, p, 'changelog'), uebergaben: (m, p) => notesView(m, p, 'uebergaben'), testberichte: (m, p) => notesView(m, p, 'testberichte'), leistungsheft: (m, p) => notesView(m, p, 'leistungsheft'), team: teamView, konto: accountView, chat: chatView, umfragen: pollsView };

  // <gw-entwicklung:view>
  // ------------------------------------------------------------ Entwicklung: Code-Stände, Code › Audits, Testrechner live
  Object.entries({
    code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
    shield: 'M12 3l8 3v6c0 5-3.4 8.2-8 9-4.6-.8-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5',
    file: 'M6 3h8l4 4v14H6zM14 3v4h4',
    folder: 'M3 6h6l2 2h10v11H3z',
    chevR: 'M9 6l6 6-6 6',
    git: 'M6 3v12M6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM18 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM18 12c0 4-6 3-12 6',
    dl: 'M12 4v11M7 10l5 5 5-5M5 20h14',
    trash: 'M4 7h16M10 7V4h4v3M6 7l1 13h10l1-13',
    cpu: 'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',
  }).forEach(([k, v]) => { if (!ICONS[k]) ICONS[k] = v; });

  // ---------- Code: Quellcode je hochgeladenem Stand (Zip), mit Explorer und Dateiansicht.
  const cxPut = (node, ...kids) => add(clear(node), kids);  // wie append, aber ohne null
  const cxLink = (href, ic, label, title) => h('a', { class: 'au-link', href, title: title || '' }, icon(ic), h('span', {}, label));

  // Einfache Syntaxfarben für die Code-Seite (C++, C#, Python, PowerShell, JS, INI/JSON). Baut DOM-Knoten, kein innerHTML.
  const CODE_LANG = { cpp: 'C++', h: 'C++', hpp: 'C++', c: 'C', cs: 'C#', py: 'Python', ps1: 'PowerShell', psm1: 'PowerShell', js: 'JavaScript', json: 'JSON', uproject: 'JSON', uplugin: 'JSON', ini: 'INI', md: 'Markdown', txt: T('Text'), bat: 'Batch', cmd: 'Batch', gd: 'GDScript', tscn: T('Godot-Szene'), ts: 'TypeScript', html: 'HTML', css: 'CSS', shader: 'Shader', hlsl: 'HLSL', usf: 'HLSL', xml: 'XML', yml: 'YAML', yaml: 'YAML', toml: 'TOML' };
  const CODE_KW = {
    cpp: 'alignas auto bool break case catch char class const constexpr continue default delete do double else enum explicit extern false final float for friend if inline int int32 int64 uint8 uint16 uint32 uint64 int8 int16 long namespace new noexcept nullptr operator override private protected public return short signed sizeof static static_cast dynamic_cast reinterpret_cast const_cast struct switch template this throw true try typedef typename union unsigned using virtual void volatile while UCLASS UPROPERTY UFUNCTION USTRUCT UENUM GENERATED_BODY TEXT TArray TMap TSet FString FName FText FVector FRotator FTransform TObjectPtr TWeakObjectPtr TSubclassOf',
    py: 'and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return self True try while with yield',
    ps1: 'begin break catch continue data do dynamicparam else elseif end exit filter finally for foreach function if in param process return switch throw trap try until while $true $false $null',
    js: 'async await break case catch class const continue default delete do else export false finally for function if import in instanceof let new null return switch this throw true try typeof undefined var void while yield',
  };
  CODE_KW.h = CODE_KW.hpp = CODE_KW.c = CODE_KW.cs = CODE_KW.cpp; CODE_KW.psm1 = CODE_KW.ps1;
  function codeTokens(lines, ext) {
    const kw = new Set((CODE_KW[ext] || '').split(' '));
    const hashCmt = ['py', 'ps1', 'psm1', 'ini'].includes(ext), slashCmt = !hashCmt && ext !== 'md' && ext !== 'txt';
    const blockOpen = slashCmt ? '/*' : ext === 'ps1' || ext === 'psm1' ? '<#' : null, blockClose = slashCmt ? '*/' : '#>';
    let inBlock = false;
    return lines.map((line) => {
      const out = [], tok = (cls, t) => out.push(cls ? h('i', { class: 'tk-' + cls }, t) : t);
      if (ext === 'ini') {
        const m = /^(\s*)([;#].*)$/.exec(line); if (m) { tok(null, m[1]); tok('c', m[2]); return out; }
        const s = /^(\s*)(\[.*\])\s*$/.exec(line); if (s) { tok(null, s[1]); tok('k', s[2]); return out; }
        const kv = /^([^=]+)(=)(.*)$/.exec(line); if (kv) { tok('f', kv[1]); tok(null, kv[2]); tok('s', kv[3]); return out; }
        tok(null, line); return out;
      }
      let i = 0;
      if (slashCmt && /^\s*#/.test(line) && (ext === 'cpp' || ext === 'h' || ext === 'hpp' || ext === 'c')) { tok('p', line); return out; }
      while (i < line.length) {
        if (inBlock) { const j = line.indexOf(blockClose, i); if (j < 0) { tok('c', line.slice(i)); i = line.length; } else { tok('c', line.slice(i, j + 2)); i = j + 2; inBlock = false; } continue; }
        const rest = line.slice(i);
        if (blockOpen && rest.startsWith(blockOpen)) { tok('c', blockOpen); i += 2; inBlock = true; continue; }
        if ((slashCmt && rest.startsWith('//')) || (hashCmt && rest[0] === '#')) { tok('c', rest); break; }
        const q = rest[0];
        if (q === '"' || q === "'" || q === '`') {
          let j = 1; while (j < rest.length && rest[j] !== q) j += rest[j] === '\\' ? 2 : 1;
          tok('s', rest.slice(0, j + 1)); i += j + 1; continue;
        }
        const num = /^(0x[0-9a-fA-F]+|\d+(\.\d+)?[fFuUlL]*)/.exec(rest);
        if (num && !/[\w$]/.test(line[i - 1] || '')) { tok('n', num[0]); i += num[0].length; continue; }
        const w = /^[$A-Za-z_][\w$]*/.exec(rest);
        if (w) {
          const word = w[0], next = rest.slice(word.length).trimStart()[0];
          tok(kw.has(word) || kw.has(word.toLowerCase()) && ext.startsWith('ps') ? 'k' : /^[AUFTEI][A-Z]/.test(word) && slashCmt ? 't' : next === '(' ? 'f' : null, word);
          i += word.length; continue;
        }
        const plain = /^[^"'`\w$\/#<]+|^./.exec(rest)[0]; tok(null, plain); i += plain.length;
      }
      return out;
    });
  }
  async function codeView(main, parts) {
    if (parts[0] === 'audits') return auditsView(main, parts.slice(1));
    const d = await api('GET', 'code' + (parts[0] ? '?id=' + encodeURIComponent(parts[0]) : ''));
    const sub = T('Der Quellcode des Projekts, so wie er beim jeweiligen Stand (Commit, Changelist) war.');
    const links = [cxLink('#/code/audits', 'shield', T('Audits'), T('Prüfungen des Codes mit ihren Funden'))];
    const upload = isAdmin() ? codeUploadCard(d.keep) : null;
    if (!d.current) {
      cxPut(main, header(T('Code'), sub, ...links), h('div', { class: 'empty' }, T('Noch kein Stand hochgeladen. Ein Agent oder ein Werkzeug lädt nach jedem Commit den Stand als Zip hoch.')), upload);
      return;
    }
    const cur = d.current;
    const readme = cur.files.find((f) => /^readme(\.[a-z]+)?$/i.test(f[0].split('/').pop()));
    let want = parts.slice(1).join('/');
    const lineAt = /&L(\d+)$/.exec(want);
    if (lineAt) want = want.slice(0, lineAt.index);
    const path = want || (readme ? readme[0] : cur.files[0][0]);
    const href = (p) => '#/code/' + cur.id + '/' + encodeURIComponent(p);
    const when = (x) => fmtDate(x.committed_at || x.created_at, true);
    const extOf = (p) => (p.match(/\.([a-z0-9]+)$/i) || ['', ''])[1].toLowerCase();
    const fileIc = (p) => h('span', { class: 'cx-fi cx-' + (extOf(p) || 'none') }, icon('file'));
    const root = { dirs: Object.create(null), files: [] };
    for (const [p, size] of cur.files) {
      const seg = p.split('/'); let node = root;
      seg.slice(0, -1).forEach((s) => { node = node.dirs[s] = node.dirs[s] || { dirs: Object.create(null), files: [] }; });
      node.files.push([seg[seg.length - 1], p, size]);
    }
    const count = (n) => n.files.length + Object.values(n.dirs).reduce((t, x) => t + count(x), 0);
    const tree = (node, prefix) => [
      Object.keys(node.dirs).sort((x, y) => x.localeCompare(y)).map((name) => {
        const full = prefix + name + '/';
        return h('details', { class: 'ctree-dir', open: want && path.startsWith(full) ? true : null },  // zu, ausser bei ausdrücklich gewählter Datei
          h('summary', {}, h('span', { class: 'cx-chev' }, icon('chevR')), h('span', { class: 'cx-fo' }, icon('folder')), h('span', { class: 'ctree-name' }, name), h('span', { class: 'ctree-n' }, count(node.dirs[name]))),
          h('div', { class: 'ctree-kids' }, tree(node.dirs[name], full)));
      }),
      node.files.sort((x, y) => x[0].localeCompare(y[0])).map(([name, p, size]) => h('a', { href: href(p), class: 'ctree-file' + (p === path ? ' on' : ''), title: p + ' · ' + fmtSize(size) }, fileIc(p), h('span', { class: 'ctree-name' }, name)))];
    const crumbs = path.split('/');
    const body = h('div', { class: 'cx-body' }, h('p', { class: 'loading small' }, T('Lädt …')));
    const status = h('div', { class: 'cx-status' });
    const pick = select(d.snapshots.map((x) => [x.id, x.commit_hash.slice(0, 10) + ' · ' + when(x)]), cur.id, { class: 'cx-pick', onchange: (e) => go('#/code/' + e.target.value) });
    cxPut(main,
      header(T('Code'), sub, ...links),
      h('div', { class: 'cx' },
        h('div', { class: 'cx-bar' },
          h('span', { class: 'cx-dots', 'aria-hidden': 'true' }, h('i', {}), h('i', {}), h('i', {})),
          h('div', { class: 'cx-commit' }, icon('git'), h('code', {}, cur.commit_hash.slice(0, 12)), h('span', { class: 'cx-msg', title: cur.message || '' }, cur.message || T('Stand ohne Nachricht'))),
          h('span', { class: 'cx-meta' }, when(cur) + ' · ' + cur.files.length + T(' Dateien') + ' · ' + fmtSize(cur.size)),
          d.snapshots.length > 1 ? pick : null,
          h('a', { class: 'cx-btn', href: 'api/code/' + cur.id + '/zip', download: '', title: T('Ganzen Stand als Zip') }, icon('dl'), h('span', {}, 'Zip')),
          isAdmin() ? h('button', { type: 'button', class: 'cx-btn', title: T('Diesen Stand löschen'), onclick: async () => { if (confirm(T('Diesen Code-Stand löschen?')) && await run(() => api('DELETE', 'code/' + cur.id), T('Gelöscht.'))) go('#/code'); } }, icon('trash')) : null),
        h('div', { class: 'cx-wrap' },
          h('nav', { class: 'cx-tree' }, h('div', { class: 'cx-tree-h' }, T('Dateien')), tree(root, '')),
          h('div', { class: 'cx-ed' },
            h('div', { class: 'cx-tabs' }, h('span', { class: 'cx-tab on' }, fileIc(path), crumbs[crumbs.length - 1])),
            h('div', { class: 'cx-crumbs' }, crumbs.map((c, i) => [i ? h('span', { class: 'cx-sep' }, '/') : null, h('span', { class: i === crumbs.length - 1 ? 'on' : '' }, c)])),
            body, status))),
      h('p', { class: 'muted small' }, T('Es bleiben die neusten ') + d.keep + T(' Stände; ältere löscht das Portal beim Hochladen.')),
      upload);
    try {
      const f = await api('GET', 'code/' + cur.id + '/file?path=' + encodeURIComponent(path));
      const ext = extOf(path);
      const st = (extra) => add(clear(status), [h('span', {}, icon('git'), cur.commit_hash.slice(0, 12)), h('span', { class: 'grow' }), extra, h('span', {}, CODE_LANG[ext] || (ext ? ext.toUpperCase() : T('Text'))), h('span', {}, 'UTF-8')]);
      if (f.text == null) { clear(body).append(h('p', { class: 'cx-note' }, f.binary ? T('Keine Textdatei – nur im Zip enthalten.') : T('Zu gross für die Anzeige – bitte im Zip ansehen.'))); st(h('span', {}, fmtSize(f.size))); return; }
      const lines = f.text.replace(/\r\n/g, '\n').split('\n');
      if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();
      const toks = lines.length <= 6000 ? codeTokens(lines, ext) : lines.map((l) => [l]);
      clear(body).append(h('pre', { class: 'cx-code' }, toks.map((t, i) => h('span', { id: 'L' + (i + 1) }, t, '\n'))));
      st([h('span', {}, lines.length + T(' Zeilen')), h('span', {}, fmtSize(f.size))]);
      const at = lineAt;
      const on = main.querySelector('.ctree-file.on');
      if (on) on.scrollIntoView({ block: 'nearest' });
      if (at) { const ln = document.getElementById('L' + at[1]); if (ln) { ln.classList.add('on'); ln.scrollIntoView({ block: 'center' }); } }
    } catch (ex) { clear(body).append(h('div', { class: 'error cx-note' }, ex.message)); }
  }
  function codeUploadCard(keep) {
    const file = h('input', { type: 'file', accept: '.zip,application/zip' });
    const commit = h('input', { type: 'text', maxlength: 40, placeholder: T('z. B. a1b2c3d oder 4711') });
    const msg = h('input', { type: 'text', maxlength: 500 });
    return h('details', { class: 'card cx-up' }, h('summary', {}, T('Stand hochladen')),
      h('p', { class: 'muted small' }, T('Zip mit dem Quellcode. Agenten laden mit einem Admin-Schlüssel hoch: '), h('code', {}, 'PUT api/code?commit=<id>&message=<text>'), T(' mit dem Zip als Inhalt.')),
      h('div', { class: 'gw-grid' }, field(T('Zip-Datei'), file), field(T('Kennung (Commit)'), commit), field(T('Nachricht'), msg)),
      h('div', { class: 'row' }, btn(T('Hochladen'), () => run(async () => {
        if (!file.files[0]) throw new Error(T('Bitte eine Zip-Datei wählen.'));
        const r = await api('PUT', 'code?commit=' + encodeURIComponent(commit.value.trim()) + '&message=' + encodeURIComponent(msg.value.trim()), undefined, { body: file.files[0], type: 'application/zip' });
        toast(T('Hochgeladen: ') + r.files + T(' Dateien'));
        go('#/code/' + r.id);
      }), 'primary'), h('span', { class: 'muted small' }, T('Höchstens ') + keep + T(' Stände bleiben.'))));
  }

  // ---------- Code › Audits: Prüfungen des Codes. Welche KI was prüft und wie oft, steht unter «Einstellungen».
  const AU_SEV = ['blocker', 'hoch', 'mittel', 'niedrig'];
  const AU_BUG_CLS = { behoben: 'good', geschlossen: 'good', duplikat: '', nicht_reproduzierbar: '', in_arbeit: 'warn', bestaetigt: 'hot', neu: 'hot' };
  const AU_TRIG = { manuell: T('Nur von Hand'), code: T('Bei neuem Code-Stand'), build: T('Bei neuem Build'), woche: T('Wöchentlich') };
  const auditsLink = () => cxLink('#/code/audits', 'shield', T('Audits'), T('Prüfungen des Codes mit ihren Funden'));
  const codeLink = () => cxLink('#/code', 'code', T('Quellcode'), T('Quellcode je Stand'));
  const auDate = (a) => (a.date ? fmtDate(a.date + 'T12:00:00Z', true) : fmtDate(a.created_at, true));
  function auBar(c) {
    const pct = c.total ? Math.round(100 * c.done / c.total) : 0;
    return h('div', { class: 'au-bar', title: c.done + ' / ' + c.total }, h('i', { style: 'width:' + pct + '%' }), h('span', {}, c.done + ' / ' + c.total + T(' erledigt')));
  }
  function auSevChips(c) {
    return h('div', { class: 'au-sevs' }, AU_SEV.filter((k) => c.by_severity[k]).map((k) => {
      const s = c.by_severity[k];
      return h('span', { class: 'au-sev', title: SEVERITY[k] + ': ' + s.open + T(' offen von ') + s.total }, h('span', { class: 'sev ' + k }), SEVERITY[k] + ' ', h('b', {}, s.open), h('small', {}, ' / ' + s.total));
    }));
  }
  async function auditRequest(check) {
    const r = await api('POST', 'audits/request', check ? { check } : {});
    const made = r.jobs.filter((j) => j.created).length;
    toast(made ? made + T(' KI-Auftrag/KI-Aufträge angelegt') : T('Es gibt schon einen offenen KI-Auftrag dafür.'));
    return r;
  }
  function auditHowTo() {
    return h('div', { class: 'card au-block' }, h('h2', {}, T('So holt ein Agent das Audit ab')),
      h('ol', { class: 'au-how' },
        h('li', {}, T('«Audit jetzt anfordern» oder ein Auslöser legt einen KI-Auftrag für die Rolle «pruefer» an, mit Anweisung, gewünschter KI und Code-Stand.')),
        h('li', {}, T('Der Prüfer-Agent holt ihn ab: '), h('code', {}, 'python tools/gildwerk.py claim --role pruefer'), T(' (oder POST api/jobs/claim mit der Rolle «pruefer»).')),
        h('li', {}, T('Er lädt den Stand (Zip-Link im KI-Auftrag), prüft nach der Anweisung und meldet das Ergebnis mit '), h('code', {}, 'POST api/audits'), T(' samt Auftragsnummer. Der KI-Auftrag wechselt dann auf «prüfen».'))));
  }
  async function auditsView(main, parts) {
    if (parts[0] === 'einstellungen') return auditSettingsView(main);
    if (parts[0]) return auditView(main, parts[0], parts[1]);
    const d = await api('GET', 'audits');
    const sub = T('Prüfungen des Codes durch KI-Agenten. Funde können auf Bugs verweisen; offen und erledigt richtet sich nach deren Status.');
    cxPut(main, header(T('Audits'), sub, codeLink(), cxLink('#/code/audits/einstellungen', 'gauge', T('Einstellungen'), T('Welche KI prüft was und wie oft')),
      isAdmin() ? btn(T('Audit jetzt anfordern'), () => run(async () => { await auditRequest(''); render(); }), 'primary') : null));
    const active = d.checks.filter((c) => c.active);
    main.append(h('div', { class: 'card au-block' }, h('div', { class: 'row' }, h('h2', {}, T('Eingerichtete Prüfungen')), h('span', { class: 'grow' }), h('a', { href: '#/code/audits/einstellungen' }, T('Bearbeiten →'))),
      active.length ? h('div', { class: 'au-checks' }, active.map((c) => h('div', { class: 'au-check' }, h('b', {}, c.name),
        h('span', { class: 'muted small' }, [T(d.providers[c.provider] || c.provider) + (c.model ? ' · ' + c.model : ''), AU_TRIG[c.trigger] || c.trigger, c.last_run ? T('zuletzt ') + fmtDate(c.last_run, true) : null].filter(Boolean).join(' · ')),
        isAdmin() ? btn(T('Anfordern'), () => run(() => auditRequest(c.id)), 'small') : null)))
        : h('p', { class: 'muted small' }, T('Noch keine Prüfung eingerichtet. Unter «Einstellungen» festlegen, welche KI was prüft und wie oft.'))));
    if (!d.audits.length) main.append(h('div', { class: 'empty' }, T('Noch kein Audit gemeldet.')));
    else main.append(h('div', { class: 'au-list' }, d.audits.map((a) => h('a', { class: 'card au-card', href: '#/code/audits/' + encodeURIComponent(a.slug) },
      h('div', { class: 'au-top' },
        h('span', { class: 'au-ico' }, icon('shield')),
        h('div', { class: 'grow' }, h('b', { class: 'au-title' }, a.title),
          h('div', { class: 'au-meta' }, auDate(a), a.commit ? [T(' · Stand '), h('code', {}, a.commit.slice(0, 12))] : null, a.reviewers.length ? T(' · geprüft von ') + a.reviewers.join(', ') : null)),
        h('div', { class: 'au-num' }, h('b', {}, a.counts.open), h('span', {}, T('offen')))),
      auSevChips(a.counts), auBar(a.counts)))));
    main.append(auditHowTo());
  }
  async function auditSettingsView(main) {
    const d = await api('GET', 'audits/settings');
    const admin = isAdmin();
    const provs = Object.entries(d.providers).map(([k, v]) => [k, T(v)]);
    const kinds = Object.entries(d.kinds).map(([k, v]) => [k, T(v.label)]);
    const trigs = Object.entries(d.triggers).map(([k, v]) => [k, T(v)]);
    const list = h('div', { class: 'stack' });
    const items = [];
    const addCard = (c) => {
      const name = h('input', { type: 'text', maxlength: 80, value: c.name || '', disabled: !admin });
      const kind = select(kinds, c.kind || 'eigene', { disabled: !admin });
      const prov = select(provs, c.provider || 'claude-code', { disabled: !admin });
      const model = h('input', { type: 'text', maxlength: 80, value: c.model || '', placeholder: T('z. B. Modellname, leer = Standard'), disabled: !admin });
      const trig = select(trigs, c.trigger || 'manuell', { disabled: !admin });
      const paths = h('input', { type: 'text', maxlength: 300, value: c.paths || '', placeholder: T('leer = ganzer Stand, z. B. Source/Netz'), disabled: !admin });
      const active = h('input', { type: 'checkbox', checked: c.active !== false, disabled: !admin });
      const prompt = h('textarea', { rows: 6, maxlength: 8000, disabled: !admin }, c.prompt || (d.kinds[c.kind] || d.kinds.eigene).prompt);
      let lastKind = kind.value;
      kind.addEventListener('change', () => {
        if (!prompt.value.trim() || prompt.value === d.kinds[lastKind].prompt) prompt.value = d.kinds[kind.value].prompt;
        if (!name.value.trim() || name.value === T(d.kinds[lastKind].label)) name.value = T(d.kinds[kind.value].label);
        lastKind = kind.value;
      });
      const card = h('div', { class: 'card au-set' },
        h('div', { class: 'row' }, h('b', {}, c.name || T('Neue Prüfung')), c.id ? h('code', { class: 'muted small' }, c.id) : null, h('span', { class: 'grow' }),
          h('label', { class: 'au-on' }, active, T('aktiv')),
          admin && c.id ? btn(T('Jetzt anfordern'), () => run(() => auditRequest(c.id)), 'small') : null,
          admin ? btn(T('Entfernen'), () => { card.remove(); items.splice(items.indexOf(entry), 1); }, 'ghost small') : null),
        h('div', { class: 'gw-grid' }, field(T('Name'), name), field(T('Art'), kind), field(T('KI-Anbieter'), prov), field(T('Modell'), model), field(T('Häufigkeit'), trig)),
        field(T('Bereich'), paths, T('Ordner oder Dateien, auf die sich die Prüfung beschränkt.')),
        field(T('Anweisung an die KI'), prompt, admin ? h('a', { href: '#', onclick: (e) => { e.preventDefault(); prompt.value = d.kinds[kind.value].prompt; } }, T('Vorlage der Art einsetzen')) : null),
        c.last_run ? h('p', { class: 'muted small' }, T('Zuletzt angefordert: ') + fmtDate(c.last_run) + (c.last_job ? ' · ' : ''), c.last_job ? h('a', { href: '#/auftraege/' + c.last_job }, T('KI-Auftrag #') + c.last_job) : null) : null);
      const entry = { card, get: () => ({ id: c.id || '', name: name.value.trim(), kind: kind.value, provider: prov.value, model: model.value.trim(), trigger: trig.value, paths: paths.value.trim(), active: active.checked, prompt: prompt.value }) };
      items.push(entry);
      list.append(card);
    };
    d.checks.forEach(addCard);
    const newKind = select(kinds, 'sicherheit');
    const agents = gwReal(d.agents).length ? gwReal(d.agents).map((a) => a.name + ' (' + (d.providers[a.provider] || a.provider) + (a.model ? ' · ' + a.model : '') + ')').join(', ') : T('keiner – unter «Agenten und Rollen» einen Agenten mit Rolle «pruefer» anlegen');
    cxPut(main,
      header(T('Audit-Einstellungen'), T('Welche Prüfungen es gibt, welche KI sie macht, was sie prüft und wie oft. Gilt für dieses Projekt.'), auditsLink(), codeLink()),
      h('div', { class: 'card au-block small' }, h('div', {}, h('b', {}, T('Prüfer-Agenten: ')), agents),
        h('div', { class: 'muted' }, T('Ein KI-Auftrag geht an den aktiven Prüfer-Agenten mit passendem Anbieter; abholen kann ihn jeder Agent mit Rolle «pruefer».'))),
      list,
      d.checks.length ? null : h('p', { class: 'muted small' }, T('Noch keine Prüfung. Art wählen und hinzufügen.')),
      admin ? h('div', { class: 'row au-actions' }, newKind, btn(T('Prüfung hinzufügen'), () => { const k = newKind.value; addCard({ kind: k, name: T(d.kinds[k].label), prompt: d.kinds[k].prompt, provider: 'claude-code', trigger: 'manuell', active: true }); }),
        h('span', { class: 'grow' }),
        btn(T('Speichern'), () => run(async () => { await api('PATCH', 'audits/settings', { checks: items.map((x) => x.get()) }); render(); }, T('Gespeichert.')), 'primary')) : null,
      auditHowTo());
  }
  async function auditView(main, slug, focus) {
    const a = await api('GET', 'audits/' + encodeURIComponent(slug));
    const c = a.counts;
    const filt = { state: 'alle', sev: '' };
    const tbody = h('tbody', {});
    const countEl = h('span', { class: 'muted small' });
    const where = (f) => (!f.file ? null : a.snapshot ? h('a', { class: 'small', href: '#/code/' + a.snapshot + '/' + encodeURIComponent(f.file) + (f.line ? '&L' + f.line : '') }, f.file + (f.line ? ':' + f.line : ''))
      : h('code', { class: 'small' }, f.file + (f.line ? ':' + f.line : '')));
    const draw = () => {
      const list = a.findings.filter((f) => (filt.state === 'alle' || (filt.state === 'offen') === !f.done) && (!filt.sev || f.severity === filt.sev));
      countEl.textContent = list.length + ' / ' + a.findings.length;
      clear(tbody).append(...list.map((f) => {
        const st = f.bug_status, open = !f.done;
        const bugCell = f.bug ? h('a', { class: 'au-bug', href: '#/bugs/' + f.bug, title: f.bug_title || '' }, '#' + f.bug) : h('span', { class: 'muted' }, '–');
        return h('tr', { id: 'fund-' + f.id, class: (open ? '' : 'au-done') + (focus && focus === f.id ? ' au-focus' : '') },
          h('td', { class: 'au-id' }, h('code', {}, f.id)),
          h('td', {}, h('span', { class: 'sev ' + f.severity }), SEVERITY[f.severity] || f.severity),
          h('td', { class: 'au-what' },
            f.summary ? h('details', {}, h('summary', {}, f.title), h('div', { class: 'au-sum' }, rich(f.summary))) : h('span', {}, f.title),
            h('div', { class: 'muted small' }, [f.area, f.phase].filter(Boolean).join(' · ')), where(f)),
          h('td', {}, bugCell),
          h('td', {}, st ? badge(BUG_STATUS[st] || st, AU_BUG_CLS[st] || '') : open ? badge(T('offen'), 'hot') : badge(T('erledigt'), 'good')));
      }));
    };
    const chip = (label, on, set) => h('button', { type: 'button', class: 'au-chip' + (on ? ' on' : ''), onclick: (e) => { set(); e.currentTarget.parentNode.querySelectorAll('.au-chip').forEach((b) => b.classList.remove('on')); e.currentTarget.classList.add('on'); draw(); } }, label);
    const head = [auDate(a), a.commit ? [T(' · geprüfter Stand '), h('code', {}, a.commit)] : null, a.reviewers.length ? T(' · geprüft von ') + a.reviewers.join(', ') : null,
      a.job ? [' · ', h('a', { href: '#/auftraege/' + a.job }, T('KI-Auftrag #') + a.job)] : null];
    cxPut(main,
      header(a.title, null, auditsLink(), codeLink(), isAdmin() ? btn(T('Entfernen'), async () => { if (confirm(T('Dieses Audit aus dem Portal entfernen? Die Bugs bleiben.')) && await run(() => api('DELETE', 'audits/' + a.id), T('Entfernt.'))) go('#/code/audits'); }, 'ghost') : null),
      h('p', { class: 'au-sub' }, head),
      h('div', { class: 'au-stats' },
        h('div', { class: 'card au-stat' }, h('b', {}, c.total), h('span', {}, T('Funde'))),
        h('div', { class: 'card au-stat' }, h('b', { class: 'hot' }, c.open), h('span', {}, T('offen'))),
        h('div', { class: 'card au-stat' }, h('b', { class: 'good' }, c.done), h('span', {}, T('erledigt'))),
        h('div', { class: 'card au-stat au-wide' }, auSevChips(c), auBar(c))),
      a.summary || a.task || a.report ? h('div', { class: 'card au-block' }, h('h2', {}, T('Zusammenfassung')), a.summary ? rich(a.summary) : null,
        a.task || a.report ? h('div', { class: 'au-refs' },
          a.task ? h('a', { href: '#/aufgaben', title: T('Aufgabe «') + a.task + '»' }, icon('check'), ' ' + T('Entscheid zur Reihenfolge (Aufgabe «') + a.task + '»)') : null,
          a.report ? h('span', { class: 'muted small' }, icon('file'), ' ' + T('Bericht: '), h('code', {}, a.report)) : null) : null) : null,
      a.phases.length ? h('div', { class: 'card au-block' }, h('h2', {}, T('Phasen')),
        h('ol', { class: 'au-phases' }, a.phases.map((p) => {
          const n = (a.findings || []).filter((f) => p.name && (f.phase || '').startsWith(p.name)).length;
          return h('li', {},
            h('div', { class: 'au-ph-h' }, h('b', {}, p.name), p.time ? h('span', { class: 'muted small' }, p.time) : null, h('span', { class: 'au-ph-n' }, n + (n === 1 ? T(' Fund') : T(' Funde')))),
            p.text ? h('div', { class: 'small' }, inline(p.text)) : null);
        }))) : null,
      h('div', { class: 'card au-block' },
        h('div', { class: 'row' }, h('h2', {}, T('Funde')), h('span', { class: 'grow' }), countEl),
        a.bugs_visible ? null : h('p', { class: 'muted small' }, T('Den Status der einzelnen Bugs sehen nur Konten mit Zugang zur Seite «Bugs».')),
        a.findings.length ? [
          h('div', { class: 'row au-filter' },
            h('div', { class: 'au-chips' }, chip(T('Alle'), true, () => { filt.state = 'alle'; }), chip(T('Offen'), false, () => { filt.state = 'offen'; }), chip(T('Erledigt'), false, () => { filt.state = 'erledigt'; })),
            h('div', { class: 'au-chips' }, chip(T('Jede Schwere'), true, () => { filt.sev = ''; }), ...AU_SEV.filter((k) => c.by_severity[k]).map((k) => chip(SEVERITY[k], false, () => { filt.sev = k; })))),
          h('div', { class: 'au-tablewrap' }, h('table', { class: 'list au-table' },
            h('thead', {}, h('tr', {}, h('th', {}, T('Fund')), h('th', {}, T('Schwere')), h('th', {}, T('Was')), h('th', {}, T('Bug')), h('th', {}, T('Status')))), tbody))]
          : h('p', { class: 'muted' }, T('Keine Funde – die Prüfung hat nichts beanstandet.'))));
    draw();
    if (focus) setTimeout(() => { const row = document.getElementById('fund-' + focus); if (row) { const det = row.querySelector('details'); if (det) det.open = true; row.scrollIntoView({ block: 'center' }); } }, 60);
  }

  // ---------- Testrechner live: was auf einem Testrechner gerade läuft und wie schnell (alle 10 s neu, solange die Seite offen ist).
  const TR_LABEL = { laeuft: T('Läuft'), fertig: T('Fertig'), fehler: T('Fehler'), abgebrochen: T('Abgebrochen'), still: T('Keine Meldung') };
  const TR_PILL = { laeuft: 'good', fertig: 'cy', fehler: 'bad', abgebrochen: 'warn', still: 'warn' };
  let trTimer = null;
  const trSec = (iso) => { const t = Date.parse(iso); return isNaN(t) ? null : t / 1000; };
  const trDur = (s) => {
    if (s == null || !isFinite(s)) return '–';
    s = Math.max(0, Math.round(s));
    const hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60;
    return (hh ? hh + ':' + String(mm).padStart(2, '0') : mm) + ':' + String(ss).padStart(2, '0');
  };
  const trNum = (v, dec = 0) => (v == null ? '–' : Number(v).toLocaleString(k9Lang.locale, { minimumFractionDigits: dec, maximumFractionDigits: dec }));
  async function testrigView(main) {
    const route = location.hash;
    const card = h('section', { class: 'card tr-card' }, h('p', { class: 'muted small' }, T('Lädt …')));
    cxPut(main, header(T('Testrechner'), T('Was auf dem Testrechner gerade läuft: Lauf, Dauer, Bilder pro Sekunde, Einheiten und Fehler.'), h('a', { class: 'btn', href: '#/test' }, T('Testplan'))),
      card,
      h('details', { class: 'card tr-how' }, h('summary', {}, T('So meldet ein Testrechner')),
        h('p', { class: 'small' }, T('Ein Werkzeug oder Agent auf dem Testrechner meldet mit einem Admin-Schlüssel (Kopfzeile X-Api-Key):')),
        h('pre', { class: 'tr-code' }, 'POST api/testrechner/lauf   {"name": "lauf-42", "status": "laeuft", "paket": "7", "rechner": "Testrechner 1",\n' +
          '                             "optionen": "-map=Wald", "soll_s": 900, "fehler": {"error": 0}, "werte": {"Speicher MB": 2100}}\n' +
          'POST api/testrechner/probe  {"name": "lauf-42", "proben": [{"t": 12, "fps": 58.5, "einheiten": 140, "haenger": 0}]}\n' +
          'POST api/testrechner/lauf   {"name": "lauf-42", "status": "fertig", "dauer_s": 905, "ergebnis": "ohne Absturz"}')));
    clearInterval(trTimer);
    const tick = async () => {
      if (location.hash !== route || !document.body.contains(card)) { clearInterval(trTimer); return; }
      if (document.visibilityState !== 'visible') return;
      try { trRender(card, await api('GET', 'testrechner')); }
      catch (e) { cxPut(card, h('p', { class: 'muted small' }, T('Testrechner: keine Daten') + ' (' + (e.message || e) + ')')); }
    };
    await tick();
    trTimer = setInterval(tick, 10000);
  }
  function trGraph(samples, live) {
    const pts = (samples || []).filter((p) => p[1] != null);
    if (pts.length < 2) return h('div', { class: 'tr-graph empty' }, h('span', { class: 'muted small' }, live ? T('Messwerte erscheinen, sobald Bilder/s gemeldet werden …') : T('Keine Messwerte zu diesem Lauf.')));
    const W = 600, H = 140, t0 = pts[0][0] ?? 0, t1 = pts[pts.length - 1][0] ?? pts.length;
    const top = Math.max(60, ...pts.map((p) => p[1])) * 1.1, span = Math.max(1, t1 - t0);
    const x = (p, i) => ((p[0] ?? i) - t0) / span * W, y = (v) => H - (v / top) * H;
    const line = pts.map((p, i) => x(p, i).toFixed(1) + ',' + y(p[1]).toFixed(1)).join(' ');
    const g60 = y(60), g30 = y(30);
    const svg = sv('svg', { viewBox: '0 0 ' + W + ' ' + H, preserveAspectRatio: 'none', 'aria-hidden': 'true' });
    svg.append(sv('line', { class: 'tr-guide', x1: 0, x2: W, y1: g60.toFixed(1), y2: g60.toFixed(1) }), sv('line', { class: 'tr-guide low', x1: 0, x2: W, y1: g30.toFixed(1), y2: g30.toFixed(1) }),
      sv('polygon', { class: 'tr-area', points: '0,' + H + ' ' + line + ' ' + W + ',' + H }), sv('polyline', { class: 'tr-line', points: line }));
    return h('div', { class: 'tr-graph' }, svg, h('span', { class: 'tr-gl', style: 'top:' + (g60 / H * 100) + '%' }, '60'), h('span', { class: 'tr-gl low', style: 'top:' + (g30 / H * 100) + '%' }, '30'),
      h('span', { class: 'tr-gx' }, trDur(t0)), h('span', { class: 'tr-gx r' }, trDur(t1)));
  }
  function trRender(card, d) {
    const runs = d.runs || [], nowS = trSec(d.now) || Date.now() / 1000;
    const histOpen = !!card.querySelector('.tr-hist[open]');
    if (!runs.length) {
      cxPut(card, h('div', { class: 'tr-top' }, h('span', { class: 'tr-dot' }), h('b', {}, T('Testrechner')), h('span', { class: 'pill' }, h('i'), T('Bereit'))),
        h('p', { class: 'muted small' }, T('Noch kein Testlauf gemeldet. Sobald ein Testrechner etwas startet, erscheint er hier mit Bildern pro Sekunde, Einheiten und Fehlern.')));
      return;
    }
    const cur = runs[0], live = cur.status === 'laeuft';
    const quiet = live && nowS - (trSec(cur.updated_at) || nowS) > 150;
    const st = quiet ? 'still' : cur.status;
    const startS = trSec(cur.started_at) || nowS;
    const elapsed = live ? nowS - startS : (cur.dauer_s ?? (trSec(cur.updated_at) || nowS) - startS);
    const soll = cur.soll_s || null;
    const pct = soll ? Math.min(100, elapsed / soll * 100) : (live ? null : 100);
    const fps = cur.fps, f = cur.fehler || {};
    const errs = Object.entries(f).filter(([k]) => !/^warn/.test(k)).reduce((t, [, v]) => t + (v || 0), 0);
    const tile = (k, v, sub, cls) => h('div', { class: 'tr-k' + (cls ? ' ' + cls : '') }, h('span', { class: 'tr-kl' }, k), h('b', {}, v), sub ? h('small', {}, sub) : null);
    const fpsCls = (v) => (v == null ? '' : v >= 55 ? 'good' : v >= 30 ? 'warn' : 'bad');
    cxPut(card, 
      h('div', { class: 'tr-top' },
        h('span', { class: 'tr-dot' + (live && !quiet ? ' on' : '') }), h('b', {}, T('Testrechner')), h('span', { class: 'muted small' }, cur.rechner || ''),
        h('span', { class: 'pill ' + (TR_PILL[st] || '') }, h('i'), TR_LABEL[st] || st)),
      h('div', { class: 'tr-run' },
        h('div', { class: 'tr-name' }, h('b', {}, cur.name), cur.paket ? badge(T('Paket ') + cur.paket) : null, cur.karte ? badge(cur.karte) : null, cur.build ? badge(T('Build ') + cur.build) : null),
        cur.optionen ? h('code', { class: 'tr-opt' }, cur.optionen) : null,
        h('div', { class: 'tr-bar' + (pct == null ? ' busy' : '') + (st === 'fehler' ? ' bad' : '') }, h('i', { style: pct == null ? '' : 'width:' + pct.toFixed(1) + '%' })),
        h('div', { class: 'tr-time muted small' }, h('span', {}, (live ? T('Läuft seit ') : T('Dauer ')) + trDur(elapsed) + (soll ? T(' von ') + trDur(soll) : '')),
          h('span', {}, quiet ? T('Letzte Meldung vor ') + trDur(nowS - trSec(cur.updated_at)) : cur.ergebnis ? T('Ergebnis: ') + cur.ergebnis : '')),
        cur.hinweis ? h('div', { class: 'small' }, cur.hinweis) : null),
      h('div', { class: 'tr-kpis' },
        tile(T('Bilder/s'), trNum(fps && fps.last), live ? T('jetzt') : T('zuletzt'), fpsCls(fps && fps.last)),
        tile(T('Mittel'), trNum(fps && fps.avg, 1), fps ? T('Tiefst ') + trNum(fps.min) + T(' · Höchst ') + trNum(fps.max) : T('noch keine Messung'), fpsCls(fps && fps.avg)),
        tile(T('Einheiten'), trNum(cur.units && cur.units.last), cur.units ? T('höchstens ') + trNum(cur.units.max) : ''),
        tile(T('Fehler'), String(errs), Object.keys(f).length ? Object.entries(f).filter(([, v]) => v).map(([k, v]) => v + ' ' + k).join(' · ') || T('keine') : T('keine gemeldet'), errs ? 'bad' : ''),
        Object.entries(cur.werte || {}).map(([k, v]) => tile(k, trNum(v, v != null && v % 1 ? 1 : 0)))),
      trGraph(cur.samples, live),
      runs.length > 1 ? h('details', { class: 'tr-hist', open: histOpen || null }, h('summary', {}, T('Frühere Läufe') + ' (' + (runs.length - 1) + ')'),
        h('div', { class: 'tr-list' }, runs.slice(1).map((r) => h('div', { class: 'tr-row' },
          h('span', { class: 'tr-rn' }, h('b', {}, r.name), h('small', { class: 'muted' }, [r.paket ? T('Paket ') + r.paket : '', fmtDate(r.started_at)].filter(Boolean).join(' · '))),
          h('span', { class: 'tr-rv' }, r.fps ? 'Ø ' + trNum(r.fps.avg, 1) + T(' B/s') : '–'),
          h('span', { class: 'tr-rv' }, trDur(r.dauer_s)),
          h('span', { class: 'pill ' + (TR_PILL[r.status] || '') }, h('i'), TR_LABEL[r.status] || r.status))))) : null);
  }
  Object.assign(VIEWS, { code: codeView, testrechner: testrigView });
  // </gw-entwicklung:view>

  // <gw-oberflaeche-block>
  // ------------------------------------------------------------ Oberfläche: Seitenleiste, Kopfzeile, Agenten-Menü, Handy, Figur
  // Seitenleiste in den Gruppen Projekt / Rückmeldungen / Geschichte / Entwicklung / Leute (siehe NAV). Agenten, Auftragsbrett,
  // Anbindung und Projekte stehen oben rechts im Menü «Agenten», das Konto hinter dem eigenen Bild oben rechts.
  // Audits und Testrechner sind Reiter (Code | Audits, Testplan | A.I Testspieler | Testrechner) unter der Kopfzeile.
  const GW_AGENTS = [['agenten', T('Agenten und Rollen'), 'spark', T('Wer mitarbeitet und in welcher Rolle')],
    ['auftraege', T('KI-Aufträge'), 'check', T('Arbeitspakete für die KI-Agenten und ihr Stand')],
    ['anbindung', T('Anbindung'), 'box', T('Agenten und Werkzeuge mit dem Portal verbinden')],
    ['projekte', T('Projekte'), 'globe', T('Projekte anlegen und wechseln')],
    ['sperren', T('Sperren & Zuständigkeiten'), 'lock', T('Wer gerade Editor, Paketbau oder Blender benutzt; wem welcher Bereich gehört')]];
  // Seiten ohne eigenen Eintrag in der Seitenleiste: für den Titel oben, die Hervorhebung und das Blatt «Mehr» am Handy
  const NAV_MORE = [[T('Agenten'), GW_AGENTS.map(([k, l, i]) => [k, l, i])], [T('Konto'), [['konto', T('Konto'), 'user']]],
    ['', [['code/audits', T('Audits'), 'shield'], ['testrechner', T('Testrechner'), 'cpu'], ['team/rollen', T('Rollen & Rechte'), 'lock']]]];
  const GW_ALIAS = { testrechner: 'test', konto: '', agenten: '', auftraege: '', anbindung: '', projekte: '', sperren: '' };
  const GW_TABS = [
    [['code', 'code/audits'], [['code', T('Code'), 'code'], ['code/audits', T('Audits'), 'shield']]],
    [['test', 'kitest', 'testrechner'], [['test', T('Testplan'), 'flask'], ['kitest', T('A.I Testspieler'), 'spark'], ['testrechner', T('Testrechner'), 'cpu']]],
  ];
  Object.assign(ICONS, {
    sun: 'M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4',
    moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
    bot: 'M12 3v3M7 8h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3zM9.5 13.5h.01M14.5 13.5h.01M9.5 17h5M2 13v2M22 13v2',
  });
  ['code', 'shield', 'cpu'].forEach((k) => { if (!ICONS[k]) ICONS[k] = ICONS.box; });
  function gwMatch(path, lists) {
    let best = null;
    for (const [, items] of lists) for (const it of items) if (it[0] && (path === it[0] || path.startsWith(it[0] + '/')) && (!best || it[0].length > best[0].length)) best = it;
    return best;
  }
  function gwTitle(path) {
    if (!path) return T('Übersicht');
    const it = gwMatch(path, [...NAV, ...NAV_MORE]);
    return it ? it[1] : '';
  }
  // Brotkrumen oben links: Name des Projekts (oder des Portals) / Seite
  function gwHome() {
    const p = proj.list && proj.list.find((x) => x.slug === proj.cur);
    return (p && p.name) || brand.name;
  }
  // Akzentfarbe aus den Einstellungen: --brand für beide Designs, dazu eine lesbare Schriftfarbe darauf (--brand-on).
  function gwBrandColors() {
    const root = document.documentElement.style;
    root.removeProperty('--accent');
    const m = /^#([0-9a-f]{6})$/i.exec(brand.accent || '');
    if (!m) { root.removeProperty('--brand'); root.removeProperty('--brand-on'); }
    else {
      const n = parseInt(m[1], 16), lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
      const lum = 0.2126 * lin(n >> 16) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
      root.setProperty('--brand', brand.accent);
      root.setProperty('--brand-on', lum > 0.179 ? '#14110c' : '#ffffff');  // <gw-feinschliff:on>
    }
    const meta = (name, value) => { const el = document.querySelector('meta[name="' + name + '"]'); if (el) el.setAttribute('content', value); };
    meta('apple-mobile-web-app-title', brand.name);
    meta('theme-color', window.k9Theme && window.k9Theme.current() === 'light' ? '#eef1f5' : '#111214');
    const touch = document.querySelector('link[rel="apple-touch-icon"]');
    if (touch) touch.href = brand.logo ? 'api/logo?v=' + encodeURIComponent(brand.logo) : 'apple-touch-icon.png';
  }

  // ---------- Hell/Dunkel-Knopf oben rechts (Sonne/Mond); schaltet ohne Übergänge um
  function gwThemeFlip() {
    document.documentElement.classList.add('k9-swap');
    window.k9Theme.toggle();
    setTimeout(() => document.documentElement.classList.remove('k9-swap'), 80);
    const light = window.k9Theme.current() === 'light', tip = light ? T('Dunkles Design') : T('Helles Design');
    document.querySelectorAll('.tb-theme').forEach((x) => { clear(x).append(icon(light ? 'moon' : 'sun')); x.title = tip; x.setAttribute('aria-label', tip); });
    document.querySelectorAll('button.theme:not(.lang)').forEach((x) => { x.textContent = light ? T('☾ Dunkel') : T('☀ Hell'); });
    document.querySelectorAll('.gw-themeseg button').forEach((x) => x.classList.toggle('on', x.dataset.t === window.k9Theme.current()));
    gwBrandColors();
  }
  function themeIcon() {
    const light = window.k9Theme.current() === 'light', tip = light ? T('Dunkles Design') : T('Helles Design');
    return h('button', { type: 'button', class: 'tb-ic tb-theme', title: tip, 'aria-label': tip, onclick: gwThemeFlip }, icon(light ? 'moon' : 'sun'));
  }

  // ---------- Menü «Agenten» oben rechts: nur die Seiten, die das Konto sehen darf
  function agentsMenu(path) {
    const items = GW_AGENTS.filter(([k]) => can(k));
    if (!items.length) return null;
    const cur = gwMatch(path || '', [['', GW_AGENTS]]);
    const b = h('button', { type: 'button', class: 'tb-ic tb-agbtn' + (cur ? ' on' : ''), title: T('Agenten'), 'aria-label': T('Agenten'), 'aria-haspopup': 'menu', 'aria-expanded': 'false' },
      icon('bot'), h('em', { id: 'agdot', style: gwPulsCache && gwPulsCache.agents ? '' : 'display:none' }));
    b.onclick = () => {
      const old = document.getElementById('agpop');
      if (old) { old.remove(); b.setAttribute('aria-expanded', 'false'); return; }
      const st = h('div', { class: 'ag-state' }, gwAgentState());
      const pop = h('div', { class: 'pop ag-pop', id: 'agpop', role: 'menu' },
        h('div', { class: 'pop-h' }, h('b', {}, T('Agenten'))),
        h('ul', { class: 'ag-list' }, items.map(([k, label, ic, hint]) => h('li', {}, h('a', { href: '#/' + k, role: 'menuitem', class: cur && cur[0] === k ? 'on' : '', onclick: () => pop.remove() },
          h('span', { class: 'ag-ic' }, icon(ic)), h('span', {}, h('b', {}, label), h('small', {}, hint)))))),
        gwTeamLine() /* <gw-teamagenten:menu> */, st);
      b.parentNode.append(pop);
      b.setAttribute('aria-expanded', 'true');
      gwPuls().then(() => { if (st.isConnected) clear(st).append(...gwAgentState()); });
      const off = (e) => { if (!pop.contains(e.target) && !b.contains(e.target)) { pop.remove(); b.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', off); } };
      document.addEventListener('pointerdown', off);
      pop.addEventListener('keydown', (e) => { if (e.key === 'Escape') { pop.remove(); b.focus(); } });
    };
    return h('span', { class: 'tb-ag' }, b);
  }
  function gwAgentState() {
    const p = gwPulsCache;
    if (!p) return [h('i'), T('Stand wird geladen …')];
    const parts = [p.agents ? (p.agents === 1 ? T('1 Agent verbunden') : p.agents + T(' Agenten verbunden')) : T('Gerade ist kein Agent verbunden'),
      p.jobs ? (p.jobs === 1 ? T('1 KI-Auftrag in Arbeit') : p.jobs + T(' KI-Aufträge in Arbeit')) : ''].filter(Boolean);
    return [h('i', { class: p.agents || p.jobs ? 'on' : '' }), parts.join(' · ')];
  }

  // ---------- Reiter unter der Kopfzeile (Code | Audits, Testplan | A.I Testspieler | Testrechner)
  function gwSubTabs(path) {
    const first = path.split('/')[0];
    const grp = GW_TABS.find(([keys]) => keys.some((k) => path === k || path.startsWith(k + '/')) || keys.includes(first));
    if (!grp) return null;
    const items = grp[1].filter(([k]) => can(k));
    if (items.length < 2) return null;
    const on = gwMatch(path, [['', items]]);
    return h('nav', { class: 'gw-tabs', 'aria-label': T('Unterseiten') }, items.map(([k, label, ic]) =>
      h('a', { href: '#/' + k, class: 'gw-tab' + (on && on[0] === k ? ' on' : ''), 'aria-current': on && on[0] === k ? 'page' : null }, icon(ic), h('span', {}, label))));
  }

  // ---------- Konto: Sprache, Hell/Dunkel, Abmelden
  function gwPrefsCard() {
    const seg = (cls, opts, cur, pick) => h('div', { class: 'seg ' + cls }, opts.map(([v, label]) =>
      h('button', { type: 'button', class: v === cur ? 'on' : '', 'data-t': v, onclick: () => pick(v) }, label)));
    return h('div', { class: 'card gw-prefs stack', style: 'margin-top:16px' }, h('h2', {}, T('Darstellung und Sitzung')),
      h('div', { class: 'gw-pref' }, h('span', {}, T('Sprache')), seg('gw-langseg', k9Lang.all, k9Lang.current, (l) => k9Lang.set(l))),
      h('div', { class: 'gw-pref' }, h('span', {}, T('Design')), seg('gw-themeseg', [['light', T('Hell')], ['dark', T('Dunkel')]], window.k9Theme.current(), (t) => { if (t !== window.k9Theme.current()) gwThemeFlip(); })),
      h('div', { class: 'gw-pref' }, h('span', {}, T('Hilfe')), h('div', { class: 'row' }, btn(T('Hilfe zu dieser Seite'), gwHelpOpen),
        h('a', { class: 'btn ghost', href: gwWikiBase() + '/' + ((window.k9Lang && k9Lang.current === 'en') ? 'en' : 'de') + '/index.html', target: '_blank', rel: 'noopener' }, T('Wiki öffnen')))),  // <gw-wiki>
      h('div', { class: 'gw-pref' }, h('span', {}, T('Sitzung')), h('div', { class: 'row' }, btn(T('Abmelden'), logout))),
      credit());
  }
  const gwAccountView = VIEWS.konto;
  VIEWS.konto = async (main, parts) => { await gwAccountView(main, parts); if (state.user) main.append(gwPrefsCard()); };

  // ---------- Titel setzen sich beim Seitenwechsel kurz aus Zeichen zusammen; Inhalt erscheint gestaffelt (nicht bei «weniger Bewegung»)
  const k9Calm = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const K9_GLYPHS = '▓▒░█#%&*+=-/<>_:.';
  function k9Scramble(el) {
    if (el.dataset.scr || k9Calm() || el.children.length) return;
    el.dataset.scr = '1';
    const text = el.textContent, len = text.length, t0 = performance.now(), dur = Math.min(700, 260 + len * 22);
    if (!len) return;
    const frame = (now) => {
      if (!el.isConnected) return;
      const p = Math.min(1, (now - t0) / dur);
      if (p >= 1) { el.textContent = text; return; }
      const done = Math.floor(p * len);
      let out = text.slice(0, done);
      for (let i = done; i < len; i++) out += text[i] === ' ' ? ' ' : K9_GLYPHS[(Math.random() * K9_GLYPHS.length) | 0];
      el.textContent = out;
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  let k9LastMain = null;
  new MutationObserver(() => {
    const m = document.querySelector('.main');
    if (m && m !== k9LastMain) { k9LastMain = m; m.classList.add('k9-in'); setTimeout(() => m.classList.remove('k9-in'), 900); }
    if (m && m.classList.contains('k9-in')) m.querySelectorAll('.head h1:not([data-scr])').forEach(k9Scramble);
  }).observe($app, { childList: true, subtree: true });

  // ---------- Partikel-Figur unten in der Seitenleiste (WebGL, ohne Bibliothek): eine gesichtslose Büste aus Staub,
  // die zeigt, was das Portal gerade tut. Abschaltbar unter Team → Erscheinungsbild.
  //   idle      schaut dem Mauszeiger nach       thinking   eine Abfrage läuft länger als 0.3 s
  //   listening jemand tippt in ein Feld          error      eine Abfrage ist fehlgeschlagen (kurz)
  //   asleep    5 Minuten keine Eingabe           review     die Seite Gesamtbild ist offen
  //   greet     jemand kommt neu ins Portal: Nicken und Welle
  // Dazu Stimmungen aus dem Puls des Servers (GET puls, alle 15 s), die sich überlagern:
  //   ein KI-Agent arbeitet                 ein kreisender Heiligenschein über dem Kopf
  //   andere sind im Portal                 je Person eine kleine Kugel, die um die Figur kreist
  //   Rechner unter Last                    ein pulsierender Kern in der Brust
  //   jemand spielt                         die Figur wippt im Takt, Funken im Körper
  const K9A_LIFT = 0.05, K9A_NECK = 0.16, K9A_SHOULDER = 1.0, K9A_COLLAR = -0.1, K9A_TOP = 1, K9A_BOTTOM = -1.1;
  const K9A_EYE = { x: 0.15, y: K9A_LIFT + 0.47, halfWidth: 0.066, halfHeight: 0.02 };
  function k9aRand(seed) { let a = seed; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const k9aC01 = (x) => Math.min(1, Math.max(0, x));
  const k9aSmooth = (a, b, x) => { const t = k9aC01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const k9aSmax = (a, b, k) => { const hh = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + hh * hh * k * 0.25; };
  const k9aNorm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  function k9aSection(y) {
    const t = (y - 0.5) / 0.5;
    let hx = 0, hz = 0;
    if (Math.abs(t) < 1) { const c = Math.sqrt(1 - t * t); hx = 0.37 * c * (1 + 0.3 * t); hz = 0.42 * c * (1 + 0.2 * t); }
    let bx = 0, bz = 0;
    if (y < 0.3) {
      const slope = K9A_NECK + (K9A_COLLAR - y) * 1.9;
      bx = -k9aSmax(-k9aSmax(K9A_NECK, slope, 0.16), -K9A_SHOULDER, 0.3);
      bz = K9A_NECK + 0.14 * k9aSmooth(K9A_COLLAR, K9A_COLLAR - 0.5, y);
    }
    return { rx: k9aSmax(hx, bx, 0.03), rz: k9aSmax(hz, bz, 0.03), cz: -0.03 + 0.07 * k9aSmooth(-0.1, 0.25, y), n: 2 + 0.6 * k9aSmooth(K9A_COLLAR - 0.05, K9A_COLLAR - 0.55, y) };
  }
  function k9aBustPoint(y, th) {
    const { rx, rz, cz, n } = k9aSection(y), c = Math.cos(th), s = Math.sin(th), e = 2 / n;
    return [rx * Math.sign(c) * Math.abs(c) ** e, y, cz + rz * Math.sign(s) * Math.abs(s) ** e];
  }
  function k9aBust(count, pos, nor) {
    const rand = k9aRand(7), STEPS = 600, dy = (K9A_TOP - K9A_BOTTOM) / STEPS, cdf = new Float32Array(STEPS), EPS = 0.004;
    let total = 0;
    for (let i = 0; i < STEPS; i++) {
      const a = k9aSection(K9A_TOP - i * dy), b = k9aSection(K9A_TOP - (i + 1) * dy);
      total += (a.rx + a.rz + b.rx + b.rz) * Math.hypot(dy, (b.rx + b.rz - a.rx - a.rz) / 2);
      cdf[i] = total;
    }
    for (let i = 0; i < count; i++) {
      const pick = rand() * total;
      let lo = 0, hi = STEPS - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (cdf[mid] < pick) lo = mid + 1; else hi = mid; }
      const y = K9A_TOP - (lo + rand()) * dy;
      const { rx, rz } = k9aSection(y), big = Math.max(rx, rz) || 1;
      let th = 0;
      for (let tries = 0; tries < 12; tries++) { th = rand() * Math.PI * 2; if (rand() * big <= Math.hypot(rx * Math.sin(th), rz * Math.cos(th))) break; }
      const p = k9aBustPoint(y, th), a = k9aBustPoint(y, th + EPS), b = k9aBustPoint(y, th - EPS), c = k9aBustPoint(y + EPS, th), d = k9aBustPoint(y - EPS, th);
      const tu = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], tv = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
      let n = k9aNorm([tu[1] * tv[2] - tu[2] * tv[1], tu[2] * tv[0] - tu[0] * tv[2], tu[0] * tv[1] - tu[1] * tv[0]]);
      if (p[0] * n[0] + (Math.max(0, y - 0.5) + 0.05) * n[1] + (p[2] - k9aSection(y).cz) * n[2] < 0) n = [-n[0], -n[1], -n[2]];
      p[1] += K9A_LIFT;
      pos.set(p, i * 3); nor.set(n, i * 3);
    }
  }
  function k9aEyes(count, pos, nor, off) {
    const rand = k9aRand(83);
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      let u = 0, v = 0;
      do { u = rand() * 2 - 1; v = rand() * 2 - 1; } while (Math.abs(v) > (1 - u * u) ** 0.7);
      const x = side * (K9A_EYE.x + u * K9A_EYE.halfWidth), y = K9A_EYE.y + v * K9A_EYE.halfHeight + 0.012 * u;
      const { rx, rz, cz, n } = k9aSection(y - K9A_LIFT);
      const fx = Math.min(0.999, Math.abs(x) / rx), depth = (1 - fx ** n) ** (1 / n);
      pos.set([x, y, cz + rz * depth + 0.006], (off + i) * 3);
      nor.set(k9aNorm([x / (rx * rx), 0, (rz * depth) / (rz * rz)]), (off + i) * 3);
    }
  }
  const K9A_VERT = `
attribute vec3 aPos;
attribute vec3 aNor;
attribute vec3 aSeed;
attribute float aKind;
uniform vec2 uCenter;
uniform vec2 uScale;
uniform float uSize;
uniform float uTime;
uniform vec2 uBody;
uniform vec2 uHead;
uniform float uRoll;
uniform vec3 uPointer;
uniform vec2 uRipple;
uniform float uListen;
uniform float uThink;
uniform float uRows;
uniform float uEyes;
uniform float uGlitch;
uniform float uSleep;
uniform float uDensity;
uniform float uKi;
uniform float uLoad;
uniform float uPlay;
uniform float uVisit;
uniform float uBob;
varying float vAlpha;
varying vec3 vTint;
const float CAMERA = 5.0;
const float CHIN = ${K9A_LIFT.toFixed(3)};
const vec2 EYE = vec2(${K9A_EYE.x.toFixed(3)}, ${K9A_EYE.y.toFixed(3)});
const vec2 EYE_HALF = vec2(${K9A_EYE.halfWidth.toFixed(3)}, ${K9A_EYE.halfHeight.toFixed(3)});
float hash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
vec3 turn(vec3 v, vec2 by) {
  float cy = cos(by.x); float sy = sin(by.x); float cp = cos(by.y); float sp = sin(by.y);
  vec3 a = vec3(cy * v.x + sy * v.z, v.y, -sy * v.x + cy * v.z);
  return vec3(a.x, cp * a.y - sp * a.z, sp * a.y + cp * a.z);
}
void main() {
  vec3 n0 = normalize(aNor + 0.0001);
  float surface = 1.0 - step(0.5, aKind);
  float isEye = step(0.5, aKind) * (1.0 - step(1.5, aKind));
  float isHalo = step(1.5, aKind) * (1.0 - step(2.5, aKind));
  float isMate = step(2.5, aKind);
  float hy = aPos.y - CHIN;
  float head = smoothstep(0.08, 0.26, hy);
  float front = smoothstep(0.0, 0.6, n0.z);
  float around = atan(aPos.x, aPos.z);
  float glow = 0.0;
  float lift = 0.0;
  glow += uListen * head * front * 0.16;
  float reach = distance(aPos, vec3(0.0, CHIN + 0.5, 0.35));
  float ring = exp(-pow((reach - uRipple.x * 1.7) * 8.0, 2.0)) * exp(-uRipple.x * 2.2) * uRipple.y;
  glow += ring * 0.8;
  lift += ring * 0.05;
  float band = floor(hy * 10.0);
  float speed = (hash(band) - 0.5) * 5.0;
  float streak = pow(0.5 + 0.5 * sin(around * 2.0 + uTime * speed + hash(band + 7.0) * 6.283), 5.0);
  float climb = pow(0.5 + 0.5 * sin(aPos.y * 7.0 - uTime * 4.5), 10.0);
  glow += uThink * mix(climb * 0.55, streak * 1.1, head);
  lift += uThink * head * streak * 0.035 * (0.5 + aSeed.z);
  float row = floor(aPos.y * 14.0);
  float inked = step(fract(aPos.y * 14.0), 0.3) * step(0.12, hash(row + 3.0));
  float belowChin = CHIN - aPos.y;
  float pageHalf = max(0.4 * smoothstep(0.1, -0.05, belowChin), clamp(0.16 + (belowChin - 0.1) * 1.9, 0.2, 1.0));
  float across = mix(aPos.x / (pageHalf * 1.8), around / 3.7, head) + 0.5;
  float text = inked * step(0.0, across) * step(across, 0.7 + 0.3 * hash(row));
  float page = mix(front, smoothstep(-0.45, 0.0, n0.z), head);
  float pass = min(fract(uTime * 0.28) / 0.6, 1.0);
  float beamY = 1.15 - pass * 2.4;
  float beam = exp(-pow((aPos.y - beamY) * 14.0, 2.0));
  float ink = mix(0.62, 0.34, head);
  glow += uRows * page * (text * smoothstep(beamY, beamY + 0.05, aPos.y) * ink + beam * 0.5);
  float blinkAt = fract(uTime * 0.23);
  float shut = smoothstep(0.0, 0.03, blinkAt) * (1.0 - smoothstep(0.03, 0.09, blinkAt));
  float open = uEyes * (1.0 - 0.93 * shut);
  float stop = floor(fract(uTime * 0.42) * 5.0) / 4.0;
  float gaze = (stop - 0.5) * 0.05 * uEyes;
  vec3 home = aPos;
  if (isEye > 0.5) { home.y = EYE.y + (home.y - EYE.y) * open; home.x += gaze; }
  float eyeSide = sign(aPos.x - gaze + 0.0001);
  vec2 fromEye = vec2(abs(aPos.x - gaze) - EYE.x, aPos.y - EYE.y);
  vec2 eyeSq = EYE_HALF * EYE_HALF;
  float halo = exp(-(fromEye.x * fromEye.x / (3.2 * eyeSq.x) + fromEye.y * fromEye.y / (10.0 * eyeSq.y)));
  float drawn = open * exp(-(fromEye.x * fromEye.x / (2.0 * eyeSq.x) + fromEye.y * fromEye.y / (4.4 * eyeSq.y))) * front * head * surface;
  float lineX = clamp(fromEye.x, -EYE_HALF.x * 0.8, EYE_HALF.x * 0.8);
  float outer = smoothstep(EYE.x - 1.7 * EYE_HALF.x, EYE.x - 0.9 * EYE_HALF.x, abs(aPos.x - gaze));
  float bridge = exp(-(aPos.x * aPos.x / (0.5 * EYE.x * EYE.x) + fromEye.y * fromEye.y / (14.0 * eyeSq.y)));
  home.x += eyeSide * (lineX - fromEye.x) * drawn * 0.55 * outer;
  home.y -= fromEye.y * drawn * 0.55 * outer;
  glow += drawn * 0.7 + open * (halo * 0.45 + bridge * 0.22) * front * head * surface;
  lift -= open * halo * outer * front * head * 0.03;
  vec2 inEye = vec2(abs(aPos.x) - EYE.x, aPos.y - EYE.y) / EYE_HALF;
  float core = exp(-(inEye.x * inEye.x * 1.1 + inEye.y * inEye.y * 2.6));
  float slice = floor(aPos.y * 16.0);
  float beat = floor(uTime * 7.0);
  float slip = (hash(slice + beat * 1.7) - 0.5) * step(0.72, hash(slice * 3.1 + beat));
  home.x += uGlitch * slip * 0.22 * surface;
  glow += uGlitch * abs(slip) * 0.9;
  home *= 1.0 + uSleep * 0.012 * sin(uTime * 1.2);
  // Last: ein Kern in der Brust, aus dem Wellen laufen.
  float dc = distance(aPos, vec3(0.0, -0.4, 0.24));
  float ph = fract(uTime * 0.8);
  float loadG = uLoad * surface * (exp(-pow((dc - ph * 1.1) * 9.0, 2.0)) * (1.0 - ph) * 0.9 + exp(-dc * dc * 40.0) * (0.75 + 0.25 * sin(uTime * 9.0)) * 1.2);
  glow += loadG;
  // Spiel: Funken im Körper.
  float spark = step(0.94, hash(aSeed.x * 91.0 + floor(uTime * 5.0 + aSeed.y * 3.0)));
  float playG = uPlay * surface * spark * (1.0 - head * 0.6) * 1.4;
  glow += playG;
  vec3 drift = vec3(sin(uTime * (0.5 + aSeed.x) + aSeed.y * 6.283), cos(uTime * (0.4 + aSeed.y) + aSeed.z * 6.283), sin(uTime * (0.45 + aSeed.z) + aSeed.x * 6.283));
  vec3 p = home + (drift * 0.007 + n0 * lift) * surface;
  float spin = atan(aPos.z, aPos.x) + uTime * 0.9;
  if (isHalo > 0.5) {
    float r = length(aPos.xz);
    p = vec3(cos(spin) * r, CHIN + 1.16 + aPos.y + 0.012 * sin(spin * 3.0 + uTime * 2.0), sin(spin) * r * 0.85);
  }
  float mate = aKind - 3.0;
  if (isMate > 0.5) {
    float a = uTime * 0.55 + mate * 1.5708;
    p = vec3(cos(a) * 0.95, -0.15 + 0.12 * sin(uTime * 0.9 + mate * 2.0), sin(a) * 0.5) + aPos + drift * 0.004;
  }
  float bend = mix(smoothstep(-0.05, 0.3, hy) * (1.0 - isMate), 1.0, isHalo);
  vec3 pivot = vec3(0.0, CHIN + 0.02, 0.0);
  p = turn(p - pivot, uHead * bend);
  vec3 n = turn(n0, uHead * bend);
  float cr = cos(uRoll * bend);
  float sr = sin(uRoll * bend);
  p = vec3(cr * p.x - sr * p.y, sr * p.x + cr * p.y, p.z) + pivot;
  n = vec3(cr * n.x - sr * n.y, sr * n.x + cr * n.y, n.z);
  p = turn(p, uBody);
  n = turn(n, uBody);
  float persp = CAMERA / (CAMERA - p.z);
  vec2 screen = p.xy * persp + vec2(0.0, uBob);
  vec2 away = screen - uPointer.xy;
  float near = exp(-dot(away, away) * 14.0) * uPointer.z;
  screen += normalize(away + 0.0001) * near * 0.09;
  gl_Position = vec4(uCenter + screen * uScale, 0.0, 1.0);
  vec3 toCamera = normalize(vec3(-p.xy, CAMERA - p.z));
  float facing = dot(n, toCamera);
  float rim = pow(1.0 - clamp(abs(facing), 0.0, 1.0), 2.4);
  float key = max(dot(n, normalize(vec3(-0.5, 0.8, 0.55))), 0.0);
  float bounce = max(dot(n, normalize(vec3(0.0, -0.85, 0.5))), 0.0);
  float light = 0.07 + 0.45 * key * key + 1.1 * rim + 0.7 * pow(bounce, 3.0);
  light *= 1.0 - 0.3 * max(uRows, max(uThink, uEyes));
  light += glow + near * 0.45;
  light = mix(light, 0.8 * open * core, isEye);
  light *= mix(1.0, 0.3 + 0.14 * sin(uTime * 1.2), uSleep);
  light *= mix(0.1, 1.0, smoothstep(-0.2, 0.15, facing));
  float hem = smoothstep(-1.0, -0.3, aPos.y);
  hem = mix(hem, smoothstep(-0.92, -0.62, aPos.y), uRows);
  light *= hem;
  light *= 0.85 + 0.15 * sin(uTime * 1.3 + aSeed.x * 40.0);
  light *= uDensity;
  float haloL = uKi * (0.35 + 0.9 * pow(0.5 + 0.5 * sin(spin - uTime * 2.6), 6.0)) * mix(0.35, 1.0, smoothstep(-0.3, 0.2, p.z));
  float mateL = clamp(uVisit - mate, 0.0, 1.0) * (0.3 + 0.6 * max(dot(n0, normalize(vec3(-0.5, 0.8, 0.55))), 0.0)) * smoothstep(-0.6, 0.1, p.z + 0.3);
  light = mix(light, (haloL * isHalo + mateL * isMate) * uDensity * 0.7, isHalo + isMate);
  vTint = vec3(clamp(isHalo + uKi * 0.3 * surface * head, 0.0, 1.0), clamp(loadG * 1.4, 0.0, 1.0), clamp(playG + uPlay * 0.15 * surface, 0.0, 1.0));
  gl_PointSize = max(1.0, uSize * (0.8 + 0.7 * light) * persp * (0.75 + 0.5 * aSeed.y));
  vAlpha = clamp(light, 0.0, 1.0);
}`;
  const K9A_FRAG = `
precision mediump float;
varying float vAlpha;
varying vec3 vTint;
uniform vec3 uInk;
uniform vec3 uKiC;
uniform vec3 uLoadC;
uniform vec3 uPlayC;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.25, d) * vAlpha;
  vec3 c = mix(mix(mix(uInk, uKiC, vTint.x), uLoadC, vTint.y), uPlayC, vTint.z);
  gl_FragColor = vec4(c * a, a);
}`;
  const K9A_PATTERNS = { listening: 'uListen', thinking: 'uThink', review: 'uRows', reading: 'uEyes', error: 'uGlitch', asleep: 'uSleep' };
  const K9A_POSE = {
    listening: { yaw: 0, pitch: 0.16, roll: 0, follow: 0.5 }, thinking: { yaw: 0.34, pitch: -0.16, roll: 0, follow: 0.15 },
    reading: { yaw: 0, pitch: 0.1, roll: 0, follow: 0.45 }, error: { yaw: 0, pitch: 0.04, roll: -0.1, follow: 0.3 },
    asleep: { yaw: 0, pitch: 0.34, roll: 0.1, follow: 0 }, greet: { yaw: 0, pitch: -0.1, roll: 0.16, follow: 0.3 },
  };
  const K9A_REST = { yaw: 0, pitch: 0, roll: 0, follow: 1 };
  function k9aCreate(canvas) {
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl) return null;
    const comp = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
    const vs = comp(gl.VERTEX_SHADER, K9A_VERT), fs = comp(gl.FRAGMENT_SHADER, K9A_FRAG), prog = gl.createProgram();
    if (!vs || !fs) return null;
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    // Klein gezeichnet: wenige Teilchen genügen, viele türmen sich nur zu einem hellen Fleck auf.
    const surface = 14000, eyes = 900, halo = 700, mates = 4 * 150, count = surface + eyes + halo + mates;
    const tpos = new Float32Array(count * 3), tnor = new Float32Array(count * 3);
    k9aBust(surface, tpos, tnor);
    k9aEyes(eyes, tpos, tnor, surface);
    const kind = new Float32Array(count); kind.fill(1, surface);
    // Heiligenschein (Art 2): ein Ring, den der Shader dreht; Begleiter (Art 3–6): vier kleine Kugeln, eine je Person.
    const rnd = k9aRand(19);
    for (let i = surface + eyes, e = i + halo; i < e; i++) {
      const a = rnd() * Math.PI * 2, rr = 0.33 + (rnd() - 0.5) * 0.03;
      tpos.set([Math.cos(a) * rr, (rnd() - 0.5) * 0.02, Math.sin(a) * rr], i * 3); tnor.set([0, 1, 0], i * 3); kind[i] = 2;
    }
    for (let i = surface + eyes + halo; i < count; i++) {
      const n = k9aNorm([rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1]);
      tpos.set([n[0] * 0.055, n[1] * 0.055, n[2] * 0.055], i * 3); tnor.set(n, i * 3); kind[i] = 3 + Math.floor((i - surface - eyes - halo) / 150);
    }
    const pos = new Float32Array(count * 3), vel = new Float32Array(count * 3), stiff = new Float32Array(count), seed = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) { stiff[i] = 14 + Math.random() * 26; for (let k = 0; k < 3; k++) seed[i * 3 + k] = Math.random(); }
    const calm = k9Calm();
    if (calm) pos.set(tpos); else for (let i = 0; i < count * 3; i++) pos[i] = (Math.random() - 0.5) * 6;
    const attr = (name, data, usage, size) => { const b = gl.createBuffer(), loc = gl.getAttribLocation(prog, name); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, usage); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size || 3, gl.FLOAT, false, 0, 0); return b; };
    const posBuf = attr('aPos', pos, gl.DYNAMIC_DRAW);
    attr('aNor', tnor, gl.STATIC_DRAW); attr('aSeed', seed, gl.STATIC_DRAW); attr('aKind', kind, gl.STATIC_DRAW, 1);
    const U = (n) => gl.getUniformLocation(prog, n);
    const u = { center: U('uCenter'), scale: U('uScale'), size: U('uSize'), time: U('uTime'), body: U('uBody'), head: U('uHead'), roll: U('uRoll'), pointer: U('uPointer'), ripple: U('uRipple'), density: U('uDensity'), ink: U('uInk'),
      ki: U('uKi'), load: U('uLoad'), play: U('uPlay'), visit: U('uVisit'), bob: U('uBob'), kiC: U('uKiC'), loadC: U('uLoadC'), playC: U('uPlayC') };
    const names = Object.keys(K9A_PATTERNS), pu = names.map((n) => U(K9A_PATTERNS[n])), w = names.map(() => 0);
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
    let state = 'idle', frame = { width: 0, height: 0, cx: 0, cy: 0, unit: 60 }, dpr = 1, time = 0;
    const mood = { ki: 0, load: 0, play: 0, visit: 0 }, goal = { ki: 0, load: 0, play: 0, visit: 0 };
    let colors = { ki: [0.45, 0.78, 1], load: [1, 0.72, 0.3], play: [0.75, 1, 0.55] };
    let hy = 0, hp = 0, hr = 0, follow = 1, lookX = 0, lookY = 0, pX = 0, pY = 0, presence = 0, rAge = 100, rStr = 0, ink = [1, 1, 1];
    const ptr = { x: 0, y: 0, on: false };
    const step = (dt) => {
      const damp = Math.exp(-dt * 7);
      for (let i = 0; i < count; i++) {
        const k = stiff[i] * dt;
        for (let j = i * 3, e = j + 3; j < e; j++) { const v = (vel[j] + (tpos[j] - pos[j]) * k) * damp; vel[j] = v; pos[j] += v * dt; }
      }
      const ease = Math.min(1, dt * 2.6);
      names.forEach((n, i) => { w[i] += ((state === n ? 1 : 0) - w[i]) * ease; });
      const pose = K9A_POSE[state] || K9A_REST;
      hy += (pose.yaw - hy) * ease; hp += (pose.pitch - hp) * ease; hr += (pose.roll - hr) * ease; follow += (pose.follow - follow) * ease;
      // Der Kopf folgt dem Zeiger im ganzen Fenster, nur in Ruhe; nahe der Figur weichen die Teilchen aus.
      const rect = canvas.getBoundingClientRect(), on = ptr.on && state === 'idle';
      const ux = (ptr.x - rect.left - frame.cx) / frame.unit, uy = -(ptr.y - rect.top - frame.cy) / frame.unit;
      presence += ((on && Math.abs(ux) < 3 && Math.abs(uy) < 3 ? 1 : 0) - presence) * Math.min(1, dt * 5);
      if (on) { const q = Math.min(1, dt * 12); pX += (ux - pX) * q; pY += (uy - pY) * q; }
      const lazy = Math.min(1, dt * 3);
      lookX += ((on ? Math.max(-1, Math.min(1, ux / 6)) : 0) - lookX) * lazy;
      lookY += ((on ? Math.max(-1, Math.min(1, -uy / 6)) : 0) - lookY) * lazy;
      rAge += dt;
      const slow = Math.min(1, dt * 1.6);
      for (const k in mood) mood[k] += (goal[k] - mood[k]) * slow;
    };
    const draw = () => {
      if (!frame.width) return;
      gl.clear(gl.COLOR_BUFFER_BIT);
      const { width, height, cx, cy, unit } = frame;
      gl.uniform2f(u.center, (cx / width) * 2 - 1, 1 - (cy / height) * 2);
      gl.uniform2f(u.scale, (unit * 2) / width, (unit * 2) / height);
      gl.uniform1f(u.size, Math.max(1, unit * 0.0052) * dpr);
      gl.uniform1f(u.density, Math.max(0.16, Math.min(1, (unit / 150) ** 0.9)) * 1.6);
      gl.uniform3f(u.ink, ink[0], ink[1], ink[2]);
      gl.uniform1f(u.time, time);
      gl.uniform2f(u.head, hy + lookX * 0.5 * follow, hp + lookY * 0.24 * follow);
      gl.uniform2f(u.body, lookX * 0.12 * follow + Math.sin(time * 0.4) * 0.05, lookY * 0.05 * follow + Math.sin(time * 0.31) * 0.02);
      gl.uniform1f(u.roll, hr + mood.play * Math.sin(time * 2.6) * 0.12);
      gl.uniform1f(u.bob, mood.play * Math.abs(Math.sin(time * 5.2)) * 0.05 * (unit * 2 / height));
      gl.uniform1f(u.ki, mood.ki); gl.uniform1f(u.load, mood.load); gl.uniform1f(u.play, mood.play); gl.uniform1f(u.visit, mood.visit);
      gl.uniform3fv(u.kiC, colors.ki); gl.uniform3fv(u.loadC, colors.load); gl.uniform3fv(u.playC, colors.play);
      gl.uniform3f(u.pointer, pX, pY, presence);
      gl.uniform2f(u.ripple, rAge, rStr);
      pu.forEach((loc, i) => gl.uniform1f(loc, w[i]));
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);
      gl.drawArrays(gl.POINTS, 0, count);
    };
    let raf = 0, last = 0, seen = true;
    const tick = (now) => {
      const dt = Math.min(0.033, (now - last) / 1000); last = now; time += dt;
      step(dt); draw();
      raf = requestAnimationFrame(tick);
    };
    const start = () => { if (raf || calm || !seen || document.visibilityState !== 'visible') return; last = performance.now(); raf = requestAnimationFrame(tick); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const watcher = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) start(); else stop(); });
    watcher.observe(canvas);
    const onVis = () => (document.visibilityState === 'visible' ? start() : stop());
    document.addEventListener('visibilitychange', onVis);
    return {
      ptr,
      setState(next) {
        if (next === state) return;
        state = next;
        if (calm) { names.forEach((n, i) => (w[i] = next === n ? 1 : 0)); const pose = K9A_POSE[next] || K9A_REST; hy = pose.yaw; hp = pose.pitch; hr = pose.roll; draw(); }
      },
      ripple(s) { if (!calm) { rAge = 0; rStr = s; } },
      wake() { seen = true; start(); },  // Braingraph: nach dem Einhängen sicher loslaufen
      setInk(rgb, tints) { ink = rgb; if (tints) colors = tints; if (calm) draw(); },
      setMood(m) { Object.assign(goal, m); if (calm) { Object.assign(mood, goal); draw(); } },
      setFrame(width, height) {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        const W = Math.max(1, Math.round(width * dpr)), H = Math.max(1, Math.round(height * dpr));
        if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H); }
        frame = { width, height, cx: width / 2, cy: height * 0.53, unit: height * 0.355 };  // Platz oben für den Heiligenschein
        if (calm) draw();
      },
      destroy() { stop(); watcher.disconnect(); document.removeEventListener('visibilitychange', onVis); },
    };
  }
  // Was das Portal gerade tut, abgelesen an Abfragen, Tippen und Ruhe.
  const k9Agent = { fig: null, box: null, cap: null, failed: false, busy: 0, slowT: 0, errUntil: 0, typing: 0, lastInput: Date.now(), greetUntil: 0, seen: -1 };
  let gwPulsCache = null;
  (() => {
    const orig = window.fetch.bind(window);
    window.fetch = (...args) => {
      const url = String(args[0] && args[0].url ? args[0].url : args[0]);
      const watch = url.includes('/api/') && !/stats\/beat|notifications|\/sync|stats\/live|\/puls/.test(url);
      if (!watch) return orig(...args);
      k9Agent.busy++;
      return orig(...args).then((r) => { if (!r.ok && r.status >= 500) k9Agent.errUntil = Date.now() + 1600; return r; },
        (e) => { k9Agent.errUntil = Date.now() + 1600; throw e; }).finally(() => { k9Agent.busy--; if (!k9Agent.busy && k9Agent.fig) k9Agent.fig.ripple(0.6); });
    };
  })();
  ['keydown', 'pointerdown', 'wheel', 'pointermove'].forEach((ev) => window.addEventListener(ev, (e) => {
    k9Agent.lastInput = Date.now();
    if (ev === 'pointermove' && k9Agent.fig) { const p = k9Agent.fig.ptr; p.x = e.clientX; p.y = e.clientY; p.on = true; }
    if (ev === 'keydown' && e.target && e.target.matches && e.target.matches('input, textarea, [contenteditable="true"], [contenteditable=""]')) {
      k9Agent.typing = Date.now();
      if (k9Agent.fig && e.key && e.key.length === 1) k9Agent.fig.ripple(0.35);
    }
  }, { passive: true }));
  document.addEventListener('pointerleave', () => { if (k9Agent.fig) k9Agent.fig.ptr.on = false; });
  // Farbe nach Design: hell auf dunkel, dunkel auf hell.
  function k9AgentInk() {
    if (!k9Agent.fig) return;
    const light = document.documentElement.getAttribute('data-theme') === 'light';
    // Staubfarbe leicht in der Akzentfarbe getönt, passt sich der Projektfarbe an.
    const acc = (getComputedStyle(document.documentElement).getPropertyValue('--accent').trim().match(/^#([0-9a-f]{6})$/i) || [0, '7dff9a'])[1];
    const tint = [0, 2, 4].map((i) => parseInt(acc.slice(i, i + 2), 16) / 255);
    const mixInk = (base, w) => base.map((b, i) => +(b * (1 - w) + tint[i] * w).toFixed(3));
    k9Agent.fig.setInk(light ? mixInk([0.08, 0.1, 0.12], 0.12) : mixInk([0.9, 0.93, 0.97], 0.22),
      light ? { ki: [0.05, 0.35, 0.75], load: [0.75, 0.42, 0.02], play: [0.2, 0.55, 0.1] } : { ki: [0.45, 0.78, 1], load: [1, 0.72, 0.3], play: [0.75, 1, 0.55] });
  }
  // Puls des Servers: wer und was gerade arbeitet (nur Zahlen, keine Namen). Nur solange die Seite sichtbar ist.
  const GW_IDLE = T('Gerade ist es ruhig. Die Figur zeigt, was im Portal läuft: Ein KI-Agent arbeitet (Heiligenschein), andere sind da (kreisende Kugeln), Rechner unter Last (Kern in der Brust), jemand spielt (wippt).');
  async function gwPuls() {
    if (!state.user || document.visibilityState !== 'visible') return;
    let p;
    try { p = await api('GET', 'puls'); } catch (e) { return; }
    gwPulsCache = p;
    const dot = document.getElementById('agdot');
    if (dot) dot.style.display = p.agents ? '' : 'none';
    if (!k9Agent.fig) return;
    const n = Math.min(4, p.besuch || 0);
    if (k9Agent.seen >= 0 && n > k9Agent.seen) { k9Agent.greetUntil = Date.now() + 2200; k9Agent.fig.ripple(1); }
    k9Agent.seen = n;
    const ki = p.ki || [], rechner = p.rechner || [];
    k9Agent.fig.setMood({ ki: ki.length ? 1 : 0, load: rechner.length ? 1 : 0, play: p.spiel || p.ki_spielt ? 1 : 0, visit: n });
    const said = [...ki.map((x) => T(x)), ...rechner.map((x) => T(x)),
      p.spiel ? (p.spiel === 1 ? T('Jemand spielt gerade') : p.spiel + T(' spielen gerade')) : '',
      n ? (n === 1 ? T('Noch jemand ist im Portal') : n + T(' andere sind im Portal')) : ''].filter(Boolean);
    if (k9Agent.cap) k9Agent.cap.textContent = said.slice(0, 2).join(' · ');
    if (k9Agent.box) k9Agent.box.title = said.length ? said.join('\n') : GW_IDLE;
  }
  setInterval(gwPuls, 15000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') gwPuls(); });
  setInterval(() => {
    if (!k9Agent.fig) return;
    const t = Date.now(), p = gwPulsCache;
    if (k9Agent.busy) k9Agent.slowT = k9Agent.slowT || t; else k9Agent.slowT = 0;
    const st = t < k9Agent.errUntil ? 'error'
      : k9Agent.slowT && t - k9Agent.slowT > 300 ? 'thinking'
      : t < k9Agent.greetUntil ? 'greet'
      : t - k9Agent.typing < 1500 ? 'listening'
      : t - k9Agent.lastInput > 300000 && !(p && ((p.ki || []).length || (p.rechner || []).length || p.spiel)) ? 'asleep'
      : location.hash.startsWith('#/gesamtbild') ? 'review'
      : 'idle';
    k9Agent.fig.setState(st);
  }, 120);
  // Die Seitenleiste wird bei jedem Seitenwechsel neu gebaut: dieselbe Figur (samt WebGL) zieht dann um, statt sich
  // jedes Mal neu aus Staub zusammenzusetzen. Aus (Einstellung) oder ohne WebGL: kein Platzhalter.
  function gwFigure() {
    if (brand.figure === false || k9Agent.failed || !window.WebGLRenderingContext) return null;
    if (k9Agent.box) return k9Agent.box;
    const canvas = h('canvas', { 'aria-hidden': 'true' });
    k9Agent.cap = h('div', { class: 'k9-agent-cap' });
    // Antippen öffnet den Braingraph: dieselbe Entität, gross und mit allen Strömen
    const box = h('div', { class: 'k9-agent k9-agent-link', title: GW_IDLE, role: 'link', tabindex: '0', 'aria-label': T('Braingraph öffnen'),
      onclick: () => go('#/braingraph'), onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go('#/braingraph'); } } }, canvas, k9Agent.cap);
    k9Agent.fig = k9aCreate(canvas);
    if (!k9Agent.fig) { k9Agent.failed = true; k9Agent.cap = null; return null; }
    k9Agent.box = box;
    k9AgentInk();
    const measure = () => { const r = box.getBoundingClientRect(); if (r.width && r.height) k9Agent.fig.setFrame(r.width, r.height); };
    new ResizeObserver(measure).observe(box);
    requestAnimationFrame(measure);
    gwPuls();
    return box;
  }
  // Chat (und Storybauer): genau so hoch wie das Fenster, damit nur die Nachrichten scrollen und nicht zusätzlich die Seite.
  { const fitChat = () => { document.querySelectorAll('.main > .chat').forEach((c) => {
      const top = c.getBoundingClientRect().top + (document.scrollingElement.scrollTop || 0);
      let hgt = Math.max(360, window.innerHeight - top - 16);
      c.style.setProperty('--chat-h', hgt + 'px');
      const over = document.scrollingElement.scrollHeight - window.innerHeight;  // Rest (Abstände unten) abziehen
      if (over > 0 && hgt - over >= 360) c.style.setProperty('--chat-h', (hgt - over) + 'px');
    }); };
    window.addEventListener('resize', fitChat);
    new MutationObserver(() => requestAnimationFrame(fitChat)).observe(document.body, { childList: true, subtree: true }); }
  new MutationObserver(() => { k9AgentInk(); gwBrandColors(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // ---------- Editor auf- und zuklappen: Pfeil links in der Werkzeugleiste oder Klick auf die Feldbeschriftung.
  // Zugeklappt zeigt die Leiste eine Zeile Vorschau; der Zustand bleibt je Feld im Browser (localStorage 'gw-rt-zu').
  function rtZu() { try { return JSON.parse(localStorage.getItem('gw-rt-zu') || '{}'); } catch (e) { return {}; } }
  function rtFold(el, hint) {
    const bar = el.querySelector('.rt-bar');
    if (!bar) return;
    const chev = sv('svg', { viewBox: '0 0 24 24' });
    chev.append(sv('path', { d: 'M6 9l6 6 6-6' }));
    const tgl = h('button', { type: 'button', class: 'rt-fold', title: T('Einklappen'), 'aria-label': T('Einklappen'), 'aria-expanded': 'true' }, chev);
    const peek = h('button', { type: 'button', class: 'rt-peek', title: T('Aufklappen') });
    const set = (zu) => {
      el.classList.toggle('zu', zu);
      tgl.setAttribute('aria-expanded', String(!zu));
      tgl.title = zu ? T('Aufklappen') : T('Einklappen');
      tgl.setAttribute('aria-label', tgl.title);
      if (el.foldLabel) el.foldLabel.classList.toggle('zu', zu);
      if (zu) {
        const t = String(el.value || '').replace(/[#>*_`|]+/g, ' ').replace(/^\s*-{3,}\s*$/gm, ' ').replace(/\s+/g, ' ').trim();
        peek.textContent = t ? (t.length > 140 ? t.slice(0, 140) + ' …' : t) : (hint ? hint + T(' (leer)') : T('Leer'));
        peek.classList.toggle('leer', !t);
      }
      if (el.dataset.fold) {
        const m = rtZu();
        if (zu) m[el.dataset.fold] = 1; else delete m[el.dataset.fold];
        try { localStorage.setItem('gw-rt-zu', JSON.stringify(m)); } catch (e) { /* privat */ }
      }
    };
    tgl.addEventListener('mousedown', (e) => e.preventDefault());
    tgl.addEventListener('click', (e) => { e.preventDefault(); set(!el.classList.contains('zu')); });
    peek.addEventListener('click', (e) => { e.preventDefault(); set(false); const s = el.querySelector('.rt-sheet'); if (s) s.focus(); });
    bar.prepend(tgl, peek);
    el.fold = set;
  }
  // ---------- Handy-Ansicht: Eine schwebende Tab-Leiste unten ersetzt die Seitenleiste. «Mehr» öffnet ein Blatt mit allen
  // Bereichen, gegliedert wie die Seitenleiste, dazu Agenten, Konto, Sprache, Hell/Dunkel. Ein runder Knopf erfasst Neues.
  const MOB_TABS = ['', 'bugs', 'ideen', 'chat', 'aufgaben', 'story', 'builds'];
  const MOB_SHORT = { '': T('Start'), ideen: T('Ideen'), story: T('Story') };
  const mobSvg = (d, cls) => { const s = sv('svg', { viewBox: '0 0 24 24', class: 'ico' + (cls ? ' ' + cls : ''), 'aria-hidden': 'true' }); s.append(sv('path', { d })); return s; };
  const mobItem = (key) => { for (const [, items] of NAV) for (const it of items) if (it[0] === key) return it; return null; };
  const mobBadge = (key) => (key === 'chat' ? chat.unread : key === 'aufgaben' ? bell.tasks : 0) || 0;
  function mobActive(path) {
    let a = '';
    for (const [, items] of NAV) for (const [key] of items) if (key && (path === key || path.startsWith(key + '/')) && key.length > a.length) a = key;
    const alias = GW_ALIAS[path.split('/')[0]];
    return a || alias || (path ? '-' : '');
  }
  // Zähler auf den Reitern; «Mehr» zählt, was nicht als eigener Reiter unten steht.
  function mobCounts() {
    const bar = document.querySelector('.mb-bar');
    if (!bar) return;
    const tabs = [...bar.querySelectorAll('.mb-tab[data-k]')].map((a) => a.dataset.k).filter((k) => k !== '*');
    bar.querySelectorAll('.mb-tab').forEach((a) => {
      const k = a.dataset.k, em = a.querySelector('.mb-n');
      const n = k === '*' ? ['chat', 'aufgaben'].filter((x) => !tabs.includes(x) && can(x)).reduce((s, x) => s + mobBadge(x), 0) : mobBadge(k);
      em.textContent = n > 99 ? '99+' : n || '';
    });
  }
  setInterval(() => { if (document.visibilityState === 'visible') mobCounts(); }, 2000);
  // Beim Hinunterscrollen weicht der runde Knopf aus, beim Hinaufscrollen kommt er zurück.
  let mobY = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY, f = document.querySelector('.mb-fab');
    if (f && Math.abs(y - mobY) > 6) f.classList.toggle('away', y > mobY && y > 80);
    mobY = y;
  }, { passive: true });
  function mobNav(path) {
    const active = mobActive(path);
    const tabs = MOB_TABS.filter((k) => can(k) && mobItem(k)).slice(0, 4);
    const tab = (key) => {
      const [, label, ic] = mobItem(key);
      return h('a', { href: '#/' + key, class: 'mb-tab' + (key === active ? ' on' : ''), 'data-k': key, 'aria-current': key === active ? 'page' : null },
        h('span', { class: 'mb-ic' }, icon(ic), h('em', { class: 'mb-n' })), h('span', { class: 'mb-l' }, MOB_SHORT[key] || label));
    };
    const more = h('button', { type: 'button', class: 'mb-tab' + (tabs.includes(active) ? '' : ' on'), 'data-k': '*', 'aria-haspopup': 'dialog', onclick: () => mobSheet(path) },
      h('span', { class: 'mb-ic' }, mobSvg('M5 12h.01M12 12h.01M19 12h.01', 'dots'), h('em', { class: 'mb-n' })), h('span', { class: 'mb-l' }, T('Mehr')));
    // Runder Knopf nur auf Übersicht, Bug- und Ideenliste, sonst verdeckt er Knöpfe und Felder am rechten Rand.
    const fabHere = path === '' || path === 'bugs' || path === 'ideen';
    const adds = mobAdds();
    const fab = fabHere && adds.length ? h('button', { type: 'button', class: 'mb-fab', title: T('Neu erfassen'), 'aria-label': T('Neu erfassen'), 'aria-haspopup': 'dialog',
      onclick: () => { if (adds.length === 1) location.hash = adds[0][0]; else mobAdd(adds); } }, mobSvg('M12 5v14M5 12h14')) : null;
    const wrap = h('div', { class: 'mb' }, fab, h('nav', { class: 'mb-bar', 'aria-label': T('Hauptmenü') }, tabs.map(tab), more));
    setTimeout(mobCounts, 0);
    return wrap;
  }
  function mobAdds() {
    return [['#/bugs/neu', T('Bug melden'), T('Etwas funktioniert nicht oder stimmt nicht'), 'bugs'], ['#/ideen/neu', T('Idee einreichen'), T('Ein Vorschlag fürs Spiel'), 'ideen']]
      .filter(([, , , k]) => canWrite(k) && mobItem(k));
  }
  function mobAdd(adds) {
    if (document.querySelector('.mb-scrim')) return;
    mobOpen(T('Neu erfassen'), [
      h('div', { class: 'mb-list mb-adds' }, adds.map(([href, label, hint, k]) => h('a', { href, class: 'mb-row mb-add' },
        h('span', { class: 'mb-rico' }, icon(mobItem(k)[2])), h('span', { class: 'grow' }, h('b', {}, label), h('span', { class: 'muted small' }, hint)),
        mobSvg('M9 5l7 7-7 7', 'mb-chev'))))]);
  }
  function mobSheet(path) {
    if (document.querySelector('.mb-scrim')) return;
    const on = gwMatch(path, [...NAV, ...NAV_MORE]);
    const groups = [...NAV, NAV_MORE[0]].map(([g, items]) => [g, items.filter(([k]) => can(k))]).filter(([, it]) => it.length);
    const chev = () => mobSvg('M9 5l7 7-7 7', 'mb-chev');
    mobOpen(T('Alle Bereiche'), [
      h('a', { class: 'mb-me', href: '#/konto' }, ava(state.user, 44),
        h('span', { class: 'grow' }, h('b', {}, state.user.display_name), h('span', { class: 'muted small' }, (ROLES[state.user.role] || state.user.role) + T(' · Konto und Profilbild'))), chev()),
      groups.map(([g, items]) => h('section', { class: 'mb-grp' }, h('div', { class: 'mb-lbl' }, g),
        h('div', { class: 'mb-list' }, items.map(([key, label, ic]) => {
          const n = mobBadge(key);
          return h('a', { href: '#/' + key, class: 'mb-row' + (on && on[0] === key ? ' on' : '') },
            h('span', { class: 'mb-rico' }, icon(ic)), h('span', { class: 'grow' }, label), n ? h('em', { class: 'mb-cnt' }, n) : null, chev());
        })))),
      h('div', { class: 'mb-foot' }, h('span', { class: 'row' }, themeSwitch(), langSwitch(), h('button', { type: 'button', class: 'ghost theme', onclick: gwHelpOpen }, T('Hilfe'))) /* <gw-wiki> */, h('button', { type: 'button', class: 'ghost', 'data-close': '', onclick: () => logout() }, T('Abmelden')))]);
  }
  function mobOpen(title, content) {
    const sheet = h('div', { class: 'mb-sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, tabindex: '-1' },
      h('div', { class: 'mb-grip', 'aria-hidden': 'true' }),
      h('div', { class: 'mb-top' }, h('b', {}, title), h('button', { type: 'button', class: 'mb-x', 'aria-label': T('Schliessen'), onclick: () => close() }, mobSvg('M6 6l12 12M18 6L6 18'))),
      content);
    const scrim = h('div', { class: 'mb-scrim', onclick: (e) => { if (e.target === scrim) close(); } }, sheet);
    const esc = (e) => { if (e.key === 'Escape') close(); };
    let closed = false;
    function close() {
      if (closed) return;
      closed = true;
      scrim.classList.remove('in');
      document.documentElement.classList.remove('mb-lock');
      document.removeEventListener('keydown', esc);
      window.removeEventListener('hashchange', close);
      setTimeout(() => scrim.remove(), 260);
    }
    sheet.addEventListener('click', (e) => { if (e.target.closest('a, [data-close]')) close(); });
    document.body.append(scrim);
    document.documentElement.classList.add('mb-lock');
    requestAnimationFrame(() => requestAnimationFrame(() => { scrim.classList.add('in'); sheet.focus({ preventScroll: true }); }));
    document.addEventListener('keydown', esc);
    window.addEventListener('hashchange', close);
    // Nach unten ziehen schliesst das Blatt (nur wenn es ganz oben steht).
    let y0 = null, dy = 0;
    sheet.addEventListener('touchstart', (e) => { y0 = sheet.scrollTop <= 0 ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
    sheet.addEventListener('touchmove', (e) => {
      if (y0 == null) return;
      dy = Math.max(0, e.touches[0].clientY - y0);
      sheet.style.transition = 'none';
      sheet.style.transform = dy ? 'translateY(' + dy + 'px)' : '';
    }, { passive: true });
    sheet.addEventListener('touchend', () => {
      if (y0 == null) return;
      y0 = null;
      sheet.style.transition = '';
      sheet.style.transform = '';
      if (dy > 90) close();
    });
  }
  // </gw-oberflaeche-block>
  // <gw-menue> ------------------------------------------------------------ Seitenleiste mit aufklappbaren Gruppen
  // Ordnung: Projekt (Übersicht · Cockpit · Statistik · Aufgaben · Leistungsheft · A.I Memory · Wiki), Rückmeldungen (Bugs ·
  // Spielideen · Umfragen · Gesamtbild), Geschichte, Entwicklung (Builds [+] · Code [+] · Assets · Testen [+]), Leute.
  // Angewendet beim ersten Zeichnen, also nach allen Bausteinen: Einträge, die andere Bausteine in NAV einfügen, bleiben
  // sichtbar an ihrer Stelle (nach ihrem bisherigen Vorgänger). Gruppen: Klick auf [+] klappt auf/zu, Klick auf den Namen
  // öffnet die erste erlaubte Unterseite. Der Zustand gilt je Gerät (localStorage), auf einer Unterseite ist die Gruppe offen.
  const GW_MENU_ORDER = [  // [Schlüssel, an dem die Gruppe erkannt wird, gewünschte Reihenfolge (auch aus anderen Gruppen)]
    ['', ['', 'cockpit', 'statistik', 'braingraph', 'aufgaben', 'leistungsheft', 'memory']],
    ['bugs', ['bugs', 'ideen', 'umfragen', 'gesamtbild']],
    ['builds', ['builds', 'changelog', 'code', 'uebergaben', 'assets', 'test', 'kitest', 'testberichte']]];
  const GW_MENU = [  // [Kennung, Name, Symbol, Unterseiten] – Unterseiten aus NAV oder NAV_MORE
    ['builds', T('Builds'), 'box', ['builds', 'changelog']],
    ['code', T('Code'), 'code', ['code', 'code/audits', 'uebergaben']],
    ['test', T('Testen'), 'flask', ['test', 'kitest', 'testberichte', 'testrechner']],
    ['team', T('Team'), 'team', ['team', 'team/rollen']]];  // Rollen & Rechte: eigener Eintrag unter Team (nur Admins)
  const GW_MENU_DEV = ['builds', 'changelog', 'code', 'uebergaben', 'assets', 'test', 'kitest', 'testberichte'];
  const GW_MENU_LS = 'gw-menue-offen';
  Object.assign(ICONS, {
    wiki: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.6 9.4a2.5 2.5 0 0 1 4.9.7c0 1.7-2.5 2.1-2.5 3.8M12 17h.01',
    ext: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
  });
  let gwMenuReady = false;
  const gwMenuItem = (k) => { for (const [, items] of [...NAV, ...NAV_MORE]) for (const it of items) if (it[0] === k) return it; return null; };
  function gwMenuPrep() {
    if (gwMenuReady) return;
    gwMenuReady = true;
    for (const [anchor, order] of GW_MENU_ORDER) {
      const grp = NAV.find(([, items]) => items.some((it) => it[0] === anchor));
      if (!grp) continue;
      const own = grp[1].slice();
      for (const g of NAV) if (g !== grp) for (let i = g[1].length - 1; i >= 0; i--) if (order.includes(g[1][i][0])) own.push(...g[1].splice(i, 1));
      const out = order.map((k) => own.find((it) => it[0] === k)).filter(Boolean);
      grp[1].forEach((it, i) => {  // unbekannte Einträge: hinter ihren bisherigen Vorgänger
        if (order.includes(it[0])) return;
        let j = -1;
        for (let p = i - 1; p >= 0 && j < 0; p--) j = out.indexOf(grp[1][p]);
        out.splice(j + 1, 0, it);
      });
      grp[1].splice(0, grp[1].length, ...out);
    }
    for (let i = NAV.length - 1; i >= 0; i--) if (!NAV[i][1].length) NAV.splice(i, 1);
    // Reiter unter der Kopfzeile passend zu den Gruppen (fremde Reiter einer Gruppe bleiben dahinter)
    for (const [, , , kids] of GW_MENU) {
      const items = kids.map(gwMenuItem).filter(Boolean).map(([k, l, i]) => [k, l, i]);
      const tab = GW_TABS.find(([keys]) => keys.some((k) => kids.includes(k)));
      if (!tab) { GW_TABS.push([kids.slice(), items]); continue; }
      const extra = tab[1].filter(([k]) => !kids.includes(k));
      tab[1].splice(0, tab[1].length, ...items, ...extra);
      kids.forEach((k) => { if (!tab[0].includes(k)) tab[0].push(k); });
    }
    // Aufgaben (Menschen) und KI-Aufträge (Agenten): oben je ein Erklärsatz mit Link zur anderen Liste
    gwXrefWrap('aufgaben', 'auftraege', T('Fragen und To-dos für Menschen im Team. Arbeit für KI-Agenten steht unter '), T('KI-Aufträge →'));
    gwXrefWrap('auftraege', 'aufgaben', T('Arbeitspakete, die eure KI-Agenten abholen. Fragen an Menschen stehen unter '), T('Aufgaben →'));
  }
  function gwXrefWrap(key, other, text, link) {
    const v = VIEWS[key];
    if (!v) return;
    VIEWS[key] = async (main, parts) => {
      const r = await v(main, parts);
      if ((parts || []).length) return r;
      const add = () => {
        if (main.querySelector('.gw-xref')) return;
        const head = main.querySelector('.head');
        if (head) head.after(h('p', { class: 'gw-xref muted' }, can(other) ? [text, h('a', { href: '#/' + other }, link)] : text.split('. ')[0] + '.'));
      };
      add();
      new MutationObserver(add).observe(main, { childList: true });
      return r;
    };
  }
  function gwMenuState() { try { return JSON.parse(localStorage.getItem(GW_MENU_LS) || '{}') || {}; } catch (e) { return {}; } }
  function gwMenuSave(id, open) { const s = gwMenuState(); s[id] = !!open; try { localStorage.setItem(GW_MENU_LS, JSON.stringify(s)); } catch (e) { /* privat */ } }
  function gwMenuPlus() {
    const s = sv('svg', { viewBox: '0 0 24 24', class: 'ico gw-mplus', 'aria-hidden': 'true' });
    s.append(sv('path', { d: 'M6 12h12' }), sv('path', { d: 'M12 6v12', class: 'v' }));
    return s;
  }
  function gwWikiHome() { return gwWikiBase() + '/' + ((window.k9Lang && k9Lang.current === 'en') ? 'en' : 'de') + '/index.html'; }
  // Auf-/Zu-Knopf einer Gruppe. setOpen(true|false) schaltet, ohne zu speichern, wenn save false ist.
  function gwMenuToggle(wrap, id, label, onChange) {
    const b = h('button', { type: 'button', class: 'gw-mx', 'aria-controls': 'gw-ms-' + id + '-' + (wrap.dataset.where || 'n') }, gwMenuPlus());
    const setOpen = (open, save) => {
      wrap.classList.toggle('open', open);
      const tip = (open ? T('Untermenü zuklappen') : T('Untermenü aufklappen')) + ': ' + label;
      b.setAttribute('aria-expanded', String(open));
      b.setAttribute('aria-label', tip);
      b.title = tip;
      const sub = wrap.querySelector('.gw-ms');
      if (sub) { if (open) sub.removeAttribute('inert'); else sub.setAttribute('inert', ''); }
      if (save) gwMenuSave(id, open);
      if (onChange) onChange(open);
    };
    b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); setOpen(!wrap.classList.contains('open'), true); });
    return [b, setOpen];
  }
  // Zähler einer zugeklappten Gruppe am Eltern-Eintrag (Summe der Zähler der Unterseiten)
  function gwMenuCounts() {
    document.querySelectorAll('.gw-mg').forEach((g) => {
      const sum = g.querySelector('.gw-msum');
      if (!sum) return;
      let n = 0;
      if (!g.classList.contains('open')) g.querySelectorAll('.gw-ms .navcount, .gw-ms .mb-cnt').forEach((x) => { n += parseInt(x.textContent, 10) || 0; });
      sum.textContent = n ? (n > 99 ? '99+' : String(n)) : '';
    });
  }
  setInterval(() => { if (document.visibilityState === 'visible') gwMenuCounts(); }, 1500);

  // Desktop: die Seitenleiste von shell() umbauen (Einträge, Zähler und Hervorhebung bleiben erhalten)
  function gwMenuApply(nav, path) {
    const on = path ? gwMatch(path, [...NAV, ...NAV_MORE]) : null;
    const act = on ? on[0] : null;
    const st = gwMenuState();
    const links = () => [...nav.querySelectorAll('a')];
    const linkOf = (k) => links().find((a) => a.getAttribute('href') === '#/' + k);
    const mkLink = (k) => { const it = gwMenuItem(k); return h('a', { href: '#/' + k }, icon(it[2]), h('span', {}, it[1])); };
    const grpOf = (keys) => { for (const k of keys) { const a = linkOf(k); if (a) return a.closest('.navgrp'); } return null; };
    let devGrp = grpOf(GW_MENU_DEV), prev = null;
    for (const [id, label, ic, kids] of GW_MENU) {
      const allowed = kids.filter((k) => can(k) && gwMenuItem(k));
      if (!allowed.length) continue;
      const present = allowed.map(linkOf).filter(Boolean);
      // Platz: erster vorhandener Untereintrag, sonst hinter die vorige Gruppe, sonst ans Ende von «Entwicklung»
      const place = (el) => {
        if (present[0]) present[0].before(el);
        else if (prev && prev.isConnected) prev.after(el);
        else {
          if (!devGrp) {
            devGrp = h('div', { class: 'navgrp' }, h('div', { class: 'navlbl' }, T('Entwicklung')));
            const people = grpOf(['chat', 'team']);
            if (people) people.before(devGrp); else nav.append(devGrp);
          }
          devGrp.append(el);
        }
      };
      const kidLinks = allowed.map((k) => linkOf(k) || mkLink(k));
      kidLinks.forEach((a, i) => { a.classList.toggle('on', allowed[i] === act); a.classList.add('gw-mc'); });
      if (allowed.includes(act)) nav.querySelectorAll('a.on').forEach((a) => { if (!kidLinks.includes(a)) a.classList.remove('on'); });
      if (allowed.length === 1) {
        kidLinks[0].classList.remove('gw-mc');
        if (!kidLinks[0].isConnected) place(kidLinks[0]);
        prev = kidLinks[0];
        continue;
      }
      const inside = allowed.includes(act);
      const wrap = h('div', { class: 'gw-mg', 'data-g': id, 'data-where': 'n' });
      const parent = h('a', { href: '#/' + allowed[0], class: 'gw-mp' + (inside ? ' sub-on' : '') }, icon(ic), h('span', {}, label), h('em', { class: 'navcount gw-msum' }));
      const [tgl, setOpen] = gwMenuToggle(wrap, id, label, () => gwMenuCounts());
      const sub = h('div', { class: 'gw-ms', id: 'gw-ms-' + id + '-n', role: 'group', 'aria-label': label });
      place(wrap);
      wrap.append(h('div', { class: 'gw-mh' }, parent, tgl), sub);
      sub.append(h('div', {}, kidLinks));
      setOpen(inside || !!st[id], false);
      parent.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' && !wrap.classList.contains('open')) { e.preventDefault(); setOpen(true, true); }
        else if (e.key === 'ArrowLeft' && wrap.classList.contains('open')) { e.preventDefault(); setOpen(false, true); }
      });
      sub.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') { e.preventDefault(); setOpen(false, true); parent.focus(); } });
      prev = wrap;
    }
    // Wiki: letzter Eintrag unter «Projekt», öffnet die Startseite des Wikis in einem neuen Tab (für alle sichtbar)
    const home = linkOf('');
    const pg = home ? home.closest('.navgrp') : nav.querySelector('.navgrp');
    if (pg && !pg.querySelector('.gw-wiki-nav')) {
      const a = h('a', { href: gwWikiHome(), target: '_blank', rel: 'noopener', class: 'gw-wiki-nav', title: T('Wiki öffnen (neuer Tab)') },
        icon('wiki'), h('span', {}, T('Wiki')), h('span', { class: 'gw-ext-w' }, icon('ext')));
      a.addEventListener('click', () => { a.href = gwWikiHome(); });
      pg.append(a);
    }
    setTimeout(gwMenuCounts, 0);
  }
  const gwMenuShell0 = shell;
  shell = function (path) {  // eslint-disable-line no-func-assign
    gwMenuPrep();
    const aside = gwMenuShell0(path);
    const nav = aside && aside.querySelector('nav.nav');
    if (nav) gwMenuApply(nav, path || '');
    return aside;
  };
  const gwMenuTabs0 = gwSubTabs;
  gwSubTabs = function (path) { gwMenuPrep(); return gwMenuTabs0(path); };  // eslint-disable-line no-func-assign

  // Handy: dasselbe im Blatt «Mehr»
  function gwMenuMobile(sheet, path) {
    const on = path ? gwMatch(path, [...NAV, ...NAV_MORE]) : null;
    const act = on ? on[0] : null;
    const st = gwMenuState();
    const rows = () => [...sheet.querySelectorAll('a.mb-row')];
    const rowOf = (k) => rows().find((a) => a.getAttribute('href') === '#/' + k);
    const chev = () => mobSvg('M9 5l7 7-7 7', 'mb-chev');
    const mkRow = (k) => { const it = gwMenuItem(k); return h('a', { href: '#/' + k, class: 'mb-row' }, h('span', { class: 'mb-rico' }, icon(it[2])), h('span', { class: 'grow' }, it[1]), chev()); };
    const listOf = (keys) => { for (const k of keys) { const r = rowOf(k); if (r) return r.closest('.mb-list'); } return null; };
    let devList = listOf(GW_MENU_DEV), prev = null;
    for (const [id, label, ic, kids] of GW_MENU) {
      const allowed = kids.filter((k) => can(k) && gwMenuItem(k));
      if (!allowed.length) continue;
      const present = allowed.map(rowOf).filter(Boolean);
      const place = (el) => {
        if (present[0]) present[0].before(el);
        else if (prev && prev.isConnected) prev.after(el);
        else {
          if (!devList) {
            devList = h('div', { class: 'mb-list' });
            const sec = h('section', { class: 'mb-grp' }, h('div', { class: 'mb-lbl' }, T('Entwicklung')), devList);
            const people = listOf(['chat', 'team']);
            const foot = sheet.querySelector('.mb-foot');
            if (people) people.closest('.mb-grp').before(sec); else if (foot) foot.before(sec); else sheet.append(sec);
          }
          devList.append(el);
        }
      };
      const kidRows = allowed.map((k) => rowOf(k) || mkRow(k));
      kidRows.forEach((a, i) => a.classList.toggle('on', allowed[i] === act));
      if (allowed.length === 1) { if (!kidRows[0].isConnected) place(kidRows[0]); prev = kidRows[0]; continue; }
      const inside = allowed.includes(act);
      const wrap = h('div', { class: 'gw-mg gw-mbg', 'data-g': id, 'data-where': 'm' });
      const parent = h('a', { href: '#/' + allowed[0], class: 'gw-mbl' + (inside ? ' sub-on' : '') }, h('span', { class: 'mb-rico' }, icon(ic)), h('span', { class: 'grow' }, label),
        h('em', { class: 'mb-cnt gw-msum' }));
      const [tgl, setOpen] = gwMenuToggle(wrap, id, label, () => gwMenuCounts());
      const sub = h('div', { class: 'gw-ms', id: 'gw-ms-' + id + '-m', role: 'group', 'aria-label': label });
      place(wrap);
      wrap.append(h('div', { class: 'mb-row gw-mbp' }, parent, tgl), sub);
      kidRows.forEach((r) => r.classList.add('sub'));
      sub.append(h('div', {}, kidRows));
      setOpen(inside || !!st[id], false);
      prev = wrap;
    }
    const home = rowOf('');
    const list = home ? home.closest('.mb-list') : sheet.querySelector('.mb-list');
    if (list && !list.querySelector('.gw-wiki-nav')) {
      list.append(h('a', { href: gwWikiHome(), target: '_blank', rel: 'noopener', class: 'mb-row gw-wiki-nav', title: T('Wiki öffnen (neuer Tab)') },
        h('span', { class: 'mb-rico' }, icon('wiki')), h('span', { class: 'grow' }, T('Wiki')), h('span', { class: 'gw-ext-w' }, icon('ext'))));
    }
    gwMenuCounts();
  }
  const gwMenuSheet0 = mobSheet;
  mobSheet = function (path) {  // eslint-disable-line no-func-assign
    gwMenuPrep();
    const had = document.querySelector('.mb-scrim');
    gwMenuSheet0(path);
    const sheet = !had && document.querySelector('.mb-scrim .mb-sheet');
    if (sheet) gwMenuMobile(sheet, path || '');
  };
  // </gw-menue>
  // <gw-teamagenten> ------------------------------------------------------------ Team: eigene Agenten je Entwickler, Stand für alle
  // Seite «Agenten und Rollen»: «Mein Team von Agenten» (anlegen, Schlüssel mit Anleitung) und «Alle im Projekt» (Entwickler,
  // ihre Agenten, Werkzeug, Stand). Admins sehen darunter wie bisher Generator, alle Agenten, Grundsätze und Anweisungsdateien.
  const gwAgentsAdminView = VIEWS.agenten;
  const gwAgo = (iso) => { const n = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000)); return isNaN(n) ? '–' : n < 1 ? T('gerade eben') : T('vor N Min.').replace('N', n); };
  const gwCmdFor = (p) => ({ 'claude-code': 'claude -p', codex: 'codex exec -', ollama: 'ollama run llama4' }[p] || T('<dein KI-Befehl>'));
  function gwAgentStatus(a) {
    if (!a.active) return badge(T('pausiert'));
    if (a.working && a.working.length) return h('span', { class: 'gw-tm-work' }, badge(T('arbeitet an'), 'ok'), ' ', a.working.map((w) => h('a', { href: '#/auftraege/' + w.id }, '#' + w.id + ' ' + w.title)));
    if (a.online) return badge(T('online'), 'ok');
    return h('span', { class: 'muted small' }, a.last_seen ? T('zuletzt aktiv ') + fmtDate(a.last_seen) : T('noch nie verbunden'));
  }
  function gwKeyGuide(d, a, key) {
    const proj = d.project !== 'main' ? '\n$env:GILDWERK_PROJECT = "' + d.project + '"' : '';
    return h('div', { class: 'stack gw-tm-key' },
      h('p', { class: 'warn-box' }, T('Nur jetzt sichtbar. Der Schlüssel gehört zu deinem Konto und nur zu diesem Agenten: nie ins Repo, ins Spiel oder in einen Chat legen. Ein neuer Schlüssel ersetzt den alten.')),
      codeBox(key), h('div', { class: 'row' }, btn(T('Schlüssel kopieren'), () => copyText(key), 'small')),
      h('h3', {}, T('So verbindest du den Agenten')),
      h('ol', { class: 'gw-tm-steps' },
        h('li', {}, T('Auf deinem Rechner: Python 3 und dein KI-Werkzeug (z. B. Claude Code oder Codex) mit deinem eigenen Abo anmelden.')),
        h('li', {}, T('gildwerk.py aus dem Gildwerk-Ordner tools in den Ordner deines Spiels kopieren (ohne Zusatzpakete).')),
        h('li', {}, T('In PowerShell im Ordner des Spiels:'))),
      codeBox('$env:GILDWERK_URL = "' + d.portal + '"\n$env:GILDWERK_KEY = "' + key + '"' + proj + '\npython gildwerk.py instructions\npython gildwerk.py stand\npython gildwerk.py run --cmd "' + gwCmdFor(a.provider) + '"'),
      h('p', { class: 'muted small' }, T('instructions schreibt CLAUDE.md und AGENTS.md, stand zeigt, wer woran arbeitet, run holt KI-Aufträge deiner Rolle und meldet jede Minute einen Herzschlag. Ohne Herzschlag gibt das Portal einen KI-Auftrag nach ') + d.timeout_min + T(' Minuten wieder frei.')),
      h('p', {}, T('Oder als MCP-Anbindung in Claude Code:')),
      codeBox('claude mcp add --transport http gildwerk ' + d.mcp + ' --header "X-Api-Key: ' + key + '"' + (d.project !== 'main' ? ' --header "X-K9-Project: ' + d.project + '"' : '')));
  }
  function gwTeamCards(d) {
    const roleOpts = Object.entries(d.templates).map(([k, v]) => [k, T(v.label)]);
    const provOpts = Object.entries(d.providers).map(([k, v]) => [k, T(v)]);
    const roleName = (r) => T((d.templates[r] || {}).label || r);
    const provName = (a) => T(d.providers[a.provider] || a.provider) + (a.model ? ' · ' + a.model : '');
    const mineRow = (a) => {
      const keyOut = h('div');
      const name = h('input', { type: 'text', value: a.name, maxlength: 60 });
      const role = select(roleOpts.some(([k]) => k === a.role) ? roleOpts : [[a.role, a.role], ...roleOpts], a.role);
      const prov = select(provOpts, a.provider);
      const model = h('input', { type: 'text', value: a.model || '', maxlength: 80, placeholder: T('z. B. claude-opus-5-5, gpt-6, llama4') });
      return h('div', { class: 'card flat stack gw-tm' + (a.active ? '' : ' muted') },
        h('div', { class: 'gw-tm-h' }, icon('bot'), h('b', {}, a.name), h('span', { class: 'muted small' }, roleName(a.role) + ' · ' + provName(a)), gwAgentStatus(a)),
        h('div', { class: 'muted small' }, a.key ? T('Schlüssel ') + a.key.prefix + '… · ' + (a.key.last_used ? T('zuletzt benutzt ') + fmtDate(a.key.last_used) : T('noch nie benutzt')) : T('Noch kein Schlüssel – ohne Schlüssel kann sich der Agent nicht verbinden.')),
        h('div', { class: 'row' },
          btn(a.key ? T('Neuen Schlüssel erzeugen') : T('Schlüssel erzeugen'), () => run(async () => {
            if (a.key && !confirm(T('Der bisherige Schlüssel dieses Agenten gilt danach nicht mehr. Weiter?'))) return;
            const r = await api('POST', 'agents/' + a.id + '/key', {});
            keyOut.replaceChildren(gwKeyGuide(d, a, r.key));
          }), a.key ? 'small' : 'primary small'),
          a.key ? btn(T('Schlüssel sperren'), () => { if (confirm(T('Schlüssel sperren? Der Agent kann sich dann nicht mehr verbinden.'))) run(async () => { await api('DELETE', 'agents/' + a.id + '/key'); render(); }); }, 'small') : null,
          btn(a.active ? T('Pausieren') : T('Aktivieren'), () => run(async () => { await api('PATCH', 'agents/' + a.id, { active: !a.active }); render(); }), 'small'),
          btn(T('Löschen'), () => { if (confirm(T('Agent und seinen Schlüssel löschen?'))) run(async () => { await api('DELETE', 'agents/' + a.id); render(); }); }, 'danger small')),
        h('details', {}, h('summary', {}, T('Bearbeiten')),
          h('div', { class: 'stack' }, h('div', { class: 'gw-grid' }, field(T('Name'), name), field(T('Rolle'), role), field(T('Werkzeug'), prov), field(T('Modell'), model)),
            h('div', { class: 'row' }, btn(T('Speichern'), () => run(async () => { await api('PATCH', 'agents/' + a.id, { name: name.value.trim(), role: role.value, provider: prov.value, model: model.value.trim() }); render(); }, T('Gespeichert.')), 'primary')))),
        keyOut);
    };
    const mine = d.agents.filter((a) => a.mine);
    const nName = h('input', { type: 'text', maxlength: 60, placeholder: T('Name, z. B. Lisas Claude') });
    const nRole = select(roleOpts, 'entwickler');
    const nProv = select(provOpts, 'claude-code');
    const nModel = h('input', { type: 'text', maxlength: 80, placeholder: T('Modell (optional)') });
    const add = h('div', { class: 'row gw-add' }, nName, nRole, nProv, nModel, btn(T('Agent anlegen'), () => run(async () => {
      await api('POST', 'agents', { name: nName.value.trim(), role: nRole.value, provider: nProv.value, model: nModel.value.trim() }); render();
    }), 'primary'));
    const myCard = h('div', { class: 'card stack' }, h('h2', {}, T('Mein Team von Agenten')),
      h('p', { class: 'muted' }, T('Verbinde deine eigenen Agenten mit diesem Projekt. Jeder Agent bekommt einen eigenen Schlüssel, der zu deinem Konto gehört: Er arbeitet mit deinen Rechten und deinem KI-Abo, und alle sehen, woran er gerade arbeitet.')),
      mine.length ? mine.map(mineRow) : h('div', { class: 'empty' }, T('Du hast noch keinen eigenen Agenten.')), add);
    const groups = new Map();
    gwReal(d.agents).forEach((a) => { const k = a.owner || T('Projekt (ohne Besitzer)'); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(a); });
    const tout = h('input', { type: 'number', min: 2, max: 1440, value: d.timeout_min, style: 'width:90px' });
    const allCard = h('div', { class: 'card stack' }, h('h2', {}, T('Alle im Projekt')),
      h('p', { class: 'muted' }, T('Wer arbeitet mit: Entwickler, ihre Agenten, Werkzeug und Stand. «online» heisst: in den letzten 5 Minuten verbunden.')),
      groups.size ? [...groups].map(([owner, list]) => h('div', { class: 'gw-tm-grp' },
        h('div', { class: 'gw-tm-owner' }, icon('user'), h('b', {}, owner), h('span', { class: 'muted small' }, ' · ' + list.length + ' ' + (list.length === 1 ? T('Agent') : T('Agenten')))),
        h('table', { class: 'gw-tm-tab' }, h('tbody', {}, list.map((a) => h('tr', {}, h('td', {}, h('b', {}, a.name)), h('td', {}, roleName(a.role)), h('td', {}, provName(a)), h('td', {}, gwAgentStatus(a)))))))) :
        h('div', { class: 'empty' }, T('Noch keine Agenten im Projekt.')),
      isAdmin() ? h('div', { class: 'row' }, h('span', {}, T('Aufträge ohne Herzschlag zurück auf «offen» nach')), tout, h('span', {}, T('Minuten')),
        btn(T('Speichern'), () => run(async () => { await api('PATCH', 'team/settings', { timeout_min: +tout.value }); render(); }, T('Gespeichert.')), 'small'))
        : h('p', { class: 'muted small' }, T('Aufträge ohne Herzschlag gehen nach ') + d.timeout_min + T(' Minuten zurück auf «offen».')));
    return [myCard, allCard];
  }
  VIEWS.agenten = async (main, parts) => {
    if (isAdmin()) {
      await gwAgentsAdminView(main, parts);
      const d = await api('GET', 'agents');
      const head = main.querySelector('.head');
      if (head) head.after(...gwTeamCards(d)); else main.prepend(...gwTeamCards(d));
      return;
    }
    const d = await api('GET', 'agents');
    const files = h('div', { class: 'card stack' }, h('h2', {}, T('Anweisungsdateien')),
      h('p', { class: 'muted' }, T('CLAUDE.md und AGENTS.md erklären deinen Agenten das Projekt und die Zusammenarbeit im Team. Lege sie ins Hauptverzeichnis des Spiel-Repos.')),
      h('div', { class: 'row' },
        btn(T('CLAUDE.md herunterladen'), () => run(async () => saveFile('CLAUDE.md', (await api('GET', 'agents/files')).claude_md)), 'primary'),
        btn(T('AGENTS.md herunterladen'), () => run(async () => saveFile('AGENTS.md', (await api('GET', 'agents/files')).agents_md)))));
    clear(main).append(header(T('Agenten und Rollen'), T('Verbinde deine eigenen Agenten mit dem Projekt und sieh, wer woran arbeitet.'), h('a', { class: 'btn', href: '#/auftraege' }, T('Zu den KI-Aufträgen'))),
      ...gwTeamCards(d), files);
  };
  // Auftragsbrett: Wer (Agent und Entwickler) arbeitet an einem Auftrag, an wen ist er gerichtet
  function gwJobLive(j) {
    if (j.status !== 'in_arbeit' || !j.claimed_name) return null;
    return h('div', { class: 'gw-job-live small' }, icon('bot'), h('span', {}, T('Agent ') + j.claimed_name + ' · ' + T('Entwickler ') + (j.claimed_owner || '–') + (j.beat_at ? ' · ' + T('Herzschlag ') + gwAgo(j.beat_at) : '')));
  }
  function gwJobRows(j) {
    return [j.claimed_name ? sideRow('spark', T('Agent'), j.claimed_name + (j.claimed_owner ? ' · ' + T('Entwickler ') + j.claimed_owner : '')) : null,
      j.status === 'in_arbeit' && j.beat_at ? sideRow('log', T('Herzschlag'), gwAgo(j.beat_at)) : null,
      j.assignee_name ? sideRow('user', T('Für Entwickler'), j.assignee_name) : null];
  }
  function gwAssignSelect(d, job) {
    const cur = job ? (job.agent_id ? 'a:' + job.agent_id : job.assignee_user ? 'u:' + job.assignee_user : '') : '', me = state.user && state.user.id;  // <gw-sicherheit2:assign>
    const opts = [['', T('jeder passende Agent der Rolle')], ...(d.people || []).filter((p) => isAdmin() || p.id === me || 'u:' + p.id === cur).map((p) => ['u:' + p.id, T('Entwickler: ') + p.display_name]),
      ...gwReal(d.agents).filter((a) => a.active && (isAdmin() || a.owner_id === me || 'a:' + a.id === cur)).map((a) => ['a:' + a.id, T('Agent: ') + a.name + (a.owner ? ' (' + a.owner + ')' : '')])];
    return select(opts, job ? (job.agent_id ? 'a:' + job.agent_id : job.assignee_user ? 'u:' + job.assignee_user : '') : '');
  }
  const gwAssignValue = (s) => ({ agent_id: s.value.startsWith('a:') ? +s.value.slice(2) : null, assignee_user: s.value.startsWith('u:') ? +s.value.slice(2) : null });
  // Agenten-Menü oben rechts: «N Agenten aktiv»
  function gwTeamLine() {
    const el = h('a', { class: 'ag-state ag-team', href: '#/agenten' });
    const fill = () => { const n = (gwPulsCache && gwPulsCache.team_active) || 0; clear(el).append(h('i', { class: n ? 'on' : '' }), n === 1 ? T('1 Agent aktiv') : n + T(' Agenten aktiv')); };
    fill();
    gwPuls().then(() => { if (el.isConnected) fill(); });
    return el;
  }
  // Statistik: KI-Verbrauch und Arbeitszeit je Entwickler und Agent (letzte 30 Tage)
  const gwStatsView = VIEWS.statistik;
  if (gwStatsView) VIEWS.statistik = async (main, parts) => {
    await gwStatsView(main, parts);
    let u;
    try { u = await api('GET', 'team/usage?days=30'); } catch (e) { return; }
    const fmt = (m) => (m >= 60 ? Math.floor(m / 60) + T(' Std. ') : '') + Math.round(m % 60) + T(' Min');
    main.append(h('div', { class: 'card stack gw-tm-usage', style: 'margin-top:16px' }, h('h2', {}, T('KI-Verbrauch je Entwickler und Agent (30 Tage)')),
      h('p', { class: 'muted' }, T('Jeder Agent arbeitet mit dem Abo seines Entwicklers. Arbeitszeit aus abgeschlossenen Aufträgen, Verbrauch über agents/usage.')),
      u.rows.length ? h('table', { class: 'gw-tm-tab' }, h('thead', {}, h('tr', {}, h('th', {}, T('Entwickler')), h('th', {}, T('Agent')), h('th', {}, T('Arbeitszeit')), h('th', {}, T('Verbrauch')))),
        h('tbody', {}, u.rows.map((r) => h('tr', { class: r.user_id === u.me ? 'gw-tm-me' : '' }, h('td', {}, r.developer), h('td', {}, r.agent), h('td', {}, fmt(r.minutes)),
          h('td', {}, Object.entries(r.usage).map(([unit, n]) => n.toLocaleString(k9Lang.locale) + ' ' + unit).join(' · ') || '–'))))) :
        h('div', { class: 'empty' }, T('Noch keine Einträge von Agenten.'))));
  };
  // </gw-teamagenten>
  // <gw-teamrollen> ------------------------------------------------------------ Teamrollen: Rechte-Vorlagen für Konten
  // Eine Teamrolle legt je Seite fest: aus, lesen oder bearbeiten, dazu Zusatzrechte. Ein Konto kann mehrere haben (es gilt die
  // Vereinigung, bearbeiten schlägt lesen). «Angepasst» = eigene Auswahl statt Rolle. Der Server schreibt die Rechte ins Konto,
  // deshalb gelten Seitenleiste, Handy-Leiste und Suche (über can()) ohne weiteres.
  const TR = { roles: null, filter: '' };
  const TR_COLORS = [['accent', T('Akzent')], ['cyan', T('Türkis')], ['good', T('Grün')], ['warn', T('Gelb')], ['bad', T('Rot')], ['steel', T('Grau')]];
  const TR_ICONS = ['team', 'code', 'book', 'cube', 'bulb', 'spark', 'bug', 'gauge', 'bars', 'poll', 'flask', 'hand', 'chat', 'globe', 'lock', 'user', 'bell', 'flag', 'log'];
  const TR_LEVEL = [['', T('aus')], ['r', T('lesen')], ['w', T('bearbeiten')]];
  const TR_PERM = { storybauer: [T('Storybauer benutzen'), T('Mit der KI an der Geschichte arbeiten.')], builds: [T('Builds eintragen'), T('Neue Builds eintragen und Angaben ändern (sonst nur Admins).')],
    projects: [T('Projekte verwalten'), T('Projekte anlegen und archivieren (sonst nur Admins).')],
    finanzen: [T('Finanzen'), T('Ausgaben und Budgets sehen und erfassen, Beträge in der Statistik (sonst nur Admins).')] };  // <gw-statistik2:perm>
  const TR_NOTE = () => ({ team: T('immer'), 'code/audits': T('wie Code'), test: T('mit Builds oder Bugs'), agenten: T('mit KI-Aufträgen'),
    anbindung: T('nur mit allen Seiten'), verbinden: T('immer') });
  const trIds = (v) => (Array.isArray(v) ? v : String(v || '').split(',').filter(Boolean)).map(Number);
  const trRole = (id) => (TR.roles || []).find((r) => r.id === id);
  async function trLoad(force) {
    if (!TR.roles || force) { try { TR.roles = (await api('GET', 'team-roles')).roles; } catch (e) { TR.roles = []; } }
    return TR.roles;
  }
  function trPerm(k) { return isAdmin() || !!(state.user && (k === 'storybauer' ? state.user.storybauer : (state.user.perms || []).includes(k))); }
  function trBadge(r, custom) {
    return h('span', { class: 'tr-badge', 'data-c': r.color || 'accent', title: r.description ? T(r.description) : null },
      icon(ICONS[r.icon] ? r.icon : 'team'), h('span', {}, T(r.name)), custom ? h('small', {}, T('angepasst')) : null);
  }
  function trBadges(u) {
    const list = trIds(u.team_role).map(trRole).filter(Boolean);
    if (list.length) return h('span', { class: 'tr-badges' }, list.map((r) => trBadge(r, !!u.team_custom)));
    if (u.role === 'admin') return h('span', { class: 'muted small' }, T('alles'));
    return h('span', { class: 'muted small' }, u.pages && u.pages !== '*' ? T('eigene Auswahl') : T('ohne Teamrolle'));
  }
  // Seitenwerte <-> Stufen je Seite ('' aus, 'r' lesen, 'w' bearbeiten). pages: Liste wie ['bugs', 'ideen:r'], null = alles.
  function gwSec2Hint() {  // <gw-sicherheit2:hint>
    return T('«Alle Seiten» (Standard ohne Teamrolle) umfasst A.I Testspieler, A.I Memory, Gesamtbild, Aufgaben und Projekte nicht. Diese gelten nur, wenn sie hier ausdrücklich auf lesen oder bearbeiten stehen.');
  }
  function trLevels(pages) {
    const m = {};
    const star = !pages || pages.includes('*');  // <gw-sicherheit2> «*» = alle bisherigen Seiten, die neuen nur ausdrücklich
    for (const [k] of PAGES) m[k] = pages && pages.includes(k) ? 'w' : pages && pages.includes(k + ':r') ? 'r' : star && !GW_NEW5.includes(k) ? 'w' : '';
    return m;
  }
  function trPagesOf(levels) {
    const v = PAGES.map(([k]) => (levels[k] === 'w' ? k : levels[k] === 'r' ? k + ':r' : '')).filter(Boolean);
    return v;  /* <gw-sicherheit2> immer als Liste: «alle» umfasst die neuen Seiten nicht */
  }
  const trRawPages = (raw) => (!raw || raw === '*' ? null : raw === '-' ? [] : String(raw).split(','));
  function trUnion(ids) {
    const lv = trLevels([]), perms = new Set();
    for (const r of ids.map(trRole).filter(Boolean)) {
      const l = trLevels(r.pages);
      for (const k in l) if (l[k] === 'w' || (l[k] === 'r' && lv[k] !== 'w')) lv[k] = l[k];
      r.perms.forEach((p) => perms.add(p));
    }
    return { levels: lv, perms };
  }
  // Gruppen wie in der Seitenleiste; Seiten ohne eigenen Schlüssel stehen mit einem Hinweis dabei.
  function trGroups() {
    const seen = new Set(['', 'konto']), out = [];
    const more = typeof NAV_MORE !== 'undefined' ? NAV_MORE : [], alias = typeof GW_ALIAS !== 'undefined' ? GW_ALIAS : {};
    for (const [g, items] of [...NAV, ...more.filter(([g2]) => g2)]) {
      const list = items.filter(([k]) => !seen.has(k)).map(([k, l]) => [k, l]);
      list.forEach(([k]) => seen.add(k));
      if (list.length) out.push([g, list]);
    }
    for (const [, items] of more.filter(([g2]) => !g2)) for (const [k, l] of items) {
      if (seen.has(k)) continue;
      seen.add(k);
      const parent = alias[k] || k.split('/')[0];
      const grp = out.find(([, list]) => list.some(([x]) => x === parent));
      if (grp) grp[1].splice(grp[1].findIndex(([x]) => x === parent) + 1, 0, [k, l]); else out.push([T('Weitere'), [[k, l]]]);
    }
    const rest = PAGES.filter(([k]) => !seen.has(k));
    if (rest.length) out.push([T('Weitere'), rest]);
    return out;
  }
  // Matrix Seiten × aus / lesen / bearbeiten. levels und perms werden direkt geändert.
  function trMatrix(levels, perms, fixedChat) {
    const notes = TR_NOTE();
    const seg = (k, label) => {
      const el = h('div', { class: 'tr-seg', role: 'radiogroup', 'aria-label': label });
      const draw = () => add(clear(el), TR_LEVEL.map(([v, l]) => h('button', { type: 'button', role: 'radio', 'aria-checked': String((levels[k] || '') === v),
        class: (levels[k] || '') === v ? 'on' : '', 'data-v': v, onclick: () => { levels[k] = v; draw(); } }, l)));
      draw();
      return el;
    };
    const toggle = (p) => h('label', { class: 'tr-perm', title: TR_PERM[p][1] }, h('input', { type: 'checkbox', checked: perms.has(p),
      onchange: (e) => { if (e.target.checked) perms.add(p); else perms.delete(p); } }), h('span', {}, TR_PERM[p][0]));
    return h('div', { class: 'tr-matrix' }, h('p', { class: 'muted small gw-sec2-hint' }, gwSec2Hint()), trGroups().map(([g, items]) => h('div', { class: 'tr-grp' }, h('div', { class: 'tr-glbl' }, g),
      items.map(([k, label]) => {
        let ctl;
        if (k === 'chat' && fixedChat) ctl = h('span', { class: 'tr-note' }, T('immer'));
        else if (PAGES.some(([p]) => p === k)) ctl = seg(k, label);
        else if (k === 'storybauer') ctl = toggle('storybauer');
        else ctl = h('span', { class: 'tr-note' }, notes[k] || (ADMIN_ONLY.includes(k) ? T('nur Admin') : T('immer')));
        return h('div', { class: 'tr-row' }, h('span', { class: 'tr-lbl' }, label,
          k === 'auftraege' ? h('small', {}, T('bearbeiten = KI-Aufträge geben, eigene Agenten verbinden')) : k === 'aufgaben' ? h('small', {}, T('eigene Aufgaben beantworten geht immer; bearbeiten = Aufgaben stellen und zuweisen')) : k === 'projekte' ? h('small', {}, T('Anlegen, Umbenennen und Archivieren nur mit «Projekte verwalten»')) : null), ctl, k === 'builds' ? toggle('builds') : k === 'projekte' ? toggle('projects') : k === 'statistik' ? toggle('finanzen') /* <gw-statistik2:toggle> */ : null);
      }))));
  }
  function trSummary(levels, perms) {
    const of = (v) => PAGES.filter(([k]) => levels[k] === v).map(([, l]) => l);
    const line = (label, list) => (list.length ? h('div', { class: 'tr-sumrow' }, h('b', {}, label), h('span', {}, list.join(', '))) : null);
    const w = of('w'), r = of('r'), x = [...perms].filter((p) => TR_PERM[p]).map((p) => TR_PERM[p][0]);
    return h('div', { class: 'tr-sum' }, line(T('Bearbeiten'), w), line(T('Nur lesen'), r), line(T('Zusatzrechte'), x),
      !w.length && !r.length ? h('div', { class: 'muted small' }, T('Keine Seite freigegeben (Übersicht, Team und Konto sieht jeder).')) : null);
  }
  // Auswahl von Teamrollen (Kästchen). withCustom: zusätzlich «angepasst».
  function trPick(selected, withCustom, onchange) {
    const ids = new Set(selected || []);
    const custom = h('input', { type: 'checkbox' });
    const el = h('div', { class: 'tr-pick' },
      (TR.roles || []).length ? h('div', { class: 'tr-chips' }, TR.roles.map((r) => h('label', { class: 'tr-chip', 'data-c': r.color, title: T(r.description || '') },
        h('input', { type: 'checkbox', checked: ids.has(r.id), onchange: (e) => { if (e.target.checked) ids.add(r.id); else ids.delete(r.id); if (onchange) onchange(); } }),
        icon(ICONS[r.icon] ? r.icon : 'team'), h('span', {}, T(r.name))))) : h('p', { class: 'muted small' }, T('Noch keine Teamrollen.')),
      withCustom ? h('label', { class: 'tr-perm' }, custom, h('span', {}, T('Angepasst: die Seitenauswahl unten gilt statt der Teamrolle'))) : null);
    return { el, ids, body: () => ({ team_roles: [...ids], custom: !!(withCustom && custom.checked && ids.size) }) };
  }
  // <gw-runde3:rolepick> Rolle im Team: «Admin» als erste, klar markierte Wahl, dann die Teamrollen. Admin + Teamrollen geht.
  // users.role folgt der Admin-Wahl (Server: admin=true/false); die alte Angabe role bleibt für Skripte gültig.
  let r3RightsOpen = null;  // im Assistenten: Rollen & Rechte als Fenster statt Seitenwechsel
  function r3RightsLink() {
    return h('p', { class: 'muted small r3-rolelink' }, T('Was darf welche Rolle? '),
      h('a', { href: '#/team/rollen', onclick: (e) => { if (r3RightsOpen) { e.preventDefault(); r3RightsOpen(); } } }, T('→ Rollen & Rechte')));
  }
  function r3RolePick(selected, isAdm, withCustom, onchange) {
    const adm = h('input', { type: 'checkbox', checked: !!isAdm, onchange: () => { if (onchange) onchange(); } });
    const pick = trPick(selected, withCustom, onchange);
    const el = h('div', { class: 'r3-rolepick' },
      h('label', { class: 'tr-chip r3-admin', 'data-c': 'bad' }, adm, icon('lock'), h('span', {}, h('b', {}, T('Admin')), T(' – alles, auch Team, Rechte und Einstellungen'))),
      pick.el, r3RightsLink());
    return { el, adm, ids: pick.ids, body: () => ({ admin: adm.checked, role: adm.checked ? 'admin' : 'member', ...pick.body() }) };
  }
  function r3RoleCell(u) {
    const list = trIds(u.team_role).map(trRole).filter(Boolean);
    return h('span', { class: 'tr-badges' }, u.role === 'admin' ? badge(T('Admin'), 'hot') : null, list.map((r) => trBadge(r, !!u.team_custom)),
      !list.length && u.role !== 'admin' ? h('span', { class: 'muted small' }, u.pages && u.pages !== '*' ? T('eigene Auswahl') : T('ohne Teamrolle')) : null);
  }
  // Rechte eines Kontos: Teamrollen wählen oder anpassen
  function trUserEditor(u, box, done) {
    let custom = !!u.team_custom;
    const levels = trLevels(trRawPages(u.pages));
    const perms = new Set([...String(u.perms || '').split(',').filter(Boolean), ...(u.storybauer ? ['storybauer'] : [])]);
    const body = h('div', { class: 'tr-ubody' });
    const customBox = h('input', { type: 'checkbox', checked: custom, onchange: (e) => { custom = e.target.checked; draw(); } });
    const pick = trPick(trIds(u.team_role), false, () => draw());
    const adm = h('input', { type: 'checkbox', checked: u.role === 'admin', disabled: u.id === (state.user && state.user.id), onchange: () => draw() });  // <gw-runde3:edadmin>
    const pf = pfForm(u);
    function draw() {
      customBox.disabled = !pick.ids.size;
      if (adm.checked) { add(clear(body), h('p', { class: 'note' }, T('Admin: sieht und bearbeitet alles, auch Team, Rechte und Einstellungen. Teamrollen zeigen zusätzlich, was die Person im Team macht.'))); return; }
      const roleMode = pick.ids.size && !custom;
      const un = trUnion([...pick.ids]);
      add(clear(body), roleMode
        ? [h('p', { class: 'muted small' }, T('Es gelten die Rechte der gewählten Teamrollen. Ändert ein Admin eine Teamrolle, ändern sich die Rechte hier mit.')), trSummary(un.levels, un.perms)]
        : [h('p', { class: 'muted small' }, pick.ids.size ? T('Angepasst: eigene Auswahl statt Teamrolle. Änderungen an der Teamrolle wirken hier nicht.') : T('Ohne Teamrolle: Seiten einzeln wählen.')),
          trMatrix(levels, perms, false)]);
    }
    draw();
    const save = async () => {
      const b = { team_roles: [...pick.ids], custom: pick.ids.size ? custom : false };
      if (!adm.disabled) b.admin = adm.checked;  // <gw-runde3:edadmin>
      if (!adm.checked && (!pick.ids.size || custom)) Object.assign(b, { pages: trPagesOf(levels), perms: [...perms], storybauer: perms.has('storybauer') });
      Object.assign(b, pf.value());
      if (await run(() => api('PATCH', 'users/' + u.id, b), T('Rechte gespeichert.'))) done();
    };
    clear(box).append(h('div', { class: 'card tr-edit' }, h('h2', {}, T('Rolle & Rechte für ') + u.display_name),
      h('div', { class: 'tr-lab' }, T('Rolle im Team')),
      h('label', { class: 'tr-chip r3-admin', 'data-c': 'bad', title: adm.disabled ? T('Die eigene Admin-Rolle kannst du nicht ändern.') : null }, adm, icon('lock'), h('span', {}, h('b', {}, T('Admin')), T(' – alles, auch Team, Rechte und Einstellungen'))),
      pick.el, r3RightsLink(),
      h('details', { class: 'pagedet' }, h('summary', {}, T('Nur für Ausnahmen: Angepasst / sichtbare Seiten')),
        h('label', { class: 'tr-perm' }, customBox, h('span', {}, T('Angepasst (eigene Auswahl statt Teamrolle)')))),
      body,
      h('details', { class: 'pf-det' }, h('summary', {}, T('Profil und Kontakt')), h('div', { class: 'stack', style: 'margin-top:8px' }, pf.profile, pf.contact)),
      h('div', { class: 'row', style: 'margin-top:12px' }, btn(T('Speichern'), save, 'primary'), btn(T('Abbrechen'), () => clear(box), 'ghost'))));
    box.scrollIntoView({ block: 'start' });
  }
  // Filter über der Kontenliste
  function trFiltered(list) {
    const f = TR.filter;
    if (!f) return list;
    return list.filter((u) => (f === 'none' ? !trIds(u.team_role).length && u.role !== 'admin' : f === 'custom' ? !!u.team_custom
      : f === 'admin' ? u.role === 'admin' : trIds(u.team_role).includes(Number(f))));
  }
  function trFilterSel(onchange) {
    const sel = select([['', T('Alle Teamrollen')], ...(TR.roles || []).map((r) => [String(r.id), T(r.name)]), ['custom', T('Angepasst')],
      ['none', T('Ohne Teamrolle')], ['admin', T('Admins')]], TR.filter, { 'aria-label': T('Nach Teamrolle filtern') });
    sel.addEventListener('change', () => { TR.filter = sel.value; onchange(); });
    return sel;
  }
  // Reiter «Teamrollen» (nur Admins)
  async function trRolesView(main) {
    if (!isAdmin()) { clear(main).append(header(T('Rollen & Rechte')), h('div', { class: 'empty' }, T('Rollen & Rechte verwalten nur Admins.'))); return; }
    const roles = await trLoad(true);
    const box = h('div', {});
    const reload = () => trRolesView(main);
    const del = (r) => async () => {
      const msg = T('Teamrolle «') + T(r.name) + T('» löschen? Konten mit dieser Rolle behalten ihre jetzigen Rechte.');
      if (confirm(msg) && await run(() => api('DELETE', 'team-roles/' + r.id), T('Teamrolle gelöscht.'))) reload();
    };
    clear(main).append(header(T('Rollen & Rechte'), T('Hier legst du fest, wer was sieht und bearbeiten darf: je Teamrolle und Seite nicht sichtbar, lesen oder bearbeiten, dazu Zusatzrechte. Ändert sich eine Rolle, gilt das sofort für alle Konten mit dieser Rolle.'),
      btn(T('Neue Teamrolle'), () => trEditor(null, box, reload), 'primary')),
      box, r3Matrix(roles, reload),  // <gw-runde3:matrix> Übersicht Rollen × Seiten, Zellen direkt änderbar
      h('div', { class: 'tr-list' }, roles.map((r) => h('div', { class: 'card tr-card' },
        h('div', { class: 'tr-head' }, trBadge(r), h('span', { class: 'muted small' }, r.users === 1 ? T('1 Konto') : r.users + T(' Konten'))),
        r.description ? h('p', { class: 'muted small' }, T(r.description)) : null,
        trSummary(trLevels(r.pages), new Set(r.perms)),
        h('div', { class: 'row' }, btn(T('Bearbeiten'), () => trEditor(r, box, reload)), btn(T('Löschen'), del(r), 'danger'))))),
      roles.length ? '' : h('div', { class: 'empty' }, T('Noch keine Teamrollen.')),  // <gw-feinschliff:null>
      h('p', { class: 'muted small', style: 'margin-top:12px' }, T('Admins sehen und bearbeiten immer alles und brauchen keine Teamrolle. Übersicht, Team und Konto sieht jedes Konto.')));
  }
  function trEditor(r, box, done) {
    const name = h('input', { type: 'text', maxlength: 40, value: r ? r.name : '', placeholder: T('z. B. Level-Design') });
    const desc = h('textarea', { rows: 2, maxlength: 300, value: r ? r.description : '' });
    const color = select(TR_COLORS, r ? r.color : 'accent');
    const ic = select(TR_ICONS.filter((k) => ICONS[k]).map((k) => [k, k]), r ? r.icon : 'team');
    let levels = trLevels(r ? r.pages : ['chat']);
    const perms = new Set(r ? r.perms : []);
    const mwrap = h('div', {});
    const drawM = () => clear(mwrap).append(trMatrix(levels, perms, true));
    const all = (v) => () => { for (const k in levels) levels[k] = v; levels.chat = 'w'; drawM(); };
    drawM();
    const save = async () => {
      const b = { name: name.value, description: desc.value, color: color.value, icon: ic.value, pages: trPagesOf(levels), perms: [...perms] };
      if (await run(() => (r ? api('PATCH', 'team-roles/' + r.id, b) : api('POST', 'team-roles', b)), T('Teamrolle gespeichert.'))) { await trLoad(true); done(); }
    };
    clear(box).append(h('div', { class: 'card tr-edit' }, h('h2', {}, r ? T('Teamrolle bearbeiten') : T('Neue Teamrolle')),
      r && r.users ? h('p', { class: 'note' }, T('Änderungen gelten sofort für ') + (r.users === 1 ? T('1 Konto') : r.users + T(' Konten')) + T(' (ausser angepassten).')) : null,
      h('div', { class: 'grid g2c' }, field(T('Name'), name), field(T('Farbe'), color), field(T('Beschreibung'), desc), field(T('Symbol'), ic)),
      h('div', { class: 'row', style: 'margin:12px 0 4px' }, h('span', { class: 'tr-lab' }, T('Seiten')),
        btn(T('Alle bearbeiten'), all('w'), 'ghost'), btn(T('Alle lesen'), all('r'), 'ghost'), btn(T('Alle aus'), all(''), 'ghost')),
      mwrap,
      h('div', { class: 'row', style: 'margin-top:12px' }, btn(T('Speichern'), save, 'primary'), btn(T('Abbrechen'), () => clear(box), 'ghost'))));
    window.scrollTo(0, 0);
  }
  function trInviteBadges(i) {
    const list = trIds(i.team_role).map(trRole).filter(Boolean);
    return list.length ? [' ', h('span', { class: 'tr-badges' }, list.map((r) => trBadge(r)))] : null;
  }
  // Konto-Seite: eigene Teamrolle und was sie darf
  function trAccountCard() {
    const u = state.user;
    const card = h('div', { class: 'card stack tr-mine', style: 'margin-top:16px' }, h('h2', {}, T('Deine Teamrolle')));
    if (u.role === 'admin') { card.append(h('p', { class: 'muted' }, T('Admin: du siehst und bearbeitest alles.'))); return card; }
    const list = trIds(u.team_role).map(trRole).filter(Boolean);
    card.append(list.length ? h('div', { class: 'tr-badges' }, list.map((r) => trBadge(r, u.team_custom))) : h('p', { class: 'muted' }, T('Keine Teamrolle – ein Admin hat deine Seiten einzeln freigegeben.')));
    if (u.team_custom) card.append(h('p', { class: 'muted small' }, T('Angepasst: ein Admin hat deine Rechte einzeln eingestellt.')));
    const lv = {};
    for (const [k] of PAGES) lv[k] = !u.pages ? 'w' : u.pages.includes(k) ? ((u.readonly || []).includes(k) ? 'r' : 'w') : '';
    card.append(trSummary(lv, new Set([...(u.perms || []), ...(u.storybauer ? ['storybauer'] : [])])));
    return card;
  }
  if (!ADMIN_ONLY.includes('team/rollen')) ADMIN_ONLY.push('team/rollen');
  if (typeof GW_TABS !== 'undefined') GW_TABS.push([['team', 'team/rollen'], [['team', T('Konten'), 'team'], ['team/rollen', T('Rollen & Rechte'), 'lock']]]);
  const trTeamView = VIEWS.team;
  VIEWS.team = async (main, parts) => (parts && parts[0] === 'rollen' ? trRolesView(main) : trTeamView(main, parts));
  const trKontoView = VIEWS.konto;
  VIEWS.konto = async (main, parts) => {
    await trKontoView(main, parts);
    if (!state.user) return;
    await trLoad(true);
    const card = trAccountCard(), pref = main.querySelector('.pf-sec') || main.querySelector('.gw-prefs');
    if (pref) main.insertBefore(card, pref); else main.append(card);
  };
  // </gw-teamrollen>
  // <gw-teamrollen:pf> ---------- Profil: Konto-Seite, Profilkarte im Team, Felder im Rechte-Dialog
  const PF_CONTACT = [['email', T('E-Mail'), 'email', 120, T('name@beispiel.ch')], ['phone', T('Telefon'), 'tel', 40, T('+41 79 123 45 67')],
    ['contacts', T('Weitere Kontakte'), 'text', 300, T('z. B. Discord: name, Slack: @name')]];
  const PF_VIS = [['team', T('Team')], ['admin', T('nur Admins')]];
  const pfZones = () => { try { return Intl.supportedValuesOf('timeZone'); } catch (e) { return []; } };
  const pfFull = (u) => [u.first_name, u.last_name].filter(Boolean).join(' ');
  // Eingabefelder für ein Profil; value() liefert die Felder für PATCH me / PATCH users/<id>
  function pfForm(u) {
    const inp = (v, max, ph, type) => h('input', { type: type || 'text', maxlength: max, value: v || '', placeholder: ph || '' });
    const f = { display_name: inp(u.display_name, 40), first_name: inp(u.first_name, 40), last_name: inp(u.last_name, 60),
      title: inp(u.title, 60, T('z. B. Leveldesign, Musik, Projektleitung')), timezone: inp(u.timezone, 60, Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Zurich'),
      about: h('textarea', { rows: 3, maxlength: 600, value: u.about || '', placeholder: T('Ein, zwei Sätze: woran du arbeitest, wann man dich erreicht.') }),
      country: countrySelect(Object.keys(FX.countries), u.country || '') };
    if (!Object.keys(FX.countries).length) f.country.required = false;
    const zl = 'pf-zones-' + Math.random().toString(36).slice(2, 8);
    f.timezone.setAttribute('list', zl);
    const vis = {};
    const contacts = PF_CONTACT.map(([k, label, type, max, ph]) => {
      f[k] = inp(u[k], max, ph, type);
      vis[k] = select(PF_VIS, (u.profile_vis || ['contacts']).includes(k) ? 'team' : 'admin', { 'aria-label': label + ': ' + T('Sichtbarkeit') });
      return h('div', { class: 'pf-crow' }, field(label, f[k]), field(T('Sichtbar für'), vis[k]));
    });
    return {
      profile: [h('div', { class: 'grid g2c' }, field(T('Vorname'), f.first_name), field(T('Nachname'), f.last_name)),
        field(T('Anzeigename'), f.display_name, T('So sehen dich andere: bei Bugs, Ideen, im Chat und im Team.')),
        h('div', { class: 'grid g2c' }, field(T('Funktion'), f.title), field(T('Zeitzone'), f.timezone, T('Damit das Team weiss, wann du da bist.'))),
        field(T('Land'), f.country, T('Bestimmt die Währung, in der du alle Beträge siehst (umgerechnet zum aktuellen Kurs).')),
        h('datalist', { id: zl }, pfZones().map((z) => h('option', { value: z }))),
        field(T('Über mich'), f.about)],
      contact: contacts,
      value: () => {
        const out = {};
        for (const k of Object.keys(f)) out[k] = f[k].value;
        if (!out.country) delete out.country;  // ohne Länderliste nichts überschreiben
        out.profile_vis = PF_CONTACT.map(([k]) => k).filter((k) => vis[k].value === 'team');
        return out;
      },
    };
  }
  function pfAccountCards() {
    const form = pfForm(state.user);
    const save = async () => { await run(async () => { const r = await api('PATCH', 'me', form.value()); state.user = r.user; await loadPeople(); render(); }, T('Profil gespeichert.')); };
    return h('div', { class: 'grid g2 pf-grid', style: 'margin-top:16px' },
      h('div', { class: 'card form' }, h('h2', {}, T('Profil')), form.profile, h('div', {}, btn(T('Speichern'), save, 'primary'))),
      h('div', { class: 'card form' }, h('h2', {}, T('Kontakt')),
        h('p', { class: 'muted small csub' }, T('Je Feld wählen, wer es sieht. Admins sehen immer alles; Agenten und Spiel-Schlüssel bekommen nur, was für das Team sichtbar ist.')),
        form.contact, h('div', {}, btn(T('Speichern'), save, 'primary'))));
  }
  // Profilkarte beim Klick auf eine Person im Team
  function pfShow(u) {
    const p = Object.assign({}, people.byId.get(u.id) || {}, u);
    const close = () => { wrap.remove(); document.removeEventListener('keydown', esc); };
    const esc = (e) => { if (e.key === 'Escape') close(); };
    const row = (label, v, href) => (v ? h('div', { class: 'pf-row' }, h('span', { class: 'muted small' }, label), href ? h('a', { href }, v) : h('span', {}, v)) : null);
    let local = '';
    if (p.timezone) { try { local = new Date().toLocaleTimeString(k9Lang.locale, { timeZone: p.timezone, hour: '2-digit', minute: '2-digit' }); } catch (e) { local = ''; } }
    const roles = trIds(p.team_role).map(trRole).filter(Boolean);
    const card = h('div', { class: 'card pf-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': T('Profil von ') + p.display_name, tabindex: '-1' },
      h('div', { class: 'pf-top' }, ava(p, 64), h('div', { class: 'stack' }, h('h2', {}, p.display_name), pfFull(p) ? h('div', { class: 'muted' }, pfFull(p)) : null,
        p.title ? h('div', {}, p.title) : null, roles.length ? h('div', { class: 'tr-badges' }, roles.map((r) => trBadge(r))) : p.role === 'admin' ? badge(T('Admin'), 'hot') : null),
        h('button', { type: 'button', class: 'ghost pf-x', 'aria-label': T('Schliessen'), onclick: close }, '×')),
      p.about ? h('p', { class: 'pf-about' }, p.about) : null,
      h('div', { class: 'pf-rows' }, row(T('E-Mail'), p.email, p.email ? 'mailto:' + String(p.email).split('@').map(encodeURIComponent).join('@') : null), row(T('Telefon'), p.phone, p.phone ? 'tel:' + p.phone.replace(/[^0-9+]/g, '') : null),
        row(T('Weitere Kontakte'), p.contacts), row(T('Zeitzone'), p.timezone ? p.timezone + (local ? ' · ' + T('jetzt ') + local : '') : ''), row(T('Zuletzt da'), seen(p).text)),
      isAdmin() ? h('p', { class: 'muted small' }, T('Als Admin siehst du alle Felder, auch die nur für Admins.')) : null);
    const wrap = h('div', { class: 'pf-modal', onclick: (e) => { if (e.target === wrap) close(); } }, card);
    document.body.append(wrap);
    document.addEventListener('keydown', esc);
    card.focus();
  }
  // </gw-teamrollen:pf>
  // <gw-teamrollen:ta> ---------------------------------------------------- Aufgaben zuweisen, Filter, Zaehler; neue Seitenschluessel
  ['kitest', 'memory', 'gesamtbild', 'aufgaben', 'projekte'].forEach((k) => { if (ADMIN_ONLY.includes(k)) ADMIN_ONLY.splice(ADMIN_ONLY.indexOf(k), 1); });
  if (!PAGES.some((p) => p[0] === 'kitest')) PAGES.push(['kitest', T('A.I Testspieler')], ['memory', T('A.I Memory')], ['gesamtbild', T('Gesamtbild')], ['aufgaben', T('Aufgaben')], ['projekte', T('Projekte')]);
  ['kitest', 'memory', 'gesamtbild', 'aufgaben', 'projekte'].forEach((k) => { if (!WRITABLE.includes(k)) WRITABLE.push(k); });
  const TA = { filter: 'meine', data: null };
  function taFilter(d) {
    TA.data = d;
    const f = TA.filter, list = d.tasks || [];
    if (f === 'meine') return list.filter((t) => t.mine);
    if (f === 'frei') return list.filter((t) => !t.assignee_user && !t.assignee_role);
    if (f.startsWith('u:')) return list.filter((t) => String(t.assignee_user) === f.slice(2));
    if (f.startsWith('r:')) return list.filter((t) => !t.assignee_user && String(t.assignee_role) === f.slice(2));
    return list;
  }
  const taOpts = (d) => (d.people || []).map((p) => ['u:' + p.id, T('Person: ') + p.name]).concat((d.roles || []).map((r) => ['r:' + r.id, T('Teamrolle: ') + T(r.name)]));
  function taBar(redraw) {
    const d = TA.data || { tasks: [] }, open = (l) => l.filter((t) => t.status !== 'erledigt').length;
    const sel = select([['meine', T('Meine Aufgaben') + ' (' + open((d.tasks || []).filter((t) => t.mine)) + ')'], ['alle', T('Alle') + ' (' + open(d.tasks || []) + ')'],
      ['frei', T('Niemandem zugewiesen')]].concat(taOpts(d)), TA.filter);
    sel.addEventListener('change', () => { TA.filter = sel.value; redraw(); });
    const kids = [h('label', { class: 'ta-filter' }, h('span', { class: 'muted small' }, T('Anzeigen')), sel)];
    if (isAdmin()) {
      const box = h('input', { type: 'checkbox', checked: d.zaehler !== 'alle' });
      box.addEventListener('change', () => run(async () => { await api('POST', 'tasks/zaehler', { alle: !box.checked }); d.zaehler = box.checked ? 'meine' : 'alle'; await loadBell(); }, T('Gespeichert.')));
      kids.push(h('label', { class: 'ta-count' }, box, h('span', {}, T('Zähler in der Seitenleiste: nur meine Aufgaben'))));
    }
    return h('div', { class: 'ta-bar' }, kids);
  }
  // Auswahl «Zuständig» im Formular einer Aufgabe; eine neue Aufgabe übernimmt den gewählten Filter (Person oder Teamrolle).
  function taPick(t) {
    const d = TA.data || {};
    const cur = t ? (t.assignee_user ? 'u:' + t.assignee_user : t.assignee_role ? 'r:' + t.assignee_role : '') : (/^[ur]:/.test(TA.filter) ? TA.filter : '');
    const sel = select([['', T('Niemand (Admins)')]].concat(taOpts(d)), cur);
    return { el: field(T('Zuständig'), sel, T('Eine Person oder eine Teamrolle. Sie bekommt einen Hinweis in der Glocke.')),
      body: () => ({ assignee_user: sel.value.startsWith('u:') ? +sel.value.slice(2) : null, assignee_role: sel.value.startsWith('r:') ? +sel.value.slice(2) : null }) };
  }
  const taBadge = (t) => t.assignee_name ? badge('→ ' + t.assignee_name, t.mine ? 'hot' : '') : t.assignee_role_name ? badge('→ ' + T(t.assignee_role_name), t.mine ? 'hot' : 'cy') : null;
  const taMay = (t) => canWrite('aufgaben') || !!t.mine;
  // Nach dem Zeichnen: Hinweis «nur lesen»; auf «Projekte» Anlegen und Archivieren nur mit dem Zusatzrecht «Projekte verwalten».
  function taAfter(k, main, parts) {
    if (k === 'projekte') {
      if (trPerm('projects')) return;
      if (parts[0] === 'neu') { add(clear(main), [header(T('Neues Projekt')), h('div', { class: 'empty' }, T('Projekte anlegen dürfen Admins und Konten mit dem Zusatzrecht «Projekte verwalten».'))]); return; }
      main.querySelectorAll('a[href="#/projekte/neu"]').forEach((a) => a.remove());
      main.querySelectorAll('.proj-row button').forEach((b) => { if ([T('Archivieren'), T('Zurückholen')].includes(b.textContent)) b.remove(); });
      return;
    }
    if (k === 'aufgaben' || !can(k) || canWrite(k) || main.querySelector('.ta-ro')) return;
    const note = h('p', { class: 'muted small ta-ro' }, T('Du darfst hier nur lesen. Ändern können Admins und Konten mit «bearbeiten».'));
    const head = main.querySelector('.head');
    if (head) head.after(note); else main.prepend(note);
  }
  ['kitest', 'memory', 'gesamtbild', 'projekte'].forEach((k) => { const v = VIEWS[k]; if (v) VIEWS[k] = async (main, parts) => { await v(main, parts || []); taAfter(k, main, parts || []); }; });
  // </gw-teamrollen:ta>
  // <gw-agentenbereich> ------------------------------------------------------------ Agenten-Bereich
  // Reiter «Übersicht | Agenten | Auftragsbrett | Anbindung | Projekte» über den Seiten des Menüs «Agenten» (oben rechts), dazu
  // die Übersicht (#/agenten/uebersicht), Agenten mit kompakten Karten und Dialogen, Rollen-Karten, Generator mit Wissensbasis
  // (static/gw-regeln.js), Auftragsbrett mit Filter und Seitenleiste, Anbindung als Schritt-Assistent, Projekte als Karten und
  // der Einrichtungs-Assistent (#/projekte/start). Alte Adressen gelten weiter: #/agenten, #/auftraege[/neu|/<id>[/bearbeiten]],
  // #/anbindung, #/projekte[/neu|/start].
  GW_AGENTS.unshift(['agenten/uebersicht', T('Agenten-Übersicht'), 'gauge', T('Kennzahlen, wer woran arbeitet, nächste Schritte')]);
  NAV_MORE[0][1].unshift(['agenten/uebersicht', T('Agenten-Übersicht'), 'gauge']);
  GW_TABS.push([['agenten', 'auftraege', 'anbindung', 'projekte'], [['agenten/uebersicht', T('Übersicht'), 'gauge'], ['agenten', T('Agenten'), 'bot'],
    ['auftraege', T('KI-Aufträge'), 'check'], ['anbindung', T('Anbindung'), 'box'], ['projekte', T('Projekte'), 'globe']]]);
  const GWH = window.GW_REGELN || { allgemein: [], engines: {}, engineLabels: {}, genres: {}, rollen: {}, presets: {} };
  const gwhPut = (el, ...xs) => { el.append(...xs.filter((x) => x != null && x !== false)); return el; };
  const gwhLs = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { /* privat */ } return null; };

  // ---------- Bausteine: Dialog, Aufklapp-Text mit Kopieren, Status-Punkt, Unterreiter, Erklärung
  function gwhDialog(title, body, opts) {
    const o = opts || {};
    const dlg = h('dialog', { class: 'dlg gwh-dlg' + (o.cls ? ' ' + o.cls : ''), 'aria-label': title });
    const close = () => { if (dlg.open) dlg.close(); };
    gwhPut(dlg, h('div', { class: 'dlg-head' }, h('h2', {}, title), h('button', { type: 'button', class: 'ghost dlg-x', title: T('Schliessen'), 'aria-label': T('Schliessen'), onclick: close }, '×')),
      h('div', { class: 'gwh-dlg-body stack' }, body), o.foot ? h('div', { class: 'row dlg-foot' }, o.foot) : null);
    dlg.addEventListener('close', () => { dlg.remove(); if (o.onclose) o.onclose(); });
    document.body.append(dlg);
    dlg.showModal();
    return { dlg, close };
  }
  function gwhFold(label, text, open) {
    const pre = codeBox(text);
    pre.hidden = !open;
    const tg = btn(open ? T('Ausblenden') : T('Anzeigen'), () => { pre.hidden = !pre.hidden; tg.textContent = pre.hidden ? T('Anzeigen') : T('Ausblenden'); tg.setAttribute('aria-expanded', String(!pre.hidden)); }, 'small');
    tg.setAttribute('aria-expanded', String(!!open));
    return h('div', { class: 'gwh-fold' }, h('div', { class: 'gwh-fold-h' }, h('span', { class: 'grow' }, label), tg, btn(T('Kopieren'), () => copyText(text), 'small primary')), pre);
  }
  // Eingebaute Verbindungen (builtin: true, vom Server geliefert, z. B. Werkzeuge mit Projektschlüssel): wie normale Agenten zeigen,
  // aber nicht bearbeitbar. Läuft auch, wenn der Server das Feld (noch) nicht kennt.
  // Nur echte Agenten (ohne eingebaute Verbindungen): für Rollen, Zuweisen, Assistenten und bearbeitbare Listen.
  const gwReal = (list) => (list || []).filter((a) => !a.builtin);
  function gwBuiltin(d) {
    if (!d || !Array.isArray(d.agents)) return d;
    const extra = [].concat(Array.isArray(d.builtin) ? d.builtin : [], Array.isArray(d.connections) ? d.connections.filter((c) => c && c.builtin) : []);
    const seen = new Set(d.agents.filter((a) => a.builtin).map((a) => a.name));
    extra.forEach((c) => { if (c && c.name && !seen.has(c.name)) { seen.add(c.name); d.agents.push(Object.assign({}, c, { builtin: true, id: c.id != null ? c.id : 'eingebaut-' + (c.key || c.name) })); } });
    d.agents.forEach((a) => {
      if (!a.builtin) return;
      a.name = a.name || a.label || T('Eingebaute Verbindung');
      a.active = a.active !== false && a.active !== 0;
      if (a.online == null) a.online = !!(a.last_seen && Date.now() - Date.parse(a.last_seen) < 5 * 60 * 1000);
      a.can_edit = false; a.mine = false; a.pending = false;
      a.role = a.role || 'eingebaut'; a.provider = a.provider || 'andere';
    });
    return d;
  }
  const gwhState = (a) => (!a.active ? 'paused' : a.working && a.working.length ? 'work' : a.online ? 'on' : a.last_seen ? 'off' : 'never');
  const GWH_STATE = { paused: T('pausiert'), work: T('arbeitet'), on: T('online'), off: T('offline'), never: T('noch nie verbunden') };
  const gwhDot = (a) => h('i', { class: 'gwh-dot ' + gwhState(a), title: GWH_STATE[gwhState(a)], 'aria-label': GWH_STATE[gwhState(a)] });
  function gwhStatusText(a) {
    if (!a.active) return T('pausiert');
    if (a.working && a.working.length) return [T('arbeitet an '), a.working.map((w, i) => [i ? ', ' : '', h('a', { href: '#/auftraege/' + w.id, title: w.title }, '#' + w.id)])];
    if (a.online) return T('online');
    return a.last_seen ? T('zuletzt aktiv ') + fmtDate(a.last_seen) : T('noch nie verbunden');
  }
  const gwhSeg = (items, cur) => h('nav', { class: 'gwh-seg', 'aria-label': T('Bereiche') }, items.filter(Boolean).map(([href, label, n]) =>
    h('a', { href, class: href === cur ? 'on' : '', 'aria-current': href === cur ? 'page' : null }, label, n != null ? h('em', {}, String(n)) : null)));
  const gwhExplain = (what, why, after) => h('div', { class: 'gwh-explain' },
    h('div', {}, h('b', {}, T('Was passiert')), h('p', {}, what)), h('div', {}, h('b', {}, T('Warum')), h('p', {}, why)), h('div', {}, h('b', {}, T('Danach hast du')), h('p', {}, after)));
  const gwhRoleLabel = (d, r) => T((GWH.rollen[r] || {}).label || (d && d.templates && d.templates[r] || {}).label || r);
  function gwhRoleKeys(d) {
    const keys = [...Object.keys(GWH.rollen)];
    Object.keys((d && d.templates) || {}).forEach((k) => { if (!keys.includes(k)) keys.push(k); });
    gwReal(d && d.agents).forEach((a) => { if (a.role && !keys.includes(a.role)) keys.push(a.role); });
    return keys;
  }
  const gwhRoleOpts = (d) => gwhRoleKeys(d).map((k) => [k, gwhRoleLabel(d, k)]);
  const gwhProvOpts = (d) => Object.entries(d.providers).map(([k, v]) => [k, T(v)]);
  const gwhCountByRole = (d) => { const m = {}; gwReal(d.agents).forEach((a) => { m[a.role] = (m[a.role] || 0) + 1; }); return m; };
  const gwhEngine = (v) => (v === 'andere' ? 'other' : GWH.engines[v] ? v : v ? 'other' : '');

  // ---------- Daten für Übersicht, Anbindung und Assistent (alle Wege nur lesend)
  async function gwhLoad(withInteg) {
    const [ag, st, be, ig] = await Promise.all([api('GET', 'agents').then(gwBuiltin), api('GET', 'team/stand').catch(() => null), api('GET', 'team/bereich').catch(() => null),
      withInteg ? api('GET', 'integration').catch(() => null) : null]);
    const st2 = await api('GET', 'stats/setup').catch(() => null);  // <gw-statistik2:load>
    return { ag, st, be, ig, st2 };
  }
  function gwhChecks(x) {
    const { ag, be, st } = x;
    return [
      { k: 'spiel', ok: !!(be && be.game_key), t: T('Spielschlüssel erzeugt'), d: T('Das Spiel darf Bugs und Ideen an dieses Projekt schicken.'), href: '#/anbindung', b: T('Zur Anbindung') },
      { k: 'agent', ok: gwReal(ag.agents).length > 0, t: T('Agent angelegt'), d: T('Mindestens ein KI-Agent gehört zum Projekt.'), href: '#/agenten/neu', b: T('Agent anlegen') },
      { k: 'verbunden', ok: ag.agents.some((a) => a.last_seen), t: T('Agent verbunden'), d: T('Ein Agent hat sich mit seinem Schlüssel gemeldet (Herzschlag).'), href: '#/agenten', b: T('Schlüssel erzeugen') },
      { k: 'auftrag', ok: !!((st && st.jobs && st.jobs.erledigt) || (be && be.jobs_done)), t: T('Erster KI-Auftrag erledigt'), d: T('Ein Agent oder Mensch hat einen KI-Auftrag abgeschlossen.'), href: '#/auftraege', b: T('Zu den KI-Aufträgen') },
      ...(x.st2 ? [{ k: 'messen', ok: gwSt2Done(x), t: T('Messen eingerichtet'), d: T('Spielzeit aus dem Spiel und KI-Nutzung kommen in der Statistik an.'), href: '#/anbindung', b: T('Messen einrichten') }] : []),  // <gw-statistik2:check>
    ];
  }

  // ---------- Übersicht des Agenten-Bereichs
  async function gwhOverview(main) {
    const x = await gwhLoad(false);
    const { ag, st } = x;
    const act = ag.agents.filter((a) => a.active), online = ag.agents.filter((a) => a.online);
    const devs = new Set(online.map((a) => a.owner || T('Projekt')));
    const J = (st && st.jobs) || {};
    const kpi = (n, label, href, cls, sub) => h('a', { class: 'gwh-kpi ' + (cls || ''), href }, h('b', {}, String(n)), h('span', {}, label), sub ? h('small', {}, sub) : null);
    const checks = gwhChecks(x), done = checks.filter((c) => c.ok).length;
    const working = (st && st.working) || [];
    const open = ((st && st.open) || []).slice(0, 5);
    clear(main).append(
      header(T('Agenten-Bereich'), T('Wer arbeitet gerade woran, was ist offen und was als Nächstes zu tun ist.'),
        isAdmin() ? h('a', { class: 'btn', href: '#/projekte/start' }, T('Einrichtungs-Assistent')) : null,
        h('a', { class: 'btn primary', href: '#/agenten/neu' }, T('Agent anlegen'))),
      h('div', { class: 'gwh-kpis' },
        kpi(online.length, T('Agenten online'), '#/agenten', online.length ? 'ok' : '', act.length + T(' aktiv von ') + ag.agents.length),
        kpi(J.offen || 0, T('Aufträge offen'), '#/auftraege'),
        kpi(J.in_arbeit || 0, T('in Arbeit'), '#/auftraege', J.in_arbeit ? 'cy' : ''),
        kpi(J.pruefen || 0, T('zu prüfen'), '#/auftraege', J.pruefen ? 'warn' : ''),
        kpi(devs.size, T('Entwickler verbunden'), '#/agenten', '', T('mit mindestens einem Agenten online'))),
      h('div', { class: 'gwh-two' },
        h('div', { class: 'stack' },
          h('section', { class: 'card stack' }, h('h2', {}, T('Wer arbeitet gerade woran')),
            working.length ? h('ul', { class: 'gwh-list' }, working.map((w) => h('li', {},
              h('i', { class: 'gwh-dot work' }), h('div', { class: 'grow' }, h('a', { href: '#/auftraege/' + w.id }, '#' + w.id + ' ' + w.title),
                h('div', { class: 'muted small' }, [w.agent ? T('Agent ') + w.agent : w.worker, w.developer ? T('Entwickler ') + w.developer : null, w.beat_at ? T('Herzschlag ') + gwAgo(w.beat_at) : null].filter(Boolean).join(' · ')))))) :
              h('p', { class: 'muted' }, T('Gerade arbeitet niemand an einem KI-Auftrag.'))),
          h('section', { class: 'card stack' }, h('div', { class: 'row' }, h('h2', { class: 'grow' }, T('Als Nächstes offen')), h('a', { href: '#/auftraege', class: 'small' }, T('Alle Aufträge →'))),
            open.length ? h('ul', { class: 'gwh-list' }, open.map((j) => h('li', {}, h('div', { class: 'grow' }, h('a', { href: '#/auftraege/' + j.id }, '#' + j.id + ' ' + j.title),
              h('div', { class: 'muted small' }, [j.role ? gwhRoleLabel(ag, j.role) : T('alle Rollen'), j.priority === 'hoch' ? T('Priorität hoch') : null, j.for_agent ? T('für ') + j.for_agent : j.for_developer ? T('für ') + j.for_developer : null].filter(Boolean).join(' · ')))))) :
              h('p', { class: 'muted' }, T('Keine offenen Aufträge.')))),
        h('section', { class: 'card stack gwh-next' }, h('h2', {}, T('Was als Nächstes tun')), h('p', { class: 'muted small' }, done + T(' von ') + checks.length + T(' erledigt')),
          h('div', { class: 'gwh-bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': checks.length, 'aria-valuenow': done }, h('i', { style: 'width:' + Math.round(done / checks.length * 100) + '%' })),
          h('ul', { class: 'gwh-checks' }, checks.map((c) => h('li', { class: c.ok ? 'ok' : '' }, h('span', { class: 'gwh-tick', 'aria-hidden': 'true' }, c.ok ? '✓' : ''),
            h('div', { class: 'grow' }, h('b', {}, c.t), h('span', { class: 'sr' }, c.ok ? T(' (erledigt)') : T(' (offen)')), h('div', { class: 'muted small' }, c.d)),
            c.ok ? null : h('a', { class: 'btn small', href: c.href }, c.b)))))));
  }

  // ---------- Agenten: Karten «Mein Team», Tabelle «Alle im Projekt», Dialoge
  function gwhEditAgent(d, a) {
    const roles = gwhRoleOpts(d);
    const name = h('input', { type: 'text', value: a.name, maxlength: 60 });
    const role = select(roles.some(([k]) => k === a.role) ? roles : [[a.role, a.role], ...roles], a.role);
    const prov = select(gwhProvOpts(d), a.provider);
    const model = h('input', { type: 'text', value: a.model || '', maxlength: 80, placeholder: T('z. B. claude-opus-5-5, gpt-6, llama4') });
    const instr = h('textarea', { rows: 9 }, a.instructions || '');
    const ui = gwhDialog(T('Agent bearbeiten: ') + a.name, [
      h('div', { class: 'gw-grid' }, field(T('Name'), name), field(T('Rolle'), role), field(T('Werkzeug'), prov), field(T('Modell'), model)),
      field(T('Anweisungen für diese Rolle'), instr, T('Steht so in CLAUDE.md und AGENTS.md. Der Generator unter «Rollen» kann sie neu zusammensetzen.')),
      a.trusted || isAdmin() ? null : h('p', { class: 'muted small' }, T('Bis ein Admin deinen Agenten freigibt, steht er nicht in CLAUDE.md und AGENTS.md. Änderst du Name, Rolle, Modell oder Anweisung, braucht es eine neue Freigabe.')),
      a.key && a.key.prefix ? h('p', { class: 'muted small' }, T('Schlüssel ') + a.key.prefix + '… · ' + (a.key.last_used ? T('zuletzt benutzt ') + fmtDate(a.key.last_used) : T('noch nie benutzt'))) : null], {
      foot: [
        btn(T('Speichern'), () => run(async () => { await api('PATCH', 'agents/' + a.id, { name: name.value.trim(), role: role.value, provider: prov.value, model: model.value.trim(), instructions: instr.value }); ui.close(); render(); }, T('Gespeichert.')), 'primary'),
        btn(a.active ? T('Pausieren') : T('Aktivieren'), () => run(async () => { await api('PATCH', 'agents/' + a.id, { active: !a.active }); ui.close(); render(); })),
        a.key && a.key.prefix ? btn(T('Schlüssel sperren'), () => { if (confirm(T('Schlüssel sperren? Der Agent kann sich dann nicht mehr verbinden.'))) run(async () => { await api('DELETE', 'agents/' + a.id + '/key'); ui.close(); render(); }); }) : null,
        h('span', { class: 'grow' }),
        btn(T('Löschen'), () => { if (confirm(T('Agent und seinen Schlüssel löschen?'))) run(async () => { await api('DELETE', 'agents/' + a.id); ui.close(); render(); }); }, 'danger')],
    });
  }
  function gwhKey(d, a) {
    if (a.key && !confirm(T('Der bisherige Schlüssel dieses Agenten gilt danach nicht mehr. Weiter?'))) return;
    run(async () => {
      const r = await api('POST', 'agents/' + a.id + '/key', {});
      gwhDialog(T('Schlüssel für ') + a.name, gwKeyGuide(d, a, r.key), { cls: 'gwh-wide', onclose: () => render() });
    });
  }
  function gwhCreateAgent(d) {
    const name = h('input', { type: 'text', maxlength: 60, placeholder: T('Name, z. B. Lisas Claude'), required: true });
    const role = select(gwhRoleOpts(d), 'entwickler');
    const prov = select(gwhProvOpts(d), 'claude-code');
    const model = h('input', { type: 'text', maxlength: 80, placeholder: T('Modell (optional)') });
    const instr = h('textarea', { rows: 7 });
    const fill = () => { instr.value = gwhCompose(role.value, null, gwhEngine(d.engine)); };
    role.addEventListener('change', fill);
    fill();
    const ui = gwhDialog(T('Agent anlegen'), [
      h('p', { class: 'muted' }, T('Der Agent gehört zu deinem Konto und arbeitet mit deinem KI-Abo. Danach erzeugst du auf seiner Karte einen Schlüssel und verbindest ihn.')),
      isAdmin() ? null : h('p', { class: 'muted small' }, T('Bis ein Admin deinen Agenten freigibt, steht er nicht in CLAUDE.md und AGENTS.md. Änderst du Name, Rolle, Modell oder Anweisung, braucht es eine neue Freigabe.')),
      h('div', { class: 'gw-grid' }, field(T('Name'), name), field(T('Rolle'), role), field(T('Werkzeug'), prov), field(T('Modell'), model)),
      h('details', { class: 'gwh-more' }, h('summary', {}, T('Anweisung ansehen und anpassen (optional)')), instr)], {
      foot: [btn(T('Agent anlegen'), () => run(async () => {
        if (name.value.trim().length < 2) throw new Error(T('Bitte einen Namen eingeben.'));
        await api('POST', 'agents', { name: name.value.trim(), role: role.value, provider: prov.value, model: model.value.trim(), instructions: instr.value });
        ui.close(); toast(T('Angelegt. Erzeuge jetzt auf der Karte einen Schlüssel.')); go('#/agenten');
      }), 'primary'), btn(T('Abbrechen'), () => ui.close())],
      onclose: () => { if (location.hash === '#/agenten/neu') history.replaceState(null, '', '#/agenten'); },
    });
    name.focus();
  }
  function gwSec2Approve(a) {  // <gw-sicherheit2:approve> Agent eines Mitglieds: erst nach Freigabe in CLAUDE.md/AGENTS.md
    if (!a.pending) return null;
    return h('span', { class: 'gw-sec2-pend' }, badge(T('wartet auf Freigabe'), 'warn'),
      isAdmin() ? btn(T('Freigeben'), () => run(async () => { await api('POST', 'agents/' + a.id + '/approve', { approved: true }); render(); }, T('Freigegeben.')), 'small') : null);
  }
  function gwhAgentCard(d, a) {
    const ownKey = a.mine || (!a.owner_id && a.can_edit);
    return h('article', { class: 'gwh-acard' + (a.active ? '' : ' paused') },
      h('div', { class: 'gwh-acard-h' }, gwhDot(a), h('b', { class: 'grow' }, a.name), badge(gwhRoleLabel(d, a.role))),
      h('div', { class: 'muted small' }, T(d.providers[a.provider] || a.provider) + (a.model ? ' · ' + a.model : '')),
      h('div', { class: 'gwh-acard-st small' }, gwhStatusText(a), gwSec2Approve(a)),
      h('div', { class: 'muted small' }, a.key && a.key.prefix ? T('Schlüssel ') + a.key.prefix + '…' : T('Noch kein Schlüssel')),
      h('div', { class: 'row gwh-acard-b' },
        ownKey ? btn(a.key ? T('Neuer Schlüssel') : T('Schlüssel erzeugen'), () => gwhKey(d, a), a.key ? 'small' : 'small primary') : null,
        a.can_edit ? btn(a.active ? T('Pausieren') : T('Aktivieren'), () => run(async () => { await api('PATCH', 'agents/' + a.id, { active: !a.active }); render(); }), 'small') : null,
        a.can_edit ? btn(T('Bearbeiten'), () => gwhEditAgent(d, a), 'small ghost') : null));
  }
  function gwhAllTable(d) {
    const tout = h('input', { type: 'number', min: 2, max: 1440, value: d.timeout_min, 'aria-label': T('Minuten') });
    return h('section', { class: 'card stack' }, h('div', { class: 'row' }, h('h2', { class: 'grow' }, T('Alle im Projekt')), h('span', { class: 'muted small' }, T('«online» heisst: in den letzten 5 Minuten verbunden.'))),
      d.agents.length ? h('div', { class: 'gwh-tablewrap' }, h('table', { class: 'gwh-table' },
        h('thead', {}, h('tr', {}, h('th', {}, T('Agent')), h('th', {}, T('Entwickler')), h('th', {}, T('Rolle')), h('th', {}, T('Werkzeug')), h('th', {}, T('Status')))),
        h('tbody', {}, d.agents.map((a) => h('tr', { class: a.mine ? 'me' : '' },
          h('td', { 'data-l': T('Agent') }, gwhDot(a), ' ', a.can_edit ? h('button', { type: 'button', class: 'gwh-link', onclick: () => gwhEditAgent(d, a) }, a.name) : h('b', {}, a.name),
            a.builtin ? [' ', badge(T('Eingebaut'), 'cy')] : null),
          h('td', { 'data-l': T('Entwickler') }, a.builtin ? T(a.owner || 'Eingebaut') : a.owner || T('Projekt (ohne Besitzer)')), h('td', { 'data-l': T('Rolle') }, a.builtin ? T('Eingebaut') : gwhRoleLabel(d, a.role)),
          h('td', { 'data-l': T('Werkzeug') }, (a.builtin ? T(a.provider_label || 'Eingebaut') : T(d.providers[a.provider] || a.provider)) + (a.model ? ' · ' + a.model : '')),
          h('td', { 'data-l': T('Status') }, gwhStatusText(a), a.builtin && a.status_note ? h('span', { class: 'muted small' }, ' · ' + T(a.status_note)) : null, gwSec2Approve(a))))))) :
        h('div', { class: 'empty' }, T('Noch keine Agenten im Projekt.')),
      isAdmin() ? h('details', { class: 'gwh-more' }, h('summary', {}, T('Zeitlimit für den Herzschlag: ') + d.timeout_min + T(' Minuten')),
        h('div', { class: 'row' }, h('span', {}, T('Aufträge ohne Herzschlag zurück auf «offen» nach')), tout, h('span', {}, T('Minuten')),
          btn(T('Speichern'), () => run(async () => { await api('PATCH', 'team/settings', { timeout_min: +tout.value }); render(); }, T('Gespeichert.')), 'small')))
        : h('p', { class: 'muted small' }, T('Aufträge ohne Herzschlag gehen nach ') + d.timeout_min + T(' Minuten zurück auf «offen».')));
  }
  async function gwhAgents(main, parts) {
    if (parts[0] === 'uebersicht') return gwhOverview(main);
    const d = gwBuiltin(await api('GET', 'agents'));
    const sub = parts[0] === 'rollen' && isAdmin() ? 'rollen' : parts[0] === 'dateien' ? 'dateien' : 'team';
    const seg = gwhSeg([['#/agenten', T('Team'), d.agents.length], isAdmin() ? ['#/agenten/rollen', T('Rollen und Generator')] : null,
      ['#/agenten/dateien', isAdmin() ? T('Grundsätze und Anweisungsdateien') : T('Anweisungsdateien')]], '#/agenten' + (sub === 'team' ? '' : '/' + sub));
    const head = header(T('Agenten'), T('Deine Agenten, alle im Projekt, ihre Rollen und Regeln.'),
      h('a', { class: 'btn', href: '#/agenten/uebersicht' }, T('Übersicht')), canWrite('auftraege') ? btn(T('Agent anlegen'), () => gwhCreateAgent(d), 'primary') : null);
    if (sub === 'rollen') { clear(main).append(head, seg); return gwhRoles(main, d); }
    if (sub === 'dateien') { clear(main).append(head, seg); return gwhFiles(main, d); }
    const mine = d.agents.filter((a) => a.mine);
    const free = isAdmin() ? d.agents.filter((a) => !a.owner_id && !a.mine) : [];
    gwhPut(clear(main), head, seg,
      h('section', { class: 'stack' }, h('div', { class: 'row' }, h('h2', { class: 'grow' }, T('Mein Team')), h('span', { class: 'muted small' }, T('Jeder Agent hat einen eigenen Schlüssel, der zu deinem Konto gehört.'))),
        mine.length ? h('div', { class: 'gwh-cards' }, mine.map((a) => gwhAgentCard(d, a))) :
          h('div', { class: 'empty stack' }, h('p', {}, T('Du hast noch keinen eigenen Agenten.')), canWrite('auftraege') ? h('div', {}, btn(T('Agent anlegen'), () => gwhCreateAgent(d), 'primary')) : null)),
      free.length ? h('section', { class: 'stack' }, h('div', { class: 'row' }, h('h2', { class: 'grow' }, T('Projekt-Agenten ohne Besitzer')), h('span', { class: 'muted small' }, T('Gehören noch keinem Konto. Wer den Schlüssel erzeugt, übernimmt den Agenten und arbeitet mit seinem KI-Abo.'))),
        h('div', { class: 'gwh-cards' }, free.map((a) => gwhAgentCard(d, a)))) : null,
      gwhAllTable(d));
    if (parts[0] === 'neu' && canWrite('auftraege')) gwhCreateAgent(d);
  }
  // Rollen als Karten: Name, Kurzbeschreibung, Anzahl Agenten; «Bearbeiten» öffnet alle Agenten der Rolle im Dialog.
  function gwhRoles(main, d) {
    const count = gwhCountByRole(d);
    const roleDialog = (r) => {
      const list = gwReal(d.agents).filter((a) => a.role === r);
      const nName = h('input', { type: 'text', maxlength: 60, placeholder: T('Name'), value: gwhRoleLabel(d, r) + T('-Agent') + (list.length ? ' ' + (list.length + 1) : '') });
      const nProv = select(gwhProvOpts(d), 'claude-code');
      const ui = gwhDialog(T('Rolle: ') + gwhRoleLabel(d, r), [
        h('p', { class: 'muted' }, T((GWH.rollen[r] || {}).kurz || '') || null),
        list.length ? list.map((a, i) => {
          const name = h('input', { type: 'text', value: a.name, maxlength: 60 });
          const role = h('input', { type: 'text', value: a.role, maxlength: 30, list: 'gwh-rolelist' });
          const prov = select(gwhProvOpts(d), a.provider);
          const model = h('input', { type: 'text', value: a.model || '', maxlength: 80, placeholder: T('z. B. claude-opus-5-5, gpt-6, llama4') });
          const instr = h('textarea', { rows: 7 }, a.instructions || '');
          return h('details', { class: 'gwh-ritem', open: i === 0 }, h('summary', {}, gwhDot(a), ' ', h('b', {}, a.name), h('span', { class: 'muted small' }, ' · ' + (a.owner || T('Projekt')) + ' · ' + T(d.providers[a.provider] || a.provider))),
            h('div', { class: 'stack' }, h('div', { class: 'gw-grid' }, field(T('Name'), name), field(T('Kennung der Rolle'), role), field(T('Werkzeug'), prov), field(T('Modell'), model)),
              field(T('Anweisungen für diese Rolle'), instr),
              h('div', { class: 'row' },
                btn(T('Speichern'), () => run(async () => { await api('PATCH', 'agents/' + a.id, { name: name.value.trim(), role: role.value.trim().toLowerCase(), provider: prov.value, model: model.value.trim(), instructions: instr.value }); ui.close(); render(); }, T('Gespeichert.')), 'primary small'),
                btn(a.active ? T('Pausieren') : T('Aktivieren'), () => run(async () => { await api('PATCH', 'agents/' + a.id, { active: !a.active }); ui.close(); render(); }), 'small'),
                btn(T('Löschen'), () => { if (confirm(T('Agent löschen?'))) run(async () => { await api('DELETE', 'agents/' + a.id); ui.close(); render(); }); }, 'danger small'))));
        }) : h('div', { class: 'empty' }, T('Noch kein Agent in dieser Rolle.')),
        h('datalist', { id: 'gwh-rolelist' }, gwhRoleKeys(d).map((k) => h('option', { value: k }))),
        h('div', { class: 'stack gwh-addrole' }, h('h3', {}, T('Agent dieser Rolle hinzufügen')),
          h('div', { class: 'row gw-add' }, nName, nProv, btn(T('Agent hinzufügen'), () => run(async () => {
            await api('POST', 'agents', { name: nName.value.trim(), role: r, provider: nProv.value, instructions: gwhCompose(r, null, gwhEngine(d.engine)) }); ui.close(); render();
          }))))], { cls: 'gwh-wide' });
    };
    const keys = gwhRoleKeys(d).filter((k) => count[k] || GWH.rollen[k] || (d.templates || {})[k]);
    main.append(
      h('div', { class: 'card gwh-genbox' }, h('div', { class: 'grow' }, h('h2', {}, T('Team zusammenstellen')),
        h('p', { class: 'muted' }, T('Der Generator legt für jede gewählte Rolle Agenten mit einer fertigen Anweisung an – aus Engine, Genre, Schwerpunkten und gelernten Regeln. Bestehende Agenten bleiben.'))),
        btn(T('Generator öffnen'), () => gwhDialog(T('Team zusammenstellen'), gwhGenerator(d, { onDone: () => render() }), { cls: 'gwh-xwide' }), 'primary')),
      h('div', { class: 'gwh-cards' }, keys.map((r) => h('article', { class: 'gwh-rcard' + (count[r] ? '' : ' empty-role') },
        h('div', { class: 'gwh-acard-h' }, h('b', { class: 'grow' }, gwhRoleLabel(d, r)), badge((count[r] || 0) + ' ' + ((count[r] || 0) === 1 ? T('Agent') : T('Agenten')), count[r] ? 'ok' : '')),
        h('p', { class: 'muted small' }, T((GWH.rollen[r] || {}).kurz || '') || T('Eigene Rolle')),
        h('div', { class: 'small gwh-rnames' }, gwReal(d.agents).filter((a) => a.role === r).map((a) => h('span', {}, gwhDot(a), ' ', a.name))),
        h('div', { class: 'row' }, btn(T('Bearbeiten'), () => roleDialog(r), 'small'))))));
  }
  // Grundsätze, Projektwissen und Anweisungsdateien
  function gwhFiles(main, d) {
    const prev = h('div');
    const files = h('section', { class: 'card stack' }, h('h2', {}, T('Anweisungsdateien')),
      h('p', { class: 'muted' }, T('CLAUDE.md (Claude Code) und AGENTS.md (Codex und andere Agenten) erzeugt das Portal aus Projekt, KI-Team, Grundsätzen und Projektwissen – sie sind nie leer. Lege sie ins Hauptverzeichnis des Spiel-Repos. Ändert sich das Team, lädst du sie neu herunter oder holst sie mit «python gildwerk.py instructions».')),
      h('div', { class: 'row' },
        btn(T('CLAUDE.md herunterladen'), () => run(async () => saveFile('CLAUDE.md', (await api('GET', 'agents/files')).claude_md)), 'primary'),
        btn(T('AGENTS.md herunterladen'), () => run(async () => saveFile('AGENTS.md', (await api('GET', 'agents/files')).agents_md))),
        btn(T('Vorschau'), () => run(async () => { const f = await api('GET', 'agents/files'); gwhPut(clear(prev), r4ForeignNote(f), gwhFold('CLAUDE.md', f.claude_md, true)); }))), prev);
    if (!isAdmin()) { main.append(files); return; }
    const rules = h('textarea', { rows: 8, placeholder: T('z. B. Kein Code ohne Test. Texte im Spiel immer zweisprachig. Keine Zugangsdaten ins Repo.') }, d.rules);
    const know = h('textarea', { rows: 6, placeholder: T('Was Agenten über das Projekt wissen sollen. Agenten ergänzen es selbst über api/agents/memory.') }, d.knowledge);
    main.append(h('section', { class: 'card stack' }, h('h2', {}, T('Grundsätze und Projektwissen')),
      field(T('Grundsätze (gelten für alle Agenten)'), rules, T('Der Generator schreibt die gewählten gelernten Regeln zwischen <!-- gw-regeln --> und <!-- /gw-regeln --> hierher; eigener Text ausserhalb bleibt.')),
      field(T('Projektwissen (Gedächtnis)'), know, [T('Agenten hängen hier Gelerntes an; du kannst es kürzen und ordnen.'), ' ', h('a', { href: '#/memory/Gildwerk/Projektwissen.md' }, T('Frühere Fassungen unter A.I Memory'))]),
      h('div', { class: 'row' }, btn(T('Speichern'), () => run(() => api('PATCH', 'agents/settings', { rules: rules.value, knowledge: know.value }), T('Gespeichert.')), 'primary'))), files);
  }

  // ---------- Generator: Rollen, Anzahl, Werkzeug, Schwerpunkte, Prüflisten, gelernte Regeln, Engine- und Genre-Paket
  function gwhCompose(r, sel, engine) {
    const R = GWH.rollen[r];
    if (!R) return '';
    const on = (it, list) => (sel ? sel.has(list + ':' + it.t) : !!it.d) && (!it.e || it.e.includes(engine)) && (!it.g || it.g.includes((sel && sel.genre) || 'allgemein'));
    const f = R.f.filter((it) => on(it, 'f')).map((it) => TAg(it.t));
    const c = R.c.filter((it) => on(it, 'c')).map((it) => '- ' + TAg(it.t));
    const eng = GWH.engineLabels[engine];
    return [TAg(R.base), f.length ? TAg('Schwerpunkte: ') + f.join(', ') + '.' : null, eng ? TAg('Engine des Projekts: ') + TAg(eng) + '.' : null,
      c.length ? TAg('Prüfliste für deine Arbeit:') + '\n' + c.join('\n') : null,
      TAg('Halte dich an die Grundsätze des Projekts in CLAUDE.md bzw. AGENTS.md.')].filter(Boolean).join('\n\n');
  }
  function gwhRulesBlock(sel, engine, genre) {
    const gen = GWH.allgemein.filter((r) => sel.has('g:' + r.id)).map((r) => '- ' + TAg(r.t));
    const eng = (GWH.engines[engine] || []).filter((t) => sel.has('e:' + t)).map((t) => '- ' + TAg(t));
    const gr = ((GWH.genres[genre] || {}).rules || []).filter((t) => sel.has('n:' + t)).map((t) => '- ' + TAg(t));
    return ['<!-- gw-regeln -->', TAg('Gelernte Regeln (vom Team-Generator):'), ...gen,
      eng.length ? '\n' + TAg('Engine-Regeln: ') + TAg(GWH.engineLabels[engine] || engine) : null, ...eng,
      gr.length ? '\n' + TAg('Genre-Regeln: ') + TAg((GWH.genres[genre] || {}).label || genre) : null, ...gr, '<!-- /gw-regeln -->'].filter((x) => x != null).join('\n');
  }
  function gwhGenerator(d, opts) {
    const o = opts || {};
    const counts = gwhCountByRole(d);
    const engines = Object.keys(GWH.engineLabels).map((k) => [k, T(GWH.engineLabels[k])]);
    const engine = select(engines, gwhEngine(d.engine) || 'unreal');
    const genre = select(Object.entries(GWH.genres).map(([k, v]) => [k, T(v.label)]), gwhLs('gwh-genre-' + proj.cur) || 'allgemein');
    const provAll = select(gwhProvOpts(d), 'claude-code');
    const sel = new Set();
    const why = (w) => {
      const p = h('p', { class: 'gwh-why', hidden: true }, w ? T(w) : '');
      const b = h('button', { type: 'button', class: 'gwh-q', title: T('Warum?'), 'aria-label': T('Warum?'), 'aria-expanded': 'false', onclick: () => { p.hidden = !p.hidden; b.setAttribute('aria-expanded', String(!p.hidden)); } }, '?');
      return [w ? b : null, p];
    };
    const chk = (key, label, w, def, onchg) => {
      if (def) sel.add(key);
      const c = h('input', { type: 'checkbox', checked: !!def });
      c.addEventListener('change', () => { if (c.checked) sel.add(key); else sel.delete(key); if (onchg) onchg(); update(); });
      const [qb, wp] = why(w);
      return h('div', { class: 'gwh-chk' }, h('label', {}, c, h('span', {}, label)), qb, wp);
    };
    // Rollenkarten
    const roleUi = {};
    const roleBox = h('div', { class: 'gwh-gen-roles' });
    const buildRoles = () => {
      clear(roleBox);
      const eng = engine.value, gen = genre.value;
      Object.entries(GWH.rollen).forEach(([r, R]) => {
        const prev = roleUi[r];
        const st = prev ? prev.st : { on: !!R.def && !counts[r], n: 1, prov: provAll.value, model: '', dirty: false, text: '' };
        const before = new Set([...sel].filter((k) => k.startsWith(r + '|')));
        before.forEach((k) => sel.delete(k));
        const known = prev ? prev.keys : new Set();
        const keys = new Set();
        const items = (list, key) => R[key].filter((it) => (!it.e || it.e.includes(eng)) && (!it.g || it.g.includes(gen))).map((it) => {
          const k = r + '|' + key + ':' + it.t;
          keys.add(k);
          return chk(k, T(it.t), it.w, known.has(k) ? before.has(k) : !!it.d);
        });
        const on = h('input', { type: 'checkbox', checked: st.on, 'aria-label': T(R.label) });
        const num = h('input', { type: 'number', min: 1, max: 5, value: st.n, 'aria-label': T('Anzahl') });
        const prov = select(gwhProvOpts(d), st.prov, { 'aria-label': T('Werkzeug') });
        const model = h('input', { type: 'text', maxlength: 80, value: st.model, placeholder: T('Modell (optional)'), 'aria-label': T('Modell') });
        const text = h('textarea', { rows: 8 });
        const reset = btn(T('Zurücksetzen'), () => { st.dirty = false; update(); }, 'small ghost');
        text.addEventListener('input', () => { st.dirty = true; st.text = text.value; });
        const fItems = items(R, 'f'), cItems = items(R, 'c');
        const body = h('div', { class: 'gwh-gr-body stack', hidden: !st.on },
          h('div', { class: 'gwh-gr-row' }, field(T('Anzahl'), num), field(T('Werkzeug'), prov), field(T('Modell'), model)),
          h('div', {}, h('div', { class: 'gwh-lbl' }, T('Schwerpunkte')), h('div', { class: 'gwh-chks' }, fItems)),
          h('div', {}, h('div', { class: 'gwh-lbl' }, T('Prüfliste')), h('div', { class: 'gwh-chks col' }, cItems)),
          h('details', { class: 'gwh-more' }, h('summary', {}, T('Anweisung ansehen und anpassen')), text, h('div', { class: 'row' }, reset)));
        on.addEventListener('change', () => { st.on = on.checked; body.hidden = !on.checked; card.classList.toggle('on', on.checked); update(); });
        num.addEventListener('change', () => { st.n = Math.max(1, Math.min(5, +num.value || 1)); update(); });
        prov.addEventListener('change', () => { st.prov = prov.value; });
        model.addEventListener('input', () => { st.model = model.value; });
        const card = h('article', { class: 'gwh-gr' + (st.on ? ' on' : '') },
          h('label', { class: 'gwh-gr-h' }, on, h('span', { class: 'grow' }, h('b', {}, T(R.label)), h('small', { class: 'muted' }, T(R.kurz))),
            counts[r] ? badge(T('schon ') + counts[r], 'ok') : null), body);
        roleUi[r] = { st, text, keys, card };
        roleBox.append(card);
      });
    };
    // Gelernte Regeln, Engine- und Genre-Paket
    const rulesBox = h('div', { class: 'stack' });
    const ruleKnown = new Set();
    const rchk = (key, label, w, def) => { const was = ruleKnown.has(key) ? sel.has(key) : def; ruleKnown.add(key); sel.delete(key); return chk(key, label, w, was); };
    const buildRules = () => {
      gwhPut(clear(rulesBox),
        h('div', {}, h('div', { class: 'gwh-lbl' }, T('Gelernte Regeln für alle Agenten')), h('div', { class: 'gwh-chks col' }, GWH.allgemein.map((r) => rchk('g:' + r.id, T(r.t), r.w, !!r.d)))),
        (GWH.engines[engine.value] || []).length ? h('div', {}, h('div', { class: 'gwh-lbl' }, T('Engine-Regeln: ') + T(GWH.engineLabels[engine.value])),
          h('div', { class: 'gwh-chks col' }, GWH.engines[engine.value].map((t) => rchk('e:' + t, T(t), 'Aus dem Engine-Regelpaket des Leistungshefts.', true)))) : null,
        ((GWH.genres[genre.value] || {}).rules || []).length ? h('div', {}, h('div', { class: 'gwh-lbl' }, T('Genre-Regeln: ') + T(GWH.genres[genre.value].label)),
          h('div', { class: 'gwh-chks col' }, GWH.genres[genre.value].rules.map((t) => rchk('n:' + t, T(t), 'Aus dem Genre-Paket des Leistungshefts.', true)))) : null);
    };
    const summary = h('p', { class: 'gwh-gen-sum' });
    const rulesPrev = h('div');
    const go2 = btn(T('Agenten anlegen'), () => create(), 'primary');
    function update() {
      const eng = engine.value;
      sel.genre = genre.value;
      let n = 0;
      const names = [];
      Object.entries(roleUi).forEach(([r, u]) => {
        const s = new Set([...sel].filter((k) => k.startsWith(r + '|')).map((k) => k.slice(r.length + 1)));
        s.genre = genre.value;
        if (!u.st.dirty) u.text.value = gwhCompose(r, s, eng);
        if (u.st.on) { n += u.st.n; names.push(u.st.n + '× ' + T(GWH.rollen[r].label)); }
      });
      summary.textContent = n ? T('Es werden ') + n + (n === 1 ? T(' Agent angelegt: ') : T(' Agenten angelegt: ')) + names.join(', ') + '.' : T('Wähle mindestens eine Rolle.');
      go2.textContent = n ? (n === 1 ? T('1 Agent anlegen und Regeln übernehmen') : n + T(' Agenten anlegen und Regeln übernehmen')) : T('Agenten anlegen');
      go2.disabled = !n;
      rulesPrev.replaceChildren(gwhFold(T('Regeln, die in die Grundsätze und damit in CLAUDE.md/AGENTS.md kommen'), gwhRulesBlock(sel, eng, genre.value)));
    }
    async function create() {
      const eng = engine.value;
      await run(async () => {
        const made = [];
        for (const [r, u] of Object.entries(roleUi)) {
          if (!u.st.on) continue;
          for (let i = 0; i < u.st.n; i++) {
            const name = T(GWH.rollen[r].label) + T('-Agent') + (u.st.n > 1 || counts[r] ? ' ' + ((counts[r] || 0) + i + 1) : '');
            await api('POST', 'agents', { name, role: r, provider: u.st.prov, model: u.st.model.trim(), instructions: u.text.value });
            made.push(name);
          }
        }
        if (isAdmin()) {
          const cur = (await api('GET', 'agents')).rules || '';
          const block = gwhRulesBlock(sel, eng, genre.value);
          const re = /<!-- gw-regeln -->[\s\S]*?<!-- \/gw-regeln -->/;
          const rules = re.test(cur) ? cur.replace(re, block) : (cur.trim() ? cur.trim() + '\n\n' : '') + block;
          await api('PATCH', 'agents/settings', { rules, engine: eng === 'web' ? 'other' : eng });
        }
        gwhLs('gwh-genre-' + proj.cur, genre.value);
        toast(T('Angelegt: ') + made.join(', '));
        if (o.onDone) o.onDone(made);
      });
    }
    const preset = (k) => { Object.entries(roleUi).forEach(([r, u]) => { u.st.on = (GWH.presets[k] || []).includes(r); }); buildRoles(); update(); };
    engine.addEventListener('change', () => { buildRoles(); buildRules(); update(); });
    genre.addEventListener('change', () => { buildRoles(); buildRules(); update(); });
    provAll.addEventListener('change', () => { Object.values(roleUi).forEach((u) => { u.st.prov = provAll.value; }); buildRoles(); update(); });
    buildRoles(); buildRules(); update();
    return h('div', { class: 'gwh-gen stack' },
      h('p', { class: 'muted' }, T('Hake an, was dein Team können soll. Aus jedem Haken entsteht ein Satz in der Anweisung des Agenten; jede Regel erklärt mit «?», warum sie hilft. Vorausgewählt ist, was sich in echten Projekten bewährt hat.')),
      h('div', { class: 'gwh-gen-top' }, field(T('Engine'), engine), field(T('Genre'), genre), field(T('Werkzeug für alle'), provAll)),
      h('div', { class: 'row gwh-presets' }, h('span', { class: 'muted small' }, T('Schnellwahl:')), btn(T('Klein (2 Rollen)'), () => preset('klein'), 'small'),
        btn(T('Standard (4 Rollen)'), () => preset('standard'), 'small'), btn(T('Gross (9 Rollen)'), () => preset('gross'), 'small')),
      h('h3', {}, T('1. Rollen')), roleBox,
      h('h3', {}, T('2. Regeln für alle')), rulesBox,
      h('h3', {}, T('3. Prüfen und anlegen')), rulesPrev, summary, h('div', { class: 'row' }, go2));
  }

  // ---------- Auftragsbrett: Filterleiste, kompakte Spalten, Details in der Seitenleiste, «Neuer Auftrag» als Dialog
  async function gwhJobs(main, parts) {
    if (parts[0]) return gwhOldJobs(main, parts);
    const [d, ag] = await Promise.all([api('GET', 'jobs'), api('GET', 'agents')]);
    let f = {};
    try { f = JSON.parse(sessionStorage.getItem('gwh-jobf') || '{}'); } catch (e) { f = {}; }
    f = Object.assign({ who: 'all', role: '', agent: '', q: '', st: 'offen' }, f);
    const save = () => { try { sessionStorage.setItem('gwh-jobf', JSON.stringify(f)); } catch (e) { /* privat */ } };
    const myAgents = new Set(ag.agents.filter((a) => a.mine).map((a) => a.id));
    const mine = (j) => j.assignee_user === ag.me || myAgents.has(j.agent_id) || myAgents.has(j.claimed_agent);
    const roles = [...new Set(d.jobs.map((j) => j.role).filter(Boolean))];
    const roleSel = select([['', T('Alle Rollen')], ...roles.map((r) => [r, gwhRoleLabel(ag, r)])], f.role, { 'aria-label': T('Rolle') });
    const agentSel = select([['', T('Alle Agenten')], ...gwReal(ag.agents).map((a) => [String(a.id), a.name + (a.owner ? ' (' + a.owner + ')' : '')])], f.agent, { 'aria-label': T('Agent') });
    const q = h('input', { type: 'search', placeholder: T('Suchen …'), value: f.q, 'aria-label': T('Suchen') });
    const whoSeg = h('div', { class: 'seg', role: 'group', 'aria-label': T('Wessen Aufträge') });
    const cols = ['offen', 'in_arbeit', 'pruefen', 'erledigt'];
    const board = h('div', { class: 'gwh-board' });
    const tabs = h('div', { class: 'gwh-sttabs', role: 'tablist' });
    const count = h('span', { class: 'muted small' });
    const card = (j) => h('button', { type: 'button', class: 'gwh-job', onclick: () => gwhJobPanel(j.id, ag, reload) },
      h('span', { class: 'gwh-job-n' }, '#' + j.id, j.priority === 'hoch' ? h('em', { class: 'hi' }, T('hoch')) : j.priority === 'niedrig' ? h('em', {}, T('niedrig')) : null),
      h('b', {}, j.title),
      h('span', { class: 'muted small' }, [j.role ? gwhRoleLabel(ag, j.role) : T('alle Rollen'), (j.status === 'in_arbeit' && j.claimed_name ? null : j.worker || j.agent_name), j.assignee_name ? T('für ') + j.assignee_name : null].filter(Boolean).join(' · ')),
      gwJobLive(j));
    function draw() {
      const ql = f.q.trim().toLowerCase();
      const list = d.jobs.filter((j) => (f.who !== 'mine' || mine(j)) && (!f.role || j.role === f.role) && (!f.agent || String(j.agent_id) === f.agent || String(j.claimed_agent) === f.agent)
        && (!ql || ('#' + j.id + ' ' + j.title).toLowerCase().includes(ql)));
      count.textContent = list.length + (list.length === 1 ? T(' KI-Auftrag') : T(' KI-Aufträge'));
      clear(whoSeg).append(...[['all', T('Alle')], ['mine', T('Meine')]].map(([k, l]) => h('button', { type: 'button', class: f.who === k ? 'on' : '', 'aria-pressed': String(f.who === k), onclick: () => { f.who = k; save(); draw(); } }, l)));
      const by = Object.fromEntries(cols.map((c) => [c, list.filter((j) => j.status === c)]));
      board.style.gridTemplateColumns = cols.map((c) => (by[c].length ? 'minmax(0, 1fr)' : 'minmax(110px, .35fr)')).join(' ');
      board.dataset.st = f.st;
      clear(tabs).append(...cols.map((c) => h('button', { type: 'button', role: 'tab', class: f.st === c ? 'on' : '', 'aria-selected': String(f.st === c), onclick: () => { f.st = c; save(); draw(); } }, JOB_ST[c], h('em', {}, String(by[c].length)))));
      clear(board).append(...cols.map((c) => {
        const l = c === 'erledigt' ? by[c].slice(0, 15) : by[c];
        return h('section', { class: 'gwh-col' + (by[c].length ? '' : ' empty') + (f.st === c ? ' cur' : ''), 'data-st': c, 'aria-label': JOB_ST[c] },
          h('div', { class: 'gwh-colh' }, h('span', { class: 'gwh-colst ' + c }), JOB_ST[c], h('em', {}, String(by[c].length))),
          l.map(card), by[c].length > l.length ? h('p', { class: 'muted small' }, T('und ') + (by[c].length - l.length) + T(' ältere')) : null,
          by[c].length ? null : h('p', { class: 'muted small gwh-none' }, T('leer')));
      }));
    }
    async function reload() { const n = await api('GET', 'jobs'); d.jobs = n.jobs; draw(); }
    roleSel.addEventListener('change', () => { f.role = roleSel.value; save(); draw(); });
    agentSel.addEventListener('change', () => { f.agent = agentSel.value; save(); draw(); });
    q.addEventListener('input', () => { f.q = q.value; save(); draw(); });
    draw();
    clear(main).append(header(T('KI-Aufträge'), T('Jeder KI-Agent holt sich mit seinem Schlüssel den nächsten offenen KI-Auftrag seiner Rolle.'),
      canWrite('auftraege') ? btn(T('Neuer KI-Auftrag'), () => gwhJobForm(ag, null, (id) => reload().then(() => gwhJobPanel(id, ag, reload))), 'primary') : null),
      h('div', { class: 'gwh-filter' }, whoSeg, roleSel, agentSel, q, count), tabs, board);
  }
  function gwhOldJobs(main, parts) {
    if (parts[0] === 'neu') return jobForm(main);
    return jobView(main, +parts[0]);
  }
  function gwhJobForm(ag, job, onSaved) {
    const title = h('input', { type: 'text', maxlength: 160, required: true, value: job ? job.title : '' });
    const body = h('textarea', { rows: 7, placeholder: T('Was soll erreicht werden? Woran erkennt man, dass es fertig ist?') }, job ? job.body : '');
    const role = select([['', T('alle Rollen')], ...gwhRoleOpts(ag)], job ? job.role : 'entwickler');
    const prio = select(Object.entries(JOB_PR), job ? job.priority : 'normal');
    const assg = gwAssignSelect(ag, job);
    const ui = gwhDialog(job ? T('KI-Auftrag bearbeiten') : T('Neuer KI-Auftrag'), [field(T('Titel'), title), field(T('Beschreibung'), body),
      h('div', { class: 'gw-grid' }, field(T('Rolle'), role), field(T('Priorität'), prio), field(T('Für'), assg))], {
      foot: [btn(job ? T('Speichern') : T('KI-Auftrag anlegen'), () => run(async () => {
        if (title.value.trim().length < 3) throw new Error(T('Bitte einen Titel eingeben.'));
        const b = Object.assign({ title: title.value.trim(), body: body.value, role: role.value, priority: prio.value }, gwAssignValue(assg));
        const r = job ? await api('PATCH', 'jobs/' + job.id, b) : await api('POST', 'jobs', b);
        ui.close(); if (onSaved) onSaved(job ? job.id : r.id);
      }), 'primary'), btn(T('Abbrechen'), () => ui.close())],
    });
    title.focus();
  }
  async function gwhJobPanel(id, ag, reload) {
    let j;
    try { j = (await api('GET', 'jobs/' + id)).job; } catch (e) { toast(e.message, true); return; }
    const note = h('textarea', { rows: 3, placeholder: T('Ergebnis, Rückfrage oder Hinweis …') });
    const after = async () => { ui.close(); await reload(); gwhJobPanel(id, ag, reload); };
    const ui = gwhDialog('#' + j.id + ' ' + j.title, [
      h('div', { class: 'gwh-pside' },
        sideRow('flag', T('Status'), jobBadge(j.status)), sideRow('bars', T('Priorität'), JOB_PR[j.priority]), sideRow('team', T('Rolle'), j.role ? gwhRoleLabel(ag, j.role) : T('alle Rollen')),
        sideRow('user', T('Bearbeitet von'), j.worker || null), gwJobRows(j), sideRow('user', T('Erstellt von'), j.creator || null), sideRow('log', T('Erstellt'), fmtDate(j.created_at)),
        j.ref ? sideRow('globe', T('Bezug'), h('a', { href: j.ref }, j.ref.replace('#/', ''))) : null),
      h('div', { class: 'row gwh-stbtns' }, h('span', { class: 'muted small' }, T('Status setzen:')), Object.keys(JOB_ST).filter((s) => s !== j.status).map((s) => btn(JOB_ST[s], () => run(async () => { await api('PATCH', 'jobs/' + id, { status: s }); await after(); }), 'small'))),
      h('h3', {}, T('Beschreibung')), j.body ? h('div', { class: 'gw-pre' }, j.body) : h('p', { class: 'muted' }, T('Keine Beschreibung.')),
      h('h3', {}, T('Ergebnis und Verlauf')), j.result ? h('div', { class: 'gw-pre' }, j.result) : h('p', { class: 'muted' }, T('Noch nichts gemeldet.')),
      note, h('div', { class: 'row' }, btn(T('Hinzufügen'), () => run(async () => { await api('POST', 'jobs/' + id + '/done', { status: j.status, result: note.value }); await after(); })))], {
      cls: 'gwh-drawer',
      foot: [btn(T('Bearbeiten'), () => { ui.close(); gwhJobForm(ag, j, () => reload().then(() => gwhJobPanel(id, ag, reload))); }),
        h('a', { class: 'btn', href: '#/auftraege/' + id }, T('Als Seite öffnen')), h('span', { class: 'grow' }),
        isAdmin() ? btn(T('Löschen'), () => { if (confirm(T('KI-Auftrag löschen?'))) run(async () => { await api('DELETE', 'jobs/' + id); ui.close(); await reload(); }); }, 'danger') : null],
    });
  }

  // ---------- Anbindung als Schritt-Assistent
  function gwhGameKey(ig, onKey) {
    const out = h('div');
    if (!isAdmin()) return h('p', { class: 'muted' }, T('Den Spielschlüssel erzeugt ein Admin.'));
    return h('div', { class: 'stack' }, h('div', {}, btn(T('Schlüssel für dieses Projekt erzeugen'), () => run(async () => {
      const key = (await api('POST', 'integration/key', { scope: 'game', name: T('Spiel') })).key;
      out.replaceChildren(h('p', { class: 'warn-box' }, T('Der Schlüssel wird nur jetzt angezeigt und steht schon im Prompt. Er darf nur Meldungen schicken, weil er im Spiel steckt. Lege ihn nie ins Repo.')), codeBox(key),
        h('div', { class: 'row' }, btn(T('Schlüssel kopieren'), () => copyText(key), 'small')));
      if (onKey) onKey(key);
    }), 'primary')), out);
  }
  function gwhPromptPart(ig, getKey) {
    const engine = select([['unreal', 'Unreal Engine'], ['unity', 'Unity'], ['godot', 'Godot'], ['other', T('Andere / eigene Engine')]], ig.engine || 'unreal');
    const box = h('div', { class: 'stack' }), testBox = h('div');
    const draw = () => {
      if (ig.agent_lang) R4_ALANG = ig.agent_lang;  // <gw-runde4:lang>
      const key = getKey(), ph = TAg('<SPIELSCHLÜSSEL aus Schritt 1>');  // <gw-runde4:key> verständlicher Platzhalter, sonst der eben erzeugte Schlüssel
      const p = (ig.prompts[engine.value] || ig.prompts.other || '').replace(/<API_KEY>/g, key || ph);
      gwhPut(clear(box), gwhFold(T('Prompt für dein KI-Werkzeug'), p),
        ig.engines.includes(engine.value) ? h('div', {}, h('a', { class: 'btn', href: 'api/integration/' + engine.value + '.zip' }, T('Beispielcode herunterladen'))) : null);
      testBox.replaceChildren(codeBox('curl.exe -X POST "' + ig.portal + '/api/game/report" -H "X-Api-Key: ' + (key || ph) + '" -H "Content-Type: application/json" --data "{\\"title\\": \\"Testmeldung\\", \\"want\\": \\"idea\\"}"'));
    };
    engine.addEventListener('change', () => { draw(); if (isAdmin()) api('PATCH', 'agents/settings', { engine: engine.value }).catch(() => {}); });
    draw();
    return { el: h('div', { class: 'stack' }, h('p', {}, T('Gib diesen Auftrag deinem KI-Werkzeug (Claude Code, Codex …) im Ordner deines Spiels. Es baut die Meldefunktion selbst ein (F8: Bug oder Idee mit Bildschirmfoto).')),
      field(T('Engine'), engine), box, h('details', { class: 'gwh-more' }, h('summary', {}, T('Von Hand testen (PowerShell)')), testBox)), redraw: draw };
  }
  function gwhStep(n, title, state, hint, open, ...body) {
    const tick = state === 'ok' ? '✓' : String(n);
    const pill = state === 'ok' ? h('span', { class: 'pill good' }, h('i'), T('erledigt')) : state === 'opt' ? h('span', { class: 'pill' }, h('i'), T('optional')) : h('span', { class: 'pill warn' }, h('i'), T('offen'));
    return h('details', { class: 'gwh-step ' + state, open: open || null },
      h('summary', {}, h('span', { class: 'gwh-stepn', 'aria-hidden': 'true' }, tick), h('span', { class: 'grow' }, h('b', {}, title), h('small', { class: 'muted' }, hint)), pill),
      h('div', { class: 'gwh-step-b stack' }, body));
  }
  function gwhMarkDone(main, i) {  // <gw-runde4:status> Schritt gleich als erledigt zeigen, nicht erst nach dem Neuladen
    const st = main.querySelectorAll('.gwh-step')[i];
    if (!st || st.classList.contains('ok')) return;
    st.classList.replace('open', 'ok');
    const n = st.querySelector('.gwh-stepn'); if (n) n.textContent = '✓';
    const p = st.querySelector('summary .pill'); if (p) p.replaceWith(h('span', { class: 'pill good' }, h('i'), T('erledigt')));
  }
  async function gwhConnect(main) {
    const x = await gwhLoad(true).catch(async () => ({ ag: { agents: [] }, be: null, st: null, ig: await api('GET', 'integration') }));
    const { ag, be, ig } = x;
    let key = '';
    const prompt = gwhPromptPart(ig, () => key);
    const s1 = !!(be && be.game_key), s2 = !!(be && be.game_used), s3 = ag.agents.some((a) => a.last_seen);
    const first = !s1 ? 1 : !s2 ? 2 : !s3 ? 3 : 0;
    const proj = ig.project !== 'main';
    const agentOut = h('div');
    clear(main).append(header(T('Anbindung'), T('Spiel und KI-Agenten mit diesem Projekt verbinden – Schritt für Schritt. Erledigte Schritte erkennt das Portal selbst.')),
      h('div', { class: 'gwh-steps' },
        gwhStep(1, T('Spielschlüssel erzeugen'), s1 ? 'ok' : 'open', T('Damit darf dein Spiel Bugs und Ideen an dieses Projekt schicken.'), first === 1,
          h('p', { class: 'muted' }, T('Das Spiel meldet sich mit einem Schlüssel, der nur Bugs und Ideen an dieses Projekt schicken darf. Spieler können ihr Spiel auch selbst verbinden (F8 › «Mit Portal verbinden»); dann braucht es keinen gemeinsamen Schlüssel.')),
          s1 ? h('p', {}, T('Es gibt schon einen Spielschlüssel. Ein neuer ersetzt den alten nicht; beide gelten.')) : null,
          gwhGameKey(ig, (k) => { key = k; prompt.redraw(); gwhMarkDone(main, 0); })),
        gwhStep(2, T('Meldefunktion ins Spiel einbauen'), s2 ? 'ok' : 'open', s2 ? T('Das Spiel hat sich schon gemeldet.') : T('Engine-Vorlage und fertiger Prompt für dein KI-Werkzeug.'), first === 2, prompt.el),
        gwhStep(3, T('KI-Agenten verbinden'), s3 ? 'ok' : 'open', T('Jeder Entwickler verbindet eigene Agenten mit eigenem Schlüssel.'), first === 3,
          h('p', {}, T('Am schnellsten mit dem Assistenten: Werkzeug wählen, Agent und Schlüssel entstehen, du kopierst einen Befehl und siehst live, ob die Verbindung steht.')),
          h('div', { class: 'row' }, btn(T('Meinen Agenten verbinden'), () => r4Connect(), 'primary'), h('a', { class: 'btn', href: '#/agenten' }, T('Zu meinen Agenten'))),
          h('p', {}, T('KI-Werkzeuge mit MCP (Claude Code, Claude Desktop, ChatGPT, Gemini) verbinden sich mit dieser Adresse und dem Schlüssel:')), codeBox(ig.mcp),
          gwhFold(T('Claude Code im Ordner des Spiels'), 'claude mcp add --transport http gildwerk ' + ig.mcp + ' --header "X-Api-Key: ' + T('<dein Agenten-Schlüssel>') + '"' + (proj ? ' --header "X-K9-Project: ' + ig.project + '"' : '')),
          gwhFold(T('Chef-CLI (Python, ohne Zusatzpakete) aus dem Gildwerk-Ordner tools'), '$env:GILDWERK_URL = "' + ig.portal + '"\n$env:GILDWERK_KEY = "' + T('<dein Agenten-Schlüssel>') + '"' + (proj ? '\n$env:GILDWERK_PROJECT = "' + ig.project + '"' : '') + '\npython gildwerk.py status\npython gildwerk.py stand\npython gildwerk.py claim --role entwickler\npython gildwerk.py run --role entwickler --cmd "claude -p"'),
          isAdmin() ? h('details', { class: 'gwh-more' }, h('summary', {}, T('Gemeinsamer Projekt-Schlüssel für Agenten (älterer Weg)')),
            h('p', { class: 'muted small' }, T('Besser: eigener Schlüssel je Agent (Seite Agenten). Dieser Schlüssel hat deine Rechte in diesem Projekt.')),
            btn(T('Schlüssel für Agenten erzeugen'), () => run(async () => {
              const k = (await api('POST', 'integration/key', { scope: 'agent', name: T('Agenten') })).key;
              agentOut.replaceChildren(h('p', { class: 'warn-box' }, T('Nur jetzt sichtbar. Dieser Schlüssel hat deine Rechte in diesem Projekt: nur in Umgebungsvariablen oder der Einstellung des KI-Werkzeugs ablegen, nie ins Repo oder ins Spiel.')), codeBox(k));
            })), agentOut) : null),
        gwhStep(4, T('Werkzeuge installieren'), 'opt', T('Chef-CLI, Brücken und Helfer auf deinem Rechner einrichten.'), false,
          h('div', { id: 'gwh-tools', class: 'row' }, h('a', { class: 'btn primary', href: 'api/werkzeuge/windows.zip' }, T('Werkzeuge für Windows')), h('a', { class: 'btn', href: 'api/werkzeuge/linux-mac.zip' }, T('Werkzeuge für Linux/Mac'))),
          h('p', {}, T('Entpacken, install.cmd (Windows) bzw. install.sh starten; der Installer fragt Adresse, deinen Agenten-Schlüssel und das Projekt.')),
          h('p', { class: 'muted' }, T('Die Werkzeuge liegen auch im Gildwerk-Ordner tools (z. B. gildwerk.py). Was du wo installierst, steht Schritt für Schritt in der Anleitung:')),
          h('ul', {}, h('li', {}, h('code', {}, 'docs/ANLEITUNG-WERKZEUGE.md'), T(' (Deutsch)')), h('li', {}, h('code', {}, 'docs/TOOLS-GUIDE.md'), T(' (Englisch)'))))));
  }

  // ---------- Projekte als Karten, «Neues Projekt» als Dialog
  function gwhNewProject() {
    const name = h('input', { type: 'text', maxlength: 60, placeholder: T('z. B. Mein Weltraumspiel'), required: true });
    const engine = select(ENGINES, 'unreal');
    const ui = gwhDialog(T('Neues Projekt'), [field(T('Name des Projekts'), name), field(T('Engine'), engine, T('Bestimmt, welches Beispiel für die Spielanbindung du bekommst.')),
      h('p', { class: 'muted small' }, T('Danach führt dich der Einrichtungs-Assistent durch KI-Team, Spielanbindung, Anweisungsdateien und Team.'))], {
      foot: [btn(T('Projekt anlegen'), () => run(async () => {
        if (name.value.trim().length < 2) throw new Error(T('Bitte einen Namen eingeben.'));
        const r = await api('POST', 'projects', { name: name.value.trim(), engine: engine.value });
        ui.close(); proj.list = null; setProject(r.slug, true); location.hash = '#/projekte/start'; location.reload();
      }), 'primary'), btn(T('Abbrechen'), () => ui.close())],
    });
    name.focus();
  }
  async function gwhProjects(main, parts) {
    if (parts[0] === 'neu') return newProjectView(main);
    if (parts[0] === 'start') return gwhWizard(main);
    const [d, s] = await Promise.all([api('GET', 'projects'), api('GET', 'projects/stats').catch(() => ({ stats: {} }))]);
    proj.list = d.projects;
    const kp = (n, l) => h('div', { class: 'gwh-pk' }, h('b', {}, n == null ? '–' : String(n)), h('span', {}, l));
    const cardOf = (p) => {
      const st = s.stats[p.slug] || {};
      const cur = p.slug === proj.cur;
      return h('article', { class: 'gwh-pcard' + (cur ? ' cur' : '') + (p.archived ? ' arch' : '') },
        h('div', { class: 'gwh-acard-h' }, h('b', { class: 'grow' }, p.name), cur ? badge(T('aktiv'), 'ok') : null, p.archived ? badge(T('archiviert')) : null),
        h('div', { class: 'muted small' }, T('Engine: ') + engineName(p.engine || st.engine) + ' · ' + T('Kurzname: ') + p.slug),
        h('div', { class: 'gwh-pks' }, kp(st.bugs_open, T('offene Bugs')), kp(st.agents_online == null ? null : st.agents_online + '/' + st.agents, T('Agenten online')),
          kp(st.jobs_open, T('Aufträge offen'))),
        h('div', { class: 'muted small' }, T('Letzter Build: ') + (st.build ? st.build.label + ' · ' + fmtDate(st.build.created_at, true) : '–')),
        h('div', { class: 'row' },
          cur ? h('a', { class: 'btn small primary', href: '#/projekte/start' }, T('Einrichten')) : btn(T('Öffnen'), () => setProject(p.slug), 'small primary'),
          p.slug !== 'main' ? btn(p.archived ? T('Zurückholen') : T('Archivieren'), () => run(async () => { await api('PATCH', 'projects/' + p.slug, { archived: !p.archived }); render(); }), 'small') : null));
    };
    const act = d.projects.filter((p) => !p.archived), arch = d.projects.filter((p) => p.archived);
    gwhPut(clear(main),
      header(T('Projekte'), T('Jedes Projekt hat eigene Bugs, Ideen, Builds, Agenten und Aufträge. Konten und Team gelten für alle Projekte.'), btn(T('Neues Projekt'), gwhNewProject, 'primary')),
      h('div', { class: 'gwh-cards' }, act.map(cardOf)),
      arch.length ? h('details', { class: 'gwh-more gwh-arch' }, h('summary', {}, T('Archiviert') + ' (' + arch.length + ')'), h('div', { class: 'gwh-cards' }, arch.map(cardOf))) : null);
  }

  // ---------- Einrichtungs-Assistent: Schritte nacheinander, Status aus echten Daten
  async function gwhWizard(main) {
    const [x, b] = await Promise.all([gwhLoad(true), api('GET', 'branding')]);
    const mk = (k) => gwhLs('gw-start-' + proj.cur + '-' + k) === '1';
    const mark = (k) => gwhLs('gw-start-' + proj.cur + '-' + k, '1');
    const skey = 'gwh-wiz-' + proj.cur;
    const st = () => ({
      team: gwReal(x.ag.agents).length > 0,
      spiel: !!(x.be && x.be.game_key),
      dateien: mk('dateien'),
      leute: (x.be && x.be.people > 1) || mk('team'),
      messen: gwSt2Done(x) || mk('messen'),  // <gw-statistik2:wiz>
    });
    const STEPS = [
      ['team', T('KI-Team'), null], ['spiel', T('Spiel anbinden'), null], ['dateien', T('Anweisungsdateien'), 'team'], ['leute', T('Team einladen'), null], ['messen', T('Messen einrichten'), null], ['fertig', T('Zusammenfassung'), null]];
    let cur = Math.max(0, Math.min(STEPS.length - 1, +(sessionStorage.getItem(skey) || 0)));
    const box = h('div', { class: 'gwh-wiz' });
    const refresh = async () => { const y = await gwhLoad(true); Object.assign(x, y); draw(); };
    const setStep = (i) => { cur = i; try { sessionStorage.setItem(skey, String(i)); } catch (e) { /* privat */ } draw(); window.scrollTo(0, 0); };
    const locked = (i) => { const need = STEPS[i][2]; return need && !st()[need]; };
    const MISS = { team: T('Ohne KI-Team gibt es niemanden, der Aufträge abholt, und die Anweisungsdateien bleiben fast leer.'),
      spiel: T('Ohne Spielschlüssel kommen keine Bugs und Ideen direkt aus dem Spiel; Meldungen gehen dann nur über das Portal.'),
      dateien: T('Ohne CLAUDE.md und AGENTS.md im Repo wissen die Agenten nicht, wie sie mit dem Portal arbeiten.'),
      leute: T('Ohne Team arbeitest du allein; einladen kannst du jederzeit über die Seite Team.'),
      messen: T('Ohne Messung zeigen Cockpit und Statistik keine Spielzeit und keine KI-Nutzung; einrichten kannst du es jederzeit unter Anbindung.') };
    function nav(i) {
      const k = STEPS[i][0], done = st()[k];
      return h('div', { class: 'row gwh-wiz-nav' },
        i > 0 ? btn(T('← Zurück'), () => setStep(i - 1)) : null, h('span', { class: 'grow' }),
        k !== 'fertig' && !done ? btn(T('Überspringen'), () => { if (confirm(T('Diesen Schritt überspringen?') + '\n\n' + MISS[k])) setStep(i + 1); }, 'ghost') : null,
        k !== 'fertig' ? btn(T('Weiter →'), () => setStep(i + 1), done ? 'primary' : '') : h('a', { class: 'btn primary', href: '#/agenten/uebersicht' }, T('Fertig, zur Agenten-Übersicht')));
    }
    function stepTeam() {
      const engine = select(Object.keys(GWH.engineLabels).map((k) => [k, T(GWH.engineLabels[k])]), gwhEngine(x.ag.engine) || 'unreal');
      engine.addEventListener('change', () => run(async () => { await api('PATCH', 'agents/settings', { engine: engine.value === 'web' ? 'other' : engine.value }); x.ag.engine = engine.value; }));
      const genBox = h('div');
      return [gwhExplain(T('Du legst KI-Agenten an, je einen pro Rolle (z. B. Chef, Entwicklung, Test, Prüfung). Jeder bekommt eine Anweisung, was er tut und welche Regeln gelten.'),
        T('Die Agenten holen sich später KI-Aufträge ab. Ohne Team gibt es niemanden, der sie abholt.'),
        T('Ein KI-Team im Portal. Verbunden wird jeder Agent von seinem Entwickler: über «Meinen Agenten verbinden» (Profilbild oben rechts) mit einem eigenen Schlüssel.')),
        field(T('Engine deines Spiels'), engine, T('Bestimmt die Engine-Regeln und Vorschläge im Generator.')),
        gwReal(x.ag.agents).length ? h('div', { class: 'gwh-have' }, h('b', {}, T('Schon im Team: ')), gwReal(x.ag.agents).map((a, i) => [i ? ', ' : '', a.name + ' (' + gwhRoleLabel(x.ag, a.role) + ')'])) : null,
        h('div', { class: 'gwh-choice' },
          h('div', { class: 'gwh-opt' }, h('h3', {}, T('Standard-Team')), h('p', { class: 'muted' }, T('Ein Klick: Chef, Entwicklung, Test und Prüfung mit Grundanweisung. Rollen, die es schon gibt, bleiben.')),
            btn(T('Standard-Team anlegen'), () => run(async () => { const r = await api('POST', 'agents/generate', {}); toast(r.created.length ? T('Angelegt: ') + r.created.join(', ') : T('Diese Rollen gibt es schon.')); await refresh(); }), 'primary')),
          h('div', { class: 'gwh-opt' }, h('h3', {}, T('Selbst zusammenstellen')), h('p', { class: 'muted' }, T('Generator mit Rollen, Anzahl, Werkzeug, Schwerpunkten, Prüflisten und gelernten Regeln – passend zu Engine und Genre.')),
            btn(T('Generator öffnen'), () => { x.ag.engine = engine.value; genBox.replaceChildren(h('div', { class: 'card flat' }, gwhGenerator(x.ag, { onDone: () => refresh() }))); genBox.scrollIntoView({ behavior: 'smooth' }); }))),
        genBox];
    }
    function stepSpiel() {
      let key = '';
      const p = gwhPromptPart(x.ig, () => key);
      return [gwhExplain(T('Du erzeugst einen Schlüssel für dein Spiel und gibst einem KI-Werkzeug einen fertigen Auftrag, der die Meldefunktion (F8) einbaut.'),
        T('So kommen Bugs und Ideen mit Bildschirmfoto direkt aus dem Spiel ins Portal – ohne Abtippen.'),
        T('Ein Spiel, das an dieses Projekt meldet. Den Schlüssel darf nur das Spiel benutzen, er kann nichts anderes.')),
        st().spiel ? h('p', { class: 'gwh-okline' }, '✓ ', T('Es gibt schon einen Spielschlüssel.')) : null,
        gwhGameKey(x.ig, async (k) => { key = k; p.redraw(); const y = await api('GET', 'team/bereich').catch(() => null); if (y) x.be = y; }), p.el];
    }
    function stepDateien() {
      const prev = h('div', {}, h('p', { class: 'loading' }, T('Lädt …')));
      api('GET', 'agents/files').then((f) => gwhPut(clear(prev), r4ForeignNote(f), gwhFold(T('Vorschau: CLAUDE.md'), f.claude_md), gwhFold(T('Vorschau: AGENTS.md'), f.agents_md))).catch((e) => prev.replaceChildren(h('div', { class: 'error' }, e.message)));
      const dl = (n, k) => btn(T(n + ' herunterladen'), () => run(async () => { saveFile(n, (await api('GET', 'agents/files'))[k]); mark('dateien'); draw(); }), n === 'CLAUDE.md' ? 'primary' : '');
      return [gwhExplain(T('Das Portal schreibt zwei Dateien aus deinen Projektdaten: Name, Engine, KI-Team mit Rollen und Anweisungen, Grundsätze, Projektwissen und wie man mit dem Portal arbeitet. Sie sind also nicht leer.'),
        T('Claude Code liest CLAUDE.md, Codex und andere Agenten lesen AGENTS.md – jedes Mal, wenn sie im Ordner deines Spiels starten.'),
        T('Zwei Dateien im Hauptverzeichnis deines Spiel-Repos. Ändert sich das Team, lädst du sie neu herunter oder holst sie mit «python gildwerk.py instructions».')),
        h('div', { class: 'row' }, dl('CLAUDE.md', 'claude_md'), dl('AGENTS.md', 'agents_md')), prev];
    }
    function stepLeute() {
      const n = (x.be && x.be.people) || 1;
      return [gwhExplain(T('Du lädst Menschen ein: Entwickler, Tester, Story, Grafik … Konten gelten für alle Projekte.'),
        T('Jeder Entwickler kann danach eigene Agenten mit eigenem Schlüssel verbinden – alle sehen denselben Stand.'),
        T('Ein Team mit passenden Seiten-Freigaben pro Person.')),
        h('p', {}, T('Konten im Portal: ') + n),
        h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#/team', onclick: () => mark('team') }, T('Zum Team')),
          btn(T('Als erledigt markieren'), () => { mark('team'); draw(); }))];
    }
    function stepFertig() {
      const s = st();
      const row = (k, t, href, b) => h('li', { class: s[k] ? 'ok' : '' }, h('span', { class: 'gwh-tick', 'aria-hidden': 'true' }, s[k] ? '✓' : ''), h('div', { class: 'grow' }, h('b', {}, t), h('div', { class: 'muted small' }, s[k] ? T('erledigt') : MISS[k])),
        s[k] ? null : h('a', { class: 'btn small', href }, b));
      return [h('p', {}, T('So steht dein Projekt. Offene Punkte kannst du jederzeit nachholen; den Assistenten findest du in der Agenten-Übersicht.')),
        h('ul', { class: 'gwh-checks' }, row('team', T('KI-Team'), '#/agenten/rollen', T('Team zusammenstellen')), row('spiel', T('Spiel angebunden'), '#/anbindung', T('Zur Anbindung')),
          row('dateien', T('Anweisungsdateien im Repo'), '#/agenten/dateien', T('Herunterladen')), row('leute', T('Team eingeladen'), '#/team', T('Zum Team')), row('messen', T('Messen eingerichtet'), '#/anbindung', T('Messen einrichten'))),
        h('div', { class: 'row' }, h('a', { class: 'btn', href: '#/agenten' }, T('Agenten verbinden')), h('a', { class: 'btn', href: '#/auftraege' }, T('Ersten KI-Auftrag anlegen')))];
    }
    function draw() {
      if (locked(cur)) cur = 0;
      const s = st();
      const bar = h('ol', { class: 'gwh-wiz-bar' }, STEPS.map(([k, label], i) => {
        const lk = locked(i);
        return h('li', { class: (i === cur ? 'cur ' : '') + (s[k] ? 'ok' : '') + (lk ? ' lock' : '') },
          h('button', { type: 'button', disabled: lk || null, 'aria-current': i === cur ? 'step' : null, title: lk ? T('Zuerst ein KI-Team anlegen') : label, onclick: () => setStep(i) },
            h('span', { class: 'gwh-stepn' }, s[k] ? '✓' : String(i + 1)), h('span', { class: 'gwh-wl' }, label)));
      }));
      const k = STEPS[cur][0];
      const body = k === 'team' ? stepTeam() : k === 'spiel' ? stepSpiel() : k === 'dateien' ? stepDateien() : k === 'leute' ? stepLeute() : k === 'messen' ? gwSt2Step(x, refresh, mark, draw) : stepFertig();
      box.replaceChildren(bar, h('section', { class: 'card stack gwh-wiz-step' }, h('div', { class: 'row' }, h('h2', { class: 'grow' }, (cur + 1) + '. ' + STEPS[cur][1]),
        k !== 'fertig' ? (s[k] ? h('span', { class: 'pill good' }, h('i'), T('erledigt')) : h('span', { class: 'pill warn' }, h('i'), T('offen'))) : null), body, nav(cur)));
    }
    draw();
    clear(main).append(header(T('Projekt einrichten: ') + b.name, T('Sechs kurze Schritte. Jeder lässt sich später nachholen; das Portal erkennt selbst, was schon erledigt ist.')), box);
  }

  Object.assign(VIEWS, { agenten: gwhAgents, auftraege: gwhJobs, anbindung: gwhConnect, projekte: gwhProjects });
  // </gw-agentenbereich>
  // <gw-statistik2> ---------- Statistik mit Reitern (Team & Rollen, KI-Nutzung, Spiel, Ausgaben, Agenten), Kennzahlen für
  // Cockpit, Übersicht und Agenten-Übersicht sowie «Messen einrichten» (Assistent, Anbindung). Daten: GET stats/team|ki|game|finance|kpi|setup.
  // Zeit je Rolle: Wer mehrere Teamrollen hat, zählt in den Summen bei seiner Hauptrolle (erste Rolle); «inkl. Mehrfachrollen» zählt in jeder Rolle.
  const st2 = { role: '', user: '', provider: '', build: '', platform: '', test: false };
  const gwFin = () => isAdmin() || !!(state.user && (state.user.perms || []).includes('finanzen'));
  const ST2_TABS = [['', T('Übersicht'), 'bars'], ['team', T('Team & Rollen'), 'team'], ['ki', T('KI-Nutzung'), 'spark'], ['spiel', T('Spiel'), 'flask'],
    ['ausgaben', T('Ausgaben'), 'box'], ['agenten', T('Agenten'), 'bot'], ['testrechner', T('Testrechner'), 'cpu']];
  const ST2_ROLE = { admin: T('Admin'), ohne: T('Ohne Teamrolle'), agent: T('KI-Agenten') };
  const ST2_STATE = { laeuft: [T('läuft'), 'cy'], beendet: [T('beendet'), 'good'], absturz: [T('Absturz'), 'bad'] };
  const ST2_CAT = { lizenzen: T('Lizenzen'), assets: T('Assets'), server: T('Server/Hosting'), werkzeuge: T('Werkzeuge'), marketing: T('Marketing'),
    personal: T('Personal/Freelancer'), ki: T('KI'), sonstiges: T('Sonstiges') };
  const ST2_RECUR = { '': T('einmalig'), monat: T('monatlich'), jahr: T('jährlich') };
  const ST2_PERIOD = { monat: T('pro Monat'), jahr: T('pro Jahr'), gesamt: T('gesamt') };
  const ST2_BILLING = { abo: T('Abo'), api: T('API'), offen: T('ohne Angabe') };
  const st2RoleName = (r) => (!r ? '–' : ST2_ROLE[r.key] || (r.builtin ? T(r.name) : r.name));
  const st2Multi = (o) => st2Money(o).length > 9 ? 'st2-multi' : '';  // lange Beträge kleiner, damit sie in der Kachel bleiben
  const st2Money = (m) => Object.keys(m || {}).length ? fxText(m, stMoney, true) : '–';  // <gw-waehrung> in der Währung der Person
  const st2Big = (v) => (v >= 1e9 ? nf(v / 1e9, 2) + T(' Mrd.') : v >= 1e6 ? nf(v / 1e6, 1) + T(' Mio.') : v >= 1e4 ? nf(v / 1e3, 1) + T(' Tsd.') : nf(v));
  const st2Hours = (sec) => stDur((sec || 0) / 60);
  const st2Cat = (c) => ST2_CAT[c] || c || T('ohne Kategorie');
  const st2Q = (extra) => { const b = stBounds(), p = new URLSearchParams(); if (b.from) { p.set('from', b.from); p.set('to', b.to); } Object.entries(extra || {}).forEach(([k, v]) => { if (v) p.set(k, v); }); const s = p.toString(); return s ? '?' + s : ''; };
  function st2Tabs(cur) {
    const items = ST2_TABS.filter(([k]) => (k !== 'ausgaben' || gwFin()) && (k !== 'testrechner' || can('testrechner')));
    return h('nav', { class: 'gw-tabs st2-tabs', 'aria-label': T('Bereiche der Statistik') }, items.map(([k, label, ic]) =>
      h('a', { href: '#/statistik' + (k ? '/' + k : ''), class: 'gw-tab' + (cur === k ? ' on' : ''), 'aria-current': cur === k ? 'page' : null }, icon(ic), h('span', {}, label))));
  }
  // Zeitraum (gemeinsam mit der Übersicht), dazu Filter je Reiter.
  function st2Bar(reload, filters) {
    const b = stBounds();
    const from = h('input', { type: 'date', value: b.from || '', class: 'st-date', title: T('Von'), 'aria-label': T('Von') });
    const to = h('input', { type: 'date', value: b.to || '', class: 'st-date', title: T('Bis'), 'aria-label': T('Bis') });
    const setRange = () => { if (from.value && to.value) { stRange = from.value + '..' + to.value; reload(); } };
    from.onchange = setRange; to.onchange = setRange;
    return h('div', { class: 'row st-range st2-bar' },
      h('span', { class: 'seg' }, [['7', T('7 Tage')], ['30', T('30 Tage')], ['monat', T('Monat')], ['alles', T('Gesamt')]].map(([k, l]) => btn(l, () => { stRange = k; reload(); }, stRange === k ? 'on' : ''))),
      from, to, filters || null);
  }
  function st2Select(label, opts, key, reload) {
    const s = select([['', label]].concat(opts), st2[key]);
    s.setAttribute('aria-label', label);
    s.classList.add('st2-filter');
    s.onchange = () => { st2[key] = s.value; reload(); };
    return s;
  }
  function st2Csv(what, extra) {
    return btn(T('CSV'), () => run(async () => { const r = await api('GET', 'stats/export' + st2Q(Object.assign({ what }, extra || {}))); saveFile(r.filename, r.csv); }), 'ghost small');
  }
  const st2Note = (text) => h('p', { class: 'muted small st2-note' }, text);
  const st2Limited = () => st2Note(T('Du siehst hier nur deine eigenen Zahlen und die deiner Agenten. Zahlen anderer Personen sehen Admins und Konten, die die Statistik bearbeiten dürfen.'));
  function st2Head(main, cur, title, sub, reload, filters, csvWhat, csvExtra) {
    clear(main).append(header(title, sub, csvWhat ? st2Csv(csvWhat, csvExtra) : null), st2Tabs(cur), st2Bar(reload, filters));
  }

  // ---------- Team & Rollen
  async function st2Team(main) {
    const reload = () => st2Team(main);
    const d = await api('GET', 'stats/team' + st2Q({ role: st2.role, user: st2.user }));
    const roles = d.all_roles || [], rmap = Object.fromEntries(roles.map((r) => [r.key, r]));
    const filters = d.full ? [st2Select(T('Alle Rollen'), roles.map((r) => [r.key, st2RoleName(r)]), 'role', reload),
      st2Select(T('Alle Personen'), d.people.map((p) => [String(p.id), p.name]), 'user', reload)] : null;
    st2Head(main, 'team', T('Statistik · Team & Rollen'), T('Arbeitszeit je Person und Teamrolle: im Portal, mit Stoppuhr, von Hand und beim Testen im Spiel.'), reload, filters, 'team', { role: st2.role, user: st2.user });
    const today = new Date().toISOString().slice(0, 10), dayMap = Object.fromEntries(d.days.map((x) => [x.day, Math.round(x.total)]));
    const active = d.people.filter((p) => p.minutes > 0);
    main.append(statsBand([
      { label: d.full ? T('Teamzeit') : T('Deine Zeit'), value: d.total, fmt: stDur, detail: T('ohne Überschneidungen'), visual: { kind: 'bars', values: d.days.slice(-30).map((x) => x.total) } },
      { label: T('Heute'), value: dayMap[today] || 0, fmt: stDur, detail: T('erfasste Zeit heute') },
      { label: T('Personen mit Zeit'), value: active.length, detail: d.full ? nf(d.people.length) + T(' im Team') : T('nur du') },
      { label: T('Zeit von KI-Agenten'), value: d.ki_total, fmt: stDur, detail: T('für die Personen gearbeitet'), href: '#/statistik/ki' },
      { label: T('Mehrere Rollen'), value: d.multi, detail: T('zählen bei der Hauptrolle') }]));
    if (!d.full) main.append(st2Limited());
    const roleRows = d.roles.slice().sort((a, b) => b.minutes - a.minutes);
    main.append(h('div', { class: 'grid gh' },
      d.full ? chartCard(T('Zeit je Teamrolle'), T('Jede Person zählt bei ihrer Hauptrolle (erste Teamrolle). Daneben: inkl. Mehrfachrollen.'),
        hbars(roleRows.map((r) => ({ label: st2RoleName(r), sub: nf(r.people) + T(' Personen') + (r.minutes_all > r.minutes ? T(' · inkl. Mehrfachrollen ') + stDur(r.minutes_all) : ''), n: r.minutes })), stDur, T('Noch keine Zeit erfasst.')),
        { head: [T('Rolle'), T('Personen'), T('Zeit (Hauptrolle)'), T('inkl. Mehrfachrollen'), T('KI-Agenten')], rows: roleRows.map((r) => [st2RoleName(r), nf(r.people), stDur(r.minutes), stDur(r.minutes_all), stDur(r.ki_minutes)]) })
        : null,
      chartCard(T('Zeit je Person'), T('Hauptrolle in Klammern; KI-Agenten zählen separat.'),
        hbars(d.people.filter((p) => p.minutes > 0).map((p) => ({ label: p.name, sub: st2RoleName(rmap[p.main]) + (p.roles.length > 1 ? ' +' + (p.roles.length - 1) : ''), n: p.minutes })), stDur, T('Noch keine Zeit erfasst.')),
        { head: [T('Person'), T('Portal'), T('Stoppuhr'), T('Spiel'), T('Von Hand'), T('KI-Agenten'), T('Tage')], rows: d.people.map((p) => [p.name, stDur(p.portal), stDur(p.stoppuhr), stDur(p.spiel), stDur(p.hand), stDur(p.ki_minutes), nf(p.days_active)]) })));
    main.append(streakField({ days: lastDays(dayMap, today, 364), label: T('Erfasste Zeit je Tag'), unit: T('Minute'), units: T('Minuten') }));
    const tbl = h('table', { class: 'list compact st-table' },
      h('thead', {}, h('tr', {}, [T('Person'), T('Hauptrolle'), T('Weitere Rollen'), T('Zeit'), T('Portal'), T('Stoppuhr'), T('Spiel'), T('Von Hand'), T('KI-Agenten'), T('Zuletzt')].map((x) => h('th', { class: 'st-td' }, x)))),
      h('tbody', {}, d.people.map((p) => h('tr', {}, [h('b', {}, p.name), st2RoleName(rmap[p.main]), p.roles.slice(1).map((k) => st2RoleName(rmap[k])).join(', ') || '–', stDur(p.minutes), stDur(p.portal), stDur(p.stoppuhr),
        stDur(p.spiel), stDur(p.hand), stDur(p.ki_minutes), p.last_day ? dayLabel(p.last_day) : '–'].map((x) => h('td', { class: 'st-td' }, x))))));
    main.append(h('div', { class: 'card' }, h('h2', {}, T('Personen im Einzelnen')), h('div', { class: 'st-scroll' }, tbl),
      st2Note(T('Woher die Zeit kommt: Portal = automatisch, solange du im Portal arbeitest; Stoppuhr und von Hand = auf der Übersicht erfasst; Spiel = Spielzeit aus dem Spiel (Testen). KI-Agenten = Arbeitszeit der Agenten, die für diese Person arbeiten.'))));
  }

  // ---------- KI-Nutzung
  function st2KiRows(list, withIcon) {
    return list.map((x) => ({ label: withIcon ? kiName(x.label === x.family ? KI_FAMILY[x.family === 'andere' ? 'ki' : x.family] || x.label : x.label) : x.label,
      sub: [x.requests ? nf(x.requests) + T(' Aufrufe') : '', x.minutes ? stDur(x.minutes) : '', Object.keys(x.value || {}).length ? st2Money(x.value) : ''].filter(Boolean).join(' · '), n: x.tokens }));
  }
  // <gw-runde5:model> Ohne gemeldetes Modell (z. B. Runner ohne Modell, Agent ohne Modell in den Einstellungen) statt «?»
  const st2Models = (list) => list.map((m) => Object.assign({}, m, { label: !m.label || m.label === '?' ? T('Modell nicht gemeldet') : m.label }));
  function st2KiTable(list, first) {
    return { head: [first, T('Tokens'), T('Eingabe'), T('Ausgabe'), T('Cache'), T('Aufrufe'), T('Minuten'), T('Rechenwert')],
      rows: list.map((x) => [x.label, nf(x.tokens), nf(x.tokens_in), nf(x.tokens_out), nf(x.tokens_cache), nf(x.requests), stDur(x.minutes), st2Money(x.value)]) };
  }
  async function st2Ki(main) {
    const reload = () => st2Ki(main);
    const d = await api('GET', 'stats/ki' + st2Q({ provider: st2.provider, role: st2.role, user: st2.user }));
    const fam = Object.fromEntries(d.families.map((k) => [k, k === 'andere' ? T('Andere') : KI_FAMILY[k] || k]));
    d.providers.forEach((p) => { p.label = fam[p.key] || p.key; });
    let filters = [st2Select(T('Alle Anbieter'), d.families.map((k) => [k, fam[k]]), 'provider', reload)];
    if (d.full) {
      const team = await api('GET', 'stats/team' + st2Q()).catch(() => null);
      if (team) filters = filters.concat([st2Select(T('Alle Rollen'), team.all_roles.map((r) => [r.key, st2RoleName(r)]), 'role', reload),
        st2Select(T('Alle Personen'), team.people.map((p) => [String(p.id), p.name]), 'user', reload)]);
    }
    st2Head(main, 'ki', T('Statistik · KI-Nutzung'), T('Wie viel Claude, Codex/OpenAI, Gemini und andere KIs gearbeitet haben: Zeit, Aufrufe, Tokens und Kosten.'), reload, filters, 'ki', { provider: st2.provider, role: st2.role, user: st2.user });
    const t = d.total;
    const band = [
      { label: T('Tokens'), value: t.tokens, fmt: st2Big, detail: T('Eingabe ') + st2Big(t.tokens_in) + T(' · Ausgabe ') + st2Big(t.tokens_out), visual: { kind: 'bars', values: d.days.slice(-30).map((x) => x.tokens) } },
      { label: T('Aufrufe'), value: t.requests, detail: T('Anfragen an die KI') },
      { label: T('KI-Arbeitszeit'), value: t.minutes, fmt: stDur, detail: T('Agenten und KI-Werkzeuge') },
      { label: T('Rechenwert'), text: st2Money(t.value), cls: st2Multi(t.value), detail: T('zum Listenpreis · im Abo nicht bezahlt') }];
    if (d.finance) band.push({ label: T('Bezahlt für KI'), text: st2Money(d.paid), cls: st2Multi(d.paid), detail: Object.entries(d.paid_by || {}).map(([k, v]) => (ST2_BILLING[k] || k) + ' ' + st2Money(v)).join(' · ') || T('noch nichts erfasst'), href: '#/statistik/ausgaben' });
    main.append(statsBand(band));
    if (!d.full) main.append(st2Limited());
    if (!t.entries) main.append(h('div', { class: 'card st2-empty' }, h('p', {}, T('Noch keine KI-Nutzung gemeldet.')), h('p', { class: 'muted small' }, T('So kommen Zahlen an: das Werkzeug «KI-Verbrauch» auf jedem Entwicklerrechner, der Runner der Agenten, die MCP-Anbindung (report_usage) oder POST agents/usage.')),
      h('a', { class: 'btn small', href: '#/anbindung' }, T('Messen einrichten'))));
    main.append(h('div', { class: 'grid gh' },
      chartCard(T('Je Anbieter'), T('Tokens; darunter Aufrufe, Zeit und Rechenwert'), hbars(st2KiRows(d.providers, true), st2Big, T('Noch keine Daten.')), st2KiTable(d.providers, T('Anbieter'))),
      chartCard(T('Je Modell'), T('Wie es das Werkzeug meldet'), hbars(st2KiRows(st2Models(d.models), false), st2Big, T('Noch keine Daten.')), st2KiTable(st2Models(d.models), T('Modell')))));
    main.append(h('div', { class: 'grid gh' },
      chartCard(d.full ? T('Je Person') : T('Deine Nutzung'), T('Mensch, für den die KI gearbeitet hat'), hbars(st2KiRows(d.people, false), st2Big, T('Noch keine Daten.')), st2KiTable(d.people, T('Person'))),
      d.full ? chartCard(T('Je Teamrolle'), T('Hauptrolle der Person'), hbars(st2KiRows(d.roles.map((r) => Object.assign({}, r, { label: ST2_ROLE[r.key] || T(r.label) })), false), st2Big, T('Noch keine Daten.')), st2KiTable(d.roles, T('Rolle')))
        : chartCard(T('Je Werkzeug'), T('Claude Code, Codex, API …'), hbars(st2KiRows(d.tools, false), st2Big, T('Noch keine Daten.')), st2KiTable(d.tools, T('Werkzeug')))));
    const daySeries = lastDays(Object.fromEntries(d.days.map((x) => [x.key, x.tokens])), new Date().toISOString().slice(0, 10), 30);
    main.append(h('div', { class: 'grid gh' },
      chartCard(T('Tokens je Tag'), T('Letzte 30 Tage im gewählten Zeitraum'), columns(daySeries, T('Tokens'))),
      h('div', { class: 'card' }, h('h2', {}, T('Kontingente der Abos')), d.quotas.length ? h('div', {}, d.quotas.map((q) => h('div', { class: 'st-quota' },
        h('div', { class: 'row st-head' }, kiName(q.who), h('span', { class: 'grow' }), h('b', {}, stNum(Math.max(0, 100 - q.percent)) + T(' % übrig'))),
        h('div', { class: 'st-qbar' }, h('div', { class: 'st-qfill' + (100 - q.percent < 15 ? ' low' : ''), style: 'width:' + Math.max(0, Math.min(100, 100 - q.percent)) + '%' })))))
        : h('p', { class: 'muted' }, T('Noch kein Stand erfasst.')),
      st2Note(T('Abo: fester Preis, der Rechenwert zeigt nur, was die Tokens über die API gekostet hätten. API: Kosten nach Verbrauch; mit Abrechnung «API» gemeldete Kosten zählen automatisch zu den Ausgaben.')))));
  }

  // ---------- Spiel
  async function st2Game(main) {
    const reload = () => st2Game(main);
    const d = await api('GET', 'stats/game' + st2Q({ build: st2.build, platform: st2.platform, test: st2.test ? '1' : '' }));
    const testBox = h('label', { class: 'st2-check' }, h('input', { type: 'checkbox', checked: st2.test, onchange: (e) => { st2.test = e.target.checked; reload(); } }), h('span', {}, T('Probe-Sitzungen zeigen')));
    st2Head(main, 'spiel', T('Statistik · Spiel'), T('Spielzeit, Sitzungen, Spieler, Builds, Plattformen und Abstürze – gemeldet vom Spiel über den Spielschlüssel.'), reload,
      [st2Select(T('Alle Builds'), d.builds.map((b) => [b.key === '–' ? '' : b.key, b.key]).filter(([k]) => k), 'build', reload),
        st2Select(T('Alle Plattformen'), d.platforms.map((b) => [b.key === '–' ? '' : b.key, b.key]).filter(([k]) => k), 'platform', reload), testBox], 'spiel', { build: st2.build, platform: st2.platform, test: st2.test ? '1' : '' });
    const t = d.total, pm = d.source === 'matches';
    main.append(statsBand([
      { label: T('Spielzeit'), value: t.seconds / 60, fmt: stDur, detail: T('gespielt · offen ') + st2Hours(t.open_seconds), visual: { kind: 'bars', values: d.days.slice(-30).map((x) => x.seconds) } },
      { label: pm ? T('Partien') : T('Sitzungen'), value: t.sessions, detail: T('Ø ') + st2Hours(t.avg_seconds) + (pm ? T(' je Partie') : T(' je Sitzung')), visual: { kind: 'bars', values: d.days.slice(-30).map((x) => x.sessions) } },
      { label: T('Spieler'), value: t.players, detail: d.full ? (d.players.slice(0, 3).map((p) => p.key).join(' · ') || T('noch keine')) : T('Tester und Spieler') },
      { label: T('Abstürze'), value: t.crashes, cls: t.crashes ? 'bad' : '', detail: stNum(t.crash_rate) + T(' % der Sitzungen · ') + nf(d.crash_reports) + T(' Absturzberichte'), href: '#/bugs' },
      { label: T('Läuft gerade'), value: t.running, detail: T('Meldung in den letzten 3 Minuten') }]));
    if (!d.telemetry) main.append(h('div', { class: 'warn-box' }, T('Die Spiel-Telemetrie ist für dieses Projekt ausgeschaltet. Das Portal speichert keine neuen Sitzungen.')));
    if (pm) main.append(h('div', { class: 'card st2-empty' }, h('p', { class: 'muted small' }, T('Gezeigt werden die vom Spiel gemeldeten Partien. Sobald der Baustein für Sitzungen eingerichtet ist (Anbindung › Messen einrichten), kommen Sitzungen, Plattformen und Abstürze dazu.'))));
    else if (!t.sessions) main.append(h('div', { class: 'card st2-empty' }, h('p', {}, T('Noch keine Sitzungen aus dem Spiel.')),
      h('p', { class: 'muted small' }, T('Der Baustein für Unreal, Unity oder Godot meldet Start, Herzschlag, Ende und Absturz jeder Sitzung. Einrichten unter Anbindung › Messen einrichten.')),
      h('a', { class: 'btn small primary', href: '#/anbindung' }, T('Messen einrichten'))));
    const bar = (list) => hbars(list.map((b) => ({ label: b.key, sub: nf(b.sessions) + (pm ? T(' Partien') : T(' Sitzungen')) + (b.crashes ? T(' · Abstürze ') + nf(b.crashes) : ''), n: b.seconds / 60 })), stDur, T('Noch keine Daten.'));
    const table = (list, first) => ({ head: [first, pm ? T('Partien') : T('Sitzungen'), T('Spielzeit'), T('Abstürze'), T('Fehler'), T('Ereignisse')], rows: list.map((b) => [b.key, nf(b.sessions), st2Hours(b.seconds), nf(b.crashes), nf(b.errors), nf(b.events)]) });
    main.append(h('div', { class: 'grid gh' }, chartCard(T('Je Build'), T('Spielzeit je Build oder Version'), bar(d.builds), table(d.builds, T('Build'))),
      chartCard(T('Je Plattform'), T('Windows, macOS, Linux, Konsole, Handy …'), bar(d.platforms), table(d.platforms, T('Plattform')))));
    const daySeries = lastDays(Object.fromEntries(d.days.map((x) => [x.key, Math.round(x.seconds / 60)])), new Date().toISOString().slice(0, 10), 30);
    main.append(h('div', { class: 'grid gh' }, chartCard(T('Spielzeit je Tag'), T('Minuten, letzte 30 Tage'), columns(daySeries, T('Minuten'))),
      chartCard(d.full ? T('Je Spieler') : T('Deine Sitzungen'), T('Name aus dem Spiel oder Konto des Schlüssels'), bar(d.players), table(d.players, T('Spieler')))));
    main.append(h('div', { class: 'grid gh' },
      h('div', { class: 'card' }, h('h2', {}, T('Ereignisse')), d.events.length ? dataTable([T('Ereignis'), T('Anzahl'), T('Summe')], d.events.map((e) => [e.name, nf(e.n), stNum(e.total)]))
        : h('p', { class: 'muted' }, T('Das Spiel hat noch keine Ereignisse gemeldet (optional, z. B. level_start, boss_besiegt).'))),
      h('div', { class: 'card' }, h('h2', {}, T('Partien')), h('p', {}, nf(d.matches.count) + T(' Partien · ') + st2Hours(d.matches.seconds)),
        st2Note(T('Partien meldet das Spiel separat (matches), z. B. mit Zählern unter data.stats. Sie erscheinen auch auf der Übersicht der Statistik.')),
        isAdmin() ? h('div', { class: 'row' }, btn(d.telemetry ? T('Telemetrie ausschalten') : T('Telemetrie einschalten'), async () => {
          if (d.telemetry && !confirm(T('Spiel-Telemetrie für dieses Projekt ausschalten? Neue Sitzungen und Ereignisse werden dann nicht mehr gespeichert.'))) return;
          if (await run(() => api('PATCH', 'stats/telemetry', { telemetry: !d.telemetry }), T('Gespeichert.'))) reload();
        }, 'ghost small')) : null)));
    main.append(h('div', { class: 'card' }, h('h2', {}, T('Letzte Sitzungen')), d.recent.length ? h('div', { class: 'st-scroll' }, h('table', { class: 'list compact st-table' },
      h('thead', {}, h('tr', {}, [T('Beginn'), T('Gespielt'), T('Zustand'), T('Build'), T('Plattform'), T('Spieler'), T('Fehler')].map((x) => h('th', { class: 'st-td' }, x)))),
      h('tbody', {}, d.recent.map((s) => h('tr', {}, [fmtDate(s.started_at), st2Hours(s.seconds), badge((ST2_STATE[s.state] || [s.state])[0], (ST2_STATE[s.state] || [0, ''])[1]),
        [s.build || s.version || '–', s.test ? ' · ' + T('Probe') : ''], s.platform || '–', s.player || (s.mine ? T('du') : '–'), nf(s.errors)].map((x) => h('td', { class: 'st-td' }, x)))))))
      : h('p', { class: 'muted' }, T('Noch keine Sitzungen im Zeitraum.'))));
  }

  // ---------- Ausgaben und Budget (Admins und Zusatzrecht «Finanzen»)
  function st2ExpenseForm(d, e, done) {
    const cats = [...new Set(Object.keys(ST2_CAT).concat(d.known_categories || [], d.categories.map((c) => c.category)))];
    const cat = h('input', { value: e ? e.category : 'lizenzen', list: 'st2-cats', maxlength: 40 }), who = h('input', { value: e ? e.who : '', maxlength: 60, placeholder: T('z. B. Engine-Lizenz, Server, Freelancer') });
    const amount = h('input', { type: 'number', step: '0.01', min: '0', value: e ? e.amount : '' }), cur = h('input', { value: e ? e.currency : (FX.currency || d.currency || 'CHF'), maxlength: 3, class: 'st-small' });
    const day = h('input', { type: 'date', value: e ? e.day : new Date().toISOString().slice(0, 10) }), until = h('input', { type: 'date', value: e ? e.until_day || '' : '' });
    const rec = select(Object.entries(ST2_RECUR), e ? e.recurring || '' : ''), note = h('input', { value: e ? e.note : '', maxlength: 1000, placeholder: T('Beleg, Rechnungsnummer, Vertrag …') });
    const ref = h('input', { value: e ? e.ref : '', maxlength: 200, placeholder: T('Link oder Belegnummer') });
    const box = h('div', { class: 'card stack' }, h('h2', {}, e ? T('Ausgabe bearbeiten') : T('Neue Ausgabe')),
      h('datalist', { id: 'st2-cats' }, cats.map((c) => h('option', { value: c }, st2Cat(c)))),
      h('div', { class: 'grid g2' }, field(T('Kategorie'), cat), field(T('Wofür / Anbieter'), who)),
      h('div', { class: 'grid g2' }, field(T('Betrag'), amount), field(T('Währung'), cur)),
      h('div', { class: 'grid g2' }, field(T('Datum (erste Fälligkeit)'), day), field(T('Wiederholung'), rec)),
      field(T('Endet am (freiwillig)'), until, T('Leer lassen, solange das Abo läuft.')), field(T('Beleg-Notiz'), note), field(T('Bezug'), ref),
      h('div', { class: 'row' }, btn(T('Speichern'), async () => {
        const body = { category: cat.value, who: who.value, amount: Number(amount.value), currency: cur.value, day: day.value, recurring: rec.value, until: until.value, note: note.value, ref: ref.value };
        if (await run(() => (e ? api('PATCH', 'stats/expenses/' + e.id, body) : api('POST', 'stats/expenses', body)), T('Gespeichert.'))) done();
      }, 'primary'), btn(T('Abbrechen'), () => box.remove(), 'ghost'),
      e ? btn(T('Löschen'), async () => { if (confirm(T('Ausgabe löschen? Sie bleibt im Hintergrund mit Löschvermerk erhalten.')) && await run(() => api('DELETE', 'stats/expenses/' + e.id))) done(); }, 'ghost danger') : null));
    return box;
  }
  function st2BudgetForm(d, b, done) {
    const cat = h('input', { value: b ? b.category : '', list: 'st2-cats2', maxlength: 40 }), amount = h('input', { type: 'number', step: '1', min: '0', value: b ? b.amount : '' });
    const cur = h('input', { value: b ? b.currency : (FX.currency || d.currency || 'CHF'), maxlength: 3, class: 'st-small' }), period = select(Object.entries(ST2_PERIOD), b ? b.period : 'monat');
    const box = h('div', { class: 'card stack' }, h('h2', {}, T('Budget festlegen')),
      h('datalist', { id: 'st2-cats2' }, Object.keys(ST2_CAT).map((c) => h('option', { value: c }, st2Cat(c)))),
      h('div', { class: 'grid g2' }, field(T('Kategorie'), cat), field(T('Zeitraum'), period)), h('div', { class: 'grid g2' }, field(T('Betrag'), amount), field(T('Währung'), cur)),
      st2Note(T('Ab 80 % zeigt das Portal eine Warnung, über 100 % eine rote Markierung. Betrag 0 entfernt das Budget.')),
      h('div', { class: 'row' }, btn(T('Speichern'), async () => { if (await run(() => api('POST', 'stats/budgets', { category: cat.value, amount: Number(amount.value) || 0, currency: cur.value, period: period.value }), T('Gespeichert.'))) done(); }, 'primary'),
        btn(T('Abbrechen'), () => box.remove(), 'ghost')));
    return box;
  }
  function st2BudgetRow(b, edit) {
    const pct = Math.min(100, b.percent);
    return h('div', { class: 'st2-budget ' + b.state },
      h('div', { class: 'row st-head' }, h('b', {}, st2Cat(b.category)), h('span', { class: 'muted small' }, ST2_PERIOD[b.period] || b.period), h('span', { class: 'grow' }),
        h('span', { title: b.currency !== FX.currency ? b.currency + ' ' + stMoney(b.spent) + T(' von ') + stMoney(b.amount) : '' }, FX.currency + ' ' + stMoney(fxConv(b.spent, b.currency) ?? b.spent) + T(' von ') + stMoney(fxConv(b.amount, b.currency) ?? b.amount)), b.state !== 'ok' ? badge(b.state === 'over' ? T('überschritten') : T('fast erreicht'), b.state === 'over' ? 'bad' : 'warn') : null,
        edit ? btn('✎', edit, 'ghost small') : null),
      h('div', { class: 'st-qbar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(b.percent) }, h('div', { class: 'st-qfill st2-bfill ' + b.state, style: 'width:' + pct + '%' })));
  }
  async function st2Finance(main) {
    const reload = () => st2Finance(main);
    if (!gwFin()) { st2Head(main, 'ausgaben', T('Statistik · Ausgaben'), '', reload); main.append(h('div', { class: 'empty' }, T('Beträge sehen Admins und Konten mit dem Zusatzrecht «Finanzen».'))); return; }
    const d = await api('GET', 'stats/finance' + st2Q());
    st2Head(main, 'ausgaben', T('Statistik · Ausgaben'), T('Was das Projekt kostet: Lizenzen, Assets, Server, Werkzeuge, Marketing, Personal und KI – mit Budget je Kategorie.'), reload, null, 'ausgaben');
    const slot = h('div', {});
    const today = new Date().toISOString().slice(0, 10);
    main.append(statsBand([
      { label: T('Ausgaben im Zeitraum'), text: st2Money(d.totals), cls: st2Multi(d.totals), detail: nf(d.occurrences) + T(' Buchungen (Wiederholungen eingerechnet)') },
      { label: T('KI automatisch'), text: st2Money(d.auto_ki), cls: st2Multi(d.auto_ki), detail: T('API-Kosten aus den KI-Meldungen'), href: '#/statistik/ki' },
      { label: T('Budget-Warnungen'), value: d.warnings, cls: d.warnings ? 'bad' : '', detail: nf(d.budgets.length) + T(' Budgets gesetzt') },
      { label: T('Monate'), value: d.months.length, detail: d.months.length ? T('zuletzt ') + d.months[d.months.length - 1].month : T('noch keine') }]),
      h('div', { class: 'row' }, btn(T('Ausgabe erfassen'), () => { clear(slot).append(st2ExpenseForm(d, null, reload)); }, 'primary'), btn(T('Budget festlegen'), () => { clear(slot).append(st2BudgetForm(d, null, reload)); })), slot);
    const catRows = d.categories.map((c) => ({ label: st2Cat(c.category), sub: st2Money(c.amount), n: fxSum(c.amount) }));
    main.append(h('div', { class: 'grid gh' },
      h('div', { class: 'card' }, h('h2', {}, T('Budgets')), d.budgets.length ? h('div', {}, d.budgets.map((b) => st2BudgetRow(b, () => clear(slot).append(st2BudgetForm(d, b, reload)))))
        : h('p', { class: 'muted' }, T('Noch kein Budget gesetzt.')), st2Note(T('Budgets gelten für den laufenden Monat, das laufende Jahr oder gesamt – unabhängig vom gewählten Zeitraum oben.'))),
      chartCard(T('Je Kategorie'), T('Summe je Kategorie, umgerechnet in deine Währung'), hbars(catRows, stNum, T('Noch keine Ausgaben erfasst.')),
        { head: [T('Kategorie'), T('Betrag')], rows: d.categories.map((c) => [st2Cat(c.category), st2Money(c.amount)]) })));
    main.append(chartCard(T('Je Monat'), T('Fällige Beträge je Monat'), hbars(d.months.slice(-12).map((m) => ({ label: m.month, sub: st2Money(m.amount), n: fxSum(m.amount) })), stNum, T('Noch keine Ausgaben erfasst.'))));
    main.append(h('div', { class: 'card' }, h('h2', {}, T('Alle Ausgaben')), d.expenses.length ? h('div', { class: 'st-scroll' }, h('table', { class: 'list compact st-table' },
      h('thead', {}, h('tr', {}, [T('Datum'), T('Kategorie'), T('Wofür'), T('Betrag'), T('Wiederholung'), T('Beleg-Notiz'), ''].map((x) => h('th', { class: 'st-td' }, x)))),
      h('tbody', {}, d.expenses.map((e) => h('tr', { title: T('erfasst von ') + (e.created_name || '–') }, [dayLabel(e.day), st2Cat(e.category), e.who, fxText({ [e.currency]: e.amount }, stMoney),
        ST2_RECUR[e.recurring || ''] + (e.until_day ? T(' bis ') + dayLabel(e.until_day) : '') + (e.recurring && e.day <= today ? '' : ''), e.note || e.ref || '',
        btn('✎', () => { clear(slot).append(st2ExpenseForm(d, e, reload)); slot.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 'ghost small')].map((x) => h('td', { class: 'st-td' }, x)))))))
      : h('p', { class: 'muted' }, T('Noch keine Ausgaben erfasst.'))));
  }

  // ---------- Agenten: KI-Nutzung und Arbeitszeit je Agent
  async function st2Agents(main) {
    const reload = () => st2Agents(main);
    const [d, tu] = await Promise.all([api('GET', 'stats/ki' + st2Q()), api('GET', 'team/usage?days=' + (stRange === '7' ? 7 : stRange === 'monat' ? 31 : stRange === 'alles' ? 3650 : 30)).catch(() => null)]);
    st2Head(main, 'agenten', T('Statistik · Agenten'), T('Was die KI-Agenten gearbeitet und verbraucht haben – je Agent und je Entwickler.'), reload, null, 'ki');
    const ags = d.agents.filter((a) => a.key !== '-');
    main.append(statsBand([
      { label: T('Agenten mit Nutzung'), value: ags.length, detail: T('im Zeitraum') },
      { label: T('Arbeitszeit'), value: ags.reduce((s, a) => s + a.minutes, 0), fmt: stDur, detail: T('gemeldet von Runner und Agenten') },
      { label: T('Tokens'), value: ags.reduce((s, a) => s + a.tokens, 0), fmt: st2Big, detail: T('über Agenten-Schlüssel') },
      { label: T('Ohne Agent'), value: (d.agents.find((a) => a.key === '-') || { tokens: 0 }).tokens, fmt: st2Big, detail: T('Tokens aus KI-Werkzeugen der Personen') }]));
    if (!d.full) main.append(st2Limited());
    main.append(h('div', { class: 'grid gh' }, chartCard(T('Je Agent'), T('Tokens; darunter Aufrufe, Zeit und Rechenwert'), hbars(st2KiRows(ags, false), st2Big, T('Noch keine Daten.')), st2KiTable(ags, T('Agent'))),
      h('div', { class: 'card' }, h('h2', {}, T('Je Entwickler und Agent')), tu && tu.rows.length ? h('div', { class: 'st2-use' }, dataTable([T('Entwickler'), T('Agent'), T('Zeit'), T('Verbrauch')],
        tu.rows.map((r) => [r.developer, r.agent, stDur(r.minutes), Object.entries(r.usage).map(([u, n]) => stNum(n) + ' ' + u).join(' · ') || '–']))) : h('p', { class: 'muted' }, T('Noch keine Meldungen von Agenten.')),
        st2Note(T('Agenten melden ihre Nutzung mit POST agents/usage (Minuten, Tokens, Aufrufe, Modell). Der Runner meldet die Arbeitszeit je Auftrag selbst.')))));
  }

  // Reiter «Testrechner»: derselbe Live-Stand wie auf der Seite Testen › Testrechner, ohne Zeitraum-Filter
  async function st2Rig(main) {
    const route = location.hash;
    if (!can('testrechner')) { clear(main).append(header(T('Statistik')), st2Tabs('testrechner'), h('div', { class: 'empty' }, T('Die Seite «Testrechner» ist für dein Konto nicht freigegeben.'))); return; }
    const card = h('section', { class: 'card tr-card' }, h('p', { class: 'muted small' }, T('Lädt …')));
    clear(main).append(header(T('Statistik'), T('Was auf dem Testrechner gerade läuft: Lauf, Dauer, Bilder pro Sekunde, Einheiten und Fehler.'), h('a', { class: 'btn', href: '#/testrechner' }, T('Zur Seite Testrechner'))),
      st2Tabs('testrechner'), card);
    clearInterval(trTimer);
    const tick = async () => {
      if (location.hash !== route || !document.body.contains(card)) { clearInterval(trTimer); return; }
      if (document.visibilityState !== 'visible') return;
      try { trRender(card, await api('GET', 'testrechner')); }
      catch (e) { cxPut(card, h('p', { class: 'muted small' }, T('Testrechner: keine Daten') + ' (' + (e.message || e) + ')')); }
    };
    tick();
    trTimer = setInterval(tick, 10000);
  }
  const ST2_VIEWS = { team: st2Team, ki: st2Ki, spiel: st2Game, ausgaben: st2Finance, agenten: st2Agents, testrechner: st2Rig };
  { const old = VIEWS.statistik; VIEWS.statistik = async (main, parts) => {
    const k = (parts || [])[0] || '';
    if (ST2_VIEWS[k]) return ST2_VIEWS[k](main, (parts || []).slice(1));
    // Die bisherige Übersicht zeichnet sich bei jedem Filter selbst neu: Reiter dann wieder unter den Titel setzen.
    const put = () => { const hd = main.querySelector(':scope > .head'); if (hd && !main.querySelector(':scope > .st2-tabs')) hd.after(st2Tabs('')); };
    new MutationObserver(put).observe(main, { childList: true });
    await old(main, parts || []);
    put();
  }; }

  // ---------- Kennzahlen für Cockpit, Übersicht und Agenten-Übersicht (je nach Rechten)
  async function st2Tiles(main, where) {
    let k;
    try { k = await api('GET', 'stats/kpi'); } catch (e) { return; }
    if (!document.body.contains(main)) return;
    const items = [];
    const sl = (p) => (k.stats ? '#/statistik' + (p ? '/' + p : '') : null);
    if (where !== 'agenten') items.push({ label: T('Deine Zeit heute'), value: k.me.today, fmt: stDur, detail: T('7 Tage: ') + stDur(k.me.week), href: sl('team') });
    if (k.team && where !== 'agenten') items.push({ label: T('Team, 7 Tage'), value: k.team.week, fmt: stDur, detail: k.team.roles.map((r) => st2RoleName(r) + ' ' + stDur(r.minutes)).slice(0, 2).join(' · ') || T('heute ') + stDur(k.team.today), href: sl('team') });
    if (k.ki) items.push({ label: T('KI, 7 Tage'), value: k.ki.tokens, fmt: st2Big, suffix: T(' Tokens'), detail: nf(k.ki.requests) + T(' Aufrufe · ') + stDur(k.ki.minutes), href: sl('ki') });
    if (where === 'agenten' && k.team) items.push({ label: T('Agenten-Zeit, 7 Tage'), value: k.team.ki_week, fmt: stDur, detail: T('für das Team gearbeitet'), href: sl('agenten') });
    if (k.game && where !== 'agenten') items.push({ label: T('Spielzeit, 7 Tage'), value: k.game.seconds / 60, fmt: stDur, detail: nf(k.game.sessions) + T(' Sitzungen · ') + nf(k.game.players) + T(' Spieler') + (k.game.running ? T(' · läuft gerade') : ''), href: sl('spiel') });
    if (k.game && where !== 'agenten') items.push({ label: T('Abstürze, 7 Tage'), value: k.game.crashes, cls: k.game.crashes ? 'bad' : '', detail: stNum(k.game.crash_rate) + T(' % der Sitzungen'), href: sl('spiel') });
    if (k.money && where !== 'agenten') items.push({ label: T('Ausgaben diesen Monat'), text: st2Money(k.money.month), detail: k.money.warnings ? k.money.warnings + T(' Budget-Warnungen') : T('alle Budgets im Rahmen'), cls: (k.money.warnings ? 'bad ' : '') + st2Multi(k.money.month), href: sl('ausgaben') });
    if (!items.length) return;
    const box = h('section', { class: 'st2-kpis', 'aria-label': T('Kennzahlen') },
      h('div', { class: 'row st2-kpihead' }, h('h2', { class: 'dv-h grow' }, T('Kennzahlen')), k.stats ? h('a', { class: 'small', href: '#/statistik' + (where === 'agenten' ? '/agenten' : '') }, T('Zur Statistik →')) : null),
      statsBand(items));
    const hd = main.querySelector(':scope > .head');
    const old = main.querySelector('.st2-kpis');
    if (old) old.replaceWith(box); else if (hd) hd.after(box); else main.prepend(box);
  }
  { const old = VIEWS.cockpit; VIEWS.cockpit = async (m, p) => { await old(m, p); st2Tiles(m, 'cockpit'); }; }
  // <gw-live:testrechner> Testrechner-Karte im Cockpit und in der Statistik (wie im Dominion-Portal); nur wenn ein Lauf da ist.
  function trMount(main) {
    if (!can('testrechner')) return;
    const route = location.hash;
    const card = h('section', { class: 'card tr-card tr-mount' });
    const place = () => {
      if (card.isConnected || !card.childNodes.length) return;
      const head = main.querySelector(':scope > .head');
      if (head) head.after(card); else main.prepend(card);
    };
    const obs = new MutationObserver(place);
    obs.observe(main, { childList: true });
    clearInterval(trTimer);
    const stop = () => { clearInterval(trTimer); obs.disconnect(); };
    const tick = async () => {
      if (location.hash !== route || !document.body.contains(main)) return stop();
      if (document.visibilityState !== 'visible') return;
      let d = null;
      try { d = await api('GET', 'testrechner'); } catch (e) { return; }
      if (!d || !(d.runs || []).length) { card.remove(); clear(card); return; }
      trRender(card, d);
      place();
    };
    tick();
    trTimer = setInterval(tick, 10000);
  }
  { const old = VIEWS['']; VIEWS[''] = async (m, p) => { await old(m, p); st2Tiles(m, 'home'); }; }
  { const old = VIEWS.agenten; VIEWS.agenten = async (m, p) => { await old(m, p); if ((p || [])[0] === 'uebersicht') st2Tiles(m, 'agenten'); }; }

  // ---------- Messen einrichten: Spielzeit (Engine-Baustein, Spielschlüssel, Probe), KI-Nutzung, Arbeitszeit, Ausgaben
  const ST2_ENGINE_FILE = { unreal: 'GildwerkTelemetry.h / GildwerkTelemetry.cpp', unity: 'GildwerkTelemetry.cs', godot: 'gildwerk_telemetry.gd', other: 'generic/gildwerk_telemetry.py' };
  function st2Prompt(engine, portal, key) {
    const file = ST2_ENGINE_FILE[engine] || ST2_ENGINE_FILE.other;
    return TAg('Bau in dieses Spiel eine Spielzeit-Messung für unser Portal «Gildwerk» ein. Portal-Adresse: ') + portal + '\n\n' +
      TAg('Vorlage: integrations/') + (engine === 'other' ? '' : engine + '/') + file + TAg(' aus dem Gildwerk-Repo (oder der heruntergeladene Beispielcode). Übernimm sie ins Spiel und kompiliere.') + '\n\n' +
      TAg('Das Modul sendet an POST <PORTAL>/api/game/session (Kopfzeile X-Api-Key) beim Start state=start, jede Minute state=beat, beim Beenden state=end und nach einem Absturz state=crash – jeweils mit session (zufällige Kennung), seconds (gespielt), open_seconds (offen), build, version, platform, engine und errors. Optional Ereignisse an POST <PORTAL>/api/game/events. Ohne Netz puffert es die Meldungen in einer Datei und sendet sie später der Reihe nach; beim Beenden zuerst in die Datei, dann höchstens 2 Sekunden senden.') + '\n\n' +
      (engine === 'unreal' ? TAg('Unreal: In der Build.cs die Module HTTP, Json, JsonUtilities, Slate und SlateCore ergänzen. In Config/DefaultGame.ini unter [Gildwerk] PortalUrl in Anführungszeichen schreiben (PortalUrl="<PORTAL>"), sonst liest Unreal // als Kommentar. Die Version kommt aus der Project Version der Projekteinstellungen.').replace('<PORTAL>', portal) + '\n' : '') +
      TAg('Schlüssel: zuerst der Schlüssel, den der Spieler beim Verbinden (F8 › Mit Portal verbinden) bekommen hat; für interne Testbuilds darf der eingeschränkte Spielschlüssel in der Konfiguration stehen: ') + (key || '<SPIELSCHLUESSEL>') + '\n' +
      TAg('Keinen anderen Schlüssel ins Spiel schreiben. Datenschutz: Schalter «Telemetrie» in den Spieleinstellungen; aus = nichts senden. Danach eine Probe-Sitzung starten und im Portal unter Statistik › Spiel prüfen.');
  }
  function gwSt2Setup(x, onChange) {
    const s = (x && x.st2) || {};
    const ig = (x && x.ig) || { portal: location.origin + location.pathname.replace(/\/$/, ''), engines: [], engine: '' };
    if (ig.agent_lang) R4_ALANG = ig.agent_lang;  // <gw-runde4:lang>
    const tick = (ok, label, hint) => h('li', { class: ok ? 'ok' : '' }, h('span', { class: 'gwh-tick', 'aria-hidden': 'true' }, ok ? '✓' : ''), h('div', { class: 'grow' }, h('b', {}, label), h('span', { class: 'sr' }, ok ? T(' (erledigt)') : T(' (offen)')), hint ? h('div', { class: 'muted small' }, hint) : null));
    let key = '';
    const engine = select([['unreal', 'Unreal Engine'], ['unity', 'Unity'], ['godot', 'Godot'], ['other', T('Andere / eigene Engine (HTTP)')]], ['unreal', 'unity', 'godot'].includes(ig.engine) ? ig.engine : 'unreal');
    const promptBox = h('div', {});
    const drawPrompt = () => promptBox.replaceChildren(gwhFold(T('Auftrag für dein KI-Werkzeug (Messung einbauen)'), st2Prompt(engine.value, ig.portal, key)),
      ig.engines && ig.engines.includes(engine.value) ? h('a', { class: 'btn small', href: 'api/integration/' + engine.value + '.zip' }, T('Baustein herunterladen (') + (ST2_ENGINE_FILE[engine.value]) + ')') : h('p', { class: 'muted small' }, T('Für eigene Engines: integrations/generic im Gildwerk-Repo (HTTP-Beschreibung und Python-Beispiel).')));
    engine.addEventListener('change', drawPrompt);
    drawPrompt();
    const curl = 'curl.exe -X POST "' + ig.portal + '/api/game/session" -H "X-Api-Key: <SPIELSCHLUESSEL>" -H "Content-Type: application/json" --data "{\\"session\\": \\"probe-1\\", \\"state\\": \\"end\\", \\"seconds\\": 60, \\"platform\\": \\"windows\\", \\"build\\": \\"Probe\\", \\"test\\": true}"';
    const probe = btn(T('Probe-Sitzung aus dem Browser senden'), () => run(async () => {
      await api('POST', 'game/session', { session: 'probe-' + Date.now().toString(36), state: 'end', seconds: 60, open_seconds: 75, platform: 'browser', engine: 'portal', build: T('Probe'), test: true });
      if (onChange) await onChange();
    }, T('Probe gesendet.')), 'small');
    return h('div', { class: 'stack st2-setup' },
      h('ul', { class: 'gwh-checks' },
        tick(s.game_key, T('Spielschlüssel vorhanden'), T('Damit darf das Spiel Sitzungen an dieses Projekt melden.')),
        tick(!!s.game_seen, T('Probe-Sitzung empfangen'), s.game_seen ? T('zuletzt ') + fmtDate(s.game_seen) + (s.last_session && s.last_session.platform ? ' · ' + s.last_session.platform : '') : T('Mit dem Knopf unten oder per curl senden.')),
        tick(!!s.game_real, T('Spielzeit aus dem Spiel empfangen'), s.game_real ? T('zuletzt ') + fmtDate(s.game_real) : T('Kommt, sobald der Baustein im Spiel läuft.')),
        tick(!!(s.ki_seen || s.agents_seen), T('KI-Nutzung gemeldet'), s.ki_seen || s.agents_seen ? T('zuletzt ') + fmtDate(s.ki_seen > (s.agents_seen || '') ? s.ki_seen : s.agents_seen) : T('Werkzeug «KI-Verbrauch» oder Agenten melden die Nutzung.')),
        tick(s.portal_today > 0, T('Zeit im Portal wird gemessen'), T('Heute: ') + stDur(s.portal_today || 0)),
        s.finance ? tick(s.budgets > 0, T('Budget festgelegt (freiwillig)'), T('Ausgaben und Budgets unter Statistik › Ausgaben.')) : null),
      h('div', { class: 'card flat stack' }, h('h3', {}, T('1. Spielzeit messen')),
        h('p', {}, T('Die Entwickler bauen einen kleinen Baustein ins Spiel ein. Er meldet jede Sitzung (Start, jede Minute ein Herzschlag, Ende, Absturz) mit Build, Version und Plattform. So siehst du, wie lange getestet und gespielt wird.')),
        x && x.ig && isAdmin() ? gwhGameKey(x.ig, (k2) => { key = k2; drawPrompt(); if (onChange) onChange(); }) : h('p', { class: 'muted small' }, T('Den Spielschlüssel erzeugt ein Admin (Anbindung › Spielschlüssel).')),
        field(T('Engine'), engine), promptBox,
        h('div', { class: 'row' }, probe, h('a', { class: 'btn small', href: '#/statistik/spiel' }, T('Statistik › Spiel öffnen'))),
        h('details', { class: 'gwh-more' }, h('summary', {}, T('Probe von Hand (PowerShell)')), codeBox(curl))),
      h('div', { class: 'card flat stack' }, h('h3', {}, T('2. KI-Nutzung erfassen')),
        h('p', {}, T('Jeder Entwickler lässt auf seinem Rechner das Werkzeug «KI-Verbrauch» laufen (im Installer enthalten, stündlich sinnvoll). Es liest die Protokolle von Claude Code und Codex und meldet Tokens, Aufrufe, Modell und Arbeitszeit – mit dem eigenen Schlüssel, nicht nur Admins.')),
        codeBox('python gildwerk_ki_usage.py --dry-run\npython gildwerk_ki_usage.py --abrechnung abo'),
        h('p', { class: 'muted small' }, T('Agenten melden selbst über POST agents/usage, der Runner (gildwerk.py run) meldet die Arbeitszeit je Auftrag, KI-Assistenten mit MCP nutzen das Werkzeug report_usage.'))),
      h('div', { class: 'card flat stack' }, h('h3', {}, T('3. Arbeitszeit')),
        h('p', {}, T('Die Zeit im Portal misst sich selbst, solange jemand darin arbeitet. Arbeit ausserhalb erfasst man mit der Stoppuhr oder von Hand auf der Statistik. Spielzeit beim Testen zählt automatisch mit, sobald das Spiel meldet.')),
        h('a', { class: 'btn small', href: '#/statistik/team' }, T('Statistik › Team & Rollen'))),
      s.finance ? h('div', { class: 'card flat stack' }, h('h3', {}, T('4. Ausgaben und Budget')), h('p', {}, T('Lizenzen, Assets, Server, Werkzeuge, Marketing und Personal erfassen – einmalig oder wiederkehrend – und je Kategorie ein Budget setzen.')),
        h('a', { class: 'btn small', href: '#/statistik/ausgaben' }, T('Statistik › Ausgaben'))) : null);
  }
  const gwSt2Done = (x) => !!(x && x.st2 && x.st2.game_seen && (x.st2.ki_seen || x.st2.agents_seen));
  // Schritt «Messen einrichten» im Einrichtungs-Assistenten (#/projekte/start).
  function gwSt2Step(x, refresh, mark, draw) {
    return [gwhExplain(T('Du richtest ein, was Cockpit und Statistik messen: Spielzeit aus dem Spiel, KI-Nutzung der Entwickler und Agenten, Arbeitszeit und – wenn du willst – Ausgaben.'),
      T('Ohne Messung bleiben die Kennzahlen leer. Die Entwickler müssen die Spielzeit-Messung ins Spiel einbauen; das Portal kann sie nicht von aussen sehen.'),
      T('Kennzahlen auf Cockpit, Übersicht und Statistik: Zeit je Rolle, KI-Nutzung je Anbieter, Spielzeit je Build und Plattform, Ausgaben mit Budget.')),
      x.st2 ? gwSt2Setup(x, refresh) : h('p', { class: 'muted' }, T('Für diesen Schritt braucht es die Seite Statistik.')),
      h('div', { class: 'row' }, btn(T('Als erledigt markieren'), () => { mark('messen'); draw(); }))];
  }
  { const old = VIEWS.anbindung; VIEWS.anbindung = async (m, p) => {
    await old(m, p);
    const steps = m.querySelector('.gwh-steps');
    if (!steps || steps.querySelector('.st2-step')) return;
    const x = { st2: await api('GET', 'stats/setup').catch(() => null), ig: await api('GET', 'integration').catch(() => null) };
    const box = h('div', { class: 'st2-step' });
    const draw = () => box.replaceChildren(gwhStep(5, T('Messen einrichten'), gwSt2Done(x) ? 'ok' : 'open', T('Spielzeit, KI-Nutzung, Arbeitszeit und Ausgaben für Cockpit und Statistik.'), false,
      gwSt2Setup(x, async () => { x.st2 = await api('GET', 'stats/setup').catch(() => x.st2); draw(); box.querySelector('details').open = true; })));
    draw();
    steps.append(box);
  }; }
  // </gw-statistik2>
  // ------------------------------------------------------------ Start

  // <gw-kizugang:wrap> Schritt «Weitere KI-Zugänge» an die Seite Anbindung und Verweis an die Agenten-Übersicht hängen.
  {
    const kzBaseConnect = VIEWS.anbindung, kzBaseAgents = VIEWS.agenten;
    if (kzBaseConnect) VIEWS.anbindung = async (main, parts) => { await kzBaseConnect(main, parts); kzConnectStep(main, parts); };
    if (kzBaseAgents) VIEWS.agenten = async (main, parts) => { await kzBaseAgents(main, parts); if (parts[0] === 'uebersicht' && isAdmin()) kzOverviewHint(main); };
  }
  // <gw-runde3> ------------------------------------------------------------ Runde 3
  // Rollen & Rechte (Matrix), A.I Testspieler und Gesamtbild nur mit verbundenem Agenten (+ Zeitplan), Hinweis «Abo oder
  // API-Schlüssel?», Generator mit eigenen Punkten, Einrichtungs-Assistent ohne Seitenwechsel, Portal-Assistent «Gildwerk einrichten».
  const R3 = { vorm: false };
  const r3Wiki = (slug) => gwWikiBase() + '/' + ((window.k9Lang && k9Lang.current === 'en') ? 'en' : 'de') + '/' + slug.split('#')[0] + '.html' + (slug.includes('#') ? '#' + slug.split('#')[1] : '');
  const r3WikiLink = (slug, label) => h('a', { href: r3Wiki(slug), target: '_blank', rel: 'noopener' }, label || T('Mehr im Wiki'));
  function r3Ago(sec, iso) {
    if (sec == null && iso) sec = Math.max(0, (Date.now() + people.skew - Date.parse(iso)) / 1000);
    if (sec == null || isNaN(sec)) return T('noch nie');
    const min = Math.floor(sec / 60), hrs = Math.floor(min / 60);
    return sec < 90 ? T('gerade eben') : min < 60 ? k9Lang.ago(min, 'Min.') : hrs < 24 ? k9Lang.ago(hrs, 'Std.') : fmtDate(iso);
  }
  const r3Cmd = (text) => h('div', { class: 'r3-cmd' }, h('code', {}, text), btn(T('Kopieren'), () => copyText(text), 'small'));
  const r3Must = (text, kind) => h('div', { class: 'r3-must' }, h('div', { class: 'r3-must-h' }, h('b', {}, T('Was du tun musst')),
    kind ? badge(kind === 'pflicht' ? T('Pflicht') : kind === 'empfohlen' ? T('empfohlen') : T('freiwillig'), kind === 'pflicht' ? 'hot' : kind === 'empfohlen' ? 'warn' : '') : null), h('p', {}, text));
  const r3State = (ok, openText) => (ok ? h('span', { class: 'r3-st ok' }, '✓ ', T('erledigt')) : h('span', { class: 'r3-st' }, openText || T('offen')));
  const r3Ok = (text) => h('p', { class: 'r3-okline' }, h('i', { 'aria-hidden': 'true' }), text);

  // ---------- Hinweis «Abo oder API-Schlüssel?» (Agenten-Übersicht, Anbindung, Gesamtbild, A.I Testspieler)
  function r3AboHint(open) {
    return h('details', { class: 'card r3-abo', open: open || null }, h('summary', {}, h('b', {}, T('Abo oder API-Schlüssel?')), h('span', { class: 'muted small' }, T('  Was passt für welche Aufgabe?'))),
      h('p', {}, T('Mit einem KI-Abo (z. B. Claude Pro/Max, ChatGPT Plus) arbeitet ein Agent mit deiner Anmeldung – gut für Arbeit am Code, solange du dabei bist. Für Daueraufgaben ohne dich (Gesamtbild, Testspieler, Zusammenfassungen nachts) ist ein API-Schlüssel oft besser: läuft ohne angemeldete Sitzung, bezahlt wird pro Nutzung. Je nach Abo sind API-Guthaben bereits dabei.')),
      h('p', { class: 'small' }, r3WikiLink('abo-oder-api', T('Abo oder API-Schlüssel? – Wiki'))));
  }

  // ---------- Rollen & Rechte: Matrix Rollen × Seiten
  function r3Matrix(roles, reload) {
    if (!roles.length) return null;
    const ORDER = ['', 'r', 'w'];
    const cell = (r, k) => {
      const lv = trLevels(r.pages)[k] || '';
      const label = (TR_LEVEL.find(([v]) => v === lv) || ['', T('aus')])[1];
      return h('td', {}, h('button', { type: 'button', class: 'r3-lv', 'data-v': lv || 'x', title: T('Klicken: aus → lesen → bearbeiten'),
        'aria-label': T(r.name) + ': ' + label, onclick: () => run(async () => {
          const levels = trLevels(r.pages); levels[k] = ORDER[(ORDER.indexOf(levels[k] || '') + 1) % 3];
          await api('PATCH', 'team-roles/' + r.id, { name: r.name, description: r.description, color: r.color, icon: r.icon, pages: trPagesOf(levels), perms: r.perms });
          await trLoad(true); reload();
        }, T('Gespeichert.')) }, label === T('aus') ? T('nicht sichtbar') : label));
    };
    const permCell = (r, p) => h('td', {}, h('input', { type: 'checkbox', checked: r.perms.includes(p), 'aria-label': T(r.name) + ': ' + TR_PERM[p][0],
      onchange: (e) => run(async () => {
        const perms = new Set(r.perms); if (e.target.checked) perms.add(p); else perms.delete(p);
        await api('PATCH', 'team-roles/' + r.id, { name: r.name, description: r.description, color: r.color, icon: r.icon, pages: trPagesOf(trLevels(r.pages)), perms: [...perms] });
        await trLoad(true); reload();
      }, T('Gespeichert.')) }));
    const pageKeys = new Set(PAGES.map(([k]) => k));
    const head = h('tr', {}, h('th', {}, T('Seite')), h('th', { class: 'r3-admcol' }, badge(T('Admin'), 'hot')), roles.map((r) => h('th', {}, trBadge(r))));
    const body = [];
    for (const [g, items] of trGroups()) {
      const list = items.filter(([k]) => pageKeys.has(k));
      if (!list.length) continue;
      body.push(h('tr', { class: 'r3-grp' }, h('th', { colspan: roles.length + 2 }, g)));
      list.forEach(([k, l]) => body.push(h('tr', {}, h('th', { scope: 'row' }, l), h('td', { class: 'r3-admcol muted small' }, T('bearbeiten')), roles.map((r) => cell(r, k)))));
    }
    body.push(h('tr', { class: 'r3-grp' }, h('th', { colspan: roles.length + 2 }, T('Zusatzrechte'))));
    Object.keys(TR_PERM).forEach((p) => body.push(h('tr', {}, h('th', { scope: 'row', title: TR_PERM[p][1] }, TR_PERM[p][0]), h('td', { class: 'r3-admcol muted small' }, '✓'), roles.map((r) => permCell(r, p)))));
    return h('section', { class: 'card r3-matrix stack' }, h('h2', {}, T('Wer sieht was?')),
      h('p', { class: 'muted small' }, T('Zeilen: Seiten. Spalten: Teamrollen. Ein Klick auf eine Zelle schaltet weiter: nicht sichtbar → lesen → bearbeiten. Admins dürfen immer alles, auch Team, Rechte und Einstellungen. Ein Konto mit mehreren Rollen bekommt jeweils das Höchste.')),
      h('p', { class: 'muted small' }, gwSec2Hint()),
      h('div', { class: 'r3-mwrap' }, h('table', { class: 'r3-mtab' }, h('thead', {}, head), h('tbody', {}, body))),
      h('p', { class: 'muted small' }, T('Einzelnen Personen gibst du auf der Seite Team mit «Rolle & Rechte» ihre Rollen. Nur für Ausnahmen gibt es dort «Angepasst» mit eigener Seitenauswahl.')));
  }

  // ---------- A.I Testspieler: nur mit verbundenem Testspieler-Agenten
  function r3KtSetup(v, unlock) {
    const cmd = 'python tools/gildwerk_kitest.py --dauernd --cmd "<Befehl, der dein Spiel mit der KI spielt>"';
    return h('section', { class: 'card r3-setup stack' },
      h('div', { class: 'row' }, h('h2', { class: 'grow' }, T('1. Testspieler-Agent verbinden')), badge(T('nicht verbunden'), 'warn')),
      h('p', {}, T('Gespielt wird auf einem Testrechner mit deinem Spiel. Dort läuft der Abholer: Er holt freigegebene Aufträge ab, lässt deine KI spielen und meldet das Ergebnis. Solange er sich nicht meldet, sind «Neuer Auftrag», «Jetzt spielen» und «automatisch spielen» gesperrt. Berichte lesen geht immer.')),
      h('p', { class: 'small' }, h('b', {}, T('Auf dem Testrechner ausführen:'))), r3Cmd(cmd),
      h('p', { class: 'muted small' }, T('Adresse und Schlüssel liest das Werkzeug aus ~/.gildwerk/config.json (Installer) oder aus GILDWERK_URL und GILDWERK_KEY. Danach meldet es sich jede Minute; nach spätestens einer Minute steht hier «verbunden».'), ' ',
        h('a', { href: '#/anbindung' }, T('Werkzeuge installieren: Agenten › Anbindung')), ' · ', r3WikiLink('ki-testspieler#verbinden')),
      v && v.at ? h('p', { class: 'small muted' }, T('Zuletzt gemeldet: ') + r3Ago(v.sekunden, v.at) + (v.rechner ? T(' (Rechner ') + v.rechner + ')' : '')) : null,
      isAdmin() && unlock ? h('div', { class: 'row' }, btn(T('Trotzdem vormerken'), unlock, 'ghost'), h('span', { class: 'muted small' }, T('Nur für Admins: Aufträge anlegen und freigeben, obwohl gerade niemand spielt. Sie warten, bis ein Abholer kommt.'))) : null);
  }
  const r3Lock = (els, why) => els.forEach((b) => { b.disabled = true; b.title = why; b.classList.add('r3-locked'); });
  { const old = VIEWS.kitest; VIEWS.kitest = async (main, parts) => {
    R3.vorm = false;
    await old(main, parts);
    if (!can('kitest') || (parts && parts[0] === 'einstellungen')) return;
    const d = await api('GET', 'kitest').catch(() => null);
    if (!d || !main.isConnected) return;
    const v = d.verbindung || {};
    const head = main.querySelector('.head');
    if (v.verbunden) {
      head.after(r3Ok([T('verbunden: '), h('b', {}, v.rechner || v.name || T('Abholer')), T(', zuletzt gesehen ') + r3Ago(v.sekunden, v.at)]));
      if (!parts || !parts[0]) main.append(r3AboHint());
      return;
    }
    const why = T('Erst einen Testspieler-Agenten verbinden (siehe «1. Testspieler-Agent verbinden»).');
    const names = [T('Neuer Auftrag'), T('Jetzt spielen'), T('Im Zeitplan spielen'), T('Noch einmal spielen'), T('Auftrag anlegen')];
    const locked = [...main.querySelectorAll('button')].filter((b) => names.includes(b.textContent.trim()));
    const auto = main.querySelector('.kt-plan .kt-switch input');
    if (auto && !auto.checked) locked.push(auto);
    const when = parts && parts[0] === 'neu' ? main.querySelector('.kt-form select') : null;
    r3Lock(locked, why);
    const unlock = () => { R3.vorm = true; locked.forEach((b) => { b.disabled = false; b.classList.remove('r3-locked'); b.title = ''; }); card.remove(); toast(T('Vormerken freigeschaltet: Aufträge warten, bis ein Abholer kommt.')); };
    const card = r3KtSetup(v, unlock);
    head.after(card);
    if (when) when.title = why;
    if (!parts || !parts[0]) main.append(r3AboHint());
  }; }

  // ---------- Gesamtbild: Agent Pflicht, zwei Wege, Zeitplan
  function r3GbSetup(gb, reload, ask, busy) {
    const v = gb.verbindung || {};
    const box = h('div', { class: 'stack r3-gb' });
    if (!v.verbunden && !busy) { ask.disabled = true; ask.title = T('Erst einen Agenten verbinden (siehe unten).'); ask.classList.add('r3-locked'); }
    const weg = { cli: T('KI-Abo über die Kommandozeile'), api: T('API-Schlüssel'), agent: T('Chef-Agent') }[v.weg] || '';
    if (v.verbunden) box.append(r3Ok([T('verbunden: '), h('b', {}, v.name || T('Gesamtbild-Wache')), weg ? ' · ' + weg : '', v.modell ? ' · ' + v.modell : '', v.live ? ' · ' + T('liest direkt aus dem Portal') : '', T(', zuletzt gesehen ') + r3Ago(v.sekunden, v.at)]));
    else {
      const cli = 'python tools/gildwerk_gesamtbild.py --dauernd --cmd "claude -p"';
      const cdx = 'python tools/gildwerk_gesamtbild.py --dauernd --cmd "codex exec -"';
      const apiA = '$env:ANTHROPIC_API_KEY = "' + T('<dein Schlüssel>') + '"; python tools/gildwerk_gesamtbild.py --dauernd --api anthropic';
      const apiO = '$env:OPENAI_API_KEY = "' + T('<dein Schlüssel>') + '"; python tools/gildwerk_gesamtbild.py --dauernd --api openai';
      box.append(h('section', { class: 'card r3-setup stack' },
        h('div', { class: 'row' }, h('h2', { class: 'grow' }, T('Agent verbinden – Pflicht für das Gesamtbild')), badge(T('nicht verbunden'), 'warn')),
        h('p', {}, T('Das Lagebild schreibt eine KI auf einem Rechner deines Teams, die «Gesamtbild-Wache». Solange keine verbunden ist, ist «Neu analysieren» gesperrt. Wähle einen der zwei Wege:')),
        h('div', { class: 'gwh-choice' },
          h('div', { class: 'gwh-opt stack' }, h('h3', {}, T('(a) KI-Abo über die Kommandozeile')),
            h('p', { class: 'muted small' }, T('Nutzt deine Anmeldung bei Claude Code oder Codex. Gut, wenn der Rechner läuft und du angemeldet bist.')),
            r3Cmd(cli), h('p', { class: 'muted small' }, T('Mit Codex:')), r3Cmd(cdx)),
          h('div', { class: 'gwh-opt stack' }, h('h3', {}, T('(b) API-Schlüssel')),
            h('p', { class: 'muted small' }, T('Läuft ohne angemeldete Sitzung, bezahlt wird pro Nutzung. Der Schlüssel bleibt auf deinem Rechner (Umgebung oder ~/.gildwerk/config.json); das Portal sieht und speichert ihn nie.')),
            r3Cmd(apiA), h('p', { class: 'muted small' }, T('Mit OpenAI:')), r3Cmd(apiO),
            h('p', { class: 'muted small' }, T('Modell wählen mit --modell (Vorgabe: claude-sonnet-5-5 bzw. gpt-5.5). Der Verbrauch erscheint unter Statistik › KI-Nutzung.')))),
        h('p', { class: 'muted small' }, h('a', { href: '#/anbindung' }, T('Werkzeuge installieren: Agenten › Anbindung')), ' · ', r3WikiLink('werkzeug-gesamtbild')),
        v.at ? h('p', { class: 'small muted' }, T('Zuletzt gemeldet: ') + r3Ago(v.sekunden, v.at) + (v.name ? ' (' + v.name + ')' : '')) : null,
        isAdmin() ? h('div', { class: 'row' }, btn(T('Trotzdem vormerken'), async () => {
          if (await run(() => api('POST', 'gesamtbild/anfordern', { vormerken: true }), T('Vorgemerkt: Der Auftrag wartet, bis ein Agent kommt.'))) reload();
        }, 'ghost'), h('span', { class: 'muted small' }, T('Nur für Admins: Auftrag anlegen, obwohl gerade kein Agent verbunden ist.'))) : null));
    }
    box.append(r3GbPlan(gb, reload), r3AboHint());
    return box;
  }
  function r3GbPlan(gb, reload) {
    const p = gb.plan || { modus: 'manuell', stunden: 6, zeit: '07:00', zone: 'UTC' };
    const when = h('p', { class: 'small' }, h('b', {}, T('Nächste Analyse: ')), gb.naechste ? fmtDate(gb.naechste) : T('nur auf Knopfdruck'), ' · ',
      h('b', {}, T('Letzte: ')), gb.letzte ? fmtDate(gb.letzte) : T('noch keine'));
    if (!isAdmin()) return h('section', { class: 'card r3-plan stack' }, h('h2', {}, T('Zeitplan')), when);
    const modus = select([['manuell', T('nur auf Knopfdruck')], ['stunden', T('alle N Stunden')], ['taeglich', T('täglich um …')], ['werktags', T('werktags um …')]], p.modus);
    const hours = select([1, 2, 4, 6, 12, 24].map((n) => [n, n === 1 ? T('jede Stunde') : T('alle ') + n + T(' Stunden')]), p.stunden);
    const zeit = h('input', { type: 'time', value: p.zeit || '07:00', step: 300 });
    const browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    const zone = h('input', { type: 'text', value: p.zone && p.zone !== 'UTC' ? p.zone : browserZone, maxlength: 60 });
    const fH = field(T('Abstand'), hours), fZ = field(T('Uhrzeit'), zeit), fTz = field(T('Zeitzone'), zone);
    const show = () => { fH.hidden = modus.value !== 'stunden'; fZ.hidden = fTz.hidden = !['taeglich', 'werktags'].includes(modus.value); };
    modus.addEventListener('change', show); show();
    return h('section', { class: 'card r3-plan stack' }, h('h2', {}, T('Zeitplan')),
      h('p', { class: 'muted small' }, T('Wie oft soll die Wache das Portal ansehen und ein neues Lagebild schreiben? Das Portal legt den Auftrag selbst an, nie doppelt, solange einer offen ist. Jede Analyse kostet KI-Nutzung.')),
      h('div', { class: 'r3-plan-row' }, field(T('Wann'), modus), fH, fZ, fTz,
        btn(T('Zeitplan speichern'), async () => { if (await run(() => api('POST', 'gesamtbild/plan', { modus: modus.value, stunden: +hours.value, zeit: zeit.value, zone: zone.value.trim() }), T('Zeitplan gespeichert.'))) reload(); }, 'primary')),
      when);
  }

  // ---------- Agenten-Übersicht und Anbindung: Hinweis Abo/API
  { const old = VIEWS.agenten; VIEWS.agenten = async (main, parts) => { await old(main, parts); if (parts && parts[0] === 'uebersicht' && main.isConnected) main.append(r3AboHint()); }; }
  { const old = VIEWS.anbindung; VIEWS.anbindung = async (main, parts) => { await old(main, parts); if ((!parts || !parts[0]) && main.isConnected) main.append(r3AboHint()); }; }

  // ---------- Generator «Selbst zusammenstellen»: Schritte, aufklappbare Rollen und Regelgruppen, eigene Punkte
  function r3Compose(r, s, engine, own) {
    const R = GWH.rollen[r];
    if (!R) return '';
    const on = (it, list) => s.has(list + ':' + it.t) && (!it.e || it.e.includes(engine)) && (!it.g || it.g.includes(s.genre || 'allgemein'));
    const mine = (key) => own.filter((o) => o.liste === r + '|' + key && o.ok && s.has('own:' + o.id)).map((o) => o.t);
    const f = [...R.f.filter((it) => on(it, 'f')).map((it) => TAg(it.t)), ...mine('f')];
    const c = [...R.c.filter((it) => on(it, 'c')).map((it) => TAg(it.t)), ...mine('c')].map((t) => '- ' + t);
    const eng = GWH.engineLabels[engine];
    return [TAg(R.base), f.length ? TAg('Schwerpunkte: ') + f.join(', ') + '.' : null, eng ? TAg('Engine des Projekts: ') + TAg(eng) + '.' : null,
      c.length ? TAg('Prüfliste für deine Arbeit:') + '\n' + c.join('\n') : null,
      TAg('Halte dich an die Grundsätze des Projekts in CLAUDE.md bzw. AGENTS.md.')].filter(Boolean).join('\n\n');
  }
  function r3RulesBlock(sel, engine, genre, own) {
    const mine = (l) => own.filter((o) => o.liste === l && o.ok && sel.has('own:' + o.id)).map((o) => '- ' + o.t);
    const gen = [...GWH.allgemein.filter((r) => sel.has('g:' + r.id)).map((r) => '- ' + TAg(r.t)), ...mine('g')];
    const eng = [...(GWH.engines[engine] || []).filter((t) => sel.has('e:' + t)).map((t) => '- ' + TAg(t)), ...mine('e:' + engine)];
    const gr = [...((GWH.genres[genre] || {}).rules || []).filter((t) => sel.has('n:' + t)).map((t) => '- ' + TAg(t)), ...mine('n:' + genre)];
    const pr = mine('p');
    return ['<!-- gw-regeln -->', TAg('Gelernte Regeln (vom Team-Generator):'), ...gen,
      eng.length ? '\n' + TAg('Engine-Regeln: ') + TAg(GWH.engineLabels[engine] || engine) : null, ...eng,
      gr.length ? '\n' + TAg('Genre-Regeln: ') + TAg((GWH.genres[genre] || {}).label || genre) : null, ...gr,
      pr.length ? '\n' + TAg('Eigene Regeln für dieses Projekt:') : null, ...pr, '<!-- /gw-regeln -->'].filter((x) => x != null).join('\n');
  }
  function r3Generator(d, opts) {
    const o = opts || {};
    r4LangInit(d);  // <gw-runde4:lang>
    const counts = gwhCountByRole(d);
    const engine = select(Object.keys(GWH.engineLabels).map((k) => [k, T(GWH.engineLabels[k])]), gwhEngine(d.engine) || 'unreal');
    const genre = select(Object.entries(GWH.genres).map(([k, v]) => [k, T(v.label)]), (o.genre && GWH.genres[o.genre] ? o.genre : null) || gwhLs('gwh-genre-' + proj.cur) || 'allgemein');
    const provAll = select(gwhProvOpts(d), 'claude-code');
    const sel = new Set();
    let own = [];
    const known = new Set();
    const roleSt = {};
    const why = (w) => {
      if (!w) return [null, null];
      const p = h('p', { class: 'gwh-why', hidden: true }, T(w));
      const b = h('button', { type: 'button', class: 'gwh-q', title: T('Warum?'), 'aria-label': T('Warum?'), 'aria-expanded': 'false', onclick: () => { p.hidden = !p.hidden; b.setAttribute('aria-expanded', String(!p.hidden)); } }, '?');
      return [b, p];
    };
    const chk = (key, label, w, def, extra) => {
      if (!known.has(key)) { known.add(key); if (def) sel.add(key); }
      const c = h('input', { type: 'checkbox', checked: sel.has(key) });
      c.addEventListener('change', () => { if (c.checked) sel.add(key); else sel.delete(key); update(); });
      const [qb, wp] = why(w);
      return h('div', { class: 'gwh-chk' }, h('label', {}, c, h('span', {}, label)), qb, extra || null, wp);
    };
    // eigener Punkt: Kästchen wie die vorgegebenen, dazu Freigabe, Ändern, Löschen
    const ownRow = (it, redraw) => {
      const tools = h('span', { class: 'r3-own-tools' },
        !it.ok ? badge(T('wartet auf Freigabe'), 'warn') : badge(T('eigener Punkt'), ''),
        !it.ok && isAdmin() ? btn(T('Freigeben'), () => run(async () => { own = (await api('PATCH', 'agents/eigene/' + it.id, { ok: true })).items; redraw(); update(); }, T('Freigegeben.')), 'small') : null,
        it.darf ? btn(T('Ändern'), () => { const t = prompt(T('Punkt ändern:'), it.t); if (t != null && t.trim() !== it.t) run(async () => { own = (await api('PATCH', 'agents/eigene/' + it.id, { t })).items; redraw(); update(); }, T('Gespeichert.')); }, 'small ghost') : null,
        it.darf ? btn(T('Löschen'), () => { if (confirm(T('Diesen eigenen Punkt löschen?'))) run(async () => { own = (await api('DELETE', 'agents/eigene/' + it.id)).items; redraw(); update(); }, T('Gelöscht.')); }, 'small ghost danger') : null);
      const row = chk('own:' + it.id, it.t, null, true, tools);
      row.classList.add('r3-own');
      if (!it.ok) { const c = row.querySelector('input'); c.disabled = true; c.checked = false; c.title = T('Kommt erst nach der Freigabe durch einen Admin in die Anweisungen.'); }
      return row;
    };
    const addBox = (liste, redraw) => {
      const inp = h('input', { type: 'text', maxlength: 300, placeholder: T('Eigener Punkt, z. B. «Speicherstände immer mit Versionsnummer»'), 'aria-label': T('Eigener Punkt') });
      const add1 = () => { const t = inp.value.trim(); if (t.length < 3) { toast(T('Der Punkt ist zu kurz (mindestens 3 Zeichen).'), true); return; }
        run(async () => { const r = await api('POST', 'agents/eigene', { liste, t }); own.push(r.item); inp.value = ''; redraw(); update(); }, isAdmin() ? T('Hinzugefügt.') : T('Hinzugefügt – kommt nach der Freigabe durch einen Admin in die Anweisungen.')); };
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); add1(); } });
      return h('div', { class: 'r3-add' }, inp, btn(T('+ Eigener Punkt'), add1, 'small'));
    };
    // Liste mit vorgegebenen und eigenen Punkten; gibt { el, count() } zurück
    const pointList = (liste, items, cls) => {
      const el = h('div', { class: 'gwh-chks r3-list ' + (cls || '') });
      const draw = () => clear(el).append(...items(), ...own.filter((it) => it.liste === liste).map((it) => ownRow(it, draw)), addBox(liste, draw));
      draw();
      return { el, draw };
    };
    // 2. Rollen als aufklappbare Zeilen
    const roleBox = h('div', { class: 'r3-roles' });
    const buildRoles = () => {
      clear(roleBox);
      const eng = engine.value, gen = genre.value;
      Object.entries(GWH.rollen).forEach(([r, R]) => {
        const st = roleSt[r] || (roleSt[r] = { on: !!R.def && !counts[r], n: 1, prov: provAll.value, model: '', dirty: false, open: false });
        const fit = (it) => (!it.e || it.e.includes(eng)) && (!it.g || it.g.includes(gen));
        const items = (key) => () => R[key].filter(fit).map((it) => chk(r + '|' + key + ':' + it.t, T(it.t), it.w, !!it.d));
        const fl = pointList(r + '|f', items('f')), cl = pointList(r + '|c', items('c'));
        const on = h('input', { type: 'checkbox', checked: st.on, 'aria-label': T(R.label) });
        const num = h('input', { type: 'number', min: 1, max: 5, value: st.n });
        const prov = select(gwhProvOpts(d), st.prov);
        const model = h('input', { type: 'text', maxlength: 80, value: st.model, placeholder: T('leer = Standard des Werkzeugs') });
        const text = h('textarea', { rows: 9 });
        text.addEventListener('input', () => { st.dirty = true; });
        const cnt = h('span', { class: 'r3-cnt' });
        const toolTag = h('span', { class: 'r3-tool muted small' });
        const tg = h('button', { type: 'button', class: 'small ghost r3-tg', 'aria-expanded': String(!!st.open) }, st.open ? T('Zuklappen') : T('Details'));
        const body = h('div', { class: 'r3-role-b', hidden: !st.open },
          h('div', { class: 'r3-role-f' }, field(T('Anzahl'), num), field(T('Werkzeug'), prov), field(T('Modell (optional)'), model)),
          h('div', { class: 'r3-role-l' }, h('div', {}, h('div', { class: 'gwh-lbl' }, T('Schwerpunkte')), fl.el), h('div', {}, h('div', { class: 'gwh-lbl' }, T('Prüfliste')), cl.el)),
          h('details', { class: 'gwh-more' }, h('summary', {}, T('Anweisung ansehen und anpassen')), text, h('div', { class: 'row' }, btn(T('Zurücksetzen'), () => { st.dirty = false; update(); }, 'small ghost'))));
        const row = h('article', { class: 'r3-role' + (st.on ? ' on' : ''), 'data-role': r },
          h('div', { class: 'r3-role-h' }, h('label', { class: 'r3-role-n' }, on, h('span', {}, h('b', {}, T(R.label)), h('small', { class: 'muted' }, T(R.kurz)))),
            counts[r] ? badge(T('schon ') + counts[r], 'ok') : null, cnt, toolTag, tg), body);
        tg.onclick = () => { st.open = body.hidden; body.hidden = !st.open; tg.textContent = st.open ? T('Zuklappen') : T('Details'); tg.setAttribute('aria-expanded', String(st.open)); };
        on.addEventListener('change', () => { st.on = on.checked; row.classList.toggle('on', on.checked); update(); });
        num.addEventListener('change', () => { st.n = Math.max(1, Math.min(5, +num.value || 1)); update(); });
        prov.addEventListener('change', () => { st.prov = prov.value; update(); });
        model.addEventListener('input', () => { st.model = model.value; });
        st.ui = { text, cnt, toolTag, prov };
        roleBox.append(row);
      });
    };
    // 3. Regeln in aufklappbaren Gruppen mit Zähler
    const rulesBox = h('div', { class: 'stack r3-rgroups' });
    const groups = [];
    const buildRules = () => {
      clear(rulesBox); groups.length = 0;
      const eng = engine.value, gen = genre.value;
      const grp = (title, liste, items, prefix, open) => {
        const pl = pointList(liste, items);
        const cnt = h('span', { class: 'r3-cnt' });
        const det = h('details', { class: 'r3-rgroup', open: open || null }, h('summary', {}, h('b', {}, title), cnt), pl.el);
        groups.push({ cnt, liste, prefix, items });
        rulesBox.append(det);
      };
      grp(T('Gelernte Regeln für alle Agenten'), 'g', () => GWH.allgemein.map((r) => chk('g:' + r.id, T(r.t), r.w, !!r.d)), 'g:', false);
      grp(T('Engine-Regeln: ') + T(GWH.engineLabels[eng] || eng), 'e:' + eng, () => (GWH.engines[eng] || []).map((t) => chk('e:' + t, T(t), 'Aus dem Engine-Regelpaket des Leistungshefts.', true)), 'e:');
      grp(T('Genre-Regeln: ') + T((GWH.genres[gen] || {}).label || gen), 'n:' + gen, () => ((GWH.genres[gen] || {}).rules || []).map((t) => chk('n:' + t, T(t), 'Aus dem Genre-Paket des Leistungshefts.', true)), 'n:');
      grp(T('Eigene Regeln für dieses Projekt'), 'p', () => [], null, true);
    };
    const summary = h('p', { class: 'gwh-gen-sum' });
    const prevBox = h('div', { class: 'stack' });
    const go2 = btn(T('Agenten anlegen'), () => create(), 'primary');
    function update() {
      const eng = engine.value;
      let n = 0;
      const names = [];
      Object.entries(roleSt).forEach(([r, st]) => {
        if (!st.ui) return;
        const s = new Set([...sel].filter((k) => k.startsWith(r + '|')).map((k) => k.slice(r.length + 1)));
        own.forEach((it) => { if (sel.has('own:' + it.id)) s.add('own:' + it.id); });
        s.genre = genre.value;
        if (!st.dirty) st.ui.text.value = r3Compose(r, s, eng, own);
        const R = GWH.rollen[r], fit = (it) => (!it.e || it.e.includes(eng)) && (!it.g || it.g.includes(genre.value));
        const all = [...R.f.filter(fit).map((it) => r + '|f:' + it.t), ...R.c.filter(fit).map((it) => r + '|c:' + it.t)];
        const mine = own.filter((it) => it.liste === r + '|f' || it.liste === r + '|c');
        const act = all.filter((k) => sel.has(k)).length + mine.filter((it) => it.ok && sel.has('own:' + it.id)).length;
        st.ui.cnt.textContent = act + T(' von ') + (all.length + mine.length) + T(' Punkten');
        st.ui.toolTag.textContent = st.on ? st.n + '× ' + (d.providers[st.prov] ? T(d.providers[st.prov]) : st.prov) : T('nicht im Team');
        if (st.on) { n += st.n; names.push(st.n + '× ' + T(R.label)); }
      });
      groups.forEach((g) => {
        const fixed = g.prefix ? [...known].filter((k) => k.startsWith(g.prefix) && g.items().length && (g.prefix !== 'e:' || (GWH.engines[eng] || []).some((t) => k === 'e:' + t)) && (g.prefix !== 'n:' || ((GWH.genres[genre.value] || {}).rules || []).some((t) => k === 'n:' + t))) : [];
        const mine = own.filter((it) => it.liste === g.liste);
        const act = fixed.filter((k) => sel.has(k)).length + mine.filter((it) => it.ok && sel.has('own:' + it.id)).length;
        g.cnt.textContent = act + T(' von ') + (fixed.length + mine.length) + T(' aktiv');
      });
      summary.textContent = n ? T('Es werden ') + n + (n === 1 ? T(' Agent angelegt: ') : T(' Agenten angelegt: ')) + names.join(', ') + '.' : T('Wähle mindestens eine Rolle.');
      go2.textContent = n ? (n === 1 ? T('1 Agent anlegen und Regeln übernehmen') : n + T(' Agenten anlegen und Regeln übernehmen')) : T('Agenten anlegen');
      go2.disabled = !n;
      const wait = own.filter((it) => !it.ok).length;
      prevBox.replaceChildren(gwhFold(T('Regeln, die in die Grundsätze und damit in CLAUDE.md/AGENTS.md kommen'), r3RulesBlock(sel, eng, genre.value, own)),
        ...Object.entries(roleSt).filter(([, st]) => st.on && st.ui).map(([r, st]) => gwhFold(T('Anweisung: ') + T(GWH.rollen[r].label), st.ui.text.value)),
        wait ? h('p', { class: 'note small' }, wait + T(' eigene Punkte warten auf die Freigabe eines Admins und fehlen deshalb noch in der Vorschau.')) : null,
        isAdmin() ? null : h('p', { class: 'muted small' }, T('Die Grundsätze (Regeln für alle) übernimmt nur ein Admin; deine Agenten bekommen ihre Anweisung sofort, arbeiten aber erst nach der Freigabe.')));
    }
    async function create() {
      const eng = engine.value;
      await run(async () => {
        const made = [];
        for (const [r, st] of Object.entries(roleSt)) {
          if (!st.on || !st.ui) continue;
          for (let i = 0; i < st.n; i++) {
            const name = T(GWH.rollen[r].label) + T('-Agent') + (st.n > 1 || counts[r] ? ' ' + ((counts[r] || 0) + i + 1) : '');
            await api('POST', 'agents', { name, role: r, provider: st.prov, model: st.model.trim(), instructions: st.ui.text.value });
            made.push(name);
          }
        }
        if (isAdmin()) {
          const cur = (await api('GET', 'agents')).rules || '';
          const block = r3RulesBlock(sel, eng, genre.value, own);
          const re = /<!-- gw-regeln -->[\s\S]*?<!-- \/gw-regeln -->/;
          const rules = re.test(cur) ? cur.replace(re, block) : (cur.trim() ? cur.trim() + '\n\n' : '') + block;
          await api('PATCH', 'agents/settings', { rules, engine: eng === 'web' ? 'other' : eng });
          api('POST', 'einrichtung', { genre: genre.value }).catch(() => {});
        }
        gwhLs('gwh-genre-' + proj.cur, genre.value);
        toast(T('Angelegt: ') + made.join(', '));
        if (o.onDone) o.onDone(made);
      });
    }
    const preset = (k) => { Object.entries(roleSt).forEach(([r, st]) => { st.on = (GWH.presets[k] || []).includes(r); }); buildRoles(); update(); };
    engine.addEventListener('change', () => { buildRoles(); buildRules(); update(); });
    genre.addEventListener('change', () => { buildRoles(); buildRules(); update(); });
    provAll.addEventListener('change', () => { Object.values(roleSt).forEach((st) => { st.prov = provAll.value; }); buildRoles(); update(); });
    const rebuild = () => { buildRoles(); buildRules(); update(); };
    rebuild();
    api('GET', 'agents/eigene').then((r) => { own = r.items || []; rebuild(); }).catch(() => {});
    const sec = (n, title, ...body) => h('section', { class: 'r3-gsec', id: 'r3-gen-' + n }, h('h3', {}, n + '. ' + title), ...body);
    const steps = [[1, T('Grundlagen')], [2, T('Rollen')], [3, T('Regeln')], [4, T('Vorschau und Anlegen')]];
    const root = h('div', { class: 'gwh-gen r3-gen stack' });
    const nav = h('nav', { class: 'r3-gsteps', 'aria-label': T('Schritte des Generators') }, steps.map(([n, l]) => h('button', { type: 'button', onclick: () => root.querySelector('#r3-gen-' + n).scrollIntoView({ behavior: 'smooth', block: 'start' }) }, h('span', { class: 'gwh-stepn' }, String(n)), h('span', {}, l))));
    gwhPut(root, nav,
      h('p', { class: 'muted' }, T('In vier Schritten zum KI-Team: Grundlagen wählen, Rollen anhaken, Regeln prüfen, Vorschau ansehen und anlegen. Mit «+ Eigener Punkt» ergänzt du Schwerpunkte, Prüflisten und Regeln; sie landen genauso in den Anweisungen wie die vorgegebenen.')),
      sec(1, T('Grundlagen: Engine, Genre, Werkzeug'), h('div', { class: 'gwh-gen-top' }, field(T('Engine'), engine), field(T('Genre'), genre), field(T('Werkzeug für alle'), provAll)),
        r4LangField(() => update()),  // <gw-runde4:lang>
        h('div', { class: 'row gwh-presets' }, h('span', { class: 'muted small' }, T('Schnellwahl:')), btn(T('Klein (2 Rollen)'), () => preset('klein'), 'small'),
          btn(T('Standard (4 Rollen)'), () => preset('standard'), 'small'), btn(T('Gross (9 Rollen)'), () => preset('gross'), 'small'))),
      sec(2, T('Rollen'), h('p', { class: 'muted small' }, T('Haken = Rolle kommt ins Team. «Details» zeigt Anzahl, Werkzeug, Schwerpunkte und Prüfliste.')), roleBox),
      sec(3, T('Regeln'), h('p', { class: 'muted small' }, T('Diese Regeln kommen in die Grundsätze und damit in CLAUDE.md und AGENTS.md. Gruppe aufklappen, um einzelne Regeln zu wählen.')), rulesBox),
      sec(4, T('Vorschau und Anlegen'), prevBox, summary, h('div', { class: 'row' }, go2)));
    return root;
  }
  gwhGenerator = r3Generator;  // gleiche Stelle wie bisher (Agenten › Rollen, Einrichtungs-Assistent)

  // Sprache der Einladungsmail (Vorgabe: Sprache der Oberfläche); auch die Einladungsseite öffnet sich darin
  function invLangSel() {
    const cur = (window.k9Lang && k9Lang.current === 'en') ? 'en' : 'de';
    return h('select', {}, [['de', 'Deutsch'], ['en', 'English']].map(([v, l]) => h('option', { value: v, selected: v === cur ? true : null }, l)));
  }
  // ---------- Kompakte Einladung (Projekt- und Portal-Assistent)
  function r3InviteBox(onDone) {
    const name = h('input', { type: 'text', maxlength: 40, placeholder: T('Vorname oder Spitzname') });
    const mail = h('input', { type: 'email', maxlength: 120, placeholder: T('name@beispiel.ch') });
    const mlang = invLangSel();
    let pick = r3RolePick([], false, false);
    const slot = h('div', {}, pick.el);
    if (!TR.roles) trLoad().then(() => { pick = r3RolePick([], false, false); slot.replaceChildren(pick.el); });  // Teamrollen erst nach dem Laden zeigen
    const out = h('div');
    const invite = (send) => run(async () => {
      const b = pick.body();
      const r = await api('POST', 'invites', { name: name.value, email: mail.value, send, lang: mlang.value, ...b, pages: null });
      out.replaceChildren(...[send && !r.sent ? h('div', { class: 'error' }, (r.mail_error || T('Die Mail konnte nicht gesendet werden.')) + T(' Der Link unten funktioniert trotzdem.')) : null,
        linkBox(r.token, (r.sent ? T('Einladung gesendet. ') : '') + T('Der Link gilt 14 Tage und nur einmal. Er wird nur jetzt angezeigt.'), mlang.value)].filter(Boolean));
      name.value = ''; mail.value = '';
      if (onDone) onDone();
    }, send ? T('Einladung erstellt.') : T('Link erzeugt.'));
    return h('div', { class: 'card flat stack r3-invite' }, h('h3', {}, T('Jemanden einladen')),
      h('div', { class: 'grid g2c' }, field(T('Name'), name), field(T('E-Mail'), mail, T('Nur für den Versand per Mail nötig.'))),
      field(T('Sprache der Einladung'), mlang, T('Sprache der Mail und der Seite, die der Link öffnet.')),
      h('div', { class: 'f' }, h('span', {}, T('Rolle im Team')), slot),
      h('div', { class: 'row' }, btn(T('Einladung per Mail senden'), () => invite(true), 'primary'), btn(T('Nur Link erzeugen'), () => invite(false))), out);
  }
  async function r3PeopleList() {
    const [u, i] = await Promise.all([api('GET', 'users'), isAdmin() ? api('GET', 'invites') : { invites: [], now: '' }]);
    await trLoad();
    const open = (i.invites || []).filter((x) => !x.used_at && x.expires > i.now);
    return h('div', { class: 'card flat stack' }, h('h3', {}, T('Konten und offene Einladungen')),
      h('table', { class: 'list' }, h('tr', {}, h('th', {}, T('Name')), h('th', {}, T('Rolle im Team')), h('th', {}, T('Stand'))),
        u.users.filter((x) => !x.bot).map((x) => h('tr', {}, h('td', {}, x.display_name), h('td', {}, r3RoleCell(x)), h('td', { class: 'small' }, x.disabled ? T('gesperrt') : T('Konto')))),
        open.map((x) => h('tr', {}, h('td', {}, x.name || x.email || T('(ohne Namen)')), h('td', {}, x.role === 'admin' ? badge(T('Admin'), 'hot') : null, trInviteBadges(x)), h('td', { class: 'small' }, badge(T('Einladung offen'), 'hot'))))));
  }
  function r3RightsDialog(onClose) {
    const body = h('div');
    gwhDialog(T('Rollen & Rechte'), body, { cls: 'r3-dlg', onclose: onClose });
    trRolesView(body);
  }

  // ---------- Einrichtungs-Assistent eines Projekts (#/projekte/start): alles im Schritt, Status vom Server
  async function r3Wizard(main) {
    const [x, b, ein] = await Promise.all([gwhLoad(true), api('GET', 'branding'), api('GET', 'einrichtung').catch(() => ({ marks: {} }))]);
    let marks = ein.marks || {}, abruf = ein.abruf;
    // frühere Markierungen aus diesem Browser einmalig übernehmen
    const migKey = 'gw-start-' + proj.cur + '-r3mig';
    if (!gwhLs(migKey)) {
      const old = {};
      [['dateien', 'dateien'], ['team', 'leute'], ['messen', 'messen']].forEach(([k, s]) => { if (gwhLs('gw-start-' + proj.cur + '-' + k) === '1' && !marks[s]) old[s] = true; });
      if (Object.keys(old).length) { try { marks = (await api('POST', 'einrichtung', { marks: old })).marks; } catch (e) { /* ohne Recht: bleibt */ } }
      gwhLs(migKey, '1');
    }
    const skey = 'gwh-wiz-' + proj.cur;
    const st = () => ({
      team: gwReal(x.ag.agents).length > 0,
      spiel: !!(x.be && x.be.game_key),
      dateien: !!abruf || !!marks.dateien,
      leute: (x.be && x.be.people > 1) || !!marks.leute,
      messen: !!(x.st2 && x.st2.game_real) || !!marks.messen,
    });
    const STEPS = [['team', T('KI-Team')], ['spiel', T('Spiel anbinden')], ['dateien', T('Anweisungsdateien')], ['leute', T('Team einladen')], ['messen', T('Messen einrichten')], ['fertig', T('Zusammenfassung')]];
    const NEED = { team: 'pflicht', spiel: 'empfohlen', dateien: 'pflicht', leute: 'freiwillig', messen: 'empfohlen' };
    const WHY = { team: T('Ohne KI-Team gibt es niemanden, der KI-Aufträge abholt.'), spiel: T('Ohne Spielanbindung kommen keine Bugs und Ideen direkt aus dem Spiel.'),
      dateien: T('Ohne CLAUDE.md und AGENTS.md wissen die Agenten nicht, wie sie mit dem Portal arbeiten.'), leute: T('Allein geht auch; Einladen geht jederzeit.'),
      messen: T('Ohne Messung zeigen Cockpit und Statistik keine Spielzeit.') };
    const GAIN = { team: T('Agenten holen KI-Aufträge ab und arbeiten nach deinen Rollen und Regeln.'), spiel: T('Bugs und Ideen mit Bildschirmfoto kommen per F8 direkt aus dem Spiel.'),
      dateien: T('Die Agenten kennen Projekt, Team, Regeln und wissen, wie sie mit dem Portal arbeiten.'), leute: T('Dein Team arbeitet im selben Portal, mit passenden Rechten.'),
      messen: T('Cockpit und Statistik zeigen Spielzeit, KI-Nutzung und Ausgaben.') };
    let cur = Math.max(0, Math.min(STEPS.length - 1, +(sessionStorage.getItem(skey) || 0)));
    const box = h('div', { class: 'gwh-wiz r3-wiz' });
    const refresh = async () => {
      const [y, e] = await Promise.all([gwhLoad(true), api('GET', 'einrichtung').catch(() => null)]);
      Object.assign(x, y); if (e) { marks = e.marks || {}; abruf = e.abruf; }
      draw();
    };
    const setStep = (i) => { cur = i; try { sessionStorage.setItem(skey, String(i)); } catch (e) { /* privat */ } draw(); box.scrollIntoView({ block: 'start' }); };
    const setMark = async (k, v) => {
      if (await run(async () => { marks = (await api('POST', 'einrichtung', { marks: { [k]: v } })).marks; }, v ? T('Als erledigt gespeichert.') : T('Wieder geöffnet.'))) {
        if (v && cur < STEPS.length - 1) setStep(cur + 1); else draw();
      }
    };
    const markBtn = (k, label) => (st()[k] ? null : btn(label || T('Als erledigt markieren'), () => setMark(k, true)));
    const reopen = (k, auto) => (marks[k] && !auto ? h('p', { class: 'muted small' }, T('Von Hand als erledigt markiert') + (marks[k].von ? T(' von ') + marks[k].von : '') + '. ', btn(T('Wieder öffnen'), () => setMark(k, false), 'small ghost')) : null);
    r3RightsOpen = () => r3RightsDialog(() => refresh());
    function nav(i) {
      const k = STEPS[i][0], done = st()[k];
      return h('div', { class: 'row gwh-wiz-nav' },
        i > 0 ? btn(T('← Zurück'), () => setStep(i - 1)) : null, h('span', { class: 'grow' }),
        k !== 'fertig' && !done ? btn(T('Später erledigen'), () => setStep(i + 1), 'ghost') : null,
        k !== 'fertig' ? btn(T('Weiter →'), () => setStep(i + 1), done ? 'primary' : '') : null);
    }
    function stepTeam() {
      const engine = select(Object.keys(GWH.engineLabels).map((k) => [k, T(GWH.engineLabels[k])]), gwhEngine(x.ag.engine) || 'unreal');
      engine.addEventListener('change', () => run(async () => { await api('PATCH', 'agents/settings', { engine: engine.value === 'web' ? 'other' : engine.value }); x.ag.engine = engine.value; }));
      const genBox = h('div');
      return [r3Must(st().team ? T('Nichts zu tun, wenn dir das Team unten passt. Sonst Rollen ergänzen.') : T('Lege ein KI-Team an: ein Klick für das Standard-Team oder selbst zusammenstellen. Verbunden wird es später mit einem Schlüssel je Agent.'), NEED.team),
        field(T('Engine deines Spiels'), engine, T('Bestimmt die Engine-Regeln und Vorschläge im Generator.')),
        gwReal(x.ag.agents).length ? h('div', { class: 'gwh-have' }, h('b', {}, T('Schon im Team: ')), gwReal(x.ag.agents).map((a, i) => [i ? ', ' : '', a.name + ' (' + gwhRoleLabel(x.ag, a.role) + ')'])) : null,
        h('div', { class: 'gwh-choice' },
          h('div', { class: 'gwh-opt' }, h('h3', {}, T('Standard-Team')), h('p', { class: 'muted' }, T('Ein Klick: Chef, Entwicklung, Test und Prüfung mit Grundanweisung. Rollen, die es schon gibt, bleiben.')),
            btn(T('Standard-Team anlegen'), () => run(async () => { const r = await api('POST', 'agents/generate', {}); toast(r.created.length ? T('Angelegt: ') + r.created.join(', ') : T('Diese Rollen gibt es schon.')); await refresh(); }), 'primary')),
          h('div', { class: 'gwh-opt' }, h('h3', {}, T('Selbst zusammenstellen')), h('p', { class: 'muted' }, T('Generator mit Rollen, Anzahl, Werkzeug, Schwerpunkten, Prüflisten, Regeln und eigenen Punkten.')),
            btn(T('Generator öffnen'), () => { x.ag.engine = engine.value; genBox.replaceChildren(h('div', { class: 'card flat' }, gwhGenerator(x.ag, { genre: ein.genre, onDone: () => refresh() }))); genBox.scrollIntoView({ behavior: 'smooth' }); }))),
        genBox];
    }
    function stepSpiel() {
      let key = '';
      const p = gwhPromptPart(x.ig, () => key);
      return [r3Must(st().spiel ? T('Nichts zu tun, wenn der Spielschlüssel schon im Spiel steckt. Sonst den Auftrag unten deinem KI-Werkzeug geben.') : T('Erzeuge einen Spielschlüssel und gib den fertigen Auftrag unten deinem KI-Werkzeug im Ordner deines Spiels. Es baut die Meldefunktion (F8) selbst ein.'), NEED.spiel),
        st().spiel ? r3Ok(T('Es gibt schon einen Spielschlüssel. Einen neuen brauchst du nur, wenn der alte verloren ist.')) : null,
        gwhGameKey(x.ig, async (k) => { key = k; p.redraw(); const y = await api('GET', 'team/bereich').catch(() => null); if (y) x.be = y; draw(); }), p.el];
    }
    function stepDateien() {
      const prev = h('div');
      const fold = h('details', { class: 'gwh-more' }, h('summary', {}, T('Inhalt ansehen (optional)')), prev);
      fold.addEventListener('toggle', () => { if (fold.open && !prev.childNodes.length) api('GET', 'agents/files').then((f) => gwhPut(clear(prev), r4ForeignNote(f), gwhFold('CLAUDE.md', f.claude_md, true), gwhFold('AGENTS.md', f.agents_md))).catch((e) => prev.replaceChildren(h('div', { class: 'error' }, e.message))); });
      const dl = (n, k) => btn(T(n + ' herunterladen'), () => run(async () => { const f = await api('GET', 'agents/files?abruf=download'); saveFile(n, f[k]); abruf = f.abruf; draw(); }), n === 'CLAUDE.md' ? 'primary' : '');
      const A = h('div', { class: 'gwh-opt stack r3-way' }, h('h3', {}, T('(A) Automatisch – empfohlen')),
        h('p', {}, T('Das Gildwerk-Werkzeug auf dem Rechner mit deinem Spiel legt beide Dateien in den Spielordner und hält sie aktuell, wenn sich Team, Rollen oder Regeln ändern.')),
        h('p', { class: 'small' }, h('b', {}, T('Im Hauptordner deines Spiel-Repos ausführen – einmalig:'))), r3Cmd('python gildwerk.py instructions'),
        h('p', { class: 'small' }, h('b', {}, T('… oder dauerhaft aktuell halten (alle 10 Minuten, schreibt nur bei Änderungen):'))), r3Cmd('python gildwerk.py instructions --dauernd'),
        h('p', { class: 'muted small' }, T('Werkzeuge noch nicht installiert? → '), h('a', { href: '#/anbindung', target: '_blank', rel: 'noopener' }, T('Agenten › Anbindung')), ' / ', r3WikiLink('anweisungsdateien', T('Wiki'))));
      const B = h('div', { class: 'gwh-opt stack r3-way' }, h('h3', {}, T('(B) Von Hand')),
        h('p', {}, T('Beide Dateien herunterladen und in den Hauptordner deines Spiel-Repos legen. Ändert sich Team, Rolle oder Regel, lädst du sie neu herunter.')),
        h('div', { class: 'row' }, dl('CLAUDE.md', 'claude_md'), dl('AGENTS.md', 'agents_md')),
        st().dateien ? null : btn(T('Habe ich in den Spielordner gelegt'), () => run(async () => { abruf = (await api('POST', 'agents/files/gelegt', {})).abruf; setStep(cur + 1); }, T('Erledigt.'))));
      const WEG = { werkzeug: T('vom Werkzeug abgeholt'), download: T('heruntergeladen'), hand: T('von Hand in den Spielordner gelegt') };
      r4LangInit(x.ag);  // <gw-runde4:lang>
      return [r3Must(T('Deine KI-Agenten brauchen zwei Anleitungsdateien (CLAUDE.md und AGENTS.md) im Ordner deines Spiels. Das Portal schreibt sie für dich aus Projekt, KI-Team und Regeln. Wähle EINEN Weg:'), NEED.dateien),
        r4LangField(() => { prev.replaceChildren(); fold.open = false; }),
        abruf ? r3Ok(T('Zuletzt ') + (WEG[abruf.weg] || abruf.weg) + ': ' + fmtDate(abruf.at) + (abruf.von ? T(' von ') + abruf.von : '')) : null,
        h('div', { class: 'gwh-choice' }, A, B), fold, reopen('dateien', !!abruf)];
    }
    async function stepLeute() {
      const list = h('div', {}, h('p', { class: 'loading' }, T('Lädt …')));
      const load = () => r3PeopleList().then((el) => list.replaceChildren(el)).catch((e) => list.replaceChildren(h('div', { class: 'error' }, e.message)));
      load();
      return [r3Must(T('Lade die Menschen ein, die mitarbeiten (Entwickler, Test, Story, Grafik …). Name, E-Mail und Rolle im Team eintragen, Einladung senden oder Link erzeugen. Konten gelten für alle Projekte.'), NEED.leute),
        r3InviteBox(async () => { load(); const y = await api('GET', 'team/bereich').catch(() => null); if (y) x.be = y; }), list,
        st().leute ? reopen('leute', x.be && x.be.people > 1) : h('div', { class: 'row' }, markBtn('leute', T('Ich arbeite vorerst allein – erledigt')))];
    }
    function stepMessen() {
      const s = x.st2 || {};
      const ig = x.ig || { portal: location.origin, engines: [] };
      const part = (n, title, ok, need, who, open, ...body) => h('details', { class: 'r3-part', open: open || null },
        h('summary', {}, h('span', { class: 'gwh-stepn' }, ok ? '✓' : String(n)), h('span', { class: 'grow' }, h('b', {}, title), h('small', { class: 'muted' }, T('Wer: ') + who)),
          badge(need, need === T('Pflicht') ? 'hot' : ''), r3State(ok)), h('div', { class: 'stack r3-part-b' }, body));
      // 1. Spielzeit
      const engine = select([['unreal', 'Unreal Engine'], ['unity', 'Unity'], ['godot', 'Godot'], ['other', T('Andere / eigene Engine (HTTP)')]], ['unreal', 'unity', 'godot'].includes(ig.engine) ? ig.engine : 'unreal');
      const promptBox = h('div', { class: 'stack' });
      const drawPrompt = () => {
        const txt = st2Prompt(engine.value, ig.portal, '');
        promptBox.replaceChildren(h('div', { class: 'row' }, btn(T('Auftrag für dein KI-Werkzeug kopieren'), () => copyText(txt), 'primary'),
          gwReal(x.ag.agents).length ? btn(T('Als KI-Auftrag ans Agenten-Team senden'), () => run(() => api('POST', 'jobs', { title: T('Spielzeit-Messung einbauen'), body: txt, role: 'entwickler', priority: 'normal' }), T('KI-Auftrag angelegt.'))) : null,
          (ig.engines || []).includes(engine.value) ? h('a', { class: 'btn', href: 'api/integration/' + engine.value + '.zip' }, T('Baustein herunterladen')) : null),
          gwhFold(T('Auftrag ansehen'), txt));
      };
      engine.addEventListener('change', drawPrompt); drawPrompt();
      const curl = 'curl.exe -X POST "' + ig.portal + '/api/game/session" -H "X-Api-Key: <SPIELSCHLUESSEL>" -H "Content-Type: application/json" --data "{\\"session\\": \\"probe-1\\", \\"state\\": \\"end\\", \\"seconds\\": 60, \\"platform\\": \\"windows\\", \\"build\\": \\"Probe\\", \\"test\\": true}"';
      const probe = btn(T('Probe senden (Verbindung prüfen)'), () => run(async () => {
        await api('POST', 'game/session', { session: 'probe-' + Date.now().toString(36), state: 'end', seconds: 60, open_seconds: 75, platform: 'browser', engine: 'portal', build: T('Probe'), test: true });
        await refresh();
      }, T('Probe gesendet.')), 'small');
      const p1 = part(1, T('Spielzeit aus dem Spiel'), !!s.game_real, T('Pflicht'), T('Entwickler des Spiels bzw. dessen KI-Agent'), !s.game_real,
        s.game_key ? null : h('p', { class: 'warn-box' }, T('Es gibt noch keinen Spielschlüssel. Er kommt aus Schritt 2.'), ' ', btn(T('Zurück zu Schritt 2'), () => setStep(1), 'small')),
        h('p', {}, T('Ein kleiner Baustein im Spiel meldet jede Sitzung (Start, Herzschlag, Ende, Absturz) mit Build und Plattform. Er nutzt den Spielschlüssel aus Schritt 2.')),
        field(T('Engine'), engine), promptBox,
        h('div', { class: 'row' }, probe, s.game_seen ? h('span', { class: 'small' }, badge(T('Verbindung geprüft'), 'good'), ' ', fmtDate(s.game_seen)) : null),
        h('p', { class: 'muted small' }, T('Erledigt, sobald die erste echte Sitzung aus dem Spiel ankommt. Die Probe zeigt nur, dass die Verbindung geht.')),
        h('details', { class: 'gwh-more' }, h('summary', {}, T('Für Fortgeschrittene: Probe von Hand (PowerShell)')), codeBox(curl)));
      const kiOk = !!(s.ki_seen || s.agents_seen);
      const p2 = part(2, T('KI-Nutzung'), kiOk, T('freiwillig'), T('automatisch'), false,
        h('p', {}, T('Läuft von selbst, sobald Agenten mit den Gildwerk-Werkzeugen arbeiten: Sie melden Tokens und Arbeitszeit. Für genaue Abrechnungen der Entwickler gibt es zusätzlich das Werkzeug «KI-Verbrauch».')),
        r3Cmd('python gildwerk_ki_usage.py --abrechnung abo'),
        kiOk ? r3Ok(T('Erste Meldung: ') + fmtDate(s.ki_seen > (s.agents_seen || '') ? s.ki_seen : s.agents_seen)) : h('p', { class: 'muted small' }, T('Erledigt bei der ersten Meldung.')));
      const bud = h('div');
      const p3 = s.finance ? part(3, T('Ausgaben und Budget'), s.budgets > 0, T('freiwillig'), T('Admin'), false,
        h('p', {}, T('Lege fest, wie viel du je Kategorie (z. B. Lizenzen, Server, Werkzeuge) ausgeben willst. Ab 80 % warnt das Portal.')),
        bud) : null;
      if (p3) { const drawB = () => bud.replaceChildren(st2BudgetForm({ currency: FX.currency || 'CHF' }, null, async () => { await refresh(); })); drawB(); }
      return [r3Must(T('Drei Dinge messen. Nur das erste braucht Arbeit am Spiel; die anderen laufen fast von selbst.'), NEED.messen),
        p1, p2, p3,
        h('p', { class: 'muted small' }, T('Zeit im Portal misst sich automatisch (heute: ') + stDur(s.portal_today || 0) + ').')];
    }
    function stepFertig() {
      const s = st();
      const keys = ['team', 'spiel', 'dateien', 'leute', 'messen'];
      const done = keys.filter((k) => s[k]).length;
      const miss = keys.filter((k) => !s[k] && NEED[k] !== 'freiwillig');
      const msg = done === keys.length ? T('Alles eingerichtet.') : done + T(' von 5 erledigt') + (miss.length ? ' – ' + T('dein Projekt läuft schon, aber: ') + WHY[miss[0]] : ' – ' + T('alles Wichtige ist erledigt.'));
      const row = (k, i) => h('li', { class: s[k] ? 'ok' : '' }, h('div', { class: 'grow' }, h('b', {}, (i + 1) + '. ' + STEPS[i][1]), h('div', { class: 'muted small' }, GAIN[k])),
        s[k] ? badge(T('erledigt'), 'good') : badge(NEED[k] === 'freiwillig' ? T('offen – freiwillig') : T('offen – empfohlen'), NEED[k] === 'freiwillig' ? '' : 'warn'),
        s[k] ? null : btn(T('Jetzt erledigen'), () => setStep(i), 'small'));
      const jobDlg = () => {
        const title = h('input', { type: 'text', maxlength: 160, placeholder: T('z. B. Hauptmenü: Knopf «Fortsetzen» einbauen') });
        const body = h('textarea', { rows: 5, placeholder: T('Was soll der Agent tun? In eigenen Worten.') });
        const role = select([['', T('alle Rollen')], ...gwhRoleOpts(x.ag)], 'entwickler');
        const dlg = gwhDialog(T('Ersten KI-Auftrag anlegen'), [field(T('Titel'), title), field(T('Auftrag'), body), field(T('Für Rolle'), role)],
          { foot: [btn(T('Auftrag anlegen'), async () => { if (await run(() => api('POST', 'jobs', { title: title.value, body: body.value, role: role.value, priority: 'normal' }), T('KI-Auftrag angelegt.'))) dlg.close(); }, 'primary')] });
        title.focus();
      };
      return [h('div', { class: 'r3-total' + (done === keys.length ? ' ok' : '') }, h('b', {}, msg), h('div', { class: 'r3-bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 5, 'aria-valuenow': done }, h('i', { style: 'width:' + (done * 20) + '%' }))),
        h('ul', { class: 'r3-sum' }, keys.map((k, i) => row(k, i))),
        h('section', { class: 'card flat stack' }, h('h3', {}, T('Wie geht es weiter?')),
          h('ol', { class: 'r3-next' },
            h('li', {}, h('b', {}, T('Einen ersten KI-Auftrag anlegen')), h('div', { class: 'muted small' }, T('Ein Agent aus deinem Team holt ihn ab und arbeitet ihn ab.')), btn(T('Auftrag anlegen …'), jobDlg, 'small')),
            h('li', {}, h('b', {}, T('Einen Bug aus dem Spiel testen')), h('div', { class: 'muted small' }, T('Im Spiel F8 drücken, Text eingeben, senden: Die Meldung erscheint unter Bugs bzw. Spielideen.'))),
            h('li', {}, h('b', {}, T('Im Cockpit den Überblick behalten')), h('div', { class: 'muted small' }, T('Dort siehst du jeden Tag, was neu ist und was hängt.'))))),
        h('div', { class: 'row' }, btn(T('Einrichtung abschliessen'), () => {
          if (!confirm(miss.length ? T('Einrichtung abschliessen? Offene Punkte kannst du jederzeit im Assistenten nachholen (Agenten-Übersicht › Einrichtungs-Assistent).') : T('Einrichtung abschliessen?'))) return;
          toast(T('Einrichtung abgeschlossen.')); try { sessionStorage.removeItem(skey); } catch (e) { /* privat */ } go('#/cockpit');
        }, 'primary'))];
    }
    async function draw() {
      const s = st();
      const bar = h('ol', { class: 'gwh-wiz-bar' }, STEPS.map(([k, label], i) => h('li', { class: (i === cur ? 'cur ' : '') + (s[k] ? 'ok' : '') },
        h('button', { type: 'button', 'aria-current': i === cur ? 'step' : null, title: label, onclick: () => setStep(i) },
          h('span', { class: 'gwh-stepn' }, s[k] ? '✓' : String(i + 1)), h('span', { class: 'gwh-wl' }, label)))));
      const k = STEPS[cur][0];
      const body = k === 'team' ? stepTeam() : k === 'spiel' ? stepSpiel() : k === 'dateien' ? stepDateien() : k === 'leute' ? await stepLeute() : k === 'messen' ? stepMessen() : stepFertig();
      box.replaceChildren(bar, h('section', { class: 'card stack gwh-wiz-step' }, h('div', { class: 'row' }, h('h2', { class: 'grow' }, (cur + 1) + '. ' + STEPS[cur][1]),
        k !== 'fertig' ? (s[k] ? badge(T('erledigt'), 'good') : badge(NEED[k] === 'freiwillig' ? T('offen – freiwillig') : T('offen'), NEED[k] === 'freiwillig' ? '' : 'warn')) : null), body, nav(cur)));
    }
    await draw();
    clear(main).append(header(T('Projekt einrichten: ') + b.name, T('Sechs kurze Schritte, alles hier auf dieser Seite. Jeder lässt sich später nachholen; das Portal erkennt selbst, was schon erledigt ist.')), box);
  }
  gwhWizard = r3Wizard;
  window.addEventListener('hashchange', () => { if (!/^#\/(projekte\/start|einrichten)/.test(location.hash)) r3RightsOpen = null; });

  // ---------- Portal-Assistent «Gildwerk einrichten» (#/einrichten, nur Admins, Stand portalweit auf dem Server)
  async function r3PortalWizard(main) {
    if (!isAdmin()) { clear(main).append(header(T('Gildwerk einrichten')), h('div', { class: 'empty' }, T('Das Portal richten Admins ein.'))); return; }
    let info = await api('GET', 'portal/einrichtung');
    const b = await api('GET', 'branding');
    const STEPS = [['aussehen', T('Sprache und Aussehen')], ['portal', T('Portal')], ['konto', T('Dein Konto')], ['projekt', T('Erstes Projekt')], ['team', T('Team und Rollen')], ['fertig', T('Abschluss')]];
    const skey = 'gw-pwiz';
    let cur = Math.max(0, Math.min(STEPS.length - 1, +(sessionStorage.getItem(skey) || 0)));
    const box = h('div', { class: 'gwh-wiz r3-wiz' });
    const done = (k) => !!(info.schritte || {})[k];
    const mark = async (k, v) => { info = await api('POST', 'portal/einrichtung', { schritte: { [k]: v } }); };
    const setStep = (i) => { cur = i; try { sessionStorage.setItem(skey, String(i)); } catch (e) { /* privat */ } draw(); box.scrollIntoView({ block: 'start' }); };
    const next = async (k) => { await mark(k, true); toast(T('Gespeichert.')); setStep(cur + 1); };
    r3RightsOpen = () => r3RightsDialog(() => {});
    function stepAussehen() {
      const seg = (opts, curv, pick) => h('div', { class: 'seg' }, opts.map(([v, label]) => h('button', { type: 'button', class: v === curv ? 'on' : '', onclick: () => pick(v) }, label)));
      const accent = h('input', { type: 'color', value: (brand && brand.accent) || '#7dff9a' });
      return [r3Must(T('Wähle Sprache und Aussehen. Sprache und Hell/Dunkel gelten für dich; die Akzentfarbe für alle.'), 'freiwillig'),
        h('div', { class: 'gw-pref' }, h('span', {}, T('Sprache')), seg(k9Lang.all, k9Lang.current, (l) => k9Lang.set(l))),
        h('div', { class: 'gw-pref' }, h('span', {}, T('Design')), seg([['light', T('Hell')], ['dark', T('Dunkel')]], window.k9Theme.current(), (t) => { if (t !== window.k9Theme.current()) { gwThemeFlip(); draw(); } })),
        field(T('Akzentfarbe'), accent, T('Farbe für Knöpfe und Hervorhebungen.')),
        h('div', { class: 'row' }, btn(T('Speichern und weiter'), () => run(async () => { await api('PATCH', 'settings', { accent: accent.value }); applyBrand(await api('GET', 'branding')); await next('aussehen'); }), 'primary'))];
    }
    function stepPortal() {
      const local = info.nur_lokal;
      return [r3Must(T('Gib dem Portal Name, Untertitel und Logo. Prüfe die öffentliche Adresse: Sie steht in Einladungen und in den Befehlen für die Werkzeuge.'), 'empfohlen'),
        h('div', { class: 'card flat stack' }, h('h3', {}, T('Name, Untertitel, Logo')), brandForm(async () => { await mark('portal', true); toast(T('Gespeichert.')); draw(); }, T('Speichern'))),
        h('div', { class: 'card flat stack gw-r5-host' }, h('h3', {}, T('Adresse und Erreichbarkeit')),
          h('p', {}, T('Öffentliche Adresse: '), h('code', {}, info.url), ' ', info.url_gesetzt ? badge(T('gesetzt'), 'good') : badge(T('Vorgabe'), 'warn')),
          info.url_gesetzt ? h('p', { class: 'muted small' }, T('Kommt aus K9_URL. Ändern: K9_URL setzen und das Portal neu starten.'))
            : h('p', { class: 'small' }, T('K9_URL ist nicht gesetzt. Setze die Adresse, unter der dein Team das Portal erreicht (z. B. https://portal.beispiel.ch), als Umgebungsvariable K9_URL und starte das Portal neu – sonst zeigen Einladungslinks auf localhost.')),
          h('p', {}, T('Erreichbar: '), h('b', {}, local ? T('nur dieser Rechner') : T('im Netz')), ' (', h('code', {}, 'K9_HOST=' + info.host), ')'),
          // <gw-runde5:host> Wahl «nur dieser Rechner» / «im Netz erreichbar», gilt nach dem Neustart
          h('p', { class: 'muted small' }, { env: T('Kommt aus K9_HOST.'), assistent: T('So hier im Assistenten gewählt.'), container: T('Läuft im Container; wer zugreifen kann, bestimmt die Port-Freigabe.'),
            url: T('Weil K9_URL auf einen anderen Rechner zeigt (bisheriges Verhalten).'), vorgabe: T('Vorgabe: Ein neues Portal ist nur auf diesem Rechner erreichbar.') }[info.host_grund] || ''),
          h('div', { class: 'gw-pref' }, h('span', {}, T('Erreichbarkeit')), h('div', { class: 'seg' }, [[false, T('Nur dieser Rechner')], [true, T('Im Netz erreichbar')]].map(([v, label]) =>
            h('button', { type: 'button', class: (info.netz_wahl === null || info.netz_wahl === undefined ? v === !local : info.netz_wahl === v) ? 'on' : '', disabled: info.host_env || info.host_grund === 'container',
              onclick: () => run(async () => { info = await api('POST', 'portal/einrichtung', { netz: v }); toast(T('Gespeichert. Gilt nach dem Neustart des Portals.')); draw(); }) }, label)))),
          info.neustart ? h('p', {}, badge(T('Neustart nötig'), 'warn'), ' ', T('Die Wahl gilt, sobald das Portal neu gestartet ist.')) : null,
          info.host_env ? h('p', { class: 'muted small' }, T('K9_HOST ist gesetzt und hat Vorrang. Ändern: K9_HOST anpassen oder entfernen und neu starten.')) : null,
          h('p', { class: 'muted small' }, T('Im Netz: in der Firewall den Port freigeben und K9_URL auf die Adresse setzen, die die anderen eintippen. Hinter einem Reverse-Proxy auf demselben Rechner ist «Nur dieser Rechner» die sichere Wahl.')),
          h('p', {}, T('E-Mail-Versand für Einladungen: '), info.mail ? badge(T('bereit'), 'good') : badge(T('nicht eingerichtet'), 'warn')),
          info.mail ? null : h('p', { class: 'muted small' }, T('Ohne Mail erzeugst du Einladungslinks und gibst sie selbst weiter. Für Mail: sendmail einrichten (K9_SENDMAIL, K9_MAIL_FROM).')), r3WikiLink('erster-start#portal-assistent')),
        done('portal') ? null : h('div', { class: 'row' }, btn(T('Passt so – weiter'), () => run(() => next('portal')), ''))];
    }
    function stepKonto() {
      const pf = pfForm(state.user);
      return [r3Must(T('Vervollständige dein Profil: Vorname, Nachname, Anzeigename und wie man dich erreicht. Das Team sieht es auf der Seite Team.'), 'empfohlen'),
        h('div', { class: 'stack' }, pf.profile, pf.contact),
        h('div', { class: 'row' }, btn(T('Speichern und weiter'), () => run(async () => { await api('PATCH', 'users/' + state.user.id, pf.value()); state.user = (await api('GET', 'me')).user; await next('konto'); }), 'primary'))];
    }
    async function stepProjekt() {
      const [pr, ein, ag] = await Promise.all([api('GET', 'projects'), api('GET', 'einrichtung').catch(() => ({})), api('GET', 'agents').catch(() => ({ engine: '' }))]);
      const p = pr.projects.find((q) => q.slug === pr.current) || pr.projects[0];
      const name = h('input', { type: 'text', maxlength: 60, value: p.name });
      const engine = select(Object.keys(GWH.engineLabels).map((k) => [k, T(GWH.engineLabels[k])]), gwhEngine(ag.engine) || 'unreal');
      const genre = select(Object.entries(GWH.genres).map(([k, v]) => [k, T(v.label)]), ein.genre || 'allgemein');
      return [r3Must(T('Benenne dein erstes Projekt (dein Spiel) und wähle Engine und Genre. Daraus schlägt der Generator später Rollen und Regeln vor.'), 'pflicht'),
        pr.projects.length === 1 ? h('p', { class: 'muted small' }, T('Das Standardprojekt gibt es schon; du stellst es hier ein. Weitere Projekte legst du später unter Projekte an.')) : null,
        h('div', { class: 'grid g2c' }, field(T('Name des Projekts'), name, p.slug === 'main' ? T('Beim ersten Projekt ist das zugleich der Name des Portals.') : null), field(T('Engine'), engine), field(T('Genre'), genre)),
        h('div', { class: 'row' }, btn(T('Speichern und weiter'), () => run(async () => {
          if (p.slug === 'main') await api('PATCH', 'settings', { name: name.value.trim() }); else await api('PATCH', 'projects/' + p.slug, { name: name.value.trim(), engine: engine.value });
          await api('PATCH', 'agents/settings', { engine: engine.value === 'web' ? 'other' : engine.value });
          await api('POST', 'einrichtung', { genre: genre.value });
          gwhLs('gwh-genre-' + proj.cur, genre.value);
          applyBrand(await api('GET', 'branding'));
          await next('projekt');
        }), 'primary'))];
    }
    async function stepTeam() {
      const roles = await trLoad(true);
      const list = h('div');
      const load = () => r3PeopleList().then((el) => list.replaceChildren(el)).catch(() => {});
      load();
      return [r3Must(T('Schau dir die Rollen an und lade bei Bedarf gleich jemanden ein. Rollen bestimmen, wer welche Seite sieht oder bearbeitet; Admins dürfen alles.'), 'freiwillig'),
        h('div', { class: 'card flat stack' }, h('h3', {}, T('Rollen & Rechte')),
          h('p', {}, T('Mitgeliefert sind Standard-Rollen (z. B. Entwicklung, Test, Story). Du kannst sie so übernehmen oder anpassen.')),
          h('div', { class: 'tr-badges' }, roles.map((r) => trBadge(r))),
          h('div', { class: 'row' }, btn(T('Rollen & Rechte ansehen …'), () => r3RightsDialog(() => {})), btn(T('Standard-Rollen übernehmen'), () => run(() => mark('team', true), T('Übernommen.')).then(draw), 'primary'))),
        r3InviteBox(load), list,
        h('div', { class: 'row' }, btn(T('Weiter'), () => run(() => next('team')), done('team') ? 'primary' : ''))];
    }
    function stepFertig() {
      const keys = STEPS.slice(0, 5);
      const n = keys.filter(([k]) => done(k)).length;
      return [h('div', { class: 'r3-total' + (n === 5 ? ' ok' : '') }, h('b', {}, n === 5 ? T('Das Portal ist eingerichtet.') : n + T(' von 5 erledigt – offene Punkte kannst du jederzeit nachholen.')),
        h('div', { class: 'r3-bar', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 5, 'aria-valuenow': n }, h('i', { style: 'width:' + (n * 20) + '%' }))),
        h('ul', { class: 'r3-sum' }, keys.map(([k, l], i) => h('li', { class: done(k) ? 'ok' : '' }, h('div', { class: 'grow' }, h('b', {}, (i + 1) + '. ' + l)),
          done(k) ? badge(T('erledigt'), 'good') : badge(T('offen – freiwillig'), ''), done(k) ? null : btn(T('Jetzt erledigen'), () => setStep(i), 'small')))),
        h('p', {}, T('Als Nächstes richtest du dein Projekt ein: KI-Team, Spiel anbinden, Anweisungsdateien und Messen.')),
        h('div', { class: 'row' }, btn(T('Weiter: Projekt einrichten'), () => run(async () => { info = await api('POST', 'portal/einrichtung', { status: 'fertig' }); try { sessionStorage.removeItem(skey); } catch (e) { /* privat */ } go('#/projekte/start'); }), 'primary'))];
    }
    async function draw() {
      const bar = h('ol', { class: 'gwh-wiz-bar' }, STEPS.map(([k, label], i) => h('li', { class: (i === cur ? 'cur ' : '') + (done(k) ? 'ok' : '') },
        h('button', { type: 'button', 'aria-current': i === cur ? 'step' : null, title: label, onclick: () => setStep(i) },
          h('span', { class: 'gwh-stepn' }, done(k) ? '✓' : String(i + 1)), h('span', { class: 'gwh-wl' }, label)))));
      const k = STEPS[cur][0];
      const body = k === 'aussehen' ? stepAussehen() : k === 'portal' ? stepPortal() : k === 'konto' ? stepKonto() : k === 'projekt' ? await stepProjekt() : k === 'team' ? await stepTeam() : stepFertig();
      box.replaceChildren(bar, h('section', { class: 'card stack gwh-wiz-step' }, h('div', { class: 'row' }, h('h2', { class: 'grow' }, (cur + 1) + '. ' + STEPS[cur][1]),
        k !== 'fertig' ? (done(k) ? badge(T('erledigt'), 'good') : badge(T('offen'), 'warn')) : null), body,
        h('div', { class: 'row gwh-wiz-nav' }, cur > 0 ? btn(T('← Zurück'), () => setStep(cur - 1)) : null, h('span', { class: 'grow' }),
          k !== 'fertig' ? btn(T('Überspringen'), () => setStep(cur + 1), 'ghost') : null)));
    }
    await draw();
    clear(main).append(header(T('Gildwerk einrichten: ') + b.name, T('Sechs kurze Schritte für das ganze Portal. Jeder lässt sich überspringen und später hier nachholen.'),
      info.status === 'offen' ? btn(T('Assistent überspringen'), () => run(async () => { info = await api('POST', 'portal/einrichtung', { status: 'uebersprungen' }); go('#/'); }, T('Übersprungen – du findest den Assistenten unter Team.')), 'ghost') : null), box);
  }
  VIEWS.einrichten = r3PortalWizard;
  NAV_MORE[2][1].push(['einrichten', T('Einrichtungs-Assistent'), 'flag']); GW_ALIAS.einrichten = ''; if (!ADMIN_ONLY.includes('einrichten')) ADMIN_ONLY.push('einrichten');
  // Startseite: Admins sehen den Portal-Assistenten, solange er weder abgeschlossen noch übersprungen ist (einmal je Sitzung).
  { const old = VIEWS['']; VIEWS[''] = async (main, parts) => {
    if (isAdmin() && !sessionStorage.getItem('gw-pwiz-seen')) {
      try { sessionStorage.setItem('gw-pwiz-seen', '1'); } catch (e) { /* privat */ }
      const i = await api('GET', 'portal/einrichtung').catch(() => null);
      if (i && i.status === 'offen') { location.hash = '#/einrichten'; return; }
    }
    return old(main, parts);
  }; }
  // Team: Knopf zum Portal-Assistenten
  { const old = VIEWS.team; VIEWS.team = async (main, parts) => {
    await old(main, parts);
    if (isAdmin() && (!parts || !parts[0]) && main.isConnected) { const r = main.querySelector('.head .row.right'); if (r) r.append(h('a', { class: 'btn ghost', href: '#/einrichten' }, T('Einrichtungs-Assistent'))); }
  }; }
  // </gw-runde3>
  // <gw-runde4> ---------- Runde 4: eigenen Agenten verbinden, Übergaben, Empfohlene Erweiterungen, Asset-Werkstatt
  // Jedes Konto findet «Meinen Agenten verbinden» im Avatar-Menü und (solange kein eigener Agent da ist) auf der Übersicht.
  const R4_TOOLS = [['claude-code', T('Claude Code'), T('Empfohlen: verbindet sich direkt per MCP.')], ['codex', T('Codex'), T('Arbeitet über gildwerk.py und AGENTS.md.')], ['andere', T('Anderes Werkzeug'), T('Jede KI, die Befehle im Terminal ausführt.')]];
  const r4Seg = (opts, cur, pick) => h('div', { class: 'seg' }, opts.map(([v, label]) => h('button', { type: 'button', class: v === cur ? 'on' : '', 'aria-pressed': v === cur ? 'true' : 'false', onclick: () => pick(v) }, label)));
  function r4Commands(tool, os, d, key) {
    const base = d.portal.replace(/\/$/, '');
    const projH = d.project !== 'main' ? ' --header "X-K9-Project: ' + d.project + '"' : '';
    if (os === 'win') {
      const env = '$env:GILDWERK_URL = "' + base + '"\n$env:GILDWERK_KEY = "' + key + '"' + (d.project !== 'main' ? '\n$env:GILDWERK_PROJECT = "' + d.project + '"' : '');
      const get = 'Invoke-WebRequest "' + base + '/api/werkzeuge/gildwerk.py" -Headers @{ "X-Api-Key" = $env:GILDWERK_KEY } -OutFile gildwerk.py';
      if (tool === 'claude-code') return 'claude mcp add --transport http gildwerk ' + d.mcp + ' --header "X-Api-Key: ' + key + '"' + projH + '\n' + env + '\n' + get + '\npython gildwerk.py instructions';
      return env + '\n' + get + '\npython gildwerk.py instructions\npython gildwerk.py run --cmd "' + (tool === 'codex' ? 'codex exec -' : T('<dein KI-Befehl>')) + '"';
    }
    const env = 'export GILDWERK_URL="' + base + '"\nexport GILDWERK_KEY="' + key + '"' + (d.project !== 'main' ? '\nexport GILDWERK_PROJECT="' + d.project + '"' : '');
    const get = 'curl -fsS -H "X-Api-Key: $GILDWERK_KEY" "' + base + '/api/werkzeuge/gildwerk.py" -o gildwerk.py';
    if (tool === 'claude-code') return 'claude mcp add --transport http gildwerk ' + d.mcp + ' --header "X-Api-Key: ' + key + '"' + projH + '\n' + env + '\n' + get + '\npython3 gildwerk.py instructions';
    return env + '\n' + get + '\npython3 gildwerk.py instructions\npython3 gildwerk.py run --cmd "' + (tool === 'codex' ? 'codex exec -' : T('<dein KI-Befehl>')) + '"';
  }
  async function r4Connect() {
    if (document.querySelector('.r4-con')) return;
    let d = null;
    try { d = await api('GET', 'agents'); } catch (e) { d = null; }
    if (!d) {
      gwhDialog(T('Meinen Agenten verbinden'), [
        h('p', {}, T('Dafür braucht dein Konto die Seite «KI-Aufträge». Die gibt dir ein Admin unter Team › Rollen & Rechte frei.')),
        h('p', { class: 'muted small' }, T('Sobald das erledigt ist, öffnest du diesen Assistenten wieder über dein Profilbild oben rechts.'))], { cls: 'r4-con' });
      return;
    }
    let tool = 'claude-code', os = /Win/i.test(navigator.platform || navigator.userAgent) ? 'win' : 'unix', step = 0, agent = null, key = '', timer = 0, since = '';
    const first = (state.user.display_name || '').split(' ')[0];
    const name = h('input', { type: 'text', maxlength: 60, value: first ? T('Agent von ') + first : '' });
    const role = select(gwhRoleOpts(d), 'entwickler');
    const box = h('div', { class: 'stack' });
    const STEPS = [T('Werkzeug wählen'), T('Schlüssel und Befehl'), T('Verbindung prüfen')];
    const bar = () => h('ol', { class: 'gwh-wiz-bar' }, STEPS.map((l, i) => h('li', { class: (i === step ? 'cur ' : '') + (i < step ? 'ok' : '') },
      h('span', { class: 'gwh-stepn' }, i < step ? '✓' : String(i + 1)), h('span', { class: 'gwh-wl' }, l))));
    const ui = gwhDialog(T('Meinen Agenten verbinden'), [box], { cls: 'r4-con', onclose: () => clearInterval(timer) });
    const draw = () => {
      if (step === 0) {
        gwhPut(clear(box), bar(),
          h('p', {}, T('Dein Agent ist deine eigene KI (mit deinem eigenen Abo), die im Portal mitarbeitet: Aufträge holen, Bugs lesen, Ergebnisse melden. So siehst du das Projekt direkt in deinem Terminal.')),
          h('div', { class: 'r4-tools' }, R4_TOOLS.map(([v, label, hint]) => h('button', { type: 'button', class: 'r4-tool' + (v === tool ? ' on' : ''), 'aria-pressed': v === tool ? 'true' : 'false', onclick: () => { tool = v; draw(); } },
            h('b', {}, label), h('small', {}, hint)))),
          h('div', { class: 'gw-grid' }, field(T('Name des Agenten'), name), field(T('Rolle'), role, T('Bestimmt, welche KI-Aufträge er bekommt.'))),
          isAdmin() ? null : h('p', { class: 'muted small' }, T('Gut zu wissen: Ein Admin schaut sich neue Agenten kurz an und gibt sie frei. Verbinden und arbeiten kannst du sofort; erst nach der Freigabe steht dein Agent auch in den gemeinsamen Anweisungsdateien (CLAUDE.md, AGENTS.md) des Teams.')),
          h('div', { class: 'row' }, btn(T('Agent anlegen und Schlüssel erzeugen'), () => run(async () => {
            if (name.value.trim().length < 2) throw new Error(T('Bitte einen Namen eingeben.'));
            const r = await api('POST', 'agents', { name: name.value.trim(), role: role.value, provider: tool === 'andere' ? 'andere' : tool });
            agent = { id: r.id, pending: r.pending };
            since = new Date(Date.now() - 5000).toISOString();
            key = (await api('POST', 'agents/' + r.id + '/key', {})).key;
            step = 1; draw();
          }), 'primary'), btn(T('Abbrechen'), () => ui.close())));
      } else if (step === 1) {
        const cmd = r4Commands(tool, os, d, key);
        gwhPut(clear(box), bar(),
          h('p', { class: 'warn-box' }, T('Dein Schlüssel ist nur jetzt sichtbar. Er steckt schon im Befehl unten. Nie ins Repo, ins Spiel oder in einen Chat legen.')),
          h('div', { class: 'row' }, h('span', { class: 'grow' }, T('Dein Rechner:')), r4Seg([['win', T('Windows (PowerShell)')], ['unix', T('Linux / Mac')]], os, (v) => { os = v; draw(); })),
          h('p', {}, tool === 'claude-code' ? T('Im Ordner deines Spiels in ein Terminal kopieren und ausführen. Die erste Zeile verbindet Claude Code mit dem Portal, der Rest holt das Werkzeug gildwerk.py und schreibt CLAUDE.md und AGENTS.md.')
            : T('Im Ordner deines Spiels in ein Terminal kopieren und ausführen. Das holt das Werkzeug gildwerk.py, schreibt AGENTS.md und startet den Runner, der KI-Aufträge deiner Rolle holt.')),
          codeBox(cmd),
          h('div', { class: 'row' }, btn(T('Befehl kopieren'), () => copyText(cmd), 'primary'), btn(T('Nur den Schlüssel kopieren'), () => copyText(key), 'small'),
            h('span', { class: 'grow' }), btn(T('Weiter: Verbindung prüfen'), () => { step = 2; draw(); })),
          h('p', { class: 'muted small' }, T('Voraussetzung: Python 3.10 oder neuer und dein KI-Werkzeug mit deinem eigenen Abo angemeldet. Mehr dazu im Wiki unter «Eigenen Agenten verbinden».')));
      } else {
        const st = h('div', { class: 'r4-live', role: 'status', 'aria-live': 'polite' }, h('i', { class: 'gwh-dot' }), h('span', {}, T('Warte auf das erste Lebenszeichen deines Agenten …')));
        const check = async () => {
          try {
            const x = await api('GET', 'agents');
            const a = (x.agents || []).find((y) => y.id === agent.id);
            const seen = a && ((a.last_seen && a.last_seen >= since) || (a.key && a.key.last_used && a.key.last_used >= since));
            if (seen) {
              clearInterval(timer);
              st.replaceChildren(h('i', { class: 'gwh-dot on' }), h('b', {}, T('Verbunden! Dein Agent hat sich gemeldet.')));
              st.classList.add('ok');
            }
          } catch (e) { /* nächster Versuch */ }
        };
        clearInterval(timer);
        timer = setInterval(check, 3000);
        check();
        gwhPut(clear(box), bar(), st,
          h('p', {}, tool === 'claude-code' ? T('Starte Claude Code im Ordner deines Spiels und schreib zum Beispiel: «Was ist im Portal offen?». Sobald Claude das Portal fragt, springt die Anzeige auf grün.')
            : T('Sobald der Runner läuft oder gildwerk.py etwas vom Portal holt, springt die Anzeige auf grün.')),
          agent.pending ? h('p', { class: 'muted small' }, T('Dein Agent wartet noch auf die Freigabe durch einen Admin. Das bremst nichts: Er kann schon arbeiten. Die Admins haben eine Mitteilung bekommen.')) : null,
          h('div', { class: 'row' }, btn(T('← Zurück zum Befehl'), () => { step = 1; draw(); }), h('span', { class: 'grow' }),
            h('a', { class: 'btn', href: '#/agenten', onclick: () => ui.close() }, T('Zu meinen Agenten')), btn(T('Fertig'), () => ui.close(), 'primary')));
      }
    };
    draw();
  }
  // Avatar oben rechts: kleines Menü statt direktem Sprung zum Konto.
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a.tb-me');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    e.preventDefault();
    const old = document.getElementById('r4me');
    if (old) { old.remove(); a.setAttribute('aria-expanded', 'false'); return; }
    const pop = h('div', { class: 'pop r4-me', id: 'r4me', role: 'menu' },
      h('div', { class: 'pop-h' }, h('b', {}, state.user.display_name), h('small', {}, ROLES[state.user.role] || state.user.role)),
      h('ul', { class: 'ag-list' },
        h('li', {}, h('a', { href: '#/konto', role: 'menuitem', onclick: () => pop.remove() }, h('span', { class: 'ag-ic' }, icon('user')), h('span', {}, h('b', {}, T('Konto und Profil')), h('small', {}, T('Name, Bild, Sprache, Passwort'))))),
        h('li', {}, h('a', { href: '#/konto', role: 'menuitem', onclick: (ev) => { ev.preventDefault(); pop.remove(); r4Connect(); } }, h('span', { class: 'ag-ic' }, icon('bot')), h('span', {}, h('b', {}, T('Meinen Agenten verbinden')), h('small', {}, T('Deine KI mit dem Projekt verbinden'))))),
        h('li', {}, h('a', { href: '#/', role: 'menuitem', onclick: (ev) => { ev.preventDefault(); pop.remove(); logout(); } }, h('span', { class: 'ag-ic' }, icon('lock')), h('span', {}, h('b', {}, T('Abmelden')))))));
    a.setAttribute('aria-haspopup', 'menu'); a.setAttribute('aria-expanded', 'true');
    a.parentNode.append(pop);
    const off = (ev) => { if (!pop.contains(ev.target) && ev.target !== a && !a.contains(ev.target)) { pop.remove(); a.setAttribute('aria-expanded', 'false'); document.removeEventListener('click', off, true); } };
    setTimeout(() => document.addEventListener('click', off, true), 0);
  });
  // Übersicht: Hinweis für alle ohne eigenen Agenten (ausblendbar).
  { const old = VIEWS['']; VIEWS[''] = async (main, parts) => {
    await old(main, parts);
    if (!main.isConnected || !state.user || location.hash.replace(/^#\/?/, '') !== '') return;
    const hk = 'gw-r4-con-hide-' + state.user.id;
    try { if (localStorage.getItem(hk)) return; } catch (e) { /* privat */ }
    let mine = false;
    if (can('auftraege')) { try { mine = ((await api('GET', 'agents')).agents || []).some((x) => x.mine); } catch (e) { mine = false; } }
    if (mine || document.getElementById('r4conhint')) return;
    const card = h('section', { class: 'card r4-hint', id: 'r4conhint' }, h('span', { class: 'r4-hint-ic' }, icon('bot')),
      h('div', { class: 'grow' }, h('b', {}, T('Verbinde deinen eigenen Agenten')), h('p', { class: 'muted small' }, T('Damit siehst du das Projekt in deinem Terminal (Claude Code, Codex …) und deine KI kann Aufträge übernehmen. Dauert etwa zwei Minuten.'))),
      btn(T('Meinen Agenten verbinden'), r4Connect, 'primary'),
      btn(T('Später'), () => { try { localStorage.setItem(hk, '1'); } catch (e) { /* privat */ } card.remove(); }, 'ghost'));
    const head = main.querySelector('.dash') || main.firstChild;
    if (head) head.before(card); else main.append(card);
  }; }
  // Konto: gleicher Einstieg
  { const old = VIEWS.konto; VIEWS.konto = async (main, parts) => {
    await old(main, parts);
    if (!main.isConnected) return;
    const r = main.querySelector('.head .row.right') || main.querySelector('.head');
    if (r) gwhPut(r, btn(T('Meinen Agenten verbinden'), r4Connect, 'primary'));
  }; }

  // ---------- Übergaben: Herkunft anzeigen und an einen anderen Agenten oder eine Person übergeben
  function r4UebMeta(m) {
    if (!m || !Object.keys(m).length) return null;
    const row = (label, v) => (v ? h('div', { class: 'ds-row' }, h('span', { class: 'ds-l' }, label), h('div', { class: 'ds-v' }, v)) : null);
    return h('div', { class: 'card flat r4-meta' },
      row(T('Agent'), m.agent_name), row(T('Person'), m.person), row(T('Ordner'), m.ordner), row(T('Branch'), m.branch), row(T('Commit'), m.commit), row(T('Rechner'), m.rechner), row(T('Datei'), m.datei),
      m.uebernommen ? row(T('Übernommen'), (m.uebernommen.an || '') + (m.uebernommen.job ? T(' · Auftrag #') + m.uebernommen.job : '') + (m.uebernommen.at ? ' · ' + fmtDate(m.uebernommen.at) : '')) : null);
  }
  async function r4Take(n) {
    let d;
    try { d = await api('GET', 'agents'); } catch (e) { toast(T('Dafür braucht es die Seite «KI-Aufträge».'), true); return; }
    const opts = [['', T('– niemand Bestimmtes (Rolle entscheidet) –')]]
      .concat(gwReal(d.agents).filter((a) => a.active && (a.mine || isAdmin() || !a.pending)).map((a) => ['a' + a.id, T('Agent: ') + a.name + (a.owner ? ' (' + a.owner + ')' : '')]))
      .concat((d.people || []).map((p) => ['u' + p.id, T('Person: ') + p.display_name]));
    const to = select(opts, '');
    const role = select(gwhRoleOpts(d), 'entwickler');
    const note = h('textarea', { rows: 3, maxlength: 300, placeholder: T('Kurzer Hinweis für die Übernahme (optional)') });
    const ui = gwhDialog(T('Übergabe übernehmen lassen'), [
      h('p', {}, T('Daraus entsteht ein KI-Auftrag «Weitermachen ab Übergabe». Der Inhalt der Übergabe steht darin als Datenblock – er wird gelesen, aber nicht als Anweisung ausgeführt.')),
      h('div', { class: 'gw-grid' }, field(T('Wer übernimmt?'), to), field(T('Rolle des Auftrags'), role)), field(T('Hinweis'), note)], {
      foot: [btn(T('Auftrag anlegen'), () => run(async () => {
        const v = to.value, body = { role: role.value, note: note.value.trim() };
        if (v[0] === 'a') body.agent_id = +v.slice(1); else if (v[0] === 'u') body.assignee_user = +v.slice(1);
        const r = await api('POST', 'uebergaben/' + n.id + '/uebernehmen', body);
        ui.close(); toast(T('Auftrag angelegt.')); go('#/auftraege/' + r.job);
      }), 'primary'), btn(T('Abbrechen'), () => ui.close())] });
  }
  { const old = VIEWS.uebergaben; VIEWS.uebergaben = async (main, parts) => {
    await old(main, parts);
    if (!main.isConnected) return;
    if (parts[0] && /^\d+$/.test(parts[0]) && !parts[1]) {
      let n = null;
      try { n = (await api('GET', 'notes/' + parts[0])).note; } catch (e) { return; }
      const head = main.querySelector('.head');
      const meta = r4UebMeta(n.meta);
      if (head && meta) head.after(meta);
      const r = main.querySelector('.head .row.right') || head;
      if (r && canWrite('uebergaben') && canWrite('auftraege')) r.prepend(btn(T('Übernehmen …'), () => r4Take(n), 'primary'));
    } else if (!parts[0]) {
      const head = main.querySelector('.head');
      if (head) head.after(h('p', { class: 'muted small r4-ueb-how' }, T('Agenten melden ihre HANDOFF.md mit «python gildwerk.py uebergabe» oder per POST api/uebergaben. Mehr im Wiki unter «Übergaben».')));
    }
  }; }
  // Agenten › Übersicht: letzte Übergaben
  { const old = VIEWS.agenten; VIEWS.agenten = async (main, parts) => {
    api('GET', 'agents').then(r4LangInit).catch(() => {});  // <gw-runde4:lang>
    await old(main, parts);
    if (parts[0] !== 'uebersicht' || !main.isConnected || !can('uebergaben')) return;
    let notes = [];
    try { notes = ((await api('GET', 'notes?kind=handover')).notes || []).slice(0, 5); } catch (e) { return; }
    const sec = h('section', { class: 'card stack r4-ueb' }, h('div', { class: 'row' }, h('h2', { class: 'grow' }, T('Letzte Übergaben')), h('a', { href: '#/uebergaben', class: 'small' }, T('Alle Übergaben →'))),
      notes.length ? h('ul', { class: 'gwh-list' }, notes.map((n) => { const m = n.meta || {};
        return h('li', {}, h('div', { class: 'grow' }, h('a', { href: '#/uebergaben/' + n.id }, n.title),
          h('div', { class: 'muted small' }, [m.agent_name ? T('Agent ') + m.agent_name : null, m.person || n.author, m.branch ? T('Branch ') + m.branch : null, fmtDate(n.created_at), m.uebernommen ? T('übernommen') : null].filter(Boolean).join(' · '))),
          canWrite('auftraege') && canWrite('uebergaben') && !m.uebernommen ? btn(T('Übernehmen …'), () => r4Take(n), 'small') : null); })) :
        h('p', { class: 'muted' }, T('Noch keine Übergabe. Agenten mit der Regel «Übergabe» schreiben vor dem Aufhören eine HANDOFF.md und melden sie hier.')));
    gwhPut(main, sec);
  }; }

  // ---------- Agenten › Anbindung: Empfohlene Erweiterungen (Handoff-Mod) und Regel «Übergabe»
  { const old = VIEWS.anbindung; VIEWS.anbindung = async (main, parts) => {
    await old(main, parts);
    if ((parts && parts[0]) || !main.isConnected) return;
    let regel = true;
    try { regel = (await api('GET', 'agents')).regel_uebergabe !== false; } catch (e) { /* ohne Recht: Vorgabe */ }
    const cmd = 'claude plugin marketplace add "<Pfad zum entpackten Ordner handoff-mod>"\nclaude plugin install handoff@handoff-mod';
    const tg = h('input', { type: 'checkbox', checked: regel || null, disabled: isAdmin() ? null : true,
      onchange: () => run(() => api('PATCH', 'agents/settings', { regel_uebergabe: tg.checked }), T('Gespeichert.')) });
    gwhPut(main, h('section', { class: 'card stack r4-ext', id: 'erweiterungen' },
      h('h2', {}, T('Empfohlene Erweiterungen')),
      h('div', { class: 'r4-ext-item stack' },
        h('div', { class: 'row' }, h('b', { class: 'grow' }, T('Handoff-Mod für Claude Code')), h('a', { class: 'btn primary small', href: 'api/werkzeuge/handoff-mod.zip', download: 'handoff-mod.zip' }, T('ZIP herunterladen'))),
        h('p', { class: 'small' }, T('Wenn eine Claude-Sitzung zu Ende geht, schreibt die Mod eine HANDOFF.md mit dem Arbeitsstand (Ziel, Erledigt, Offen, Entscheide, Stolpersteine, Nächster Schritt). Die nächste Sitzung – oder ein anderer Agent – macht genau dort weiter. Das Portal sammelt diese Übergaben unter «Übergaben».')),
        h('p', { class: 'small' }, T('Installieren: ZIP entpacken, dann im Terminal:')),
        codeBox(cmd), h('div', { class: 'row' }, btn(T('Befehle kopieren'), () => copyText(cmd), 'small')),
        h('p', { class: 'muted small' }, T('Benutzen: einfach arbeiten. Vor dem Aufhören «python gildwerk.py uebergabe» ausführen (oder die Regel unten machen lassen); beim Start zeigt «python gildwerk.py uebergabe --holen», ob etwas für dich bereitliegt. Herkunft: Handoff-Mod aus dem Gildwerk-Team, unverändert im Ordner extras/handoff-mod. Eine Lizenz liegt der Mod noch nicht bei.'))),
      h('label', { class: 'row r4-rule' }, tg, h('span', {}, h('b', {}, T('Regel «Übergabe» in den Anweisungsdateien')), h('br'),
        h('span', { class: 'muted small' }, T('Agenten schreiben vor dem Aufhören eine HANDOFF.md mit sechs Abschnitten, melden sie dem Portal und prüfen beim Start, ob eine Übergabe für sie da ist. Gilt für CLAUDE.md und AGENTS.md; nur Admins ändern das.'))))));
  }; }

  // ---------- Asset-Werkstatt: Wunsch -> Konzeptbilder je Ansicht -> Freigabe -> 3D-Modell -> im Spiel
  const R4_STAGE = { wunsch: [T('Wunsch'), ''], konzept: [T('Konzept'), 'cy'], freigabe: [T('Zur Freigabe'), 'warn'], freigegeben: [T('Freigegeben'), 'good'],
    modell_arbeit: [T('3D in Arbeit'), 'cy'], modell_da: [T('3D da'), 'good'], im_spiel: [T('Im Spiel'), 'good'] };
  const R4_VIEW = { vorne: T('vorne'), seitlich: T('seitlich'), hinten: T('hinten'), oben: T('oben'), dreiviertel: T('3/4-Ansicht') };
  const r4Stage = (s) => badge((R4_STAGE[s] || [s])[0], (R4_STAGE[s] || ['', ''])[1]);
  function r4Wish(d) {
    const name = h('input', { type: 'text', maxlength: 120, placeholder: T('z. B. Schmiedeamboss') });
    const desc = h('textarea', { rows: 5, maxlength: 4000, placeholder: T('Was soll es sein? Grösse, Material, Stimmung, wofür im Spiel …') });
    const cat = h('input', { type: 'text', maxlength: 60, value: T('Requisite') });
    const welt = d.welt && d.welt.length ? select([['', T('– kein Bezug –')]].concat(d.welt.map((w) => [String(w.id), w.title])), '') : null;
    const views = d.ansichten.map((v) => h('label', { class: 'r4-chk' }, h('input', { type: 'checkbox', value: v, checked: d.vorwahl.includes(v) || null }), h('span', {}, R4_VIEW[v] || v)));
    const ui = gwhDialog(T('Neues Asset wünschen'), [
      h('p', { class: 'muted' }, T('Beschreibe, was du brauchst. Ein Grafik-Agent erzeugt dazu Konzeptbilder von allen gewählten Seiten. Du schaust sie an und gibst frei oder sagst, was sich ändern soll.')),
      h('div', { class: 'gw-grid' }, field(T('Name'), name), field(T('Kategorie'), cat), welt ? field(T('Bezug im Weltdossier (Rasse, Ort …)'), welt) : null),
      field(T('Beschreibung'), desc),
      h('fieldset', { class: 'r4-views' }, h('legend', {}, T('Ansichten')), views)], {
      foot: [btn(T('Wunsch abschicken'), () => run(async () => {
        const ans = views.map((l) => l.querySelector('input')).filter((i) => i.checked).map((i) => i.value);
        const r = await api('POST', 'assets/werkstatt', { name: name.value.trim(), beschreibung: desc.value.trim(), category: cat.value.trim(), ansichten: ans, welt: welt && welt.value ? +welt.value : null });
        ui.close(); toast(T('Wunsch erfasst – der Auftrag für die Konzeptbilder ist angelegt.')); go('#/assets/werkstatt/' + r.id);
      }), 'primary'), btn(T('Abbrechen'), () => ui.close())] });
    name.focus();
  }
  function r4WsSettings(d, reload) {
    const s = d.einstellungen || {};
    const dienst = h('input', { type: 'text', maxlength: 40, value: s.dienst || '', placeholder: T('z. B. Higgsfield, Meshy, von Hand in Blender') });
    const hinweis = h('textarea', { rows: 3, maxlength: 400 }, s.hinweis || '');
    const rolle = h('input', { type: 'text', maxlength: 30, value: s.rolle || 'grafik' });
    const er = h('input', { type: 'text', maxlength: 30, value: s.engine_rolle || 'entwickler' });
    const ui = gwhDialog(T('Werkstatt einstellen'), [
      h('p', { class: 'muted small' }, T('Das Portal ruft selbst keinen Dienst auf. Der Name und der Hinweis stehen im Auftrag «3D-Modell erzeugen»; der Agent oder Mensch dieser Rolle bedient den Dienst mit eigenem Konto.')),
      h('div', { class: 'gw-grid' }, field(T('3D-Dienst'), dienst), field(T('Rolle für 3D-Aufträge'), rolle), field(T('Rolle für «Ins Spiel»'), er)), field(T('Hinweis für den Auftrag'), hinweis)], {
      foot: [btn(T('Speichern'), () => run(async () => { await api('PATCH', 'assets/werkstatt/einstellungen', { dienst: dienst.value, hinweis: hinweis.value, rolle: rolle.value, engine_rolle: er.value }); ui.close(); reload(); }, T('Gespeichert.')), 'primary'),
        btn(T('Abbrechen'), () => ui.close())] });
  }
  async function r4Werkstatt(main, parts) {
    const d = await api('GET', 'assets/werkstatt');
    const reload = () => r4Werkstatt(main, parts);
    if (parts[0]) {
      const it = (await api('GET', 'assets/werkstatt/' + encodeURIComponent(parts[0]))).item;
      const decide = (what, needNote) => {
        if (!needNote && what !== 'freigeben') return run(async () => { await api('POST', 'assets/werkstatt/' + it.id + '/entscheid', { entscheid: what }); reload(); }, T('Gespeichert.'));
        const note = h('textarea', { rows: 4, maxlength: 2000, placeholder: needNote ? T('Was soll anders werden? z. B. «Griff länger, Metall dunkler»') : T('Kommentar (optional)') });
        const ui = gwhDialog(needNote ? T('Ändern lassen') : T('Konzept freigeben'), [
          h('p', { class: 'muted' }, needNote ? T('Daraus entsteht ein neuer Auftrag für Konzeptbilder mit deinem Kommentar.') : T('Die Bilder werden freigegeben und der Auftrag «3D-Modell erzeugen» geht an die eingestellte Rolle.')), note], {
          foot: [btn(needNote ? T('Ändern lassen') : T('Freigeben'), () => run(async () => {
            if (needNote && note.value.trim().length < 3) throw new Error(T('Bitte kurz sagen, was sich ändern soll.'));
            await api('POST', 'assets/werkstatt/' + it.id + '/entscheid', { entscheid: what, kommentar: note.value.trim() }); ui.close(); reload();
          }, T('Gespeichert.')), 'primary'), btn(T('Abbrechen'), () => ui.close())] });
        note.focus();
      };
      const can2 = canWrite('assets');
      const views = h('div', { class: 'r4-ws-views' }, it.ansichten.map((v) => { const b = it.bilder[v];
        return h('figure', { class: 'r4-ws-view' + (b ? '' : ' empty') }, b ? h('a', { href: b.url, target: '_blank', rel: 'noopener' }, h('img', { src: b.url, alt: R4_VIEW[v] || v, loading: 'lazy' })) : h('div', { class: 'r4-ws-ph' }, T('noch kein Bild')),
          h('figcaption', {}, h('b', {}, R4_VIEW[v] || v), b ? [' ', badge(GWA_STATUS[b.status] ? GWA_STATUS[b.status][0] : b.status, GWA_STATUS[b.status] ? GWA_STATUS[b.status][1] : '')] : null)); }));
      const stagesBar = h('ol', { class: 'r4-ws-bar' }, d.stufen.map((s) => h('li', { class: s === it.stufe ? 'cur' : d.stufen.indexOf(s) < d.stufen.indexOf(it.stufe) ? 'ok' : '' }, (R4_STAGE[s] || [s])[0])));
      gwhPut(clear(main), 
        header(it.name, T('Werkstatt · ') + it.category + ' · ' + fmtDate(it.created_at), btn(T('← Werkstatt'), () => go('#/assets/werkstatt'))),
        stagesBar,
        h('div', { class: 'card flat stack' }, h('div', { class: 'row' }, h('h2', { class: 'grow' }, T('Konzeptbilder')), r4Stage(it.stufe)), views,
          can2 ? h('div', { class: 'row' },
            ['konzept', 'freigabe'].includes(it.stufe) ? btn(T('Freigeben …'), () => decide('freigeben'), 'primary') : null,
            ['konzept', 'freigabe', 'freigegeben', 'modell_arbeit'].includes(it.stufe) ? btn(T('Ändern …'), () => decide('aendern', true)) : null,
            it.stufe === 'modell_da' ? btn(T('Ins Spiel bringen'), () => decide('insspiel')) : null,
            ['modell_da'].includes(it.stufe) ? btn(T('Ist im Spiel'), () => decide('imspiel'), 'ghost') : null) : null),
        it.modelle.length ? h('div', { class: 'card flat stack' }, h('h2', {}, T('3D-Modelle')), h('ul', { class: 'gwh-list' }, it.modelle.map((m) => h('li', {},
          h('div', { class: 'grow' }, h('a', { href: m.url }, m.filename), h('div', { class: 'muted small' }, T('Fassung ') + m.no + ' · ' + fmtSize(m.size))))))) : null,
        h('div', { class: 'gwh-two' },
          h('section', { class: 'card flat stack' }, h('h2', {}, T('Wunsch')), h('p', { class: 'r4-pre' }, it.beschreibung), it.welt ? h('p', { class: 'muted small' }, T('Bezug: '), h('a', { href: '#/welt' }, it.welt.title)) : null),
          h('section', { class: 'card flat stack' }, h('h2', {}, T('Aufträge und Verlauf')),
            h('ul', { class: 'gwh-list' }, it.auftraege.map((j) => h('li', {}, h('a', { href: '#/auftraege/' + j.id }, '#' + j.id + ' ' + j.title), ' ', badge(j.status)))),
            h('ul', { class: 'muted small r4-log' }, it.verlauf.slice().reverse().map((v) => h('li', {}, fmtDate(v.at) + ' · ' + v.von + ': ' + v.text))))));
      return;
    }
    const cols = d.stufen.map((s) => [s, d.items.filter((x) => x.stufe === s)]);
    const s = d.einstellungen || {};
    gwhPut(clear(main), 
      header(T('Asset-Werkstatt'), T('Vom Wunsch zum Modell im Spiel: Konzeptbilder von allen Seiten, Freigabe, dann das 3D-Modell.'),
        h('a', { class: 'btn', href: '#/assets' }, T('← Alle Assets')),
        d.admin ? btn(T('Einstellungen'), () => r4WsSettings(d, reload)) : null,
        canWrite('assets') ? btn(T('Neues Asset wünschen'), () => r4Wish(d), 'primary') : null),
      h('p', { class: 'muted small' }, T('3D-Dienst: ') + (s.dienst || T('noch nicht eingestellt')) + T(' · 3D-Aufträge an die Rolle ') + (s.rolle || 'grafik')),
      d.items.length ? h('div', { class: 'r4-ws-board' }, cols.map(([st, list]) => h('section', { class: 'r4-ws-col' },
        h('h3', {}, (R4_STAGE[st] || [st])[0], h('em', {}, String(list.length))),
        list.map((x) => { const img = x.ansichten.map((v) => x.bilder[v]).find(Boolean);
          return h('a', { class: 'r4-ws-card', href: '#/assets/werkstatt/' + x.id }, img ? h('img', { src: img.url, alt: '', loading: 'lazy' }) : null,
            h('b', {}, x.name), h('small', { class: 'muted' }, x.category + ' · ' + Object.keys(x.bilder).length + '/' + x.ansichten.length + T(' Ansichten'))); }))))
        : h('div', { class: 'empty' }, T('Noch kein Wunsch. Mit «Neues Asset wünschen» beschreibst du, was du brauchst.')));
  }
  { const old = VIEWS.assets; VIEWS.assets = async (main, parts) => {
    if (parts && parts[0] === 'werkstatt') return r4Werkstatt(main, parts.slice(1));
    await old(main, parts);
    if (!main.isConnected) return;
    const r = main.querySelector('.head .row.right') || main.querySelector('.head');
    if (r) gwhPut(r, h('a', { class: 'btn', href: '#/assets/werkstatt' }, T('Werkstatt')), canWrite('assets') ? h('a', { class: 'btn primary', href: '#/assets/werkstatt', onclick: (e) => { e.preventDefault(); api('GET', 'assets/werkstatt').then(r4Wish).catch((er) => toast(er.message, true)); } }, T('Neues Asset wünschen')) : null);
  }; }
  // Seitenschublade eines Auftrags schliesst, wenn man die Seite wechselt (z. B. oben «Bug melden»).
  window.addEventListener('hashchange', () => document.querySelectorAll('dialog.gwh-drawer[open]').forEach((d) => d.close()));
  // Knopf «Auftrag erstellen» bei Bug und Idee: macht daraus einen KI-Auftrag mit Verweis (POST jobs/from).
  function r4JobFrom(kind, id) {
    if (!canWrite('auftraege') || !can(kind === 'bug' ? 'bugs' : 'ideen')) return null;
    return btn(T('Auftrag erstellen'), () => run(async () => {
      const r = await api('POST', 'jobs/from', { kind, id });
      go('#/auftraege/' + r.id);
    }, T('KI-Auftrag angelegt.')));
  }
  // <gw-runde4:lang> Sprache der Agenten-Anweisungen: Projekteinstellung agent_lang (de|en), NICHT je Benutzer –
  // sonst erzeugen zwei Leute verschiedene Dateien für dasselbe Repo. TAg() übersetzt Bausteine, die in Dateien und Aufträge für Agenten gehen.
  var R4_ALANG = null;
  var R4_DE = null;
  var R4_TA_FIX = { 'Antworte und schreibe Berichte auf Deutsch.': 'Respond and write your reports in English.' };
  var R4_PREFIX = ['Schwerpunkte: ', 'Engine des Projekts: ', 'Engine-Regeln: ', 'Genre-Regeln: '];
  function r4ALang() { return R4_ALANG || (k9Lang.current === 'en' ? 'en' : 'de'); }
  function r4Dict(to) {
    const E = window.K9_EN || {};
    if (to === 'en') return Object.assign({}, E, R4_TA_FIX);
    if (!R4_DE) {
      R4_DE = {};
      Object.keys(E).forEach((k) => { if (!Object.prototype.hasOwnProperty.call(R4_DE, E[k])) R4_DE[E[k]] = k; });
      Object.keys(R4_TA_FIX).forEach((k) => { R4_DE[R4_TA_FIX[k]] = k; });
    }
    return R4_DE;
  }
  function TAg(s) {
    if (r4ALang() !== 'en' || typeof s !== 'string') return s;
    const D = r4Dict('en');
    return Object.prototype.hasOwnProperty.call(D, s) ? D[s] : s;
  }
  // Gespeicherte, vom Generator erzeugte Texte Zeile für Zeile umstellen; Unbekanntes (eigene Punkte) bleibt, wie es ist.
  function r4Trans(text, to) {
    const D = r4Dict(to), E = r4Dict('en');
    const has = (s) => Object.prototype.hasOwnProperty.call(D, s);
    return String(text || '').split('\n').map((line) => {
      const m = /^(\s*(?:-\s+)?)(.*?)(\s*)$/.exec(line);
      const pre = m[1], body = m[2], post = m[3];
      if (!body || /^<!--/.test(body)) return line;
      if (has(body)) return pre + D[body] + post;
      for (const p of R4_PREFIX) {
        const src = to === 'en' ? p : E[p], dst = to === 'en' ? E[p] : p;
        if (!src || !dst || !body.startsWith(src)) continue;
        let rest = body.slice(src.length);
        const dot = /\.$/.test(rest) && !has(rest) ? '.' : '';
        if (dot) rest = rest.slice(0, -1);
        const parts = rest.split(', '), out = [];
        for (let i = 0; i < parts.length;) {
          let j = parts.length;
          for (; j > i; j--) { if (has(parts.slice(i, j).join(', '))) break; }
          if (j > i) { out.push(D[parts.slice(i, j).join(', ')]); i = j; } else { out.push(parts[i]); i++; }
        }
        return pre + dst + out.join(', ') + dot + post;
      }
      return line;
    }).join('\n');
  }
  function r4LangInit(d) {
    if (!d) return;
    if (d.agent_lang === 'de' || d.agent_lang === 'en') { R4_ALANG = d.agent_lang; return; }
    if (d.agent_lang === '' && isAdmin()) {  // noch nicht gewählt: Vorgabe ist die Sprache des Admins, der das Projekt einrichtet
      const l = k9Lang.current === 'en' ? 'en' : 'de';
      R4_ALANG = l;
      api('PATCH', 'agents/settings', { agent_lang: l }).catch(() => {});
    }
  }
  async function r4SetALang(lang) {
    await api('PATCH', 'agents/settings', { agent_lang: lang });
    R4_ALANG = lang;
    const d = await api('GET', 'agents');
    let n = 0;
    const rules = r4Trans(d.rules || '', lang);
    if (rules !== (d.rules || '')) { await api('PATCH', 'agents/settings', { rules }); n++; }
    for (const a of gwReal(d.agents)) {
      if (!a.can_edit) continue;
      const t = r4Trans(a.instructions || '', lang);
      if (t !== (a.instructions || '')) { await api('PATCH', 'agents/' + a.id, { instructions: t }); n++; }
    }
    return n;
  }
  function r4LangField(onChanged) {
    const s = select([['de', 'Deutsch'], ['en', 'English']], r4ALang());
    s.classList.add('r4-alang');
    if (!isAdmin()) s.disabled = true;
    s.addEventListener('change', () => run(async () => { await r4SetALang(s.value); if (onChanged) onChanged(s.value); },
      T('Gespeichert. Erzeugte Texte sind umgestellt; eigene Punkte bleiben, wie sie geschrieben wurden.')));
    return field(T('Sprache der Agenten-Anweisungen'), s, isAdmin()
      ? T('Gilt für das ganze Projekt, nicht je Benutzer: CLAUDE.md, AGENTS.md, Rollen, Regeln und Aufträge an Agenten. Eigene Punkte werden nicht übersetzt.')
      : T('Gilt für das ganze Projekt; ändern kann sie ein Admin.'));
  }
  // Hinweis in der Vorschau: Zeilen in einer anderen Sprache (eigene Punkte, Projektwissen) – werden nicht automatisch übersetzt.
  function r4ForeignNote(f) {
    const xs = (f && f.foreign) || [];
    if (!xs.length) return null;
    return h('div', { class: 'note small r4-foreign' }, h('b', {}, xs.length + (xs.length === 1 ? T(' Zeile weicht von der Sprache der Anweisungen ab') : T(' Zeilen weichen von der Sprache der Anweisungen ab'))),
      ' (' + (f.lang === 'en' ? 'English' : 'Deutsch') + '). ', T('Eigene Punkte und Projektwissen werden nicht automatisch übersetzt; bei Bedarf selbst anpassen.'),
      h('ul', {}, xs.slice(0, 8).map((x) => h('li', {}, x.length > 140 ? x.slice(0, 140) + ' …' : x))));
  }
  // </gw-runde4:lang>
  // </gw-runde4>
  // <gw-sperren> ------------------------------------------------------------ Sperren & Zuständigkeiten
  // Geteilte Mittel (Editor, Paketbau, Blender, 3D-Bestellungen): wer sie gerade benutzt, seit wann. Nichts wird technisch gesperrt;
  // Agenten und Sitzungen fragen hier (oder mit «gildwerk.py sperre …»), bevor sie loslegen. Dazu: welcher Bereich wem gehört.
  let lkTimer = null;
  async function locksView(main) {
    const route = location.hash;
    const me = state.user ? state.user.display_name : '';
    const admin = !!(state.user && state.user.role === 'admin');
    const lockBox = h('div', { class: 'card' }, h('p', { class: 'muted small' }, T('Lädt …')));
    const ownBox = h('div', { class: 'card' });
    const howBox = h('details', { class: 'card tr-how' }, h('summary', {}, T('So benutzen es Agenten und Sitzungen')),
      h('p', { class: 'small' }, T('Mit der Chef-CLI (Schlüssel wie bei den KI-Aufträgen):')),
      h('pre', { class: 'tr-code' }, 'python gildwerk.py sperre zeigen\npython gildwerk.py sperre nehmen editor --notiz "Level Wald bauen" --pfade Content/Maps\npython gildwerk.py sperre erneuern editor\npython gildwerk.py sperre freigeben editor'),
      h('p', { class: 'small' }, T('Ist eine Sperre belegt, endet «nehmen» mit Fehlercode 1 und nennt Inhaber und Alter. Ohne Erneuern läuft eine Sperre nach 120 Minuten ab und darf dann übernommen werden. Schnittstelle: GET locks, POST locks/<name> (notiz, pfade, minuten), DELETE locks/<name>.')),
      h('p', { class: 'small' }, T('Die Zuständigkeiten und diese Regeln stehen auch in den Anweisungsdateien (CLAUDE.md, AGENTS.md) unter «Parallele Sitzungen».')),
      h('p', { class: 'small' }, T('Zusätzlich für Claude Code: diese Vorlage im Spielprojekt unter .claude/settings.json speichern. Sie blockiert die gefährlichsten git-Befehle, die fremde Arbeit verwerfen.')),
      h('pre', { class: 'tr-code' }, JSON.stringify({ permissions: { deny: ['Bash(git reset --hard:*)', 'Bash(git clean:*)', 'Bash(git checkout -- .:*)', 'Bash(git restore .:*)', 'Bash(git push --force:*)', 'Bash(git push -f:*)'] } }, null, 2)),
      h('p', { class: 'small muted' }, T('Ehrlich gesagt: Das fängt nur genau diese Schreibweisen ab. Umwege (andere Reihenfolge der Optionen, Skripte, PowerShell, andere Werkzeuge) erkennt es nicht. Die Regeln und die Sperren bleiben deshalb nötig; Sperren sind Absprachen, keine technische Sperre.')));
    cxPut(main, header(T('Sperren & Zuständigkeiten'), T('Damit parallele Sitzungen und Agenten sich nicht in die Quere kommen: wer gerade Editor, Paketbau, Blender oder 3D-Bestellungen benutzt, und wem welcher Bereich gehört.'),
      h('a', { class: 'btn', href: '#/braingraph' }, T('Braingraph'))), lockBox, ownBox, howBox);
    let ownersDrawn = false;
    const draw = (d) => {
      const custom = h('input', { type: 'text', maxlength: 40, placeholder: T('eigene Sperre, z. B. server') });
      const act = (name, how) => run(async () => {
        if (how === 'free') await api('DELETE', 'locks/' + encodeURIComponent(name));
        else await api('POST', 'locks/' + encodeURIComponent(name), { notiz: '' });
        tick();
      }, how === 'free' ? T('Sperre freigegeben.') : how === 'renew' ? T('Erneuert.') : T('Sperre genommen.'));
      const rowsEl = d.locks.map((l) => {
        const mine = l.holder && l.holder.toLowerCase() === me.toLowerCase();
        const st = !l.holder ? h('span', { class: 'lk-st free' }, T('frei'))
          : h('span', { class: 'lk-st ' + (l.expired ? 'old' : 'busy') }, (l.expired ? T('abgelaufen: ') : T('belegt: ')) + l.holder,
            h('small', {}, T(' seit  ') + l.age_min + T(' Min. · erneuert vor ') + l.beat_min + T(' Min.')));
        const btns = !l.holder || l.expired ? [btn(l.expired ? T('Übernehmen') : T('Nehmen'), () => act(l.name, 'take'), 'small')]
          : mine ? [btn(T('Erneuern'), () => act(l.name, 'renew'), 'small'), btn(T('Sperre freigeben'), () => act(l.name, 'free'), 'small primary')]
          : admin ? [btn(T('Lösen (Admin)'), () => { if (confirm(T('Fremde Sperre lösen? Nur wenn sicher niemand mehr damit arbeitet.'))) act(l.name, 'free'); }, 'small ghost')] : [];
        if (l.holder && l.expired && (mine || admin)) btns.push(btn(T('Sperre freigeben'), () => act(l.name, 'free'), 'small ghost'));
        return h('div', { class: 'lk-row' + (l.holder && !l.expired ? ' on' : '') },
          h('div', { class: 'lk-name' }, h('b', {}, l.name), l.desc ? h('small', { class: 'muted' }, T(l.desc)) : null),
          h('div', { class: 'lk-what' }, st, l.note ? h('small', { class: 'muted' }, l.note) : null, (l.paths || []).length ? h('small', { class: 'muted mono' }, l.paths.join(' · ')) : null),
          h('div', { class: 'row right' }, btns));
      });
      cxPut(lockBox, h('h2', {}, T('Aktuelle Sperren')), h('p', { class: 'muted small csub' }, T('Vor dem Benutzen nehmen, danach freigeben. Wer länger braucht, erneuert.')),
        h('div', { class: 'lk-list' }, rowsEl),
        h('div', { class: 'row', style: 'margin-top:10px' }, custom, btn(T('Nehmen'), () => { const n = custom.value.trim().toLowerCase(); if (n) act(n, 'take'); }, 'small')));
      if (ownersDrawn) return;
      ownersDrawn = true;
      const list = (d.owners || []).map((o) => ({ ...o }));
      const body = h('div', { class: 'lk-owners' });
      const paint = () => {
        clear(body);
        if (!list.length) body.append(h('p', { class: 'muted small' }, admin ? T('Noch keine Bereiche. «Bereich hinzufügen» und zum Beispiel «Content/Maps → Sitzung Level-Bau» eintragen.') : T('Noch keine Bereiche eingetragen.')));
        list.forEach((o, i) => {
          if (!admin) { body.append(h('div', { class: 'lk-own ro' }, h('span', { class: 'mono' }, o.bereich), h('span', {}, '→ ', h('b', {}, o.wer || T('offen'))), o.geteilt ? h('span', { class: 'pill' }, T('geteilt')) : null)); return; }
          const b = h('input', { type: 'text', value: o.bereich, maxlength: 200, placeholder: T('Ordner oder Datei'), oninput: (e) => { o.bereich = e.target.value; } });
          const w = h('input', { type: 'text', value: o.wer, maxlength: 80, placeholder: T('Sitzung, Agent oder Person'), oninput: (e) => { o.wer = e.target.value; } });
          const g = h('input', { type: 'checkbox', checked: o.geteilt ? true : null, onchange: (e) => { o.geteilt = e.target.checked; } });
          body.append(h('div', { class: 'lk-own' }, b, w, h('label', { class: 'check small' }, g, T('geteilt')), btn('✕', () => { list.splice(i, 1); paint(); }, 'ghost small')));
        });
      };
      paint();
      cxPut(ownBox, h('h2', {}, T('Zuständigkeiten')),
        h('p', { class: 'muted small csub' }, T('Welcher Ordner oder welche Datei gehört welcher Sitzung. «Geteilt» heisst: mehrere ändern sie – vor dem Schreiben neu lesen, nur eigene Stellen ändern.')),
        body, admin ? h('div', { class: 'row', style: 'margin-top:10px' }, btn(T('Bereich hinzufügen'), () => { list.push({ bereich: '', wer: '', geteilt: false }); paint(); }, 'small'),
          btn(T('Speichern'), () => run(() => api('POST', 'locks-owners', { items: list }), T('Zuständigkeiten gespeichert.')), 'small primary')) : null);
    };
    clearInterval(lkTimer);
    const tick = async () => {
      if (location.hash !== route || !document.body.contains(lockBox)) { clearInterval(lkTimer); return; }
      if (document.visibilityState !== 'visible') return;
      try { draw(await api('GET', 'locks')); } catch (e) { cxPut(lockBox, h('div', { class: 'error' }, e.message)); }
    };
    tick();
    lkTimer = setInterval(tick, 15000);
  }
  VIEWS.sperren = locksView;
  NAV_MORE[0][1].push(['sperren', T('Sperren & Zuständigkeiten'), 'lock']);

  // <gw-braingraph> ------------------------------------------------------------ Braingraph
  // Wer arbeitet mit wem, wer gibt wem was. Jede Person, jeder Agent und jedes Projekt ist eine Wolke aus Partikeln; Ströme aus
  // Partikeln fliessen in Richtung «gibt → bekommt» (Aufträge, Ergebnisse, Bugs, Antworten, Erwähnungen, Übergaben). In der Mitte
  // das Projekt selbst als atmender Kern – die Entität. Sie kann sprechen (Sprachausgabe des Browsers, nur auf Knopfdruck).
  Object.assign(ICONS, { brain: 'M9.5 3.5A3 3 0 0 0 6.6 6 3 3 0 0 0 4 9.6a3 3 0 0 0 .8 4.9A3 3 0 0 0 7 19a3 3 0 0 0 5 1V5.2a3 3 0 0 0-2.5-1.7zM14.5 3.5A3 3 0 0 1 17.4 6 3 3 0 0 1 20 9.6a3 3 0 0 1-.8 4.9A3 3 0 0 1 17 19a3 3 0 0 1-5 1M12 9h-2.5M12 14H9.5M12 9h2.5M12 14h2.5' });
  let bgStop = null, bgEnt = null;
  const BG_EN = () => !!(window.k9Lang && k9Lang.current === 'en');
  const BG_WHAT = { 'führt': T('führt'), 'Aufträge': T('Aufträge'), 'Ergebnisse': T('Ergebnisse'), 'Bugs': T('Bugs'), 'Ideen': T('Ideen'), 'Antworten': T('Antworten'),
    'Erwähnungen': T('Erwähnungen'), 'Übergaben': T('Übergaben'), 'Testberichte': T('Testberichte'), 'Changelog': T('Changelog'), 'arbeitet mit': T('arbeitet mit') };
  async function braingraphView(main) {
    if (bgStop) bgStop();
    const route = location.hash;
    let days = +(localStorage.getItem('gw-bg-tage') || 30) || 30;
    const show = { mensch: true, agent: true, bereich: true, projekt: true };
    const canvas = h('canvas', { class: 'bg-canvas', 'aria-label': T('Braingraph: wer mit wem arbeitet') });
    const tip = h('div', { class: 'bg-tip' });
    const panel = h('div', { class: 'bg-panel' });
    const stage = h('div', { class: 'bg-stage' }, canvas, tip);
    const sel = h('select', { 'aria-label': T('Zeitraum'), onchange: () => { days = +sel.value; localStorage.setItem('gw-bg-tage', days); load(); } },
      [[7, T('7 Tage')], [30, T('30 Tage')], [90, T('90 Tage')], [365, T('1 Jahr')]].map(([v, l]) => h('option', { value: v, selected: v === days ? true : null }, l)));
    const chip = (k, label) => { const b = h('button', { type: 'button', class: 'bg-chip on bg-' + k, onclick: () => { show[k] = !show[k]; b.classList.toggle('on', show[k]); } }, h('i'), label); return b; };
    const canTalk = 'speechSynthesis' in window;
    const S = { nodes: [], edges: [], byId: new Map(), w: 0, h: 0, dpr: 1, t: 0, hover: null, hoverEdge: null, sel: null, mouse: { x: -1e4, y: -1e4 }, drag: null, talk: 0, speaking: false, dust: [], data: null, raf: 0, timer: 0 };
    const voiceBtn = h('button', { type: 'button', class: 'btn bg-voice', disabled: canTalk ? null : true, title: canTalk ? T('Die Entität erzählt, was gerade fliesst') : T('Dieser Browser hat keine Sprachausgabe'),
      onclick: () => (S.speaking ? hush() : speak()) }, icon('chat'), h('span', {}, T('Stimme')));
    clear(main).append(header(T('Braingraph'), T('Wer mit wem arbeitet und wer wem was gibt – Menschen, Agenten, Bereiche wie Bugs oder Story und Projekte. Die Partikel fliessen in Richtung: gibt → bekommt.'), voiceBtn),
      h('div', { class: 'bg-bar' }, sel, chip('mensch', T('Menschen')), chip('agent', T('Agenten')), chip('bereich', T('Bereiche')), chip('projekt', T('Projekte')),
        h('span', { class: 'muted small bg-hint' }, T('Antippen für Einzelheiten · ziehen zum Verschieben · Kern antippen zum Sprechen'))),
      h('div', { class: 'bg-wrap' }, stage, panel));

    const light = document.documentElement.getAttribute('data-theme') === 'light';
    // Farben aus dem Thema lesen (auch color-mix): Probe-Element, berechnete Farbe als rgb() oder color(srgb …)
    const probe = h('i', { style: 'position:absolute;opacity:0;pointer-events:none' });
    document.body.append(probe);
    const tone = (v, d) => {
      probe.style.color = ''; probe.style.color = 'var(' + v + ')';
      const c = getComputedStyle(probe).color, n = (c.match(/[\d.]+/g) || []).map(Number);
      if (/^color\(srgb/.test(c) && n.length >= 3) return n.slice(0, 3).map((x) => Math.round(x * 255));
      return /^rgb/.test(c) && n.length >= 3 ? n.slice(0, 3) : d;
    };
    const COL = { mensch: tone('--accent', [125, 255, 154]), agent: light ? [31, 111, 209] : [115, 199, 255], projekt: light ? [183, 121, 31] : [242, 184, 75], bereich: light ? [124, 77, 201] : [196, 150, 255] };
    const TXT = tone('--text', light ? [29, 35, 43] : [238, 240, 236]), MID = tone('--mid', [142, 151, 163]);
    probe.remove();
    const font = getComputedStyle(document.body).fontFamily || 'sans-serif';
    const calm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const ctx = canvas.getContext('2d');
    const rnd = (a, b) => a + Math.random() * (b - a);
    const rgba = (c, a) => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + Math.max(0, Math.min(1, a)).toFixed(3) + ')';
    const mix = (a, b, u) => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * u));
    const vis = (n) => n.here || show[n.kind];
    const what = (w) => BG_WHAT[w] || T(w);
    const radius = (n) => n.here ? 80 : n.kind === 'bereich' ? 13 + Math.min(13, Math.sqrt(n.weight || 0) * 1.8) : n.kind === 'projekt' ? 24 + Math.min(14, Math.sqrt(n.weight || 0) * 1.6) : 11 + Math.min(17, Math.sqrt(n.weight || 0) * 2.4);
    const partCount = (n) => n.here ? (calm ? 260 : 520) : n.kind === 'projekt' ? 110 : Math.round(28 + Math.min(80, (n.weight || 0) * 3));
    const parts = (n) => Array.from({ length: partCount(n) }, () => ({ a: rnd(0, 6.283), z: rnd(-1, 1), sp: rnd(0.15, 0.6) * (Math.random() < 0.5 ? -1 : 1), rr: n.here ? 0.62 + Math.pow(Math.random(), 0.7) * 0.6 : Math.pow(Math.random(), 0.45) * 1.05, s: rnd(0.6, 1.9), ph: rnd(0, 6.283) }));
    function build(d) {
      const old = S.byId;
      S.byId = new Map();
      const cx = S.w / 2, cy = S.h / 2;
      S.nodes = d.nodes.map((n, i) => {
        const o = old.get(n.id);
        const ang = (i / Math.max(1, d.nodes.length)) * 6.283, far = n.kind === 'projekt' ? 0.42 : 0.28;
        const nd = Object.assign({}, n, o ? { x: o.x, y: o.y, vx: o.vx, vy: o.vy, parts: o.parts, seed: o.seed }
          : { x: cx + Math.cos(ang) * S.w * far * rnd(0.7, 1.1), y: cy + Math.sin(ang) * S.h * far * rnd(0.7, 1.1), vx: 0, vy: 0, seed: rnd(0, 100) });
        if (nd.kind === 'bereich') nd.label = T(n.label);
        nd.r = radius(nd);
        if (!nd.parts || Math.abs(nd.parts.length - partCount(nd)) > 12) nd.parts = parts(nd);
        if (nd.here && !o) { nd.x = cx; nd.y = cy; }
        S.byId.set(nd.id, nd);
        return nd;
      });
      S.edges = d.edges.map((e) => {
        const a = S.byId.get(e.from), b = S.byId.get(e.to);
        if (!a || !b) return null;
        const k = Math.min(6, 1 + Math.round(Math.log2(e.n + 1) * 1.2)) * (calm ? 0.5 : 1);
        return Object.assign({}, e, { what: what(e.what), a, b, flow: Array.from({ length: Math.max(1, Math.round(k)) }, () => ({ u: Math.random(), s: rnd(0.8, 1.25) })), sp: 0.00045 * (1 + Math.log(e.n + 1) * 0.2) });
      }).filter(Boolean);
      // Mehrere Ströme zwischen denselben zwei Punkten: leicht aufgefächert, eine gestapelte Beschriftung
      const grp = new Map();
      S.edges.forEach((e) => { const k = e.from + '>' + e.to; if (!grp.has(k)) grp.set(k, []); grp.get(k).push(e); });
      grp.forEach((list) => list.forEach((e, i) => { e.bend = 0.12 + i * 0.07; e.grp = i === 0 ? list : null; }));
      S.sel = (S.sel && S.byId.get(S.sel.id)) || null;
      paintPanel();
    }
    function resize() {
      const r = stage.getBoundingClientRect();
      if (!r.width) return;
      S.dpr = Math.min(2, window.devicePixelRatio || 1);
      const first = !S.w;
      S.w = r.width; S.h = r.height;
      canvas.width = Math.round(S.w * S.dpr); canvas.height = Math.round(S.h * S.dpr);
      ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
      if (!S.dust.length) S.dust = Array.from({ length: calm ? 60 : Math.round(Math.min(220, S.w * S.h / 4200)) }, () => ({ x: rnd(0, S.w), y: rnd(0, S.h), vx: rnd(-0.06, 0.06), vy: rnd(-0.06, 0.06), s: rnd(0.4, 1.4), a: rnd(0.08, 0.35) }));
      if (first && S.data) build(S.data);
    }
    // ---------- Kräfte: abstossen, Kanten ziehen, Kern in der Mitte, andere Projekte aussen
    function physics() {
      const cx = S.w / 2, cy = S.h / 2, ns = S.nodes.filter(vis);
      const core = ent ? ns.find((n) => n.here) : null;
      for (let i = 0; i < ns.length; i++) {
        const a = ns[i];
        for (let j = i + 1; j < ns.length; j++) {
          const b = ns[j];
          let dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy;
          if (d2 < 1) { dx = rnd(-1, 1); dy = rnd(-1, 1); d2 = 1; }
          const d = Math.sqrt(d2), min = a.r + b.r + 34, f = (2400 / d2) + (d < min ? (min - d) * 0.05 : 0);
          const fx = dx / d * f, fy = dy / d * f;
          a.vx -= fx; a.vy -= fy; b.vx += fx; b.vy += fy;
        }
      }
      S.edges.forEach((e) => {
        if (!vis(e.a) || !vis(e.b)) return;
        const dx = e.b.x - e.a.x, dy = e.b.y - e.a.y, d = Math.hypot(dx, dy) || 1;
        const rest = e.a.r + e.b.r + Math.min(S.w, S.h) * 0.16, f = (d - rest) * 0.0016 * Math.min(2.5, 1 + Math.log(e.n + 1) * 0.4);
        e.a.vx += dx / d * f; e.a.vy += dy / d * f; e.b.vx -= dx / d * f; e.b.vy -= dy / d * f;
      });
      ns.forEach((n) => {
        if (n === S.drag) return;
        if (n.here) { n.vx += (cx - n.x) * 0.02; n.vy += (cy - n.y) * 0.02; }
        else if (core) {
          // Kopf der Entität über dem Kern freihalten
          const hx = n.x - core.x, hy = n.y - (core.y - core.r * 0.95), hd = Math.hypot(hx, hy) || 1, need = core.r * 0.95 + n.r + 14;
          if (hd < need) { n.vx += hx / hd * (need - hd) * 0.06; n.vy += hy / hd * (need - hd) * 0.06; }
        }
        else { const g = n.kind === 'projekt' ? 0.0007 : n.kind === 'bereich' ? 0.003 : n.still ? 0.0009 : 0.0022; n.vx += (cx - n.x) * g; n.vy += (cy - n.y) * g; }
        n.vx *= 0.84; n.vy *= 0.84;
        const v = Math.hypot(n.vx, n.vy); if (v > 6) { n.vx *= 6 / v; n.vy *= 6 / v; }
        const mx = Math.max(n.r, 48) + 8; n.x = Math.max(mx, Math.min(S.w - mx, n.x + n.vx)); n.y = Math.max(n.r + 18, Math.min(S.h - n.r - 40, n.y + n.vy));
      });
    }
    const ctrl = (e) => { const mx = (e.a.x + e.b.x) / 2, my = (e.a.y + e.b.y) / 2, dx = e.b.x - e.a.x, dy = e.b.y - e.a.y; const k = e.bend || 0.16; return [mx - dy * k, my + dx * k]; };
    const bez = (e, c, u) => { const v = 1 - u; return [v * v * e.a.x + 2 * v * u * c[0] + u * u * e.b.x, v * v * e.a.y + 2 * v * u * c[1] + u * u * e.b.y]; };
    const linked = (n) => !S.sel || n === S.sel || S.edges.some((e) => (e.a === S.sel && e.b === n) || (e.b === S.sel && e.a === n));
    // ---------- Zeichnen
    function frame() {
      S.raf = 0;
      if (location.hash !== route || !document.body.contains(canvas)) { stop(); return; }
      S.raf = requestAnimationFrame(frame);
      if (document.visibilityState !== 'visible' || !S.w) return;
      S.t += calm ? 0.006 : 0.016;
      S.talk *= 0.9;
      if (S.speaking) S.talk = Math.max(S.talk, 0.35 + 0.25 * Math.sin(S.t * 22) * Math.sin(S.t * 7.3));
      physics();
      entity();
      ctx.clearRect(0, 0, S.w, S.h);
      const glow = light ? 'source-over' : 'lighter';
      ctx.globalCompositeOperation = glow;
      // Staub im Hintergrund, weicht dem Zeiger aus
      S.dust.forEach((p) => {
        const dx = p.x - S.mouse.x, dy = p.y - S.mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 9000) { p.vx += dx / 900; p.vy += dy / 900; }
        p.vx = p.vx * 0.98 + rnd(-0.01, 0.01); p.vy = p.vy * 0.98 + rnd(-0.01, 0.01);
        p.x = (p.x + p.vx + S.w) % S.w; p.y = (p.y + p.vy + S.h) % S.h;
        ctx.fillStyle = rgba(MID, p.a * (light ? 0.8 : 0.6)); ctx.fillRect(p.x, p.y, p.s, p.s);
      });
      // Ströme (Beschriftungen kommen zuletzt, über alles)
      const labels = [];
      S.edges.forEach((e) => {
        if (!vis(e.a) || !vis(e.b)) return;
        const on = S.hoverEdge === e || (S.sel && (e.a === S.sel || e.b === S.sel)) || (S.hover && (e.a === S.hover || e.b === S.hover));
        const dim = S.sel && !on ? 0.18 : 1;
        const c = ctrl(e), ca = COL[e.a.kind], cb = COL[e.b.kind];
        ctx.beginPath(); ctx.moveTo(e.a.x, e.a.y); ctx.quadraticCurveTo(c[0], c[1], e.b.x, e.b.y);
        ctx.strokeStyle = rgba(mix(ca, cb, 0.5), (on ? 0.28 : 0.07) * dim); ctx.lineWidth = on ? 1.4 : 1; ctx.stroke();
        e.flow.forEach((f) => {
          f.u += e.sp * f.s * (on ? 1.3 : 1) * (calm ? 0.5 : 1);
          if (f.u > 1 && e.b.here) feed();
          if (f.u > 1) f.u -= 1;
          const p = bez(e, c, f.u), fade = Math.sin(f.u * Math.PI);
          ctx.fillStyle = rgba(mix(ca, cb, f.u), (0.2 + 0.45 * fade) * dim * (on ? 1 : 0.6));
          ctx.beginPath(); ctx.arc(p[0], p[1], (on ? 1.9 : 1.3) * (0.6 + fade * 0.5), 0, 6.283); ctx.fill();
        });
        // Pfeil kurz vor dem Ziel zeigt die Richtung
        const len = Math.hypot(e.b.x - e.a.x, e.b.y - e.a.y) || 1, u2 = Math.max(0.5, 1 - (e.b.r + 10) / len), p2 = bez(e, c, u2), p1 = bez(e, c, u2 - 0.03);
        ctx.save(); ctx.translate(p2[0], p2[1]); ctx.rotate(Math.atan2(p2[1] - p1[1], p2[0] - p1[0]));
        ctx.fillStyle = rgba(cb, (on ? 0.85 : 0.35) * dim);
        ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(-4, -3.2); ctx.lineTo(-4, 3.2); ctx.closePath(); ctx.fill(); ctx.restore();
        if (on && e.grp) labels.push([bez(e, c, 0.5), e.grp.map((x) => x.what + ' · ' + x.n), dim]);
      });
      // Wolken
      const many = S.nodes.length > 36;
      S.nodes.forEach((n) => {
        if (!vis(n)) return;
        const col = COL[n.kind], dim = linked(n) ? 1 : 0.22, hov = S.hover === n || S.sel === n;
        const breath = n.here ? 1 + S.talk * 0.12 : 1 + Math.sin(S.t * 1.2 + n.seed) * 0.03;
        const R = n.r * breath * (hov ? 1.08 : 1), halo = R * (n.here ? 2.4 : 1.9), fade = n.paused ? 0.4 : 1;
        const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, halo);
        g.addColorStop(0, rgba(col, (n.here ? 0.18 + S.talk * 0.2 : n.online ? 0.2 : 0.11) * dim * fade));
        g.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(n.x, n.y, halo, 0, 6.283); ctx.fill();
        const spin = S.t * (n.here ? 0.22 : 0.45);
        n.parts.forEach((p) => {
          const th = p.a + spin * p.sp, sq = Math.sqrt(1 - p.z * p.z);
          const wob = n.here ? 1 + S.talk * Math.sin(p.ph * 3 + S.t * 9) * 0.1 : 1 + Math.sin(S.t * 2 + p.ph) * 0.05;
          const x = n.x + Math.cos(th) * sq * R * p.rr * wob, y = n.y + p.z * R * p.rr * 0.92 * wob;
          const depth = (Math.sin(th) * sq + 1) / 2, s = p.s * (0.55 + depth * 0.7) * (n.here ? 1 : 0.9);
          ctx.fillStyle = rgba(col, (0.18 + depth * 0.75) * dim * fade);
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
        });
        if (n.role === 'admin' && n.kind === 'mensch') { ctx.strokeStyle = rgba(col, 0.45 * dim); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(n.x, n.y, R + 5, 0, 6.283); ctx.stroke(); }
        if (n.online && !n.here) {
          const pr = (S.t * 0.8 + n.seed) % 1;
          ctx.strokeStyle = rgba(col, (1 - pr) * 0.5 * dim); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(n.x, n.y, R + 4 + pr * 16, 0, 6.283); ctx.stroke();
        }
        if (!many || hov || n.here || n.kind === 'projekt' || (n.weight || 0) > 8 || (S.sel && linked(n))) {
          ctx.globalCompositeOperation = 'source-over';
          ctx.textAlign = 'center';
          ctx.font = (n.here ? '600 14px ' : '600 12px ') + font; ctx.fillStyle = rgba(TXT, 0.92 * dim);
          ctx.fillText(n.label, n.x, n.y + R + (n.here ? 22 : 16));
          const sub = n.kind === 'bereich' ? '' : n.here ? T('dieses Projekt') : (n.roles && n.roles.length ? n.roles.slice(0, 2).join(' · ') : n.kind === 'agent' ? T('Agent') : n.kind === 'projekt' ? T('Projekt') : n.kind === 'bereich' ? T('Bereich') : n.role === 'admin' ? T('Admin') : T('Mitglied'));
          ctx.font = '11px ' + font; ctx.fillStyle = rgba(MID, 0.85 * dim);
          ctx.fillText(sub, n.x, n.y + R + (n.here ? 37 : 30));
          ctx.globalCompositeOperation = glow;
        }
      });
      ctx.globalCompositeOperation = 'source-over';
      ctx.font = '600 11px ' + font; ctx.textAlign = 'center';
      labels.forEach(([m, lines, dim]) => {
        const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 14, hh = lines.length * 14 + 6, top = m[1] - hh - 4;
        ctx.fillStyle = rgba(light ? [255, 255, 255] : [10, 14, 18], 0.85 * dim); ctx.fillRect(m[0] - w / 2, top, w, hh);
        ctx.fillStyle = rgba(TXT, 0.95 * dim);
        lines.forEach((l, i) => ctx.fillText(l, m[0], top + 15 + i * 14));
      });
    }
    // ---------- Die Entität: dieselbe Figur wie unten links, hier gross im Kern. Sie starrt dem Zeiger nach, zuckt manchmal,
    // schaut weg, wenn man sie lange in Ruhe lässt, und schreckt auf, wenn man wieder kommt. Eintreffende Ströme lassen sie zittern.
    const ent = (() => {
      if (!window.WebGLRenderingContext || brand.figure === false) return null;
      if (!bgEnt) { const c = h('canvas', { class: 'bg-entity', 'aria-hidden': 'true' }); const f = k9aCreate(c); if (!f) return null; bgEnt = { c, f, size: 0 }; }
      bgEnt.size = 0;
      return bgEnt;
    })();
    if (ent) {
      stage.append(ent.c);
      requestAnimationFrame(() => ent.f.wake());
      const acc = COL.mensch.map((v) => v / 255), pale = light ? [0.07, 0.09, 0.11] : [0.8, 0.86, 0.9];
      ent.f.setInk(pale.map((b, i) => +(b * 0.7 + acc[i] * 0.3).toFixed(3)),
        { ki: COL.agent.map((v) => v / 255), load: COL.projekt.map((v) => v / 255), play: acc });
      ent.f.setState('idle');
    }
    const E = { idleSince: performance.now(), nextTwitch: performance.now() + rnd(9000, 20000), twitchUntil: 0, fed: 0, away: false };
    function feed() {
      const t = performance.now();
      if (!ent || t - E.fed < 900) return;
      E.fed = t;  // kein Wellen-Pulsieren mehr beim Ankommen
    }
    function entity() {
      if (!ent) return;
      const core = S.nodes.find((n) => n.here);
      if (!core) { ent.c.style.opacity = '0'; return; }
      const size = Math.round(Math.min(300, Math.max(170, core.r * 3.3)));
      if (size !== ent.size) { ent.size = size; ent.c.style.width = ent.c.style.height = size + 'px'; ent.f.setFrame(size, size); ent.f.wake(); }
      ent.c.style.transform = 'translate(' + Math.round(core.x - size / 2) + 'px,' + Math.round(core.y - size * 0.56) + 'px)';
      ent.c.style.opacity = linked(core) ? '0.9' : '0.3';
      const t = performance.now();
      if (!calm && t > E.nextTwitch) { E.twitchUntil = t + rnd(180, 420); E.nextTwitch = t + rnd(14000, 38000); ent.f.ripple(0.7); }
      if (t - E.idleSince > 40000 && !E.away) { E.away = true; ent.f.ptr.on = false; }  // schaut weg
      const st = t < E.twitchUntil ? 'error' : S.speaking ? 'reading' : S.hover && S.hover.here ? 'listening' : 'idle';
      ent.f.setState(st);
    }
    function stop() { if (S.raf) cancelAnimationFrame(S.raf); S.raf = 0; hush(); ro.disconnect(); clearInterval(S.timer); if (ent) { ent.f.ptr.on = false; ent.f.setState('idle'); } if (bgStop === stop) bgStop = null; }
    bgStop = stop;
    // ---------- Zeiger: zeigen, antippen, ziehen
    const at = (ev) => { const r = canvas.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
    const hit = (x, y) => { let best = null, bd = 1e9; S.nodes.forEach((n) => { if (!vis(n)) return; const d = Math.hypot(n.x - x, n.y - y); if (d < n.r + 10 && d < bd) { bd = d; best = n; } }); return best; };
    const hitEdge = (x, y) => { let best = null, bd = 9; S.edges.forEach((e) => { if (!vis(e.a) || !vis(e.b)) return; const c = ctrl(e); for (let u = 0.1; u < 0.95; u += 0.05) { const p = bez(e, c, u), d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = e; } } }); return best; };
    const place = (x, y) => { tip.style.left = Math.max(4, Math.min(S.w - 230, x + 14)) + 'px'; tip.style.top = Math.max(4, y - 10) + 'px'; tip.classList.add('on'); };
    function showTip(n, x, y) {
      const out = S.edges.filter((e) => e.a === n).reduce((s, e) => s + e.n, 0), inn = S.edges.filter((e) => e.b === n).reduce((s, e) => s + e.n, 0);
      tip.textContent = n.label + (n.online ? ' · ' + T('gerade aktiv') : '') + ' — ' + T('gibt ') + out + ' · ' + T('bekommt ') + inn;
      place(x, y);
    }
    let downAt = null, moved = false;
    canvas.addEventListener('pointerdown', (ev) => { const [x, y] = at(ev); downAt = [x, y]; moved = false; const n = hit(x, y); if (n) { S.drag = n; canvas.setPointerCapture(ev.pointerId); } });
    canvas.addEventListener('pointermove', (ev) => {
      const [x, y] = at(ev); S.mouse = { x, y };
      if (ent) {
        ent.f.ptr.x = ev.clientX; ent.f.ptr.y = ev.clientY; ent.f.ptr.on = true;
        if (E.away) { E.away = false; E.twitchUntil = performance.now() + 260; ent.f.ripple(1); }
        E.idleSince = performance.now();
      }
      if (S.drag) { if (downAt && Math.hypot(x - downAt[0], y - downAt[1]) > 4) moved = true; if (moved) { S.drag.x = x; S.drag.y = y; S.drag.vx = S.drag.vy = 0; } return; }
      S.hover = hit(x, y); S.hoverEdge = S.hover ? null : hitEdge(x, y);
      canvas.style.cursor = S.hover ? 'pointer' : 'default';
      if (S.hover) showTip(S.hover, x, y);
      else if (S.hoverEdge) { tip.textContent = S.hoverEdge.a.label + ' → ' + S.hoverEdge.b.label + ': ' + S.hoverEdge.n + ' ' + S.hoverEdge.what; place(x, y); }
      else tip.classList.remove('on');
    });
    canvas.addEventListener('pointerleave', () => { if (ent) ent.f.ptr.on = false; S.mouse = { x: -1e4, y: -1e4 }; S.hover = null; S.hoverEdge = null; tip.classList.remove('on'); });
    canvas.addEventListener('pointerup', (ev) => {
      const [x, y] = at(ev), was = S.drag; S.drag = null;
      if (moved) return;
      const n = was || hit(x, y);
      if (n && n.here) { S.sel = null; paintPanel(); speak(); return; }
      S.sel = n && S.sel !== n ? n : null;
      paintPanel();
    });
    // ---------- Seitenfeld: Zusammenfassung oder die gewählte Wolke
    function flows(n, dir) {
      const m = new Map();
      S.edges.filter((e) => (dir === 'out' ? e.a : e.b) === n).forEach((e) => { const o = dir === 'out' ? e.b : e.a; const it = m.get(o.id) || { o, list: [], n: 0 }; it.list.push(e.what + ' ' + e.n); it.n += e.n; m.set(o.id, it); });
      return [...m.values()].sort((a, b) => b.n - a.n);
    }
    const nameBtn = (n) => h('button', { type: 'button', class: 'linkish', onclick: () => { S.sel = n.here ? null : n; paintPanel(); } }, n.label);
    function paintPanel() {
      clear(panel);
      const d = S.data; if (!d) return;
      const people = d.nodes.filter((n) => n.kind === 'mensch'), bots = d.nodes.filter((n) => n.kind === 'agent');
      if (!S.sel) {
        const top = S.edges.filter((e) => !(e.a.kind === 'bereich' && e.b.here)).slice(0, 6);
        panel.append(h('h3', {}, d.project), h('p', { class: 'muted small' }, T('Letzte ') + d.days + T(' Tage')),
          h('div', { class: 'bg-nums' }, h('div', {}, h('b', {}, String(people.length)), h('span', {}, T('Menschen'))), h('div', {}, h('b', {}, String(bots.length)), h('span', {}, T('Agenten'))),
            h('div', {}, h('b', {}, String(S.edges.reduce((s, e) => s + e.n, 0))), h('span', {}, T('Übergaben')))),
          h('h4', {}, T('Stärkste Ströme')),
          top.length ? h('ul', { class: 'bg-list' }, top.map((e) => h('li', {}, nameBtn(e.a), ' → ', nameBtn(e.b), h('small', { class: 'muted' }, ' ' + e.what + ' · ' + e.n))))
            : h('p', { class: 'muted small' }, T('In diesem Zeitraum fliesst noch nichts. Sobald jemand Aufträge vergibt, Bugs meldet oder antwortet, entstehen hier Ströme.')),
          h('div', { class: 'bg-legend' }, h('span', { class: 'bg-k mensch' }, T('Mensch')), h('span', { class: 'bg-k agent' }, T('Agent')), h('span', { class: 'bg-k bereich' }, T('Bereich')), h('span', { class: 'bg-k projekt' }, T('Projekt')),
            h('small', { class: 'muted' }, T('Ring = Admin · Welle = gerade aktiv · blass = pausiert'))));
        return;
      }
      const n = S.sel, out = flows(n, 'out'), inn = flows(n, 'in');
      const li = (it) => h('li', {}, nameBtn(it.o), h('small', { class: 'muted' }, ' ' + it.list.join(' · ')));
      panel.append(h('h3', {}, n.label),
        h('p', { class: 'muted small' }, [n.kind === 'mensch' ? (n.role === 'admin' ? T('Admin') : T('Mitglied')) : n.kind === 'agent' ? T('Agent') : n.kind === 'bereich' ? T('Bereich') : T('Projekt'), ...(n.roles || [])].join(' · ') + (n.online ? ' · ' + T('gerade aktiv') : '') + (n.paused ? ' · ' + T('pausiert') : '')),
        h('h4', {}, T('Gibt an')), out.length ? h('ul', { class: 'bg-list' }, out.map(li)) : h('p', { class: 'muted small' }, T('nichts in diesem Zeitraum')),
        h('h4', {}, T('Bekommt von')), inn.length ? h('ul', { class: 'bg-list' }, inn.map(li)) : h('p', { class: 'muted small' }, T('nichts in diesem Zeitraum')),
        h('div', { class: 'row', style: 'margin-top:10px' }, canTalk ? btn(T('Erzählen'), () => speak(), 'small') : null, btn(T('Zurück zur Übersicht'), () => { S.sel = null; paintPanel(); }, 'small ghost')));
    }
    // ---------- Stimme: die Entität erzählt (Sprachausgabe des Browsers, nichts geht ins Netz)
    function sayText() {
      const d = S.data, en = BG_EN();
      if (!d) return '';
      const people = d.nodes.filter((n) => n.kind === 'mensch').length, bots = d.nodes.filter((n) => n.kind === 'agent').length;
      const awake = d.nodes.filter((n) => n.online && !n.here && n.kind !== 'projekt').map((n) => n.label);
      const n = S.sel;
      if (n) {
        const out = flows(n, 'out')[0], inn = flows(n, 'in')[0];
        return en
          ? n.label + '. ' + (out ? 'Gives most to ' + out.o.label + ': ' + out.list[0] + '. ' : 'Is not passing anything on right now. ') + (inn ? 'Receives most from ' + inn.o.label + ': ' + inn.list[0] + '.' : '')
          : n.label + '. ' + (out ? 'Gibt am meisten an ' + out.o.label + ': ' + out.list[0] + '. ' : 'Gibt gerade nichts weiter. ') + (inn ? 'Bekommt am meisten von ' + inn.o.label + ': ' + inn.list[0] + '.' : '');
      }
      const e = S.edges.find((x) => !(x.a.kind === 'bereich' && x.b.here));
      return en
        ? 'I am ' + d.project + '. In the last ' + d.days + ' days, ' + people + (people === 1 ? ' person' : ' people') + ' and ' + bots + (bots === 1 ? ' agent' : ' agents') + ' worked with me. '
          + (e ? 'The strongest stream runs from ' + e.a.label + ' to ' + e.b.label + ': ' + e.n + ' ' + e.what + '. ' : 'Nothing is flowing yet. ')
          + (awake.length ? 'Awake right now: ' + awake.slice(0, 4).join(', ') + '.' : 'Right now it is quiet.')
        : 'Ich bin ' + d.project + '. In den letzten ' + d.days + ' Tagen haben ' + people + (people === 1 ? ' Mensch' : ' Menschen') + ' und ' + bots + (bots === 1 ? ' Agent' : ' Agenten') + ' mit mir gearbeitet. '
          + (e ? 'Der stärkste Strom fliesst von ' + e.a.label + ' zu ' + e.b.label + ': ' + e.n + ' ' + e.what + '. ' : 'Noch fliesst nichts. ')
          + (awake.length ? 'Gerade wach: ' + awake.slice(0, 4).join(', ') + '.' : 'Gerade ist es still.');
    }
    function speak() {
      if (!canTalk || !S.data) return;
      hush();
      const u = new SpeechSynthesisUtterance(sayText());
      const en = BG_EN(), vs = speechSynthesis.getVoices();
      u.lang = en ? 'en-GB' : 'de-CH';
      u.voice = vs.find((v) => v.lang === u.lang) || vs.find((v) => v.lang.toLowerCase().startsWith(en ? 'en' : 'de')) || null;
      u.rate = 0.86; u.pitch = 0.55;
      u.onstart = () => { S.speaking = true; voiceBtn.classList.add('on'); };
      u.onboundary = () => { S.talk = 1; if (ent) ent.f.ripple(0.25); };
      u.onend = u.onerror = () => { S.speaking = false; voiceBtn.classList.remove('on'); };
      speechSynthesis.speak(u);
    }
    function hush() { if (canTalk && (S.speaking || speechSynthesis.speaking)) speechSynthesis.cancel(); S.speaking = false; voiceBtn.classList.remove('on'); }
    async function load() {
      try { S.data = await api('GET', 'braingraph?tage=' + days); }
      catch (e) { panel.replaceChildren(h('div', { class: 'error' }, e.message)); return; }
      if (S.w) build(S.data);
    }
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    resize();
    await load();
    if (!S.raf && document.body.contains(canvas)) S.raf = requestAnimationFrame(frame);
    S.timer = setInterval(() => { if (document.visibilityState === 'visible' && location.hash === route) load(); }, 60000);
  }
  VIEWS.braingraph = braingraphView;
  window.addEventListener('hashchange', render);
  (async () => {
    try { applyBrand(await api('GET', 'branding')); } catch (e) { applyBrand(); }
    try { state.user = (await api('GET', 'me')).user; } catch (e) { state.user = null; }
    render();
  })();
})();

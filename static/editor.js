// Dominion - Entwicklerportal: Texteditor wie ein Schreibprogramm (Werkzeugleiste oben, Blatt darunter).
// Gespeichert wird weiterhin der einfache Text mit Markdown-Zeichen. Absaetze, die man nicht anfasst,
// bleiben Zeichen fuer Zeichen unveraendert, damit offene Aenderungsvorschlaege weiter passen.
(() => {
  'use strict';
  const BLOCK = /^(P|DIV|UL|OL|TABLE|BLOCKQUOTE|HR|H[1-6]|PRE)$/;
  const ICON = {
    ul: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
    ol: 'M10 6h10M10 12h10M10 18h10M4 4.5h1.5v4M4 15.5h2.2l-2.2 3h2.4',
    outdent: 'M11 6h9M11 12h9M11 18h9M7 9l-3 3 3 3',
    indent: 'M11 6h9M11 12h9M11 18h9M4 9l3 3-3 3',
    link: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7',
    table: T('M3 5h18v14H3zM3 10h18M3 14.5h18M9 5v14M15 5v14'),
    rule: 'M4 12h16',
    clear: 'M6 5h12M12 5v9M9 19h6M4 21L20 3',
    undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',
    redo: 'M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3',
    full: 'M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7',
    source: 'M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14',
    quote: T('M5 17c2.5-1 3.5-3 3.5-5.5H5V6h5v5.5C10 15 8.5 17.5 5 18zM14 17c2.5-1 3.5-3 3.5-5.5H14V6h5v5.5c0 3.5-1.5 6-5 6.5z'),
    rowAdd: T('M3 5h18v8H3zM12 16v5M9.5 18.5h5'),
    colAdd: T('M5 3h8v18H5zM16 12h5M18.5 9.5v5'),
    rowDel: T('M3 5h18v8H3zM9.5 18.5h5'),
    colDel: T('M5 3h8v18H5zM16 12h5'),
    trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6',
  };

  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => { if (k === 'class') n.className = v; else n.setAttribute(k, v); });
    n.append(...kids);
    return n;
  }
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', ICON[name]);
    svg.append(p);
    return svg;
  }
  const splitBlocks = (text) => text.replace(/\r\n/g, '\n').split(/\n[ \t]*\n+/).map((b) => b.replace(/^\n+|\n+$/g, '')).filter((b) => b.trim());
  const clean = (s) => s.replace(/\*\*(\s*)\*\*/g, '$1').replace(/[ \t]+\n/g, '\n').replace(/\n{2,}/g, '\n').trim();
  const hasBlock = (n) => [...n.children].some((c) => BLOCK.test(c.tagName));

  // ---- Vom Blatt zurueck in Text mit Markdown-Zeichen

  function inlineMd(node) {
    let out = '';
    node.childNodes.forEach((n) => {
      if (n.nodeType === 3) { out += n.nodeValue.replace(/ /g, ' ').replace(/\n/g, ' '); return; }
      if (n.nodeType !== 1) return;
      const t = n.tagName;
      if (t === 'BR') { out += '\n'; return; }
      if (t === 'UL' || t === 'OL') return;
      let inner = inlineMd(n);
      const wrap = (mark) => {
        const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(inner);
        if (m[2]) inner = m[1] + mark + m[2] + mark + m[3];
      };
      const st = n.style || {};
      if (t === 'CODE') wrap('`');
      else {
        if (t === 'I' || t === 'EM' || st.fontStyle === 'italic') wrap('*');
        if (t === 'B' || t === 'STRONG' || /^(bold|[6-9]00)$/.test(st.fontWeight || '')) wrap('**');
      }
      const href = t === 'A' ? n.getAttribute('href') || '' : '';
      if (/^https?:\/\/[^\s)]+$/i.test(href) && inner.trim()) inner = '[' + inner.trim().replace(/[\[\]\n]/g, ' ') + '](' + href + ')';
      out += inner;
    });
    return out;
  }

  function listMd(list, depth) {
    const lines = [];
    const ol = list.tagName === 'OL';
    let k = 0;
    [...list.children].forEach((c) => {
      if (c.tagName === 'UL' || c.tagName === 'OL') { lines.push(...listMd(c, depth + 1)); return; }
      if (c.tagName !== 'LI') return;
      k++;
      const text = clean(inlineMd(c)).replace(/\n+/g, ' ');
      if (text) lines.push('  '.repeat(depth) + (ol ? k + '. ' : '- ') + text);
      [...c.children].filter((s) => s.tagName === 'UL' || s.tagName === 'OL').forEach((s) => lines.push(...listMd(s, depth + 1)));
    });
    return lines;
  }

  function tableMd(table) {
    const rows = [...table.querySelectorAll('tr')].map((tr) => [...tr.children].map((c) => clean(inlineMd(c)).replace(/\n/g, ' ').replace(/\|/g, '/')));
    if (!rows.length || !rows[0].length) return [];
    const line = (cells) => '|' + cells.map((c) => (c ? ' ' + c + ' ' : ' ')).join('|') + '|';
    const out = [line(rows[0]), '|' + rows[0].map(() => '---').join('|') + '|'];
    rows.slice(1).forEach((r) => out.push(line(r)));
    return [out.join('\n')];
  }

  function create(markdown) {
    const kept = new WeakMap(); // Absatz -> { src, html, level }: unveraenderte Absaetze behalten ihren Originaltext

    function blocksOf(parent) {
      const out = [];
      let run = [];
      const flush = () => {
        if (!run.length) return;
        const tmp = document.createElement('p');
        run.forEach((n) => tmp.append(n.cloneNode(true)));
        const s = clean(inlineMd(tmp));
        if (s) out.push(s);
        run = [];
      };
      parent.childNodes.forEach((n) => {
        if (n.nodeType === 1 && BLOCK.test(n.tagName)) { flush(); out.push(...blockMd(n)); } else run.push(n);
      });
      flush();
      return out;
    }
    function blockMd(n) {
      const keep = kept.get(n);
      if (keep && keep.html === n.innerHTML) return [keep.src];
      const t = n.tagName;
      if (t === 'HR') return ['---'];
      if (t === 'UL' || t === 'OL') { const s = listMd(n, 0).join('\n'); return s ? [s] : []; }
      if (t === 'TABLE') return tableMd(n);
      if (/^H[1-6]$/.test(t)) {
        const s = clean(inlineMd(n)).replace(/\n/g, ' ');
        const level = keep && keep.level ? keep.level : (t <= 'H3' ? 3 : 4);
        return s ? ['#'.repeat(level) + ' ' + s] : [];
      }
      if (t === 'BLOCKQUOTE') {
        const inner = hasBlock(n) ? blocksOf(n).join('\n') : clean(inlineMd(n));
        return inner ? [inner.split('\n').map((l) => '> ' + l).join('\n')] : [];
      }
      if (hasBlock(n)) return blocksOf(n);
      const s = clean(inlineMd(n));
      return s ? [s] : [];
    }

    // ---- Aufbau

    const sheet = el('div', { class: 'rt-sheet doc', contenteditable: 'true', role: 'textbox', 'aria-multiline': 'true', 'aria-label': T('Text'), spellcheck: 'true', 'data-dictate': '1' });
    const src = el('textarea', { class: 'rt-src', 'data-mic': '1', spellcheck: 'false', hidden: '' });
    const bar = el('div', { class: 'rt-bar', role: 'toolbar', 'aria-label': T('Formatierung') });
    const tableBar = el('span', { class: 'rt-group', hidden: '' });
    const pad = el('div', { class: 'rt-pad' }, sheet, src);
    const wrap = el('div', { class: 'rt' }, bar, pad);
    let source = false;
    let range = null;

    function load(text) {
      sheet.textContent = '';
      splitBlocks(text).forEach((b) => {
        const node = window.k9Render(b);
        sheet.append(node);
        const head = /^(#{1,6})\s/.exec(b);
        kept.set(node, { src: b, html: node.innerHTML, level: head && !b.includes('\n') ? head[1].length : 0 });
      });
      if (!sheet.firstChild) sheet.append(el('p', {}, el('br')));
    }
    const value = () => (source ? src.value : blocksOf(sheet).join('\n\n'));

    // ---- Auswahl merken (ein Klick in die Leiste darf sie nicht verlieren)

    const inSheet = (node) => node && sheet.contains(node);
    function remember() {
      const sel = document.getSelection();
      if (sel.rangeCount && inSheet(sel.anchorNode)) range = sel.getRangeAt(0).cloneRange();
    }
    function restore() {
      sheet.focus();
      const sel = document.getSelection();
      if (range && !(sel.rangeCount && inSheet(sel.anchorNode))) { sel.removeAllRanges(); sel.addRange(range); }
    }
    function closest(selector) {
      const sel = document.getSelection();
      let n = sel.rangeCount && inSheet(sel.anchorNode) ? sel.anchorNode : (range ? range.startContainer : null);
      if (n && n.nodeType !== 1) n = n.parentElement;
      const hit = n && n.closest ? n.closest(selector) : null;
      return hit && sheet.contains(hit) && hit !== sheet ? hit : null;
    }
    const exec = (name, arg) => { restore(); document.execCommand(name, false, arg == null ? null : arg); remember(); sync(); };

    // ---- Werkzeuge

    const states = [];
    function button(label, title, action, state) {
      const b = el('button', { type: 'button', title, 'aria-label': title });
      b.append(typeof label === 'string' && ICON[label] ? icon(label) : label);
      b.addEventListener('mousedown', (e) => e.preventDefault());
      b.addEventListener('click', (e) => { e.preventDefault(); if (source && !b.dataset.always) return; action(); });
      if (state) states.push([b, state]);
      return b;
    }
    const sep = () => el('span', { class: 'sep', 'aria-hidden': 'true' });
    const cmdState = (name) => () => { try { return document.queryCommandState(name); } catch (e) { return false; } };

    const format = el('select', { title: T('Absatzformat'), 'aria-label': T('Absatzformat') },
      el('option', { value: 'p' }, T('Absatz')), el('option', { value: 'h3' }, T('Überschrift')), el('option', { value: 'h4' }, T('Unterüberschrift')));
    format.addEventListener('change', () => {
      const want = format.value;
      if (closest('blockquote')) exec('outdent');
      exec(T('formatBlock'), '<' + want + '>');
    });

    function link() {
      const a = closest('a');
      const url = prompt(T('Adresse des Links (leer lassen entfernt den Link):'), a ? a.getAttribute('href') : 'https://');
      if (url === null) return;
      if (!url.trim() || url.trim() === 'https://') { exec('unlink'); return; }
      if (!/^https?:\/\//i.test(url.trim())) { alert(T('Der Link muss mit http:// oder https:// beginnen.')); return; }
      if (a) { a.setAttribute('href', url.trim()); return; }
      restore();
      if (document.getSelection().isCollapsed) exec(T('insertHTML'), T('<a href="') + url.trim().replace(/"/g, '%22') + '">' + url.trim().replace(/[<>&]/g, '') + '</a>');
      else exec(T('createLink'), url.trim());
    }
    function insertTable() {
      const row = (tag) => T('<tr>') + [1, 2, 3].map((n) => '<' + tag + '>' + (tag === 'th' ? T('Spalte ') + n : T('<br>')) + '</' + tag + '>').join('') + T('</tr>');
      exec(T('insertHTML'), T('<table>') + row('th') + row('td') + row('td') + T('</table><p><br></p>'));
    }
    function tableOp(op) {
      const cell = closest('td,th');
      if (!cell) return;
      const tr = cell.parentElement;
      const table = cell.closest('table');
      const rows = [...table.querySelectorAll('tr')];
      const at = cell.cellIndex;
      if (op === 'row+') tr.after(el('tr', {}, ...[...tr.children].map(() => el('td', {}, el('br')))));
      if (op === 'col+') rows.forEach((r, n) => { const ref = r.children[at] || r.lastElementChild; ref.after(el(n === 0 ? 'th' : 'td', {}, el('br'))); });
      if (op === 'row-' && rows.length > 1) tr.remove();
      if (op === 'col-' && tr.children.length > 1) rows.forEach((r) => { if (r.children[at]) r.children[at].remove(); });
      if (op === 'del') table.remove();
      if (!sheet.firstChild) sheet.append(el('p', {}, el('br')));
      sync();
    }

    const fullBtn = button('full', T('Vollbild (Esc beendet)'), () => { wrap.classList.toggle('full'); sync(); }, () => wrap.classList.contains('full'));
    const srcBtn = button('source', T('Rohtext mit Markdown-Zeichen zeigen'), () => {
      if (source) { load(src.value); source = false; } else { src.value = value(); source = true; }
      src.hidden = !source;
      sheet.hidden = source;
      wrap.classList.toggle('src', source);
      sync();
    }, () => source);
    fullBtn.dataset.always = srcBtn.dataset.always = '1';

    tableBar.append(sep(),
      button(T('rowAdd'), T('Zeile darunter einfügen'), () => tableOp('row+')), button(T('colAdd'), T('Spalte rechts einfügen'), () => tableOp('col+')),
      button(T('rowDel'), T('Zeile löschen'), () => tableOp('row-')), button(T('colDel'), T('Spalte löschen'), () => tableOp('col-')),
      button('trash', T('Tabelle löschen'), () => tableOp('del')));

    bar.append(
      button('undo', T('Rückgängig (Ctrl+Z)'), () => exec('undo')), button('redo', T('Wiederholen (Ctrl+Y)'), () => exec('redo')), sep(),
      format, sep(),
      button(el('b', {}, 'F'), T('Fett (Ctrl+B)'), () => exec('bold'), cmdState('bold')),
      button(el('i', {}, 'K'), T('Kursiv (Ctrl+I)'), () => exec('italic'), cmdState('italic')),
      button('clear', T('Formatierung entfernen'), () => exec(T('removeFormat'))), sep(),
      button('ul', T('Aufzählung'), () => exec(T('insertUnorderedList')), cmdState(T('insertUnorderedList'))),
      button('ol', T('Nummerierte Liste'), () => exec(T('insertOrderedList')), cmdState(T('insertOrderedList'))),
      button('outdent', T('Ausrücken (Shift+Tab)'), () => { if (closest('li')) exec('outdent'); }),
      button('indent', T('Einrücken (Tab)'), () => { if (closest('li')) exec('indent'); }),
      button('quote', T('Zitat'), () => (closest('blockquote') ? exec('outdent') : exec(T('formatBlock'), T('<blockquote>'))), () => !!closest('blockquote')), sep(),
      button('link', T('Link'), link, () => !!closest('a')),
      button('table', T('Tabelle einfügen'), () => { if (!closest('table')) insertTable(); }, () => !!closest('table')),
      button('rule', T('Trennlinie'), () => exec(T('insertHorizontalRule'))),
      tableBar,
      el('span', { class: 'end' }, fullBtn, srcBtn));

    function sync() {
      states.forEach(([btn, fn]) => btn.classList.toggle('on', !!fn()));
      const head = closest('h1,h2,h3,h4,h5,h6');
      if (document.activeElement !== format) format.value = head ? (head.tagName <= 'H3' ? 'h3' : 'h4') : 'p';
      format.disabled = source;
      tableBar.hidden = source || !closest('table');
      bar.classList.toggle('off', source);
    }

    // ---- Verhalten des Blatts

    try { document.execCommand('defaultParagraphSeparator', false, 'p'); document.execCommand('styleWithCSS', false, false); } catch (e) { /* alter Browser */ }
    document.addEventListener('selectionchange', () => { if (!wrap.isConnected) return; remember(); sync(); });
    sheet.addEventListener('paste', (e) => {
      // Nur den reinen Text übernehmen, keine fremden Schriften und Farben.
      e.preventDefault();
      const text = (e.clipboardData || window.clipboardData).getData('text/plain');
      document.execCommand('insertText', false, text.replace(/\r\n/g, '\n'));
    });
    sheet.addEventListener('keydown', (e) => {
      if (e.key === 'Tab' && closest('li')) { e.preventDefault(); exec(e.shiftKey ? 'outdent' : 'indent'); }
    });
    sheet.addEventListener('input', () => { if (!sheet.firstChild) sheet.append(el('p', {}, el('br'))); });
    wrap.addEventListener('keydown', (e) => { if (e.key === 'Escape' && wrap.classList.contains('full')) { wrap.classList.remove('full'); sync(); } });

    load(markdown || '');
    sync();
    return { el: wrap, value, focus: () => sheet.focus() };
  }

  window.k9Editor = create;
})();

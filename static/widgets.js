// Dominion - Entwicklerportal: zwei Schaubausteine als reines JavaScript (ohne React, ohne Bauschritt).
// k9Peak: leuchtende Karte mit Verlaufslinie und Spitzenwert (nach «Peak Chart», Louis Studios).
// k9Skyline: Jahresraster, das sich zur 3D-Skyline aufklappt (nach «Contribution Skyline»).
(() => {
  'use strict';
  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'style' && typeof v === 'object') Object.assign(n.style, v);
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (k === 'class') n.className = v;
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) n.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    return n;
  }
  const NS = 'http://www.w3.org/2000/svg';
  function svg(viewBox, d, attrs, style) {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', viewBox); s.setAttribute('aria-hidden', 'true');
    Object.assign(s.style, style || {});
    for (const one of [].concat(d)) {
      const p = document.createElementNS(NS, one.tag || 'path');
      for (const [k, v] of Object.entries(Object.assign({ fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, attrs, one.tag ? one : { d: one }))) if (k !== 'tag') p.setAttribute(k, v);
      s.append(p);
    }
    return s;
  }
  const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const smooth = (x) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
  const smoothstep = (a, b, x) => smooth((x - a) / (b - a));
  const easeInOut = (x) => { const t = clamp01(x); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const easeOut = (x) => 1 - Math.pow(1 - clamp01(x), 3);
  const backOut = (x) => { const t = clamp01(x), c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const lerp = (a, b, t) => a + (b - a) * t;
  function rng(seed) {
    let s = seed >>> 0;
    return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ====================================================================== Peak Chart
  const CW = 540, CH = 696, CR = 56, HN = CH / CW, RN = CR / CW, BX = 0.32 * CW, BY = 0.16 * CW;
  const FIELD_FILL = '#1678ff';
  const FIELD_SHADES = [
    [[0.4748, 0.8152, 0.7509, 0.8801, 0.7026], '#000000', 1], [[0.3741, 0.2723, 0.7371, 0.3009, 0.1168], '#020000', 1],
    [[0.7846, 0.0251, 0.3833, 0.1301, -0.5566], '#2e85ff', 0.4756], [[0.6206, -0.2018, 0.1282, 0.5909, 0.2754], '#3584ff', 0.3146],
    [[0.6, 1.2391, 0.827, 0.2111, -1.6357], '#000d1e', 1], [[0.0964, 0.5388, 1000, 0.1285, 0.5421], '#000005', 0.2298]];
  const FIELD_RIMS = [[[0.1207, -0.0365, 0.0492], '#2667ff', 1], [[0.0667, -0.0166, 0.0176], '#467dff', 1], [[0.037, -0.0134, 0.0154], '#c2ffff', 0.8091]];
  const HALO = { cx: 0.4996, cy: 0.6438, sx: 0.2498, sy: 0.2433, opacity: 0.845, color: '#0e50ff' };
  const BREATH_GAIN = 0.42, GRAIN = 1.7;
  const PLOT_X0 = 20.29, PLOT_X1 = 503.69, PLOT_TOP = 158.49, PLOT_BOTTOM = 385.28;
  const LINE_W = 7.1, LINE_COLOR = '#6496e2', LINE_FALLOFF = 108, LINE_POWER = 1.44, LINE_CENTER = 12, DOT_R = 13, DOT_DX = 8, DOT_DY = 2.6;
  const GRID_DX = 40.64, GRID_DY = 40.07, GRID_Y0 = 468.7, GRID_COLOR = '#5a87e1', GRID_ALPHA = 0.23;
  const T_GRID = 0.9, T_DRAW0 = 0.25, T_DRAW = 2.1, T_NUM0 = 1.0, T_NUM = 1.7, T_ARROW = 2.65, T_REST = 3.3, T_MORPH = 0.75;
  const BASE_ACCENT = '#4f8ef7', DOT_TOP = '#2680ff', DOT_MID = '#75aafa', DOT_BOTTOM = '#d0e4fd', DOT_GLOW = '#287dff', PULSE_COLOR = '#78afff';

  function erf(x) {
    const s = x < 0 ? -1 : 1, a = Math.abs(x), t = 1 / (1 + 0.3275911 * a);
    return s * (1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a));
  }
  const phi = (x) => 0.5 * (1 + erf(x / Math.SQRT2));
  function sdf(u, v) {
    const qx = Math.abs(u - 0.5) - (0.5 - RN), qy = Math.abs(v - HN / 2) - (HN / 2 - RN), ox = Math.max(qx, 0), oy = Math.max(qy, 0);
    return Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(qx, qy), 0) - RN;
  }
  function rgbOf(color) {
    const c = color.trim(), hex = /^#([0-9a-f]{6}|[0-9a-f]{3})(?![0-9a-f])/i.exec(c);
    if (hex) { const x = hex[1].length === 3 ? hex[1].split('').map((d) => d + d).join('') : hex[1]; return [parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4, 6), 16)]; }
    const m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(c);
    return m ? [+m[1], +m[2], +m[3]] : [0, 0, 0];
  }
  const rgba = (color, a) => 'rgba(' + rgbOf(color).join(',') + ',' + a.toFixed(4) + ')';
  function hslOf(color) {
    if (!/^\s*(#|rgb)/i.test(color)) return null;
    const [r, g, b] = rgbOf(color).map((v) => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    if (d === 0) return [0, 0];
    const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [(h * 60 + 360) % 360, d / (1 - Math.abs(2 * l - 1))];
  }
  const fieldCache = new Map();
  function buildField(px, seed) {
    const key = Math.round(px) + ':' + seed;
    if (fieldCache.has(key)) return fieldCache.get(key);
    const w = Math.round(px), h = Math.round(px * HN), rest = makeCanvas(w, h), lift = makeCanvas(w, h);
    const c1 = rest.getContext('2d'), c2 = lift.getContext('2d'), i1 = c1.createImageData(w, h), i2 = c2.createImageData(w, h), d1 = i1.data, d2 = i2.data;
    const rand = rng(seed), fill = rgbOf(FIELD_FILL);
    const shades = FIELD_SHADES.map(([[cx, cy, sx, sy, th], color, a]) => ({ cx, cy, isx: 1 / Math.abs(sx), isy: 1 / Math.abs(sy), c: Math.cos(th), s: Math.sin(th), rgb: rgbOf(color), a }));
    const rims = FIELD_RIMS.map(([[off, sp, sg], color, a]) => ({ off, sp, sg, rgb: rgbOf(color), a }));
    const k2 = 1 + BREATH_GAIN;
    for (let j = 0; j < h; j++) {
      const v = (j + 0.5) / w;
      for (let i = 0; i < w; i++) {
        const u = (i + 0.5) / w;
        let r = fill[0], g = fill[1], b = fill[2];
        for (const o of shades) {
          const du = u - o.cx, dv = v - o.cy, x = (o.c * du + o.s * dv) * o.isx, y = (-o.s * du + o.c * dv) * o.isy, m = o.a * Math.exp(-0.5 * (x * x + y * y));
          r += m * (o.rgb[0] - r); g += m * (o.rgb[1] - g); b += m * (o.rgb[2] - b);
        }
        let r2 = r, g2 = g, b2 = b;
        for (const o of rims) {
          const vs = v + o.off, dx = Math.min(u, 1 - u), dy = Math.min(vs, HN - vs);
          const ratio = Math.min(1, phi((-sdf(u, vs) - o.sp) / o.sg) / Math.max(1e-9, phi((Math.min(dx, dy) - o.sp) / o.sg)));
          const m = o.a * (1 - phi((dx - o.sp) / o.sg) * phi((dy - o.sp) / o.sg) * ratio);
          r += m * (o.rgb[0] - r); g += m * (o.rgb[1] - g); b += m * (o.rgb[2] - b);
          const m2 = Math.min(1, m * k2);
          r2 += m2 * (o.rgb[0] - r2); g2 += m2 * (o.rgb[1] - g2); b2 += m2 * (o.rgb[2] - b2);
        }
        const n = (rand() + rand() + rand() - 1.5) * 2 * GRAIN, p = (j * w + i) * 4;
        d1[p] = r + n; d1[p + 1] = g + n; d1[p + 2] = b + n; d1[p + 3] = 255;
        d2[p] = r2 + n; d2[p + 1] = g2 + n; d2[p + 2] = b2 + n; d2[p + 3] = 255;
      }
    }
    c1.putImageData(i1, 0, 0); c2.putImageData(i2, 0, 0);
    const out = { rest, lift };
    fieldCache.set(key, out);
    return out;
  }
  function buildHalo(px) {
    const s = 0.25, w = Math.max(8, Math.round((CW + 2 * BX) * px * s / CW)), h = Math.max(8, Math.round((CH + 2 * BY) * px * s / CW));
    const c = makeCanvas(w, h), ctx = c.getContext('2d'), img = ctx.createImageData(w, h), [hr, hg, hb] = rgbOf(HALO.color);
    for (let j = 0; j < h; j++) {
      const v = ((j + 0.5) / h * (CH + 2 * BY) - BY) / CW;
      for (let i = 0; i < w; i++) {
        const u = ((i + 0.5) / w * (CW + 2 * BX) - BX) / CW, a = (u - HALO.cx) / HALO.sx, e = (v - HALO.cy) / HALO.sy, p = (j * w + i) * 4;
        img.data[p] = hr; img.data[p + 1] = hg; img.data[p + 2] = hb; img.data[p + 3] = Math.min(255, Math.exp(-0.5 * (a * a + e * e)) * HALO.opacity * 255);
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }
  function buildGrid(px) {
    const w = Math.round(px), h = Math.round(px * HN), c = makeCanvas(w, h), ctx = c.getContext('2d'), s = px / CW;
    ctx.scale(s, s); ctx.strokeStyle = GRID_COLOR; ctx.lineWidth = 1; ctx.beginPath();
    for (let k = -6; k <= 6; k++) { const x = CW / 2 + GRID_DX * k; ctx.moveTo(x, 250); ctx.lineTo(x, CH); }
    for (let k = -6; k <= 6; k++) { const y = GRID_Y0 + GRID_DY * k; if (y < 250 || y > CH) continue; ctx.moveTo(0, y); ctx.lineTo(CW, y); }
    ctx.stroke();
    const mw = 64, mh = Math.round(64 * HN), m = makeCanvas(mw, mh), mc = m.getContext('2d'), img = mc.createImageData(mw, mh);
    for (let j = 0; j < mh; j++) {
      const my = smooth(((j + 0.5) / mh * CH - 350) / 230);
      for (let i = 0; i < mw; i++) img.data[(j * mw + i) * 4 + 3] = Math.round(255 * GRID_ALPHA * Math.exp(-0.5 * Math.pow(((i + 0.5) / mw * CW - CW / 2) / 92, 2)) * my);
    }
    mc.putImageData(img, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'destination-in'; ctx.imageSmoothingEnabled = true; ctx.drawImage(m, 0, 0, w, h);
    return c;
  }
  // Monotone Kurve (Steffen): schiesst nie über, der höchste Wert ist die Spitze.
  function buildCurve(data) {
    const vals = data.length >= 2 ? data : data.length === 1 ? [data[0], data[0]] : [0, 0], n = vals.length;
    let lo = Infinity, hi = -Infinity, pk = 0;
    for (let i = 0; i < n; i++) { if (vals[i] < lo) lo = vals[i]; if (vals[i] > hi) { hi = vals[i]; pk = i; } }
    const span = hi - lo || 1;
    const yv = vals.map((v) => (hi === lo ? (PLOT_TOP + PLOT_BOTTOM) / 2 : PLOT_TOP + (1 - (v - lo) / span) * (PLOT_BOTTOM - PLOT_TOP)));
    const h = (PLOT_X1 - PLOT_X0) / (n - 1), sl = [];
    for (let i = 0; i < n - 1; i++) sl.push((yv[i + 1] - yv[i]) / h);
    const m = [sl[0]];
    for (let i = 1; i < n - 1; i++) { const a = sl[i - 1], b = sl[i]; m.push((Math.sign(a) + Math.sign(b)) * Math.min(Math.abs(a), Math.abs(b), 0.25 * Math.abs(a + b))); }
    m.push(sl[n - 2]);
    const ys = new Float32Array(CW + 1);
    for (let x = 0; x <= CW; x++) {
      let y;
      if (x <= PLOT_X0) y = yv[0] + (x - PLOT_X0) * m[0];
      else if (x >= PLOT_X1) y = yv[n - 1] + (x - PLOT_X1) * m[n - 1];
      else {
        const t = (x - PLOT_X0) / h, i = Math.min(n - 2, Math.floor(t)), f = t - i, f2 = f * f, f3 = f2 * f;
        y = (2 * f3 - 3 * f2 + 1) * yv[i] + (f3 - 2 * f2 + f) * h * m[i] + (-2 * f3 + 3 * f2) * yv[i + 1] + (f3 - f2) * h * m[i + 1];
      }
      ys[x] = Math.max(PLOT_TOP - 30, Math.min(PLOT_BOTTOM + 30, y));
    }
    return { ys, peakX: PLOT_X0 + pk * h, lo, hi, n };
  }
  function curveY(ys, x) { const xc = Math.max(0, Math.min(CW, x)), i = Math.min(CW - 1, Math.floor(xc)), f = xc - i; return ys[i] * (1 - f) + ys[i + 1] * f; }
  const lineAlpha = (d) => Math.exp(-Math.pow(Math.abs(d) / LINE_FALLOFF, LINE_POWER));
  function inverseEase(target) { let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (easeInOut(m) < target) lo = m; else hi = m; } return (lo + hi) / 2; }
  function frameAt(t) {
    return {
      grid: smooth(t / T_GRID), draw: easeInOut((t - T_DRAW0) / T_DRAW), dotS: backOut((t - T_DRAW0) / 0.4), dotA: smooth((t - T_DRAW0) / 0.2),
      num: easeOut((t - T_NUM0) / T_NUM), numA: smooth((t - T_NUM0) / 0.45), numY: 1 - easeOut((t - T_NUM0) / 0.7),
      arrow: backOut((t - T_ARROW) / 0.45), arrowA: smooth((t - T_ARROW) / 0.18), breath: t > T_REST ? 0.6 * Math.pow(Math.sin((Math.PI * (t - T_REST)) / 7), 2) : 0,
    };
  }

  // opt: { series: { Name: { data, labels, value, caption } }, period, title, updatedText, suffix, decimals, accent, width, trend, formatValue }
  window.k9Peak = function (opt) {
    const periods = Object.keys(opt.series);
    let current = opt.period && opt.series[opt.period] ? opt.period : periods[0];
    const width = opt.width || 340, u = width / CW, px = (n) => (n * u).toFixed(3) + 'px';
    const suffix = opt.suffix || '', decimals = opt.decimals || 0, trend = opt.trend || 'up';
    const font = T('system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif');
    const fmtNum = (v) => v.toLocaleString(k9Lang.locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    const fmtRead = opt.formatValue || ((v) => Math.round(v).toLocaleString(k9Lang.locale) + suffix);
    const cur = () => opt.series[current];
    const L = { curve: buildCurve(cur().data), from: null, morph: 1, value: cur().value, shown: 0, valueFrom: 0, valueT: 1, hover: null, hoverX: 0, hoverMix: 0 };
    const tint = (() => {
      const a = hslOf(opt.accent || BASE_ACCENT), b = hslOf(BASE_ACCENT);
      if (!a || !b) return '';
      let d = a[0] - b[0]; if (d > 180) d -= 360; if (d < -180) d += 360;
      const k = b[1] > 0 ? a[1] / b[1] : 1;
      return Math.abs(d) < 0.5 && Math.abs(k - 1) < 0.02 ? '' : 'hue-rotate(' + d.toFixed(1) + 'deg) saturate(' + k.toFixed(3) + ')';
    })();
    const text = { position: 'absolute', whiteSpace: 'nowrap', fontFamily: font, fontWeight: 300, margin: 0, lineHeight: 1 };
    const canvas = el('canvas', { 'aria-hidden': 'true', style: { position: 'absolute', left: 0, top: 0, pointerEvents: 'none', filter: tint, maxWidth: 'none' } });
    const hoverPad = el('div', { style: { position: 'absolute', left: 0, top: px(96), width: '100%', height: px(330), touchAction: 'pan-y', cursor: 'crosshair' } });
    const updated = el('p', { style: Object.assign({}, text, { left: px(45.6), top: px(43.6), fontSize: px(18.6), fontWeight: 200, color: '#99a3b6' }) }, opt.updatedText || '');
    const pillLabel = el('span', { style: Object.assign({}, text, { position: 'relative', display: 'block', marginTop: px(10.6), fontSize: px(17.2), fontWeight: 200, color: '#acc1e7' }) }, current);
    const chev = svg('0 0 12 7', 'M0.8 0.8 L6 6 L11.2 0.8', { stroke: '#9fb7e0', 'stroke-width': 1.25, 'vector-effect': 'non-scaling-stroke' },
      { flex: 'none', marginTop: px(15.9), width: px(12), height: px(7), overflow: 'visible', transition: 'transform .2s ease' });
    const pill = el('button', { type: 'button', class: 'k9peak-pill', 'aria-haspopup': 'listbox', 'aria-expanded': 'false',
      style: { position: 'absolute', right: px(46), top: px(35), height: px(37), minHeight: 0, borderRadius: px(18.5), border: 0, padding: '0 ' + px(19.8) + ' 0 ' + px(19.4), display: periods.length > 1 ? 'flex' : 'none',
        alignItems: 'flex-start', gap: px(6.72), background: 'rgba(255,255,255,0.13)', cursor: 'pointer', color: '#b9cdf2', fontFamily: font, textTransform: 'none', letterSpacing: 0 } }, pillLabel, chev);
    const menu = el('div', { role: 'listbox', 'aria-label': T('Zeitraum'), style: { position: 'absolute', right: px(46), top: px(80), minWidth: px(170), padding: px(6), borderRadius: px(16), zIndex: 3,
      background: 'rgba(20,34,64,0.72)', border: '1px solid rgba(255,255,255,0.12)', boxShadow: '0 18px 40px -12px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)',
      backdropFilter: T('blur(18px) saturate(150%)'), transformOrigin: 'top right', transition: 'opacity .18s ease, transform .22s cubic-bezier(.2,.9,.3,1.2), visibility .22s' } });
    const readVal = el('span', { style: { fontSize: px(16), fontWeight: 600, color: '#fff' } }), readLab = el('span', { style: { fontSize: px(12.5), color: '#9fb0cc' } });
    const read = el('div', { 'aria-hidden': 'true', style: { position: 'absolute', left: 0, top: 0, opacity: 0, pointerEvents: 'none', zIndex: 2, display: 'flex', alignItems: 'baseline', gap: px(7),
      padding: px(7) + ' ' + px(11), borderRadius: px(11), background: 'rgba(18,36,72,0.72)', border: '1px solid rgba(160,195,255,0.18)', backdropFilter: 'blur(10px)', whiteSpace: 'nowrap', fontFamily: font } }, readVal, readLab);
    const title = el('p', { style: Object.assign({}, text, { left: 0, right: 0, textAlign: 'center', top: px(441.4), fontSize: px(20.2), fontWeight: 200, color: '#9298a5' }) }, opt.title || '');
    const ghost = el('span', { style: { visibility: 'hidden' } }, fmtNum(L.value));
    const digits = el('span', { style: { position: 'absolute', right: 0, top: 0 } }, fmtNum(L.value));
    const arrow = trend === 'none' ? null : svg('0 0 8 8', 'M0.6 7.4 L7.2 0.8 M2 0.6 L7.4 0.6 L7.4 6', { stroke: trend === 'down' ? '#f08a8a' : '#93cfa2', 'stroke-width': 1.1, 'vector-effect': 'non-scaling-stroke' },
      { position: 'absolute', left: '100%', marginLeft: px(5.5), top: px(16.4), width: px(9), height: px(9), overflow: 'visible', transformOrigin: '0% 100%', opacity: 0, rotate: trend === 'down' ? '90deg' : '' });
    const num = el('div', { style: { position: 'absolute', left: 0, right: 0, top: px(469), display: 'flex', justifyContent: 'center', opacity: 0 } },
      el('div', { style: { position: 'relative', fontFamily: font, fontWeight: 500, fontSize: px(89.2), lineHeight: 1, letterSpacing: px(-0.5), whiteSpace: 'nowrap', color: '#fff' } },
        el('span', { style: { position: 'relative', display: 'inline-block', fontVariantNumeric: 'tabular-nums' } }, ghost, digits),
        suffix ? el('span', { style: { display: 'inline-block', marginLeft: px(1.5) } }, suffix) : null, arrow));
    const caption = el('p', { style: Object.assign({}, text, { left: 0, right: 0, textAlign: 'center', top: px(580), fontSize: px(17), fontWeight: 300, color: '#9299a8' }) }, cur().caption || opt.caption || '');
    const card = el('div', { class: 'k9peak', style: { position: 'relative', width: width + 'px', height: width * HN + 'px', borderRadius: px(CR), flex: 'none', fontFamily: font, color: '#fff', userSelect: 'none' } },
      canvas, hoverPad, updated, pill, menu, read, title, num, caption);

    let open = false;
    const drawMenu = () => {
      menu.style.opacity = open ? 1 : 0; menu.style.visibility = open ? 'visible' : 'hidden'; menu.style.transform = open ? 'none' : T('translateY(') + px(-6) + ') scale(0.96)';
      chev.style.transform = open ? 'rotate(180deg)' : 'none'; pill.setAttribute('aria-expanded', String(open));
      menu.replaceChildren(...periods.map((p) => el('button', { type: 'button', role: 'option', 'aria-selected': String(p === current), onclick: () => choose(p),
        style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', height: px(40), minHeight: 0, padding: '0 ' + px(12), border: 0, borderRadius: px(10), textTransform: 'none', letterSpacing: 0,
          background: p === current ? 'rgba(255,255,255,0.09)' : 'transparent', cursor: 'pointer', color: p === current ? '#e6eeff' : '#aebcd6', fontFamily: font, fontWeight: 400, fontSize: px(17), textAlign: 'left' } }, p,
        p === current ? svg('0 0 12 9', 'M1 4.6 L4.4 8 L11 1', { stroke: '#9fc0ff', 'stroke-width': 1.6, 'vector-effect': 'non-scaling-stroke' }, { width: px(12), height: px(9) }) : null)));
    };
    drawMenu();
    pill.addEventListener('click', () => { open = !open; drawMenu(); });
    const outside = (e) => { if (open && !menu.contains(e.target) && !pill.contains(e.target)) { open = false; drawMenu(); } };
    const esc = (e) => { if (open && e.key === 'Escape') { open = false; drawMenu(); pill.focus(); } };
    window.addEventListener('pointerdown', outside); window.addEventListener('keydown', esc);
    function choose(p) {
      open = false;
      if (p !== current) {
        current = p; pillLabel.textContent = p;
        const next = buildCurve(cur().data), t = easeInOut(L.morph);
        if (L.from && L.morph < 1) {
          const ys = new Float32Array(CW + 1);
          for (let x = 0; x <= CW; x++) ys[x] = L.from.ys[x] + (L.curve.ys[x] - L.from.ys[x]) * t;
          L.from = Object.assign({}, L.curve, { ys, peakX: L.from.peakX + (L.curve.peakX - L.from.peakX) * t });
        } else L.from = L.curve;
        L.curve = next; L.morph = 0;
        L.valueFrom = L.shown; L.value = cur().value; L.valueT = 0;
        ghost.textContent = fmtNum(L.value);
        caption.textContent = cur().caption || opt.caption || '';
        kick();
      }
      drawMenu();
    }
    const onMove = (e) => {
      const r = card.getBoundingClientRect(), nx = Math.max(PLOT_X0, Math.min(PLOT_X1, ((e.clientX - r.left) / r.width) * CW));
      if (L.hover === null && L.hoverMix < 0.02) L.hoverX = nx;
      L.hover = nx; kick();
    };
    const onLeave = () => { L.hover = null; kick(); };
    hoverPad.addEventListener('pointermove', onMove); hoverPad.addEventListener('pointerdown', onMove);
    hoverPad.addEventListener('pointerleave', onLeave); hoverPad.addEventListener('pointercancel', onLeave);

    const ctx = canvas.getContext('2d'), reduce = reducedMotion(), dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    const bxc = Math.ceil(BX * u), byc = Math.ceil(BY * u), bx = bxc * dpr, by = byc * dpr;
    canvas.width = Math.ceil(CW * u * dpr + 2 * bx); canvas.height = Math.ceil(CH * u * dpr + 2 * by);
    canvas.style.left = -bxc + 'px'; canvas.style.top = -byc + 'px'; canvas.style.width = canvas.width / dpr + 'px'; canvas.style.height = canvas.height / dpr + 'px';
    const field = buildField(Math.min(width * dpr, Math.max(width, 700)), 11), grid = buildGrid(width * dpr), halo = buildHalo(width);
    const tLand = (frac) => T_DRAW0 + T_DRAW * inverseEase(frac);
    let clock = reduce ? T_REST + 0.01 : 0, started = reduce, visible = true, raf = 0, last = performance.now(), alive = true;
    function draw(dt) {
      const hovering = L.hover !== null;
      if (started && !reduce && !(hovering && clock >= T_REST)) clock += dt;
      const t = clock, F = started ? frameAt(t) : frameAt(0);
      if (reduce) F.breath = 0;
      if (L.morph < 1) L.morph = reduce ? 1 : Math.min(1, L.morph + dt / T_MORPH);
      const mk = easeInOut(L.morph), C = L.curve, mid = L.from && L.morph < 1;
      const ys = mid ? new Float32Array(CW + 1) : C.ys;
      if (mid) for (let x = 0; x <= CW; x++) ys[x] = L.from.ys[x] + (C.ys[x] - L.from.ys[x]) * mk;
      const peakX = mid ? L.from.peakX + (C.peakX - L.from.peakX) * mk : C.peakX, lo = mid ? L.from.lo + (C.lo - L.from.lo) * mk : C.lo, hi = mid ? L.from.hi + (C.hi - L.from.hi) * mk : C.hi;
      const landed = t >= tLand((peakX + DOT_DX) / CW) && F.dotA > 0.99, want = hovering && (landed || reduce);
      if (L.hover !== null) L.hoverX = reduce ? L.hover : L.hoverX + (L.hover - L.hoverX) * (1 - Math.exp(-dt * 14));
      L.hoverMix = reduce ? (want ? 1 : 0) : L.hoverMix + ((want ? 1 : 0) - L.hoverMix) * (1 - Math.exp(-dt * 10));
      if (L.valueT < 1) L.valueT = reduce ? 1 : Math.min(1, L.valueT + dt / 0.9);
      L.shown = (L.valueFrom + (L.value - L.valueFrom) * easeOut(L.valueT)) * F.num;
      const txt = fmtNum(L.shown);
      if (digits.textContent !== txt) digits.textContent = txt;
      num.style.opacity = String(F.numA); num.style.transform = T('translateY(') + (F.numY * 5 * u).toFixed(2) + 'px)';
      const blur = Math.abs(F.numY) * 6 * u; num.style.filter = blur > 0.05 ? 'blur(' + blur.toFixed(2) + 'px)' : '';
      if (arrow) { arrow.style.opacity = String(F.arrowA); arrow.style.transform = 'scale(' + Math.max(0, F.arrow).toFixed(3) + ')'; }

      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
      const s = dpr * u;
      ctx.setTransform(s, 0, 0, s, bx, by); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(halo, -BX, -BY, CW + 2 * BX, CH + 2 * BY);
      ctx.save();
      ctx.beginPath(); ctx.moveTo(CR, 0); ctx.arcTo(CW, 0, CW, CH, CR); ctx.arcTo(CW, CH, 0, CH, CR); ctx.arcTo(0, CH, 0, 0, CR); ctx.arcTo(0, 0, CW, 0, CR); ctx.closePath(); ctx.clip();
      ctx.drawImage(field.rest, 0, 0, CW, CH);
      if (F.breath > 0.001) { ctx.globalAlpha = F.breath; ctx.drawImage(field.lift, 0, 0, CW, CH); }
      if (F.grid > 0.001) { ctx.globalAlpha = F.grid; ctx.drawImage(grid, 0, 0, CW, CH); }
      ctx.globalAlpha = 1;
      const x1 = F.draw * CW;
      if (x1 > 0.5) {
        const g = ctx.createLinearGradient(0, 0, CW, 0), head = 0.95 * (1 - smooth((F.draw - 0.8) / 0.2));
        for (let i = 0; i <= 54; i++) {
          const x = (i / 54) * CW; let a = lineAlpha(x - peakX - LINE_CENTER);
          if (head > 0.001 && x <= x1 + 10) a = Math.max(a, head * Math.exp(-Math.max(0, x1 - x) / 70));
          g.addColorStop(i / 54, rgba(LINE_COLOR, a));
        }
        ctx.strokeStyle = g; ctx.lineWidth = LINE_W; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(0, curveY(ys, 0));
        for (let x = 1; x < x1; x++) ctx.lineTo(x, ys[x]);
        ctx.lineTo(x1, curveY(ys, x1)); ctx.stroke();
      }
      if (F.dotA > 0.001) {
        const restX = peakX + DOT_DX, baseX = Math.min(x1, restX), dx = baseX + (L.hoverX - baseX) * L.hoverMix;
        const dy = curveY(ys, dx) + DOT_DY * (1 - L.hoverMix) * clamp01(baseX / restX), since = t - tLand(restX / CW);
        const pulse = since > 0 && since < 1.1 && !reduce ? since / 1.1 : -1, boost = pulse >= 0 ? Math.sin(Math.PI * Math.min(1, pulse * 1.6)) : 0;
        ctx.globalAlpha = F.dotA; ctx.translate(dx, dy); ctx.scale(F.dotS, F.dotS);
        const hg = ctx.createRadialGradient(0, 0, 0, 0, 0, 30), ha = (a) => rgba(DOT_GLOW, Math.min(1, a * (1 + 0.9 * boost)));
        [[0, 0.47], [15, 0.47], [17, 0.41], [19, 0.31], [21, 0.17], [23, 0.1], [25, 0.06], [27, 0.03], [30, 0]].forEach(([r, a]) => hg.addColorStop(r / 30, ha(a)));
        ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill();
        if (pulse >= 0) { ctx.strokeStyle = rgba(PULSE_COLOR, 0.55 * (1 - pulse) * (1 - pulse)); ctx.lineWidth = 2.2 * (1 - pulse) + 0.6; ctx.beginPath(); ctx.arc(0, 0, DOT_R + 26 * easeOut(pulse), 0, Math.PI * 2); ctx.stroke(); }
        const bg = ctx.createLinearGradient(0, -DOT_R, 0, DOT_R); bg.addColorStop(0, DOT_TOP); bg.addColorStop(0.45, DOT_MID); bg.addColorStop(1, DOT_BOTTOM);
        ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(0, 0, DOT_R, 0, Math.PI * 2); ctx.fill();
        ctx.setTransform(s, 0, 0, s, bx, by); ctx.globalAlpha = 1;
        read.style.opacity = L.hoverMix.toFixed(3);
        read.style.transform = 'translate(' + (dx * u).toFixed(1) + 'px, ' + ((dy - 26) * u).toFixed(1) + T('px) translate(-50%, -100%) scale(') + (0.92 + 0.08 * L.hoverMix).toFixed(3) + ')';
        if (L.hoverMix > 0.01) {
          const idx = Math.round(((Math.max(PLOT_X0, Math.min(PLOT_X1, dx)) - PLOT_X0) / (PLOT_X1 - PLOT_X0)) * (C.n - 1));
          const exact = cur().data[idx], v = exact != null && !mid ? exact : lo + ((PLOT_BOTTOM - curveY(ys, dx)) / (PLOT_BOTTOM - PLOT_TOP)) * (hi - lo);
          const a = fmtRead(v), lab = (cur().labels || [])[idx] || '';
          if (readVal.textContent !== a) readVal.textContent = a;
          if (readLab.textContent !== lab) readLab.textContent = lab;
          readLab.style.display = lab ? '' : 'none';
        }
      }
      ctx.restore();
    }
    const busy = () => started && (!reduce || L.morph < 1 || Math.abs(L.hoverMix - (L.hover !== null ? 1 : 0)) > 0.001);
    function stop() { alive = false; if (raf) cancelAnimationFrame(raf); raf = 0; io.disconnect(); window.removeEventListener('pointerdown', outside); window.removeEventListener('keydown', esc); }
    function tick() {
      raf = 0;
      if (started && !card.isConnected) { stop(); return; }
      const now = performance.now(), dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now;
      draw(dt);
      if (visible && !document.hidden && busy()) raf = requestAnimationFrame(tick);
    }
    function kick() { if (alive && !raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } }
    draw(0);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { started = true; kick(); } else if (raf) { cancelAnimationFrame(raf); raf = 0; } });
    io.observe(card);
    document.addEventListener('visibilitychange', function vis() { if (!alive) document.removeEventListener('visibilitychange', vis); else if (!document.hidden) kick(); });
    return card;
  };

  // ====================================================================== Skyline
  const DAY_MS = 86400000;
  const toKey = (ms) => new Date(ms).toISOString().slice(0, 10);
  const dayMs = (v) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : Math.floor(new Date(v).getTime() / DAY_MS) * DAY_MS; };
  const levelOf = (count, busy) => (count <= 0 ? 0 : busy <= 0 ? 4 : 1 + Math.min(3, Math.floor((count / busy) * 4)));
  function buildGridModel(data, endMs, weekStart) {
    const counts = new Map();
    for (const d of data) { const c = Number(d.count); if (d && typeof d.date === 'string' && c > 0) { const k = toKey(dayMs(d.date)); counts.set(k, (counts.get(k) || 0) + c); } }
    let start = endMs - 364 * DAY_MS;
    start -= ((new Date(start).getUTCDay() - weekStart + 7) % 7) * DAY_MS;
    const cells = [];
    for (let ms = start, i = 0; ms <= endMs; ms += DAY_MS, i++) { const date = toKey(ms); cells.push({ date, count: counts.get(date) || 0, level: 0, week: Math.floor(i / 7), day: i % 7 }); }
    const nz = cells.map((c) => c.count).filter((c) => c > 0).sort((a, b) => a - b), busy = nz.length ? nz[Math.floor(0.95 * (nz.length - 1))] : 0;
    for (const c of cells) c.level = levelOf(c.count, busy);
    return { cells, weeks: cells.length ? cells[cells.length - 1].week + 1 : 0, max: nz.length ? nz[nz.length - 1] : 0 };
  }
  function computeStats(cells) {
    let total = 0, best = 0, bestDate = null, run = 0, runStart = null, longest = { days: 0, start: null, end: null };
    for (const c of cells) {
      total += c.count;
      if (c.count > best) { best = c.count; bestDate = c.date; }
      if (c.count > 0) { if (run === 0) runStart = c.date; run++; if (run > longest.days) longest = { days: run, start: runStart, end: c.date }; } else run = 0;
    }
    let j = cells.length - 1;
    if (j >= 0 && cells[j].count === 0) j--;
    const endAt = j;
    while (j >= 0 && cells[j].count > 0) j--;
    const days = endAt - j;
    return { total, first: cells.length ? cells[0].date : null, last: cells.length ? cells[cells.length - 1].date : null, busiest: { count: best, date: bestDate }, longest,
      current: days > 0 ? { days, start: cells[j + 1].date, end: cells[endAt].date } : { days: 0, start: null, end: null } };
  }
  function monthLabels(cells, weeks, locale) {
    const fmt = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: T('UTC') }), out = [];
    let prev = -1;
    for (let w = 0; w < weeks; w++) { const c = cells[w * 7]; if (!c) break; const m = +c.date.slice(5, 7); if (m !== prev) out.push({ week: w, label: fmt.format(dayMs(c.date)) }); prev = m; }
    if (out.length > 1 && out[1].week - out[0].week < 3) out.shift();
    return out;
  }
  const barHeight = (count, max, scale) => (count > 0 && max > 0 ? 0.4 + Math.pow(count / max, 0.85) * 7.2 * scale : 0.2);
  const WAVE = 0.42;
  const riseAt = (t, week, weeks, day) => easeOut((t - ((weeks > 1 ? week / (weeks - 1) : 0) * 0.36 + (day / 6) * 0.06)) / (1 - WAVE));
  const YAW_3D = Math.PI / 4, ELEV_3D = (34 * Math.PI) / 180, YAW_RANGE = [(8 * Math.PI) / 180, (82 * Math.PI) / 180], ELEV_RANGE = [(18 * Math.PI) / 180, (62 * Math.PI) / 180];
  function camera(e, dYaw, dElev) {
    const yaw = Math.min(YAW_RANGE[1], Math.max(0, lerp(0, YAW_3D + (dYaw || 0), e)));
    const elev = lerp(Math.PI / 2, Math.min(ELEV_RANGE[1], Math.max(ELEV_RANGE[0], ELEV_3D + (dElev || 0))), e);
    return { cs: Math.cos(yaw), sn: Math.sin(yaw), se: Math.sin(elev), ce: Math.cos(elev) };
  }
  const project = (c, x, y, z) => [x * c.cs - y * c.sn, (x * c.sn + y * c.cs) * c.se - z * c.ce];
  const mixRGB = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const luminance = (c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
  const PALETTES = {
    github: { light: ['#c6e48b', '#7bc96f', '#239a3b', '#196127'], dark: ['#0e4429', '#006d32', '#26a641', '#39d353'] },
    ember: { light: ['#fde2c4', '#fbad6e', '#f06b3a', '#b3261e'], dark: ['#4a1a10', '#8f2f16', '#e0572a', '#ffa46b'] },
    ocean: { light: ['#b8e3f5', '#6ec3eb', '#2a8fd1', '#0b4f8a'], dark: ['#0c2d4a', '#12508a', '#2a88d8', '#7cc7ff'] },
    dominion: { light: ['#ffd9ad', '#ffb163', '#ee7d12', '#a84e00'], dark: ['#4a2a0c', '#8f4d10', '#e87a14', '#ffc46b'] },
  };
  let probe = null;
  function toRGB(color, fallback) {
    if (!probe) { const c = makeCanvas(1, 1); probe = c.getContext('2d', { willReadFrequently: true }); }
    if (!probe) return fallback;
    probe.clearRect(0, 0, 1, 1); probe.fillStyle = 'rgba(0,0,0,0)'; probe.fillStyle = color; probe.fillRect(0, 0, 1, 1);
    const d = probe.getImageData(0, 0, 1, 1).data;
    return d[3] < 8 ? fallback : [d[0], d[1], d[2]];
  }
  const rgbStr = (r, g, b) => 'rgb(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ')';
  function pointInQuad(p, o, x, y) {
    let sign = 0;
    for (let k = 0; k < 4; k++) {
      const ax = p[o + k * 2], ay = p[o + k * 2 + 1], bx = p[o + ((k + 1) % 4) * 2], by = p[o + ((k + 1) % 4) * 2 + 1], cross = (bx - ax) * (y - ay) - (by - ay) * (x - ax);
      if (Math.abs(cross) < 1e-9) continue;
      const s = cross > 0 ? 1 : -1;
      if (sign === 0) sign = s; else if (s !== sign) return false;
    }
    return sign !== 0;
  }
  function quadPath(ctx, p, o, r) {
    if (r < 0.3) { ctx.moveTo(p[o], p[o + 1]); ctx.lineTo(p[o + 2], p[o + 3]); ctx.lineTo(p[o + 4], p[o + 5]); ctx.lineTo(p[o + 6], p[o + 7]); ctx.closePath(); return; }
    ctx.moveTo((p[o + 6] + p[o]) / 2, (p[o + 7] + p[o + 1]) / 2);
    for (let k = 0; k < 4; k++) { const b = (k + 1) % 4; ctx.arcTo(p[o + k * 2], p[o + k * 2 + 1], p[o + b * 2], p[o + b * 2 + 1], r); }
    ctx.closePath();
  }

  // opt: { data: [{date, count}], endDate, palette, title, unit, unitPlural, view, locale, onCellClick }
  window.k9Skyline = function (opt) {
    const locale = opt.locale || T(k9Lang.locale), unit = opt.unit || T('Eintrag'), plural = opt.unitPlural || T('Einträge'), duration = opt.duration || 1300, heightScale = opt.heightScale || 1;
    const end = opt.endDate ? dayMs(opt.endDate) : dayMs(new Date().toISOString());
    const grid = buildGridModel(opt.data || [], end, 1);
    const model = Object.assign({}, grid, { stats: computeStats(grid.cells), months: monthLabels(grid.cells, grid.weeks, locale) });
    const nf = new Intl.NumberFormat(locale), df = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', timeZone: T('UTC') });
    const dfy = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: T('UTC') });
    const dfl = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: T('UTC') });
    const noun = (n) => (n === 1 ? unit : plural);
    const range = (a, b, y) => (!a || !b ? '–' : (y ? dfy : df).format(dayMs(a)) + ' – ' + (y ? dfy : df).format(dayMs(b)));
    let view = opt.view || '3d', legendLevel = -1;
    const st = model.stats;
    const statDefs = [
      [T('Gesamt im Jahr'), nf.format(st.total), noun(st.total), range(st.first, st.last, true)],
      [T('Stärkster Tag'), nf.format(st.busiest.count), noun(st.busiest.count), st.busiest.date ? df.format(dayMs(st.busiest.date)) : '–'],
      [T('Längste Serie'), nf.format(st.longest.days), st.longest.days === 1 ? T('Tag') : T('Tage'), range(st.longest.start, st.longest.end)],
      [T('Aktuelle Serie'), nf.format(st.current.days), st.current.days === 1 ? T('Tag') : T('Tage'), range(st.current.start, st.current.end)]];
    const statVals = [];
    const stats = el('div', { class: 'sky-stats' }, statDefs.map(([label, value, u2, sub]) => { const v = el('b', {}, value); statVals.push(v); return el('div', {}, el('span', { class: 'sky-l' }, label), el('div', {}, v, el('em', {}, u2)), el('small', {}, sub)); }));
    const canvas = el('canvas', { tabindex: 0, role: 'img', 'aria-label': nf.format(st.total) + ' ' + noun(st.total) + ' zwischen ' + range(st.first, st.last, true) + T('. Mit den Pfeiltasten einzelne Tage lesen.') });
    const stage = el('div', { class: 'sky-stage' }, canvas);
    const tipText = el('span', {}), tip = el('div', { class: 'sky-tip', role: 'tooltip' }, tipText, el('i', {}));
    const slider = el('span', { class: 'sky-slide', 'aria-hidden': 'true' });
    const b2 = el('button', { type: 'button', title: T('Flaches Raster'), 'aria-label': T('Flaches Raster'), onclick: () => setView('2d') },
      svg('0 0 16 16', [{ tag: 'rect', x: 1.5, y: 1.5, width: 5.5, height: 5.5, rx: 1, fill: 'currentColor' }, { tag: 'rect', x: 9, y: 1.5, width: 5.5, height: 5.5, rx: 1, fill: 'currentColor' },
        { tag: 'rect', x: 1.5, y: 9, width: 5.5, height: 5.5, rx: 1, fill: 'currentColor' }, { tag: 'rect', x: 9, y: 9, width: 5.5, height: 5.5, rx: 1, fill: 'currentColor' }], {}, { width: '14px', height: '14px' }));
    const b3 = el('button', { type: 'button', title: T('3D-Skyline'), 'aria-label': T('3D-Skyline'), onclick: () => setView('3d') },
      svg('0 0 16 16', ['M8 1.2 14.2 4.6v6.8L8 14.8 1.8 11.4V4.6Z', 'M1.8 4.6 8 8l6.2-3.4M8 8v6.8'], { stroke: 'currentColor', 'stroke-width': 1.5 }, { width: '14px', height: '14px' }));
    const hint = el('span', { class: 'sky-hint' });
    const levelNames = [T('Keine ') + plural, T('Wenig'), T('Mittel'), T('Viel'), T('Sehr viel')], swatches = [];
    const legend = el('div', { class: 'sky-legend', onmouseleave: () => { legendLevel = -1; kickSafe(); } }, el('span', {}, T('Weniger')),
      levelNames.map((name, i) => { const b = el('button', { type: 'button', title: name, 'aria-label': name + ' hervorheben', onmouseenter: () => { legendLevel = i; kickSafe(); },
        onclick: () => { legendLevel = legendLevel === i ? -1 : i; kickSafe(); } }); swatches.push(b); return b; }), el('span', {}, T('Mehr')));
    const root = el('section', { class: 'sky' },
      el('header', {}, el('h3', {}, opt.title || [el('b', {}, nf.format(st.total)), ' ' + noun(st.total) + T(' im letzten Jahr')]), el('div', { class: 'sky-toggle', role: 'group', 'aria-label': T('Ansicht') }, slider, b2, b3)),
      el('div', { class: 'sky-frame' }, el('div', { class: 'sky-pad' }, stage, tip), stats, el('div', { class: 'sky-foot' }, hint, legend)));
    let kickSafe = () => {};
    const paintToggle = () => {
      const is3 = view === '3d';
      slider.style.transform = is3 ? T('translateX(100%)') : 'none';
      b2.className = is3 ? '' : 'on'; b3.className = is3 ? 'on' : '';
      b2.setAttribute('aria-pressed', String(!is3)); b3.setAttribute('aria-pressed', String(is3));
      hint.textContent = is3 ? T('Ziehen dreht die Ansicht · Doppelklick setzt zurück') : T('Über einen Tag fahren für Details · Pfeiltasten wandern durchs Raster');
    };
    function setView(v) { if (v === view) return; view = v; paintToggle(); setTarget(); if (opt.onView) opt.onView(v); }

    const ctx = canvas.getContext('2d'), reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = reduceMq.matches, t = 0, target = 0, entered = false, yaw = 0, elev = 0, yawGoal = 0, elevGoal = 0;
    let W = 0, H2 = 0, H3 = 0, Hmax = 0, lastH = -1, dpr = 1, gutter = 30, labelW = 30, font = '10px sans-serif';
    const col = new Float32Array(15), colGoal = new Float32Array(15);
    let colReady = false, fg = [23, 23, 23], bg = [255, 255, 255], isDark = false;
    const n = model.cells.length, weeks = model.weeks;
    const wk = new Float32Array(n), dy = new Float32Array(n), lv = new Uint8Array(n), hgt = new Float32Array(n), zs = new Float32Array(n), hover = new Float32Array(n), dim = new Float32Array(n);
    const polys = new Float32Array(n * 24), faces = new Uint8Array(n), order = Array.from({ length: n }, (_, i) => i);
    for (let i = 0; i < n; i++) { const c = model.cells[i]; wk[i] = c.week; dy[i] = c.day; lv[i] = c.level; hgt[i] = barHeight(c.count, model.max, heightScale); }
    const months = model.months, weekdayRows = [], wf = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: T('UTC') });
    for (let d = 0; d < 7 && d < n; d++) { const dow = new Date(dayMs(model.cells[d].date)).getUTCDay(); if (dow === 1 || dow === 3 || dow === 5) weekdayRows.push({ day: d, label: wf.format(dayMs(model.cells[d].date)) }); }
    let hovered = -1, pinned = -1, activeIdx = -1, tipW = 0, raf = 0, last = 0, dead = false;

    function retheme() {
      if (dead) return;
      if (W && !root.isConnected) { destroy(); return; }
      const cs = getComputedStyle(root);
      fg = toRGB(cs.color, [23, 23, 23]) || [23, 23, 23];
      bg = toRGB(cs.backgroundColor, null) || (luminance(fg) > 0.5 ? [10, 10, 10] : [255, 255, 255]);
      isDark = luminance(bg) < 0.45;
      font = '400 10px ' + (cs.fontFamily || 'sans-serif');
      const pal = (PALETTES[opt.palette] || PALETTES.dominion)[isDark ? 'dark' : 'light'];
      const all = [mixRGB(bg, fg, isDark ? 0.11 : 0.075)].concat(pal.map((c) => toRGB(c, fg) || fg));
      for (let k = 0; k < 5; k++) for (let ch = 0; ch < 3; ch++) colGoal[k * 3 + ch] = all[k][ch];
      if (!colReady || reduced) { col.set(colGoal); colReady = true; }
      ctx.font = font;
      labelW = Math.ceil(Math.max(20, ...weekdayRows.map((r) => ctx.measureText(r.label).width))) + 8;
      all.forEach((c, i) => { swatches[i].style.background = rgbStr(c[0], c[1], c[2]); });
      const top = all[isDark ? 4 : 3];
      statVals.forEach((v) => { v.style.color = rgbStr(top[0], top[1], top[2]); });
      kick();
    }
    function extent(cam, e, full) {
      const w = lerp(0.78, 0.9, e), off = (1 - w) / 2;
      let minx = Infinity, maxx = -Infinity, miny = Infinity, maxy = -Infinity;
      const add = (x, y, z) => { const p = project(cam, x, y, z); if (p[0] < minx) minx = p[0]; if (p[0] > maxx) maxx = p[0]; if (p[1] < miny) miny = p[1]; if (p[1] > maxy) maxy = p[1]; };
      for (let i = 0; i < n; i++) {
        const x0 = wk[i] + off, y0 = dy[i] + off, z = full ? hgt[i] * e : zs[i];
        add(x0, y0, z); add(x0 + w, y0, z); add(x0, y0 + w, z); add(x0 + w, y0 + w, 0); add(x0, y0 + w, 0); add(x0 + w, y0, 0);
      }
      add(0, 7 + 1.5 * e, 0); add(weeks, 7 + 1.5 * e, 0);
      return { minx, maxx, miny, maxy };
    }
    function relayout() {
      const w = Math.round(stage.clientWidth);
      if (!w || !n) return;
      W = w; gutter = W < 520 ? 0 : labelW; dpr = Math.min(2, window.devicePixelRatio || 1);
      const e2 = extent(camera(0), 0, true);
      H2 = 20 + 4 + ((e2.maxy - e2.miny) / (e2.maxx - e2.minx)) * (W - gutter - 4);
      const e3 = extent(camera(1), 1, true), natural = ((e3.maxy - e3.miny) / (e3.maxx - e3.minx)) * (W - 40) + 40;
      H3 = Math.max(Math.min(natural, W * 0.72, 460), Math.min(natural, 240));
      Hmax = Math.ceil(Math.max(H2, H3));
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(Hmax * dpr); canvas.style.width = W + 'px'; canvas.style.height = Hmax + 'px';
      lastH = -1;
      draw();
    }
    function draw() {
      if (!W || !n) return;
      const e = easeInOut(t), cam = camera(e, yaw, elev), Hc = lerp(H2, H3, e);
      if (Math.abs(Hc - lastH) > 0.2) { stage.style.height = Hc.toFixed(1) + 'px'; lastH = Hc; }
      for (let i = 0; i < n; i++) zs[i] = riseAt(t, wk[i], weeks, dy[i]) * hgt[i];
      const b = extent(cam, e, false), pad = lerp(2, 20, e), left = pad + gutter * (1 - e), top = pad + 20 * (1 - e), aw = W - left - pad, ah = Hc - top - pad;
      const bw = Math.max(1e-6, b.maxx - b.minx), bh = Math.max(1e-6, b.maxy - b.miny), s = Math.min(aw / bw, ah / bh);
      const ox = left + (aw - bw * s) / 2 - b.minx * s, oy = top + (ah - bh * s) / 2 - b.miny * s, cs = cam.cs, sn = cam.sn, se = cam.se, ce = cam.ce;
      const px = (x, y) => ox + (x * cs - y * sn) * s, py = (x, y, z) => oy + ((x * sn + y * cs) * se - z * ce) * s;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, Hmax);
      order.sort((a, c) => (wk[a] + 0.5) * sn + (dy[a] + 0.5) * cs - ((wk[c] + 0.5) * sn + (dy[c] + 0.5) * cs));
      const w = lerp(0.78, 0.9, e), off = (1 - w) / 2, radius = lerp(0.17, 0.03, e) * s, outline = (1 - e) * 0.07, lift = 0.7 * e, ex = col[0], ey = col[1], ez = col[2];
      const fgs = fg[0] + ',' + fg[1] + ',' + fg[2];
      for (let k = 0; k < n; k++) {
        const i = order[k], x0 = wk[i] + off, y0 = dy[i] + off, x1 = x0 + w, y1 = y0 + w, z = zs[i] + hover[i] * lift, o = i * 24;
        polys[o] = px(x0, y0); polys[o + 1] = py(x0, y0, z); polys[o + 2] = px(x1, y0); polys[o + 3] = py(x1, y0, z);
        polys[o + 4] = px(x1, y1); polys[o + 5] = py(x1, y1, z); polys[o + 6] = px(x0, y1); polys[o + 7] = py(x0, y1, z);
        polys[o + 8] = px(x0, y1); polys[o + 9] = py(x0, y1, 0); polys[o + 10] = px(x1, y1); polys[o + 11] = py(x1, y1, 0);
        polys[o + 12] = polys[o + 4]; polys[o + 13] = polys[o + 5]; polys[o + 14] = polys[o + 6]; polys[o + 15] = polys[o + 7];
        polys[o + 16] = px(x1, y0); polys[o + 17] = py(x1, y0, 0); polys[o + 18] = polys[o + 10]; polys[o + 19] = polys[o + 11];
        polys[o + 20] = polys[o + 4]; polys[o + 21] = polys[o + 5]; polys[o + 22] = polys[o + 2]; polys[o + 23] = polys[o + 3];
        const tall = z * ce * s;
        let f = 0;
        if (tall > 0.35 && w * cs * s > 0.35) f |= 1;
        if (tall > 0.35 && w * sn * s > 0.35) f |= 2;
        faces[i] = f;
        const Lx = lv[i] * 3;
        let r = col[Lx], g = col[Lx + 1], bl = col[Lx + 2];
        const d = dim[i], hv = hover[i];
        if (d > 0.002) { r += (ex - r) * 0.72 * d; g += (ey - g) * 0.72 * d; bl += (ez - bl) * 0.72 * d; }
        if (hv > 0.002) { const m = 0.16 * hv; r += (fg[0] - r) * m; g += (fg[1] - g) * m; bl += (fg[2] - bl) * m; }
        if (f & 1) { ctx.beginPath(); quadPath(ctx, polys, o + 8, 0); ctx.fillStyle = rgbStr(r * 0.84, g * 0.84, bl * 0.84); ctx.fill(); }
        if (f & 2) { ctx.beginPath(); quadPath(ctx, polys, o + 16, 0); ctx.fillStyle = rgbStr(r * 0.68, g * 0.68, bl * 0.68); ctx.fill(); }
        ctx.beginPath(); quadPath(ctx, polys, o, radius); ctx.fillStyle = rgbStr(r, g, bl); ctx.fill();
        if (outline > 0.004) { ctx.strokeStyle = 'rgba(' + fgs + ',' + outline.toFixed(3) + ')'; ctx.lineWidth = 1; ctx.stroke(); }
        if (hv > 0.02) { ctx.strokeStyle = 'rgba(' + fgs + ',' + (0.85 * hv).toFixed(3) + ')'; ctx.lineWidth = 1.5; ctx.stroke(); }
      }
      const muted = mixRGB(bg, fg, 0.55), ms = Math.round(muted[0]) + ',' + Math.round(muted[1]) + ',' + Math.round(muted[2]);
      ctx.font = font;
      const a2 = 1 - smoothstep(0, 0.4, e), a3 = smoothstep(0.62, 1, e);
      if (a2 > 0.004) {
        ctx.fillStyle = 'rgba(' + ms + ',' + a2.toFixed(3) + ')'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
        let edge = -Infinity;
        for (const m of months) { const x = px(m.week + off, -0.3), tw = ctx.measureText(m.label).width; if (x < edge || x + tw > W) continue; ctx.fillText(m.label, x, py(m.week + off, -0.3, 0) - 3); edge = x + tw + 6; }
        ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
        if (gutter > 0) for (const r of weekdayRows) ctx.fillText(r.label, px(0, r.day + 0.5) - 6, py(0, r.day + 0.5, 0));
      }
      if (a3 > 0.004) {
        ctx.fillStyle = 'rgba(' + ms + ',' + a3.toFixed(3) + ')'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        let edge = -Infinity;
        for (const m of months) { const x = px(m.week + 0.5, 7.3), tw = ctx.measureText(m.label).width; if (x < edge || x + tw > W) continue; ctx.fillText(m.label, x, py(m.week + 0.5, 7.3, 0) + 2); edge = x + tw + 10; }
      }
      if (activeIdx >= 0 && activeIdx < n) {
        const i = activeIdx, z = zs[i] + hover[i] * lift, tx = px(wk[i] + 0.5, dy[i] + 0.5);
        const ty = Math.min(py(wk[i] + off, dy[i] + off, z), py(wk[i] + off + w, dy[i] + off, z), py(wk[i] + off, dy[i] + off + w, z));
        const half = tipW / 2, cx = Math.min(W - half - 2, Math.max(half + 2, tx));
        tip.style.transform = 'translate(' + (cx - half).toFixed(1) + 'px,' + (ty - 8).toFixed(1) + T('px) translateY(-100%)');
        tip.style.setProperty('--arrow', (tx - cx + half).toFixed(1) + 'px');
      }
    }
    function tick(now) {
      raf = 0;
      if (dead) return;
      if (W && !root.isConnected) { destroy(); return; }
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
      let moving = false;
      if (t !== target) { const step = reduced ? 1 : (dt * 1000) / duration; t = target > t ? Math.min(target, t + step) : Math.max(target, t - step); moving = true; }
      const ko = reduced ? 1 : 1 - Math.exp(-dt * 12);
      yaw += (yawGoal - yaw) * ko; elev += (elevGoal - elev) * ko;
      if (Math.abs(yawGoal - yaw) > 1e-4 || Math.abs(elevGoal - elev) > 1e-4) moving = true; else { yaw = yawGoal; elev = elevGoal; }
      const kc = reduced ? 1 : 1 - Math.exp(-dt * 7);
      for (let k = 0; k < 15; k++) { const d = colGoal[k] - col[k]; if (Math.abs(d) > 0.4) { col[k] += d * kc; moving = true; } else col[k] = colGoal[k]; }
      const kh = reduced ? 1 : 1 - Math.exp(-dt * 16), kd = reduced ? 1 : 1 - Math.exp(-dt * 10);
      for (let i = 0; i < n; i++) {
        const hg = i === activeIdx ? 1 : 0, dg = legendLevel >= 0 && lv[i] !== legendLevel ? 1 : 0, h = hover[i], d = dim[i];
        if (h !== hg) { hover[i] = Math.abs(hg - h) < 0.003 ? hg : h + (hg - h) * kh; moving = true; }
        if (d !== dg) { dim[i] = Math.abs(dg - d) < 0.003 ? dg : d + (dg - d) * kd; moving = true; }
      }
      draw();
      if (moving) raf = requestAnimationFrame(tick);
    }
    function kick() { if (raf || dead) return; last = performance.now(); raf = requestAnimationFrame(tick); }
    kickSafe = kick;
    function refreshActive() {
      const next = hovered >= 0 ? hovered : pinned;
      if (next === activeIdx) return;
      activeIdx = next;
      const c = model.cells[next];
      tip.style.opacity = c ? 1 : 0;
      if (c) {
        tipText.replaceChildren(el('strong', {}, c.count ? nf.format(c.count) + ' ' + noun(c.count) : T('Keine ') + plural), el('span', {}, ' am ' + dfl.format(dayMs(c.date))));
        tipW = tip.offsetWidth;
      }
      kick();
    }
    function hit(x, y) {
      for (let k = n - 1; k >= 0; k--) {
        const i = order[k], o = i * 24;
        if (pointInQuad(polys, o, x, y) || (faces[i] & 1 && pointInQuad(polys, o + 8, x, y)) || (faces[i] & 2 && pointInQuad(polys, o + 16, x, y))) return i;
      }
      return -1;
    }
    const local = (ev) => { const r = canvas.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
    let drag = null;
    canvas.addEventListener('pointerdown', (ev) => {
      if (ev.button !== 0) return;
      const can = target === 1;
      drag = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, yaw: yawGoal, elev: elevGoal, moved: false, orbit: can, mouse: ev.pointerType === 'mouse' };
      if (can) { try { canvas.setPointerCapture(ev.pointerId); } catch (e) { /* nicht nötig */ } }
    });
    canvas.addEventListener('pointermove', (ev) => {
      if (drag && drag.orbit && ev.pointerId === drag.id) {
        const dx = ev.clientX - drag.x, dyy = ev.clientY - drag.y;
        if (drag.moved || Math.hypot(dx, dyy) > 4) {
          drag.moved = true;
          yawGoal = Math.min(YAW_RANGE[1] - YAW_3D, Math.max(YAW_RANGE[0] - YAW_3D, drag.yaw + dx * 0.006));
          if (drag.mouse) elevGoal = Math.min(ELEV_RANGE[1] - ELEV_3D, Math.max(ELEV_RANGE[0] - ELEV_3D, drag.elev + dyy * 0.004));
          canvas.style.cursor = 'grabbing'; hovered = -1; refreshActive(); kick();
          return;
        }
      }
      if (ev.pointerType !== 'mouse') return;
      const p = local(ev), i = hit(p[0], p[1]);
      if (i !== hovered) { hovered = i; refreshActive(); }
      canvas.style.cursor = target === 1 ? 'grab' : i >= 0 ? 'pointer' : 'default';
    });
    canvas.addEventListener('pointerup', (ev) => {
      if (!drag || ev.pointerId !== drag.id) return;
      const moved = drag.moved; drag = null;
      if (canvas.hasPointerCapture(ev.pointerId)) canvas.releasePointerCapture(ev.pointerId);
      canvas.style.cursor = target === 1 ? 'grab' : 'default';
      if (moved) return;
      const p = local(ev), i = hit(p[0], p[1]);
      pinned = i === pinned ? -1 : i;
      if (ev.pointerType !== 'mouse') hovered = -1;
      refreshActive();
      if (i >= 0 && opt.onCellClick) opt.onCellClick(model.cells[i]);
    });
    canvas.addEventListener('pointercancel', () => { drag = null; });
    canvas.addEventListener('pointerleave', () => { if (!drag) { hovered = -1; refreshActive(); } });
    canvas.addEventListener('dblclick', () => { yawGoal = 0; elevGoal = 0; kick(); });
    canvas.addEventListener('keydown', (ev) => {
      if (![T('ArrowLeft'), T('ArrowRight'), T('ArrowUp'), T('ArrowDown'), T('Home'), T('End'), T('Escape')].includes(ev.key) || !n) return;
      ev.preventDefault();
      if (ev.key === 'Escape') { pinned = -1; hovered = -1; refreshActive(); return; }
      let i = pinned >= 0 ? pinned : activeIdx >= 0 ? activeIdx : n - 1;
      if (pinned >= 0 || activeIdx >= 0) i += { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1, Home: -n, End: n }[ev.key];
      pinned = Math.max(0, Math.min(n - 1, i)); hovered = -1; refreshActive();
    });
    canvas.addEventListener('blur', () => { pinned = -1; refreshActive(); });
    function setTarget() {
      const goal = view === '3d' ? 1 : 0;
      if (!entered || goal === target) return;
      target = goal;
      if (goal === 0) { yawGoal = 0; elevGoal = 0; }
      canvas.style.cursor = target === 1 ? 'grab' : 'default';
      kick();
    }
    paintToggle();
    const enter = () => { if (entered) return; entered = true; if (reduced) t = view === '3d' ? 1 : 0; setTarget(); };
    const io = new IntersectionObserver((entries) => { if (entries.some((en) => en.isIntersecting)) { enter(); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(stage);
    const ro = new ResizeObserver(() => { if (Math.round(stage.clientWidth) !== W) { if (!W) retheme(); relayout(); } });
    ro.observe(stage);
    const mo = new MutationObserver(() => setTimeout(retheme, 0));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] });
    const onReduce = () => { reduced = reduceMq.matches; kick(); };
    reduceMq.addEventListener('change', onReduce);
    function destroy() { dead = true; if (raf) cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); mo.disconnect(); reduceMq.removeEventListener('change', onReduce); }
    return root;
  };
})();

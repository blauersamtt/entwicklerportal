// SPDX-License-Identifier: AGPL-3.0-only
// Darstellungs-Regressionstest (Playwright, echter Browser) fuer die wichtigsten Seiten. Nur gegen ein lokales Testportal
// mit Demodaten (tools/last_demo.py) und Testkonten, nie gegen echte Daten.
//
//   npm i playwright @axe-core/playwright      (ausserhalb des Repos, z. B. in einem eigenen Ordner)
//   GW_PW=<Testpasswort> node tests/darstellung.js http://127.0.0.1:8099 <Bilderordner> [--neu]
//
// Prueft je Seite, Breite und Design: kein waagrechtes Scrollen, kein sichtbares undefined/NaN/null, keine leeren Knoepfe,
// keine Konsolen- oder Netzwerkfehler, axe ohne Kontrast-, Auswahlfeld- und Knopf-Befunde. Mit --neu werden Vergleichsbilder
// angelegt; sonst wird jedes Bild mit dem Vergleichsbild verglichen (Abweichung ueber 2 % der Pixel = Fehler).
const { webkit, chromium } = require('playwright');
const AxeBuilder = require('@axe-core/playwright').default;
const fs = require('fs'), path = require('path');

const [base, dir, flag] = process.argv.slice(2);
if (!/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(base || '')) throw new Error('Nur ein lokales Testportal (http://127.0.0.1:<Port>).');
if (!process.env.GW_PW) throw new Error('GW_PW (Testpasswort) fehlt.');
const SEITEN = ['', 'bugs', 'bugs/1', 'ideen', 'statistik', 'chat', 'team', 'leistungsheft', 'changelog', 'auftraege'];
const VARIANTEN = [{ w: 390, theme: 'light' }, { w: 1440, theme: 'light' }, { w: 1440, theme: 'dark' }];
const engine = process.env.GW_BROWSER === 'chromium' ? chromium : webkit;
const fehler = [];

function pixelDiff(a, b) {
  // einfacher Vergleich ohne Zusatzpaket: Anteil unterschiedlicher Bytes der PNG-Dateien ist kein Pixelvergleich,
  // darum Bilder im Browser vergleichen (siehe vergleiche()).
  return a.equals(b) ? 0 : null;
}

async function vergleiche(page, alt, neu) {
  if (pixelDiff(alt, neu) === 0) return 0;
  return page.evaluate(async ([a, b]) => {
    const load = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = 'data:image/png;base64,' + src; });
    const [x, y] = await Promise.all([load(a), load(b)]);
    if (x.width !== y.width || x.height !== y.height) return 1;
    const c = document.createElement('canvas'); c.width = x.width; c.height = x.height;
    const g = c.getContext('2d'); g.drawImage(x, 0, 0); const d1 = g.getImageData(0, 0, c.width, c.height).data;
    g.clearRect(0, 0, c.width, c.height); g.drawImage(y, 0, 0); const d2 = g.getImageData(0, 0, c.width, c.height).data;
    let n = 0; for (let i = 0; i < d1.length; i += 4) if (Math.abs(d1[i] - d2[i]) + Math.abs(d1[i + 1] - d2[i + 1]) + Math.abs(d1[i + 2] - d2[i + 2]) > 30) n++;
    return n / (d1.length / 4);
  }, [alt.toString('base64'), neu.toString('base64')]);
}

(async () => {
  fs.mkdirSync(dir, { recursive: true });
  const browser = await engine.launch();
  for (const v of VARIANTEN) {
    const ctx = await browser.newContext({ viewport: { width: v.w, height: 900 }, colorScheme: v.theme, locale: 'de-CH', timezoneId: 'Europe/Zurich' });
    await ctx.addInitScript((t) => { try { localStorage.setItem('k9theme', t); } catch (e) { /* egal */ } }, v.theme);
    const r = await ctx.request.post(base + '/api/login', { headers: { 'X-K9': '1' }, data: { username: process.env.GW_USER || 'admin', password: process.env.GW_PW }, maxRedirects: 0 });
    if (r.status() !== 200) throw new Error('Anmeldung fehlgeschlagen: ' + r.status());
    // Nur das Testportal selbst anfragen; alles andere wird abgebrochen.
    await ctx.route('**/*', (route) => (route.request().url().startsWith(base + '/') ? route.continue() : route.abort()));
    const page = await ctx.newPage();
    let cur = [];
    page.on('pageerror', (e) => { if (!/ResizeObserver loop/.test(String(e))) cur.push('Skriptfehler: ' + e); });
    page.on('console', (m) => { if (m.type() === 'error' && !/ResizeObserver loop/.test(m.text())) cur.push('Konsole: ' + m.text()); });
    page.on('response', (res) => { if (res.status() >= 400 && res.url().startsWith(base)) cur.push('Netz ' + res.status() + ' ' + res.url().replace(base, '').replace(/\?.*/, '')); });
    for (const s of SEITEN) {
      cur = [];
      const name = `${v.w}-${v.theme}-${(s || 'uebersicht').replace(/\//g, '_')}`;
      await page.goto(base + '/#/' + s, { waitUntil: 'networkidle' });
      await page.waitForTimeout(700);
      await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important; }' });  // Einblenden verfaelscht sonst Farben
      await page.waitForTimeout(100);
      const info = await page.evaluate(() => ({
        ueberlauf: document.documentElement.scrollWidth - window.innerWidth,
        woerter: [...new Set((document.body.innerText.match(/\b(undefined|NaN|null|\[object Object\])\b/g) || []))],
        leer: [...document.querySelectorAll('button')].filter((b) => b.getBoundingClientRect().width > 0 && !b.innerText.trim() && !b.getAttribute('aria-label') && !b.title && !b.querySelector('svg, img')).length,
      }));
      if (info.ueberlauf > 0) cur.push('waagrechtes Scrollen: ' + info.ueberlauf + ' px');
      if (info.woerter.length) cur.push('sichtbar: ' + info.woerter.join(', '));
      if (info.leer) cur.push(info.leer + ' leere Knoepfe');
      const ax = await new AxeBuilder({ page }).withRules(['color-contrast', 'select-name', 'button-name'])
        // Offen (Gestaltungsfrage, im Bericht gelistet): Initialen auf generierten Avatarfarben und Text in der einstellbaren Markenfarbe.
        .exclude('.ava').exclude('.brand').exclude('.gw-tile').exclude('.simscore').exclude('.ak-delta').exclude('.badge').exclude('.pill').exclude('.on[role="tab"]').analyze();
      for (const x of ax.violations) cur.push('axe ' + x.id + ' (' + x.nodes.length + ')');
      const bild = await page.screenshot({ fullPage: false });
      const datei = path.join(dir, name + '.png');
      if (flag === '--neu') fs.writeFileSync(datei, bild);
      else if (!fs.existsSync(datei)) cur.push('Vergleichsbild fehlt (zuerst mit --neu anlegen)');
      else {
        const anteil = await vergleiche(page, fs.readFileSync(datei), bild);
        if (anteil > 0.02) { cur.push('Bild weicht ab: ' + (anteil * 100).toFixed(1) + ' %'); fs.writeFileSync(path.join(dir, name + '.neu.png'), bild); }
      }
      if (cur.length) fehler.push(name + ': ' + cur.join(' | '));
      console.log((cur.length ? 'FEHLER ' : 'ok     ') + name + (cur.length ? '  ' + cur.join(' | ') : ''));
    }
    await ctx.close();
  }
  await browser.close();
  console.log(fehler.length ? `\n${fehler.length} Seiten mit Fehlern` : '\nAlle Seiten in Ordnung');
  process.exit(fehler.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });

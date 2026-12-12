/* Author credit, affiliation, copyright and terms: present, complete, in order and visible under every page of
   both distributable files (main learning system and Practice Lab), at phone, tablet and desktop widths, in print,
   and also written into each file's source. */
const fs = require('fs');
const path = require('path');
const { launch } = require('./pw');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const APPS = [
  { name: 'main', file: path.join(ROOT, 'Understanding-Islamic-Finance-MBA-Learning-System.html') },
  { name: 'lab', file: path.join(ROOT, 'Islamic-Finance-Practice-Lab.html') }
];
const LINES = [
  'Designed by: Arslan Ahmad',
  'Email: arslan2694@gmail.com',
  'MBA (Finance) Student | Bahria University, Islamabad',
  '© 2026 Arslan Ahmad. All rights reserved.',
  'This application is provided as freeware for educational and learning purposes. It may be used, shared and redistributed freely, provided that it remains unmodified and all original author credits, copyright notices and acknowledgements are preserved. Modification, rebranding, removal of author credits or commercial resale without the original author\'s prior written permission is prohibited.'
];
const MAIN_ROUTES = ['/', '/learn', '/chapter/9?tab=topics', '/topic/t9.8.3', '/glossary', '/concepts', '/concepts?view=flow', '/flashcards', '/flashcards/review?chapter=9&n=3', '/quiz', '/quiz/run?n=3', '/modes', '/mode/salam', '/products', '/product/import-murabaha', '/diagrams', '/diagram/murabaha', '/cases', '/case/cs-murabaha-1', '/compare', '/finder', '/numericals?p=pool-profit', '/tools?tool=musharakah-pl', '/play', '/play/build?id=salam', '/exam', '/exam/trainer?id=et-1', '/mock', '/planner', '/guided/crash45', '/timer', '/sources', '/search?q=murabaha', '/progress', '/settings', '/bookmarks', '/notes', '/practice', '/mistakes', '/no-such-page'];
const results = []; const ok = (n, c, x) => { results.push({ name: n, ok: !!c, extra: x }); console.log(c ? 'ok  ' : 'FAIL', n, c ? '' : JSON.stringify(x)); };

/* runs in the page: is the full notice there, in order, once, visible and inside the viewport width? */
function inspect(lines) {
  const norm = s => s.replace(/\s+/g, ' ').replace(/[‘’]/g, '\'').trim();
  const all = document.querySelectorAll('#credit'); const f = all[0];
  if (all.length !== 1 || !f) return { err: 'footer count ' + all.length };
  const txt = norm(f.textContent); let at = -1; const missing = [];
  lines.forEach(l => { const i = txt.indexOf(norm(l)); if (i < 0 || i < at) missing.push(l.slice(0, 40)); else at = i; });
  const cs = getComputedStyle(f), r = f.getBoundingClientRect();
  const hidden = [...f.querySelectorAll('.credit-name, .credit-mail, .credit-affil, .credit-copy, .credit-terms')].filter(e => { const s = getComputedStyle(e), b = e.getBoundingClientRect(); return s.visibility !== 'visible' || +s.opacity < 1 || !b.height || b.right > innerWidth + 1 || b.left < -1; }).map(e => e.className);
  const view = document.getElementById('view'), afterView = !!(view && (view.compareDocumentPosition(f) & Node.DOCUMENT_POSITION_FOLLOWING));
  const over = document.documentElement.scrollWidth - innerWidth;
  const wide = over > 1 ? [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1).slice(0, 4).map(e => e.tagName + '.' + String(e.className.baseVal == null ? e.className : e.className.baseVal).slice(0, 30)) : [];
  return { missing, hidden, shown: cs.display !== 'none' && r.height > 0, afterView, over, wide };
}

(async () => {
  const b = await launch();
  for (const app of APPS) {
    const html = fs.readFileSync(app.file, 'utf8'), head = html.slice(0, 1024);
    ok(app.name + ': source carries the author, affiliation, copyright and terms (top comment and meta tags)',
      /Designed by: Arslan Ahmad/.test(head) && head.includes('MBA (Finance) Student | Bahria University, Islamabad') && head.includes('© 2026 Arslan Ahmad. All rights reserved.') && /prior written\s+permission is prohibited/.test(html.slice(0, 2048)) &&
      /<meta name="author" content="Arslan Ahmad">/.test(html) && /<meta name="copyright" content="&copy; 2026 Arslan Ahmad/.test(html) && /<meta charset/i.test(head));
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); const page = await ctx.newPage();
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.goto('file://' + app.file); await page.waitForTimeout(500); await page.evaluate(() => { IFL.store.update(s => { s.settings.theme = 'system'; }); IFL.applyTheme(); }); /* light is the default; follow the emulated scheme */
    const routes = app.name === 'main' ? MAIN_ROUTES : await page.evaluate(() => ['/', '/diagrams', '/play', '/play/build', '/play/match', '/play/sort', '/numericals', '/tools', '/no-such-page']
      .concat(IFL.data.diagrams.map(d => '/diagram/' + d.id), IFL.numericals.map(g => '/numericals?p=' + g.id), Object.keys(IFL.calcTypes).map(k => '/tools?tool=' + k)));
    const bad = [];
    for (const r of routes) {
      await page.evaluate(h => { location.hash = '#' + h; }, r); await page.waitForTimeout(app.name === 'main' ? 120 : 50);
      const s = await page.evaluate(inspect, LINES);
      if (s.err || s.missing.length || s.hidden.length || !s.shown || !s.afterView) bad.push({ r, s });
    }
    ok(app.name + ': full notice under all ' + routes.length + ' pages, in order, visible, below the page content', bad.length === 0, bad.slice(0, 4));
    const sizes = [];
    for (const [w, theme] of [[320, 'light'], [390, 'dark'], [768, 'light'], [1024, 'dark'], [1440, 'light']]) {
      await page.setViewportSize({ width: w, height: 860 }); await page.emulateMedia({ colorScheme: theme });
      for (const r of ['/', app.name === 'main' ? '/mode/murabaha' : '/diagram/murabaha', '/tools?tool=dm-schedule']) {
        await page.evaluate(h => { location.hash = '#' + h; }, r); await page.waitForTimeout(150);
        const s = await page.evaluate(inspect, LINES);
        const g = await page.evaluate(() => { const px = e => parseFloat(getComputedStyle(e).fontSize); const f = document.getElementById('credit'); return { terms: px(f.querySelector('.credit-terms')), name: px(f.querySelector('.credit-name strong')), h: Math.round(f.getBoundingClientRect().height) }; });
        if (s.missing.length || s.hidden.length || s.over > 1 || g.terms < 12.5 || g.terms >= g.name) sizes.push({ w, theme, r, s, g });
      }
    }
    ok(app.name + ': readable and inside the screen at 320 / 390 / 768 / 1024 / 1440 px, light and dark (terms at least 12.5px, smaller than the name)', sizes.length === 0, sizes.slice(0, 3));
    await page.setViewportSize({ width: 1000, height: 900 }); await page.emulateMedia({ media: 'print' });
    await page.evaluate(() => { location.hash = '#/'; }); await page.waitForTimeout(200);
    const pr = await page.evaluate(inspect, LINES);
    ok(app.name + ': notice is kept when the page is printed', pr.shown && !pr.missing.length && !pr.hidden.length, pr);
    await page.emulateMedia({ media: 'screen' });
    ok(app.name + ': no JS errors', errs.length === 0, errs.slice(0, 3));
    await ctx.close();
  }
  const failed = results.filter(r => !r.ok); console.log('checks:', results.length, 'failed:', failed.length);
  fs.writeFileSync(__dirname + '/footer-result.json', JSON.stringify(results, null, 1));
  await b.close(); process.exit(failed.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

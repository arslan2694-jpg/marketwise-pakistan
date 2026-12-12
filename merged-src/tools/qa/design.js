/* Full learning system — visual design QA: branding in the header, section colours, page banners and headers,
   dashboard launchers, navigation feedback, rendered text contrast (light and dark, including text on gradients),
   reduced motion, phone tab bar and overflow at 320–1440px. */
const { launch, FILE } = require('./pw');
const results = []; const ok = (n, c, x) => { results.push({ name: n, ok: !!c, extra: c ? undefined : x }); console.log(c ? 'ok  ' : 'FAIL', n, c ? '' : JSON.stringify(x)); };

const SECTIONS = { '/': 'home', '/today': 'home', '/learn': 'learn', '/chapter/1': 'learn', '/topic/t9.8.3': 'learn', '/concepts': 'learn', '/glossary': 'learn',
  '/quiz': 'practise', '/practice': 'practise', '/flashcards': 'practise', '/mistakes': 'practise', '/play': 'practise',
  '/modes': 'apply', '/products': 'apply', '/diagrams': 'apply', '/diagram/murabaha': 'apply', '/cases': 'apply', '/compare': 'apply', '/finder': 'apply',
  '/numericals': 'calculate', '/tools': 'calculate', '/exam': 'exam', '/exam/trainer': 'exam', '/revision-cards': 'exam', '/mock': 'exam', '/planner': 'exam',
  '/guided': 'study', '/guided/crash45': 'study', '/timer': 'study', '/search': 'reference', '/sources': 'reference',
  '/progress': 'personal', '/bookmarks': 'personal', '/notes': 'personal', '/settings': 'personal' };
const CONTRAST_ROUTES = ['/', '/today', '/learn', '/chapter/1', '/topic/t9.8.3', '/quiz', '/quiz/run?n=3', '/flashcards', '/flashcards/review?chapter=9&n=3', '/modes', '/products', '/diagram/murabaha',
  '/cases', '/numericals', '/tools', '/exam', '/mock', '/guided', '/timer', '/glossary', '/search?q=riba', '/progress', '/settings', '/play'];
const OVERFLOW_ROUTES = ['/', '/today', '/learn', '/chapter/1', '/topic/t9.8.3', '/quiz', '/flashcards', '/modes', '/mode/murabaha', '/products', '/diagram/murabaha', '/compare', '/numericals', '/exam', '/mock', '/guided/crash45', '/timer', '/glossary', '/progress', '/settings'];

/* runs in the page: WCAG contrast of visible text against what is actually behind it (solid colours, translucent
   layers and every stop of a gradient, whichever is worst). Decorative (aria-hidden) and disabled items are skipped. */
function contrastAudit() {
  const SEL = ['.brand-text strong', '.brand-text small', '.nav-label', '#nav .nav-link', '#nav .nav-toggle', '.nav-meter', '.bottom-nav a > span:last-child', '.streak-pill',
    '#view h1', '#view h2', '#view h3', '#view p', '#view .eyebrow', '#view .badge', '#view .chip', '#view .btn', '#view .ui-launch-t strong', '#view .ui-launch-t .small', '#view .ui-launch-pct',
    '#view .strip-item .l', '#view .strip-item .v', '#view .mt-n', '#view .stat .l', '#view .stat .v', '#view .ui-part-n', '#view .today-mark', '#view .opt', '#view .opt .key', '#view .grade-bar .btn',
    '#view .crumbs a', '#view .seg button', '#view label', '#view td', '#view th', '#view .small', '#view .muted', '#view .text-2', '#view .play-card h3', '#view .chapter-card .num'];
  const parse = s => { const out = []; const re = /rgba?\(([^)]+)\)|color\(srgb ([^)]+)\)/g; let m; while ((m = re.exec(s))) { if (m[1]) { const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); out.push([v[0], v[1], v[2], v[3] == null ? 1 : v[3]]); } else { const v = m[2].split(/[ /]+/).filter(Boolean).map(Number); out.push([v[0] * 255, v[1] * 255, v[2] * 255, v[3] == null ? 1 : v[3]]); } } return out; };
  const over = (top, under) => [0, 1, 2].map(i => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  const lum = c => { const a = c.slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  /* all candidate backdrops for an element: layers from the element outwards until an opaque colour */
  function backdrops(el) {
    const chain = []; let base = null;
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      const grad = /gradient/.test(cs.backgroundImage) ? parse(cs.backgroundImage) : null;
      const col = parse(cs.backgroundColor)[0];
      if (grad && grad.length) chain.push({ grad });
      if (col && col[3] > 0) { if (col[3] >= 0.999 && !(grad && grad.some(g => g[3] < 0.999))) { base = col; break; } chain.push({ col }); }
    }
    if (!base) base = parse(getComputedStyle(document.body).backgroundColor)[0] || [255, 255, 255, 1];
    let cands = [base];
    for (let i = chain.length - 1; i >= 0; i--) {
      const L = chain[i];
      if (L.col) cands = cands.map(c => over(L.col, c));
      else { const next = []; cands.forEach(c => L.grad.forEach(g => next.push(over(g, c)))); cands = next.slice(0, 24); }
    }
    return cands;
  }
  const fails = []; const seen = new Set();
  document.querySelectorAll(SEL.join(',')).forEach(el => {
    if (seen.has(el)) return; seen.add(el);
    if (el.closest('[aria-hidden="true"], [hidden], .credit') || el.matches(':disabled, [aria-disabled="true"]') || el.closest('button:disabled')) return;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
    const own = Array.from(el.childNodes).some(n => n.nodeType === 3 && n.textContent.trim()); if (!own) return;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity < 0.99) return;
    const fg = parse(cs.color)[0]; if (!fg || fg[3] < 0.05) return; /* gradient-clipped text (score, countdown) is decorative styling of a number also given in words */
    let op = 1; for (let e = el.parentElement; e; e = e.parentElement) op *= +getComputedStyle(e).opacity; if (op < 0.99) return;
    const size = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700, large = size >= 24 || (bold && size >= 18.66);
    const worst = Math.min.apply(null, backdrops(el).map(b => ratio(over(fg, b), b)));
    if (worst < (large ? 3 : 4.5)) fails.push({ el: el.tagName.toLowerCase() + '.' + String(el.className).split(' ').slice(0, 2).join('.'), text: el.textContent.trim().slice(0, 30), ratio: +worst.toFixed(2) });
  });
  return fails;
}

(async () => {
  const b = await launch();
  const errs = [];
  /* ---------- branding, navigation, sections and banners at desktop width ---------- */
  {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 760 } }); const page = await ctx.newPage();
    page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await page.goto(FILE + '#/'); await page.waitForTimeout(500);
    const head = await page.evaluate(() => ({ top: document.querySelector('.topbar').textContent.replace(/\s+/g, ' '), brand: document.querySelector('.brand-text') && document.querySelector('.brand-text').textContent.replace(/\s+/g, ' ').trim(),
      logo: !!document.querySelector('.brand svg.ui-logo'), eyebrow: (document.querySelector('#view .ui-hero .eyebrow') || {}).textContent || '', h1: (document.querySelector('#view h1') || {}).textContent || '', title: document.title }));
    ok('header shows the platform name without the author\'s name (no "Ayub" in the top bar, brand, dashboard eyebrow or tab title)', !/ayub/i.test(head.top + head.eyebrow + head.h1 + head.title), head);
    ok('brand reads "Islamic Finance · MBA Learning System" next to an inline logo', /Islamic Finance/.test(head.brand) && /MBA Learning System/.test(head.brand) && head.logo, head);

    const nav = await page.evaluate(() => {
      const groups = Array.from(document.querySelectorAll('#nav .nav-group'));
      return { groups: groups.length, coloured: groups.filter(g => /\bsec-[a-z]+\b/.test(g.className)).length,
        linksWithoutIcon: Array.from(document.querySelectorAll('#nav .nav-group > a.nav-link')).filter(a => !a.querySelector('.nav-ico svg')).map(a => a.textContent.trim()),
        dots: document.querySelectorAll('#nav .nav-sub .nav-pdot').length };
    });
    ok('sidebar: every group carries a section colour and every link an icon tile (' + nav.groups + ' groups)', nav.groups >= 9 && nav.coloured === nav.groups && !nav.linksWithoutIcon.length, nav);
    ok('sidebar: the chapter sub-links carry part colour dots', nav.dots === 4, nav);

    const wrongSection = [], noHead = [], accents = {};
    for (const r of Object.keys(SECTIONS)) {
      await page.evaluate(h => { location.hash = '#' + h; }, r); await page.waitForTimeout(260);
      const s = await page.evaluate(() => ({ sec: document.documentElement.getAttribute('data-section'), accent: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(),
        head: !!document.querySelector('#view .lab-banner, #view .ui-headcard, #view .ui-hero, #view .lesson-body header'),
        artHidden: Array.from(document.querySelectorAll('#view svg.lab-art')).every(s => s.closest('[aria-hidden="true"]') || s.getAttribute('aria-hidden') === 'true'),
        current: (() => { const a = document.querySelector('#nav a[aria-current="page"]'), box = document.getElementById('nav'); if (!a) return 'none'; const ar = a.getBoundingClientRect(), br = box.getBoundingClientRect(); return ar.top >= br.top - 1 && ar.bottom <= br.bottom + 1 ? 'visible' : 'hidden'; })() }));
      if (s.sec !== SECTIONS[r]) wrongSection.push({ r, got: s.sec, want: SECTIONS[r] });
      if (!s.head || !s.artHidden) noHead.push({ r, head: s.head, artHidden: s.artHidden });
      if (s.current === 'hidden') noHead.push({ r, navLinkOutOfView: true });
      accents[s.sec] = s.accent;
    }
    ok('each page sets its section colour (' + Object.keys(SECTIONS).length + ' routes in 9 sections)', !wrongSection.length, wrongSection);
    ok('the nine sections use nine distinct accent colours', new Set(Object.values(accents)).size === 9, accents);
    ok('every page opens with a banner or header card; illustrations are hidden from assistive technology; the current sidebar link is scrolled into view', !noHead.length, noHead);

    /* dashboard launchers */
    await page.evaluate(() => { location.hash = '#/'; }); await page.waitForTimeout(400);
    const tiles = await page.evaluate(() => Array.from(document.querySelectorAll('#view a.ui-launch-tile')).map(a => ({ href: a.getAttribute('href'), text: a.textContent.replace(/\s+/g, ' ').trim(), sec: (a.className.match(/sec-(\w+)/) || [])[1] })));
    ok('dashboard: eight colour-coded launchers with live counts', tiles.length === 8 && tiles.every(t => t.sec && !/undefined|NaN|null/.test(t.text) && /\d/.test(t.text) || /Exam|Guided/.test(t.text)), tiles);
    const dead = [];
    for (const t of tiles) {
      await page.evaluate(h => { location.hash = h; }, t.href); await page.waitForTimeout(300);
      const h1 = await page.evaluate(() => (document.querySelector('#view h1') || {}).textContent || '');
      if (!h1 || /not found/i.test(h1)) dead.push(t.href);
    }
    ok('dashboard: every launcher opens a working page', !dead.length, dead);
    await page.evaluate(() => { location.hash = '#/'; }); await page.waitForTimeout(400);
    const dash = await page.evaluate(() => ({ strip: Array.from(document.querySelectorAll('.stat-strip .strip-item')).filter(a => a.querySelector('.ui-strip-ico svg')).length,
      mastery: Array.from(document.querySelectorAll('.mastery-tile')).filter(a => /\bpart-[123]\b/.test(a.className)).length, art: !!document.querySelector('.ui-hero-art svg.lab-art') }));
    ok('dashboard: statistics have icons, mastery tiles take their part colour, hero has an illustration', dash.strip >= 5 && dash.mastery === 18 && dash.art, dash);

    /* theme button icon follows the setting */
    const icons = [];
    for (let i = 0; i < 3; i++) { icons.push(await page.evaluate(() => document.querySelector('#theme-btn svg').innerHTML)); await page.click('#theme-btn'); await page.waitForTimeout(150); }
    ok('theme button shows a sun, moon or monitor for the current setting', new Set(icons).size === 3, icons.length);
    await ctx.close();
  }

  /* ---------- rendered text contrast, light and dark ---------- */
  for (const [scheme, w] of [['light', 1280], ['dark', 1280], ['light', 390], ['dark', 390]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: scheme }); const page = await ctx.newPage();
    page.on('pageerror', e => errs.push(e.message));
    await page.goto(FILE + '#/'); await page.waitForTimeout(400);
    const fails = [];
    for (const r of (w < 500 ? CONTRAST_ROUTES.slice(0, 10) : CONTRAST_ROUTES)) {
      await page.evaluate(h => { location.hash = '#' + h; }, r); await page.waitForTimeout(700); /* let entrance animations finish */
      (await page.evaluate(contrastAudit)).forEach(f => fails.push(Object.assign({ r }, f)));
    }
    if (w > 500) { /* every mode-category colour: mode pages and the selected state of each category filter */
      for (const r of await page.evaluate(() => IFL.data.modes.map(m => '/mode/' + m.id))) { await page.evaluate(h => { location.hash = '#' + h; }, r); await page.waitForTimeout(250); (await page.evaluate(contrastAudit)).filter(f => /eyebrow|badge/.test(f.el)).forEach(f => fails.push(Object.assign({ r }, f))); }
      await page.evaluate(() => { location.hash = '#/modes'; }); await page.waitForTimeout(500);
      const n = await page.evaluate(() => document.querySelectorAll('#view .ui-cat-chip').length);
      for (let i = 0; i < n; i++) { await page.evaluate(i => document.querySelectorAll('#view .ui-cat-chip')[i].click(), i); await page.waitForTimeout(450); (await page.evaluate(contrastAudit)).filter(f => /chip/.test(f.el)).forEach(f => fails.push(Object.assign({ r: '/modes chip ' + i }, f))); }
    }
    ok('text contrast meets WCAG AA on rendered pages (' + scheme + ', ' + w + 'px), including text on gradients', !fails.length, fails.slice(0, 12));
    await ctx.close();
  }

  /* ---------- reduced motion, phone tab bar and overflow ---------- */
  {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }); const page = await ctx.newPage();
    await page.goto(FILE + '#/'); await page.waitForTimeout(400);
    const anim = await page.evaluate(() => Array.from(document.querySelectorAll('.ui-launch-tile, .mastery-tile, .art-float, .art-card, .art-spark, #view .card')).filter(e => getComputedStyle(e).animationName !== 'none').length);
    ok('reduced motion (system setting): launchers, tiles and illustrations do not animate', anim === 0, anim);
    await ctx.close();
    const ctx2 = await b.newContext({ viewport: { width: 1280, height: 800 } }); const p2 = await ctx2.newPage();
    await p2.goto(FILE + '#/'); await p2.waitForTimeout(300);
    await p2.evaluate(() => { IFL.store.state.settings.reduceMotion = true; IFL.applyTheme(); location.hash = '#/learn'; }); await p2.waitForTimeout(400);
    const anim2 = await p2.evaluate(() => Array.from(document.querySelectorAll('.chapter-card, .art-float, .art-card, #view .card')).filter(e => getComputedStyle(e).animationName !== 'none').length);
    ok('reduced motion (app setting): nothing animates', anim2 === 0, anim2);
    await ctx2.close();
  }
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }); const page = await ctx.newPage();
    await page.goto(FILE + '#/learn'); await page.waitForTimeout(500);
    const tab = await page.evaluate(() => Array.from(document.querySelectorAll('.bottom-nav a')).map(a => { const r = a.getBoundingClientRect(); return { t: a.textContent.trim(), h: Math.round(r.height), w: Math.round(r.width), ico: !!a.querySelector('.nav-ico svg'), cur: a.getAttribute('aria-current') }; }));
    ok('phone tab bar: six labelled tabs with icons, at least 44px tall, current tab marked', tab.length === 6 && tab.every(t => t.h >= 44 && t.w >= 44 && t.ico && t.t) && tab.filter(t => t.cur === 'page').length === 1, tab);
    const ft = await page.evaluate(() => { scrollTo(0, document.body.scrollHeight); const c = document.getElementById('credit').getBoundingClientRect(), n = document.querySelector('.bottom-nav').getBoundingClientRect(); return { creditBottom: Math.round(c.bottom), navTop: Math.round(n.top) }; });
    ok('phone: the footer can be scrolled clear of the floating tab bar', ft.creditBottom <= ft.navTop + 1, ft);
    const sb = await page.evaluate(() => { const s = document.querySelector('.search-form input'); return Math.round(s.getBoundingClientRect().width); });
    ok('phone: the search box keeps a usable width (idle timer button folds away)', sb >= 150, sb);
    await ctx.close();
  }
  const wide = [];
  for (const w of [320, 390, 768, 1024, 1440]) {
    for (const scheme of ['light', 'dark']) {
      if (scheme === 'dark' && w !== 390 && w !== 1024) continue;
      const ctx = await b.newContext({ viewport: { width: w, height: 800 }, colorScheme: scheme }); const page = await ctx.newPage();
      page.on('pageerror', e => errs.push(e.message));
      await page.goto(FILE + '#/'); await page.waitForTimeout(300);
      for (const r of OVERFLOW_ROUTES) {
        await page.evaluate(h => { location.hash = '#' + h; }, r); await page.waitForTimeout(200);
        const o = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        if (o > 1) wide.push({ w, scheme, r, o });
      }
      await ctx.close();
    }
  }
  ok('no horizontal overflow at 320, 390, 768, 1024 and 1440px (' + OVERFLOW_ROUTES.length + ' routes)', !wide.length, wide.slice(0, 10));
  ok('no script errors while checking the design', !errs.length, errs.slice(0, 5));
  await b.close();
  const passed = results.filter(r => r.ok).length;
  console.log(passed + '/' + results.length + ' design checks passed');
  require('fs').writeFileSync(__dirname + '/design-result.json', JSON.stringify({ passed, total: results.length, results }, null, 1));
  process.exit(passed === results.length ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });

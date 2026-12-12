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
const CONTRAST_ROUTES = ['/', '/today', '/learn', '/chapter/1', '/index', '/diagrams?view=index', '/chapter/9', '/search?q=D07', '/topic/t9.8.3', '/quiz', '/quiz/run?n=3', '/flashcards', '/flashcards/review?chapter=9&n=3', '/modes', '/products', '/diagram/murabaha',
  '/cases', '/numericals', '/tools', '/exam', '/mock', '/guided', '/timer', '/glossary', '/search?q=riba', '/progress', '/settings', '/play'];
const OVERFLOW_ROUTES = ['/index', '/index?ch=9', '/cases?view=index', '/exam/trainer?id=e9.1', '/', '/today', '/learn', '/chapter/1', '/topic/t9.8.3', '/quiz', '/flashcards', '/modes', '/mode/murabaha', '/products', '/diagram/murabaha', '/compare', '/numericals', '/exam', '/mock', '/guided/crash45', '/timer', '/glossary', '/progress', '/settings'];

/* runs in the page: WCAG contrast of visible text against what is actually behind it (solid colours, translucent
   layers and every stop of a gradient, whichever is worst). Decorative (aria-hidden) and disabled items are skipped. */
const { contrastAudit } = require('./contrast');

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
    await page.goto(FILE + '#/'); await page.waitForTimeout(400); await page.evaluate(() => { IFL.store.update(s => { s.settings.theme = 'system'; }); IFL.applyTheme(); }); /* light is the default; follow the emulated scheme */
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
      await page.goto(FILE + '#/'); await page.waitForTimeout(300); await page.evaluate(() => { IFL.store.update(s => { s.settings.theme = 'system'; }); IFL.applyTheme(); }); /* light is the default; follow the emulated scheme */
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

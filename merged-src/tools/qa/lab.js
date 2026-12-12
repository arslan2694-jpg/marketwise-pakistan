/* QA for the Practice Lab companion build: every page renders, no link leaves the lab, the three games,
   diagrams, numericals and calculators work, own storage key, no overflow on a phone. */
const path = require('path');
const { launch } = require('./pw');
const FILE = 'file://' + path.resolve(__dirname, '..', '..', '..', 'Islamic-Finance-Practice-Lab.html');
const results = []; const ok = (n, c, x) => { results.push({ name: n, ok: !!c, extra: x }); console.log(c ? 'ok  ' : 'FAIL', n, c ? '' : JSON.stringify(x)); };
(async () => {
  const b = await launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const reqs = []; page.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:')) reqs.push(r.url()); });
  const go = async (h, w = 120) => { await page.evaluate(x => { location.hash = '#' + x; }, h); await page.waitForTimeout(w); };
  await page.goto(FILE); await page.waitForTimeout(400);
  ok('home renders with four section tiles and six nav entries (with the index)', await page.locator('#view .play-card').count() === 4 && await page.locator('#nav a').count() === 6);
  const routes = await page.evaluate(() => ['/', '/index', '/diagrams', '/play', '/play/build', '/play/match', '/play/sort', '/play/sort?by=family', '/numericals', '/tools']
    .concat(IFL.data.diagrams.map(d => '/diagram/' + d.id), IFL.data.diagrams.map(d => '/play/build?id=' + d.id), IFL.numericals.map(g => '/numericals?p=' + g.id + (g.book ? '&s=book' : '')), IFL.numericals.map(g => '/numericals?p=' + g.id + '&s=3'), Object.keys(IFL.calcTypes).map(k => '/tools?tool=' + k)));
  const bad = [], dead = new Set(); const LOCAL = /^#\/($|\?|diagrams|diagram\/|play|numericals|tools|index)/;
  for (const r of routes) {
    await go(r, 60);
    const st = await page.evaluate(() => ({ t: document.getElementById('view').textContent, links: [...document.querySelectorAll('#view a[href^="#/"]')].map(a => a.getAttribute('href')), h1: !!document.querySelector('#view h1') }));
    if (/Something went wrong|Page not found/.test(st.t) || !st.h1 || st.t.length < 60) bad.push(r);
    st.links.forEach(l => { if (!LOCAL.test(l)) dead.add(r + ' -> ' + l); });
  }
  ok('all ' + routes.length + ' lab pages render', bad.length === 0, bad);
  ok('no link points to a page outside the lab', dead.size === 0, [...dead].slice(0, 8));
  /* every in-lab link target resolves */
  const targets = new Set(); for (const r of ['/', '/diagrams', '/play', '/play/build', '/numericals', '/tools']) { await go(r, 60); (await page.evaluate(() => [...document.querySelectorAll('a[href^="#/"]')].map(a => a.getAttribute('href').slice(1)))).forEach(t => targets.add(t)); }
  const broken = []; for (const t of targets) { await go(t, 40); if (await page.evaluate(() => /Page not found|Something went wrong/.test(document.getElementById('view').textContent))) broken.push(t); }
  ok('all ' + targets.size + ' distinct internal links resolve', broken.length === 0, broken);

  await go('/diagram/murabaha', 300); await page.click('#view button:has-text("Play")'); await page.waitForTimeout(2900);
  ok('diagram plays', await page.evaluate(() => /Step [2-9] of/.test(document.querySelector('#view .card.sunk').textContent) && !!document.querySelector('#view .token')));
  await go('/play/build?id=murabaha', 200);
  for (const l of await page.evaluate(() => IFL.data.diagram('murabaha').steps.map(s => s.label))) await page.click('#view .build-pool button:has-text("' + l + '") >> nth=0');
  await page.click('#view button:has-text("Check sequence")'); await page.waitForTimeout(150);
  ok('build-the-deal solves and stores the score', await page.evaluate(() => IFL.store.state.games.build.murabaha.best === 100 && !!document.querySelector('#view .diagram-svg')));
  await go('/play/match', 200);
  const pairs = await page.evaluate(() => [...document.querySelectorAll('#view .match-item.term')].map(b => { const g = IFL.data.glossary.find(x => x.term === b.textContent); return [g.term, g.definition]; }));
  for (const [t, d] of pairs) await page.evaluate(([t, d]) => { [...document.querySelectorAll('#view .match-item.term')].find(b => b.textContent === t).click(); [...document.querySelectorAll('#view .match-col')[1].children].find(b => b.textContent === d).click(); }, [t, d]);
  ok('term match completes', await page.evaluate(() => document.querySelectorAll('#view .match-item.matched').length === 12));
  await go('/play/sort', 200);
  for (let i = 0; i < 8; i++) { await page.evaluate(() => { const m = IFL.data.modes.find(x => x.name === document.querySelector('#view .sort-name').textContent); [...document.querySelectorAll('#view .sort-bucket')].find(b => b.dataset.b === m.returnType).click(); }); await page.click('#view .sort-card .btn.primary'); await page.waitForTimeout(30); }
  ok('sort game scores 8 of 8', await page.evaluate(() => /8 of 8 correct/.test(document.getElementById('view').textContent)));
  await go('/tools?tool=dm-schedule', 200);
  ok('calculator shows textbook figure, sliders and chart', await page.evaluate(() => /11,333.33/.test(document.getElementById('tool-panel').textContent) && document.querySelectorAll('#tool-panel .calc-range').length === 4 && !!document.querySelector('#tool-panel svg.viz-line')));
  const np = await page.evaluate(() => IFL.numericals[0].id); await go('/numericals?p=' + np, 200);
  ok('numerical problem panel opens', await page.locator('#num-panel').count() === 1);
  ok('lab keeps its own record and leaves the main app’s keys alone', await page.evaluate(() => { IFL.store.flush(); return !!localStorage.getItem('ifl.lab.v3') && localStorage.getItem('ifl.v3') === null && JSON.parse(localStorage.getItem('ifl.lab.v3')).games.build.murabaha.best === 100; }));
  await page.reload(); await page.waitForTimeout(400);
  ok('scores persist after reload', await page.evaluate(() => IFL.store.state.games.build.murabaha.best === 100));
  await page.click('#theme-btn'); await page.click('#theme-btn');
  ok('theme switch works', await page.evaluate(() => ['light', 'dark'].includes(document.documentElement.getAttribute('data-theme'))));
  await go('/diagram/murabaha', 200);
  ok('desktop: diagrams keep the wide landscape layout', await page.evaluate(() => { const s = document.querySelector('.diagram-svg'); return !!s && !s.classList.contains('portrait'); }));
  await page.setViewportSize({ width: 390, height: 800 }); const over = [];
  for (const r of ['/', '/diagrams', '/diagram/murabaha', '/play', '/play/build?id=salam', '/play/match', '/play/sort', '/numericals', '/numericals?p=' + np, '/tools', '/tools?tool=dm-schedule']) { await go(r, 200); if (await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) over.push(r); }
  ok('no horizontal overflow at 390px', over.length === 0, over);
  /* phones draw every diagram in portrait, whole and readable, with no sideways scrolling inside the frame */
  const dids = await page.evaluate(() => IFL.data.diagrams.map(d => d.id)); const misfit = [];
  for (const id of dids) {
    await go('/diagram/' + id, 150);
    const r = await page.evaluate(() => {
      const w = document.querySelector('.diagram-wrap'), s = w && w.querySelector('svg.diagram-svg'); if (!s) return 'missing';
      const W = s.viewBox.baseVal.width, out = [...s.querySelectorAll('.dlbl')].some(t => { const x = +t.getAttribute('x'); return x < 0 || x > W; });
      const boxes = [...s.querySelectorAll('.party > rect')].map(r => r.getBBox()), clash = boxes.some((a, i) => boxes.some((c, j) => j > i && a.x < c.x + c.width && a.x + a.width > c.x && a.y < c.y + c.height && a.y + a.height > c.y));
      return !s.classList.contains('portrait') ? 'landscape' : w.scrollWidth > w.clientWidth + 1 ? 'scrolls sideways' : out ? 'label outside the frame' : clash ? 'party boxes overlap' : s.getBoundingClientRect().width < 300 ? 'too small' : '';
    });
    if (r) misfit.push(id + ': ' + r);
  }
  ok('phone: all ' + dids.length + ' diagrams draw in portrait and fit the screen with no sideways scroll or overlapping parties', misfit.length === 0, misfit.slice(0, 6));
  await go('/diagram/murabaha', 250); await page.click('button:has-text("Next step")'); await page.click('button:has-text("Next step")');
  await page.setViewportSize({ width: 1280, height: 900 }); await page.waitForTimeout(300);
  ok('rotating to a wide screen redraws the diagram in landscape, on the same step', await page.evaluate(() => { const s = document.querySelectorAll('.diagram-svg'); return s.length === 1 && !s[0].classList.contains('portrait') && /Step 3 of/.test(document.querySelector('#view').textContent); }));
  await page.setViewportSize({ width: 390, height: 800 });
  /* ---------- redesign: shell, sections, filters, motion-free use, contrast ---------- */
  await go('/', 250);
  ok('phone: sections form a bottom tab bar with large tap targets', await page.evaluate(() => { const n = document.getElementById('nav'), r = n.getBoundingClientRect(); return getComputedStyle(n).position === 'fixed' && r.bottom > innerHeight - 30 && r.top > innerHeight - 110 && [...n.querySelectorAll('a')].every(a => a.getBoundingClientRect().height >= 44 && a.getBoundingClientRect().width >= 44); }));
  await page.setViewportSize({ width: 768, height: 900 }); const over768 = [];
  for (const r of ['/', '/diagrams', '/diagram/tawarruq', '/play', '/play/build', '/numericals?p=' + np, '/tools?tool=dm-schedule']) { await go(r, 200); if (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth > 2)) over768.push(r); }
  ok('no horizontal overflow at 768px', over768.length === 0, over768);
  await page.setViewportSize({ width: 1280, height: 900 }); await go('/', 250);
  ok('header shows the Lab brand without the author’s name', await page.evaluate(() => { const t = document.querySelector('.topbar').textContent, hero = document.querySelector('#view .lab-hero').textContent; return /Practice Lab/.test(t) && !/Ayub/.test(t) && !/Ayub/.test(hero) && document.title === 'Islamic Finance Practice Lab'; }));
  const secFail = [], accents = new Set();
  for (const [r, s] of [['/', 'home'], ['/diagrams', 'diagrams'], ['/diagram/ijarah', 'diagrams'], ['/play', 'games'], ['/play/match', 'games'], ['/numericals', 'numericals'], ['/tools', 'calculators']]) {
    await go(r, 150);
    const st = await page.evaluate(() => ({ s: document.documentElement.dataset.section, banner: !!document.querySelector('#view .page-head.lab-banner .lab-banner-art svg') || !!document.querySelector('#view .lab-hero svg'), a: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(), cur: (document.querySelector('#nav a[aria-current="page"]') || {}).textContent }));
    if (st.s !== s || !st.banner || !st.cur) secFail.push(r + ':' + JSON.stringify(st)); accents.add(st.a);
  }
  ok('each section has its own banner, highlighted tab and accent colour', secFail.length === 0 && accents.size === 5, { secFail, accents: [...accents] });
  await go('/diagram/tawarruq', 300);
  ok('diagram parties carry role icons; viewer adds at-a-glance, practice links and paging', await page.evaluate(() => document.querySelectorAll('#view .party-badge').length === IFL.data.diagram('tawarruq').parties.length && document.querySelectorAll('#view .lab-glance-tile').length >= 4 && !!document.querySelector('#view .lab-action[href="#/play/build?id=tawarruq"]') && !!document.querySelector('#view .ref-bar a.ref-bar-index') && document.querySelectorAll('#view .ref-pager .ref-pg').length === 3));
  await go('/diagrams', 250);
  const vis = sel => page.evaluate(s => [...document.querySelectorAll(s)].filter(e => e.offsetParent !== null).length, sel);
  const allCards = await vis('#view .lab-dcard');
  await page.click('#view .lab-chip[data-fam="lease"]'); const lease = await vis('#view .lab-dcard');
  await page.click('#view .lab-chip[data-fam="all"]'); await page.fill('#view .lab-search', 'sukuk'); const suk = await vis('#view .lab-dcard');
  await page.fill('#view .lab-search', 'zzzz'); const none = await vis('#view .lab-dcard'), emptyShown = await vis('#view .lab-empty');
  ok('diagram gallery: family filter and search', allCards === 34 && lease === 2 && suk >= 4 && suk < 34 && none === 0 && emptyShown === 1, { allCards, lease, suk, none, emptyShown });
  await go('/play/build', 250); await page.click('#view .lab-chip[data-fam="partner"]');
  ok('deal picker: family filter', await vis('#view .lab-bcard') === 8);
  await go('/numericals?p=' + np, 300);
  const nchk = await page.evaluate(() => ({ tiles: document.querySelectorAll('#num-panel .lab-given').length, dts: document.querySelectorAll('#num-panel dt').length }));
  await page.click('#view .lab-chip[data-cat="Sukuk"]');
  ok('numericals: given figures as tiles and a category filter', nchk.tiles > 0 && nchk.tiles === nchk.dts && await vis('#view section.lab-group') === 1, nchk);
  await go('/tools?tool=dm-schedule', 250);
  const fill = await page.evaluate(() => { const r = document.querySelector('#tool-panel .calc-range'); r.value = r.max; r.dispatchEvent(new Event('input', { bubbles: true })); return { f: r.style.getPropertyValue('--fill'), v: document.querySelector('#tool-panel .field input.input').value === r.max }; });
  ok('calculator sliders show their filled track and drive the inputs', fill.f === '100.0%' && fill.v, fill);
  /* text contrast measured on the rendered pages (worst case over gradient stops), both themes */
  const lowC = [];
  for (const theme of ['light', 'dark']) {
    await page.evaluate(t => { IFL.store.update(s => { s.settings.theme = t; }); IFL.applyTheme(); }, theme);
    for (const r of ['/', '/diagrams', '/diagram/murabaha', '/play', '/play/build', '/play/build?id=salam', '/play/sort', '/numericals?p=' + np, '/tools?tool=dm-schedule']) {
      await go(r, 700);
      const bad = await page.evaluate(() => {
        const parse = c => { let m = c.match(/^rgba?\(([^)]+)\)/); if (m) { const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [v[0], v[1], v[2], v[3] == null ? 1 : v[3]]; } m = c.match(/^color\(srgb ([^)]+)\)/); if (m) { const v = m[1].split(/[ /]+/).filter(Boolean).map(Number); return [v[0] * 255, v[1] * 255, v[2] * 255, v[3] == null ? 1 : v[3]]; } return null; };
        const lum = c => { const a = c.slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; };
        const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
        const blend = (top, under) => [0, 1, 2].map(i => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
        function backs(el) { const layers = []; for (let e = el; e; e = e.parentElement) { const cs = getComputedStyle(e); const bc = parse(cs.backgroundColor); const gi = cs.backgroundImage.includes('gradient') ? (cs.backgroundImage.match(/(rgba?\([^)]*\)|color\(srgb [^)]*\))/g) || []).map(parse).filter(Boolean) : []; if (gi.length) { layers.push({ stops: gi, bc }); } else if (bc && bc[3] > 0) layers.push({ stops: [bc] }); if (layers.length && layers[layers.length - 1].stops.every(s => s[3] >= 0.99) && (!layers[layers.length - 1].bc || true) && layers[layers.length - 1].stops.length && !gi.length) break; if (gi.length && gi.every(s => s[3] >= 0.99)) break; }
          let base = [[255, 255, 255, 1]]; const root = parse(getComputedStyle(document.body).backgroundColor); if (root) base = [root];
          for (let i = layers.length - 1; i >= 0; i--) { const next = []; layers[i].stops.forEach(s => base.forEach(b => next.push(s[3] >= 0.99 ? s : blend(s, b)))); base = next; }
          return base; }
        const out = [];
        document.querySelectorAll('#view *, .topbar *, #credit *').forEach(el => {
          if (el.closest('svg, [aria-hidden="true"], [hidden], :disabled, .sr-only')) return;
          const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); if (!own) return;
          const rc = el.getBoundingClientRect(); if (!rc.width || !rc.height) return;
          const cs = getComputedStyle(el), col = parse(cs.color); if (!col) return;
          const size = parseFloat(cs.fontSize), bold = Number(cs.fontWeight) >= 700, need = size >= 24 || (size >= 18.66 && bold) ? 3 : 4.5;
          const worst = Math.min.apply(null, backs(el).map(b => ratio(col[3] < 1 ? blend(col, b) : col, b)));
          if (worst < need) out.push({ t: el.textContent.trim().slice(0, 40), cls: el.className && el.className.baseVal == null ? el.className : '', r: +worst.toFixed(2) });
        });
        return out.slice(0, 6);
      });
      if (bad.length) lowC.push({ theme, r, bad });
    }
  }
  ok('text contrast at least 4.5:1 (3:1 for large text) on every Lab page, light and dark', lowC.length === 0, lowC.slice(0, 6));
  await page.evaluate(() => { IFL.store.update(s => { s.settings.theme = 'system'; }); IFL.applyTheme(); });
  /* reduced motion: animations off, everything still visible */
  await page.emulateMedia({ reducedMotion: 'reduce' }); await go('/', 150);
  ok('reduced motion: no running animations and content fully visible', await page.evaluate(() => document.getAnimations().length === 0 && [...document.querySelectorAll('#view .lab-tile, #view .lab-stat')].every(e => getComputedStyle(e).opacity === '1')));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const html = require('fs').readFileSync(FILE.slice(7), 'utf8');
  ok('single offline file: no external resources or network requests', reqs.length === 0 && !/<script[^>]*\ssrc=|<link[^>]+href="(?!data:)/.test(html), reqs.slice(0, 3));
  ok('file size under 1 MB (' + (html.length / 1048576).toFixed(2) + ' MB)', html.length < 1048576);
  ok('no JS errors', errs.length === 0, errs.slice(0, 5));
  const failed = results.filter(r => !r.ok); console.log('checks:', results.length, 'failed:', failed.length);
  require('fs').writeFileSync(__dirname + '/lab-result.json', JSON.stringify(results, null, 1));
  await b.close(); process.exit(failed.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

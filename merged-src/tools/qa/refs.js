/* QA for reference numbers, section indexes and paging (modules/refs.js, modules/refs-views.js) in BOTH builds:
   numbering is complete, unique and sequential; D/G/N/T codes are identical in the full system and the Lab;
   every index entry opens its item and the item shows the same code; previous / next / back to index work;
   the index search, filters and progress indicators work; search and the palette resolve typed codes;
   the Contents and index page; light is the default theme; no overflow and readable contrast in both themes. */
const path = require('path');
const { launch, FILE } = require('./pw');
const { contrastAudit } = require('./contrast');
const LAB = 'file://' + path.resolve(__dirname, '..', '..', '..', 'Islamic-Finance-Practice-Lab.html');
const results = []; const ok = (n, c, x) => { results.push({ name: n, ok: !!c, extra: c ? undefined : x }); console.log(c ? 'ok  ' : 'FAIL', n, c ? '' : JSON.stringify(x)); };

(async () => {
  const b = await launch();
  const errs = [];
  const open = async (file, opts) => {
    const ctx = await b.newContext(Object.assign({ viewport: { width: 1280, height: 900 } }, opts || {})); const page = await ctx.newPage();
    page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await page.goto(file); await page.waitForTimeout(500);
    const go = async (hsh, w = 200) => { await page.evaluate(x => { location.hash = '#' + x; }, hsh); await page.waitForTimeout(w); };
    return { ctx, page, go };
  };
  const registry = page => page.evaluate(() => IFL.refs.KINDS.filter(k => IFL.refs.available(k)).map(k => ({ k, items: IFL.refs.list(k).map(it => ({ id: it.id, code: it.code, n: it.n, route: it.route, chapter: it.chapter, kk: it.k })) })));

  /* ---------------- full system ---------------- */
  const F = await open(FILE);
  const full = await registry(F.page);
  const byKind = {}; full.forEach(x => { byKind[x.k] = x.items; });
  const want = await F.page.evaluate(() => ({ chapter: IFL.course.chapters.length, diagram: IFL.data.diagrams.length, game: 3, numerical: IFL.numericals.length, tool: Object.keys(IFL.calcTypes).length,
    case: IFL.data.cases.length, mode: IFL.data.modes.length, product: IFL.data.products.length, comparison: IFL.data.comparisons.length, concept: IFL.data.concepts.length,
    exam: IFL.data.exam.length, question: IFL.data.questions.length, flashcard: IFL.data.flashcards.length }));
  const counts = {}; Object.keys(want).forEach(k => { counts[k] = (byKind[k] || []).length; });
  ok('every resource kind is numbered completely (' + Object.keys(want).map(k => k + ' ' + counts[k]).join(', ') + ')', Object.keys(want).every(k => counts[k] === want[k]), { want, counts });
  const dup = []; full.forEach(x => { const s = new Set(); x.items.forEach(it => { if (s.has(it.code) || s.has('#' + it.id)) dup.push(x.k + ':' + it.code); s.add(it.code); s.add('#' + it.id); }); });
  ok('reference codes and ids are unique within each kind', dup.length === 0, dup.slice(0, 5));
  const seqBad = full.filter(x => x.k !== 'chapter').filter(x => x.items.some((it, i) => it.n !== i + 1));
  const perCh = ['question', 'flashcard', 'exam'].filter(k => { const last = {}; return byKind[k].some(it => { const ok2 = it.kk === (last[it.chapter] || 0) + 1; last[it.chapter] = it.kk; return !ok2 || it.code !== { question: 'Q', flashcard: 'F', exam: 'E' }[k] + it.chapter + '.' + it.kk; }); });
  ok('numbers run 1, 2, 3 … without gaps; questions, flashcards and exam questions restart in each chapter (Q9.1 …)', !seqBad.length && !perCh.length, { seqBad: seqBad.map(x => x.k), perCh });
  ok('two-digit codes in the agreed forms (D01, G01, N01, T01, CS01, M01, P01, CP01, CN01, Ch 1)', ['diagram:D', 'game:G', 'numerical:N', 'tool:T', 'case:CS', 'mode:M', 'product:P', 'comparison:CP', 'concept:CN'].every(p => { const [k, c] = p.split(':'); return byKind[k][0].code === c + '01'; }) && byKind.chapter[0].code === 'Ch 1');
  const parsed = await F.page.evaluate(() => ['D07', 'd7', 'diagram 7', 'Diagram 07', 'G2', 'n12', 'T05', 'CS12', 'case 12', 'M3', 'P10', 'CP4', 'CN31', 'E9.3', 'Q9.12', 'q 9.12', 'F9.4', 'Ch 9', 'chapter 9', 'D99', 'Q9', 'murabaha'].map(q => { const r = IFL.refs.find(q)[0]; return q + '=' + (r ? r.code : '-'); }));
  ok('typed references resolve (D07, d7, “diagram 7”, Q9.12, “case 12”, Ch 9 …) and unknown ones do not', parsed.join() === 'D07=D07,d7=D07,diagram 7=D07,Diagram 07=D07,G2=G02,n12=N12,T05=T05,CS12=CS12,case 12=CS12,M3=M03,P10=P10,CP4=CP04,CN31=CN31,E9.3=E9.3,Q9.12=Q9.12,q 9.12=Q9.12,F9.4=F9.4,Ch 9=Ch 9,chapter 9=Ch 9,D99=-,Q9=-,murabaha=-', parsed);

  /* every numbered item opens and shows its own code; prev/next agree with the index order */
  const itemKinds = ['diagram', 'numerical', 'tool', 'case', 'mode', 'product', 'comparison', 'concept', 'exam', 'chapter'];
  const bad = [];
  for (const k of itemKinds) {
    const L = byKind[k]; const sample = k === 'exam' ? L.filter((x, i) => i % 9 === 0 || i === L.length - 1) : L;
    for (const it of sample) {
      await F.go(it.route, 120);
      const st = await F.page.evaluate(() => { const b = document.querySelector('#view .ref-bar'); return b ? { code: b.querySelector('.ref-badge').textContent, prev: (b.querySelector('a.ref-bar-btn.prev') || {}).hash || null, next: (b.querySelector('a.ref-bar-btn.next') || {}).hash || null, sel: b.querySelector('select').value } : null; });
      const i = L.indexOf(it), pr = L[i - 1], nx = L[i + 1];
      if (!st || st.code !== it.code || st.sel !== it.id || st.prev !== (pr ? '#' + pr.route : null) || st.next !== (nx ? '#' + nx.route : null)) bad.push({ k, code: it.code, st });
    }
  }
  ok('every numbered item page shows its code, “x of N”, a jump list and the right previous / next (' + itemKinds.join(', ') + ')', bad.length === 0, bad.slice(0, 4));
  await F.go('/diagram/' + byKind.diagram[0].id, 250);
  const ends = await F.page.evaluate(() => ({ prevOff: !!document.querySelector('#view .ref-bar .ref-bar-btn.prev.off'), pgOff: !!document.querySelector('#view .ref-pager .ref-pg.prev.off'), idx: document.querySelector('#view .ref-pager .ref-pg.idx').hash, pos: document.querySelector('#view .ref-bar-pos').textContent }));
  ok('first item: no previous, “Diagram 01 of 34”, Back to index goes to the section index', ends.prevOff && ends.pgOff && ends.idx === '#/diagrams?view=index' && /Diagram 01\s*of 34/.test(ends.pos), ends);
  await F.page.click('#view .ref-pager .ref-pg.next'); await F.page.waitForTimeout(300);
  ok('Next moves to D02', await F.page.evaluate(() => document.querySelector('#view .ref-bar .ref-badge').textContent) === 'D02');
  await F.page.selectOption('#view .ref-jump', byKind.diagram[20].id); await F.page.waitForTimeout(300);
  ok('the jump list opens any item directly (D21)', await F.page.evaluate(() => document.querySelector('#view .ref-bar .ref-badge').textContent) === 'D21');
  await F.page.click('#view .ref-bar-index'); await F.page.waitForTimeout(400);
  ok('Index in the bar opens the section with its numbered index expanded', await F.page.evaluate(() => location.hash === '#/diagrams?view=index' && !document.querySelector('#view .ref-index .ref-index-body').hidden && document.querySelectorAll('#view .ref-index .ref-entry').length === 34));

  /* index panel: search by number / title, group filter, progress filter */
  const ix = await F.page.evaluate(async () => {
    const p = document.querySelector('#view .ref-index'), inp = p.querySelector('.ref-search'), vis = () => [...p.querySelectorAll('.ref-entry')].filter(a => !a.parentNode.hidden).map(a => a.querySelector('.ref-num').textContent);
    const set = v => { inp.value = v; inp.dispatchEvent(new Event('input')); };
    set('7'); const a = vis(); set('D07'); const b2 = vis(); set('salam'); const c = vis(); set('');
    p.querySelectorAll('.ref-facet')[2].click(); const d = vis(); p.querySelectorAll('.ref-facet')[0].click();
    p.querySelector('.ref-show button[data-v="done"]').click(); const e = vis(); p.querySelector('.ref-show button[data-v="all"]').click();
    return { a, b: b2, c, d, e, groups: p.querySelectorAll('.ref-group').length };
  });
  ok('index search finds by number (7 → D07), by code and by title; family filter and Done filter work', ix.a.join() === 'D07' && ix.b.join() === 'D07' && ix.c.length >= 4 && ix.c.every(x => /^D\d\d$/.test(x)) && ix.d.length === 10 && ix.e.length === 0 && ix.groups === 6, ix);

  /* progress: watching a diagram to its last step marks it; opening counts as started */
  await F.go('/diagram/' + byKind.diagram[2].id, 300);
  await F.page.evaluate(async () => { const n = document.querySelectorAll('#view .diagram-wrap .step-btn, #view [aria-label^="Step"]').length; for (let i = 0; i < 12; i++) { const nb = [...document.querySelectorAll('#view button')].find(x => /Next step/.test(x.textContent)); if (nb && !nb.disabled) nb.click(); await new Promise(r => setTimeout(r, 30)); } return n; });
  await F.go('/diagram/' + byKind.diagram[3].id, 200);
  const prog = await F.page.evaluate(() => ({ d03: IFL.refs.status('diagram', IFL.refs.list('diagram')[2].id), d04: IFL.refs.status('diagram', IFL.refs.list('diagram')[3].id), p: IFL.refs.progress('diagram') }));
  ok('watching a diagram to the last step marks it done; opening one marks it started', prog.d03 === 2 && prog.d04 === 1 && prog.p.done === 1 && prog.p.remaining === 33, prog);
  await F.go('/diagrams', 300);
  ok('the section index header shows done and remaining (1 watched, 33 to go)', await F.page.evaluate(() => /1\s*watched to the end/.test(document.querySelector('#view .ref-index-prog').textContent) && /33 to go/.test(document.querySelector('#view .ref-index-prog').textContent)));
  ok('progress survives a reload and an export/import merge (state.seen)', await F.page.evaluate(() => { const M = IFL.migrate, a = M.defaults(), bb = M.defaults(); a.seen = { diagram: { x: { t: 5 } } }; bb.seen = { diagram: { x: { t: 3, done: 9 }, y: { t: 1 } } }; const m = M.mergeStates(a, bb); return m.seen.diagram.x.t === 3 && m.seen.diagram.x.done === 9 && !!m.seen.diagram.y && !!IFL.store.state.seen.diagram; }));

  /* lists carry their codes and are in number order */
  const lists = {};
  for (const [r, sel] of [['/cases', '#view a.card-link[href^="#/case/"]'], ['/products', '#view .product-card'], ['/numericals', '#view .lab-ncard'], ['/tools', '#view .tool-card'], ['/play/build', '#view .lab-bcard'], ['/exam/trainer', '#view ul.list > li']]) {
    await F.go(r, 300); lists[r] = await F.page.evaluate(s => [...document.querySelectorAll(s)].map(c => (c.querySelector('.ref-badge') || {}).textContent || '?'), sel);
  }
  const inOrder = a => a.length > 0 && a.every(x => x !== '?') && a.every((x, i) => i === 0 || x.replace(/\D+/g, '.').localeCompare(a[i - 1].replace(/\D+/g, '.'), undefined, { numeric: true }) > 0);
  ok('cards show their code and lists run in number order (cases, products, numericals, tools, deals, exam questions)', Object.keys(lists).every(r => inOrder(lists[r])), Object.keys(lists).map(r => r + ':' + lists[r].slice(0, 3).join(',') + '…' + lists[r].length));
  await F.go('/cases?q=CS12', 300);
  ok('the case search box accepts a number (CS12 → one case)', await F.page.evaluate(() => { const c = [...document.querySelectorAll('#view a.card-link[href^="#/case/"]')]; return c.length === 1 && c[0].querySelector('.ref-badge').textContent === 'CS12'; }));
  await F.go('/modes', 300);
  ok('financing modes table shows M01–M19', await F.page.evaluate(() => { const c = [...document.querySelectorAll('#view .mode-table tbody th .ref-badge')].map(x => x.textContent); return c.length === 19 && c[0] === 'M01' && c[18] === 'M19'; }));

  /* question, flashcard, exam and chapter references */
  await F.go('/quiz/run?chapter=9&n=3', 400);
  ok('quiz questions carry their reference (Q9.x) in the question header', await F.page.evaluate(() => /^Q9\.\d+$/.test((document.querySelector('#view .q-meta .ref-badge') || {}).textContent || '')));
  await F.go('/flashcards/review?chapter=9&n=3', 400);
  ok('flashcards carry their reference (F9.x) on both faces', await F.page.evaluate(() => document.querySelectorAll('#view .flash .ref-badge').length === 2 && /^F9\.\d+$/.test(document.querySelector('#view .flash .ref-badge').textContent)));
  await F.go('/quiz', 300);
  ok('quiz hub lists each chapter’s question range (Q9.1–Q9.n)', await F.page.evaluate(() => [...document.querySelectorAll('#view .ref-chbtn-r')].length === 18 && /^Q9\.1–Q9\.\d+$/.test([...document.querySelectorAll('#view .ref-chbtn-r')][8].textContent)));
  await F.go('/chapter/9', 400);
  const ch = await F.page.evaluate(() => ({ bar: document.querySelector('#view .ref-bar .ref-badge').textContent, prev: document.querySelector('#view .ref-pager .ref-pg.prev').hash, next: document.querySelector('#view .ref-pager .ref-pg.next').hash, res: [...document.querySelectorAll('#view .ref-res .ref-badge')].map(x => x.textContent) }));
  ok('chapter pages page between chapters and list their numbered questions, flashcards, exam questions and cases', ch.bar === 'Ch 9' && ch.prev === '#/chapter/8' && ch.next === '#/chapter/10' && ch.res.length === 4 && /^Q9\.1–/.test(ch.res[0]) && /^CS\d+/.test(ch.res[3]), ch);
  await F.go('/revision-cards', 300);
  ok('revision cards show their concept number (CN…)', await F.page.evaluate(() => /^CN\d\d · 1 \/ \d+$/.test(document.querySelector('#view .tabular').textContent)));

  /* search, palette and the Contents and index page */
  await F.go('/search?q=Q9.12', 400);
  const sq = await F.page.evaluate(() => ({ code: (document.querySelector('#view .ref-hit .ref-badge') || {}).textContent, href: (document.querySelector('#view .ref-hit a.btn') || {}).hash }));
  ok('search: a typed reference opens a direct match (Q9.12)', sq.code === 'Q9.12' && sq.href === '#' + byKind.question.find(x => x.code === 'Q9.12').route, sq);
  await F.go('/search?q=murabaha', 400);
  ok('search results carry reference codes', await F.page.evaluate(() => document.querySelectorAll('#view .result .ref-badge').length >= 10));
  await F.page.keyboard.press('Control+k'); await F.page.waitForTimeout(150); await F.page.keyboard.type('n12'); await F.page.waitForTimeout(250);
  ok('command palette: typing a code (n12) offers that item first', await F.page.evaluate(() => /^N12 · /.test(document.querySelector('.palette-item[aria-selected="true"] .palette-title').textContent)));
  await F.page.keyboard.press('Escape');
  await F.go('/index', 500);
  const ip = await F.page.evaluate(() => ({ tiles: document.querySelectorAll('#view .ref-tile').length, chapters: document.querySelectorAll('#view .ref-ch').length, panels: document.querySelectorAll('#view .ref-index').length, nav: !!document.querySelector('#nav a[href="#/index"][aria-current="page"]'), legend: document.querySelectorAll('#view .ref-legend li').length }));
  ok('Contents and index: 13 kind tiles, 18 chapters with ranges, 10 section indexes, a legend, and its own nav entry', ip.tiles === 13 && ip.chapters === 18 && ip.panels === 10 && ip.legend === 13 && ip.nav, ip);
  await F.page.fill('#view .ref-find-input', 'cs12'); await F.page.waitForTimeout(300);
  const fnd = await F.page.evaluate(() => [...document.querySelectorAll('#view .ref-find-out .ref-num')].map(x => x.textContent));
  await F.page.fill('#view .ref-find-input', 'salam'); await F.page.waitForTimeout(300);
  const fnd2 = await F.page.evaluate(() => [...new Set([...document.querySelectorAll('#view .ref-find-out .ref-num')].map(x => x.textContent.replace(/[\d.]+$/, '')))]);
  ok('the index find box goes straight to a code and finds titles across kinds', fnd[0] === 'CS12' && fnd2.length >= 4, { fnd: fnd.slice(0, 3), fnd2 });
  await F.page.click('#view .ref-tile.rk-case'); await F.page.waitForTimeout(500);
  ok('a kind tile opens that index on the page', await F.page.evaluate(() => !document.querySelector('#view .ref-index.rk-case .ref-index-body').hidden));
  await F.go('/', 400);
  ok('dashboard links to the Contents and index', await F.page.evaluate(() => !!document.querySelector('#view a.ref-cta[href="#/index"]')));
  await F.ctx.close();

  /* ---------------- Practice Lab ---------------- */
  const L = await open(LAB);
  const lab = await registry(L.page);
  ok('the Lab numbers its diagrams, games, numericals and tools only', lab.map(x => x.k).join() === 'diagram,game,numerical,tool', lab.map(x => x.k));
  const same = lab.every(x => JSON.stringify(x.items.map(i => i.id + '=' + i.code)) === JSON.stringify(byKind[x.k].map(i => i.id + '=' + i.code)));
  ok('every D, G, N and T number is identical in the Lab and in the full learning system', same, lab.map(x => x.k + ':' + x.items.length));
  const lbad = [];
  for (const x of lab) for (const it of x.items) {
    if (x.k === 'game') continue;
    await L.go(it.route, 90);
    const c = await L.page.evaluate(() => (document.querySelector('#view .ref-bar .ref-badge') || {}).textContent);
    if (c !== it.code) lbad.push(it.code + '→' + c);
  }
  for (const g of ['match', 'sort']) { await L.go('/play/' + g, 200); if (!(await L.page.evaluate(() => !!document.querySelector('#view .ref-bar')))) lbad.push('G:' + g); }
  ok('every Lab item page shows the same code in its reference bar', lbad.length === 0, lbad.slice(0, 5));
  await L.go('/index', 400);
  ok('Lab Contents and index: 4 tiles, 4 section indexes, the nav entry is current', await L.page.evaluate(() => document.querySelectorAll('#view .ref-tile').length === 4 && document.querySelectorAll('#view .ref-index').length === 4 && !!document.querySelector('#nav a.nav-index[aria-current="page"]')));
  await L.go('/play/build?id=salam', 300);
  ok('Build the deal keeps the deal’s diagram number and pages between deals', await L.page.evaluate(() => { const b = document.querySelector('#view .ref-bar'); return /^D\d\d$/.test(b.querySelector('.ref-badge').textContent) && /Deal \d+/.test(b.textContent) && /^#\/play\/build\?id=/.test(b.querySelector('a.ref-bar-btn.next').hash); }));
  await L.ctx.close();

  /* ---------------- default theme, overflow and contrast ---------------- */
  for (const [name, file] of [['full system', FILE], ['Lab', LAB]]) {
    const T = await open(file, { colorScheme: 'dark' });
    ok(name + ': a new visitor gets the light theme, even on a dark-mode device', await T.page.evaluate(() => document.documentElement.getAttribute('data-theme') === 'light' && IFL.store.state.settings.theme === 'light'));
    await T.ctx.close();
  }
  {
    const T = await open(FILE, { colorScheme: 'dark' });
    ok('records saved under the old “system” default move to Light once; Dark, and System chosen from now on, are kept', await T.page.evaluate(() => {
      const M = IFL.migrate, t = x => M.migrateStateV3ToLatest(x).settings.theme;
      return t({ settings: { theme: 'system' } }) === 'light' && t({ settings: { theme: 'dark' } }) === 'dark' && t({ settings: { theme: 'system', themeSet: 1 } }) === 'system' && M.defaults().settings.theme === 'light';
    }));
    await T.page.evaluate(() => { localStorage.setItem('ifl.v3', JSON.stringify({ version: 3, settings: { theme: 'system' } })); });
    await T.page.reload(); await T.page.waitForTimeout(400);
    ok('…including before first paint (no dark flash for such a record on a dark-mode device)', await T.page.evaluate(() => document.documentElement.getAttribute('data-theme') === 'light'));
    await T.ctx.close();
  }
  const over = [], low = [];
  const PAGES = { full: ['/index', '/diagram/murabaha', '/diagrams?view=index', '/case/' + byKind.case[0].id, '/chapter/9', '/exam/trainer?view=index', '/products?view=index', '/compare'], lab: ['/index', '/diagram/murabaha', '/numericals?p=' + byKind.numerical[0].id + '&view=index', '/tools?tool=credit-price', '/play/build?id=salam', '/play/match'] };
  for (const [app, file] of [['full', FILE], ['lab', LAB]]) {
    for (const [w, theme] of [[320, 'light'], [390, 'dark'], [768, 'light'], [1280, 'dark']]) {
      const T = await open(file, { viewport: { width: w, height: 860 } });
      await T.page.evaluate(t => { IFL.store.update(s => { s.settings.theme = t; }); IFL.applyTheme(); }, theme);
      for (const r of PAGES[app]) {
        await T.go(r, 650);
        await T.page.evaluate(() => { const t = document.querySelector('#view .ref-index .ref-toggle[aria-expanded="false"]'); if (t) t.click(); });
        await T.page.waitForTimeout(80);
        const o = await T.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        if (o > 1) over.push({ app, w, r, o });
        if (w === 390 || w === 1280) (await T.page.evaluate(contrastAudit)).filter(f => /ref-|lab-nav/.test(f.el)).forEach(f => low.push(Object.assign({ app, theme, r }, f)));
      }
      await T.ctx.close();
    }
  }
  ok('no horizontal overflow on index and item pages at 320–1280 px, light and dark (both builds)', over.length === 0, over.slice(0, 6));
  ok('reference badges, indexes, bars and pagers keep text contrast ≥ 4.5:1 in light and dark (both builds)', low.length === 0, low.slice(0, 6));
  ok('no page errors', errs.length === 0, errs.slice(0, 5));

  const failed = results.filter(r => !r.ok).length;
  console.log(results.length - failed + '/' + results.length + ' reference and index checks passed');
  require('fs').writeFileSync(path.join(__dirname, 'refs-result.json'), JSON.stringify({ passed: results.length - failed, failed, results }, null, 1));
  await b.close();
  process.exit(failed ? 1 : 0);
})();

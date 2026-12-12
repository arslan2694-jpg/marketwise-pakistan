/* Practice Lab bootstrap: a small companion app made of the transaction diagrams, the learning games,
   the numericals trainer and the calculators of the full learning system. It reuses those modules;
   this file adds the shell (sections, theme, home page, calculators page). lab-pre.js, lab-art.js and
   lab-views.js give the Lab its own presentation. */
(function () {
  var IFL = window.IFL, u = IFL.u, h = u.h, C = IFL.c;
  IFL.trunc = IFL.trunc || function (s, n) { return s.length > n ? s.slice(0, n - 1) + '…' : s; };

  /* ---------- theme ---------- */
  var mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  var THEME_ICON = { light: 'sun', dark: 'moon', system: 'monitor' };
  IFL.applyTheme = function () {
    var s = IFL.store.state.settings, pick = s.theme || 'light', t = pick;
    if (t === 'system') t = mq && mq.matches ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t);
    document.documentElement.classList.toggle('reduce-motion', !!s.reduceMotion);
    var mt = document.querySelector('meta[name="theme-color"]'); if (mt) mt.setAttribute('content', t === 'dark' ? '#0e1422' : '#f4f6fb');
    var btn = document.getElementById('theme-btn');
    btn.setAttribute('aria-label', 'Theme: ' + pick + ' (click to change)'); btn.title = 'Theme: ' + pick.charAt(0).toUpperCase() + pick.slice(1);
    btn.innerHTML = ''; btn.appendChild(u.svg(THEME_ICON[pick] || 'monitor'));
  };
  if (mq && mq.addEventListener) mq.addEventListener('change', function () { if (IFL.store.state.settings.theme === 'system') IFL.applyTheme(); });
  document.getElementById('theme-btn').addEventListener('click', function () {
    var order = ['light', 'dark', 'system'], next = order[(order.indexOf(IFL.store.state.settings.theme || 'light') + 1) % 3];
    IFL.store.update(function (s) { s.settings.theme = next; }); IFL.applyTheme(); u.toast('Theme: ' + next.charAt(0).toUpperCase() + next.slice(1));
  });

  /* ---------- sections ---------- */
  var NAV = [{ r: '/', t: 'Home', i: 'home', s: 'home' }, { r: '/diagrams', t: 'Diagrams', i: 'eye', s: 'diagrams' }, { r: '/play', t: 'Games', i: 'puzzle', s: 'games' }, { r: '/numericals', t: 'Numericals', m: 'Numbers', i: 'hash', s: 'numericals' }, { r: '/tools', t: 'Calculators', m: 'Tools', i: 'sliders', s: 'calculators' }, { r: '/index', t: 'Index', i: 'grid', s: 'index' }];
  var nav = document.getElementById('nav');
  NAV.forEach(function (it) { nav.appendChild(h('a.nav-' + it.s, { href: '#' + it.r, 'data-route': it.r, 'aria-label': it.t, title: it.t }, h('span.nav-ico', u.svg(it.i)), h('span.nav-t' + (it.m ? '.has-m' : ''), it.t), it.m ? h('span.nav-tm', { 'aria-hidden': 'true' }, it.m) : null)); });
  var ALSO = { '/diagrams': /^\/diagram\//, '/play': /^\/play\// };
  function highlight(path) {
    document.documentElement.setAttribute('data-section', IFL.labSection(path));
    Array.prototype.forEach.call(nav.children, function (a) {
      var r = a.getAttribute('data-route'), on = r === '/' ? path === '/' : path === r || (ALSO[r] && ALSO[r].test(path));
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }
  IFL.nav = { highlight: highlight, rebuild: function () {} };

  /* ---------- links to pages that exist only in the full system become plain text ---------- */
  var LOCAL = /^#\/($|\?|diagrams|diagram\/|play|numericals|tools|index)/;
  function unlink(root) {
    Array.prototype.forEach.call(root.querySelectorAll('a[href^="#/"]'), function (a) {
      if (LOCAL.test(a.getAttribute('href'))) return;
      if (a.classList.contains('btn') || a.classList.contains('card-link') || a.classList.contains('chip')) { a.remove(); return; }
      var s = document.createElement('span'); s.className = 'unlinked'; while (a.firstChild) s.appendChild(a.firstChild); a.parentNode.replaceChild(s, a);
    });
  }
  var view = document.getElementById('view');
  new window.MutationObserver(function () { unlink(view); }).observe(view, { childList: true, subtree: true });
  new window.MutationObserver(function () { unlink(document.getElementById('modal-root')); }).observe(document.getElementById('modal-root'), { childList: true, subtree: true });

  /* Range sliders show how far along they are (a filled track), in every calculator. */
  function fillRange(r) { var lo = Number(r.min) || 0, hi = Number(r.max) || 100, v = Number(r.value); r.style.setProperty('--fill', (hi > lo ? Math.max(0, Math.min(100, (v - lo) / (hi - lo) * 100)) : 0).toFixed(1) + '%'); }
  function fillAll(root) { Array.prototype.forEach.call((root || document).querySelectorAll('input.calc-range'), fillRange); }
  document.addEventListener('input', function (e) { var c = e.target.closest && e.target.closest('.calc'); if (c) fillAll(c); });

  /* ---------- home ---------- */
  IFL.route('/', function () {
    var D = IFL.data, A = IFL.labArt, g = IFL.store.state.games || {}, ans = IFL.store.state.answers || {}, calcs = IFL.store.state.calcs || {};
    var solved = Object.keys(g.build || {}).filter(function (k) { return g.build[k].best === 100; }).length;
    var G = IFL.numericals || [], numDone = G.filter(function (x) { var a = ans['num-' + x.id]; return a && a.correct > 0; }).length;
    var T = IFL.calcTypes, calcN = Object.keys(T).length, calcUsed = Object.keys(calcs).filter(function (k) { return T[k]; }).length;
    var gamesPlayed = ['build', 'match', 'sort'].filter(function (k) { return Object.keys(g[k] || {}).length; }).length;
    var first = D.diagram('murabaha') || D.diagrams[0];
    var nextDeal = D.diagrams.filter(function (d) { return !(g.build && g.build[d.id] && g.build[d.id].best === 100); })[0];
    var nextNum = G.filter(function (x) { var a = ans['num-' + x.id]; return !(a && a.correct > 0); })[0];
    var nextCalc = Object.keys(T).filter(function (k) { return !calcs[k]; })[0];

    function tile(route, icon, cls, step, title, text, stat) {
      return h('a.card.card-link.play-card.lab-tile.' + cls, { href: '#' + route },
        h('div.lab-tile-top', h('span.play-ico', u.svg(icon)), h('span.lab-step-n', step)),
        h('h2', title), h('p.text-2', text), h('div.row', h('span.badge.accent', stat), h('span.spacer'), h('span.lab-play-cta', 'Open', u.svg('right'))));
    }
    function stat(cls, v, max, label, sub) { return h('div.lab-stat.' + cls, A.ring(v, max, label, { text: String(v) }), h('div', h('strong', label), h('span.small.text-2', sub))); }
    function nextCard(cls, href, icon, kicker, title, art) { return h('a.lab-next.' + cls, { href: href }, art || h('span.lab-next-ico', u.svg(icon)), h('span.lab-next-t', h('span.small', kicker), h('strong', title)), h('span.lab-action-go', u.svg('right'))); }

    return h('div.lab-home',
      h('section.lab-hero',
        h('div.lab-hero-text',
          h('div.lab-hero-kicker', u.svg('flask'), 'Islamic finance, hands-on'),
          h('h1', 'Practice Lab'),
          h('p.lab-hero-lede', 'See how each Islamic financing structure works, rebuild it yourself and work the numbers — with animated diagrams, games, worked numericals and live calculators.'),
          h('div.row.lab-hero-cta',
            h('a.btn.primary.lg', { href: '#/diagram/' + first.id }, u.svg('play'), 'Watch ' + first.title.split(' (')[0]),
            nextDeal ? h('a.btn.lg', { href: '#/play/build?id=' + nextDeal.id }, u.svg('puzzle'), 'Build a deal') : null),
          h('p.small.text-2.lab-hero-note', u.svg('check'), 'Works offline in this one file. Your progress stays on this device.')),
        h('div.lab-hero-art', { 'aria-hidden': 'true' }, A.scene('home'))),
      h('section.lab-stats', { 'aria-label': 'Your progress' },
        stat('st-diag', solved, D.diagrams.length, 'Deals rebuilt', 'of ' + D.diagrams.length + ' structures'),
        stat('st-num', numDone, G.length, 'Numericals solved', 'of ' + G.length + ' problem types'),
        stat('st-calc', calcUsed, calcN, 'Calculators tried', 'of ' + calcN + ' tools'),
        stat('st-game', gamesPlayed, 3, 'Games played', 'of 3 learning games')),
      h('section.lab-path', { 'aria-labelledby': 'path-h' },
        h('div.lab-section-head', h('h2.lab-section-title#path-h', 'Four ways to learn a structure'), h('p.text-2', 'Follow them in order for any financing mode: see it, rebuild it, work it out, then experiment.')),
        h('div.lab-grid.lab-tiles',
          tile('/diagrams', 'eye', 't-diag', '1', 'Watch the diagrams', 'Press Play and watch money, goods, ownership and risk move between the parties, step by step.', D.diagrams.length + ' structures'),
          tile('/play', 'puzzle', 't-games', '2', 'Build the deal', 'Rebuild shuffled transactions, match terms to definitions and sort instruments by how they earn.', solved + ' of ' + D.diagrams.length + ' deals rebuilt'),
          tile('/numericals', 'hash', 't-num', '3', 'Work the numbers', 'Worked problems with the book’s figures, plus fresh practice figures every time.', numDone + ' of ' + G.length + ' solved'),
          tile('/tools', 'sliders', 't-calc', '4', 'Experiment', 'Drag sliders and watch charts: pricing, profit sharing, rent schedules, Sukuk and more.', calcUsed + ' of ' + calcN + ' tried')),
        h('a.ref-cta', { href: '#/index' }, h('span.ref-cta-ico', u.svg('grid')),
          h('span.ref-cta-t', h('strong', 'Contents and index'), h('span.small', 'Every item has a number for class and study groups: ' + ['diagram', 'game', 'numerical', 'tool'].map(function (k) { return IFL.refs.range(k); }).join(' · '))),
          u.svg('right'))),
      h('section.card.lab-upnext', h('div.lab-card-head', h('span.lab-card-ico', u.svg('target')), h('div', h('h2.lab-h2', 'Up next for you'), h('p.small.text-2', 'Picked from what you have not finished yet.'))),
        h('div.lab-grid.lab-nexts',
          nextDeal ? nextCard('n-games', '#/play/build?id=' + nextDeal.id, 'puzzle', 'Build the deal', nextDeal.title, h('span.lab-next-thumb', A.thumb(nextDeal))) : nextCard('n-games', '#/play/match', 'puzzle', 'All deals rebuilt — try', 'Term match'),
          nextNum ? nextCard('n-num', '#/numericals?p=' + nextNum.id + (nextNum.book ? '&s=book' : ''), 'hash', 'Numerical · ' + nextNum.cat, nextNum.title) : nextCard('n-num', '#/numericals', 'hash', 'All solved — practise again', 'Numericals trainer'),
          nextCalc ? nextCard('n-calc', '#/tools?tool=' + nextCalc, 'sliders', 'Calculator', T[nextCalc].title) : nextCard('n-calc', '#/tools', 'sliders', 'All tried — explore again', 'Calculators'))),
      h('section.card.lab-legend-card', h('div.lab-legend-head', h('h2.lab-h2', 'How to read a transaction diagram'), h('p.small.text-2', 'Every arrow carries a token. Its shape and colour say what changes hands — so you can follow who owns what, and who bears the risk, at each step.')), A.flowLegend(false)),
      h('p.small.muted.lab-source', 'Content source: Understanding Islamic Finance by Muhammad Ayub (John Wiley & Sons). Educational use; not a source of Shari’ah rulings. The Practice Lab is the hands-on part of the full MBA learning system, which also holds the lessons, glossary, cases, questions and flashcards.'));
  });

  /* ---------- calculators (same components as the full system's tools page) ---------- */
  var GROUPS = [
    { t: 'Riba, loans and exchange', i: 'exchange', k: ['exchange-rule', 'fx-settlement', 'qard-vs-interest'] },
    { t: 'Sales: Murabaha, Tawarruq, Salam, Istisna‘a', i: 'store', k: ['murabaha-check', 'tawarruq-check', 'credit-price', 'promise-breach', 'salam-profit', 'salam-discount', 'parallel-istisna'] },
    { t: 'Leasing', i: 'key', k: ['ijarah-case', 'floating-rent'] },
    { t: 'Partnership and deposits', i: 'users', k: ['musharakah-pl', 'mudarabah-offset', 'mudarabah-mixed', 'pool-weightage', 'dm-schedule', 'sitara-tfc'] },
    { t: 'Capital markets', i: 'pie', k: ['sukuk-distribution', 'sukuk-trade', 'equity-screen', 'purification'] },
    { t: 'Services, default and Takaful', i: 'shield', k: ['jualah-reward', 'late-payment', 'takaful-waqf'] }
  ];
  IFL.route('/tools', function (ctx) {
    var T = IFL.calcTypes, calcs = IFL.store.state.calcs || {}, listed = {}; GROUPS.forEach(function (g) { g.k.forEach(function (k) { listed[k] = 1; }); });
    var other = Object.keys(T).filter(function (k) { return !listed[k]; });
    var groups = GROUPS.concat(other.length ? [{ t: 'Other tools', i: 'calc', k: other }] : []);
    var open = ctx.query.tool || ctx.query.calc || ''; if (open === 'sleeping-partner') open = 'musharakah-pl';
    var tried = Object.keys(calcs).filter(function (k) { return T[k]; }).length, charts = Object.keys(T).filter(function (k) { return IFL.calcHasChart(k); }).length;
    var node = h('div', C.pageHead({ eyebrow: 'Experiment', title: 'Calculators and rule checkers', desc: 'Textbook calculators reproduce the book’s own figures until you change an input; practice calculators and checkers apply the book’s rules to your own figures. Drag a slider and the chart and the working update at once. None of them is a Fatwa.' }));
    var col = node.querySelector('.page-head').firstElementChild;
    col.appendChild(h('div.lab-banner-stats', [[Object.keys(T).length, 'tools'], [charts, 'with live charts'], [tried, 'tried by you']].map(function (s) { return h('div.lab-bstat', h('strong', String(s[0])), h('span', s[1])); })));
    if (T[open]) {
      var grp = groups.filter(function (g) { return g.k.indexOf(open) > -1; })[0] || groups[0];
      var diag = T[open].modeId ? IFL.data.diagrams.filter(function (d) { return d.modeId === T[open].modeId; })[0] : null;
      IFL.refs.markSeen('tool', open);
      node.appendChild(IFL.refs.bar('tool', open));
      node.appendChild(h('section.card.lab-tool-panel', { id: 'tool-panel' },
        h('div.lab-tool-bar', h('span.lab-fam-ico', u.svg(grp.i)), h('div.eyebrow', grp.t), h('span.spacer'),
          diag ? h('a.btn.sm', { href: '#/diagram/' + diag.id }, u.svg('eye'), 'See the structure') : null,
          h('a.btn.sm.ghost', { href: '#/tools' }, u.svg('x'), 'Close')),
        IFL.calc(open)));
      node.appendChild(IFL.refs.pager('tool', open));
      setTimeout(function () { fillAll(document.getElementById('tool-panel')); }, 0);
    } else {
      node.appendChild(h('section.card.lab-howto', h('h2.lab-h2', 'Three kinds of tool'),
        h('ol.lab-steps-row.three', [['calc', 'Textbook calculators', 'Start with the book’s own figures — change any input to explore.'], ['sliders', 'Practice calculators', 'Apply the book’s rules to figures you choose.'], ['check', 'Rule checkers', 'Test whether a structure meets the book’s conditions.']].map(function (s, i) {
          return h('li.tone-' + i, h('span.lab-step-ico', u.svg(s[0])), h('strong', s[1]), h('span.small.text-2', s[2]));
        }))));
    }
    node.appendChild(IFL.refs.listIndex('tool', ctx, { note: 'numbered by group' }));
    groups.forEach(function (g, gi) {
      node.appendChild(h('section.lab-group.grp-' + gi, { 'aria-labelledby': 'grp-h-' + gi },
        h('div.lab-group-head', h('span.lab-fam-ico', u.svg(g.i)), h('div', h('h2.lab-h2', { id: 'grp-h-' + gi }, g.t, h('span.lab-count', String(g.k.filter(function (k) { return T[k]; }).length))))),
        h('div.lab-grid.lab-tgrid', g.k.filter(function (k) { return T[k]; }).map(function (k) {
          var c = T[k], kind = c.kind === 'checker' ? 'Rule checker' : c.textbook ? 'Textbook figures' : 'Practice calculator';
          return h('a.card.card-link.tool-card.lab-tcard' + (k === open ? '.sel' : ''), { href: '#/tools?tool=' + k, 'aria-current': k === open ? 'true' : null },
            h('div.row', IFL.refs.badge('tool', k), h('span.badge.' + (c.kind === 'checker' ? 'info' : c.textbook ? 'accent' : 'gold'), kind), IFL.calcHasChart(k) ? h('span.badge', u.svg('chart'), 'Chart') : null, calcs[k] ? h('span.badge.ok', u.svg('check'), 'Tried') : null),
            h('h3', c.title), h('p.small.text-2', c.source));
        }))));
    });
    return node;
  });

  /* ---------- keyboard + lifecycle ---------- */
  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (IFL.keys && IFL.keys(e.key) === true) e.preventDefault();
  });
  var first = true;
  IFL.afterRender = function (ctx) {
    var h1 = view.querySelector('h1');
    document.title = ctx && ctx.path === '/' ? 'Islamic Finance Practice Lab' : (h1 ? h1.textContent + ' — ' : '') + 'Islamic Finance Practice Lab';
    if (first) { first = false; return; }
    var m = document.getElementById('main'); if (m && document.activeElement === document.body) m.focus({ preventScroll: true });
  };
  window.addEventListener('error', function (e) { console.error(e.error || e.message); });
  IFL.applyTheme();
  IFL.startRouter();
})();

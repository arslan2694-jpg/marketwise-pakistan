/* Reference numbers, indexes and paging — shared by the full learning system and the Practice Lab.
   Every numbered resource gets ONE reference that is the same everywhere it appears, in both files:
   Diagram 07 (D07), Game 01 (G01), Numerical 05 (N05), Tool 12 (T12), Case 08 (CS08), Mode 03 (M03),
   Product 21 (P21), Comparison 04 (CP04), Concept 31 (CN31), and per chapter Question 9.12 (Q9.12),
   Flashcard 9.4 (F9.4) and Exam question 9.3 (E9.3). Numbers come from the fixed order of the course
   data (grouped the way each section lists it), never from filters or the student's progress, so a
   teacher can say "open D07" and every copy of either file shows the same structure.
   This file only reads data and progress; it adds the optional state field `seen` (kind -> id -> {t, done}). */
(function () {
  var IFL = window.IFL, u = IFL.u, h = u.h;

  /* the calculators pages of both files list the tools in these groups, in this order */
  var TOOL_GROUPS = [
    ['Riba, loans and exchange', ['exchange-rule', 'fx-settlement', 'qard-vs-interest']],
    ['Sales: Murabaha, Tawarruq, Salam, Istisna‘a', ['murabaha-check', 'tawarruq-check', 'credit-price', 'promise-breach', 'salam-profit', 'salam-discount', 'parallel-istisna']],
    ['Leasing', ['ijarah-case', 'floating-rent']],
    ['Partnership and deposits', ['musharakah-pl', 'mudarabah-offset', 'mudarabah-mixed', 'pool-weightage', 'dm-schedule', 'sitara-tfc']],
    ['Capital markets', ['sukuk-distribution', 'sukuk-trade', 'equity-screen', 'purification']],
    ['Services, default and Takaful', ['jualah-reward', 'late-payment', 'takaful-waqf']]
  ];
  var CASE_RANK = { textbook: 0, practice: 1, scenario: 2 };
  var PART_NAME = { 'part-i': 'Part I · Fundamentals', 'part-ii': 'Part II · Contracts', 'part-iii': 'Part III · Products and procedures' };

  if (IFL.ICONS && !IFL.ICONS.grid) IFL.ICONS.grid = '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>';

  function state() { return (IFL.store && IFL.store.state) || {}; }
  function seenRec(kind, id) { var s = state().seen || {}; return (s[kind] || {})[id] || null; }
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  /* keep groups together in the order they first appear, items in data order within a group */
  function grouped(list, key) {
    var order = []; list.forEach(function (x) { var g = key(x); if (order.indexOf(g) < 0) order.push(g); });
    if (order.every(function (g) { return typeof g === 'number'; })) order.sort(function (a, b) { return a - b; });
    else order = order.filter(function (g) { return typeof g === 'number'; }).sort(function (a, b) { return a - b; }).concat(order.filter(function (g) { return typeof g !== 'number'; }));
    return list.map(function (x, i) { return { x: x, i: i, g: order.indexOf(key(x)) }; }).sort(function (a, b) { return a.g - b.g || a.i - b.i; }).map(function (o) { return o.x; });
  }
  function chOfTopic(tid) { var t = IFL.course && IFL.course.topic && IFL.course.topic(tid); return t ? t.chapter : null; }

  /* ---------- the numbered kinds ---------- */
  var DEF = {
    chapter: { code: 'Ch', label: 'Chapter', plural: 'Chapters', icon: 'book', index: '/learn', app: 'full', done: 'Complete', started: 'Started',
      list: function () { return IFL.course.chapters.map(function (c) { return { id: String(c.n), title: c.title, group: PART_NAME[c.part] || c.part }; }); },
      route: function (id) { return '/chapter/' + id; },
      status: function (id) { var p = IFL.progress.chapterProgress(Number(id)); return p.total && p.done === p.total ? 2 : p.done || p.visited ? 1 : 0; } },
    diagram: { code: 'D', label: 'Diagram', plural: 'Transaction diagrams', icon: 'flow', index: '/diagrams', app: 'both', done: 'Watched to the end', started: 'Opened',
      list: function () {
        var D = IFL.data, out = [], placed = {};
        ((IFL.labArt && IFL.labArt.FAMILIES) || []).forEach(function (f) { f.ids.forEach(function (id) { var d = D.diagram(id); if (d && !placed[id]) { placed[id] = 1; out.push({ id: id, title: d.title, group: f.name }); } }); });
        D.diagrams.forEach(function (d) { if (!placed[d.id]) out.push({ id: d.id, title: d.title, group: 'Other structures' }); });
        return out;
      },
      route: function (id) { return '/diagram/' + id; },
      status: function (id) { var s = seenRec('diagram', id), b = ((state().games || {}).build || {})[id]; return (s && s.done) || (b && b.best === 100) ? 2 : s || b ? 1 : 0; } },
    game: { code: 'G', label: 'Game', plural: 'Learning games', icon: 'puzzle', index: '/play', app: 'both', done: 'Played', started: 'Opened',
      list: function () { return [{ id: 'build', title: 'Build the deal' }, { id: 'match', title: 'Term match' }, { id: 'sort', title: 'Sort the instruments' }]; },
      route: function (id) { return '/play/' + id; },
      status: function (id) { var g = (state().games || {})[id]; return g && Object.keys(g).length ? 2 : seenRec('game', id) ? 1 : 0; } },
    numerical: { code: 'N', label: 'Numerical', plural: 'Numericals', icon: 'sum', index: '/numericals', app: 'both', done: 'Solved', started: 'Attempted',
      list: function () { return grouped(IFL.numericals || [], function (g) { return g.cat; }).map(function (g) { return { id: g.id, title: g.title, group: g.cat, tag: g.book ? 'Book figures' : 'Practice' }; }); },
      route: function (id) { var g = (IFL.numericalDefs || {})[id]; return '/numericals?p=' + id + (g && g.book ? '&s=book' : ''); },
      status: function (id) { var a = (state().answers || {})['num-' + id], r = (state().numericals || {})[id]; return (a && a.correct > 0) || (r && r.correct > 0) ? 2 : a || r || seenRec('numerical', id) ? 1 : 0; } },
    tool: { code: 'T', label: 'Tool', plural: 'Calculators and checkers', icon: 'calc', index: '/tools', app: 'both', done: 'Tried', started: 'Opened',
      list: function () {
        var T = IFL.calcTypes || {}, out = [], placed = {};
        TOOL_GROUPS.forEach(function (g) { g[1].forEach(function (k) { if (T[k] && !placed[k]) { placed[k] = 1; out.push({ id: k, title: T[k].title, group: g[0], tag: T[k].kind === 'checker' ? 'Rule checker' : T[k].textbook ? 'Textbook figures' : 'Practice' }); } }); });
        Object.keys(T).forEach(function (k) { if (!placed[k]) out.push({ id: k, title: T[k].title, group: 'Other tools' }); });
        return out;
      },
      route: function (id) { return '/tools?tool=' + id; },
      status: function (id) { return (state().calcs || {})[id] ? 2 : seenRec('tool', id) ? 1 : 0; } },
    'case': { code: 'CS', label: 'Case', plural: 'Case studies', icon: 'case', index: '/cases', app: 'full', done: 'Worked through', started: 'Opened',
      list: function () {
        return IFL.data.cases.map(function (c, i) { return { c: c, i: i }; })
          .sort(function (a, b) { return (a.c.chapter || 99) - (b.c.chapter || 99) || (CASE_RANK[a.c.kind] || 2) - (CASE_RANK[b.c.kind] || 2) || a.i - b.i; })
          .map(function (o) { return { id: o.c.id, title: o.c.title, group: 'Chapter ' + o.c.chapter, tag: o.c.kind === 'textbook' ? 'Textbook case' : o.c.kind === 'practice' ? 'Practice' : 'Scenario' }; });
      },
      route: function (id) { return '/case/' + id; },
      status: function (id) { return (state().cases || {})[id] ? 2 : seenRec('case', id) ? 1 : 0; } },
    mode: { code: 'M', label: 'Mode', plural: 'Financing modes', icon: 'bank', index: '/modes', app: 'full', done: 'Studied',
      list: function () { return IFL.data.modes.map(function (m) { return { id: m.id, title: m.name, tag: m.category }; }); },
      route: function (id) { return '/mode/' + id; },
      status: function (id) { return seenRec('mode', id) ? 2 : 0; } },
    product: { code: 'P', label: 'Product', plural: 'Products', icon: 'layers', index: '/products', app: 'full', done: 'Studied',
      list: function () {
        var cats = IFL.productCategories || [];   /* the catalogue's own category order (Box 8.2) */
        return grouped(IFL.data.products, function (p) { var i = cats.indexOf(p.category); return i < 0 ? 100 + p.category : i; }).map(function (p) { return { id: p.id, title: p.name, group: p.category }; });
      },
      route: function (id) { return '/product/' + id; },
      status: function (id) { return seenRec('product', id) ? 2 : 0; } },
    comparison: { code: 'CP', label: 'Comparison', plural: 'Comparisons', icon: 'compare', index: '/compare', app: 'full', done: 'Studied',
      list: function () { return IFL.data.comparisons.map(function (p) { var ch = chOfTopic(p.topicId); return { id: p.id, title: p.title, tag: ch ? 'Ch ' + ch : 'Several chapters' }; }); },
      route: function (id) { return '/compare?id=' + id; },
      status: function (id) { return seenRec('comparison', id) ? 2 : 0; } },
    concept: { code: 'CN', label: 'Concept', plural: 'Concepts', icon: 'map', index: '/concepts', app: 'full', done: 'Studied',
      list: function () { return IFL.data.concepts.map(function (c) { return { id: c.id, title: c.name, tag: c.group }; }); },
      route: function (id) { return '/concept/' + id; },
      status: function (id) { return seenRec('concept', id) ? 2 : 0; } },
    exam: { code: 'E', perChapter: true, label: 'Exam question', plural: 'Exam questions', icon: 'exam', index: '/exam/trainer', app: 'full', done: 'Attempted', started: 'Opened',
      source: function () { return IFL.data.exam; },
      route: function (id) { return '/exam/trainer?id=' + id; },
      status: function (id) { return (state().exam || {})[id] ? 2 : seenRec('exam', id) ? 1 : 0; } },
    question: { code: 'Q', perChapter: true, noIndex: true, label: 'Question', plural: 'Questions', icon: 'quiz', index: '/quiz', app: 'full', done: 'Answered correctly', started: 'Answered',
      source: function () { return IFL.data.questions; },
      route: function (id) { return '/quiz/run?retry=' + id; },
      status: function (id) { var a = (state().answers || {})[id]; return a ? (a.correct > 0 ? 2 : 1) : 0; } },
    flashcard: { code: 'F', perChapter: true, noIndex: true, label: 'Flashcard', plural: 'Flashcards', icon: 'cards', index: '/flashcards', app: 'full', done: 'Reviewed',
      source: function () { return IFL.data.flashcards; },
      route: function (id) { return IFL.data.route('flashcard', id); },
      status: function (id) { return (state().cards || {})[id] ? 2 : 0; } }
  };
  var ORDER = ['chapter', 'diagram', 'game', 'numerical', 'tool', 'case', 'mode', 'product', 'comparison', 'concept', 'exam', 'question', 'flashcard'];

  function available(kind) {
    var d = DEF[kind]; if (!d) return false;
    if (d.app === 'full' && IFL.labApp) return false;
    try { return !!(d.source ? (d.source() || []).length : d.list().length); } catch (e) { return false; }
  }

  /* ---------- build (once per kind; the data never changes while the app runs) ---------- */
  var cache = {};
  function build(kind) {
    if (cache[kind]) return cache[kind];
    var d = DEF[kind], items = [], byId = {};
    if (d.perChapter) {
      var per = {};
      d.source().map(function (x, i) { return { x: x, i: i }; }).sort(function (a, b) { return (a.x.chapter || 99) - (b.x.chapter || 99) || a.i - b.i; }).forEach(function (o) {
        var ch = o.x.chapter || 0; per[ch] = (per[ch] || 0) + 1;
        items.push({ kind: kind, id: o.x.id, chapter: ch, n: items.length + 1, k: per[ch], code: d.code + ch + '.' + per[ch], label: d.label + ' ' + ch + '.' + per[ch],
          title: o.x.prompt || o.x.front || o.x.id, group: 'Chapter ' + ch });
      });
    } else {
      d.list().forEach(function (x, i) {
        var n = i + 1, code = kind === 'chapter' ? 'Ch ' + x.id : d.code + pad(n);
        items.push({ kind: kind, id: x.id, n: kind === 'chapter' ? Number(x.id) : n, code: code, label: kind === 'chapter' ? 'Chapter ' + x.id : d.label + ' ' + pad(n), title: x.title, group: x.group || null, tag: x.tag || null });
      });
    }
    items.forEach(function (it) { it.route = d.route(it.id); byId[it.id] = it; });
    cache[kind] = { items: items, byId: byId };
    return cache[kind];
  }
  function list(kind) { return available(kind) ? build(kind).items : []; }
  function of(kind, id) { return available(kind) ? build(kind).byId[id] || null : null; }
  function status(kind, id) { try { return DEF[kind].status(id) || 0; } catch (e) { return 0; } }
  function progress(kind) {
    var L = list(kind), done = 0, started = 0;
    L.forEach(function (it) { var s = status(kind, it.id); if (s === 2) done++; else if (s === 1) started++; });
    return { total: L.length, done: done, started: started, remaining: L.length - done };
  }
  function range(kind) { var L = list(kind); return L.length ? L[0].code + '–' + L[L.length - 1].code : ''; }

  /* ---------- "seen" record: opened (and for diagrams, watched to the last step) ---------- */
  function markSeen(kind, id, done) {
    if (!IFL.store || !id) return;
    var r = seenRec(kind, id); if (r && (r.done || !done)) return;
    IFL.store.update(function (s) { s.seen = s.seen || {}; var k = s.seen[kind] = s.seen[kind] || {}; var x = k[id] = k[id] || { t: Date.now() }; if (done) x.done = Date.now(); }, 'seen');
  }

  /* ---------- reading references typed by students: "D07", "d 7", "Diagram 7", "case 12", "Q9.12" ---------- */
  var WORDS = { d: 'diagram', diagram: 'diagram', diag: 'diagram', g: 'game', game: 'game', n: 'numerical', num: 'numerical', numerical: 'numerical', t: 'tool', tool: 'tool', calc: 'tool', calculator: 'tool',
    cs: 'case', 'case': 'case', m: 'mode', mode: 'mode', p: 'product', product: 'product', cp: 'comparison', comparison: 'comparison', cn: 'concept', concept: 'concept',
    e: 'exam', exam: 'exam', 'exam question': 'exam', q: 'question', question: 'question', f: 'flashcard', flashcard: 'flashcard', card: 'flashcard', ch: 'chapter', chapter: 'chapter' };
  function find(q) {
    var m = String(q || '').trim().toLowerCase().match(/^([a-z]+(?: question)?)\s*[-#:.]?\s*(\d{1,3})(?:\s*[.\-]\s*(\d{1,3}))?$/);
    if (!m) return [];
    var kind = WORDS[m[1]]; if (!kind || !available(kind)) return [];
    var a = Number(m[2]), b = m[3] != null ? Number(m[3]) : null, L = build(kind).items, hit;
    if (DEF[kind].perChapter) hit = b == null ? null : L.filter(function (it) { return it.chapter === a && it.k === b; })[0];
    else hit = b == null ? L.filter(function (it) { return it.n === a; })[0] : null;
    return hit ? [hit] : [];
  }
  /* which numbered item a link points to (used to label search results, bookmarks and related links) */
  var HREF = [[/^#?\/diagram\/([^?#/]+)$/, 'diagram'], [/^#?\/case\/([^?#/]+)$/, 'case'], [/^#?\/mode\/([^?#/]+)$/, 'mode'], [/^#?\/product\/([^?#/]+)$/, 'product'], [/^#?\/concept\/([^?#/]+)$/, 'concept'],
    [/^#?\/chapter\/(\d+)$/, 'chapter'], [/^#?\/compare\?id=([^&#]+)/, 'comparison'], [/^#?\/numericals\?p=([^&#]+)/, 'numerical'], [/^#?\/tools\?tool=([^&#]+)/, 'tool'],
    [/^#?\/exam\/trainer\?id=([^&#]+)/, 'exam'], [/^#?\/quiz\/run\?retry=([^&#]+)$/, 'question'], [/^#?\/play\/(build|match|sort)$/, 'game']];
  function fromHref(href) {
    href = String(href || '');
    for (var i = 0; i < HREF.length; i++) { var m = href.match(HREF[i][0]); if (m) { var it = of(HREF[i][1], decodeURIComponent(m[1])); if (it) return it; } }
    return null;
  }

  /* ---------- small pieces of UI ---------- */
  function badge(kind, id, opts) {
    var it = typeof id === 'object' ? id : of(kind, id); if (!it) return null;
    opts = opts || {};
    return h('span.ref-badge.rk-' + it.kind + (opts.lg ? '.lg' : ''), { title: it.label }, it.code);
  }
  var STATUS_ICON = ['', 'dot', 'check'];
  function stateMark(kind, s) {
    var d = DEF[kind], txt = s === 2 ? d.done : s === 1 ? d.started || 'Opened' : 'Not started yet';
    var el = h('span.ref-st.s-' + s, { title: txt }, s ? u.svg(STATUS_ICON[s]) : null);
    return [el, h('span.sr-only', ' — ' + txt)];
  }
  function indexRoute(kind) { var d = DEF[kind]; return d.index + (d.index.indexOf('?') > -1 ? '&' : '?') + 'view=index'; }

  /* Top bar on an item page: its reference, position, previous / next, the section index and a jump list. */
  function bar(kind, id, opts) {
    opts = opts || {};
    var it = of(kind, id); if (!it) return null;
    var L = opts.items || list(kind), i = L.indexOf(it), prev = L[i - 1], next = L[i + 1], d = DEF[kind];
    var to = opts.routeFor || function (x) { return x.route; };
    var jump = h('select.input.ref-jump', { 'aria-label': 'Jump to another ' + d.label.toLowerCase() },
      L.map(function (x) { return h('option', { value: x.id, selected: x === it }, x.code + ' · ' + IFL.trunc(x.title, 60)); }));
    jump.addEventListener('change', function () { var x = L.filter(function (y) { return y.id === jump.value; })[0]; if (x) IFL.go(to(x)); });
    function arrow(x, dir) {
      var lbl = (dir === 'prev' ? 'Previous: ' : 'Next: ') + (x ? x.code + ' ' + x.title : 'none');
      return x ? h('a.ref-bar-btn.' + dir, { href: '#' + to(x), 'aria-label': lbl, title: lbl }, u.svg(dir === 'prev' ? 'left' : 'right'))
        : h('span.ref-bar-btn.' + dir + '.off', { 'aria-hidden': 'true' }, u.svg(dir === 'prev' ? 'left' : 'right'));
    }
    return h('nav.ref-bar.rk-' + kind, { 'aria-label': (opts.noun || d.label) + ' navigation' },
      h('span.ref-badge.rk-' + kind + '.lg', it.code),
      h('span.ref-bar-pos', h('strong', opts.noun ? opts.noun + ' ' + it.n : it.label), h('span.small', ' of ' + L.length)),
      h('span.ref-bar-nav', arrow(prev, 'prev'), arrow(next, 'next')),
      h('a.ref-bar-index', { href: '#' + (opts.indexHref || indexRoute(kind)) }, u.svg('grid'), h('span', 'Index')),
      h('label.ref-jump-wrap', h('span.sr-only', 'Jump to'), jump));
  }

  /* Bottom pager: previous and next with their titles, and the way back to the index. */
  function pager(kind, id, opts) {
    opts = opts || {};
    var it = of(kind, id); if (!it) return null;
    var L = opts.items || list(kind), i = L.indexOf(it), prev = L[i - 1], next = L[i + 1];
    var to = opts.routeFor || function (x) { return x.route; };
    function side(x, dir) {
      if (!x) return h('span.ref-pg.' + dir + '.off', { 'aria-hidden': 'true' }, h('span.small', dir === 'prev' ? 'Start of the index' : 'End of the index'));
      return h('a.ref-pg.' + dir, { href: '#' + to(x) }, dir === 'prev' ? u.svg('left') : null,
        h('span.ref-pg-t', h('span.small', (dir === 'prev' ? 'Previous · ' : 'Next · ') + x.code), h('strong', x.title)), dir === 'next' ? u.svg('right') : null);
    }
    return h('nav.ref-pager.rk-' + kind, { 'aria-label': 'Previous and next ' + (opts.noun || DEF[kind].label).toLowerCase() },
      side(prev, 'prev'),
      h('a.ref-pg.idx', { href: '#' + (opts.indexHref || indexRoute(kind)) }, u.svg('grid'), h('span', 'Back to index')),
      side(next, 'next'));
  }

  /* The numbered index (table of contents) of one section: search by number or title, filter by group
     and by progress, every entry a link. Collapsed or open; the choice is remembered on this device. */
  var MEM = 'ifl.refidx.';
  function remembered(kind) { try { return localStorage.getItem(MEM + kind); } catch (e) { return null; } }
  function remember(kind, v) { try { localStorage.setItem(MEM + kind, v); } catch (e) { /* private mode: not remembered */ } }
  var uid = 0;
  function indexPanel(kind, opts) {
    opts = opts || {};
    var d = DEF[kind], L = opts.items || list(kind); if (!L.length) return null;
    var to = opts.routeFor || function (x) { return x.route; };
    var id = 'ref-ix-' + kind + '-' + (++uid), open = opts.open != null ? opts.open : remembered(kind) === '1';
    var pr = progress(kind); if (opts.items) { pr = { total: L.length, done: 0, started: 0 }; L.forEach(function (x) { var s = status(kind, x.id); if (s === 2) pr.done++; else if (s === 1) pr.started++; }); pr.remaining = pr.total - pr.done; }
    var pct = pr.total ? Math.round(100 * pr.done / pr.total) : 0;
    var q = '', grp = '', show = 'all';
    var groups = []; L.forEach(function (x) { var g = x.group || ''; if (g && groups.indexOf(g) < 0) groups.push(g); });
    var tags = []; L.forEach(function (x) { if (x.tag && tags.indexOf(x.tag) < 0) tags.push(x.tag); });
    var useTags = !groups.length && tags.length > 1 && tags.length <= 14;
    var facets = groups.length > 1 ? groups : useTags ? tags : [];
    var rows = [];
    function entry(x) {
      var s = status(kind, x.id);
      var a = h('a.ref-entry.s-' + s, { href: '#' + to(x), 'data-n': String(d.perChapter ? x.chapter : x.n), 'data-g': x.group || x.tag || '', 'data-s': String(s), 'data-q': u.norm(x.code + ' ' + x.label + ' ' + x.n + ' ' + x.title + ' ' + (x.tag || '') + ' ' + (x.group || '')) },
        h('span.ref-num.rk-' + kind, x.code), h('span.ref-t', x.title, x.tag && !useTags ? h('span.ref-tag', x.tag) : null), stateMark(kind, s));
      if (opts.current === x.id) { a.classList.add('cur'); a.setAttribute('aria-current', 'true'); }
      rows.push(a); return h('li', a);
    }
    var body;
    if (groups.length > 1) {
      var gi = 0;
      body = groups.map(function (g) {
        var items = L.filter(function (x) { return x.group === g; }), first = items[0], last = items[items.length - 1];
        return h('section.ref-group.tone-' + (gi++ % 9), { 'data-g': g },
          h('h3.ref-group-h', h('span.ref-group-dot'), g, h('span.ref-group-n', first.code + (items.length > 1 ? '–' + last.code : ''))),
          h('ol.ref-list', items.map(entry)));
      });
    } else body = [h('ol.ref-list', L.map(entry))];
    var empty = h('p.ref-empty', { hidden: true }, 'Nothing in this index matches. Try a number such as “7”, a reference such as “' + L[Math.min(6, L.length - 1)].code + '”, or part of a title.');
    var count = h('span.small.text-2.ref-count');
    function apply() {
      var nq = u.norm(q.trim()), num = /^\d+$/.test(q.trim()) ? Number(q.trim()) : null, vis = 0;
      rows.forEach(function (a) {
        var ok = (!grp || a.getAttribute('data-g') === grp) && (show === 'all' || (show === 'todo' ? a.getAttribute('data-s') !== '2' : a.getAttribute('data-s') === '2')) &&
          (!nq || (num != null ? Number(a.getAttribute('data-n')) === num : a.getAttribute('data-q').indexOf(nq) > -1));   /* a bare number means that item number */
        a.parentNode.hidden = !ok; if (ok) vis++;
      });
      Array.prototype.forEach.call(panelBody.querySelectorAll('.ref-group'), function (s) { s.hidden = !s.querySelector('li:not([hidden])'); });
      empty.hidden = vis > 0;
      count.textContent = vis === L.length ? L.length + ' items' : vis + ' of ' + L.length + ' shown';
    }
    var search = h('input.input.ref-search', { type: 'search', placeholder: d.perChapter ? 'Find by chapter, code or words — e.g. 9, ' + L[Math.min(6, L.length - 1)].code + ', Murabaha' : 'Find by number or title — e.g. 7, ' + L[Math.min(6, L.length - 1)].code + ', ' + IFL.trunc(L[0].title.split(/[ (]/)[0], 14), 'aria-label': 'Find in the ' + d.plural.toLowerCase() + ' index' });
    search.addEventListener('input', function () { q = search.value; apply(); });
    search.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var first = rows.filter(function (a) { return !a.parentNode.hidden; })[0]; if (first) { e.preventDefault(); first.click(); } } });
    var facetBar = facets.length ? h('div.ref-facets', { role: 'group', 'aria-label': 'Filter by ' + (groups.length > 1 ? 'group' : 'type') },
      [h('button.ref-facet', { type: 'button', 'aria-pressed': 'true', 'data-v': '' }, 'All')].concat(facets.map(function (f, i) {
        return h('button.ref-facet.tone-' + (i % 9), { type: 'button', 'aria-pressed': 'false', 'data-v': f }, h('span.ref-group-dot'), f, h('span.ref-facet-n', String(L.filter(function (x) { return (x.group || x.tag) === f; }).length)));
      }))) : null;
    if (facetBar) facetBar.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; grp = b.getAttribute('data-v'); Array.prototype.forEach.call(facetBar.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); }); apply(); });
    var showSeg = h('div.ref-show', { role: 'group', 'aria-label': 'Show' }, [['all', 'All'], ['todo', 'To do'], ['done', d.done.split(' ')[0]]].map(function (o, i) {
      return h('button', { type: 'button', 'aria-pressed': String(i === 0), 'data-v': o[0] }, o[1]);
    }));
    showSeg.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; show = b.getAttribute('data-v'); Array.prototype.forEach.call(showSeg.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); }); apply(); });
    var panelBody = h('div.ref-index-body', { id: id, hidden: !open },
      h('div.ref-tools', h('label.ref-search-wrap', u.svg('search'), search), showSeg, count), facetBar, body, empty);
    var toggle = h('button.btn.ref-toggle', { type: 'button', 'aria-expanded': String(open), 'aria-controls': id }, u.svg('grid'), h('span', open ? 'Hide index' : 'Show index'));
    toggle.addEventListener('click', function () {
      open = panelBody.hidden; panelBody.hidden = !open; toggle.setAttribute('aria-expanded', String(open)); toggle.lastChild.textContent = open ? 'Hide index' : 'Show index';
      remember(kind, open ? '1' : '0'); if (open) search.focus({ preventScroll: true });
    });
    var ring = h('span.ref-ring', { style: null, 'aria-hidden': 'true' }, h('span', pct + '%'));
    ring.style.setProperty('--p', pct);
    var panel = h('section.ref-index.rk-' + kind + (opts.compact ? '.compact' : ''), { 'aria-labelledby': id + '-h', 'data-kind': kind },
      h('div.ref-index-head',
        h('span.ref-index-ico', u.svg(d.icon)),
        h('div.ref-index-title', h('h2', { id: id + '-h' }, opts.title || 'Index of ' + d.plural.toLowerCase()),
          h('p.small.text-2', L.length + ' numbered · ' + (L[0].code + '–' + L[L.length - 1].code) + (opts.note ? ' · ' + opts.note : ''))),
        h('div.ref-index-prog', ring, h('span.small', h('strong', String(pr.done)), ' ' + d.done.toLowerCase(), h('br'), h('span.text-2', pr.remaining + ' to go' + (pr.started ? ' · ' + pr.started + ' ' + (d.started || 'opened').toLowerCase() : '')))),
        toggle),
      panelBody);
    apply();
    panel._open = function () { if (panelBody.hidden) toggle.click(); };
    return panel;
  }

  /* An item page: record it as opened, put the reference bar under the page heading and the pager at the end. */
  function decorate(node, kind, id, opts) {
    opts = opts || {};
    if (!node || !of(kind, id)) return node;
    if (opts.seen !== false) markSeen(kind, id, opts.done);
    var b = bar(kind, id, opts), head = node.querySelector(opts.after || '.page-head');
    if (head && head.parentNode) head.parentNode.insertBefore(b, head.nextSibling); else node.insertBefore(b, node.firstChild);
    if (opts.pager !== false) node.appendChild(pager(kind, id, opts));
    return node;
  }
  /* A list page: the numbered index, opened when the address asks for it (?view=index). */
  function listIndex(kind, ctx, opts) {
    opts = opts || {};
    if (ctx && ctx.query && ctx.query.view === 'index') opts.open = true;
    var p = indexPanel(kind, opts);
    if (p && opts.open && ctx && ctx.query && ctx.query.view === 'index') setTimeout(function () { if (p.isConnected) { p.scrollIntoView({ block: 'start' }); var s = p.querySelector('.ref-search'); if (s) s.focus({ preventScroll: true }); } }, 60);
    return p;
  }

  /* Chapter page: the chapter's own numbered questions, flashcards, exam questions and cases, with progress. */
  function chapterResources(n) {
    if (IFL.labApp) return null;
    var LINK = { question: '/quiz/run?chapter=' + n, flashcard: '/flashcards/review?chapter=' + n, exam: '/exam/trainer?chapter=' + n, 'case': '/cases?chapter=' + n };
    var NOUN = { question: ['question', 'questions', 'answered correctly'], flashcard: ['flashcard', 'flashcards', 'reviewed'], exam: ['exam question', 'exam questions', 'attempted'], 'case': ['case study', 'case studies', 'worked'] };
    var rows = ['question', 'flashcard', 'exam', 'case'].map(function (kind) {
      var L = list(kind).filter(function (it) { return kind === 'case' ? it.group === 'Chapter ' + n : it.chapter === n; });
      if (!L.length) return null;
      var done = L.filter(function (it) { return status(kind, it.id) === 2; }).length, pct = Math.round(100 * done / L.length);
      return h('a.ref-res.rk-' + kind, { href: '#' + LINK[kind] },
        h('span.ref-badge.rk-' + kind, L[0].code + (L.length > 1 ? '–' + L[L.length - 1].code : '')),
        h('span.ref-res-t', h('strong', L.length + ' ' + NOUN[kind][L.length === 1 ? 0 : 1]), h('span.small', done + ' ' + NOUN[kind][2] + ' · ' + (L.length - done) + ' to go')),
        h('span.ref-res-bar', { 'aria-hidden': 'true' }, h('span', { style: { width: pct + '%' } })), u.svg('right'));
    }).filter(Boolean);
    if (!rows.length) return null;
    return h('section.card.ref-chapter-res', h('div.row.between', h('h2', 'Numbered practice in Chapter ' + n), h('a.small', { href: '#/index?ch=' + n }, 'Full index')),
      h('p.small.text-2', 'Refer to any item by its number — Q' + n + '.4 is the fourth question of this chapter, F' + n + '.4 the fourth flashcard, E' + n + '.4 the fourth exam question.'),
      h('div.ref-res-grid', rows));
  }
  function chapterRange(kind, n) { var L = list(kind).filter(function (it) { return it.chapter === Number(n); }); return L.length ? L[0].code + (L.length > 1 ? '–' + L[L.length - 1].code : '') : ''; }
  /* a diagram watched to its last step counts as studied */
  IFL.onDiagramEnd = function (id) { markSeen('diagram', id, true); };

  IFL.refs = {
    KINDS: ORDER, DEF: DEF, TOOL_GROUPS: TOOL_GROUPS, available: available, list: list, of: of, status: status, progress: progress, range: range,
    code: function (kind, id) { var it = of(kind, id); return it ? it.code : ''; },
    label: function (kind, id) { var it = of(kind, id); return it ? it.label : ''; },
    find: find, fromHref: fromHref, markSeen: markSeen, badge: badge, bar: bar, pager: pager, indexPanel: indexPanel, indexRoute: indexRoute, decorate: decorate, listIndex: listIndex, chapterResources: chapterResources, chapterRange: chapterRange
  };
})();

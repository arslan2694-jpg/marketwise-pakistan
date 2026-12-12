/* Full learning system: page enhancements on top of the shared views (loaded after the views, before app.js).
   Each override calls the shared page first and only adds presentation — section launchers, colour by
   textbook part or product category, icons and illustrations — so content, routes and logic are unchanged. */
(function () {
  var IFL = window.IFL, u = IFL.u, h = u.h, A = IFL.labArt, R = IFL.labRoutes;
  if (!R || !A) return;

  /* The full system keeps its own games hub (three game cards plus the Lab-style picker for Build the deal). */
  delete R['/play'];

  var PART_TONE = {}; (IFL.course.parts || []).forEach(function (p, i) { PART_TONE[p.id] = i + 1; });
  function partOfChapter(n) { var c = IFL.course.chapter(Number(n)); return c ? PART_TONE[c.part] || 1 : 1; }
  function tag(icon, cls) { var s = h('span.' + (cls || 'ui-tico'), { 'aria-hidden': 'true' }); s.appendChild(u.svg(icon)); return s; }

  /* ---------- dashboard ---------- */
  var LAUNCH = [
    { sec: 'learn', icon: 'book', title: 'Learn', route: '/learn', text: function (D, o) { return o.total + ' topics in 18 chapters'; }, pct: function (o) { return o.pct; } },
    { sec: 'practise', icon: 'quiz', title: 'Practise', route: '/quiz', text: function (D) { return D.questions.length + ' questions · ' + D.flashcards.length + ' flashcards'; } },
    { sec: 'apply', icon: 'bank', title: 'Apply', route: '/modes', text: function (D) { return D.modes.length + ' modes · ' + D.products.length + ' products · ' + D.cases.length + ' cases'; } },
    { sec: 'apply', icon: 'flow', title: 'Diagrams', route: '/diagrams', text: function (D) { return D.diagrams.length + ' animated transaction flows'; } },
    { sec: 'calculate', icon: 'calc', title: 'Calculate', route: '/numericals', text: function () { return (IFL.numericals || []).length + ' numericals · ' + Object.keys(IFL.calcTypes || {}).length + ' calculators'; } },
    { sec: 'exam', icon: 'exam', title: 'Exam', route: '/exam', text: function () { return 'Answer trainer, revision cards, mock exams'; } },
    { sec: 'study', icon: 'bolt', title: 'Guided study', route: '/guided', text: function () { return '45-minute, 90-minute and 3-hour sessions'; } },
    { sec: 'reference', icon: 'glossary', title: 'Glossary', route: '/glossary', text: function (D) { return D.glossary.length + ' terms · ' + D.acronyms.length + ' acronyms'; } }
  ];
  R['/'] = function (ctx, base) {
    return Promise.resolve(base(ctx)).then(function (node) {
      if (!node) return node;
      var D = IFL.data, o = IFL.progress.overall();
      var hero = node.querySelector('.hero');
      if (hero) {
        hero.classList.add('ui-hero');
        var art = h('div.ui-hero-art', { 'aria-hidden': 'true' }); art.appendChild(A.scene('welcome'));
        var rings = hero.querySelector('.hero-rings'); hero.insertBefore(art, rings);
      }
      /* the eight areas of the course, each in its section colour, with live counts */
      var launch = h('section.ui-launch', { 'aria-labelledby': 'launch-title' },
        h('div.ui-section-head', h('h2#launch-title', 'Explore the course'), h('p.small.text-2', 'Every part of the platform, colour-coded the same way as the sidebar.')),
        h('a.ref-cta', { href: '#/index' }, h('span.ref-cta-ico', u.svg('grid')),
          h('span.ref-cta-t', h('strong', 'Contents and index'), h('span.small', 'Every chapter, diagram, numerical, case, product and exam question by number — ' + ['diagram', 'numerical', 'case', 'product'].map(function (k) { return IFL.refs.range(k); }).join(' · ') + ' · Q9.4 …')),
          u.svg('right')),
        h('div.grid.ui-launch-grid', LAUNCH.map(function (L) {
          var pct = L.pct ? L.pct(o) : null;
          return h('a.ui-launch-tile.sec-' + L.sec, { href: '#' + L.route },
            h('span.ui-launch-ico', u.svg(L.icon)),
            h('span.ui-launch-t', h('strong', L.title), h('span.small', L.text(D, o))),
            pct != null ? h('span.ui-launch-pct', { 'aria-label': pct + '% complete' }, pct + '%') : h('span.ui-launch-go', u.svg('right')));
        })));
      var today = node.querySelector('.stack > section.card:nth-child(2)');
      if (today && today.nextSibling) node.insertBefore(launch, today.nextSibling); else node.appendChild(launch);
      /* statistics strip: one icon and colour per measure */
      var SI = ['book', 'quiz', 'cards', 'flame', 'clock', 'bookmark'];
      Array.prototype.forEach.call(node.querySelectorAll('.stat-strip .strip-item'), function (a, i) { a.classList.add('tone-' + i); a.insertBefore(tag(SI[i] || 'chart', 'ui-strip-ico'), a.firstChild); });
      /* mastery map: tiles take the colour of the textbook part */
      Array.prototype.forEach.call(node.querySelectorAll('.mastery-tile'), function (a) { a.classList.add('part-' + partOfChapter((a.getAttribute('href') || '').split('/').pop())); });
      /* study tools: icon tiles */
      Array.prototype.forEach.call(node.querySelectorAll('section.card .grid.grid-2 > a.btn'), function (b, i) { b.classList.add('ui-tool', 'tone-' + (i % 6)); var s = b.querySelector('svg'); if (s) { var w = h('span.ui-tool-ico', { 'aria-hidden': 'true' }); b.insertBefore(w, s); w.appendChild(s); } });
      return node;
    });
  };

  /* ---------- today: the four steps take the colours of the areas they come from ---------- */
  R['/today'] = function (ctx, base) {
    return Promise.resolve(base(ctx)).then(function (node) {
      if (node) Array.prototype.forEach.call(node.querySelectorAll('.today-step'), function (s, i) { s.classList.add('tone-' + i); });
      return node;
    });
  };

  /* ---------- chapters: colour by textbook part ---------- */
  function learn(ctx, base) {
    return Promise.resolve(base(ctx)).then(function (node) {
      if (!node) return node;
      Array.prototype.forEach.call(node.querySelectorAll('a.chapter-card'), function (a) { a.classList.add('part-' + partOfChapter((a.getAttribute('href') || '').split('/').pop())); });
      Array.prototype.forEach.call(node.querySelectorAll('section[aria-labelledby^="part-"]'), function (s) {
        var id = s.getAttribute('aria-labelledby').replace(/^part-/, ''), k = PART_TONE[id] || 1, t = s.querySelector('h2');
        s.classList.add('ui-part', 'part-' + k);
        if (t && !t.querySelector('.ui-part-n')) t.insertBefore(h('span.ui-part-n', { 'aria-hidden': 'true' }, ['I', 'II', 'III'][k - 1] || String(k)), t.firstChild);
      });
      return node;
    });
  }
  R['/learn'] = learn; R['/learn/:part'] = learn;
  R['/chapter/:n'] = function (ctx, base) {
    return Promise.resolve(base(ctx)).then(function (node) {
      if (!node) return node;
      var hc = node.querySelector('header.card'); if (hc) hc.classList.add('part-' + partOfChapter(ctx.params.n));
      /* chapters: previous / next chapter and the contents; the chapter's own numbered resources */
      var n = String(Number(ctx.params.n));
      IFL.refs.decorate(node, 'chapter', n, { seen: false, after: 'header.card', indexHref: '/index' });
      var tab = ctx.query.tab || 'overview';
      var res = tab === 'overview' || tab === 'practice' ? IFL.refs.chapterResources(Number(n)) : null;
      var pg = node.querySelector('.ref-pager'); if (res && pg) node.insertBefore(res, pg);
      return node;
    });
  };

  /* ---------- products: colour by category ---------- */
  var PCATS = [];
  function pcat(name) { var i = PCATS.indexOf(name); if (i < 0) { PCATS.push(name); i = PCATS.length - 1; } return i % 9; }
  (IFL.data.products || []).forEach(function (p) { pcat(p.category); });
  R['/products'] = function (ctx, base) {
    return Promise.resolve(base(ctx)).then(function (node) {
      if (!node) return node;
      Array.prototype.forEach.call(node.querySelectorAll('.product-card'), function (c) { var b = c.querySelector('.badge'); if (b) { var k = pcat(b.textContent.trim()); c.classList.add('ui-cat', 'cat-' + k); b.classList.add('ui-cat-badge'); } });
      return node;
    });
  };

  /* ---------- financing modes: colour by contract category ---------- */
  var MCATS = [];
  (IFL.data.modes || []).forEach(function (m) { if (MCATS.indexOf(m.category) < 0) MCATS.push(m.category); });
  R['/modes'] = function (ctx, base) {
    return Promise.resolve(base(ctx)).then(function (node) {
      if (!node) return node;
      Array.prototype.forEach.call(node.querySelectorAll('.chip[aria-pressed]'), function (c) { var k = MCATS.indexOf(c.textContent.trim()); if (k > -1) c.classList.add('ui-cat-chip', 'cat-' + (k % 9)); });
      return node;
    });
  };
  R['/mode/:id'] = function (ctx, base) {
    return Promise.resolve(base(ctx)).then(function (node) {
      var m = IFL.data.mode(ctx.params.id) || IFL.data.mode(((IFL.data.aliases || {}).modes || {})[ctx.params.id]), head = node && node.querySelector('.page-head');
      if (m && head) head.classList.add('ui-cat', 'cat-' + (Math.max(0, MCATS.indexOf(m.category)) % 9));
      return m ? IFL.refs.decorate(node, 'mode', m.id) : node;
    });
  };
})();

/* Practice Lab pages: the diagram gallery and viewer, the games hub and deal picker, and the numericals
   trainer are presented here with family colours, thumbnails, progress rings and "practise next" links.
   Each page reuses the shared view (or its pieces) so the learning content and logic stay identical. */
(function () {
  var IFL = window.IFL, u = IFL.u, h = u.h, C = IFL.c, A = IFL.labArt, R = IFL.labRoutes;

  function games() { return IFL.store.state.games || {}; }
  function buildBest(id) { var b = (games().build || {})[id]; return b && b.best != null ? b.best : null; }
  function solvedCount() { var b = games().build || {}; return Object.keys(b).filter(function (k) { return b[k].best === 100; }).length; }

  /* Mini stats under a page banner's text. */
  function bannerStats(node, stats) {
    var head = node.querySelector('.page-head'); if (!head) return;
    var col = head.firstElementChild;
    col.appendChild(h('div.lab-banner-stats', stats.map(function (s) { return h('div.lab-bstat', h('strong', String(s[0])), h('span', s[1])); })));
  }

  /* Party role icons on every transaction diagram (hook offered by the shared diagram component). */
  IFL.diagramDecorate = function (o) {
    var NS = 'http://www.w3.org/2000/svg';
    o.diagram.parties.forEach(function (p) {
      var g = o.parties[p.id], c = o.pos[p.id]; if (!g || !c) return;
      var r = A.role(p.label), x = c.x - o.BW / 2 + 4, y = c.y - o.BH / 2 - 1;
      g.setAttribute('data-role', r.role);
      var b = document.createElementNS(NS, 'g'); b.setAttribute('class', 'party-badge');
      var circ = document.createElementNS(NS, 'circle'); circ.setAttribute('cx', x); circ.setAttribute('cy', y); circ.setAttribute('r', 11);
      b.appendChild(circ); b.appendChild(A.iconG(r.icon, x, y, 13)); g.appendChild(b);
    });
    /* Step labels that would sit on top of a party box are moved just above or below it, so the
       party names stay readable while a step is highlighted. Runs once the diagram is on the page. */
    var tries = 0;
    (function place() {
      if (!o.svg.isConnected) { if (tries++ < 20) setTimeout(place, 50); return; }
      try { unclutter(o.svg); } catch (e) { /* leave the labels where the component put them */ }
    })();
  };
  function unclutter(svg) {
    var boxes = Array.prototype.map.call(svg.querySelectorAll('.party > rect'), function (r) { return r.getBBox(); });
    var vb = svg.viewBox.baseVal, H = vb && vb.height ? vb.y + vb.height : 380;
    function hits(b) { return boxes.filter(function (x) { return b.x < x.x + x.width && b.x + b.width > x.x && b.y < x.y + x.height && b.y + b.height > x.y; }); }
    Array.prototype.forEach.call(svg.querySelectorAll('.dlbl'), function (l) {
      var prev = l.style.display; l.style.display = 'inline';
      var b = l.getBBox(), y0 = Number(l.getAttribute('y')), hit = hits(b);
      if (hit.length) {
        var asc = y0 - b.y, desc = b.y + b.height - y0;
        var top = Math.min.apply(null, hit.map(function (x) { return x.y; })), bot = Math.max.apply(null, hit.map(function (x) { return x.y + x.height; }));
        var cands = [top - 5 - desc, bot + 5 + asc].filter(function (y) { return y - asc > 2 && y + desc < H - 2; })
          .map(function (y) { return { y: y, clash: hits({ x: b.x, y: y - asc, width: b.width, height: b.height }).length, d: Math.abs(y - y0) }; })
          .sort(function (a, c) { return a.clash - c.clash || a.d - c.d; });
        if (cands.length && cands[0].clash < hit.length) l.setAttribute('y', cands[0].y.toFixed(1));
      }
      l.style.display = prev;
    });
  }

  /* Score ring used by the games (SVG version of the shared ring). */
  IFL.c.ring = function (pct, size, label) { return A.ring(pct, 100, label || 'Progress', { pct: true, cls: 'lg' }); };

  /* ---------- family filter chips (shared by the gallery and the deal picker) ---------- */
  function familyFilter(counts, onPick) {
    var wrap = h('div.lab-filter', { role: 'group', 'aria-label': 'Filter by family' });
    var items = [{ id: 'all', name: 'All', icon: 'grid' }].concat(A.FAMILIES);
    items.forEach(function (f) {
      var n = f.id === 'all' ? Object.keys(counts).reduce(function (a, k) { return a + counts[k]; }, 0) : counts[f.id] || 0;
      if (!n) return;
      wrap.appendChild(h('button.lab-chip.fam-' + f.id, { type: 'button', 'aria-pressed': String(f.id === 'all'), 'data-fam': f.id, onclick: function () {
        Array.prototype.forEach.call(wrap.children, function (b) { b.setAttribute('aria-pressed', String(b === this)); }, this);
        onPick(f.id);
      } }, f.id === 'all' ? null : h('span.lab-dot'), f.name, h('span.lab-chip-n', String(n))));
    });
    return wrap;
  }

  function famTag(f) { return h('span.lab-fam-tag.fam-' + f.id, h('span.lab-dot'), f.name); }

  /* ---------- diagram gallery ---------- */
  R['/diagrams'] = function (ctx) {
    var D = IFL.data, all = D.diagrams, fam = 'all', q = '', RF = IFL.refs;
    var node = h('div', C.pageHead({ eyebrow: 'Watch', title: 'Transaction diagrams', desc: 'Every financing structure as an animated flow. Press Play and watch money, goods, documents, ownership and risk move between the parties — one numbered step at a time.' }));
    bannerStats(node, [[all.length, 'structures'], [A.FAMILIES.length, 'families'], [solvedCount(), 'rebuilt by you']]);
    var counts = {}, groups = [];
    function card(d) {
      var f = A.family(d.id), best = buildBest(d.id);
      var ref = RF.of('diagram', d.id);
      return h('article.lab-dcard.fam-' + f.id, { 'data-text': ((ref ? ref.code + ' ' + ref.label + ' diagram ' + ref.n + ' ' : '') + d.title + ' ' + d.summary).toLowerCase() },
        h('div.lab-dcard-thumb', A.thumb(d)),
        h('div.lab-dcard-body', h('div.lab-dcard-tags', RF.badge('diagram', d.id), famTag(f)),
          h('h3', h('a.lab-stretch', { href: '#/diagram/' + d.id }, d.title)),
          h('p.small.text-2', IFL.trunc(d.summary, 120)),
          h('div.lab-dcard-foot', h('span.badge', u.svg('flow'), d.steps.length + ' steps'),
            best === 100 ? h('span.badge.ok', u.svg('check'), 'Rebuilt') : best != null ? h('span.badge.gold', 'Best ' + best + '%') : null,
            h('span.spacer'), h('a.btn.sm.lab-over', { href: '#/play/build?id=' + d.id, 'aria-label': 'Build the deal: ' + d.title }, u.svg('puzzle'), 'Build'))));
    }
    var placed = {};
    A.FAMILIES.concat([{ id: 'other', name: 'Other structures', icon: 'flow', blurb: '', ids: all.map(function (d) { return d.id; }) }]).forEach(function (f) {
      var list = f.ids.map(D.diagram).filter(function (d) { return d && !placed[d.id]; });
      list.forEach(function (d) { placed[d.id] = 1; });
      if (!list.length) return;
      counts[f.id] = list.length;
      var cards = list.map(card);
      var sec = h('section.lab-group.fam-' + f.id, { 'aria-labelledby': 'fam-h-' + f.id },
        h('div.lab-group-head', h('span.lab-fam-ico', u.svg(f.icon)), h('div', h('h2.lab-h2', { id: 'fam-h-' + f.id }, f.name, h('span.lab-count', String(list.length))), f.blurb ? h('p.small.text-2', f.blurb) : null)),
        h('div.lab-grid.lab-dgrid', cards));
      groups.push({ id: f.id, el: sec, cards: cards });
    });
    var empty = h('p.lab-empty', { hidden: true }, 'No structure matches your search.');
    function apply() {
      var any = false;
      groups.forEach(function (g) {
        var vis = 0;
        var num = /^(?:d|diagram)?\s*0*(\d{1,2})$/.exec(q), code = num ? 'd' + (num[1].length < 2 ? '0' : '') + num[1] + ' ' : null;
        g.cards.forEach(function (c) { var t = c.getAttribute('data-text'), ok = !q || (code ? t.indexOf(code) === 0 : t.indexOf(q) > -1); c.hidden = !ok; if (ok) vis++; });
        g.el.hidden = !(fam === 'all' || fam === g.id) || !vis; if (!g.el.hidden) any = true;
      });
      empty.hidden = any;
    }
    var search = h('input.input.lab-search', { type: 'search', placeholder: 'Search by title or number (e.g. D07)…', 'aria-label': 'Search transaction diagrams by title or reference number', oninput: function () { q = search.value.trim().toLowerCase(); apply(); } });
    u.append(node, [
      RF.listIndex('diagram', ctx, { note: 'numbered by family' }),
      h('section.card.lab-legend-card', h('div.lab-legend-head', h('h2.lab-h2', 'How to read a diagram'), h('p.small.text-2', 'Parties are boxes; each numbered arrow is one step. The token travelling along an arrow shows what changes hands.')), A.flowLegend(false)),
      h('div.lab-toolbar', familyFilter(counts, function (id) { fam = id; apply(); }), h('label.lab-search-wrap', u.svg('search'), search)),
      groups.map(function (g) { return g.el; }), empty]);
    return node;
  };

  /* ---------- diagram viewer: the shared page plus "at a glance", practice links and paging ---------- */
  var NUMS_FOR = {
    murabaha: ['murabaha-instalment', 'murabaha-period', 'commodity-operations'], mpo: ['promise-loss', 'murabaha-instalment'], 'import-murabaha': ['shipping-guarantee', 'murabaha-period'],
    tawarruq: ['tawarruq-cost'], salam: ['salam-margin', 'salam-agent'], 'parallel-salam': ['salam-margin'], 'salam-murabaha': ['salam-margin'], 'salam-sugar': ['salam-agent'],
    'salam-sukuk': ['salam-sukuk'], istisna: ['parallel-istisna'], 'parallel-istisna': ['parallel-istisna'], 'istisna-export': ['parallel-istisna'], 'istisna-housing': ['parallel-istisna'],
    'ijarah-istisna-project': ['parallel-istisna'], ijarah: ['ijarah-loss', 'ijarah-early', 'tractor-ijarah'], imbt: ['ijarah-early', 'ijarah-loss'], musharakah: ['musharakah-pl'],
    'running-musharakah': ['musharakah-pl'], mudarabah: ['mudarabah-bank-capital', 'pool-profit'], 'deposit-pool': ['pool-profit', 'pool-loss', 'mudarabah-bank-capital'],
    dm: ['dm-housing', 'dm-business'], 'dm-construction': ['dm-construction'], iers: ['iers-excess'], 'mudarabah-sukuk': ['mudarabah-sukuk'], sukuk: ['sukuk-rent', 'murabaha-sukuk', 'underwriting'],
    securitisation: ['sukuk-rent'], 'idb-sukuk': ['idb-ijarah-share'], 'islamic-fund': ['equity-screen', 'mixed-fund-floor'], 'interbank-mii': ['mii-return'],
    takaful: ['takaful-result', 'takaful-models'], jualah: ['jualah-reward'], 'post-shipment': ['post-shipment']
  };
  IFL.labNumsFor = function (id) { return (NUMS_FOR[id] || []).map(function (n) { return (IFL.numericalDefs || {})[n]; }).filter(Boolean); };
  IFL.labCalcsFor = function (modeId) { var T = IFL.calcTypes || {}; return modeId ? Object.keys(T).filter(function (k) { return T[k].modeId === modeId; }) : []; };
  function order() { var out = []; A.FAMILIES.forEach(function (f) { out = out.concat(f.ids); }); IFL.data.diagrams.forEach(function (d) { if (out.indexOf(d.id) < 0) out.push(d.id); }); return out.filter(function (id) { return IFL.data.diagram(id); }); }

  function actionTile(href, icon, cls, title, text) {
    return h('a.lab-action.' + cls, { href: href }, h('span.lab-action-ico', u.svg(icon)), h('span.lab-action-t', h('strong', title), h('span.small', text)), h('span.lab-action-go', u.svg('right')));
  }

  R['/diagram/:id'] = function (ctx, base) {
    return Promise.resolve(base(ctx)).then(function (node) {
      var D = IFL.data, d = D.diagram(ctx.params.id); if (!d || !node) return node;
      var f = A.family(d.id), mode = d.modeId ? D.mode(d.modeId) : null, best = buildBest(d.id);
      var eb = node.querySelector('.page-head .eyebrow'); if (eb) eb.textContent = 'Transaction diagram · ' + f.name;
      var title = node.querySelector('.page-head h1'); if (title) title.parentNode.insertBefore(h('p.lab-lede', d.summary), title.nextSibling);
      bannerStats(node, [[d.parties.length, 'parties'], [d.steps.length, 'steps'], [best === 100 ? 'Yes' : best != null ? best + '%' : '—', 'rebuilt']]);
      var dcard = node.querySelector('.diagram-wrap'); dcard = dcard && dcard.closest('.card');
      if (dcard) { dcard.classList.add('lab-diagram-card'); var sum = dcard.querySelector('.stack > p.text-2'); if (sum && sum.textContent === d.summary) sum.remove(); }
      /* the Lab has no topic pages, so its copy drops the "where used" links; the full system keeps them */
      if (IFL.labApp) Array.prototype.forEach.call(node.querySelectorAll('section.card'), function (s) { var t = s.querySelector('h2'); if (t && /Where this structure is used/.test(t.textContent)) s.remove(); });
      var rows = node.children; var tail = rows[rows.length - 1];
      var others = []; if (tail && tail.classList.contains('row')) { Array.prototype.forEach.call(tail.querySelectorAll('a[href^="#/diagram/"]'), function (a) { others.push(a.getAttribute('href')); }); tail.remove(); }

      var extra = [];
      if (mode) {
        var tiles = [['layers', 'Contract family', mode.category], ['coin', 'How the financier earns', mode.returnType + ' — ' + mode.returnTypeDetail], ['box', 'What is financed', mode.subjectMatter],
          ['key', 'Ownership and risk', mode.ownershipRiskTiming], ['clock', 'Typical tenor', mode.typicalTenor], ['sparkle', 'What makes it different', mode.distinguishingFeature]].filter(function (t) { return t[2]; });
        extra.push(h('section.card.lab-glance', h('div.lab-card-head', h('span.lab-card-ico', u.svg('eye')), h('div', h('h2.lab-h2', mode.name + ' at a glance'), h('p.small.text-2', 'From the book’s profile of this financing mode.'))),
          h('div.lab-grid.lab-glance-grid', tiles.map(function (t, i) { return h('div.lab-glance-tile.tone-' + i, h('div.lab-glance-k', u.svg(t[0]), t[1]), h('p', t[2])); }))));
      }
      var acts = [actionTile('#/play/build?id=' + d.id, 'puzzle', 'act-games', 'Build this deal', best === 100 ? 'Rebuilt — try it again from memory' : 'Put the ' + d.steps.length + ' shuffled steps back in order')];
      IFL.labCalcsFor(d.modeId).forEach(function (k) { acts.push(actionTile('#/tools?tool=' + k, 'sliders', 'act-calc', IFL.calcTypes[k].title, 'Calculator — drag the sliders')); });
      IFL.labNumsFor(d.id).forEach(function (g) { acts.push(actionTile('#/numericals?p=' + g.id + (g.book ? '&s=book' : ''), 'hash', 'act-num', g.title, g.book ? 'Numerical with the book’s figures' : 'Numerical with practice figures')); });
      extra.push(h('section.card.lab-practise', h('div.lab-card-head', h('span.lab-card-ico', u.svg('target')), h('div', h('h2.lab-h2', 'Practise this structure'), h('p.small.text-2', 'Rebuild the sequence, then work the numbers it produces.'))),
        h('div.lab-grid.lab-actions', acts)));
      if (others.length) extra.push(h('div.lab-related', h('span.small.muted', 'Related structures'), others.map(function (href) { var o = D.diagram(href.split('/').pop()); return o ? h('a.chip', { href: href }, IFL.refs.badge('diagram', o.id), o.title) : null; })));
      u.append(node, extra);
      return IFL.refs.decorate(node, 'diagram', d.id);
    });
  };

  /* ---------- games hub ---------- */
  function gameArt(kind) {
    var s = {
      build: '<rect x="18" y="16" width="84" height="18" rx="6" class="ga-a"/><rect x="18" y="40" width="84" height="18" rx="6" class="ga-b"/><rect x="18" y="64" width="84" height="18" rx="6" class="ga-c"/>' +
        '<circle cx="18" cy="25" r="8" class="ga-n"/><text x="18" y="28.5" class="ga-t">1</text><circle cx="18" cy="49" r="8" class="ga-n"/><text x="18" y="52.5" class="ga-t">2</text><circle cx="18" cy="73" r="8" class="ga-n"/><text x="18" y="76.5" class="ga-t">3</text>' +
        '<g class="ga-float"><rect x="118" y="34" width="70" height="18" rx="6" class="ga-d"/><path d="M110 43 h-6" class="ga-arrow"/></g>',
      match: '<rect x="14" y="16" width="56" height="16" rx="8" class="ga-a"/><rect x="14" y="40" width="56" height="16" rx="8" class="ga-b"/><rect x="14" y="64" width="56" height="16" rx="8" class="ga-c"/>' +
        '<rect x="130" y="12" width="72" height="22" rx="6" class="ga-p"/><rect x="130" y="40" width="72" height="22" rx="6" class="ga-p"/><rect x="130" y="68" width="72" height="22" rx="6" class="ga-p"/>' +
        '<path d="M70 24 C100 24 100 79 130 79" class="ga-link l1"/><path d="M70 48 C100 48 100 23 130 23" class="ga-link l2"/><path d="M70 72 C100 72 100 51 130 51" class="ga-link l3"/>',
      sort: '<path d="M22 58 h46 l-6 34 h-34z" class="ga-a"/><path d="M84 58 h46 l-6 34 h-34z" class="ga-b"/><path d="M146 58 h46 l-6 34 h-34z" class="ga-c"/>' +
        '<g class="ga-drop"><rect x="86" y="10" width="42" height="28" rx="6" class="ga-d"/><path d="M96 20 h22 M96 28 h14" class="ga-ink"/></g>'
    }[kind];
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 216 100'); svg.setAttribute('class', 'lab-game-art'); svg.setAttribute('aria-hidden', 'true'); svg.innerHTML = s;
    return svg;
  }
  R['/play'] = function () {
    var D = IFL.data, g = games(), solved = solvedCount(), matchN = Object.keys(g.match || {}).length;
    var sortKeys = Object.keys(g.sort || {}), sortBest = sortKeys.length ? Math.max.apply(null, sortKeys.map(function (k) { return g.sort[k].best; })) : null;
    var matchBest = matchN ? Math.min.apply(null, Object.keys(g.match).map(function (k) { return g.match[k].best; })) : null;
    var node = h('div', C.pageHead({ eyebrow: 'Games', title: 'Learning games', desc: 'Three short games built from the course’s own diagrams, glossary and financing-mode profiles. They train what exams ask for: the order of a transaction, the exact meaning of a term and how each instrument earns its return.' }));
    bannerStats(node, [[solved + '/' + D.diagrams.length, 'deals rebuilt'], [matchN, 'term rounds'], [sortBest != null ? sortBest + '%' : '—', 'best sort']]);
    function card(route, kind, cls, title, text, stat, pct) {
      return h('a.card.card-link.lab-game.' + cls, { href: '#' + route }, h('div.lab-game-top', gameArt(kind), IFL.refs.badge('game', kind, { lg: true })),
        h('div.lab-game-body', h('h2', title), h('p.text-2', text), pct != null ? C.bar(pct, 'thin') : null, h('div.row', h('span.badge.accent', stat), h('span.spacer'), h('span.lab-play-cta', 'Play', u.svg('right')))));
    }
    u.append(node, [h('div.lab-grid.lab-games',
      card('/play/build', 'build', 'g-build', 'Build the deal', 'The steps of a transaction are shuffled. Put them back in the order they must happen — then watch the deal play out.', solved + ' of ' + D.diagrams.length + ' deals rebuilt', Math.round(100 * solved / D.diagrams.length)),
      card('/play/match', 'match', 'g-match', 'Term match', 'Pair six Arabic terms with their definitions. Fewer wrong guesses is better.', matchN ? matchN + ' categor' + (matchN === 1 ? 'y' : 'ies') + ' played · best ' + matchBest + ' wrong' : 'Not played yet', null),
      card('/play/sort', 'sort', 'g-sort', 'Sort the instruments', 'One financing mode at a time: decide how the financier earns, or which family of contracts it belongs to.', sortBest != null ? 'Best ' + sortBest + '%' : 'Not played yet', sortBest)),
      h('section.card.lab-more', h('h2.lab-h2', 'More ways to practise'),
        h('div.lab-grid.lab-actions',
          actionTile('#/diagrams', 'eye', 'act-diag', 'Watch the diagrams', 'Animated, step-by-step flows'),
          actionTile('#/numericals', 'hash', 'act-num', 'Work the numbers', 'Worked problems with instant checking'),
          actionTile('#/tools', 'sliders', 'act-calc', 'Experiment with calculators', 'Sliders and live charts')))]);
    return node;
  };

  /* ---------- Build the deal: picker (the game itself is the shared page) ---------- */
  /* the three games are G01–G03; a deal in Build the deal keeps its diagram number (D07 is the same deal everywhere) */
  function gamePage(id) { return function (ctx, base) { return Promise.resolve(base(ctx)).then(function (node) { return IFL.refs.decorate(node, 'game', id, { pager: false }); }); }; }
  R['/play/match'] = gamePage('match'); R['/play/sort'] = gamePage('sort');
  R['/play/build'] = function (ctx, base) {
    if (ctx.query.id) {
      return Promise.resolve(base(ctx)).then(function (node) {
        if (!node || !IFL.refs.of('diagram', ctx.query.id)) return node;
        IFL.refs.markSeen('game', 'build');
        var to = function (x) { return '/play/build?id=' + x.id; };
        return IFL.refs.decorate(node, 'diagram', ctx.query.id, { seen: false, routeFor: to, indexHref: '/play/build', noun: 'Deal' });
      });
    }
    var D = IFL.data, solved = solvedCount(), fam = 'all', counts = {}, cards = [], q = '';
    var node = h('div', C.pageHead({ crumbs: [{ label: 'Learning games', route: '/play' }, { label: 'Build the deal' }], eyebrow: 'Game', title: 'Build the deal', desc: 'Choose a transaction. Its steps are shuffled; rebuild the sequence from the first step to the last, then watch it run.' }));
    var grid = h('div.lab-grid.lab-bgrid');
    order().forEach(function (id) {
      var d = D.diagram(id), f = A.family(id), best = buildBest(id);
      counts[f.id] = (counts[f.id] || 0) + 1;
      var ref = IFL.refs.of('diagram', id);
      var c = h('a.card.card-link.lab-bcard.fam-' + f.id, { href: '#/play/build?id=' + d.id, 'data-fam': f.id, 'data-text': ((ref ? ref.code + ' ' : '') + d.title).toLowerCase() },
        h('div.lab-dcard-thumb', A.thumb(d)), h('div.lab-dcard-tags', IFL.refs.badge('diagram', id), famTag(f)), h('strong.lab-bcard-t', d.title),
        h('div.row', best === 100 ? h('span.badge.ok', u.svg('check'), 'Solved') : best != null ? h('span.badge.gold', 'Best ' + best + '%') : h('span.badge', d.steps.length + ' steps'), h('span.spacer'), h('span.lab-play-cta', 'Play', u.svg('right'))));
      cards.push(c); grid.appendChild(c);
    });
    var pct = Math.round(100 * solved / D.diagrams.length);
    var empty = h('p.lab-empty', { hidden: true }, 'No deal matches your search.');
    var search = h('input.input.lab-search', { type: 'search', placeholder: 'Find a deal by title or number (e.g. D07)…', 'aria-label': 'Find a deal by title or reference number', oninput: function () { q = search.value.trim().toLowerCase(); filter(); } });
    u.append(node, [
      h('section.card.lab-progress-card', A.ring(solved, D.diagrams.length, 'Deals rebuilt', { text: solved + '/' + D.diagrams.length }),
        h('div', h('h2.lab-h2', solved ? solved + ' of ' + D.diagrams.length + ' deals rebuilt' : 'Start with any deal'), h('p.small.text-2', solved === D.diagrams.length ? 'Every structure rebuilt — replay any of them to keep the sequences fresh.' : 'Tip: start with Murabaha, Salam and Ijarah — the other structures combine their steps.'), C.bar(pct))),
      h('div.lab-toolbar', familyFilter(counts, function (id) { fam = id; filter(); }), h('label.lab-search-wrap', u.svg('search'), search)),
      grid, empty]);
    return node;
    function filter() {
      var num = /^(?:d|deal|diagram)?\s*0*(\d{1,2})$/.exec(q), code = num ? 'd' + (num[1].length < 2 ? '0' : '') + num[1] + ' ' : null, vis = 0;
      cards.forEach(function (c) { var t = c.getAttribute('data-text'), ok = (fam === 'all' || c.getAttribute('data-fam') === fam) && (!q || (code ? t.indexOf(code) === 0 : t.indexOf(q) > -1)); c.hidden = !ok; if (ok) vis++; });
      empty.hidden = vis > 0;
    }
  };

  /* ---------- Numericals: the shared trainer panel with a categorised, colour-coded problem list ---------- */
  var CAT_ICON = { 'Consumer finance': 'user', 'Trade & working capital': 'truck', 'Deposits': 'bank', 'Corporate & project': 'building', 'Sukuk': 'doc', 'Treasury & capital markets': 'chart', 'Funds & investment banking': 'pie', 'Services & Takaful': 'shield', 'Agriculture': 'leaf' };
  R['/numericals'] = function (ctx, base) {
    return Promise.resolve(base(ctx)).then(function (node) {
      var G = IFL.numericals || [], ans = IFL.store.state.answers || {}, cur = ctx.query.p;
      var head = node.querySelector('.page-head'), panel = node.querySelector('#num-panel');
      if (head) { var eb = head.querySelector('.eyebrow'); if (eb) eb.textContent = 'Work it out'; }
      var done = G.filter(function (g) { var a = ans['num-' + g.id]; return a && a.correct > 0; }).length, book = G.filter(function (g) { return g.book; }).length;
      var out = h('div', head);
      bannerStats(out, [[G.length, 'problem types'], [book, 'with the book’s figures'], [done, 'solved by you']]);
      if (panel) {
        panel.classList.add('lab-num-panel');
        var dl = panel.querySelector('dl.num-given');
        if (dl) { var pairs = []; Array.prototype.forEach.call(dl.querySelectorAll('dt'), function (dt) { pairs.push([dt, dt.nextElementSibling]); }); pairs.forEach(function (p) { var w = h('div.lab-given'); dl.appendChild(w); w.appendChild(p[0]); if (p[1]) w.appendChild(p[1]); }); dl.classList.add('lab-given-grid'); }
        var gdef = (IFL.numericalDefs || {})[cur];
        if (gdef) {
          var ds = IFL.data.diagrams.filter(function (d) { return (NUMS_FOR[d.id] || []).indexOf(gdef.id) > -1; }).slice(0, 2);
          if (ds.length) panel.appendChild(h('div.lab-num-links', h('span.small.muted', 'See the structure behind it:'), ds.map(function (d) { return h('a.chip', { href: '#/diagram/' + d.id }, u.svg('flow'), d.title); })));
        }
        if (IFL.refs.of('numerical', cur)) {
          IFL.refs.markSeen('numerical', cur);
          out.appendChild(IFL.refs.bar('numerical', cur));
          out.appendChild(panel);
          out.appendChild(IFL.refs.pager('numerical', cur));
        } else out.appendChild(panel);
      } else {
        out.appendChild(h('section.card.lab-howto', h('h2.lab-h2', 'How the trainer works'),
          h('ol.lab-steps-row', [['doc', 'Read the given figures', 'Textbook figures or fresh practice figures.'], ['hash', 'Enter your answers', 'Commas are fine; money to the nearest unit.'], ['check', 'Check and see the working', 'Every step of the calculation is shown.'], ['refresh', 'New practice problem', 'Same rules, new numbers — as often as you like.']].map(function (s, i) {
            return h('li.tone-' + i, h('span.lab-step-ico', u.svg(s[0])), h('strong', s[1]), h('span.small.text-2', s[2]));
          }))));
      }
      var cats = []; G.forEach(function (g) { if (cats.indexOf(g.cat) < 0) cats.push(g.cat); });
      var sections = [];
      var chips = h('div.lab-filter', { role: 'group', 'aria-label': 'Filter by category' }, h('button.lab-chip', { type: 'button', 'aria-pressed': 'true', 'data-cat': '' }, 'All', h('span.lab-chip-n', String(G.length))),
        cats.map(function (c, i) { return h('button.lab-chip.cat-' + i, { type: 'button', 'aria-pressed': 'false', 'data-cat': c }, h('span.lab-dot'), c, h('span.lab-chip-n', String(G.filter(function (g) { return g.cat === c; }).length))); }));
      chips.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return; var c = b.getAttribute('data-cat');
        Array.prototype.forEach.call(chips.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        sections.forEach(function (s) { s.hidden = !!c && s.getAttribute('data-cat') !== c; });
      });
      cats.forEach(function (c, i) {
        var list = G.filter(function (g) { return g.cat === c; }), solvedHere = list.filter(function (g) { var a = ans['num-' + g.id]; return a && a.correct > 0; }).length;
        sections.push(h('section.lab-group.cat-' + i, { 'data-cat': c, 'aria-labelledby': 'cat-h-' + i },
          h('div.lab-group-head', h('span.lab-fam-ico', u.svg(CAT_ICON[c] || 'sum')), h('div', h('h2.lab-h2', { id: 'cat-h-' + i }, c, h('span.lab-count', solvedHere + '/' + list.length + ' solved')))),
          h('div.lab-grid.lab-ngrid', list.map(function (g) {
            var a = ans['num-' + g.id];
            return h('a.card.card-link.lab-ncard' + (cur === g.id ? '.sel' : ''), { href: '#/numericals?p=' + g.id + (g.book ? '&s=book' : ''), 'aria-current': cur === g.id ? 'true' : null },
              h('div.row', IFL.refs.badge('numerical', g.id), g.book ? h('span.badge.accent', 'Book figures + practice') : h('span.badge.gold', 'Practice'), a ? h('span.badge.' + (a.lastCorrect ? 'ok' : 'warn'), a.correct + '/' + a.n + ' solved') : null),
              h('h3', g.title), h('p.small.text-2', g.source));
          }))));
      });
      u.append(out, [IFL.refs.listIndex('numerical', ctx, { note: 'numbered by category' }), h('h2.lab-section-title', panel ? 'All problem types' : 'Choose a problem'), chips, sections]);
      return out;
    });
  };
})();

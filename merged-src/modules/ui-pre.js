/* Visual layer for the full learning system. Loaded right after the router and before the views register.
   It reuses the Practice Lab design layer (lite/lab-art.js, lite/lab-views.js, lite/lite.css) and adds:
   - nine colour-coded sections (html[data-section]) that follow the sidebar groups;
   - a banner with a small illustration on every page header;
   - an icon beside each card heading and each statistic, chosen from its words;
   - a gentle staggered entrance for card grids.
   Pages can be extended with IFL.labRoutes[pattern] = function (ctx, base) {...}; the shared views are not changed. */
(function () {
  var IFL = window.IFL, u = IFL.u, h = u.h;
  var register = IFL.route;
  IFL.labRoutes = {};
  IFL.labApp = false;

  /* ---------- sections (same order and names as the sidebar groups) ---------- */
  var SECTIONS = [
    { id: 'home', name: 'Home', re: /^\/(today)?$/ },
    { id: 'learn', name: 'Learn', re: /^\/(learn|chapter|topic|teach|concepts?|glossary)(\/|$)/ },
    { id: 'practise', name: 'Practise', re: /^\/(quiz|practice|flashcards|mistakes|play)(\/|$)/ },
    { id: 'apply', name: 'Apply', re: /^\/(modes?|products?|diagrams?|cases?|compare|finder)(\/|$)/ },
    { id: 'calculate', name: 'Calculate', re: /^\/(numericals|tools)(\/|$)/ },
    { id: 'exam', name: 'Exam', re: /^\/(exam|revision-cards|mock|planner)(\/|$)/ },
    { id: 'study', name: 'Study', re: /^\/(guided|timer)(\/|$)/ },
    { id: 'reference', name: 'Reference', re: /^\/(search|sources|index)(\/|$)/ },
    { id: 'personal', name: 'Personal', re: /^\/(progress|bookmarks|notes|settings)(\/|$)/ }
  ];
  IFL.uiSections = SECTIONS;
  IFL.uiSection = function (path) {
    for (var i = 0; i < SECTIONS.length; i++) if (SECTIONS[i].re.test(path)) return SECTIONS[i].id;
    return 'home';
  };
  function setSection(path) { document.documentElement.setAttribute('data-section', IFL.uiSection(path || '/')); }
  IFL.uiSetSection = setSection;

  /* ---------- the illustration shown in each page banner ---------- */
  var SCENE = [
    [/^\/(learn|chapter)/, 'learn'], [/^\/(topic|teach)/, 'learn'], [/^\/concept/, 'concepts'], [/^\/glossary/, 'glossary'],
    [/^\/quiz/, 'quiz'], [/^\/practice/, 'target'], [/^\/flashcards/, 'cards'], [/^\/mistakes/, 'mistakes'], [/^\/play/, 'games'],
    [/^\/modes?(\/|$)/, 'modes'], [/^\/products?/, 'products'], [/^\/diagram/, 'diagrams'], [/^\/cases?/, 'cases'], [/^\/compare/, 'compare'], [/^\/finder/, 'finder'],
    [/^\/numericals/, 'numericals'], [/^\/tools/, 'calculators'],
    [/^\/(exam|revision-cards)/, 'exam'], [/^\/mock/, 'mock'], [/^\/planner/, 'planner'],
    [/^\/guided/, 'guided'], [/^\/timer/, 'timer'], [/^\/search/, 'search'], [/^\/sources/, 'sources'],
    [/^\/progress/, 'progress'], [/^\/settings/, 'settings'], [/^\/(bookmarks|notes)/, 'saved']
  ];
  function sceneFor(path) { for (var i = 0; i < SCENE.length; i++) if (SCENE[i][0].test(path)) return SCENE[i][1]; return 'home'; }
  IFL.uiSceneFor = sceneFor;

  /* ---------- icons chosen from the words of a heading or a statistic ---------- */
  var HEAD_ICONS = [
    [/today|session|this week|daily/i, 'calendar'], [/mastery/i, 'grid'], [/readiness/i, 'target'], [/weak|mistake|missed/i, 'refresh'],
    [/progress|by part|completion|history/i, 'chart'], [/activity|study time|timer|time/i, 'clock'], [/bookmark|saved/i, 'bookmark'], [/note/i, 'note'],
    [/tool|calculator/i, 'calc'], [/recommend|next|continue|up next/i, 'compass'], [/objective|goal/i, 'target'], [/why|matters|intuition/i, 'sparkle'],
    [/definition|glossary|term|acronym|vocabulary/i, 'glossary'], [/question|quiz|mcq|viva/i, 'quiz'], [/flashcard|cards|deck|review/i, 'cards'],
    [/diagram|structure|flow|steps|stages|procedure/i, 'flow'], [/case|scenario|application/i, 'case'], [/risk|caution|precaution|issue|pitfall|criticism/i, 'risk'],
    [/condition|rule|shari|basis|requirement|control/i, 'shield'], [/compar|difference|distinction|versus|vs\b|conventional/i, 'compare'],
    [/source|page|reference|book|textbook/i, 'source'], [/data|import|export|backup/i, 'doc'], [/appearance|theme|display/i, 'sun'],
    [/summary|overview|at a glance|profile/i, 'eye'], [/concept|map|related/i, 'map'], [/mode|financing|contract|bank/i, 'bank'],
    [/product/i, 'layers'], [/exam|mock|answer/i, 'exam'], [/plan/i, 'calendar'], [/numerical|calculation|figure|worked/i, 'sum'],
    [/chapter|topic|lesson|learn|read/i, 'book'], [/game|play|practi/i, 'play'], [/preference|setting/i, 'settings'], [/search|result/i, 'search']
  ];
  function iconFor(text) {
    for (var i = 0; i < HEAD_ICONS.length; i++) if (HEAD_ICONS[i][0].test(text)) return HEAD_ICONS[i][1];
    return null;
  }
  IFL.uiIconFor = iconFor;
  function badgeIcon(name, cls) {
    if (!IFL.ICONS[name]) return null;
    var s = h('span.' + (cls || 'ui-hico'), { 'aria-hidden': 'true' }); s.appendChild(u.svg(name)); return s;
  }
  IFL.uiIcon = badgeIcon;

  function decorate(node, ctx) {
    if (!node || !node.querySelector) return node;
    var path = ctx.path || '/';
    /* page header → banner with illustration */
    var head = node.classList && node.classList.contains('page-head') ? node : node.querySelector('.page-head');
    if (head && !head.classList.contains('lab-banner') && IFL.labArt) {
      head.classList.add('lab-banner');
      if (!/^\/(topic|teach)\//.test(path)) {
        var art = document.createElement('div'); art.className = 'lab-banner-art'; art.setAttribute('aria-hidden', 'true');
        art.appendChild(IFL.labArt.scene(sceneFor(path)));
        head.appendChild(art);
      } else head.classList.add('ui-banner-plain');
    }
    /* chapter / today headers are cards with their own ring: give them the banner surface */
    Array.prototype.forEach.call(node.querySelectorAll('header.card'), function (hc) { if (hc.querySelector('h1')) hc.classList.add('ui-headcard'); });
    /* card headings get a small icon (decorative; the words carry the meaning) */
    Array.prototype.forEach.call(node.querySelectorAll('.card-title > h2, .card-title > h3, section.card > h2:first-child, section.card > h3:first-child, .card > .row.between > h2, .card-head > h2'), function (t) {
      if (t.querySelector('.ui-hico') || t.closest('.lab-banner')) return;
      var ic = iconFor(t.textContent); if (!ic) return;
      var b = badgeIcon(ic); if (b) { t.insertBefore(b, t.firstChild); t.classList.add('ui-has-ico'); }
    });
    /* statistics: icon from the label, colour from the position */
    Array.prototype.forEach.call(node.querySelectorAll('.stat'), function (st, i) {
      if (st.querySelector('.ui-sico')) return;
      var l = st.querySelector('.l'); var ic = iconFor(l ? l.textContent : '') || 'chart';
      var b = badgeIcon(ic, 'ui-sico'); if (b) st.insertBefore(b, st.firstChild);
      var box = st.closest('.card') || st; box.classList.add('ui-stat', 'tone-' + (i % 6));
    });
    /* staggered entrance: each card in a grid gets its position as --i (capped so long lists stay quick) */
    Array.prototype.forEach.call(node.querySelectorAll('.grid, .lab-grid, .stack'), function (g) {
      Array.prototype.forEach.call(g.children, function (c, i) { if (c.style) c.style.setProperty('--i', Math.min(i, 12)); });
    });
    return node;
  }
  IFL.labDecorate = decorate;

  /* keep the current page's sidebar link in view (the sidebar scrolls on its own; the page never moves) */
  function revealNav() {
    var box = document.getElementById('nav'), a = box && box.querySelector('a[aria-current="page"]');
    if (!a || box.scrollHeight <= box.clientHeight + 4) return;
    var ar = a.getBoundingClientRect(), br = box.getBoundingClientRect();
    if (ar.top < br.top + 8 || ar.bottom > br.bottom - 8) box.scrollTop += ar.top - br.top - box.clientHeight / 3;
  }

  IFL.route = function (pattern, handler, opts) {
    register(pattern, function (ctx) {
      setSection(ctx.path);
      var over = IFL.labRoutes[pattern];
      return Promise.resolve()
        .then(function () { return over ? over(ctx, handler) : handler(ctx); })
        .then(function (node) { node = decorate(node, ctx); revealNav(); return node; });
    }, opts);
  };
})();

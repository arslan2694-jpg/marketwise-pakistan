/* Contents and index (/index) — one page that lists every numbered resource of the file it runs in:
   a find box that understands reference numbers, a tile per kind with its range and progress, the
   textbook contents with each chapter's question, flashcard and exam-question ranges (full system),
   and the numbered index of every section. Shared by the full learning system and the Practice Lab. */
(function () {
  var IFL = window.IFL, u = IFL.u, h = u.h, C = IFL.c, RF = IFL.refs;

  var TILE_LINK = { chapter: '/learn', question: '/quiz', flashcard: '/flashcards' };
  var BLURB = {
    chapter: 'The textbook’s chapters, in book order.', diagram: 'Animated transaction flows, numbered by contract family.', game: 'Build the deal, Term match, Sort the instruments.',
    numerical: 'Worked problems, numbered by category.', tool: 'Calculators and rule checkers, numbered by group.', 'case': 'Textbook cases, practice cases and scenarios, by chapter.',
    mode: 'Financing contracts and structures.', product: 'Islamic banking products, by category.', comparison: 'Curated side-by-side comparisons.',
    concept: 'Major concepts of the course.', exam: 'Exam answer prompts, numbered within each chapter.', question: 'Quiz questions, numbered within each chapter.', flashcard: 'Flashcards, numbered within each chapter.'
  };

  IFL.route('/index', function (ctx) {
    var kinds = RF.KINDS.filter(function (k) { return RF.available(k); });
    var panels = {}, lab = !!IFL.labApp;
    var node = h('div', C.pageHead({ eyebrow: 'Reference', title: 'Contents and index',
      desc: 'Every numbered resource in one place. Quote the numbers in class, in study groups and in exam preparation: ' + (lab ? 'D07, G02, N12 and T05' : 'D07, N12, CS08 and Q9.4') + ' mean the same item in the full learning system and in the Practice Lab.' }));

    /* ---- find anything by number or title ---- */
    var input = h('input.input.ref-find-input', { type: 'search', placeholder: lab ? 'Type a number or a title — D07, N12, T05, Murabaha…' : 'Type a number or a title — D07, N12, CS08, Q9.12, Murabaha…', 'aria-label': 'Find a numbered resource by reference number or title', autocomplete: 'off' });
    var out = h('div.ref-find-out', { 'aria-live': 'polite' });
    var all = null;
    function everything() {
      if (all) return all;
      all = [];
      kinds.forEach(function (k) { RF.list(k).forEach(function (it) { all.push({ it: it, q: u.norm(it.code + ' ' + it.label + ' ' + it.title) }); }); });
      return all;
    }
    function find() {
      var q = input.value.trim(); out.innerHTML = '';
      if (!q) return;
      var exact = RF.find(q), nq = u.norm(q), terms = nq.split(/\s+/).filter(Boolean), seen = {}, hits = [];
      exact.forEach(function (it) { seen[it.kind + it.id] = 1; hits.push(it); });
      if (terms.length && q.length >= 2) everything().forEach(function (e) { if (hits.length < 40 && !seen[e.it.kind + e.it.id] && terms.every(function (t) { return e.q.indexOf(t) > -1; })) hits.push(e.it); });
      if (!hits.length) { out.appendChild(h('p.ref-empty', 'Nothing matches “' + q + '”. A reference is a letter code and a number, such as ' + (lab ? 'D07 or N12.' : 'D07, CS12 or Q9.4.'))); return; }
      out.appendChild(h('ol.ref-list', hits.map(function (it) {
        var s = RF.status(it.kind, it.id);
        return h('li', h('a.ref-entry.rk-' + it.kind + '.s-' + s, { href: '#' + it.route }, h('span.ref-num.rk-' + it.kind, it.code),
          h('span.ref-t', IFL.trunc(it.title, 140), h('span.ref-tag', it.label + (it.group ? ' · ' + it.group : ''))), h('span.ref-st.s-' + s, s ? u.svg(s === 2 ? 'check' : 'dot') : null)));
      })));
      if (hits.length >= 40) out.appendChild(h('p.small.text-2', 'Showing the first 40 matches — add a word to narrow them down.'));
    }
    input.addEventListener('input', u.debounce(find, 120));
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = out.querySelector('a'); if (a) { e.preventDefault(); a.click(); } } });
    node.appendChild(h('section.card.ref-find', h('label.ref-search-wrap.lg', u.svg('search'), input), out));

    /* ---- one tile per kind: range, progress, jump to its index ---- */
    node.appendChild(h('div.ref-tiles', kinds.map(function (k) {
      var d = RF.DEF[k], p = RF.progress(k), pct = p.total ? Math.round(100 * p.done / p.total) : 0;
      var a = h('a.ref-tile.rk-' + k, { href: '#' + (TILE_LINK[k] || d.index) },
        h('span.ref-tile-ico', u.svg(d.icon)),
        h('span.ref-tile-t', h('strong', d.plural), h('span.small.text-2', BLURB[k] || '')),
        h('span.ref-tile-foot', h('span.ref-badge.rk-' + k, k === 'chapter' ? 'Ch 1–' + p.total : RF.range(k)), h('span.small', p.done + ' / ' + p.total + ' ' + d.done.toLowerCase())),
        h('span.ref-tile-bar', { 'aria-hidden': 'true' }, h('span', { style: { width: pct + '%' } })));
      if (!d.noIndex && k !== 'chapter') a.addEventListener('click', function (e) { var pn = panels[k]; if (!pn) return; e.preventDefault(); pn._open(); pn.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      return a;
    })));

    /* ---- the textbook's contents with each chapter's numbered practice (full system) ---- */
    if (RF.available('chapter')) {
      var parts = IFL.course.parts || [], chq = Number(ctx.query.ch) || null;
      var rows = parts.map(function (pt) {
        return h('section.ref-part', h('h3.ref-part-h', pt.title),
          h('ol.ref-chapters', pt.chapters.map(function (n) {
            var c = IFL.course.chapter(n), cp = IFL.progress.chapterProgress(n);
            var ranges = [['question', '/quiz/run?chapter=' + n], ['flashcard', '/flashcards/review?chapter=' + n], ['exam', '/exam/trainer?chapter=' + n]].map(function (r) {
              var rg = RF.chapterRange(r[0], n); return rg ? h('a.ref-badge.rk-' + r[0], { href: '#' + r[1], title: RF.DEF[r[0]].plural + ' of Chapter ' + n }, rg) : null;
            });
            var cases = RF.list('case').filter(function (it) { return it.group === 'Chapter ' + n; });
            if (cases.length) ranges.push(h('a.ref-badge.rk-case', { href: '#/cases?chapter=' + n, title: 'Case studies of Chapter ' + n }, cases.length === 1 ? cases[0].code : cases[0].code + '–' + cases[cases.length - 1].code));
            return h('li.ref-ch' + (chq === n ? '.cur' : ''), { id: 'ix-ch-' + n },
              h('a.ref-ch-main', { href: '#/chapter/' + n }, h('span.ref-num.rk-chapter', 'Ch ' + n), h('span.ref-t', c ? c.title : 'Chapter ' + n, h('span.ref-tag', cp.done + ' of ' + cp.total + ' topics complete'))),
              h('span.ref-ch-bar', { 'aria-hidden': 'true' }, h('span', { style: { width: cp.pct + '%' } })),
              h('span.ref-ch-ranges', ranges));
          })));
      });
      node.appendChild(h('section.card.ref-contents', { id: 'contents' },
        h('div.row.between', h('h2', 'Textbook contents'), h('span.small.text-2', 'Q = question · F = flashcard · E = exam question · CS = case')),
        h('p.small.text-2', 'Questions, flashcards and exam questions are numbered within their chapter, so Q9.12 is the twelfth question of Chapter 9. Select a range to practise it.'),
        rows));
      if (chq) setTimeout(function () { var el = document.getElementById('ix-ch-' + chq); if (el) el.scrollIntoView({ block: 'center' }); }, 60);
    }

    /* ---- every section's numbered index ---- */
    node.appendChild(h('h2.ref-section-title', 'Section indexes'));
    kinds.filter(function (k) { return !RF.DEF[k].noIndex && k !== 'chapter'; }).forEach(function (k) {
      var p = RF.indexPanel(k, { open: ctx.query.kind === k ? true : undefined });
      if (p) { panels[k] = p; node.appendChild(p); }
    });
    if (ctx.query.kind && panels[ctx.query.kind]) setTimeout(function () { panels[ctx.query.kind].scrollIntoView({ block: 'start' }); }, 60);

    /* ---- how the numbers work ---- */
    node.appendChild(h('section.card.ref-howto', h('h2', 'How the numbers work'),
      h('ul.ref-legend', kinds.map(function (k) {
        var d = RF.DEF[k], L = RF.list(k), ex = L[Math.min(L.length - 1, d.perChapter ? 3 : 6)];
        return h('li', h('span.ref-badge.rk-' + k, ex.code), h('span', h('strong', ex.label), ' — ' + (d.perChapter ? 'chapter ' + ex.chapter + ', item ' + ex.k : k === 'chapter' ? 'a chapter of the textbook' : 'item ' + ex.n + ' of ' + L.length)));
      })),
      h('p.small.text-2', 'Numbers follow the fixed order of the course data — grouped the way each section lists its items — so they never change with filters, progress or device. ' +
        (lab ? 'The full learning system uses the same numbers for D, G, N and T, and adds chapters, cases, modes, products, comparisons, concepts, questions, flashcards and exam questions.' : 'The Practice Lab uses the same D, G, N and T numbers.'))));
    return node;
  }, { wide: true });
})();

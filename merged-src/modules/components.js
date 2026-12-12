
/* Shared UI components: headers, progress, source footers, bookmarks/notes, question renderer,
   concept cards, comparison tables, data tables, debate blocks and interactive diagrams. */
(function () {
  var IFL = window.IFL, u = IFL.u, h = u.h, P = function () { return IFL.progress; };
  var C = IFL.c = {};

  C.pageHead = function (o) {
    return h('div.page-head',
      h('div', o.crumbs ? C.crumbs(o.crumbs) : null, o.eyebrow ? h('div.eyebrow', o.eyebrow) : null, h('h1', o.title), o.desc ? h('p', o.desc) : null),
      o.actions ? h('div.row', o.actions) : null);
  };
  C.crumbs = function (list) {
    var out = h('nav.crumbs', { 'aria-label': 'Breadcrumb' });
    list.forEach(function (c, i) { if (i) out.appendChild(h('span', { 'aria-hidden': 'true' }, '/')); out.appendChild(c.route ? h('a', { href: '#' + c.route }, c.label) : h('span', c.label)); });
    return out;
  };
  C.bar = function (pct, cls) { return h('div.progress' + (cls ? '.' + cls : ''), { role: 'progressbar', 'aria-valuenow': pct, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': pct + '% complete' }, h('span', { style: { width: Math.max(0, Math.min(100, pct)) + '%' } })); };
  C.ring = function (pct, size, label) {
    var r = h('div.ring', { role: 'img', 'aria-label': (label || 'Progress') + ': ' + pct + '%', style: { '--p': pct, '--size': (size || 92) + 'px' } }, h('span', pct + '%'));
    return r;
  };
  C.stat = function (v, l) { return h('div.stat', h('span.v', v), h('span.l', l)); };
  C.tier = function (t) { var L = { core: 'Core concept', supporting: 'Supporting concept', detailed: 'Detailed concept', revision: 'Revision concept' }; return t ? h('span.badge.tier-' + t, L[t] || t) : null; };
  C.empty = function (title, text, action) { return h('div.empty', h('h3', title), text ? h('p', text) : null, action || null); };
  C.icon = u.svg;

  /* ---------- Source footer + "View Source Context" ---------- */
  C.pagesLabel = function (p) { return p ? (p[0] === p[1] ? 'p. ' + p[0] : 'pp. ' + p[0] + '–' + p[1]) : ''; };
  C.sourceFoot = function (topicId, extra) {
    var t = IFL.course.topic(topicId); if (!t) return null;
    var ch = IFL.course.chapter(t.chapter);
    return h('div.source-foot',
      u.svg('source'), h('span', h('strong', 'Source: '), 'Understanding Islamic Finance (Ayub)'),
      h('span', 'Chapter ' + t.chapter), h('span', t.section === 'Appendix' ? 'Appendix' : 'Section ' + t.section),
      t.pages ? h('span', 'Textbook ' + C.pagesLabel(t.pages)) : null, extra || null,
      h('button.btn.sm.ghost', { type: 'button', onclick: function () { C.sourceContext(topicId); } }, 'View source context'));
  };
  C.sourceContext = function (topicId) {
    var t = IFL.course.topic(topicId), ch = IFL.course.chapter(t.chapter);
    var siblings = ch.topicObjs;
    var offset = IFL_DATA.courseIndex.book.pdfPageOffset || 28;
    var pdfPage = t.pages ? t.pages[0] + offset : null;
    var body = h('div.stack',
      h('dl.kv', h('dt', 'Book'), h('dd', 'Muhammad Ayub, Understanding Islamic Finance (John Wiley & Sons)'),
        h('dt', 'Part'), h('dd', IFL.course.partTitle(ch.part)),
        h('dt', 'Chapter'), h('dd', ch.n + ' — ' + ch.title + ' (pp. ' + ch.pages[0] + '–' + ch.pages[1] + ')'),
        h('dt', 'Section'), h('dd', (t.section === 'Appendix' ? 'Appendix' : t.section) + ' — ' + t.title),
        t.pages ? h('dt', 'Textbook pages') : null, t.pages ? h('dd', C.pagesLabel(t.pages) + ' (PDF page ' + pdfPage + ')') : null),
      h('div', h('h3.small', 'Where this sits in the chapter'),
        h('ol.small', siblings.map(function (s) { return h('li', { style: s.id === t.id ? { fontWeight: 700 } : null }, h('a', { href: '#/topic/' + s.id }, '§' + s.section + ' ' + s.title)); }))),
      h('p.small.muted', 'The platform paraphrases the textbook and cites pages; it does not reproduce the book\'s text. If you own the PDF, use the printed page above (PDF page ' + (pdfPage || '—') + ') to find the passage.'),
      h('p.small', h('a', { href: '#/sources?chapter=' + ch.n }, 'Open the chapter’s section and page map')));
    u.modal({ title: 'Source context', body: body, wide: true });
  };

  /* ---------- Bookmarks & notes ---------- */
  C.bookmarkBtn = function (item, small) {
    var on = P().hasBookmark(item.type, item.id);
    var b = h('button.btn' + (small ? '.sm' : '') + (on ? '.on' : ''), { type: 'button', 'aria-pressed': String(on), title: on ? 'Remove bookmark' : 'Bookmark' }, u.svg('bookmark'), small ? null : (on ? 'Bookmarked' : 'Bookmark'));
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var now = P().toggleBookmark(item);
      b.classList.toggle('on', now); b.setAttribute('aria-pressed', String(now));
      if (!small) b.lastChild.textContent = now ? 'Bookmarked' : 'Bookmark';
    });
    return b;
  };
  C.noteBtn = function (target, small) {
    var count = P().notesFor(target.type, target.id).length;
    var b = h('button.btn' + (small ? '.sm' : ''), { type: 'button', title: 'Notes' }, u.svg('note'), small ? (count ? String(count) : null) : ('Notes' + (count ? ' (' + count + ')' : '')));
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); C.notesDialog(target); });
    return b;
  };
  C.notesDialog = function (target) {
    var list = h('div.stack');
    var ta = h('textarea.input', { 'aria-label': 'New note', placeholder: 'Write a note…' });
    var editing = null;
    function draw() {
      list.innerHTML = '';
      var notes = P().notesFor(target.type, target.id);
      if (!notes.length) list.appendChild(h('p.muted.small', 'No notes yet for this item.'));
      notes.forEach(function (n) {
        list.appendChild(h('div.card.flat', { style: { padding: '12px' } },
          h('div.small.muted', 'Updated ' + u.ago(n.updated)),
          h('p', { style: { whiteSpace: 'pre-wrap', marginTop: '4px' } }, n.text),
          h('div.row', h('button.btn.sm', { type: 'button', onclick: function () { editing = n.id; ta.value = n.text; ta.focus(); } }, u.svg('edit'), 'Edit'),
            h('button.btn.sm.danger', { type: 'button', onclick: function () { P().deleteNote(n.id); draw(); } }, u.svg('trash'), 'Delete'))));
      });
    }
    draw();
    u.modal({ title: 'Notes — ' + target.label, wide: true, body: h('div.stack', list, h('div.field', h('label', { for: 'note-ta' }, 'Add or edit a note'), ta)),
      actions: [{ label: 'Close' }, { label: 'Save note', primary: true, onClick: function () {
        var text = ta.value.trim(); if (!text) { u.toast('Write something first'); return false; }
        P().saveNote({ id: editing, target: target, text: text }); editing = null; ta.value = ''; draw(); u.toast('Note saved'); return false;
      } }] });
    ta.id = 'note-ta';
  };

  /* ---------- Tables, debates, examples ---------- */
  C.table = function (t) {
    if (!t) return null;
    return h('div.table-wrap', h('table', t.caption ? h('caption', t.caption) : null,
      t.head ? h('thead', h('tr', t.head.map(function (c) { return h('th', { scope: 'col' }, c); }))) : null,
      h('tbody', t.rows.map(function (r) { return h('tr', r.map(function (c, i) { return i === 0 && t.head && t.head.length === r.length ? h('th', { scope: 'row' }, c) : h('td', c); })); }))));
  };
  C.debate = function (d) {
    return h('div.debate',
      h('div.issue', h('div.k', 'Issue'), d.issue),
      h('div.crit', h('div.k', 'Argument / criticism'), d.criticism),
      h('div.resp', h('div.k', 'Author\'s discussion'), d.response),
      d.alternative && d.alternative !== '—' ? h('div.alt', h('div.k', 'Alternative view / way forward'), d.alternative) : null,
      h('div.take', h('div.k', 'Student takeaway'), d.takeaway));
  };
  C.example = function (e) {
    return h('div.example', h('div.h', e.kind === 'practice' ? h('span.badge.gold', 'Practice Example — generated for learning') : h('span.badge.accent', 'Textbook example'), e.title), h('div', e.text));
  };

  /* ---------- Concept (rapid revision) card ---------- */
  C.conceptCard = function (c, opts) {
    opts = opts || {};
    var src = (c.topicIds || []).slice(0, 3).map(function (id) { return h('a.chip', { href: '#/topic/' + id }, IFL.course.sourceLabel(id)); });
    return h('article.card.rev-card', { 'aria-label': c.name },
      h('div.row.between', h('span.badge.accent', c.group), opts.noActions ? null : h('div.row', C.bookmarkBtn({ type: 'concept', id: c.id, label: c.name, route: '/concept/' + c.id }, true))),
      h('h2', c.name),
      c.oneLine ? h('p.one', c.oneLine) : null,
      c.points ? h('h4', 'Key points') : null, c.points ? h('ol', c.points.map(function (p) { return h('li', p); })) : null,
      c.distinction ? h('div.callout.info', h('div.t', 'Important distinction'), h('p', c.distinction)) : null,
      c.trigger ? h('div.trig', h('strong', 'Exam trigger: '), c.trigger) : null,
      !c.points && c.chapter ? h('p.small.text-2', 'This concept appears on the book’s concept map (Chapter ' + c.chapter + '). ', h('a', { href: '#/chapter/' + c.chapter }, 'Open the chapter')) : null,
      h('div.source-foot', u.svg('source'), h('strong', 'Source:'), src));
  };

  /* ---------- Comparison table ---------- */
  C.compareTable = function (pair) {
    return h('div.table-wrap', h('table', h('caption', pair.title),
      h('thead', h('tr', h('th', { scope: 'col' }, 'Aspect'), pair.columns.map(function (c) { return h('th', { scope: 'col' }, c); }))),
      h('tbody', pair.rows.map(function (r) { return h('tr', h('th', { scope: 'row' }, r[0]), r.slice(1).map(function (x) { return h('td', x); })); }))));
  };

  /* ---------- Question renderer ----------
     C.question(q, {onAnswer(correct), compact, showMeta}) → element. */
  var SINGLE = { mcq: 1, definition: 1, identify: 1, comparison: 1, scenario: 1, application: 1 };
  var TYPE_LABEL = { mcq: 'Multiple choice', tf: 'True / False', multi: 'Multiple select', match: 'Matching', order: 'Ordering', definition: 'Definition', identify: 'Identify the concept', comparison: 'Comparison', scenario: 'Scenario', application: 'Application', short: 'Short answer' };
  var DIFF = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
  C.typeLabel = function (t) { return TYPE_LABEL[t] || t; };
  C.question = function (q, opts) {
    opts = opts || {};
    var wrap = h('div.q-card' + (opts.defer ? '.defer' : ''));
    var answered = false;
    if (opts.showMeta !== false) wrap.appendChild(h('div.q-meta',
      IFL.refs ? IFL.refs.badge('question', q.id) : null, h('span.badge.accent', TYPE_LABEL[q.type] || q.type), q.format ? h('span.badge', q.format === 'ordering' ? 'Sequence' : 'Matching') : null, q.difficulty ? h('span.badge', DIFF[q.difficulty] || q.difficulty) : null, q.cognitiveLevel ? h('span.badge', q.cognitiveLevel.charAt(0).toUpperCase() + q.cognitiveLevel.slice(1)) : null,
      h('span.badge.info', IFL.course.sourceLabel(q.topicId))));
    wrap.appendChild(h('div.q-text', { id: 'qt-' + q.id }, q.prompt));
    var area = h('div', { role: 'group', 'aria-labelledby': 'qt-' + q.id }); wrap.appendChild(area);
    var fb = h('div', { 'aria-live': 'polite' }); wrap.appendChild(fb);

    function finish(correct, userShort) {
      if (answered) return; answered = true;
      if (opts.defer) {  /* exam mode: record silently, reveal nothing until the review */
        wrap.classList.add('answered');
        Array.prototype.forEach.call(area.querySelectorAll('select'), function (s) { s.style.borderColor = ''; });
        fb.appendChild(h('p.small.muted', 'Answer recorded.'));
        P().recordAnswer(q, correct);
        if (opts.onAnswer) opts.onAnswer(correct, q);
        return;
      }
      var t = IFL.course.topic(q.topicId);
      fb.appendChild(h('div.feedback.' + (correct ? 'ok' : 'bad'),
        h('div.t', correct ? '✓ Correct' : '✗ Not quite'),
        !correct && q.type !== 'short' ? h('p', h('strong', 'Correct answer: '), correctText(q)) : null,
        q.explanation ? h('p', q.explanation) : null,
        q.objective ? h('p.small.muted', 'Learning objective: ' + q.objective) : null,
        q.explanationAlt ? h('p.small.muted', h('strong', 'Also noted: '), q.explanationAlt) : null,
        h('div.row.small', h('span.muted', 'Source: ' + IFL.course.sourceLabel(q.topicId)), t ? h('a.btn.sm', { href: '#/topic/' + q.topicId }, correct ? 'Open topic' : 'Review topic') : null)));
      P().recordAnswer(q, correct);
      if (opts.onAnswer) opts.onAnswer(correct, q);
    }

    if (SINGLE[q.type]) {
      var btns = q.options.map(function (o, i) {
        return h('button.opt', { type: 'button', 'data-i': i, onclick: function () {
          if (answered) return;
          btns[i].classList.add('chosen');
          btns.forEach(function (b, j) { b.disabled = true; if (j === q.correctAnswer) b.classList.add('correct'); });
          if (i !== q.correctAnswer) btns[i].classList.add('incorrect');
          finish(i === q.correctAnswer);
        } }, h('span.key', String.fromCharCode(65 + i)), h('span', o));
      });
      btns.forEach(function (b) { area.appendChild(b); });
      wrap._keys = function (k) { var i = '1234567'.indexOf(k); if (i < 0) i = 'abcdefg'.indexOf(k.toLowerCase()); if (i > -1 && btns[i] && !answered) btns[i].click(); };
    } else if (q.type === 'tf') {
      var tb = [true, false].map(function (v) {
        return h('button.opt', { type: 'button', onclick: function () {
          if (answered) return;
          this.classList.add('chosen');
          tb.forEach(function (b, j) { b.disabled = true; if ((j === 0) === q.correctAnswer) b.classList.add('correct'); });
          if (v !== q.correctAnswer) this.classList.add('incorrect');
          finish(v === q.correctAnswer);
        } }, h('span.key', v ? 'T' : 'F'), h('span', v ? 'True' : 'False'));
      });
      tb.forEach(function (b) { area.appendChild(b); });
      wrap._keys = function (k) { if (/^[t1]$/i.test(k)) tb[0].click(); if (/^[f2]$/i.test(k)) tb[1].click(); };
    } else if (q.type === 'multi') {
      var sel = {};
      var mb = q.options.map(function (o, i) {
        return h('button.opt', { type: 'button', 'aria-pressed': 'false', onclick: function () { if (answered) return; sel[i] = !sel[i]; this.setAttribute('aria-pressed', String(!!sel[i])); } }, h('span.key', '☐'), h('span', o));
      });
      mb.forEach(function (b) { area.appendChild(b); });
      area.appendChild(h('div.row', { style: { marginTop: '12px' } }, h('button.btn.primary', { type: 'button', onclick: function () {
        if (answered) return;
        var chosen = Object.keys(sel).filter(function (k) { return sel[k]; }).map(Number);
        if (!chosen.length) { u.toast('Select at least one option'); return; }
        var correctSet = q.correctAnswer.slice().sort(function (a, b) { return a - b; }).join(','), ok = chosen.sort(function (a, b) { return a - b; }).join(',') === correctSet;
        mb.forEach(function (b, j) { b.disabled = true; var isAns = q.correctAnswer.indexOf(j) > -1; if (isAns) b.classList.add('correct'); else if (sel[j]) b.classList.add('incorrect'); });
        this.disabled = true; finish(ok);
      } }, 'Check answer'), h('span.small.muted', 'Select all that apply')));
    } else if (q.type === 'match') {
      var rights = u.shuffle(q.pairs.map(function (p) { return p[1]; }).filter(function (v, i, a) { return a.indexOf(v) === i; }), q.id.length * 7 + 3);
      var selects = q.pairs.map(function (p, i) {
        var s = h('select.input', { 'aria-label': 'Match for ' + p[0] }, h('option', { value: '' }, 'Choose…'), rights.map(function (r) { return h('option', { value: r }, r); }));
        return s;
      });
      area.appendChild(h('div.match-grid', q.pairs.map(function (p, i) { return [h('div', h('strong', p[0])), selects[i]]; })));
      area.appendChild(h('div.row', { style: { marginTop: '12px' } }, h('button.btn.primary', { type: 'button', onclick: function () {
        if (answered) return;
        if (selects.some(function (s) { return !s.value; })) { u.toast('Match every item first'); return; }
        var ok = true;
        selects.forEach(function (s, i) { var good = s.value === q.pairs[i][1]; if (!good) ok = false; s.disabled = true; s.style.borderColor = good ? 'var(--ok)' : 'var(--bad)'; });
        this.disabled = true; finish(ok);
      } }, 'Check matches')));
    } else if (q.type === 'order') {
      var cur = u.shuffle(q.items.map(function (x, i) { return i; }), q.id.length * 13 + 1);
      if (cur.every(function (v, i) { return v === i; })) cur.reverse();
      var ol = h('ol.order-list');
      function drawOrder() {
        ol.innerHTML = '';
        cur.forEach(function (idx, pos) {
          ol.appendChild(h('li', h('span.badge', String(pos + 1)), h('span.grow', q.items[idx]),
            h('button.btn.sm', { type: 'button', 'aria-label': 'Move up', disabled: pos === 0 || answered, onclick: function () { var t = cur[pos - 1]; cur[pos - 1] = cur[pos]; cur[pos] = t; drawOrder(); } }, '↑'),
            h('button.btn.sm', { type: 'button', 'aria-label': 'Move down', disabled: pos === cur.length - 1 || answered, onclick: function () { var t = cur[pos + 1]; cur[pos + 1] = cur[pos]; cur[pos] = t; drawOrder(); } }, '↓')));
        });
      }
      drawOrder(); area.appendChild(ol);
      area.appendChild(h('div.row', h('button.btn.primary', { type: 'button', onclick: function () {
        if (answered) return;
        var ok = cur.every(function (v, i) { return v === i; });
        Array.prototype.forEach.call(ol.children, function (li, i) { li.classList.add(cur[i] === i ? 'correct' : 'incorrect'); });
        this.disabled = true; answered = false; finish(ok); drawOrderFinal();
      } }, 'Check order')));
      function drawOrderFinal() { Array.prototype.forEach.call(ol.querySelectorAll('button'), function (b) { b.disabled = true; }); }
    } else if (q.type === 'short') {
      var ta = h('textarea.input', { 'aria-label': 'Your answer', placeholder: 'Write your answer, then reveal the model answer.' });
      area.appendChild(ta);
      var reveal = h('button.btn.primary', { type: 'button', style: { marginTop: '10px' }, onclick: function () {
        reveal.disabled = true;
        var text = u.norm(ta.value), kws = q.keywords || [];
        var hit = kws.filter(function (k) { return text.indexOf(u.norm(k)) > -1; });
        var box = h('div.feedback.ok', { style: { background: 'var(--info-soft)', borderColor: 'transparent' } },
          h('div.t', 'Model answer'), h('p', q.correctAnswer),
          kws.length ? h('p.small', h('strong', 'Key terms: '), kws.map(function (k) { var got = hit.indexOf(k) > -1; return h('span.badge.' + (got ? 'ok' : 'warn'), { style: { marginRight: '4px' } }, (got ? '✓ ' : '') + k); })) : null,
          ta.value.trim() ? h('p.small.muted', 'Your answer used ' + hit.length + ' of ' + kws.length + ' key terms.') : null,
          h('div.row', h('span.small', 'How did you do?'),
            h('button.btn.sm', { type: 'button', onclick: function () { self(true); } }, 'I had the key points'),
            h('button.btn.sm', { type: 'button', onclick: function () { self(false); } }, 'Not yet')));
        area.appendChild(box);
        function self(ok) { Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) { b.disabled = true; }); finish(ok, ta.value); }
      } }, 'Reveal model answer');
      area.appendChild(reveal);
    } else {
      area.appendChild(h('p.muted', 'This question type is not supported.'));
    }
    return wrap;
  };
  C.correctText = function (q) { return correctText(q); };
  function correctText(q) {
    if (SINGLE[q.type]) return q.options[q.correctAnswer];
    if (q.type === 'tf') return q.correctAnswer ? 'True' : 'False';
    if (q.type === 'multi') return q.correctAnswer.map(function (i) { return q.options[i]; }).join('; ');
    if (q.type === 'match') return q.pairs.map(function (p) { return p[0] + ' → ' + p[1]; }).join('; ');
    if (q.type === 'order') return q.items.map(function (x, i) { return (i + 1) + '. ' + x; }).join('  ');
    return q.correctAnswer;
  }
  /* Convert a topic's quickCheck into a question object. */
  C.quickCheckQuestion = function (t) {
    if (!t.quickCheck) return null;
    return { id: 'qc-' + t.id, type: 'mcq', prompt: t.quickCheck.prompt, options: t.quickCheck.options, correctAnswer: t.quickCheck.correctAnswer, explanation: t.quickCheck.explanation, topicId: t.id, chapter: t.chapter, difficulty: 'easy', cognitiveLevel: 'recall', objective: 'Quick check: ' + t.title, quick: true };
  };

  /* ---------- Extended study notes (topic supplements from the second study source) ---------- */
  function ul(items) { return items && items.length ? h('ul', items.map(function (x) { return h('li', x); })) : null; }
  C.supplement = function (sup, level) {
    var body;
    if (level === 'beginner') body = sup.simpleExplanation ? h('p', sup.simpleExplanation) : null;
    else if (level === 'exam') body = sup.examExplanation ? h('div.callout.gold', h('div.t', 'Exam answer'), h('p', sup.examExplanation)) : null;
    else body = sup.academicExplanation ? h('p', sup.academicExplanation) : null;
    var rel = (sup.relatedConcepts || []).map(function (x) { return h('span.chip.static', x); });
    var out = h('div.stack',
      h('div.row.small', sup.examRelevance ? h('span.badge', 'Exam relevance: ' + sup.examRelevance) : null, sup.difficulty ? h('span.badge', 'Level: ' + sup.difficulty) : null,
        sup.source && sup.source.pages ? h('span.badge', 'Textbook ' + C.pagesLabel(sup.source.pages.length > 1 ? [sup.source.pages[0], sup.source.pages[sup.source.pages.length - 1]] : [sup.source.pages[0], sup.source.pages[0]])) : null, h('span.badge', 'Sections ' + sup.sectionRange)),
      sup.overview ? h('p.text-2', sup.overview) : null, body,
      sup.keyPoints && sup.keyPoints.length ? h('div.callout', h('div.t', 'Key points'), ul(sup.keyPoints)) : null,
      sup.definitions && sup.definitions.length ? h('div', h('h4', 'Definitions'), h('dl', sup.definitions.map(function (d) { return h('div.def', h('dt', d.term), h('dd', d.definition)); }))) : null,
      sup.conditions && sup.conditions.length ? h('div', h('h4', 'Conditions'), ul(sup.conditions)) : null,
      sup.principles && sup.principles.length ? h('div', h('h4', 'Principles'), ul(sup.principles)) : null,
      sup.processSteps && sup.processSteps.length ? h('div', h('h4', 'Process'), h('ol.steps', sup.processSteps.map(function (x) { return h('li', x); }))) : null,
      sup.transactionSteps && sup.transactionSteps.length ? h('div', h('h4', 'Transaction steps'), h('ol.steps', sup.transactionSteps.map(function (x) { return h('li', h('strong', x.step + '. '), x.description); }))) : null,
      sup.examples && sup.examples.length ? h('div', h('h4', 'Examples'), sup.examples.map(function (e) { return C.example({ title: e.title, kind: e.kind, text: e.text }); })) : null,
      sup.calculations && sup.calculations.length ? h('div', h('h4', 'Calculation walkthroughs'), sup.calculations.map(function (c) {
        return h('div.callout.info', h('div.t', c.title), c.formula ? h('p', h('strong', 'Formula: '), c.formula) : null,
          c.inputs && c.inputs.length ? C.table({ head: ['Input', 'Value'], rows: c.inputs.map(function (i) { return [i.label, i.value]; }) }) : null,
          c.steps ? h('ol.steps', c.steps.map(function (x) { return h('li', x); })) : null, c.result ? h('p', h('strong', 'Result: '), c.result) : null, c.explanation ? h('p.small', c.explanation) : null);
      })) : null,
      sup.commonConfusions && sup.commonConfusions.length ? h('div', h('h4', 'Common confusions'), ul(sup.commonConfusions)) : null,
      sup.distinctions && sup.distinctions.length ? h('div', h('h4', 'Important distinctions'), ul(sup.distinctions)) : null,
      sup.issue ? h('div', h('h4', 'Debate'), C.debate({ issue: sup.issue, criticism: sup.criticism || sup.alternativeView || '', response: sup.authorsResponse || '', alternative: sup.criticism ? sup.alternativeView : '', takeaway: sup.studentTakeaway || '' })) : null,
      rel.length ? h('div', h('div.small.muted', 'Related concepts'), h('div.row', rel)) : null);
    return out;
  };

  /* ---------- Connected learning: everything the relationship graph links to a record ---------- */
  var REL_ORDER = [['mode', 'Financing modes', 'bank'], ['concept', 'Concepts', 'star'], ['product', 'Products', 'bank'], ['diagram', 'Transaction diagrams', 'flow'], ['case', 'Case studies', 'case'],
    ['comparison', 'Comparisons', 'compare'], ['numerical', 'Numericals', 'sum'], ['calculator', 'Calculators', 'calc'], ['glossary', 'Glossary terms', 'glossary'], ['topic', 'Related topics', 'book']];
  C.relatedPanel = function (type, id, opts) {
    opts = opts || {};
    var D = IFL.data, R = D.related(type, id), rows = [];
    var topicIds = type === 'topic' ? [id] : D.relatedIds(type, id, 'topic').slice(0, 40);
    REL_ORDER.forEach(function (r) {
      if (r[0] === type) return;
      var ids = (R[r[0]] || []).slice();
      if (!ids.length && r[0] !== 'topic' && type !== 'topic') { ids = D.viaTopics(type, id, r[0]).slice(); }
      if (opts.skip && opts.skip.indexOf(r[0]) > -1) return;
      ids = ids.filter(function (x) { return r[0] === 'calculator' ? !!(IFL.calcTypes || {})[x] : r[0] === 'numerical' ? true : !!D.get(r[0], x); });
      if (!ids.length) return;
      var lim = opts.limit || 8;
      rows.push(h('div', h('div.small.muted', { style: { margin: '8px 0 4px' } }, r[1] + ' (' + ids.length + ')'),
        h('div.row', ids.slice(0, lim).map(function (x) {
          var label = r[0] === 'calculator' ? ((IFL.calcTypes || {})[x] || {}).title : r[0] === 'numerical' ? ((IFL.numericalDefs || {})[x] || {}).title : r[0] === 'topic' ? ('§' + (D.topic(x) || {}).section + ' ' + IFL.trunc((D.topic(x) || {}).title || x, 34)) : IFL.trunc(D.labelOf(r[0], x), 40);
          return h('a.chip', { href: '#' + D.route(r[0], x) }, label || x);
        }), ids.length > lim ? h('span.small.muted', '+' + (ids.length - lim) + ' more') : null)));
    });
    var qn = 0, fn = 0, en = 0;
    topicIds.forEach(function (t) { qn += D.relatedIds('topic', t, 'question').length; fn += D.relatedIds('topic', t, 'flashcard').length; en += D.relatedIds('topic', t, 'exam').length; });
    var q = 'topics=' + topicIds.join(',');
    var practice = h('div.row', { style: { marginTop: '10px' } },
      qn ? h('a.btn.sm', { href: '#/quiz/run?' + q + '&n=10' }, u.svg('quiz'), 'Practise ' + qn + ' question' + (qn > 1 ? 's' : '')) : null,
      fn ? h('a.btn.sm', { href: '#/flashcards/review?' + q }, u.svg('cards'), 'Review ' + fn + ' flashcard' + (fn > 1 ? 's' : '')) : null,
      en && type === 'topic' ? h('a.btn.sm', { href: '#/exam/trainer?chapter=' + (D.topic(id) || {}).chapter }, u.svg('exam'), en + ' exam prompt' + (en > 1 ? 's' : '') + ' in this chapter') : null);
    if (!rows.length && !qn && !fn) return null;
    return h('section.card', h('h2', { style: { fontSize: 'var(--fs-lg)', fontFamily: 'var(--font-sans)' } }, 'Connected learning'), h('p.small.muted', 'Everything in the course that links to this ' + (D.typeLabel(type) || type).toLowerCase() + ' — from definition to diagram, case, numerical, questions and flashcards.'), rows, practice);
  };

  /* ---------- Interactive transaction diagram ---------- */
  C.diagram = function (d, opts) {
    opts = opts || {};
    /* Phones get a portrait canvas: the parties' layout is turned on its side (rows become a column),
       so the whole diagram fits the screen width with readable text instead of shrinking or scrolling. */
    var mq = window.matchMedia ? window.matchMedia('(max-width: 640px)') : null;
    var portrait = opts.portrait != null ? !!opts.portrait : !!(mq && mq.matches);
    var W = 760, H = 380, cur = 0, BW = 150, BH = 44;
    var pos = {};
    if (portrait) {
      var ys = d.parties.map(function (p) { return p.y; }), xs = d.parties.map(function (p) { return p.x; });
      var y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
      var M = 14, TOP = 70, SPAN = Math.max(220, (x1 - x0) * 5.4);
      W = 360; H = TOP * 2 + SPAN;
      d.parties.forEach(function (p) {
        pos[p.id] = { x: y1 > y0 ? M + BW / 2 + (p.y - y0) / (y1 - y0) * (W - BW - 2 * M) : W / 2, y: TOP + (x1 > x0 ? (p.x - x0) / (x1 - x0) : 0.5) * SPAN };
      });
    } else {
      d.parties.forEach(function (p) { pos[p.id] = { x: p.x / 100 * W, y: 40 + p.y / 60 * (H - 90) }; });
    }
    var NS = 'http://www.w3.org/2000/svg';
    function el(tag, attrs, text) { var e = document.createElementNS(NS, tag); Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); }); if (text != null) e.textContent = text; return e; }
    var svgEl = el('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'diagram-svg' + (portrait ? ' portrait' : ''), role: 'img', 'aria-label': d.title + ' — transaction diagram' });
    var defs = el('defs'); var mk = el('marker', { id: 'arr-' + d.id, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }); mk.appendChild(el('path', { d: 'M0,0 L10,5 L0,10 z', fill: 'currentColor' })); defs.appendChild(mk); svgEl.appendChild(defs);
    var edgesG = el('g'), partiesG = el('g'), labelsG = el('g', { class: 'labels', 'aria-hidden': 'true' }); svgEl.appendChild(edgesG); svgEl.appendChild(partiesG); svgEl.appendChild(labelsG);
    var labelEls = [];
    // Edge geometry: parallel edges between the same pair are offset.
    var pairCount = {};
    var edges = d.steps.map(function (s, i) {
      var key = [s.from, s.to].sort().join('|'); pairCount[key] = (pairCount[key] || 0) + 1;
      return { s: s, i: i, key: key, k: pairCount[key] };
    });
    var totals = {}; edges.forEach(function (e) { totals[e.key] = pairCount[e.key]; });
    var edgeEls = edges.map(function (e) {
      var a = pos[e.s.from], b = pos[e.s.to], g = el('g', { class: 'edge kind-' + e.s.kind, tabindex: 0, role: 'button', 'aria-label': 'Step ' + (e.i + 1) + ': ' + e.s.label });
      var pathD, lx, ly;
      if (e.s.from === e.s.to && portrait) {
        /* In a column the space above a party carries the arrows, so the loop goes out to the roomier side. */
        var side = a.x <= W / 2 ? 1 : -1, px = a.x + side * BW / 2;
        pathD = 'M' + px + ',' + (a.y - 12) + ' C' + (px + side * 64) + ',' + (a.y - 50) + ' ' + (px + side * 64) + ',' + (a.y + 50) + ' ' + px + ',' + (a.y + 12);
        lx = px + side * 48; ly = a.y + 2;
      } else if (e.s.from === e.s.to) {
        var x = a.x, y = a.y - BH / 2; pathD = 'M' + (x - 20) + ',' + y + ' C' + (x - 50) + ',' + (y - 60) + ' ' + (x + 50) + ',' + (y - 60) + ' ' + (x + 20) + ',' + y;
        lx = x; ly = y - 58;
      } else {
        var n = totals[e.key], off = (e.k - (n + 1) / 2) * 30;
        var dir = e.s.from < e.s.to ? 1 : -1; // stable normal for the pair
        var dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / len * dir, ny = dx / len * dir;
        var sx = a.x + dx / len * (BW / 2 - 4) * Math.min(1, Math.abs(dx) / len + 0.3), sy = a.y + dy / len * (BH / 2 + 2);
        var ex = b.x - dx / len * (BW / 2 - 4) * Math.min(1, Math.abs(dx) / len + 0.3), ey = b.y - dy / len * (BH / 2 + 2);
        var mx = (sx + ex) / 2 + nx * off, my = (sy + ey) / 2 + ny * off;
        pathD = 'M' + sx + ',' + sy + ' Q' + (2 * mx - (sx + ex) / 2) + ',' + (2 * my - (sy + ey) / 2) + ' ' + ex + ',' + ey;
        lx = mx; ly = my - 6;
      }
      g.appendChild(el('path', { d: pathD, 'marker-end': 'url(#arr-' + d.id + ')', style: 'color: currentColor' }));
      g.appendChild(el('circle', { cx: lx - 0, cy: ly - 12, r: 9, class: 'num' }));
      g.appendChild(el('text', { x: lx, y: ly - 8.5, 'text-anchor': 'middle', class: 'numt' }, String(e.i + 1)));
      var label = e.s.label.length > 34 ? e.s.label.slice(0, 32) + '…' : e.s.label;
      /* Labels sit on a top layer (with a halo) so party boxes never hide them; they are kept inside the canvas. */
      var half = label.length * (portrait ? 3.5 : 3.3) + 6, tx = Math.max(half, Math.min(W - half, lx));
      var lt = el('text', { x: tx, y: ly + 10, 'text-anchor': 'middle', class: 'dlbl' }, label); labelsG.appendChild(lt); labelEls.push(lt);
      g.addEventListener('mouseenter', function () { lt.classList.add('hover'); }); g.addEventListener('mouseleave', function () { lt.classList.remove('hover'); });
      g.addEventListener('focus', function () { lt.classList.add('hover'); }); g.addEventListener('blur', function () { lt.classList.remove('hover'); });
      g.appendChild(el('title', {}, (e.i + 1) + '. ' + e.s.label));
      g.addEventListener('click', function () { setStep(e.i); });
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); setStep(e.i); } });
      edgesG.appendChild(g); return g;
    });
    var partyEls = {};
    d.parties.forEach(function (p) {
      var c = pos[p.id], g = el('g', { class: 'party' });
      g.appendChild(el('rect', { x: c.x - BW / 2, y: c.y - BH / 2, width: BW, height: BH, rx: 10 }));
      var words = p.label.split(' '), line1 = p.label, line2 = '';
      if (p.label.length > 20) { var mid = Math.ceil(words.length / 2); line1 = words.slice(0, mid).join(' '); line2 = words.slice(mid).join(' '); }
      g.appendChild(el('text', { x: c.x, y: c.y + (line2 ? -3 : 4), 'text-anchor': 'middle' }, line1));
      if (line2) g.appendChild(el('text', { x: c.x, y: c.y + 12, 'text-anchor': 'middle' }, line2));
      partiesG.appendChild(g); partyEls[p.id] = g;
    });
    /* Optional presentation hook (the Practice Lab adds role icons to the parties); unused by default. */
    if (IFL.diagramDecorate) IFL.diagramDecorate({ svg: svgEl, diagram: d, pos: pos, parties: partyEls, BW: BW, BH: BH });
    var detail = h('div.card.sunk', { 'aria-live': 'polite', style: { minHeight: '104px' } });
    var list = h('ol.step-list');
    var stepBtns = d.steps.map(function (s, i) {
      var b = h('button', { type: 'button', onclick: function () { setStep(i); } }, h('span.n', String(i + 1)), h('span', s.label));
      list.appendChild(h('li', b)); return b;
    });
    var KIND = { contract: 'Contract', promise: 'Promise', cash: 'Payment', goods: 'Goods / delivery', ownership: 'Ownership', agency: 'Agency', rent: 'Rent', risk: 'Risk' };
    /* A token travels along the active arrow; its shape says what moves (money, goods, a document, title, risk). */
    var SHAPE = { cash: 'coin', rent: 'coin', goods: 'box', ownership: 'key', risk: 'tri', contract: 'doc', promise: 'doc', agency: 'doc' };
    var SHAPE_LABEL = { coin: 'Money moves', box: 'Goods move', doc: 'A contract, promise or agency', key: 'Ownership passes', tri: 'Risk is borne' };
    function shapeEl(kind) {
      var g = el('g', { class: 'token kind-' + kind }); g.appendChild(el('circle', { r: 13, class: 'token-bg' }));
      var sh = SHAPE[kind] || 'doc';
      if (sh === 'coin') { g.appendChild(el('circle', { r: 6.5, class: 'token-fg' })); g.appendChild(el('path', { d: 'M0,-3.5 V3.5 M-2.2,-1.6 H2.2 M-2.2,1.6 H2.2', class: 'token-ink' })); }
      else if (sh === 'box') { g.appendChild(el('path', { d: 'M-6.5,-3.5 L0,-7 L6.5,-3.5 V4 L0,7.5 L-6.5,4 Z', class: 'token-fg' })); g.appendChild(el('path', { d: 'M-6.5,-3.5 L0,0 L6.5,-3.5 M0,0 V7.5', class: 'token-ink' })); }
      else if (sh === 'key') { g.appendChild(el('circle', { cx: -3.5, cy: 0, r: 3.6, class: 'token-fg' })); g.appendChild(el('path', { d: 'M0,0 H7.5 M5,0 V3 M7.5,0 V2.4', class: 'token-line' })); }
      else if (sh === 'tri') { g.appendChild(el('path', { d: 'M0,-7 L7,5.5 H-7 Z', class: 'token-fg' })); g.appendChild(el('path', { d: 'M0,-2.5 V1.5 M0,3.4 V3.6', class: 'token-ink' })); }
      else { g.appendChild(el('path', { d: 'M-5,-7 H2.5 L5.5,-4 V7 H-5 Z', class: 'token-fg' })); g.appendChild(el('path', { d: 'M-2.5,-1.5 H3 M-2.5,1.5 H3 M-2.5,4.2 H1', class: 'token-ink' })); }
      return g;
    }
    var tokenG = el('g', { 'aria-hidden': 'true' }); svgEl.appendChild(tokenG);
    var raf = 0;
    function still() { return document.documentElement.classList.contains('reduce-motion') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
    function travel(i) {
      window.cancelAnimationFrame(raf); while (tokenG.firstChild) tokenG.removeChild(tokenG.firstChild);
      var path = edgeEls[i].querySelector('path'); if (!path || !path.getTotalLength) return;
      var len = path.getTotalLength(), tok = shapeEl(d.steps[i].kind), t0 = null, DUR = 1100; tokenG.appendChild(tok);
      function place(f) { var pt = path.getPointAtLength(len * f); tok.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ',' + pt.y.toFixed(1) + ')'); }
      if (still()) { place(0.5); return; }
      place(0);
      raf = window.requestAnimationFrame(function frame(ts) {
        if (!svgEl.isConnected) return;
        if (t0 == null) t0 = ts;
        var f = Math.min(1, (ts - t0) / DUR), e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
        place(0.04 + 0.9 * e);
        if (f < 1) raf = window.requestAnimationFrame(frame);
      });
    }
    var playing = null;
    function stopPlay() { if (playing) { clearInterval(playing); playing = null; } playBtn.lastChild.textContent = cur >= d.steps.length - 1 ? 'Replay' : 'Play'; playBtn.firstChild.innerHTML = IFL.ICONS.play; playBtn.setAttribute('aria-pressed', 'false'); }
    function startPlay() {
      setStep(cur >= d.steps.length - 1 ? 0 : cur, true);
      playBtn.lastChild.textContent = 'Pause'; playBtn.firstChild.innerHTML = IFL.ICONS.pause; playBtn.setAttribute('aria-pressed', 'true');
      playing = setInterval(function () {
        if (!svgEl.isConnected) { clearInterval(playing); playing = null; return; }
        if (cur >= d.steps.length - 1) { stopPlay(); return; }
        setStep(cur + 1, true);
      }, 2600);
    }
    var playBtn = h('button.btn', { type: 'button', 'aria-pressed': 'false', onclick: function () { if (playing) stopPlay(); else startPlay(); } }, u.svg('play'), 'Play');
    function setStep(i, auto) {
      if (!auto && playing) stopPlay();
      cur = Math.max(0, Math.min(d.steps.length - 1, i));
      travel(cur);
      edgeEls.forEach(function (g, j) { g.setAttribute('class', 'edge kind-' + d.steps[j].kind + (j === cur ? ' active' : j < cur ? ' done' : ' future')); });
      labelEls.forEach(function (t, j) { t.classList.toggle('active', j === cur); });
      Object.keys(partyEls).forEach(function (k) { partyEls[k].setAttribute('class', 'party' + (k === d.steps[cur].from || k === d.steps[cur].to ? ' active' : '')); });
      stepBtns.forEach(function (b, j) { if (j === cur) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      var s = d.steps[cur];
      detail.innerHTML = '';
      u.append(detail, [h('div.row', h('span.badge.accent', 'Step ' + (cur + 1) + ' of ' + d.steps.length), h('span.badge', KIND[s.kind] || s.kind)), h('h4', { style: { margin: '8px 0 4px' } }, s.label), h('p', { style: { margin: 0 } }, s.detail)]);
      prev.disabled = cur === 0; next.disabled = cur === d.steps.length - 1;
      if (!playing) playBtn.lastChild.textContent = cur >= d.steps.length - 1 ? 'Replay' : 'Play';
      if (cur > 0 && cur === d.steps.length - 1 && IFL.onDiagramEnd) IFL.onDiagramEnd(d.id);
    }
    var prev = h('button.btn', { type: 'button', onclick: function () { setStep(cur - 1); } }, u.svg('left'), 'Previous');
    var next = h('button.btn.primary', { type: 'button', onclick: function () { setStep(cur + 1); } }, 'Next step', u.svg('right'));
    var root = h('div.stack',
      opts.hideSummary ? null : h('p.text-2', d.summary),
      h('div.diagram-wrap', svgEl),
      h('div.row', playBtn, prev, next, h('span.spacer'), h('span.small.muted', 'Press Play to watch the deal unfold, or click an arrow or a step.')),
      (function () { var seen = {}, keys = []; d.steps.forEach(function (st) { var sh = SHAPE[st.kind] || 'doc'; if (!seen[sh]) { seen[sh] = 1; keys.push(sh); } });
        return h('div.token-legend.small.muted', { 'aria-hidden': 'true' }, keys.map(function (sh) { var kind = Object.keys(SHAPE).filter(function (k) { return SHAPE[k] === sh; })[0]; var s2 = el('svg', { viewBox: '-14 -14 28 28', width: 22, height: 22, class: 'token-key' }); s2.appendChild(shapeEl(kind)); return h('span', s2, SHAPE_LABEL[sh]); })); })(),
      h('div.grid.grid-2', detail, h('div.card.flat', h('h4', 'All steps'), list)),
      opts.hideRules ? null : h('div.grid.grid-2',
        h('div.callout', h('div.t', 'Key Shari’ah rules'), h('ul', d.rules.map(function (r) { return h('li', r); }))),
        h('div.callout.bad', h('div.t', 'Pitfalls that invalidate or weaken the structure'), h('ul', d.pitfalls.map(function (r) { return h('li', r); })))));
    // Crop the canvas vertically to what was drawn, so single-row flows do not float in empty space.
    function fit() {
      if (!svgEl.isConnected) return;
      try {
        var lbls = svgEl.querySelectorAll('.dlbl'); Array.prototype.forEach.call(lbls, function (l) { l.style.display = 'inline'; });
        var bb = svgEl.getBBox();
        Array.prototype.forEach.call(lbls, function (l) { l.style.display = ''; });
        var top = Math.max(0, bb.y - 20), bottom = Math.min(H, bb.y + bb.height + 20);
        if (bottom - top < 200) { var mid = (top + bottom) / 2; top = Math.max(0, mid - 100); bottom = Math.min(H, top + 200); }
        svgEl.setAttribute('viewBox', '0 ' + Math.round(top) + ' ' + W + ' ' + Math.round(bottom - top));
      } catch (e) { /* keep the default canvas */ }
    }
    setTimeout(function () { setStep(opts.startAt || 0); fit(); });
    /* Rotating a phone (or resizing a window) across the breakpoint redraws the diagram in the other
       orientation, keeping the current step. */
    if (mq && opts.portrait == null) {
      var onFlip = function () {
        if (mq.removeEventListener) mq.removeEventListener('change', onFlip); else if (mq.removeListener) mq.removeListener(onFlip);
        if (!root.isConnected || !root.parentNode) return;
        stopPlay();
        var o2 = {}; Object.keys(opts).forEach(function (k) { o2[k] = opts[k]; }); o2.startAt = cur;
        root.parentNode.replaceChild(C.diagram(d, o2), root);
      };
      if (mq.addEventListener) mq.addEventListener('change', onFlip); else if (mq.addListener) mq.addListener(onFlip);
    }
    return root;
  };
})();


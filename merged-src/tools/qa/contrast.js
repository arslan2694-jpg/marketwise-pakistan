/* Rendered-text contrast audit, run inside the page (page.evaluate(contrastAudit)). Shared by design.js and refs.js:
   resolves gradients and translucent layers to the colour actually behind each text node. */
function contrastAudit() {
  const SEL = ['.brand-text strong', '.brand-text small', '.nav-label', '#nav .nav-link', '#nav .nav-toggle', '.nav-meter', '.bottom-nav a > span:last-child', '.streak-pill',
    '#view h1', '#view h2', '#view h3', '#view p', '#view .eyebrow', '#view .badge', '#view .chip', '#view .btn', '#view .ui-launch-t strong', '#view .ui-launch-t .small', '#view .ui-launch-pct',
    '#view .strip-item .l', '#view .strip-item .v', '#view .mt-n', '#view .stat .l', '#view .stat .v', '#view .ui-part-n', '#view .today-mark', '#view .opt', '#view .opt .key', '#view .grade-bar .btn',
    '#view .crumbs a', '#view .seg button', '#view label', '#view td', '#view th', '#view .small', '#view .muted', '#view .text-2', '#view .play-card h3', '#view .chapter-card .num',
    /* reference numbers, indexes and paging */
    '#view .ref-badge', '#view .ref-num', '#view .ref-t', '#view .ref-tag', '#view .ref-bar-pos', '#view .ref-bar-index', '#view .ref-pg-t .small', '#view .ref-pg-t strong', '#view .ref-pg.idx',
    '#view .ref-facet', '#view .ref-show button', '#view .ref-group-h', '#view .ref-res-t', '#view .ref-tile-t strong', '#view .ref-cta-t strong', '#view .ref-chbtn-r', '#view .ref-ring span', '.lab-nav a'];
  const parse = s => { const out = []; const re = /rgba?\(([^)]+)\)|color\(srgb ([^)]+)\)/g; let m; while ((m = re.exec(s))) { if (m[1]) { const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); out.push([v[0], v[1], v[2], v[3] == null ? 1 : v[3]]); } else { const v = m[2].split(/[ /]+/).filter(Boolean).map(Number); out.push([v[0] * 255, v[1] * 255, v[2] * 255, v[3] == null ? 1 : v[3]]); } } return out; };
  const over = (top, under) => [0, 1, 2].map(i => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  const lum = c => { const a = c.slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  /* all candidate backdrops for an element: layers from the element outwards until an opaque colour */
  function backdrops(el) {
    const chain = []; let base = null;
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      const grad = /gradient/.test(cs.backgroundImage) ? parse(cs.backgroundImage) : null;
      const col = parse(cs.backgroundColor)[0];
      if (grad && grad.length) chain.push({ grad });
      if (col && col[3] > 0) { if (col[3] >= 0.999 && !(grad && grad.some(g => g[3] < 0.999))) { base = col; break; } chain.push({ col }); }
    }
    if (!base) base = parse(getComputedStyle(document.body).backgroundColor)[0] || [255, 255, 255, 1];
    let cands = [base];
    for (let i = chain.length - 1; i >= 0; i--) {
      const L = chain[i];
      if (L.col) cands = cands.map(c => over(L.col, c));
      else { const next = []; cands.forEach(c => L.grad.forEach(g => next.push(over(g, c)))); cands = next.slice(0, 24); }
    }
    return cands;
  }
  const fails = []; const seen = new Set();
  document.querySelectorAll(SEL.join(',')).forEach(el => {
    if (seen.has(el)) return; seen.add(el);
    if (el.closest('[aria-hidden="true"], [hidden], .credit') || el.matches(':disabled, [aria-disabled="true"]') || el.closest('button:disabled')) return;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
    const own = Array.from(el.childNodes).some(n => n.nodeType === 3 && n.textContent.trim()); if (!own) return;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity < 0.99) return;
    const fg = parse(cs.color)[0]; if (!fg || fg[3] < 0.05) return; /* gradient-clipped text (score, countdown) is decorative styling of a number also given in words */
    let op = 1; for (let e = el.parentElement; e; e = e.parentElement) op *= +getComputedStyle(e).opacity; if (op < 0.99) return;
    const size = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700, large = size >= 24 || (bold && size >= 18.66);
    const worst = Math.min.apply(null, backdrops(el).map(b => ratio(over(fg, b), b)));
    if (worst < (large ? 3 : 4.5)) fails.push({ el: el.tagName.toLowerCase() + '.' + String(el.className).split(' ').slice(0, 2).join('.'), text: el.textContent.trim().slice(0, 30), ratio: +worst.toFixed(2) });
  });
  return fails;
}
module.exports = { contrastAudit };

/* Practice Lab route layer. Loaded right after the router and before the shared views register, so the
   Lab can (a) replace or extend a shared page with IFL.labRoutes[pattern] = function (ctx, base) {...}
   and (b) give every page the Lab's presentation: a colour-coded section banner with an illustration
   and a gentle staggered entrance for card grids. The shared views themselves are not changed. */
(function () {
  var IFL = window.IFL;
  var register = IFL.route;
  IFL.labRoutes = {};
  IFL.labApp = true;   /* the full learning system shares lab-art.js and lab-views.js and sets this to false */

  IFL.labSection = function (path) {
    if (/^\/diagram/.test(path)) return 'diagrams';
    if (/^\/play/.test(path)) return 'games';
    if (/^\/numericals/.test(path)) return 'numericals';
    if (/^\/tools/.test(path)) return 'calculators';
    if (/^\/index/.test(path)) return 'index';
    return 'home';
  };

  function decorate(node, ctx) {
    if (!node || !node.querySelector) return node;
    var section = IFL.labSection(ctx.path);
    var head = node.classList && node.classList.contains('page-head') ? node : node.querySelector('.page-head');
    if (head && !head.classList.contains('lab-banner') && IFL.labArt) {
      head.classList.add('lab-banner');
      var art = document.createElement('div'); art.className = 'lab-banner-art'; art.setAttribute('aria-hidden', 'true');
      art.appendChild(IFL.labArt.scene(section));
      head.appendChild(art);
    }
    /* the games hub is called "Learning games" in the Lab */
    Array.prototype.forEach.call(node.querySelectorAll('.crumbs a[href="#/play"]'), function (a) { a.textContent = 'Learning games'; });
    /* staggered entrance: each card in a grid gets its position as --i (capped so long lists stay quick) */
    Array.prototype.forEach.call(node.querySelectorAll('.grid, .lab-grid'), function (g) {
      Array.prototype.forEach.call(g.children, function (c, i) { if (c.style) c.style.setProperty('--i', Math.min(i, 12)); });
    });
    return node;
  }

  IFL.route = function (pattern, handler, opts) {
    register(pattern, function (ctx) {
      var over = IFL.labRoutes[pattern];
      return Promise.resolve()
        .then(function () { return over ? over(ctx, handler) : handler(ctx); })
        .then(function (node) { return decorate(node, ctx); });
    }, opts);
  };
  IFL.labDecorate = decorate;
})();

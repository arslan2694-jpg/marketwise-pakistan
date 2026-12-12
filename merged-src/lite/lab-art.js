/* Practice Lab artwork: extra icons, diagram families, party roles, flow kinds, inline illustrations,
   diagram thumbnails and progress rings. Everything here is drawn with inline SVG and coloured through
   CSS variables, so it follows the light/dark theme and needs no external files. Decorative art is
   always aria-hidden; meaning is carried by text next to it. */
(function () {
  var IFL = window.IFL, u = IFL.u, h = u.h;
  var NS = 'http://www.w3.org/2000/svg';

  /* ---------- extra icons (same 24×24 stroke style as the shared set) ---------- */
  var ICONS = {
    coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v9M9.5 9.8h5M9.5 14.2h5"/>',
    box: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
    doc: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 15.5h5"/>',
    key: '<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3M21 12v2"/>',
    shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
    risk: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2c2.1.8 3.5 2.8 3.5 5.8"/>',
    factory: '<path d="M3 21V10l6 4v-4l6 4V4h4l2 17z"/><path d="M7 17.5h2M12 17.5h2"/>',
    store: '<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9h16v1.5a2.7 2.7 0 0 1-5.3 0 2.7 2.7 0 0 1-5.4 0A2.7 2.7 0 0 1 4 10.5z"/><path d="M5 13v8h14v-8M10 21v-5h4v5"/>',
    building: '<path d="M4 21V5l8-2v18M12 8l8 3v10M3 21h18"/><path d="M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2"/>',
    house: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10M10 20v-6h4v6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
    pie: '<path d="M12 3v9h9a9 9 0 1 1-9-9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',
    leaf: '<path d="M5 19c0-8 5-14 15-15-1 10-7 15-15 15z"/><path d="M5 19l8-8"/>',
    puzzle: '<path d="M10 4a2 2 0 1 1 4 0v2h4v4h-2a2 2 0 1 0 0 4h2v4h-4v-2a2 2 0 1 0-4 0v2H6v-4h2a2 2 0 1 0 0-4H6V6h4z"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    flask: '<path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-2.5L14 9V3"/><path d="M7 15h10"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    percent: '<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
    ship: '<path d="M3 16l2.5 5h13L21 16z"/><path d="M5 16v-5h14v5M9 11V7h6v4M12 3v4"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    hash: '<path d="M4 9h16M4 15h16M10 3L8 21M16 3l-2 18"/>',
    sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    gamepad: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10.5v4M5 12.5h4"/><circle cx="15.5" cy="11.5" r="1"/><circle cx="18" cy="14" r="1"/>',
    exchange: '<path d="M4 8h15l-3.5-3.5M20 16H5l3.5 3.5"/>',
    truck: '<path d="M2 6h11v10H2zM13 9h4.5l3.5 3.5V16h-8z"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    arrowUpRight: '<path d="M7 17L17 7M9 7h8v8"/>',
    filter: '<path d="M4 5h16l-6 7.5V19l-4 2v-8.5z"/>'
  };
  Object.keys(ICONS).forEach(function (k) { if (!IFL.ICONS[k]) IFL.ICONS[k] = ICONS[k]; });

  /* ---------- diagram families (groups the 34 structures by how the financier takes part) ---------- */
  var FAMILIES = [
    { id: 'sale', name: 'Sales', icon: 'store', blurb: 'The financier buys, owns and resells at a disclosed or agreed price.',
      ids: ['murabaha', 'mpo', 'tawarruq', 'musawamah-export', 'import-murabaha'] },
    { id: 'forward', name: 'Forward sales', icon: 'factory', blurb: 'Price paid now, goods delivered or manufactured later.',
      ids: ['salam', 'parallel-salam', 'istisna', 'parallel-istisna', 'salam-murabaha', 'salam-sugar', 'istisna-housing', 'istisna-export', 'ijarah-istisna-project', 'salam-sukuk'] },
    { id: 'lease', name: 'Leasing', icon: 'key', blurb: 'The financier owns the asset and earns rent for its use.',
      ids: ['ijarah', 'imbt'] },
    { id: 'partner', name: 'Partnerships', icon: 'users', blurb: 'Capital and effort pooled; profit shared, loss borne by capital.',
      ids: ['musharakah', 'mudarabah', 'dm', 'deposit-pool', 'iers', 'running-musharakah', 'mudarabah-sukuk', 'dm-construction'] },
    { id: 'market', name: 'Capital markets & funds', icon: 'pie', blurb: 'Asset-backed certificates, funds and interbank placements.',
      ids: ['sukuk', 'securitisation', 'idb-sukuk', 'islamic-fund', 'interbank-mii'] },
    { id: 'service', name: 'Services & support', icon: 'shield', blurb: 'Mutual cover, rewards for work, debt transfer and interest-free support.',
      ids: ['takaful', 'jualah', 'hawalah', 'post-shipment'] }
  ];
  var famOf = {}; FAMILIES.forEach(function (f) { f.ids.forEach(function (id) { famOf[id] = f; }); });
  var OTHER = { id: 'other', name: 'Other structures', icon: 'flow', blurb: '', ids: [] };
  function family(id) { return famOf[id] || OTHER; }

  /* ---------- what moves on an arrow ---------- */
  var FLOW = [
    { id: 'money', kinds: ['cash', 'rent'], shape: 'coin', name: 'Money', text: 'Price, instalments, capital, rent or profit' },
    { id: 'goods', kinds: ['goods'], shape: 'box', name: 'Goods', text: 'Delivery of the asset or commodity' },
    { id: 'doc', kinds: ['contract', 'promise', 'agency'], shape: 'doc', name: 'Contract', text: 'A contract, a promise or an agency appointment' },
    { id: 'own', kinds: ['ownership'], shape: 'key', name: 'Ownership', text: 'Title to the asset passes' },
    { id: 'risk', kinds: ['risk'], shape: 'tri', name: 'Risk', text: 'Who bears the loss if the asset is damaged' }
  ];
  var flowOf = {}; FLOW.forEach(function (f) { f.kinds.forEach(function (k) { flowOf[k] = f; }); });

  /* ---------- party roles (icon shown on each party in the diagrams) ---------- */
  var ROLES = [
    [/terminal|joint property|house|project|joint venture|business|companies|government/i, 'asset', 'building'],
    [/holders|participants|depositors|fund users|unit holders/i, 'people', 'users'],
    [/spv|trust|issuer/i, 'vehicle', 'briefcase'],
    [/waqf|takaful fund|pool|account|fund manager|takaful operator/i, 'vehicle', 'shield'],
    [/bank|central|idb|icd|consortium/i, 'bank', 'bank'],
    [/market/i, 'market', 'store'],
    [/supplier|manufacturer|sani|producer|grower|mill|contractor|builder|worker/i, 'trade', 'factory'],
    [/exporter|importer|foreign/i, 'trade', 'globe']
  ];
  function role(label) {
    for (var i = 0; i < ROLES.length; i++) if (ROLES[i][0].test(label)) return { role: ROLES[i][1], icon: ROLES[i][2] };
    return { role: 'client', icon: 'user' };
  }

  function el(tag, attrs, html) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (html) e.innerHTML = html;
    return e;
  }
  function iconG(name, x, y, size) {
    var s = (size || 24) / 24;
    return el('g', { class: 'art-ico', transform: 'translate(' + (x - 12 * s) + ',' + (y - 12 * s) + ') scale(' + s + ')' }, IFL.ICONS[name] || IFL.ICONS.dot);
  }

  /* Token glyph identical in meaning to the ones that travel along the diagram arrows. */
  function tokenSvg(flowId, size) {
    var f = FLOW.filter(function (x) { return x.id === flowId; })[0] || FLOW[0];
    var s = el('svg', { viewBox: '-14 -14 28 28', width: size || 28, height: size || 28, class: 'lab-token flow-' + f.id, 'aria-hidden': 'true' });
    s.appendChild(el('circle', { r: 13, class: 'lab-token-bg' }));
    var g = { coin: '<circle r="6.5" class="lab-token-fg"/><path d="M0,-3.5 V3.5 M-2.2,-1.6 H2.2 M-2.2,1.6 H2.2" class="lab-token-ink"/>',
      box: '<path d="M-6.5,-3.5 L0,-7 L6.5,-3.5 V4 L0,7.5 L-6.5,4 Z" class="lab-token-fg"/><path d="M-6.5,-3.5 L0,0 L6.5,-3.5 M0,0 V7.5" class="lab-token-ink"/>',
      doc: '<path d="M-5,-7 H2.5 L5.5,-4 V7 H-5 Z" class="lab-token-fg"/><path d="M-2.5,-1.5 H3 M-2.5,1.5 H3 M-2.5,4.2 H1" class="lab-token-ink"/>',
      key: '<circle cx="-3.5" r="3.6" class="lab-token-fg"/><path d="M0,0 H7.5 M5,0 V3 M7.5,0 V2.4" class="lab-token-line"/>',
      tri: '<path d="M0,-7 L7,5.5 H-7 Z" class="lab-token-fg"/><path d="M0,-2.5 V1.5 M0,3.4 V3.6" class="lab-token-ink"/>' }[f.shape];
    var inner = el('g', {}, g); s.appendChild(inner);
    return s;
  }

  /* "What moves on the arrows" legend: shape + colour + words, so colour is never the only cue. */
  function flowLegend(compact) {
    return h('ul.lab-flow-legend' + (compact ? '.compact' : ''), { 'aria-label': 'What moves on the arrows' }, FLOW.map(function (f) {
      return h('li.flow-' + f.id, tokenSvg(f.id, compact ? 24 : 34), h('span', h('strong', f.name), compact ? null : h('span.small.text-2', f.text)));
    }));
  }

  /* ---------- diagram thumbnail: the parties and arrows of a structure in miniature ---------- */
  function thumb(d) {
    var W = 220, H = 112, PW = 58, PH = 22;
    var s = el('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'lab-thumb', 'aria-hidden': 'true', focusable: 'false' });
    var ys = d.parties.map(function (p) { return p.y; }), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var span = Math.min(H - 40, (y1 - y0) / 60 * (H - 30)), pos = {};
    d.parties.forEach(function (p) { pos[p.id] = { x: 34 + p.x / 100 * (W - 68), y: H / 2 + (y1 > y0 ? ((p.y - y0) / (y1 - y0) - 0.5) * span : 0) }; });
    var seen = {}, pairN = {};
    d.steps.forEach(function (st) {
      if (st.from === st.to) return;
      var f = flowOf[st.kind] || FLOW[2], key = st.from + '>' + st.to + ':' + f.id; if (seen[key]) return; seen[key] = 1;
      var a = pos[st.from], b = pos[st.to]; if (!a || !b) return;
      var pair = [st.from, st.to].sort().join('|'), n = pairN[pair] = (pairN[pair] || 0) + 1;
      var dir = st.from < st.to ? 1 : -1, off = dir * (n % 2 ? 1 : -1) * (12 + 7 * Math.floor((n - 1) / 2));
      var dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy) || 1;
      var mx = (a.x + b.x) / 2 - dy / len * off * 2, my = (a.y + b.y) / 2 + dx / len * off * 2;
      s.appendChild(el('path', { d: 'M' + a.x.toFixed(1) + ',' + a.y.toFixed(1) + ' Q' + mx.toFixed(1) + ',' + my.toFixed(1) + ' ' + b.x.toFixed(1) + ',' + b.y.toFixed(1), class: 't-edge flow-' + f.id }));
    });
    d.parties.forEach(function (p) {
      var c = pos[p.id], r = role(p.label), g = el('g', { class: 't-party role-' + r.role });
      g.appendChild(el('rect', { x: (c.x - PW / 2).toFixed(1), y: (c.y - PH / 2).toFixed(1), width: PW, height: PH, rx: 7 }));
      g.appendChild(iconG(r.icon, c.x - PW / 2 + 11, c.y, 12));
      g.appendChild(el('rect', { x: (c.x - PW / 2 + 21).toFixed(1), y: (c.y - 3).toFixed(1), width: Math.min(30, 10 + p.label.length), height: 6, rx: 3, class: 't-line' }));
      s.appendChild(g);
    });
    return s;
  }

  /* ---------- progress ring (SVG, so it works without CSS custom-property support) ---------- */
  function ring(value, max, label, opts) {
    opts = opts || {};
    var pct = max ? Math.max(0, Math.min(1, value / max)) : 0, R = 30, C = 2 * Math.PI * R;
    var s = el('svg', { viewBox: '0 0 72 72', class: 'lab-ring-svg', 'aria-hidden': 'true' });
    s.appendChild(el('circle', { cx: 36, cy: 36, r: R, class: 'lab-ring-track' }));
    var arc = el('circle', { cx: 36, cy: 36, r: R, class: 'lab-ring-arc', 'stroke-dasharray': C.toFixed(2), 'stroke-dashoffset': (C * (1 - pct)).toFixed(2), transform: 'rotate(-90 36 36)' });
    s.appendChild(arc);
    var text = opts.text != null ? opts.text : (opts.pct ? Math.round(pct * 100) + '%' : String(value));
    return h('div.lab-ring' + (opts.cls ? '.' + opts.cls : ''), { role: 'img', 'aria-label': label + ': ' + (opts.pct ? Math.round(pct * 100) + '%' : value + ' of ' + max) }, s, h('span.lab-ring-v', text));
  }

  /* ---------- page illustrations (one per section) ---------- */
  var SCENES = {
    home: function () {
      return '<circle cx="168" cy="40" r="58" class="art-blob"/><circle cx="52" cy="112" r="40" class="art-blob b2"/>' +
        '<path d="M74 32 C110 6 146 14 170 42" class="art-link flow-money-s"/><path d="M174 82 C156 118 118 124 88 110" class="art-link flow-goods-s"/><path d="M46 56 C46 72 52 82 58 92" class="art-link flow-doc-s"/>' +
        '<g class="art-node" transform="translate(46,38)"><rect x="-26" y="-18" width="52" height="36" rx="12"/>' + ico('bank', 0, 0, 22) + '</g>' +
        '<g class="art-node" transform="translate(176,62)"><rect x="-26" y="-18" width="52" height="36" rx="12"/>' + ico('factory', 0, 0, 22) + '</g>' +
        '<g class="art-node" transform="translate(62,110)"><rect x="-26" y="-18" width="52" height="36" rx="12"/>' + ico('user', 0, 0, 22) + '</g>' +
        '<g class="art-mover m1"><circle r="9" class="art-coin"/><path d="M0,-4 V4 M-2.4,-1.8 H2.4 M-2.4,1.8 H2.4" class="art-coin-ink"/></g>' +
        '<g class="art-spark s1" transform="translate(120,58)">' + ico('sparkle', 0, 0, 16) + '</g><g class="art-spark s2" transform="translate(204,122)">' + ico('sparkle', 0, 0, 13) + '</g>';
    },
    diagrams: function () {
      return '<circle cx="170" cy="46" r="56" class="art-blob"/><circle cx="40" cy="116" r="34" class="art-blob b2"/>' +
        '<path d="M70 50 H148" class="art-link flow-money-s"/><path d="M148 92 H70" class="art-link flow-goods-s"/>' +
        '<g class="art-node" transform="translate(40,70)"><rect x="-30" y="-34" width="60" height="68" rx="14"/>' + ico('bank', 0, -6, 26) + '<rect x="-16" y="14" width="32" height="5" rx="2.5" class="art-line"/></g>' +
        '<g class="art-node" transform="translate(178,70)"><rect x="-30" y="-34" width="60" height="68" rx="14"/>' + ico('user', 0, -6, 26) + '<rect x="-16" y="14" width="32" height="5" rx="2.5" class="art-line"/></g>' +
        '<g class="art-mover m2"><circle r="9" class="art-coin"/><path d="M0,-4 V4 M-2.4,-1.8 H2.4 M-2.4,1.8 H2.4" class="art-coin-ink"/></g>' +
        '<g class="art-mover m3"><circle r="9" class="art-box"/><path d="M-4,-2 L0,-4.4 L4,-2 V2.6 L0,4.8 L-4,2.6 Z" class="art-box-ink"/></g>';
    },
    games: function () {
      return '<circle cx="160" cy="54" r="58" class="art-blob"/><circle cx="46" cy="112" r="36" class="art-blob b2"/>' +
        '<g class="art-card c1" transform="translate(70,74) rotate(-10)"><rect x="-34" y="-24" width="68" height="48" rx="10"/><rect x="-22" y="-10" width="44" height="6" rx="3" class="art-line"/><rect x="-22" y="2" width="30" height="6" rx="3" class="art-line"/></g>' +
        '<g class="art-card c2" transform="translate(118,62) rotate(6)"><rect x="-34" y="-24" width="68" height="48" rx="10"/>' + ico('puzzle', 0, 0, 26) + '</g>' +
        '<g class="art-card c3" transform="translate(166,86) rotate(-4)"><rect x="-30" y="-22" width="60" height="44" rx="10"/><circle r="12" class="art-ok"/><path d="M-5,0 l3.5,3.5 6.5,-7" class="art-ok-ink"/></g>' +
        '<g class="art-spark s1" transform="translate(196,26)">' + ico('sparkle', 0, 0, 16) + '</g>';
    },
    numericals: function () {
      return '<circle cx="164" cy="50" r="58" class="art-blob"/><circle cx="44" cy="114" r="34" class="art-blob b2"/>' +
        '<g class="art-node" transform="translate(110,72)"><rect x="-54" y="-50" width="108" height="100" rx="16"/>' +
        '<rect x="-40" y="-36" width="80" height="22" rx="6" class="art-screen"/><text x="34" y="-20" text-anchor="end" class="art-num">1,080</text>' +
        '<g class="art-keys"><rect x="-40" y="-4" width="22" height="16" rx="4"/><rect x="-11" y="-4" width="22" height="16" rx="4"/><rect x="18" y="-4" width="22" height="16" rx="4" class="art-key-a"/>' +
        '<rect x="-40" y="18" width="22" height="16" rx="4"/><rect x="-11" y="18" width="22" height="16" rx="4"/><rect x="18" y="18" width="22" height="16" rx="4" class="art-key-b"/></g></g>' +
        '<g class="art-float f1" transform="translate(30,40)"><text class="art-sym">%</text></g><g class="art-float f2" transform="translate(188,112)"><text class="art-sym">=</text></g><g class="art-float f3" transform="translate(196,30)"><text class="art-sym">+</text></g>';
    },
    calculators: function () {
      return '<circle cx="166" cy="48" r="58" class="art-blob"/><circle cx="40" cy="116" r="34" class="art-blob b2"/>' +
        '<g class="art-node" transform="translate(112,70)"><rect x="-74" y="-50" width="148" height="100" rx="16"/>' +
        '<path d="M-58 26 H58" class="art-axis"/>' +
        '<rect x="-50" y="2" width="16" height="24" rx="3" class="art-bar b1"/><rect x="-26" y="-8" width="16" height="34" rx="3" class="art-bar b2"/><rect x="-2" y="-18" width="16" height="44" rx="3" class="art-bar b3"/><rect x="22" y="-30" width="16" height="56" rx="3" class="art-bar b4"/>' +
        '<path d="M-42 -2 L-18 -14 L6 -22 L30 -36" class="art-trend"/></g>' +
        '<g transform="translate(112,134)"><rect x="-60" y="-3" width="120" height="6" rx="3" class="art-track"/><circle r="8" class="art-knob"/></g>';
    }
  };
  function ico(name, x, y, size) { var s = size / 24; return '<g class="art-ico" transform="translate(' + (x - 12 * s) + ',' + (y - 12 * s) + ') scale(' + s + ')">' + (IFL.ICONS[name] || '') + '</g>'; }
  function scene(name) {
    var f = SCENES[name] || SCENES.home;
    return el('svg', { viewBox: '0 0 220 140', class: 'lab-art art-' + name, 'aria-hidden': 'true', focusable: 'false' }, f());
  }

  IFL.labArt = { FAMILIES: FAMILIES, family: family, FLOW: FLOW, flowOf: function (k) { return flowOf[k] || FLOW[2]; }, role: role, iconG: iconG,
    tokenSvg: tokenSvg, flowLegend: flowLegend, thumb: thumb, ring: ring, scene: scene, scenes: SCENES, ico: ico };
})();

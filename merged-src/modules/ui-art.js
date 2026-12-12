/* Illustrations for the full learning system's page banners and dashboard. They extend the Practice Lab's
   scene set (lite/lab-art.js) and use the same parts — soft blobs, a card, icon chips, sparkles — so the two
   apps read as one family. Everything is inline SVG coloured through CSS variables and is aria-hidden. */
(function () {
  var IFL = window.IFL, A = IFL.labArt;
  if (!A || !A.scenes) return;
  var ico = A.ico;

  var MORE_ICONS = {
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    cap: '<path d="M2 9.5 12 5l10 4.5-10 4.5z"/><path d="M6 11.6V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.4"/><path d="M22 9.5V15"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
    pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>'
  };
  Object.keys(MORE_ICONS).forEach(function (k) { if (!IFL.ICONS[k]) IFL.ICONS[k] = MORE_ICONS[k]; });

  var CHIP_AT = [[36, 36], [190, 106], [188, 26], [34, 114]];
  function blobs() { return '<circle cx="164" cy="46" r="58" class="art-blob"/><circle cx="46" cy="110" r="38" class="art-blob b2"/>'; }
  function chip(icon, i) {
    var p = CHIP_AT[i % CHIP_AT.length];
    return '<g class="art-float f' + (i % 3 + 1) + '" transform="translate(' + p[0] + ',' + p[1] + ')"><g class="art-chip k' + i + '"><rect x="-17" y="-17" width="34" height="34" rx="11"/>' + ico(icon, 0, 0, 19) + '</g></g>';
  }
  function sparks() { return '<g class="art-spark s1" transform="translate(150,18)">' + ico('sparkle', 0, 0, 14) + '</g><g class="art-spark s2" transform="translate(76,128)">' + ico('sparkle', 0, 0, 12) + '</g>'; }
  function compose(main, chips) {
    return function () {
      return blobs() + '<g class="art-node" transform="translate(112,70)"><rect x="-42" y="-42" width="84" height="84" rx="22"/>' + ico(main, 0, -7, 40) +
        '<rect x="-22" y="23" width="44" height="6" rx="3" class="art-line"/></g>' + chips.map(chip).join('') + sparks();
    };
  }
  function book(x, y, s) {
    return '<g class="art-book" transform="translate(' + x + ',' + y + ') scale(' + (s || 1) + ')">' +
      '<path d="M0 -32 C-22 -42 -50 -42 -74 -34 V40 C-50 32 -22 32 0 42 Z" class="art-page"/>' +
      '<path d="M0 -32 C22 -42 50 -42 74 -34 V40 C50 32 22 32 0 42 Z" class="art-page"/>' +
      '<path d="M-62 -18 C-46 -24 -28 -24 -12 -18 M-62 -4 C-46 -10 -28 -10 -12 -4 M-62 10 C-48 4 -32 4 -20 10" class="art-pline"/>' +
      '<path d="M12 -18 C28 -24 46 -24 62 -18 M12 10 C28 4 46 4 62 10" class="art-pline"/><path d="M12 -4 C28 -10 44 -10 56 -4" class="art-pline hl"/>' +
      '<path d="M0 -32 V42" class="art-spine"/><path d="M44 -40 V-16 L50 -21 L56 -16 V-41" class="art-ribbon"/></g>';
  }

  var S = A.scenes;
  S.learn = function () { return blobs() + book(112, 76) + chip('bulb', 0) + chip('glossary', 2) + sparks(); };
  S.welcome = function () {
    return blobs() + book(110, 84, 0.92) +
      '<g class="art-float f2" transform="translate(110,30)"><g class="art-cap">' + ico('cap', 0, 0, 44) + '</g></g>' +
      chip('chart', 0) + chip('cards', 1) + sparks();
  };
  S.quiz = function () {
    return blobs() + '<g class="art-node" transform="translate(112,72)"><rect x="-66" y="-50" width="132" height="100" rx="16"/>' +
      '<circle cx="-42" cy="-26" r="13" class="art-q"/><text x="-42" y="-21" text-anchor="middle" class="art-qt">?</text>' +
      '<rect x="-22" y="-33" width="70" height="7" rx="3.5" class="art-line"/><rect x="-22" y="-21" width="48" height="7" rx="3.5" class="art-line"/>' +
      '<rect x="-52" y="0" width="104" height="15" rx="7.5" class="art-opt"/><rect x="-52" y="21" width="104" height="15" rx="7.5" class="art-opt good"/>' +
      '<circle cx="40" cy="28.5" r="5.5" class="art-ok"/><path d="M37.6 28.6 l1.7 1.7 3.2-3.4" class="art-ok-ink"/></g>' + chip('sparkle', 2) + chip('target', 3) + sparks();
  };
  S.cards = function () {
    return blobs() +
      '<g class="art-card c1" transform="translate(84,80) rotate(-12)"><rect x="-38" y="-27" width="76" height="54" rx="10"/><rect x="-24" y="-8" width="48" height="6" rx="3" class="art-line"/><rect x="-24" y="4" width="32" height="6" rx="3" class="art-line"/></g>' +
      '<g class="art-card c2" transform="translate(116,70) rotate(4)"><rect x="-40" y="-29" width="80" height="58" rx="11"/><text x="0" y="7" text-anchor="middle" class="art-qt dark">Riba?</text></g>' +
      '<g class="art-card c3" transform="translate(160,88) rotate(10)"><rect x="-32" y="-24" width="64" height="48" rx="10"/><circle r="11" class="art-ok"/><path d="M-4.5 0 l3 3 6-6.5" class="art-ok-ink"/></g>' +
      chip('refresh', 0) + sparks();
  };
  S.exam = function () {
    var rows = '';
    [-24, -6, 12].forEach(function (y, i) {
      rows += (i < 2 ? '<rect x="-38" y="' + (y - 6) + '" width="12" height="12" rx="3" class="art-box-on"/><path d="M-35.5 ' + y + ' l2.6 2.6 4.6-5" class="art-ok-ink"/>' : '<rect x="-38" y="' + (y - 6) + '" width="12" height="12" rx="3" class="art-box-off"/>') +
        '<rect x="-20" y="' + (y - 3) + '" width="' + [52, 40, 46][i] + '" height="6" rx="3" class="art-line"/>';
    });
    return blobs() + '<g class="art-node" transform="translate(108,72)"><rect x="-50" y="-52" width="100" height="104" rx="12"/><rect x="-18" y="-58" width="36" height="12" rx="5" class="art-clip"/>' + rows +
      '<rect x="-38" y="30" width="52" height="6" rx="3" class="art-line"/></g>' +
      '<g class="art-float f1" transform="translate(168,82) rotate(28)"><g class="art-pen">' + ico('pen', 0, 0, 34) + '</g></g>' + chip('clock', 2) + chip('trophy', 3) + sparks();
  };
  S.progress = function () {
    return blobs() + '<g class="art-node" transform="translate(98,72)"><rect x="-62" y="-48" width="124" height="96" rx="16"/>' +
      '<path d="M-48 30 H48" class="art-axis"/>' +
      '<rect x="-42" y="8" width="14" height="22" rx="3" class="art-bar b1"/><rect x="-22" y="-4" width="14" height="34" rx="3" class="art-bar b2"/><rect x="-2" y="-14" width="14" height="44" rx="3" class="art-bar b3"/><rect x="18" y="-26" width="14" height="56" rx="3" class="art-bar b4"/></g>' +
      '<g class="art-float f2" transform="translate(178,46)"><circle r="24" class="art-ring-bg"/><circle r="17" class="art-ring-t"/><circle r="17" class="art-ring-a" stroke-dasharray="80 107" transform="rotate(-90)"/><text y="4.5" text-anchor="middle" class="art-ring-v">75%</text></g>' + sparks();
  };
  S.concepts = function () {
    var N = [[112, 70, 18, 'map'], [48, 40, 12, null], [176, 36, 12, null], [52, 112, 12, null], [178, 108, 12, null], [112, 124, 9, null], [112, 16, 9, null]];
    var L = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 3], [2, 4], [3, 5], [4, 5], [1, 6], [2, 6]];
    var out = blobs();
    L.forEach(function (l, i) { out += '<path d="M' + N[l[0]][0] + ' ' + N[l[0]][1] + ' L' + N[l[1]][0] + ' ' + N[l[1]][1] + '" class="art-net-link' + (i < 4 ? ' hl' : '') + '"/>'; });
    N.forEach(function (n, i) { out += '<g class="art-net-node k' + (i % 4) + (i ? '' : ' main') + '"><circle cx="' + n[0] + '" cy="' + n[1] + '" r="' + n[2] + '"/>' + (n[3] ? ico(n[3], n[0], n[1], 20) : '') + '</g>'; });
    return out + sparks();
  };
  S.glossary = function () {
    var T = [['A', 60, 54, -8, 0], ['B', 112, 44, 4, 1], ['Z', 162, 62, 10, 2]];
    return blobs() + T.map(function (t) { return '<g class="art-card c' + (t[4] + 1) + '" transform="translate(' + t[1] + ',' + t[2] + ') rotate(' + t[3] + ')"><rect x="-26" y="-26" width="52" height="52" rx="12"/><text x="0" y="9" text-anchor="middle" class="art-letter k' + t[4] + '">' + t[0] + '</text></g>'; }).join('') +
      '<g transform="translate(112,112)"><rect x="-70" y="-6" width="140" height="12" rx="6" class="art-track"/><rect x="-70" y="-6" width="84" height="12" rx="6" class="art-fill"/></g>' + sparks();
  };
  S.timer = function () {
    return blobs() + '<g class="art-node" transform="translate(112,74)"><circle r="46" class="art-face"/><rect x="-8" y="-58" width="16" height="10" rx="3" class="art-clip"/>' +
      '<circle r="36" class="art-ring-t"/><circle r="36" class="art-ring-a" stroke-dasharray="150 226" transform="rotate(-90)"/>' +
      '<path d="M0 0 V-24 M0 0 L14 8" class="art-hand"/><circle r="4" class="art-hub"/></g>' + chip('book', 0) + chip('bolt', 1) + sparks();
  };
  S.target = compose('target', ['quiz', 'refresh', 'chart']);
  S.mistakes = compose('refresh', ['risk', 'check', 'quiz']);
  S.modes = compose('bank', ['coin', 'key', 'users', 'doc']);
  S.products = compose('layers', ['house', 'briefcase', 'ship', 'shield']);
  S.cases = compose('case', ['doc', 'sum', 'check']);
  S.compare = compose('scales', ['bank', 'percent', 'compare']);
  S.finder = compose('compass', ['user', 'store', 'house']);
  S.mock = compose('flame', ['clock', 'exam', 'check']);
  S.planner = compose('calendar', ['clock', 'book', 'check']);
  S.guided = compose('bolt', ['clock', 'book', 'teach']);
  S.search = compose('search', ['book', 'glossary', 'layers']);
  S.sources = compose('source', ['book', 'hash', 'doc']);
  S.settings = compose('settings', ['sun', 'moon', 'sliders']);
  S.saved = compose('bookmark', ['note', 'star', 'book']);
})();

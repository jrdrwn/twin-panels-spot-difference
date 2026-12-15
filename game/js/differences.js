// Twin Panels — the difference catalogue. Each entry mutates one element on the
// right panel only: removed, recolored, moved, resized, re-patterned, or an
// extra element that exists on one side alone. x/y/r is the click target.
(function () {
  'use strict';
  function D(id, kind, x, y, r, extra) {
    var d = { id: id, kind: kind, x: x, y: y, r: r };
    if (extra) for (var k in extra) d[k] = extra[k];
    return d;
  }
  window.TPDifferences = [
    [ // Night Market Lane
      D('lant3', 'color', 255, 100, 30, { c: '#5e8bff', c2: '#d8e8ff' }),
      D('jar2', 'remove', 97, 398, 26),
      D('awn2', 'pattern', 282, 208, 52, { stripes: 3 }),
      D('cat', 'move', 316, 499, 38, { dx: 48, dy: 0 }),
      D('sign2', 'pattern', 282, 265, 40, { glyph: '酒' }),
      D('moon', 'resize', 495, 65, 36, { scale: 0.62 }),
      D('fruit2', 'color', 496, 399, 36, { c: '#7ac74f', c2: '#d8f0a8' }),
      D('extra-jar', 'extra', 522, 486, 26, { el: { id: 'extra-jar', type: 'jar', x: 508, y: 464, w: 28, h: 42, c: '#8a5aa8', c2: '#c9a8e8' } })
    ],
    [ // Harbor at Dusk
      D('buoy1', 'color', 93, 474, 30, { c: '#ffd76a', c2: '#7a4a14' }),
      D('gull2', 'remove', 272, 133, 30),
      D('sail1', 'color', 191, 320, 52, { c: '#ffd9e0', c2: '#c94f6d' }),
      D('win2', 'color', 508, 267, 26, { c: '#3a4a6e', c2: '#7a5a2a' }),
      D('boat3', 'move', 470, 479, 48, { dx: -28, dy: 0 }),
      D('sun', 'resize', 464, 102, 44, { scale: 0.68 }),
      D('flagH', 'color', 235, 276, 30, { c: '#6fd3c9', c2: '#14524a' }),
      D('extra-buoy', 'extra', 168, 512, 26, { el: { id: 'extra-buoy', type: 'buoy', x: 154, y: 492, w: 28, h: 38, c: '#c94f6d', c2: '#f4f1e6' } })
    ],
    [ // The Glass Greenhouse
      D('pot2', 'color', 134, 205, 38, { c: '#6fb8e8', c2: '#fff0b0' }),
      D('butterfly', 'remove', 344, 157, 30),
      D('cactus', 'resize', 280, 391, 46, { scale: 0.72 }),
      D('catG', 'move', 313, 424, 38, { dx: 46, dy: 0 }),
      D('signG', 'pattern', 281, 255, 36, { glyph: '花' }),
      D('mush1', 'color', 57, 506, 30, { c: '#8a5aa8', c2: '#e8dcff' }),
      D('hang2', 'color', 266, 94, 44, { c: '#e08a3c', c2: '#7a4a14' }),
      D('extra-pot', 'extra', 176, 504, 30, { el: { id: 'extra-pot', type: 'flower', x: 156, y: 470, w: 40, h: 60, c: '#ff6b5e', c2: '#ffe9a8' } })
    ],
    [ // Mountain Cabin Porch
      D('wreath', 'remove', 281, 347, 28),
      D('winC2', 'color', 348, 316, 34, { c: '#4a5a7a', c2: '#7a5a2a' }),
      D('sled', 'move', 172, 474, 50, { dx: 42, dy: 0 }),
      D('snowman', 'color', 483, 454, 46, { c: '#ffe9d8', c2: '#c94f6d' }),
      D('porchLamp', 'color', 230, 281, 28, { c: '#6fd3c9', c2: '#d8fff6' }),
      D('starTop', 'resize', 283, 143, 28, { scale: 1.7 }),
      D('mug', 'remove', 211, 417, 26),
      D('extra-lantern', 'extra', 128, 386, 28, { el: { id: 'extra-lantern', type: 'lantern', x: 114, y: 366, w: 28, h: 38, c: '#ff8fb2', c2: '#ffe3ee' } })
    ]
  ];

  // Apply the chosen differences to a scene's element list, returning the
  // right panel's element list. The left panel always uses the list as-is.
  window.TPApplyDifferences = function (scene, diffs) {
    var byId = {};
    diffs.forEach(function (d) { byId[d.id] = d; });
    var out = [];
    scene.elements.forEach(function (e) {
      var d = byId[e.id];
      if (!d) { out.push(e); return; }
      if (d.kind === 'remove') return;
      var c = {};
      for (var k in e) c[k] = e[k];
      if (d.kind === 'color') { c.c = d.c; if (d.c2) c.c2 = d.c2; }
      if (d.kind === 'move') { c.x += d.dx || 0; c.y += d.dy || 0; }
      if (d.kind === 'resize') {
        var nw = e.w * d.scale, nh = e.h * d.scale;
        c.x = e.x + (e.w - nw) / 2; c.y = e.y + (e.h - nh) / 2; c.w = nw; c.h = nh;
      }
      if (d.kind === 'pattern') { if (d.stripes) c.stripes = d.stripes; if (d.glyph) c.glyph = d.glyph; }
      out.push(c);
    });
    diffs.forEach(function (d) { if (d.kind === 'extra') out.push(d.el); });
    return out;
  };
})();

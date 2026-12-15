// Twin Panels — four hand-built cozy scenes. Each scene is a list of drawn
// elements; the right panel replays the same list with a few mutations applied
// (see differences.js). Coordinates live in a 560x560 panel space.
(function () {
  'use strict';
  function E(id, type, x, y, w, h, c, c2, extra) {
    var e = { id: id, type: type, x: x, y: y, w: w, h: h, c: c, c2: c2 || c };
    if (extra) for (var k in extra) e[k] = extra[k];
    return e;
  }

  var market = {
    name: 'Night Market Lane', sub: 'Lanterns, dumplings and one very patient cat',
    bg: 'market', sky: ['#1b2350', '#4a2a6e', '#a04a6e'], ground: '#3a2a52', groundY: 448,
    elements: [
      E('moon', 'moon', 468, 38, 54, 54, '#ffe9b0'),
      E('lant1', 'lantern', 58, 74, 34, 44, '#ff6b5e', '#ffd76a'),
      E('lant2', 'lantern', 148, 58, 30, 40, '#ffb84d', '#fff0b0'),
      E('lant3', 'lantern', 238, 78, 34, 44, '#ff8fb2', '#ffe3ee'),
      E('lant4', 'lantern', 332, 56, 30, 40, '#6fd3c9', '#d8fff6'),
      E('lant5', 'lantern', 416, 82, 32, 42, '#ffb84d', '#fff0b0'),
      E('awn1', 'awning', 18, 196, 168, 52, '#c94f6d', '#ffe9c4', { stripes: 6 }),
      E('awn2', 'awning', 198, 182, 168, 52, '#2e8b8b', '#e8fff8', { stripes: 6 }),
      E('awn3', 'awning', 378, 198, 164, 52, '#e08a3c', '#fff3d6', { stripes: 6 }),
      E('stall1', 'stall', 26, 248, 152, 190, '#6e4526', '#8a5a33'),
      E('stall2', 'stall', 206, 234, 152, 204, '#5d4a7a', '#77619c'),
      E('stall3', 'stall', 386, 250, 148, 188, '#7a3b4f', '#99506a'),
      E('sign1', 'sign', 66, 262, 72, 34, '#ffd76a', '#7a2a3a', { glyph: '麺' }),
      E('sign2', 'sign', 246, 248, 72, 34, '#a8ecdf', '#14524a', { glyph: '茶' }),
      E('sign3', 'sign', 422, 264, 72, 34, '#ffc4a3', '#7a3a14', { glyph: '餅' }),
      E('jar1', 'jar', 44, 372, 30, 44, '#d96c47', '#f2a65a'),
      E('jar2', 'jar', 84, 380, 26, 36, '#4a9e9e', '#8fd8d8'),
      E('jar3', 'jar', 118, 370, 32, 46, '#e8b84b', '#ffe29a'),
      E('bowl1', 'bowl', 224, 386, 44, 24, '#f4f1e6', '#c94f6d'),
      E('bowl2', 'bowl', 280, 386, 44, 24, '#f4f1e6', '#2e8b8b'),
      E('teapot', 'teapot', 322, 372, 40, 36, '#8a5aa8', '#c9a8e8'),
      E('fruit1', 'fruitpile', 404, 378, 56, 38, '#ff9a3c', '#ffd76a'),
      E('fruit2', 'fruitpile', 470, 382, 52, 34, '#c94f6d', '#ff8fb2'),
      E('crate1', 'crate', 30, 462, 58, 52, '#8a5a33', '#6e4526'),
      E('crate2', 'crate', 96, 474, 50, 42, '#77619c', '#5d4a7a'),
      E('barrel1', 'barrel', 470, 452, 52, 66, '#7a4a2a', '#a06a3c'),
      E('plant1', 'plant', 168, 452, 44, 66, '#3f9e63', '#c96a4a'),
      E('plant2', 'plant', 352, 458, 40, 60, '#57b877', '#a8542f'),
      E('cat', 'cat', 238, 478, 62, 42, '#f2a65a', '#fff0d8'),
      E('stool1', 'stool', 176, 492, 40, 34, '#c94f6d', '#8a2f47'),
      E('stool2', 'stool', 330, 496, 40, 34, '#2e8b8b', '#1c5c5c'),
      E('flag1', 'flag', 100, 140, 44, 30, '#ff6b5e', '#ffd76a'),
      E('flag2', 'flag', 286, 132, 44, 30, '#6fd3c9', '#14524a'),
      E('flag3', 'flag', 452, 146, 40, 28, '#ff8fb2', '#7a2a4a'),
      E('lampPost', 'lamp', 512, 300, 34, 150, '#ffd76a', '#3a2a52')
    ]
  };

  var harbor = {
    name: 'Harbor at Dusk', sub: 'Gulls, buoys and boats coming home',
    bg: 'harbor', sky: ['#2a3a7a', '#b45a7a', '#ffb26b'], ground: '#274b73', groundY: 356,
    elements: [
      E('sun', 'sun', 428, 66, 72, 72, '#ffd76a', '#ff9a5e'),
      E('lighthouse', 'lighthouse', 34, 118, 64, 238, '#f4f1e6', '#c94f6d'),
      E('house1', 'house', 392, 206, 84, 96, '#e8a87c', '#8a4a5a'),
      E('house2', 'house', 472, 226, 76, 82, '#a8c8e8', '#4a5a8a'),
      E('win1', 'window', 414, 238, 26, 32, '#ffe9a8', '#7a5a2a'),
      E('win2', 'window', 496, 252, 24, 30, '#ffe9a8', '#7a5a2a'),
      E('boat1', 'boat', 120, 368, 150, 84, '#c94f6d', '#f4f1e6'),
      E('sail1', 'sail', 158, 268, 66, 104, '#fff6e0', '#ffb26b'),
      E('boat2', 'boat', 330, 404, 128, 72, '#2e8b8b', '#e8fff8'),
      E('sail2', 'sail', 362, 316, 54, 92, '#ffe3ee', '#ff8fb2'),
      E('boat3', 'boat', 452, 452, 92, 54, '#e08a3c', '#fff3d6'),
      E('buoy1', 'buoy', 76, 452, 34, 44, '#ff5a5a', '#f4f1e6'),
      E('buoy2', 'buoy', 286, 486, 30, 40, '#ffb84d', '#7a4a14'),
      E('buoy3', 'buoy', 512, 398, 28, 38, '#6fd3c9', '#14524a'),
      E('gull1', 'gull', 150, 84, 46, 24, '#f4f8ff', '#b8c8e0'),
      E('gull2', 'gull', 252, 122, 40, 22, '#f4f8ff', '#b8c8e0'),
      E('gull3', 'gull', 330, 66, 44, 24, '#f4f8ff', '#b8c8e0'),
      E('crateH1', 'crate', 128, 470, 56, 50, '#8a5a33', '#6e4526'),
      E('crateH2', 'crate', 192, 484, 48, 40, '#a06a3c', '#7a4a2a'),
      E('barrelH', 'barrel', 36, 462, 50, 62, '#5d7a9e', '#3a5578'),
      E('lampH', 'lamp', 252, 300, 32, 120, '#ffe9a8', '#2a3a5a'),
      E('flagH', 'flag', 214, 262, 42, 28, '#ff6b5e', '#ffd76a'),
      E('rope', 'rope', 300, 448, 58, 30, '#d8b87a', '#a8884f'),
      E('anchor', 'anchor', 416, 486, 44, 52, '#8a97a8', '#5a6678')
    ]
  };

  var greenhouse = {
    name: 'The Glass Greenhouse', sub: 'Everything is green, except the differences',
    bg: 'greenhouse', sky: ['#bfe8d8', '#e8f7d8', '#fff6d8'], ground: '#7a5a3c', groundY: 452,
    elements: [
      E('hang1', 'hangplant', 70, 60, 52, 92, '#3f9e63', '#c96a4a'),
      E('hang2', 'hangplant', 238, 44, 56, 100, '#57b877', '#a8542f'),
      E('hang3', 'hangplant', 410, 62, 50, 88, '#2e8b6e', '#8a5aa8'),
      E('shelf1', 'shelf', 28, 238, 210, 16, '#8a5a33', '#6e4526'),
      E('shelf2', 'shelf', 322, 238, 210, 16, '#8a5a33', '#6e4526'),
      E('pot1', 'plant', 48, 168, 46, 70, '#3f9e63', '#c96a4a'),
      E('pot2', 'flower', 112, 172, 44, 66, '#ff8fb2', '#ffd76a'),
      E('pot3', 'plant', 172, 164, 48, 74, '#57b877', '#a8542f'),
      E('pot4', 'flower', 344, 170, 44, 68, '#c9a8e8', '#fff0b0'),
      E('pot5', 'plant', 404, 162, 50, 76, '#2e8b6e', '#c96a4a'),
      E('pot6', 'flower', 470, 174, 42, 64, '#ffb84d', '#c94f6d'),
      E('cactus', 'cactus', 252, 330, 56, 122, '#3f9e63', '#ffd76a'),
      E('treeG', 'tree', 60, 300, 110, 190, '#2e7a4f', '#7a4a2a'),
      E('treeG2', 'tree', 404, 308, 104, 182, '#3f9e63', '#8a5a33'),
      E('bench', 'bench', 196, 462, 168, 58, '#a06a3c', '#7a4a2a'),
      E('can', 'watercan', 392, 462, 62, 52, '#4a9e9e', '#2a6e6e'),
      E('butterfly', 'butterfly', 322, 140, 44, 34, '#ff9a5e', '#7a3a8a'),
      E('butterfly2', 'butterfly', 158, 110, 38, 30, '#6fb8e8', '#2a4a7a'),
      E('mush1', 'mushroom', 36, 486, 42, 40, '#ff6b5e', '#fff0d8'),
      E('mush2', 'mushroom', 486, 492, 38, 36, '#c94f6d', '#ffe3ee'),
      E('jarG', 'jar', 330, 486, 30, 44, '#e8b84b', '#ffe29a'),
      E('catG', 'cat', 238, 404, 58, 40, '#8a97a8', '#eef2f8'),
      E('signG', 'sign', 252, 238, 58, 34, '#d8f0c8', '#2e5c3a', { glyph: '芽' }),
      E('lampG', 'lamp', 512, 330, 32, 128, '#ffe9a8', '#4a6e4a')
    ]
  };

  var cabin = {
    name: 'Mountain Cabin Porch', sub: 'Snow, lamplight and a sled that moved',
    bg: 'cabin', sky: ['#24306e', '#6e4a8a', '#e88a7a'], ground: '#eef2fa', groundY: 430,
    elements: [
      E('moonC', 'moon', 52, 42, 50, 50, '#fff3c8'),
      E('pine1', 'pine', 16, 210, 76, 240, '#1f5c46', '#7a4a2a'),
      E('pine2', 'pine', 462, 196, 84, 254, '#276e52', '#7a4a2a'),
      E('pine3', 'pine', 96, 268, 58, 182, '#2e7a5a', '#8a5a33'),
      E('cabinBody', 'cabin', 168, 238, 224, 196, '#8a5a33', '#6e4526'),
      E('roof', 'roof', 148, 186, 264, 72, '#5a3a5e', '#eef2fa'),
      E('chimney', 'chimney', 322, 150, 40, 66, '#9e5a4a', '#eef2fa'),
      E('door', 'door', 252, 322, 56, 112, '#c94f6d', '#ffd76a'),
      E('winC1', 'window', 190, 292, 44, 48, '#ffe9a8', '#7a5a2a'),
      E('winC2', 'window', 326, 292, 44, 48, '#ffe9a8', '#7a5a2a'),
      E('wreath', 'wreath', 264, 330, 34, 34, '#2e7a4f', '#ff6b5e'),
      E('porchLamp', 'lantern', 216, 262, 28, 38, '#ffb84d', '#fff0b0'),
      E('logs', 'logpile', 404, 420, 76, 56, '#a06a3c', '#e8c898'),
      E('sled', 'sled', 92, 452, 96, 44, '#c94f6d', '#8a5a33'),
      E('snowman', 'snowman', 452, 402, 62, 104, '#ffffff', '#ff8a3c'),
      E('fence1', 'fence', 20, 420, 120, 52, '#8a6a4a', '#6e5238'),
      E('fence2', 'fence', 420, 470, 124, 48, '#8a6a4a', '#6e5238'),
      E('mug', 'mug', 196, 402, 30, 30, '#6fd3c9', '#fff6e0'),
      E('catC', 'cat', 300, 452, 58, 40, '#3a3f52', '#eef2f8'),
      E('starTop', 'star', 268, 128, 30, 30, '#ffd76a', '#ffb84d'),
      E('birdC', 'gull', 392, 96, 42, 22, '#dfe8f8', '#9ab0cc'),
      E('plantC', 'plant', 150, 438, 40, 58, '#2e7a5a', '#a8542f')
    ]
  };

  window.TPScenes = [market, harbor, greenhouse, cabin];
})();

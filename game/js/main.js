// Twin Panels — game state and rules: modes, levels, marking differences,
// combo scoring, hints, the magnifier, and the win / time-up flow.
(function () {
  'use strict';
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var PANEL_Y = 126, LEFT_X = 36, RIGHT_X = 684, SIZE = 560;

  var MODES = {
    relaxed: { name: 'Relaxed', time: 0, diffs: 5, hints: 5, penalty: 0 },
    classic: { name: 'Classic', time: 90, diffs: 7, hints: 3, penalty: 3 },
    blitz: { name: 'Blitz', time: 45, diffs: 8, hints: 2, penalty: 5 }
  };

  var S = {
    screen: 'menu', t: 0, scenes: window.TPScenes,
    modeId: 'classic', mode: MODES.classic, modeName: 'Classic',
    level: 0, round: 0, scene: window.TPScenes[0],
    diffs: [], rightElements: [], found: {}, foundAt: {}, foundCount: 0,
    score: 0, combo: 0, bestCombo: 0, lastFindAt: -99, mistakes: 0,
    timeLeft: 90, hintsLeft: 3, hintCooldown: 0, hintTarget: null, hintUntil: 0,
    shakeUntil: 0, stars: 0, muted: false, buttons: [],
    mouse: { x: 640, y: 400, inside: false, down: false, downAt: 0, downX: 0, downY: 0 },
    lensKey: false, cursor: { x: 280, y: 280, shown: false },
    best: [0, 0, 0, 0], lastTickSecond: -1
  };
  try {
    var saved = JSON.parse(localStorage.getItem('twin-panels-best') || '[]');
    if (Array.isArray(saved)) S.best = [saved[0] || 0, saved[1] || 0, saved[2] || 0, saved[3] || 0];
  } catch (e) { /* private mode: best scores simply do not persist */ }
  function saveBest() {
    try { localStorage.setItem('twin-panels-best', JSON.stringify(S.best)); } catch (e) { /* ignore */ }
  }

  function startLevel(sceneIndex) {
    S.level = sceneIndex;
    S.scene = S.scenes[sceneIndex];
    S.mode = MODES[S.modeId]; S.modeName = S.mode.name;
    var catalogue = window.TPDifferences[sceneIndex];
    var count = Math.min(catalogue.length, S.mode.diffs + S.round);
    var rotated = catalogue.slice(S.round % catalogue.length).concat(catalogue.slice(0, S.round % catalogue.length));
    S.diffs = rotated.slice(0, count);
    S.rightElements = window.TPApplyDifferences(S.scene, S.diffs);
    S.found = {}; S.foundAt = {}; S.foundCount = 0;
    S.score = 0; S.combo = 0; S.bestCombo = 0; S.mistakes = 0; S.lastFindAt = -99;
    S.timeLeft = S.mode.time; S.hintsLeft = S.mode.hints; S.hintCooldown = 0;
    S.hintTarget = null; S.screen = 'play'; S.lastTickSecond = -1;
    window.TPEffects.clear();
  }

  function panelAt(x, y) {
    if (y < PANEL_Y || y > PANEL_Y + SIZE) return null;
    if (x >= LEFT_X && x <= LEFT_X + SIZE) return { side: 0, px: x - LEFT_X, py: y - PANEL_Y };
    if (x >= RIGHT_X && x <= RIGHT_X + SIZE) return { side: 1, px: x - RIGHT_X, py: y - PANEL_Y };
    return null;
  }
  function toScreen(side, px, py) {
    return { x: (side ? RIGHT_X : LEFT_X) + px, y: PANEL_Y + py };
  }

  function markAt(px, py) {
    if (S.screen !== 'play') return false;
    for (var i = 0; i < S.diffs.length; i++) {
      var d = S.diffs[i];
      if (S.found[d.id]) continue;
      if (Math.hypot(px - d.x, py - d.y) <= Math.max(d.r, 30)) {
        S.found[d.id] = true; S.foundAt[d.id] = S.t; S.foundCount++;
        S.combo = (S.t - S.lastFindAt <= 6) ? S.combo + 1 : 1;
        S.bestCombo = Math.max(S.bestCombo, S.combo);
        S.lastFindAt = S.t;
        var points = 100 + (S.combo - 1) * 50;
        S.score += points;
        if (S.hintTarget === d) S.hintTarget = null;
        [0, 1].forEach(function (side) {
          var p = toScreen(side, d.x, d.y);
          window.TPEffects.burst(p.x, p.y, side ? '#7CFC9A' : '#ffd76a');
          window.TPEffects.ring(p.x, p.y, d.r + 12);
        });
        var lp = toScreen(0, d.x, d.y);
        window.TPEffects.floater(lp.x, lp.y - d.r - 16, '+' + points + (S.combo >= 2 ? '  ×' + S.combo : ''));
        window.TPAudio.found(S.combo);
        if (S.foundCount >= S.diffs.length) winLevel();
        return true;
      }
    }
    // Wrong click: time penalty, shake, red X on both panels, combo lost.
    S.mistakes++; S.combo = 0;
    if (S.mode.penalty) S.timeLeft = Math.max(0, S.timeLeft - S.mode.penalty);
    else S.score = Math.max(0, S.score - 25);
    S.shakeUntil = S.t + 0.42;
    [0, 1].forEach(function (side) {
      var p = toScreen(side, px, py);
      window.TPEffects.cross(p.x, p.y);
    });
    var wp = toScreen(0, px, py);
    window.TPEffects.floater(wp.x, wp.y - 26, S.mode.penalty ? '-' + S.mode.penalty + 's' : '-25', '#ff9a8a');
    window.TPAudio.wrong();
    if (S.mode.time && S.timeLeft <= 0) loseLevel();
    return false;
  }

  function winLevel() {
    S.screen = 'win';
    var timeFrac = S.mode.time ? S.timeLeft / S.mode.time : 1;
    S.stars = (S.mistakes === 0 && timeFrac > 0.3) ? 3 : (S.mistakes <= 2 ? 2 : 1);
    S.score += Math.round(S.timeLeft) * 5 + S.hintsLeft * 40;
    if (S.score > S.best[S.level]) { S.best[S.level] = S.score; saveBest(); }
    window.TPAudio.win();
    for (var i = 0; i < 5; i++) {
      window.TPEffects.burst(240 + i * 200, 240 + (i % 2) * 130, ['#ffd76a', '#ff8fb2', '#6fd3c9', '#7CFC9A', '#c9a8e8'][i]);
    }
  }
  function loseLevel() {
    if (S.screen !== 'play') return;
    S.screen = 'lose';
    window.TPAudio.lose();
  }

  function useHint() {
    if (S.screen !== 'play' || S.hintsLeft <= 0 || S.hintCooldown > 0) return;
    var remaining = S.diffs.filter(function (d) { return !S.found[d.id]; });
    if (!remaining.length) return;
    S.hintTarget = remaining[Math.floor(Math.random() * remaining.length)];
    S.hintUntil = S.t + 2.4;
    S.hintsLeft--; S.hintCooldown = 8;
    S.score = Math.max(0, S.score - 75);
    window.TPAudio.hint();
  }

  function action(name) {
    if (name.indexOf('mode:') === 0) { S.modeId = name.slice(5); window.TPAudio.click(); return; }
    if (name.indexOf('level:') === 0) { S.round = 0; startLevel(parseInt(name.slice(6), 10)); window.TPAudio.click(); return; }
    switch (name) {
      case 'play': S.round = 0; startLevel(S.level); break;
      case 'next': {
        var next = S.level + 1;
        if (next >= S.scenes.length) { next = 0; S.round++; }
        startLevel(next); break;
      }
      case 'replay': startLevel(S.level); break;
      case 'menu': S.screen = 'menu'; break;
      case 'hint': useHint(); break;
      case 'mute': S.muted = window.TPAudio.toggleMute(); break;
      case 'pause':
        if (S.screen === 'play') S.screen = 'pause';
        else if (S.screen === 'pause') S.screen = 'play';
        break;
    }
    if (name !== 'hint' && name !== 'mute') window.TPAudio.click();
  }

  function click(x, y) {
    for (var i = S.buttons.length - 1; i >= 0; i--) {
      var b = S.buttons[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { action(b.action); return; }
    }
    var p = panelAt(x, y);
    if (p && S.screen === 'play') markAt(p.px, p.py);
  }

  window.TPInput.bind(canvas, S, {
    click: click,
    action: action,
    moveCursor: function (dx, dy) {
      S.cursor.shown = true;
      S.cursor.x = Math.max(8, Math.min(SIZE - 8, S.cursor.x + dx));
      S.cursor.y = Math.max(8, Math.min(SIZE - 8, S.cursor.y + dy));
    },
    markCursor: function () { if (S.screen === 'play') markAt(S.cursor.x, S.cursor.y); }
  });

  // ---- drawing -------------------------------------------------------------
  var snapshot = document.createElement('canvas');
  snapshot.width = 1280; snapshot.height = 800;

  function drawMarkers() {
    S.diffs.forEach(function (d) {
      var found = S.found[d.id];
      var reveal = S.screen === 'lose' && !found;
      if (!found && !reveal) return;
      [0, 1].forEach(function (side) {
        var p = toScreen(side, d.x, d.y);
        var age = S.t - (S.foundAt[d.id] || 0);
        var scale = found && age < 0.45 ? 0.6 + (age / 0.45) * 0.55 : 1;
        ctx.strokeStyle = reveal ? '#ff5a5a' : '#57d97a';
        ctx.lineWidth = 4.4;
        ctx.beginPath(); ctx.arc(p.x, p.y, (d.r + 7) * scale, 0, 6.2832); ctx.stroke();
        ctx.strokeStyle = reveal ? 'rgba(255,90,90,0.5)' : 'rgba(87,217,122,0.45)';
        ctx.lineWidth = 9;
        ctx.beginPath(); ctx.arc(p.x, p.y, (d.r + 13) * scale, 0, 6.2832); ctx.stroke();
        if (found) {
          ctx.fillStyle = '#57d97a';
          ctx.beginPath(); ctx.arc(p.x + d.r * 0.72, p.y - d.r * 0.72, 11, 0, 6.2832); ctx.fill();
          ctx.fillStyle = '#173d2a'; ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
          ctx.fillText('✓', p.x + d.r * 0.72, p.y - d.r * 0.72 + 5);
        }
      });
    });
    if (S.hintTarget && S.t < S.hintUntil && S.screen === 'play') {
      var d = S.hintTarget;
      [0, 1].forEach(function (side) {
        var p = toScreen(side, d.x, d.y);
        var pulse = 1 + 0.16 * Math.sin(S.t * 7);
        ctx.strokeStyle = 'rgba(255,215,106,0.95)'; ctx.lineWidth = 4;
        ctx.setLineDash([10, 8]);
        ctx.beginPath(); ctx.arc(p.x, p.y, (d.r + 30) * pulse, 0, 6.2832); ctx.stroke();
        ctx.setLineDash([]);
        window.TPRender.glow(ctx, p.x, p.y, d.r + 44, 'rgba(255,215,106,0.35)');
      });
    }
  }

  function drawCursorAndMirror() {
    if (S.screen !== 'play') return;
    if (S.cursor.shown) {
      [0, 1].forEach(function (side) {
        var p = toScreen(side, S.cursor.x, S.cursor.y);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(p.x, p.y, 17, 0, 6.2832); ctx.stroke();
        ctx.strokeStyle = '#c94f6d';
        ctx.beginPath(); ctx.arc(p.x, p.y, 20.5, 0, 6.2832); ctx.stroke();
      });
    }
    var p = panelAt(S.mouse.x, S.mouse.y);
    if (p && S.mouse.inside) {
      // Crosshair here, a synced mirror dot on the twin panel.
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(S.mouse.x - 15, S.mouse.y); ctx.lineTo(S.mouse.x - 5, S.mouse.y);
      ctx.moveTo(S.mouse.x + 5, S.mouse.y); ctx.lineTo(S.mouse.x + 15, S.mouse.y);
      ctx.moveTo(S.mouse.x, S.mouse.y - 15); ctx.lineTo(S.mouse.x, S.mouse.y - 5);
      ctx.moveTo(S.mouse.x, S.mouse.y + 5); ctx.lineTo(S.mouse.x, S.mouse.y + 15);
      ctx.stroke();
      var m = toScreen(1 - p.side, p.px, p.py);
      ctx.fillStyle = 'rgba(255,215,106,0.9)';
      ctx.beginPath(); ctx.arc(m.x, m.y, 5.4, 0, 6.2832); ctx.fill();
      ctx.strokeStyle = 'rgba(255,215,106,0.65)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(m.x, m.y, 13, 0, 6.2832); ctx.stroke();
    }
  }

  function drawMagnifier() {
    var held = S.mouse.down && performance.now() - S.mouse.downAt > 380;
    if (S.screen !== 'play' || (!held && !S.lensKey)) return;
    var cx = S.lensKey && S.cursor.shown ? LEFT_X + S.cursor.x : S.mouse.x;
    var cy = S.lensKey && S.cursor.shown ? PANEL_Y + S.cursor.y : S.mouse.y;
    if (!panelAt(cx, cy)) return;
    var sctx = snapshot.getContext('2d');
    sctx.drawImage(canvas, 0, 0);
    var R = 112, zoom = 1.9, src = R / zoom;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.clip();
    ctx.drawImage(snapshot, cx - src, cy - src, src * 2, src * 2, cx - R, cy - R, R * 2, R * 2);
    ctx.restore();
    ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.2832); ctx.stroke();
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + R * 0.72, cy + R * 0.72);
    ctx.lineTo(cx + R * 1.08, cy + R * 1.08);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.arc(cx, cy, 3.4, 0, 6.2832); ctx.fill();
  }

  function draw() {
    S.buttons = [];
    var bg = ctx.createLinearGradient(0, 0, 0, 800);
    bg.addColorStop(0, '#2e1d57'); bg.addColorStop(1, '#1a1132');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 800);

    if (S.screen === 'menu') { window.TPHud.drawMenu(ctx, S); return; }

    window.TPHud.drawHeader(ctx, S);
    var shake = S.t < S.shakeUntil ? Math.sin(S.t * 70) * 7 : 0;
    window.TPHud.panelFrame(ctx, LEFT_X, PANEL_Y, 'ORIGINAL');
    window.TPHud.panelFrame(ctx, RIGHT_X, PANEL_Y, 'THE TWIN');
    window.TPRender.paintPanel(ctx, S.scene, S.scene.elements, LEFT_X + shake, PANEL_Y, S.t);
    window.TPRender.paintPanel(ctx, S.scene, S.rightElements, RIGHT_X - shake, PANEL_Y, S.t);
    window.TPHud.panelLabel(ctx, LEFT_X, PANEL_Y, 'ORIGINAL');
    window.TPHud.panelLabel(ctx, RIGHT_X, PANEL_Y, 'THE TWIN');
    drawMarkers();
    drawCursorAndMirror();
    window.TPEffects.draw(ctx);
    drawMagnifier();
    window.TPHud.drawFooter(ctx, S);
    if (S.screen === 'win') window.TPHud.drawWin(ctx, S);
    else if (S.screen === 'lose') window.TPHud.drawLose(ctx, S);
    else if (S.screen === 'pause') window.TPHud.drawPause(ctx, S);
  }

  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    S.t += dt;
    if (S.screen === 'play') {
      if (S.hintCooldown > 0) S.hintCooldown -= dt;
      if (S.mode.time) {
        S.timeLeft -= dt;
        var sec = Math.ceil(S.timeLeft);
        if (sec <= 10 && sec >= 1 && sec !== S.lastTickSecond) { S.lastTickSecond = sec; window.TPAudio.tick(); }
        if (S.timeLeft <= 0) { S.timeLeft = 0; loseLevel(); }
      }
    }
    window.TPEffects.update(dt);
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Screenshot / play-test hooks: ?shot=cover|menu|hint|win sets up a state.
  var shot = null;
  try { shot = new URLSearchParams(location.search).get('shot'); } catch (e) { shot = null; }
  if (shot === 'cover' || shot === 'win') {
    S.modeId = 'classic'; startLevel(0);
    var n = shot === 'win' ? S.diffs.length : 3;
    for (var i = 0; i < n; i++) { S.found[S.diffs[i].id] = true; S.foundAt[S.diffs[i].id] = -1; }
    S.foundCount = n; S.combo = 3; S.bestCombo = 3; S.score = 450; S.timeLeft = 57;
    S.mouse.x = LEFT_X + 430; S.mouse.y = PANEL_Y + 300; S.mouse.inside = true;
    if (shot === 'win') { S.screen = 'win'; S.stars = 3; S.score = 980; }
  } else if (shot === 'hint') {
    S.modeId = 'classic'; startLevel(2);
    S.found[S.diffs[0].id] = true; S.foundAt[S.diffs[0].id] = -1; S.foundCount = 1;
    S.score = 100; S.timeLeft = 71; S.hintsLeft = 2;
    S.hintTarget = S.diffs[3]; S.hintUntil = 1e9;
    S.mouse.x = LEFT_X + S.diffs[3].x; S.mouse.y = PANEL_Y + S.diffs[3].y; S.mouse.inside = true;
    S.lensKey = false;
  }
  window.TPGame = { state: S, startLevel: startLevel, markAt: markAt, action: action };
})();

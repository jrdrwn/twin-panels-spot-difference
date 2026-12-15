// Twin Panels — HUD, menus and end screens. Buttons are rebuilt every frame
// into state.buttons so input.js can hit-test exactly what was drawn.
(function () {
  'use strict';
  var rr = window.TPRender.rr;
  function chip(ctx, x, y, w, h, fill) {
    ctx.fillStyle = fill || 'rgba(38,24,68,0.88)';
    rr(ctx, x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(255,233,196,0.35)'; ctx.lineWidth = 2; rr(ctx, x, y, w, h, 14); ctx.stroke();
  }
  function button(ctx, S, x, y, w, h, label, action, opts) {
    opts = opts || {};
    var hover = S.mouse.x >= x && S.mouse.x <= x + w && S.mouse.y >= y && S.mouse.y <= y + h;
    ctx.fillStyle = opts.disabled ? 'rgba(70,58,96,0.7)' : hover ? (opts.hot || '#e8a33c') : (opts.fill || '#5a3d8a');
    rr(ctx, x, y, w, h, 13); ctx.fill();
    ctx.strokeStyle = 'rgba(255,233,196,0.55)'; ctx.lineWidth = 2; rr(ctx, x, y, w, h, 13); ctx.stroke();
    ctx.fillStyle = opts.disabled ? '#a99cc4' : '#fff6e0';
    ctx.font = 'bold ' + (opts.font || 21) + 'px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + h / 2 + 1);
    ctx.textBaseline = 'alphabetic';
    if (!opts.disabled) S.buttons.push({ x: x, y: y, w: w, h: h, action: action });
  }
  function text(ctx, str, x, y, font, color, align) {
    ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align || 'left';
    ctx.fillText(str, x, y);
  }

  function drawHeader(ctx, S) {
    text(ctx, 'TWIN PANELS', 38, 44, 'bold 30px Georgia, serif', '#ffd76a');
    text(ctx, 'spot the difference', 40, 68, 'italic 17px Georgia, serif', '#c9b8ec');
    text(ctx, S.scene.name, 640, 42, 'bold 32px Georgia, serif', '#fff6e0', 'center');
    text(ctx, 'Level ' + (S.level + 1) + ' · ' + S.modeName + ' · ' + S.scene.sub, 640, 68, '17px Georgia, serif', '#c9b8ec', 'center');

    // Remaining counter — the number the whole game is about.
    var left = S.diffs.length - S.foundCount;
    chip(ctx, 1010, 14, 232, 62, left <= 2 ? 'rgba(122,42,58,0.92)' : 'rgba(38,24,68,0.88)');
    text(ctx, left + (left === 1 ? ' LEFT' : ' LEFT'), 1126, 58, 'bold 36px Georgia, serif', '#ffe9a8', 'center');

    // Timer bar, pulsing red when low.
    var frac = S.mode.time ? Math.max(0, S.timeLeft / S.mode.time) : 1;
    ctx.fillStyle = 'rgba(20,12,40,0.85)'; rr(ctx, 36, 86, 1208, 20, 10); ctx.fill();
    var low = S.mode.time && S.timeLeft < 15;
    var pulse = low ? 0.65 + 0.35 * Math.sin(S.t * 9) : 1;
    ctx.globalAlpha = pulse;
    var grad = ctx.createLinearGradient(36, 0, 1244, 0);
    if (low) { grad.addColorStop(0, '#ff5a5a'); grad.addColorStop(1, '#ff9a5e'); }
    else { grad.addColorStop(0, '#57d9a3'); grad.addColorStop(0.6, '#ffd76a'); grad.addColorStop(1, '#ff9a5e'); }
    ctx.fillStyle = grad;
    if (frac > 0) { rr(ctx, 39, 89, Math.max(14, 1202 * frac), 14, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    var timeLabel = S.mode.time ? Math.ceil(S.timeLeft) + 's' : 'no timer';
    text(ctx, timeLabel, 640, 102, 'bold 16px Georgia, serif', '#241640', 'center');
  }

  function drawFooter(ctx, S) {
    // Progress pips.
    var n = S.diffs.length, startX = 640 - n * 21;
    for (var i = 0; i < n; i++) {
      ctx.fillStyle = i < S.foundCount ? '#57d9a3' : 'rgba(255,233,196,0.25)';
      ctx.beginPath(); ctx.arc(startX + i * 42 + 14, 716, 13, 0, 6.2832); ctx.fill();
      if (i < S.foundCount) text(ctx, '✓', startX + i * 42 + 14, 722, 'bold 16px Georgia, serif', '#173d2a', 'center');
    }
    chip(ctx, 36, 700, 210, 52);
    text(ctx, 'SCORE ' + S.score, 141, 734, 'bold 24px Georgia, serif', '#ffe9a8', 'center');
    if (S.combo >= 2) {
      chip(ctx, 258, 700, 150, 52, 'rgba(122,58,20,0.92)');
      text(ctx, 'COMBO ×' + S.combo, 333, 734, 'bold 22px Georgia, serif', '#ffd76a', 'center');
    }
    var hintLabel = 'HINT (' + S.hintsLeft + ')';
    button(ctx, S, 880, 700, 150, 52, hintLabel, 'hint', { disabled: S.hintsLeft <= 0 || S.hintCooldown > 0, fill: '#2e6e6e', hot: '#3f9e9e' });
    if (S.hintCooldown > 0) text(ctx, Math.ceil(S.hintCooldown) + 's', 955, 692, 'bold 15px Georgia, serif', '#a8ecdf', 'center');
    button(ctx, S, 1042, 700, 92, 52, S.screen === 'pause' ? '▶' : '❚❚', 'pause', { font: 20 });
    button(ctx, S, 1146, 700, 98, 52, S.muted ? 'MUTED' : 'SOUND', 'mute', { font: 17 });
    text(ctx, 'Click either panel · hold mouse or Z = magnifier · arrows + Enter · P pause · H hint', 640, 782, '16px Georgia, serif', '#a99cc4', 'center');
  }

  function panelFrame(ctx, x, y, label) {
    ctx.fillStyle = 'rgba(16,10,34,0.6)'; rr(ctx, x - 6, y - 6, 572, 572, 16); ctx.fill();
    ctx.strokeStyle = 'rgba(255,233,196,0.4)'; ctx.lineWidth = 2.5; rr(ctx, x - 6, y - 6, 572, 572, 16); ctx.stroke();
  }
  function panelLabel(ctx, x, y, label) {
    chip(ctx, x + 14, y + 12, 118, 34, 'rgba(24,14,48,0.72)');
    text(ctx, label, x + 73, y + 36, 'bold 18px Georgia, serif', '#ffe9c4', 'center');
  }

  function drawMenu(ctx, S) {
    var g = ctx.createLinearGradient(0, 0, 0, 800);
    g.addColorStop(0, '#2a1a52'); g.addColorStop(1, '#171126');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 800);
    text(ctx, 'TWIN PANELS', 640, 118, 'bold 84px Georgia, serif', '#ffd76a', 'center');
    text(ctx, 'Two cozy pictures. A handful of sneaky differences. One ticking clock.', 640, 162, 'italic 24px Georgia, serif', '#e8dcff', 'center');

    var modes = [
      { id: 'relaxed', name: 'RELAXED', desc: 'No timer · 5 differences', desc2: 'Tea optional, panic banned' },
      { id: 'classic', name: 'CLASSIC', desc: '90 seconds · 7 differences', desc2: 'The way grandma played it' },
      { id: 'blitz', name: 'BLITZ', desc: '45 seconds · 8 differences', desc2: 'Wrong clicks cost 5 seconds' }
    ];
    modes.forEach(function (m, i) {
      var x = 170 + i * 330, y = 206, w = 300, h = 132;
      var sel = S.modeId === m.id;
      chip(ctx, x, y, w, h, sel ? 'rgba(90,61,138,0.95)' : 'rgba(38,24,68,0.88)');
      if (sel) { ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 3.4; rr(ctx, x, y, w, h, 14); ctx.stroke(); }
      text(ctx, m.name, x + w / 2, y + 48, 'bold 34px Georgia, serif', sel ? '#ffd76a' : '#fff6e0', 'center');
      text(ctx, m.desc, x + w / 2, y + 82, '19px Georgia, serif', '#e8dcff', 'center');
      text(ctx, m.desc2, x + w / 2, y + 108, 'italic 16px Georgia, serif', '#a99cc4', 'center');
      S.buttons.push({ x: x, y: y, w: w, h: h, action: 'mode:' + m.id });
    });

    text(ctx, 'CHOOSE A SCENE', 640, 402, 'bold 22px Georgia, serif', '#c9b8ec', 'center');
    S.scenes.forEach(function (sc, i) {
      var x = 110 + i * 275, y = 428, w = 245, h = 168;
      ctx.save(); rr(ctx, x, y, w, h - 44, 12); ctx.clip();
      ctx.translate(x, y); ctx.scale((w) / 560, (h - 44) / 560);
      window.TPRender.paintPanel(ctx, sc, sc.elements, 0, 0, S.t);
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,233,196,0.45)'; ctx.lineWidth = 2.4; rr(ctx, x, y, w, h - 44, 12); ctx.stroke();
      text(ctx, sc.name, x + w / 2, y + h - 14, 'bold 19px Georgia, serif', '#fff6e0', 'center');
      var best = S.best[i];
      if (best) text(ctx, 'best ' + best, x + w / 2, y + h + 12, '15px Georgia, serif', '#ffd76a', 'center');
      S.buttons.push({ x: x, y: y, w: w, h: h, action: 'level:' + i });
    });

    button(ctx, S, 490, 656, 300, 64, '▶  PLAY', 'play', { fill: '#c94f6d', hot: '#e86a8a', font: 28 });
    text(ctx, 'Click a difference on either panel · hold mouse / Z for the magnifier · H for a hint', 640, 762, '17px Georgia, serif', '#a99cc4', 'center');
  }

  function overlay(ctx, title, titleColor) {
    ctx.fillStyle = 'rgba(14,8,30,0.62)'; ctx.fillRect(0, 0, 1280, 800);
    chip(ctx, 390, 196, 500, 408, 'rgba(38,24,68,0.96)');
    ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 3; rr(ctx, 390, 196, 500, 408, 18); ctx.stroke();
    text(ctx, title, 640, 268, 'bold 46px Georgia, serif', titleColor || '#ffd76a', 'center');
  }
  function stars(ctx, n, y) {
    for (var i = 0; i < 3; i++) {
      var x = 640 + (i - 1) * 86;
      ctx.font = '64px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillStyle = i < n ? '#ffd76a' : 'rgba(255,233,196,0.22)';
      ctx.fillText('★', x, y);
    }
  }

  function drawWin(ctx, S) {
    overlay(ctx, 'ALL FOUND!');
    stars(ctx, S.stars, 352);
    var rows = [
      ['Differences', S.foundCount + ' / ' + S.diffs.length],
      ['Time left', S.mode.time ? Math.ceil(S.timeLeft) + 's' : '—'],
      ['Mistakes', String(S.mistakes)],
      ['Best combo', '×' + Math.max(1, S.bestCombo)],
      ['Score', String(S.score)]
    ];
    rows.forEach(function (r, i) {
      text(ctx, r[0], 470, 404 + i * 34, '21px Georgia, serif', '#c9b8ec');
      text(ctx, r[1], 810, 404 + i * 34, 'bold 21px Georgia, serif', '#fff6e0', 'right');
    });
    button(ctx, S, 430, 584, 190, 56, 'NEXT ▶', 'next', { fill: '#c94f6d', hot: '#e86a8a' });
    button(ctx, S, 640, 584, 110, 56, 'REPLAY', 'replay', { font: 18 });
    button(ctx, S, 766, 584, 94, 56, 'MENU', 'menu', { font: 18 });
  }
  function drawLose(ctx, S) {
    overlay(ctx, "TIME'S UP", '#ff9a8a');
    text(ctx, (S.diffs.length - S.foundCount) + ' difference(s) got away — circled in red.', 640, 318, '21px Georgia, serif', '#e8dcff', 'center');
    text(ctx, 'Score ' + S.score + ' · found ' + S.foundCount + ' of ' + S.diffs.length, 640, 366, 'bold 26px Georgia, serif', '#ffe9a8', 'center');
    text(ctx, 'The cat saw them all. The cat says nothing.', 640, 412, 'italic 19px Georgia, serif', '#a99cc4', 'center');
    button(ctx, S, 470, 470, 160, 56, 'RETRY', 'replay', { fill: '#c94f6d', hot: '#e86a8a' });
    button(ctx, S, 650, 470, 160, 56, 'MENU', 'menu');
  }
  function drawPause(ctx, S) {
    overlay(ctx, 'PAUSED');
    text(ctx, 'The differences wait. They are good at that.', 640, 330, 'italic 20px Georgia, serif', '#e8dcff', 'center');
    button(ctx, S, 530, 392, 220, 58, '▶ RESUME', 'pause', { fill: '#2e8b6e', hot: '#3f9e7e' });
    button(ctx, S, 530, 466, 220, 58, 'RESTART', 'replay');
    button(ctx, S, 530, 540, 220, 58, 'MENU', 'menu');
  }

  window.TPHud = {
    drawHeader: drawHeader, drawFooter: drawFooter, panelFrame: panelFrame, panelLabel: panelLabel,
    drawMenu: drawMenu, drawWin: drawWin, drawLose: drawLose, drawPause: drawPause
  };
})();

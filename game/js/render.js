// Twin Panels — canvas painting: scene backgrounds, identical ambient motion
// on both panels (twinkling stars, steam, shimmer, snow), and one painter per
// element type. Everything is vector shapes; there are no image assets.
(function () {
  'use strict';
  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function circ(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); }
  function ell(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.2832); }
  function tri(ctx, x1, y1, x2, y2, x3, y3) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); }
  function glow(ctx, x, y, r, color) {
    var g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = g; circ(ctx, x, y, r); ctx.fill();
  }
  // Deterministic pseudo-random so ambient motion matches on both panels.
  function seeded(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  function paintBackground(ctx, scene, t) {
    var W = 560, H = 560;
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, scene.sky[0]); g.addColorStop(0.55, scene.sky[1]); g.addColorStop(1, scene.sky[2]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    if (scene.bg === 'market' || scene.bg === 'cabin') {
      for (var i = 0; i < 70; i++) {
        var sx = seeded(i) * W, sy = seeded(i + 100) * 240;
        ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * 1.4 + i));
        ctx.fillStyle = '#fff6d8'; circ(ctx, sx, sy, 1.4 + seeded(i + 200) * 1.6); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (scene.bg === 'market') {
      ctx.fillStyle = 'rgba(20,16,48,0.55)';
      [0, 90, 210, 330, 450].forEach(function (x, i) { ctx.fillRect(x, 120 + (i % 2) * 26, 96, 340); });
      ctx.strokeStyle = 'rgba(255,233,196,0.5)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 66); ctx.quadraticCurveTo(280, 118, 560, 60); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 128); ctx.quadraticCurveTo(280, 176, 560, 122); ctx.stroke();
      for (var b = 0; b < 16; b++) {
        var bx = 18 + b * 34, by = 74 + Math.sin(b / 15 * Math.PI) * 26;
        ctx.fillStyle = ['#ffd76a', '#ff8fb2', '#6fd3c9', '#ffb84d'][b % 4];
        circ(ctx, bx, by, 4.4); ctx.fill();
      }
    }
    if (scene.bg === 'harbor') {
      ctx.fillStyle = 'rgba(58,42,96,0.5)';
      tri(ctx, 0, 356, 150, 240, 300, 356); ctx.fill();
      tri(ctx, 240, 356, 400, 262, 560, 356); ctx.fill();
      ctx.fillStyle = '#3a2f4a'; ctx.fillRect(0, 336, 560, 26);
      ctx.fillStyle = 'rgba(255,233,196,0.25)';
      for (var p = 0; p < 14; p++) ctx.fillRect(10 + p * 40, 338, 4, 22);
    }
    if (scene.bg === 'greenhouse') {
      ctx.strokeStyle = 'rgba(90,140,110,0.55)'; ctx.lineWidth = 5;
      for (var a = 0; a <= 4; a++) { ctx.beginPath(); ctx.arc(280, 470, 120 + a * 78, Math.PI, 0); ctx.stroke(); }
      for (var v = -3; v <= 3; v++) { ctx.beginPath(); ctx.moveTo(280 + v * 78, 470); ctx.lineTo(280 + v * 40, 60); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,246,200,0.35)'; circ(ctx, 470, 84, 40); ctx.fill();
      for (var f = 0; f < 22; f++) {
        var fx = seeded(f + 300) * 540 + 10, fy = 120 + seeded(f + 400) * 340 + Math.sin(t * 0.9 + f) * 7;
        ctx.globalAlpha = 0.25 + 0.45 * Math.abs(Math.sin(t * 1.8 + f * 2));
        ctx.fillStyle = '#ffe9a8'; circ(ctx, fx, fy, 2.6); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (scene.bg === 'cabin') {
      ctx.fillStyle = '#4a3f74';
      tri(ctx, -20, 430, 130, 210, 280, 430); ctx.fill();
      tri(ctx, 300, 430, 450, 230, 580, 430); ctx.fill();
      ctx.fillStyle = '#eef2fa';
      tri(ctx, 96, 262, 130, 210, 164, 262); ctx.fill();
      tri(ctx, 418, 278, 450, 230, 482, 278); ctx.fill();
    }

    // Ground / water / floor.
    ctx.fillStyle = scene.ground; ctx.fillRect(0, scene.groundY, W, H - scene.groundY);
    if (scene.bg === 'harbor') {
      for (var s = 0; s < 34; s++) {
        var wx = seeded(s + 500) * 540 + 8, wy = 372 + seeded(s + 600) * 172;
        ctx.globalAlpha = 0.18 + 0.3 * Math.abs(Math.sin(t * 2 + s));
        ctx.strokeStyle = '#bfe0ff'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 16 + seeded(s) * 22, wy); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(255,190,120,0.35)';
      for (var r2 = 0; r2 < 9; r2++) ctx.fillRect(438 + Math.sin(t * 2.4 + r2) * 8, 372 + r2 * 20, 46 - r2 * 3, 4);
    }
    if (scene.bg === 'market') {
      ctx.fillStyle = 'rgba(255,190,120,0.14)';
      for (var q = 0; q < 7; q++) { ell(ctx, 60 + q * 76, 500 + (q % 2) * 26, 34, 8); ctx.fill(); }
    }
    if (scene.bg === 'greenhouse') {
      ctx.strokeStyle = 'rgba(60,40,20,0.4)'; ctx.lineWidth = 3;
      for (var pl = 0; pl < 6; pl++) { ctx.beginPath(); ctx.moveTo(0, 470 + pl * 17); ctx.lineTo(560, 470 + pl * 17); ctx.stroke(); }
    }
    if (scene.bg === 'cabin') {
      ctx.fillStyle = 'rgba(190,205,240,0.5)';
      for (var d = 0; d < 8; d++) { ell(ctx, 40 + d * 70, 472 + (d % 3) * 26, 42, 9); ctx.fill(); }
      for (var sn = 0; sn < 46; sn++) {
        var nx = (seeded(sn + 700) * 560 + t * 14) % 560;
        var ny = (seeded(sn + 800) * 560 + t * (26 + seeded(sn) * 30)) % 560;
        ctx.globalAlpha = 0.55 + seeded(sn + 900) * 0.45;
        ctx.fillStyle = '#ffffff'; circ(ctx, nx, ny, 1.8 + seeded(sn + 950) * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  function steam(ctx, x, y, t, seed) {
    ctx.strokeStyle = 'rgba(255,250,240,0.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (var i = 0; i < 3; i++) {
      var ph = (t * 0.5 + seed + i / 3) % 1;
      ctx.globalAlpha = 0.55 * (1 - ph);
      ctx.beginPath();
      ctx.moveTo(x + (i - 1) * 8, y - ph * 44);
      ctx.quadraticCurveTo(x + (i - 1) * 8 + 7, y - ph * 44 - 12, x + (i - 1) * 8, y - ph * 44 - 24);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  var painters = {
    moon: function (ctx, e) {
      glow(ctx, e.x + e.w / 2, e.y + e.h / 2, e.w * 1.15, 'rgba(255,233,176,0.5)');
      ctx.fillStyle = e.c; circ(ctx, e.x + e.w / 2, e.y + e.h / 2, e.w / 2); ctx.fill();
      ctx.fillStyle = 'rgba(210,180,110,0.55)';
      circ(ctx, e.x + e.w * 0.38, e.y + e.h * 0.4, e.w * 0.1); ctx.fill();
      circ(ctx, e.x + e.w * 0.62, e.y + e.h * 0.62, e.w * 0.08); ctx.fill();
    },
    sun: function (ctx, e) {
      glow(ctx, e.x + e.w / 2, e.y + e.h / 2, e.w * 1.35, 'rgba(255,190,110,0.65)');
      var g = ctx.createLinearGradient(0, e.y, 0, e.y + e.h);
      g.addColorStop(0, e.c); g.addColorStop(1, e.c2);
      ctx.fillStyle = g; circ(ctx, e.x + e.w / 2, e.y + e.h / 2, e.w / 2); ctx.fill();
    },
    star: function (ctx, e) {
      glow(ctx, e.x + e.w / 2, e.y + e.h / 2, e.w * 1.2, 'rgba(255,215,106,0.6)');
      ctx.fillStyle = e.c; ctx.beginPath();
      for (var i = 0; i < 10; i++) {
        var a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? e.w * 0.22 : e.w * 0.5;
        var px = e.x + e.w / 2 + Math.cos(a) * rad, py = e.y + e.h / 2 + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
    },
    lantern: function (ctx, e, t) {
      glow(ctx, e.x + e.w / 2, e.y + e.h / 2, e.w * 1.5, 'rgba(255,205,120,0.45)');
      ctx.strokeStyle = 'rgba(40,26,60,0.8)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(e.x + e.w / 2, e.y - 14); ctx.lineTo(e.x + e.w / 2, e.y + 4); ctx.stroke();
      var sway = Math.sin(t * 1.3 + e.x) * 1.6;
      ctx.save(); ctx.translate(sway, 0);
      ctx.fillStyle = e.c; ell(ctx, e.x + e.w / 2, e.y + e.h / 2, e.w / 2, e.h / 2); ctx.fill();
      ctx.strokeStyle = 'rgba(90,30,30,0.35)'; ctx.lineWidth = 1.6;
      for (var i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(e.x + e.w / 2, e.y + e.h / 2, Math.abs(i) * e.w / 5.4 + 2, e.h / 2, 0, 0, 6.2832); ctx.stroke(); }
      ctx.fillStyle = e.c2; ell(ctx, e.x + e.w / 2, e.y + e.h / 2, e.w * 0.2, e.h * 0.3); ctx.fill();
      ctx.fillStyle = '#7a4a2a'; ctx.fillRect(e.x + e.w * 0.32, e.y - 2, e.w * 0.36, 6);
      ctx.fillRect(e.x + e.w * 0.32, e.y + e.h - 4, e.w * 0.36, 6);
      ctx.strokeStyle = e.c; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(e.x + e.w / 2, e.y + e.h + 2); ctx.lineTo(e.x + e.w / 2, e.y + e.h + 14); ctx.stroke();
      ctx.restore();
    },
    awning: function (ctx, e) {
      var n = e.stripes || 6, sw = e.w / n;
      for (var i = 0; i < n; i++) { ctx.fillStyle = i % 2 ? e.c2 : e.c; ctx.fillRect(e.x + i * sw, e.y, sw + 1, e.h - 12); }
      for (var s = 0; s < n; s++) { ctx.fillStyle = s % 2 ? e.c2 : e.c; ctx.beginPath(); ctx.arc(e.x + s * sw + sw / 2, e.y + e.h - 12, sw / 2, 0, Math.PI); ctx.fill(); }
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(e.x, e.y, e.w, 7);
    },
    stall: function (ctx, e) {
      ctx.fillStyle = e.c; rr(ctx, e.x, e.y, e.w, e.h, 8); ctx.fill();
      var warm = ctx.createLinearGradient(0, e.y + 40, 0, e.y + e.h - 40);
      warm.addColorStop(0, '#ffe3b0'); warm.addColorStop(1, '#f2b879');
      ctx.fillStyle = warm; rr(ctx, e.x + 10, e.y + 46, e.w - 20, e.h - 96, 6); ctx.fill();
      ctx.strokeStyle = 'rgba(122,74,42,0.55)'; ctx.lineWidth = 4;
      [0.42, 0.66].forEach(function (f) {
        ctx.beginPath(); ctx.moveTo(e.x + 14, e.y + e.h * f); ctx.lineTo(e.x + e.w - 14, e.y + e.h * f); ctx.stroke();
      });
      var goods = ['#c94f6d', '#2e8b8b', '#e8b84b', '#8a5aa8', '#57b877', '#ff8a5e'];
      for (var gi = 0; gi < 6; gi++) {
        ctx.fillStyle = goods[(gi + Math.round(e.x / 60)) % goods.length];
        var gx = e.x + 22 + gi * (e.w - 44) / 5;
        rr(ctx, gx - 8, e.y + e.h * 0.42 - 24, 16, 24, 5); ctx.fill();
        circ(ctx, gx, e.y + e.h * 0.66 - 10, 9); ctx.fill();
      }
      glow(ctx, e.x + e.w / 2, e.y + 66, 54, 'rgba(255,220,150,0.5)');
      ctx.fillStyle = e.c2; ctx.fillRect(e.x - 4, e.y + e.h - 52, e.w + 8, 16);
      ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(e.x + 8, e.y + e.h - 36, e.w - 16, 36);
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(e.x + 6, e.y); ctx.lineTo(e.x + 6, e.y + e.h); ctx.moveTo(e.x + e.w - 6, e.y); ctx.lineTo(e.x + e.w - 6, e.y + e.h); ctx.stroke();
    },
    sign: function (ctx, e) {
      ctx.fillStyle = e.c; rr(ctx, e.x, e.y, e.w, e.h, 7); ctx.fill();
      ctx.strokeStyle = e.c2; ctx.lineWidth = 3; rr(ctx, e.x + 3, e.y + 3, e.w - 6, e.h - 6, 5); ctx.stroke();
      ctx.fillStyle = e.c2; ctx.font = 'bold ' + Math.round(e.h * 0.72) + 'px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(e.glyph || '店', e.x + e.w / 2, e.y + e.h / 2 + 1);
      ctx.textBaseline = 'alphabetic';
    },
    jar: function (ctx, e) {
      ctx.fillStyle = e.c; rr(ctx, e.x, e.y + e.h * 0.18, e.w, e.h * 0.82, e.w * 0.32); ctx.fill();
      ctx.fillStyle = e.c2; rr(ctx, e.x + e.w * 0.18, e.y, e.w * 0.64, e.h * 0.24, 4); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; rr(ctx, e.x + e.w * 0.16, e.y + e.h * 0.34, e.w * 0.2, e.h * 0.44, 5); ctx.fill();
    },
    bowl: function (ctx, e, t) {
      steam(ctx, e.x + e.w / 2, e.y - 2, t, e.x / 97);
      ctx.fillStyle = e.c; ctx.beginPath(); ctx.arc(e.x + e.w / 2, e.y, e.w / 2, 0, Math.PI); ctx.fill();
      ctx.fillStyle = '#f7c873'; ell(ctx, e.x + e.w / 2, e.y, e.w / 2, 6); ctx.fill();
      ctx.strokeStyle = e.c2; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.arc(e.x + e.w / 2, e.y + 2, e.w * 0.36, 0.25, Math.PI - 0.25); ctx.stroke();
    },
    teapot: function (ctx, e, t) {
      steam(ctx, e.x + e.w * 0.24, e.y - 4, t, 0.4);
      ctx.fillStyle = e.c; ell(ctx, e.x + e.w / 2, e.y + e.h * 0.58, e.w / 2, e.h * 0.42); ctx.fill();
      tri(ctx, e.x + 2, e.y + e.h * 0.5, e.x - 12, e.y + e.h * 0.28, e.x + 12, e.y + e.h * 0.66); ctx.fill();
      ctx.strokeStyle = e.c; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(e.x + e.w + 2, e.y + e.h * 0.55, e.h * 0.26, -1.2, 1.2); ctx.stroke();
      ctx.fillStyle = e.c2; circ(ctx, e.x + e.w / 2, e.y + e.h * 0.2, 6); ctx.fill();
    },
    fruitpile: function (ctx, e) {
      ctx.fillStyle = '#7a4a2a'; rr(ctx, e.x, e.y + e.h * 0.55, e.w, e.h * 0.45, 5); ctx.fill();
      var pos = [[0.2, 0.42], [0.42, 0.3], [0.64, 0.42], [0.84, 0.34], [0.32, 0.52], [0.56, 0.5], [0.76, 0.54]];
      for (var i = 0; i < pos.length; i++) {
        ctx.fillStyle = i % 2 ? e.c2 : e.c;
        circ(ctx, e.x + pos[i][0] * e.w, e.y + pos[i][1] * e.h, e.w * 0.15); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        circ(ctx, e.x + pos[i][0] * e.w - 3, e.y + pos[i][1] * e.h - 3, 3); ctx.fill();
      }
    },
    crate: function (ctx, e) {
      ctx.fillStyle = e.c; rr(ctx, e.x, e.y, e.w, e.h, 4); ctx.fill();
      ctx.strokeStyle = e.c2; ctx.lineWidth = 4; rr(ctx, e.x + 3, e.y + 3, e.w - 6, e.h - 6, 3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(e.x + 3, e.y + 3); ctx.lineTo(e.x + e.w - 3, e.y + e.h - 3);
      ctx.moveTo(e.x + e.w - 3, e.y + 3); ctx.lineTo(e.x + 3, e.y + e.h - 3); ctx.stroke();
    },
    barrel: function (ctx, e) {
      ctx.fillStyle = e.c; rr(ctx, e.x, e.y, e.w, e.h, e.w * 0.3); ctx.fill();
      ctx.fillStyle = e.c2;
      ctx.fillRect(e.x + 2, e.y + e.h * 0.2, e.w - 4, 6);
      ctx.fillRect(e.x + 2, e.y + e.h * 0.72, e.w - 4, 6);
      ell(ctx, e.x + e.w / 2, e.y + 5, e.w * 0.42, 6); ctx.fill();
    },
    plant: function (ctx, e) {
      ctx.fillStyle = e.c2;
      tri(ctx, e.x + 4, e.y + e.h * 0.55, e.x + e.w - 4, e.y + e.h * 0.55, e.x + e.w * 0.78, e.y + e.h);
      ctx.lineTo(e.x + e.w * 0.22, e.y + e.h); ctx.closePath(); ctx.fill();
      ctx.fillRect(e.x, e.y + e.h * 0.48, e.w, e.h * 0.12);
      ctx.strokeStyle = e.c; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (var i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.moveTo(e.x + e.w / 2, e.y + e.h * 0.52);
        ctx.quadraticCurveTo(e.x + e.w / 2 + i * e.w * 0.2, e.y + e.h * 0.24, e.x + e.w / 2 + i * e.w * 0.26, e.y + Math.abs(i) * 6);
        ctx.stroke();
        ctx.fillStyle = e.c; ell(ctx, e.x + e.w / 2 + i * e.w * 0.26, e.y + Math.abs(i) * 6, 8, 13); ctx.fill();
      }
    },
    flower: function (ctx, e) {
      painters.plant(ctx, { x: e.x, y: e.y + e.h * 0.22, w: e.w, h: e.h * 0.78, c: '#3f9e63', c2: e.c2 === '#ffd76a' ? '#c96a4a' : '#a8542f' });
      var heads = [[0.26, 0.16], [0.54, 0.06], [0.8, 0.18]];
      heads.forEach(function (p) {
        var hx = e.x + p[0] * e.w, hy = e.y + p[1] * e.h;
        ctx.fillStyle = e.c;
        for (var i = 0; i < 5; i++) { var a = i / 5 * 6.2832; circ(ctx, hx + Math.cos(a) * 8, hy + Math.sin(a) * 8, 7); ctx.fill(); }
        ctx.fillStyle = e.c2; circ(ctx, hx, hy, 5.4); ctx.fill();
      });
    },
    cat: function (ctx, e, t) {
      var bob = Math.sin(t * 2 + e.x) * 1.2;
      ctx.strokeStyle = e.c; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(e.x + e.w * 0.86, e.y + e.h * 0.72);
      ctx.quadraticCurveTo(e.x + e.w * 1.12, e.y + e.h * 0.4 + bob, e.x + e.w * 1.02, e.y + e.h * 0.12 + bob); ctx.stroke();
      ctx.fillStyle = e.c; ell(ctx, e.x + e.w * 0.44, e.y + e.h * 0.66, e.w * 0.42, e.h * 0.34); ctx.fill();
      circ(ctx, e.x + e.w * 0.22, e.y + e.h * 0.36 + bob * 0.4, e.w * 0.24); ctx.fill();
      tri(ctx, e.x + e.w * 0.04, e.y + e.h * 0.3, e.x + e.w * 0.1, e.y + e.h * 0.02, e.x + e.w * 0.26, e.y + e.h * 0.2); ctx.fill();
      tri(ctx, e.x + e.w * 0.28, e.y + e.h * 0.18, e.x + e.w * 0.42, e.y + e.h * 0.02, e.x + e.w * 0.44, e.y + e.h * 0.32); ctx.fill();
      ctx.fillStyle = e.c2; ell(ctx, e.x + e.w * 0.2, e.y + e.h * 0.46, e.w * 0.13, e.h * 0.16); ctx.fill();
      ctx.fillStyle = '#2a2438';
      circ(ctx, e.x + e.w * 0.15, e.y + e.h * 0.34, 2.6); ctx.fill();
      circ(ctx, e.x + e.w * 0.3, e.y + e.h * 0.34, 2.6); ctx.fill();
      ctx.fillStyle = '#ff8fb2'; tri(ctx, e.x + e.w * 0.19, e.y + e.h * 0.42, e.x + e.w * 0.26, e.y + e.h * 0.42, e.x + e.w * 0.225, e.y + e.h * 0.48); ctx.fill();
    },
    stool: function (ctx, e) {
      ctx.fillStyle = e.c; rr(ctx, e.x, e.y, e.w, 12, 5); ctx.fill();
      ctx.fillStyle = e.c2;
      ctx.fillRect(e.x + 5, e.y + 12, 7, e.h - 12); ctx.fillRect(e.x + e.w - 12, e.y + 12, 7, e.h - 12);
    },
    flag: function (ctx, e, t) {
      var wave = Math.sin(t * 3 + e.x) * 3;
      ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(e.x, e.y - 8); ctx.lineTo(e.x, e.y + e.h + 16); ctx.stroke();
      ctx.fillStyle = e.c; ctx.beginPath();
      ctx.moveTo(e.x, e.y); ctx.quadraticCurveTo(e.x + e.w * 0.55, e.y - 5 + wave, e.x + e.w, e.y + 4 + wave);
      ctx.quadraticCurveTo(e.x + e.w * 0.55, e.y + e.h * 0.6 + wave, e.x, e.y + e.h); ctx.closePath(); ctx.fill();
      ctx.fillStyle = e.c2; circ(ctx, e.x + e.w * 0.36, e.y + e.h * 0.44, e.h * 0.2); ctx.fill();
    },
    lamp: function (ctx, e) {
      glow(ctx, e.x + e.w / 2, e.y + 16, 52, 'rgba(255,225,160,0.55)');
      ctx.fillStyle = e.c2; ctx.fillRect(e.x + e.w / 2 - 3, e.y + 22, 6, e.h - 22);
      ctx.fillRect(e.x + 2, e.y + e.h - 8, e.w - 4, 8);
      ctx.fillStyle = e.c; rr(ctx, e.x + 3, e.y, e.w - 6, 30, 8); ctx.fill();
      ctx.fillStyle = e.c2; tri(ctx, e.x, e.y + 2, e.x + e.w, e.y + 2, e.x + e.w / 2, e.y - 12); ctx.fill();
    },
    lighthouse: function (ctx, e, t) {
      var beam = 0.16 + 0.1 * Math.sin(t * 0.9);
      ctx.fillStyle = 'rgba(255,240,180,' + beam + ')';
      tri(ctx, e.x + e.w / 2, e.y + 16, e.x + 330, e.y - 26, e.x + 330, e.y + 66); ctx.fill();
      for (var i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 ? e.c2 : e.c;
        var top = e.y + 30 + i * (e.h - 30) / 5, bot = e.y + 30 + (i + 1) * (e.h - 30) / 5;
        var inset = i * 2.2;
        ctx.beginPath(); ctx.moveTo(e.x + 8 + inset, top); ctx.lineTo(e.x + e.w - 8 - inset, top);
        ctx.lineTo(e.x + e.w - 6 - inset, bot); ctx.lineTo(e.x + 6 + inset, bot); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#3a2f4a'; rr(ctx, e.x + 4, e.y + 18, e.w - 8, 14, 4); ctx.fill();
      glow(ctx, e.x + e.w / 2, e.y + 12, 40, 'rgba(255,240,180,0.7)');
      ctx.fillStyle = '#ffe9a8'; rr(ctx, e.x + e.w * 0.3, e.y, e.w * 0.4, 20, 4); ctx.fill();
      ctx.fillStyle = '#c94f6d'; tri(ctx, e.x + e.w * 0.22, e.y + 1, e.x + e.w * 0.78, e.y + 1, e.x + e.w / 2, e.y - 16); ctx.fill();
    },
    house: function (ctx, e) {
      ctx.fillStyle = e.c; rr(ctx, e.x, e.y + e.h * 0.26, e.w, e.h * 0.74, 4); ctx.fill();
      ctx.fillStyle = e.c2; tri(ctx, e.x - 7, e.y + e.h * 0.3, e.x + e.w + 7, e.y + e.h * 0.3, e.x + e.w / 2, e.y); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(e.x + e.w * 0.62, e.y + e.h * 0.55, e.w * 0.24, e.h * 0.45);
    },
    window: function (ctx, e) {
      glow(ctx, e.x + e.w / 2, e.y + e.h / 2, e.w * 1.1, 'rgba(255,225,160,0.4)');
      ctx.fillStyle = e.c; rr(ctx, e.x, e.y, e.w, e.h, 4); ctx.fill();
      ctx.strokeStyle = e.c2; ctx.lineWidth = 3.4; rr(ctx, e.x + 1, e.y + 1, e.w - 2, e.h - 2, 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(e.x + e.w / 2, e.y); ctx.lineTo(e.x + e.w / 2, e.y + e.h);
      ctx.moveTo(e.x, e.y + e.h / 2); ctx.lineTo(e.x + e.w, e.y + e.h / 2); ctx.stroke();
    },
    boat: function (ctx, e, t) {
      var bob = Math.sin(t * 1.6 + e.x) * 2.4;
      ctx.save(); ctx.translate(0, bob);
      ctx.fillStyle = e.c; ctx.beginPath();
      ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + e.w, e.y);
      ctx.quadraticCurveTo(e.x + e.w * 0.88, e.y + e.h * 0.72, e.x + e.w * 0.66, e.y + e.h * 0.8);
      ctx.lineTo(e.x + e.w * 0.3, e.y + e.h * 0.8);
      ctx.quadraticCurveTo(e.x + e.w * 0.1, e.y + e.h * 0.66, e.x, e.y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = e.c2; ctx.fillRect(e.x + 4, e.y - 5, e.w - 8, 9);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (var i = 0; i < 3; i++) { circ(ctx, e.x + e.w * (0.3 + i * 0.2), e.y + e.h * 0.42, 6); ctx.fill(); }
      ctx.restore();
      ctx.strokeStyle = 'rgba(200,230,255,0.5)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(e.x + e.w / 2, e.y + e.h * 0.88, e.w * 0.52, 7, 0, 0, 6.2832); ctx.stroke();
    },
    sail: function (ctx, e, t) {
      var bob = Math.sin(t * 1.6 + e.x - 38) * 2.4;
      ctx.save(); ctx.translate(0, bob);
      ctx.strokeStyle = '#6e4a2a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(e.x + e.w * 0.32, e.y + e.h); ctx.lineTo(e.x + e.w * 0.32, e.y - 6); ctx.stroke();
      ctx.fillStyle = e.c; tri(ctx, e.x + e.w * 0.38, e.y, e.x + e.w * 0.38, e.y + e.h * 0.94, e.x + e.w, e.y + e.h * 0.94); ctx.fill();
      ctx.fillStyle = e.c2; tri(ctx, e.x + e.w * 0.26, e.y + e.h * 0.14, e.x + e.w * 0.26, e.y + e.h * 0.94, e.x, e.y + e.h * 0.94); ctx.fill();
      ctx.restore();
    },
    buoy: function (ctx, e, t) {
      var bob = Math.sin(t * 2 + e.x) * 3;
      ctx.save(); ctx.translate(0, bob);
      ctx.fillStyle = e.c; tri(ctx, e.x, e.y + e.h, e.x + e.w, e.y + e.h, e.x + e.w / 2, e.y + 8); ctx.fill();
      ctx.fillStyle = e.c2; ctx.fillRect(e.x + e.w * 0.24, e.y + e.h * 0.52, e.w * 0.52, e.h * 0.2);
      ctx.fillStyle = '#ffe9a8'; circ(ctx, e.x + e.w / 2, e.y + 6, 6); ctx.fill();
      ctx.restore();
    },
    gull: function (ctx, e, t) {
      var flap = Math.sin(t * 5 + e.x) * e.h * 0.34;
      ctx.strokeStyle = e.c; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(e.x, e.y + e.h * 0.5 + flap);
      ctx.quadraticCurveTo(e.x + e.w * 0.28, e.y, e.x + e.w / 2, e.y + e.h * 0.48);
      ctx.quadraticCurveTo(e.x + e.w * 0.72, e.y, e.x + e.w, e.y + e.h * 0.5 + flap);
      ctx.stroke();
      ctx.fillStyle = e.c; ell(ctx, e.x + e.w / 2, e.y + e.h * 0.56, e.w * 0.16, e.h * 0.24); ctx.fill();
      ctx.fillStyle = '#ffb84d'; tri(ctx, e.x + e.w * 0.62, e.y + e.h * 0.5, e.x + e.w * 0.78, e.y + e.h * 0.58, e.x + e.w * 0.62, e.y + e.h * 0.64); ctx.fill();
    },
    rope: function (ctx, e) {
      ctx.strokeStyle = e.c; ctx.lineWidth = 6;
      for (var i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(e.x + e.w / 2, e.y + e.h / 2, e.w / 2 - i * 7, e.h / 2 - i * 4, 0, 0, 6.2832); ctx.stroke(); }
      ctx.strokeStyle = e.c2; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(e.x + e.w / 2, e.y + e.h / 2, e.w / 2 - 3, e.h / 2 - 2, 0, 0, 6.2832); ctx.stroke();
    },
    anchor: function (ctx, e) {
      ctx.strokeStyle = e.c; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(e.x + e.w / 2, e.y + 9, 8, 0, 6.2832); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(e.x + e.w / 2, e.y + 16); ctx.lineTo(e.x + e.w / 2, e.y + e.h - 8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(e.x + 6, e.y + 24); ctx.lineTo(e.x + e.w - 6, e.y + 24); ctx.stroke();
      ctx.beginPath(); ctx.arc(e.x + e.w / 2, e.y + e.h * 0.52, e.w * 0.44, 0.25, Math.PI - 0.25); ctx.stroke();
      ctx.fillStyle = e.c2;
      tri(ctx, e.x, e.y + e.h * 0.62, e.x + 14, e.y + e.h * 0.56, e.x + 8, e.y + e.h * 0.8); ctx.fill();
      tri(ctx, e.x + e.w, e.y + e.h * 0.62, e.x + e.w - 14, e.y + e.h * 0.56, e.x + e.w - 8, e.y + e.h * 0.8); ctx.fill();
    },
    hangplant: function (ctx, e, t) {
      var sway = Math.sin(t * 1.1 + e.x) * 3;
      ctx.strokeStyle = '#6e5238'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(e.x + e.w / 2, e.y - 30); ctx.lineTo(e.x + e.w / 2 + sway, e.y + 22); ctx.stroke();
      ctx.save(); ctx.translate(sway, 0);
      ctx.fillStyle = e.c2; ctx.beginPath(); ctx.arc(e.x + e.w / 2, e.y + 22, e.w / 2, 0, Math.PI); ctx.fill();
      ctx.strokeStyle = e.c; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (var i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.moveTo(e.x + e.w / 2 + i * 7, e.y + 26);
        ctx.quadraticCurveTo(e.x + e.w / 2 + i * e.w * 0.3, e.y + e.h * 0.6, e.x + e.w / 2 + i * e.w * 0.24, e.y + e.h - Math.abs(i) * 9);
        ctx.stroke();
        ctx.fillStyle = e.c; circ(ctx, e.x + e.w / 2 + i * e.w * 0.24, e.y + e.h - Math.abs(i) * 9, 6.4); ctx.fill();
      }
      ctx.restore();
    },
    shelf: function (ctx, e) {
      ctx.fillStyle = e.c; rr(ctx, e.x, e.y, e.w, e.h, 4); ctx.fill();
      ctx.fillStyle = e.c2;
      tri(ctx, e.x + 14, e.y + e.h, e.x + 40, e.y + e.h, e.x + 14, e.y + e.h + 24); ctx.fill();
      tri(ctx, e.x + e.w - 40, e.y + e.h, e.x + e.w - 14, e.y + e.h, e.x + e.w - 14, e.y + e.h + 24); ctx.fill();
    },
    cactus: function (ctx, e) {
      ctx.fillStyle = '#c96a4a'; tri(ctx, e.x + 6, e.y + e.h * 0.74, e.x + e.w - 6, e.y + e.h * 0.74, e.x + e.w * 0.8, e.y + e.h);
      ctx.lineTo(e.x + e.w * 0.2, e.y + e.h); ctx.closePath(); ctx.fill();
      ctx.fillStyle = e.c;
      rr(ctx, e.x + e.w * 0.36, e.y, e.w * 0.28, e.h * 0.78, e.w * 0.14); ctx.fill();
      rr(ctx, e.x + e.w * 0.08, e.y + e.h * 0.3, e.w * 0.2, e.h * 0.3, 9); ctx.fill();
      rr(ctx, e.x + e.w * 0.08, e.y + e.h * 0.52, e.w * 0.34, e.h * 0.13, 7); ctx.fill();
      rr(ctx, e.x + e.w * 0.72, e.y + e.h * 0.2, e.w * 0.2, e.h * 0.3, 9); ctx.fill();
      rr(ctx, e.x + e.w * 0.58, e.y + e.h * 0.42, e.w * 0.34, e.h * 0.13, 7); ctx.fill();
      ctx.fillStyle = e.c2;
      for (var i = 0; i < 5; i++) { circ(ctx, e.x + e.w / 2 + (i % 2 ? 6 : -6), e.y + 14 + i * e.h * 0.13, 2.4); ctx.fill(); }
      ctx.fillStyle = '#ff8fb2'; circ(ctx, e.x + e.w / 2, e.y - 2, 7); ctx.fill();
    },
    tree: function (ctx, e) {
      ctx.fillStyle = e.c2; rr(ctx, e.x + e.w * 0.44, e.y + e.h * 0.52, e.w * 0.13, e.h * 0.48, 5); ctx.fill();
      ctx.fillStyle = e.c;
      circ(ctx, e.x + e.w / 2, e.y + e.h * 0.3, e.w * 0.42); ctx.fill();
      circ(ctx, e.x + e.w * 0.24, e.y + e.h * 0.46, e.w * 0.3); ctx.fill();
      circ(ctx, e.x + e.w * 0.76, e.y + e.h * 0.46, e.w * 0.3); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      circ(ctx, e.x + e.w * 0.38, e.y + e.h * 0.2, e.w * 0.17); ctx.fill();
      ctx.fillStyle = '#ff8a5e';
      [[0.3, 0.36], [0.62, 0.26], [0.74, 0.5], [0.44, 0.52]].forEach(function (p) { circ(ctx, e.x + p[0] * e.w, e.y + p[1] * e.h, 5.4); ctx.fill(); });
    },
    bench: function (ctx, e) {
      ctx.fillStyle = e.c;
      rr(ctx, e.x, e.y, e.w, 13, 5); ctx.fill();
      rr(ctx, e.x, e.y + 20, e.w, 13, 5); ctx.fill();
      rr(ctx, e.x - 4, e.y + 40, e.w + 8, 14, 5); ctx.fill();
      ctx.fillStyle = e.c2;
      ctx.fillRect(e.x + 12, e.y + 8, 9, e.h - 8); ctx.fillRect(e.x + e.w - 21, e.y + 8, 9, e.h - 8);
    },
    watercan: function (ctx, e) {
      ctx.fillStyle = e.c; rr(ctx, e.x + 14, e.y + 12, e.w - 24, e.h - 12, 9); ctx.fill();
      tri(ctx, e.x + 18, e.y + 26, e.x - 8, e.y + 6, e.x + 22, e.y + 42); ctx.fill();
      ctx.fillStyle = e.c2; circ(ctx, e.x - 8, e.y + 6, 8); ctx.fill();
      ctx.strokeStyle = e.c2; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(e.x + e.w - 12, e.y + 26, 15, -1.1, 1.2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.4)'; rr(ctx, e.x + 22, e.y + 20, 9, e.h - 30, 4); ctx.fill();
    },
    butterfly: function (ctx, e, t) {
      var flap = 0.45 + 0.55 * Math.abs(Math.sin(t * 9 + e.x));
      var bob = Math.sin(t * 2.2 + e.x) * 5;
      ctx.save(); ctx.translate(e.x + e.w / 2, e.y + e.h / 2 + bob);
      ctx.fillStyle = e.c;
      ell(ctx, -e.w * 0.26 * flap, -e.h * 0.16, e.w * 0.28 * flap, e.h * 0.3); ctx.fill();
      ell(ctx, e.w * 0.26 * flap, -e.h * 0.16, e.w * 0.28 * flap, e.h * 0.3); ctx.fill();
      ell(ctx, -e.w * 0.2 * flap, e.h * 0.24, e.w * 0.2 * flap, e.h * 0.22); ctx.fill();
      ell(ctx, e.w * 0.2 * flap, e.h * 0.24, e.w * 0.2 * flap, e.h * 0.22); ctx.fill();
      ctx.fillStyle = e.c2; ell(ctx, 0, 0, 4, e.h * 0.42); ctx.fill();
      ctx.strokeStyle = e.c2; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -e.h * 0.4); ctx.quadraticCurveTo(-9, -e.h * 0.7, -14, -e.h * 0.72);
      ctx.moveTo(0, -e.h * 0.4); ctx.quadraticCurveTo(9, -e.h * 0.7, 14, -e.h * 0.72); ctx.stroke();
      ctx.restore();
    },
    mushroom: function (ctx, e) {
      ctx.fillStyle = e.c2; rr(ctx, e.x + e.w * 0.34, e.y + e.h * 0.44, e.w * 0.32, e.h * 0.56, 7); ctx.fill();
      ctx.fillStyle = e.c; ctx.beginPath(); ctx.arc(e.x + e.w / 2, e.y + e.h * 0.48, e.w / 2, Math.PI, 0); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      circ(ctx, e.x + e.w * 0.32, e.y + e.h * 0.26, 4.6); ctx.fill();
      circ(ctx, e.x + e.w * 0.62, e.y + e.h * 0.16, 3.6); ctx.fill();
      circ(ctx, e.x + e.w * 0.72, e.y + e.h * 0.36, 3); ctx.fill();
    },
    pine: function (ctx, e) {
      ctx.fillStyle = e.c2; ctx.fillRect(e.x + e.w * 0.44, e.y + e.h * 0.86, e.w * 0.12, e.h * 0.14);
      ctx.fillStyle = e.c;
      for (var i = 0; i < 4; i++) {
        var w = e.w * (0.42 + i * 0.19), y = e.y + i * e.h * 0.21;
        tri(ctx, e.x + e.w / 2 - w / 2, y + e.h * 0.3, e.x + e.w / 2 + w / 2, y + e.h * 0.3, e.x + e.w / 2, y); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (var s = 0; s < 4; s++) { ell(ctx, e.x + e.w / 2, e.y + s * e.h * 0.21 + e.h * 0.1, e.w * (0.12 + s * 0.05), 5); ctx.fill(); }
    },
    cabin: function (ctx, e) {
      ctx.fillStyle = e.c; rr(ctx, e.x, e.y, e.w, e.h, 6); ctx.fill();
      ctx.strokeStyle = e.c2; ctx.lineWidth = 4;
      for (var i = 1; i < 7; i++) { ctx.beginPath(); ctx.moveTo(e.x + 4, e.y + i * e.h / 7); ctx.lineTo(e.x + e.w - 4, e.y + i * e.h / 7); ctx.stroke(); }
      ctx.fillStyle = '#6e4526'; ctx.fillRect(e.x - 10, e.y + e.h - 14, e.w + 20, 14);
    },
    roof: function (ctx, e) {
      ctx.fillStyle = e.c; tri(ctx, e.x, e.y + e.h, e.x + e.w, e.y + e.h, e.x + e.w / 2, e.y); ctx.fill();
      ctx.fillStyle = e.c2;
      tri(ctx, e.x + e.w * 0.3, e.y + e.h * 0.42, e.x + e.w * 0.7, e.y + e.h * 0.42, e.x + e.w / 2, e.y); ctx.fill();
      ctx.fillRect(e.x - 4, e.y + e.h - 9, e.w + 8, 9);
    },
    chimney: function (ctx, e, t) {
      steam(ctx, e.x + e.w / 2, e.y - 6, t, 0.15);
      ctx.fillStyle = e.c; rr(ctx, e.x, e.y, e.w, e.h, 4); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3;
      for (var i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(e.x + 3, e.y + i * e.h / 4); ctx.lineTo(e.x + e.w - 3, e.y + i * e.h / 4); ctx.stroke(); }
      ctx.fillStyle = e.c2; rr(ctx, e.x - 4, e.y - 8, e.w + 8, 12, 5); ctx.fill();
    },
    door: function (ctx, e) {
      ctx.fillStyle = e.c; rr(ctx, e.x, e.y, e.w, e.h, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3.4; rr(ctx, e.x + 7, e.y + 10, e.w - 14, e.h * 0.42, 5); ctx.stroke();
      rr(ctx, e.x + 7, e.y + e.h * 0.58, e.w - 14, e.h * 0.32, 5); ctx.stroke();
      ctx.fillStyle = e.c2; circ(ctx, e.x + e.w - 11, e.y + e.h * 0.52, 4.6); ctx.fill();
    },
    wreath: function (ctx, e) {
      ctx.strokeStyle = e.c; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.arc(e.x + e.w / 2, e.y + e.h / 2, e.w * 0.36, 0, 6.2832); ctx.stroke();
      ctx.fillStyle = e.c2;
      for (var i = 0; i < 7; i++) { var a = i / 7 * 6.2832; circ(ctx, e.x + e.w / 2 + Math.cos(a) * e.w * 0.36, e.y + e.h / 2 + Math.sin(a) * e.h * 0.36, 3.6); ctx.fill(); }
    },
    logpile: function (ctx, e) {
      var rows = [[0.18, 0.72], [0.5, 0.72], [0.82, 0.72], [0.34, 0.4], [0.66, 0.4], [0.5, 0.12]];
      rows.forEach(function (p) {
        ctx.fillStyle = e.c; circ(ctx, e.x + p[0] * e.w, e.y + p[1] * e.h, e.h * 0.27); ctx.fill();
        ctx.fillStyle = e.c2; circ(ctx, e.x + p[0] * e.w, e.y + p[1] * e.h, e.h * 0.19); ctx.fill();
        ctx.strokeStyle = e.c; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(e.x + p[0] * e.w, e.y + p[1] * e.h, e.h * 0.1, 0, 6.2832); ctx.stroke();
      });
    },
    sled: function (ctx, e) {
      ctx.strokeStyle = '#8a97a8'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(e.x, e.y + e.h - 6); ctx.lineTo(e.x + e.w * 0.86, e.y + e.h - 6);
      ctx.quadraticCurveTo(e.x + e.w, e.y + e.h - 8, e.x + e.w, e.y + e.h * 0.4); ctx.stroke();
      ctx.fillStyle = e.c;
      for (var i = 0; i < 4; i++) rr(ctx, e.x + 4 + i * e.w * 0.22, e.y + e.h * 0.34, e.w * 0.18, 9, 4), ctx.fill();
      ctx.fillStyle = e.c2;
      ctx.fillRect(e.x + 10, e.y + e.h * 0.5, 7, e.h * 0.34);
      ctx.fillRect(e.x + e.w * 0.72, e.y + e.h * 0.5, 7, e.h * 0.34);
      ctx.fillStyle = '#2e8b8b'; rr(ctx, e.x + e.w * 0.3, e.y, e.w * 0.36, e.h * 0.36, 6); ctx.fill();
    },
    snowman: function (ctx, e) {
      ctx.fillStyle = e.c;
      circ(ctx, e.x + e.w / 2, e.y + e.h * 0.78, e.w * 0.46); ctx.fill();
      circ(ctx, e.x + e.w / 2, e.y + e.h * 0.42, e.w * 0.34); ctx.fill();
      circ(ctx, e.x + e.w / 2, e.y + e.h * 0.15, e.w * 0.26); ctx.fill();
      ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(e.x + e.w * 0.2, e.y + e.h * 0.42); ctx.lineTo(e.x - 14, e.y + e.h * 0.26);
      ctx.moveTo(e.x + e.w * 0.8, e.y + e.h * 0.42); ctx.lineTo(e.x + e.w + 14, e.y + e.h * 0.3); ctx.stroke();
      ctx.fillStyle = '#2a2438';
      circ(ctx, e.x + e.w * 0.42, e.y + e.h * 0.13, 2.8); ctx.fill();
      circ(ctx, e.x + e.w * 0.58, e.y + e.h * 0.13, 2.8); ctx.fill();
      circ(ctx, e.x + e.w / 2, e.y + e.h * 0.4, 3.2); ctx.fill();
      circ(ctx, e.x + e.w / 2, e.y + e.h * 0.52, 3.2); ctx.fill();
      ctx.fillStyle = e.c2; tri(ctx, e.x + e.w * 0.5, e.y + e.h * 0.16, e.x + e.w * 0.5, e.y + e.h * 0.22, e.x + e.w * 0.86, e.y + e.h * 0.19); ctx.fill();
      ctx.fillStyle = '#c94f6d'; rr(ctx, e.x + e.w * 0.24, e.y + e.h * 0.26, e.w * 0.52, 11, 5); ctx.fill();
      ctx.fillRect(e.x + e.w * 0.6, e.y + e.h * 0.3, 13, e.h * 0.24);
    },
    fence: function (ctx, e) {
      ctx.fillStyle = e.c;
      ctx.fillRect(e.x, e.y + e.h * 0.28, e.w, 8);
      ctx.fillRect(e.x, e.y + e.h * 0.66, e.w, 8);
      var n = Math.floor(e.w / 26);
      for (var i = 0; i <= n; i++) {
        var px = e.x + i * (e.w - 12) / n;
        ctx.fillStyle = i % 2 ? e.c2 : e.c;
        rr(ctx, px, e.y, 12, e.h, 4); ctx.fill();
        tri(ctx, px, e.y + 2, px + 12, e.y + 2, px + 6, e.y - 8); ctx.fill();
        ctx.fillStyle = '#ffffff'; ell(ctx, px + 6, e.y - 4, 8, 4); ctx.fill();
      }
    },
    mug: function (ctx, e, t) {
      steam(ctx, e.x + e.w / 2, e.y - 3, t, 0.7);
      ctx.fillStyle = e.c; rr(ctx, e.x, e.y, e.w, e.h, 6); ctx.fill();
      ctx.strokeStyle = e.c; ctx.lineWidth = 4.4;
      ctx.beginPath(); ctx.arc(e.x + e.w + 3, e.y + e.h / 2, e.h * 0.3, -1.2, 1.2); ctx.stroke();
      ctx.fillStyle = e.c2; ell(ctx, e.x + e.w / 2, e.y + 4, e.w * 0.4, 4.4); ctx.fill();
    }
  };

  function paintPanel(ctx, scene, elements, ox, oy, t) {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.beginPath(); ctx.rect(0, 0, 560, 560); ctx.clip();
    paintBackground(ctx, scene, t);
    elements.forEach(function (e) {
      var p = painters[e.type];
      if (p) p(ctx, e, t);
    });
    ctx.restore();
  }

  window.TPRender = { paintPanel: paintPanel, rr: rr, circ: circ, glow: glow };
})();

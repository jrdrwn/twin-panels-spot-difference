// Twin Panels — particles, rings, flashes and floating score text.
(function () {
  'use strict';
  var particles = [], rings = [], floaters = [], crosses = [];
  function burst(x, y, color) {
    for (var i = 0; i < 26; i++) {
      var a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
      var sp = 55 + Math.random() * 130;
      particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 34, life: 0, ttl: 0.65 + Math.random() * 0.4, r: 2 + Math.random() * 3.4, color: color || '#ffd76a' });
    }
  }
  function ring(x, y, r, color) { rings.push({ x: x, y: y, r: r, life: 0, color: color || '#7CFC9A' }); }
  function floater(x, y, text, color) { floaters.push({ x: x, y: y, text: text, life: 0, color: color || '#ffe9a8' }); }
  function cross(x, y) { crosses.push({ x: x, y: y, life: 0 }); }
  function update(dt) {
    var i, p;
    for (i = particles.length - 1; i >= 0; i--) { p = particles[i]; p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; if (p.life > p.ttl) particles.splice(i, 1); }
    for (i = rings.length - 1; i >= 0; i--) { rings[i].life += dt; if (rings[i].life > 0.85) rings.splice(i, 1); }
    for (i = floaters.length - 1; i >= 0; i--) { floaters[i].life += dt; floaters[i].y -= 42 * dt; if (floaters[i].life > 1.15) floaters.splice(i, 1); }
    for (i = crosses.length - 1; i >= 0; i--) { crosses[i].life += dt; if (crosses[i].life > 0.55) crosses.splice(i, 1); }
  }
  function draw(ctx) {
    var i, p, k;
    for (i = 0; i < particles.length; i++) { p = particles[i]; k = 1 - p.life / p.ttl; ctx.globalAlpha = Math.max(0, k); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * k + 0.6, 0, 6.2832); ctx.fill(); }
    ctx.globalAlpha = 1;
    for (i = 0; i < rings.length; i++) { p = rings[i]; k = p.life / 0.85; ctx.globalAlpha = 1 - k; ctx.strokeStyle = p.color; ctx.lineWidth = 4 - 2.4 * k; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.55 + 0.75 * k), 0, 6.2832); ctx.stroke(); }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center'; ctx.font = 'bold 24px Georgia, serif';
    for (i = 0; i < floaters.length; i++) { p = floaters[i]; ctx.globalAlpha = Math.max(0, 1 - p.life / 1.15); ctx.fillStyle = '#2a1845'; ctx.fillText(p.text, p.x + 2, p.y + 2); ctx.fillStyle = p.color; ctx.fillText(p.text, p.x, p.y); }
    ctx.globalAlpha = 1;
    for (i = 0; i < crosses.length; i++) { p = crosses[i]; k = 1 - p.life / 0.55; ctx.globalAlpha = k; ctx.strokeStyle = '#ff5a5a'; ctx.lineWidth = 5; ctx.lineCap = 'round'; var s = 15; ctx.beginPath(); ctx.moveTo(p.x - s, p.y - s); ctx.lineTo(p.x + s, p.y + s); ctx.moveTo(p.x + s, p.y - s); ctx.lineTo(p.x - s, p.y + s); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  function clear() { particles = []; rings = []; floaters = []; crosses = []; }
  window.TPEffects = { burst: burst, ring: ring, floater: floater, cross: cross, update: update, draw: draw, clear: clear };
})();

// Twin Panels — mouse and keyboard input: panel clicks, hold-to-magnify,
// arrow-key cursor with Enter to mark, and the usual shortcut keys.
(function () {
  'use strict';
  function bind(canvas, S, api) {
    function toGame(ev) {
      var r = canvas.getBoundingClientRect();
      return {
        x: (ev.clientX - r.left) * canvas.width / r.width,
        y: (ev.clientY - r.top) * canvas.height / r.height
      };
    }
    canvas.addEventListener('mousemove', function (ev) {
      var p = toGame(ev); S.mouse.x = p.x; S.mouse.y = p.y; S.mouse.inside = true;
    });
    canvas.addEventListener('mouseleave', function () { S.mouse.inside = false; S.mouse.down = false; });
    canvas.addEventListener('mousedown', function (ev) {
      window.TPAudio.unlock();
      var p = toGame(ev); S.mouse.x = p.x; S.mouse.y = p.y;
      S.mouse.down = true; S.mouse.downAt = performance.now(); S.mouse.downX = p.x; S.mouse.downY = p.y;
      S.mouse.lensArmed = true;
    });
    canvas.addEventListener('mouseup', function (ev) {
      var p = toGame(ev);
      var held = performance.now() - (S.mouse.downAt || 0);
      var moved = Math.hypot(p.x - (S.mouse.downX || p.x), p.y - (S.mouse.downY || p.y));
      S.mouse.down = false;
      // A short, still press is a mark; a long hold was the magnifier.
      if (held < 380 && moved < 14) api.click(p.x, p.y);
    });
    window.addEventListener('keydown', function (ev) {
      var k = ev.key;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].indexOf(k) >= 0) ev.preventDefault();
      window.TPAudio.unlock();
      if (k === 'z' || k === 'Z') S.lensKey = true;
      else if (k === 'ArrowLeft') api.moveCursor(-16, 0);
      else if (k === 'ArrowRight') api.moveCursor(16, 0);
      else if (k === 'ArrowUp') api.moveCursor(0, -16);
      else if (k === 'ArrowDown') api.moveCursor(0, 16);
      else if (k === 'Enter' || k === ' ') api.markCursor();
      else if (k === 'p' || k === 'P' || k === 'Escape') api.action('pause');
      else if (k === 'h' || k === 'H') api.action('hint');
      else if (k === 'm' || k === 'M') api.action('mute');
    });
    window.addEventListener('keyup', function (ev) {
      if (ev.key === 'z' || ev.key === 'Z') S.lensKey = false;
    });
  }
  window.TPInput = { bind: bind };
})();

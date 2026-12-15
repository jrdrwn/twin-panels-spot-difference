// Twin Panels — tiny WebAudio synth: every sound is an oscillator, no audio files.
(function () {
  'use strict';
  var ctx = null, muted = false;
  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, delay, slideTo) {
    if (muted) return;
    var ac = ensure(); if (!ac) return;
    var t0 = ac.currentTime + (delay || 0);
    var osc = ac.createOscillator(), gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain); gain.connect(ac.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }
  window.TPAudio = {
    unlock: function () { ensure(); },
    toggleMute: function () { muted = !muted; return muted; },
    isMuted: function () { return muted; },
    found: function (combo) { var base = 620 + Math.min(combo, 6) * 70; tone(base, 0.16, 'sine', 0.14); tone(base * 1.5, 0.22, 'sine', 0.11, 0.07); },
    wrong: function () { tone(180, 0.22, 'sawtooth', 0.07, 0, 110); },
    hint: function () { tone(880, 0.3, 'triangle', 0.09, 0, 1320); },
    click: function () { tone(520, 0.07, 'triangle', 0.07); },
    win: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.34, 'triangle', 0.13, i * 0.11); }); },
    lose: function () { [392, 330, 262].forEach(function (f, i) { tone(f, 0.36, 'triangle', 0.11, i * 0.16); }); },
    tick: function () { tone(1050, 0.05, 'square', 0.035); }
  };
})();

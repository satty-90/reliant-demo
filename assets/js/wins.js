/* 2026 Wins: count the figures up once, when the band scrolls into view.
   The final values are already in the HTML, so no-JS and reduced-motion users see them as-is. */
(function () {
  'use strict';
  var sec = document.getElementById('wins');
  if (!sec) return;

  /* Recap video: opens in a modal; the file is only requested on click. */
  var btn = document.getElementById('wins-play'), dlg = document.getElementById('wins-modal'),
      vid = document.getElementById('wins-video'), x = document.getElementById('wins-x');
  if (btn && dlg && vid && typeof dlg.showModal === 'function') {
    btn.hidden = false;
    var mob = window.matchMedia('(max-width: 767px)');
    btn.addEventListener('click', function () {
      var m = mob.matches;
      var src = vid.getAttribute(m ? 'data-src-mobile' : 'data-src');
      if (vid.getAttribute('src') !== src) {
        vid.setAttribute('poster', vid.getAttribute(m ? 'data-poster-mobile' : 'data-poster'));
        vid.setAttribute('src', src);
      }
      dlg.showModal();
      var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {});
    });
    var close = function () { if (dlg.open) dlg.close(); };
    x.addEventListener('click', close);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
    dlg.addEventListener('close', function () { vid.pause(); btn.focus(); });
  }
  var rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  if (rm && rm.matches) return;
  if (!('IntersectionObserver' in window)) return;

  var nums = [].slice.call(sec.querySelectorAll('.win-n[data-count]'));
  var fmt = function (v, dec) { return dec ? v.toFixed(dec) : String(Math.round(v)); };
  var render = function (el, v) {
    var dec = +el.getAttribute('data-dec') || 0, unit = el.getAttribute('data-unit') || '';
    var small = unit ? '<small>' + unit.replace(/&/g, '&amp;') + '</small>' : '';
    el.innerHTML = fmt(v, dec) + small;
  };
  nums.forEach(function (el) { render(el, 0); });
  sec.classList.add('wins-js');

  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };
  function run() {
    sec.classList.add('is-in');
    var t0 = performance.now(), D = 1700;
    (function tick(now) {
      var t = Math.min(1, (now - t0) / D), e = ease(t);
      nums.forEach(function (el) { render(el, parseFloat(el.getAttribute('data-count')) * e); });
      if (t < 1) requestAnimationFrame(tick);
    })(t0);
  }
  var io = new IntersectionObserver(function (entries) {
    if (entries.some(function (e) { return e.isIntersecting; })) { io.disconnect(); run(); }
  }, { threshold: 0.3 });
  io.observe(sec);
})();

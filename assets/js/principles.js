/* Partnership Principles — scroll-driven "Engineering in Motion" sequence.
   Plain JS (no libraries, CSP-safe). Falls back to a static section when
   reduced motion is requested or anything is missing. */
(function () {
  'use strict';
  var sec = document.getElementById('principles');
  if (!sec) return;
  var rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  if (rm && rm.matches) return;

  var $ = function (s, r) { return (r || sec).querySelector(s); };
  var title = $('.pp-title'), words = [].slice.call(sec.querySelectorAll('.pp-w > span'));
  var stage = $('.pp-stage'), outline = $('.pp-outline'), part = $('.pp-part'), sheen = $('.pp-sheen');
  var dies = [].slice.call(sec.querySelectorAll('.pp-die')), dieUp = $('.pp-die-up');
  var dims = [$('.pp-dim'), $('.pp-dim-txt')];
  var marks = [].slice.call(sec.querySelectorAll('.pp-mk')), lines = [].slice.call(sec.querySelectorAll('.pp-ln'));
  var notes = [].slice.call(sec.querySelectorAll('.pp-note'));
  var outro = $('.pp-outro'), sub = $('.pp-sub'), nxt = $('.pp-next');
  var grad = document.getElementById('ppSheen'), drop = $('.pp-drop');
  if (!title || !stage || !outline || !part || !dieUp) return;

  var FLAT = [[160, 250], [300, 250], [330, 250], [470, 250], [500, 250], [640, 250]];
  var FORM = [[230, 250], [300, 250], [325, 330], [475, 330], [500, 250], [570, 250]];

  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };
  var ease = function (t) { return t * t * (3 - 2 * t); };
  var mq = window.matchMedia('(max-width: 899px)');

  var vh = window.innerHeight, ticking = false, cur = null, tgt = 0, pe = 0;

  function pathAt(t) {
    var d = '';
    for (var i = 0; i < 6; i++) {
      d += (i ? ' L' : 'M') + (FLAT[i][0] + (FORM[i][0] - FLAT[i][0]) * t).toFixed(1) + ' ' + (FLAT[i][1] + (FORM[i][1] - FLAT[i][1]) * t).toFixed(1);
    }
    return d;
  }

  function measure() {
    var r = sec.getBoundingClientRect();
    var range = sec.offsetHeight - vh;
    if (range <= 0) return false;
    tgt = clamp((-r.top) / (range * 0.94), 0, 1);
    pe = clamp((vh - r.top) / vh, 0, 1);   // 0 = section just entering, 1 = pinned
    return true;
  }

  function render(p) {
    var mobile = mq.matches;

    // Scene 1 — statement: words slide in, staggered, at slightly different speeds
    words.forEach(function (w, i) {
      var a = 0.5 + i * 0.12, e = ease(seg(pe, a, a + 0.38));
      w.style.transform = 'translate3d(' + ((1 - e) * (i % 2 ? 90 : -90)) + 'px,0,0)';
      w.style.opacity = e;
    });
    var up = ease(seg(p, 0.16, 0.30));
    var tY = -(vh / 2 - (mobile ? 158 : 196)) * up;
    var tS = 1 - up * (mobile ? 0.45 : 0.58);
    var tOp = (1 - up * 0.42) * (1 - seg(p, 0.92, 0.96));
    title.style.transform = 'translateY(calc(-50% + ' + tY.toFixed(1) + 'px)) scale(' + tS.toFixed(3) + ')';
    title.style.opacity = tOp;

    // Scene 2 — blueprint draws itself, slight 3D turn
    var stageIn = ease(seg(p, 0.22, 0.30));
    var out = ease(seg(p, 0.93, 0.98));
    var draw = ease(seg(p, 0.26, 0.40));
    var rot = (1 - ease(seg(p, 0.24, 0.46))) * -16;
    var shake = seg(p, 0.605, 0.62) * (1 - seg(p, 0.62, 0.66)) * 3.5 * Math.sin(p * 1400);
    stage.style.opacity = stageIn * (1 - out);
    stage.style.transform = 'translate(-50%,-50%) translate3d(0,' + (shake - out * 50).toFixed(2) + 'px,0) perspective(1300px) rotateY(' + rot.toFixed(2) + 'deg)';
    outline.style.strokeDashoffset = (1 - draw).toFixed(4);
    var ghost = 1 - ease(seg(p, 0.64, 0.74));
    outline.style.opacity = ghost;
    dims.forEach(function (g) { if (g) g.style.opacity = 0.9 * ease(seg(p, 0.36, 0.42)) * ghost; });

    // Scene 3 — the press
    var dieIn = ease(seg(p, 0.43, 0.48)) * (1 - ease(seg(p, 0.69, 0.75)));
    dies.forEach(function (d) { d.style.opacity = dieIn; });
    var s = ease(seg(p, 0.48, 0.62));
    var retract = ease(seg(p, 0.625, 0.70));
    var ty = -130 * (1 - s) - 130 * retract;
    dieUp.style.transform = 'translate(0,' + ty.toFixed(1) + 'px)';
    var form = ease(seg(s, 0.4, 1));
    var dstr = pathAt(form);
    part.setAttribute('d', dstr); sheen.setAttribute('d', dstr);
    part.style.opacity = ease(seg(p, 0.42, 0.46));
    if (grad) {
      var gx = -200 + ease(seg(p, 0.70, 0.82)) * 1000;
      grad.setAttribute('x1', gx.toFixed(0)); grad.setAttribute('x2', (gx + 150).toFixed(0));
    }

    // Scene 4 — three principles
    for (var i = 0; i < 3; i++) {
      var a = 0.74 + i * 0.05;
      var l = ease(seg(p, a, a + 0.04)), m = ease(seg(p, a, a + 0.02)), n = ease(seg(p, a + 0.02, a + 0.07));
      var fade = 1 - out;
      if (lines[i]) { lines[i].style.strokeDashoffset = (1 - l).toFixed(4); lines[i].style.opacity = fade; }
      if (marks[i]) { marks[i].style.opacity = m * fade; }
      if (notes[i]) { notes[i].style.opacity = n * fade; notes[i].style.transform = 'translateY(' + ((1 - n) * 10).toFixed(1) + 'px)'; }
    }

    // Scene 5 — hand over to the next section
    outro.style.opacity = 1;
    sub.style.opacity = ease(seg(p, 0.94, 0.97));
    var nx = ease(seg(p, 0.955, 0.99));
    nxt.style.opacity = nx;
    nxt.style.transform = 'translateY(' + ((1 - nx) * 16).toFixed(1) + 'px)';
    if (drop) drop.style.transform = 'translateX(-50%) scaleY(' + ease(seg(p, 0.965, 1)).toFixed(3) + ')';
  }

  // Ease the animation toward the scroll position so wheel notches and
  // trackpad flicks glide instead of stepping.
  function frame() {
    if (!measure()) { ticking = false; return; }
    if (cur === null) cur = tgt;
    var d = tgt - cur;
    cur = Math.abs(d) < 0.0004 ? tgt : cur + d * 0.14;
    render(cur);
    if (cur !== tgt) requestAnimationFrame(frame); else ticking = false;
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  function onResize() { vh = window.innerHeight; cur = null; onScroll(); }

  sec.classList.add('pp-js');
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  vh = window.innerHeight;
  onScroll();
})();

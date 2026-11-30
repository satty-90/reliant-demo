/* Partnership Principles — "Engineering in Motion" v2
   Scroll-driven, plain JS + SVG (no libraries, CSP-safe).
   Scenes are independent functions of progress p (0..1):
     title -> design (wireframe) -> press (sheet, die, impact) -> principles -> handover.
   Static (finished-part) fallback for reduced motion. */
(function () {
  'use strict';
  var sec = document.getElementById('principles');
  if (!sec) return;
  var $ = function (s) { return sec.querySelector(s); };
  var $$ = function (s) { return [].slice.call(sec.querySelectorAll(s)); };
  var id = function (x) { return document.getElementById(x); };

  var title = $('.pp-title'), words = $$('.pp-w > span'), stage = $('.pp-stage');
  var dies = $$('.pp-die'), dieUp = $('.pp-die-up'), dims = [$('.pp-dim'), $('.pp-dim-txt')];
  var partG = $('.pp-partg'), sheen = $('.pp-sheen'), wire = id('ppWire'), flash = id('ppFlash');
  var shadow = id('ppShadow'), notes = $$('.pp-note'), outro = $('.pp-outro'), sub = $('.pp-sub'), nxt = $('.pp-next'), drop = $('.pp-drop');
  var mk = [id('ppm0'), id('ppm1'), id('ppm2')], ln = [id('ppl0'), id('ppl1'), id('ppl2')];
  var F = [id('pf0'), id('pf1'), id('pf2'), id('pf3'), id('pf4'), id('pfE'), id('pfF')];
  var HO = [id('ph0'), id('ph1'), id('ph2')], CL = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return id('ppc' + i); });
  if (!title || !stage || !partG || !wire || !dieUp || F.some(function (x) { return !x; })) return;

  /* ---------- geometry (viewBox units) ---------- */
  var DX = 64, DY = -34, T = 12;                       // extrusion depth vector, sheet thickness
  var FLAT = [[160, 244], [300, 244], [330, 244], [470, 244], [500, 244], [640, 244]];
  var FORM = [[230, 244], [300, 244], [325, 326], [475, 326], [500, 244], [570, 244]];
  var LIGHT = [0.5, -0.86];
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };
  var ease = function (t) { return t * t * (3 - 2 * t); };
  var bump = function (p, a, b, c) { return ease(seg(p, a, b)) * (1 - ease(seg(p, b, c))); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var n1 = function (v) { return (Math.round(v * 10) / 10); };
  var pt = function (x, y) { return n1(x) + ' ' + n1(y); };

  function shade(k) {
    var c0 = [62, 70, 82], c1 = [238, 243, 249];
    k = clamp(k, 0, 1.1);
    return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(clamp(lerp(c0[i], c1[i], k), 0, 255)); }).join(',') + ')';
  }

  // Wireframe of the FINISHED part (the blueprint the metal will fill in)
  (function () {
    var d = '', i;
    d += 'M' + FORM.map(function (q) { return pt(q[0], q[1]); }).join(' L');
    d += ' M' + FORM.map(function (q) { return pt(q[0] + DX, q[1] + DY); }).join(' L');
    for (i = 0; i < 6; i++) d += ' M' + pt(FORM[i][0], FORM[i][1]) + ' L' + pt(FORM[i][0] + DX, FORM[i][1] + DY);
    wire.setAttribute('d', d);
  })();

  // Part geometry for a given forming amount (0 flat .. 1 formed), x offset and impact highlight
  function buildPart(form, slideX, hit) {
    var P = FLAT.map(function (q, i) { return [lerp(q[0], FORM[i][0], form) + slideX, lerp(q[1], FORM[i][1], form)]; });
    var D = function (q) { return [q[0] + DX, q[1] + DY]; };
    var quad = function (a, b, c, d) { return 'M' + pt(a[0], a[1]) + ' L' + pt(b[0], b[1]) + ' L' + pt(c[0], c[1]) + ' L' + pt(d[0], d[1]) + ' Z'; };
    var order = [3, 2, 1, 0, 4], i, ds = [];
    for (i = 0; i < 5; i++) {
      var a = P[i], b = P[i + 1], dxs = b[0] - a[0], dys = b[1] - a[1], len = Math.hypot(dxs, dys) || 1;
      var k = (dys / len) * LIGHT[0] + (-dxs / len) * LIGHT[1];
      if (i === 2) k += hit * 0.35;
      var d = quad(a, b, D(b), D(a));
      F[i].setAttribute('d', d); F[i].setAttribute('fill', shade(0.22 + 0.82 * Math.max(0, k)));
      F[i].setAttribute('stroke', 'rgba(255,255,255,.28)'); F[i].setAttribute('stroke-width', '0.8');
      CL[i].setAttribute('d', d);
    }
    var e = P[5], ecap = quad(e, D(e), [e[0] + DX, e[1] + DY + T], [e[0], e[1] + T]);
    F[5].setAttribute('d', ecap); F[5].setAttribute('fill', shade(0.3)); CL[5].setAttribute('d', ecap);
    var front = 'M' + P.map(function (q) { return pt(q[0], q[1]); }).join(' L') + ' L' +
      P.slice().reverse().map(function (q) { return pt(q[0], q[1] + T); }).join(' L') + ' Z';
    F[6].setAttribute('d', front); F[6].setAttribute('stroke', 'rgba(255,255,255,.5)'); F[6].setAttribute('stroke-width', '0.8'); CL[6].setAttribute('d', front);
    // pierced holes on the flanges and a slot in the floor
    var mid = function (a, b) { return [(a[0] + b[0]) / 2 + DX / 2, (a[1] + b[1]) / 2 + DY / 2]; };
    var m0 = mid(P[0], P[1]), m4 = mid(P[4], P[5]), m2 = mid(P[2], P[3]);
    [[HO[0], m0], [HO[1], m4], [HO[2], m2]].forEach(function (h) {
      h[0].setAttribute('cx', n1(h[1][0])); h[0].setAttribute('cy', n1(h[1][1]));
      h[0].setAttribute('fill', '#0d0f12'); h[0].setAttribute('stroke', 'rgba(255,255,255,.35)'); h[0].setAttribute('stroke-width', '1');
    });
    return P;
  }

  // Marker + connector positions for the finished part
  var MK = [
    [(FORM[0][0] + FORM[1][0]) / 2 + DX / 2, (FORM[0][1] + FORM[1][1]) / 2 + DY / 2],
    [400, FORM[2][1] + T / 2],
    [(FORM[4][0] + FORM[5][0]) / 2 + DX / 2, (FORM[4][1] + FORM[5][1]) / 2 + DY / 2]
  ];
  mk.forEach(function (m, i) { m.setAttribute('cx', n1(MK[i][0])); m.setAttribute('cy', n1(MK[i][1])); });
  ln[0].setAttribute('d', 'M' + pt(MK[0][0], MK[0][1]) + ' L' + pt(MK[0][0] - 30, 205) + ' H20');
  ln[1].setAttribute('d', 'M' + pt(MK[1][0], MK[1][1]) + ' V396');
  ln[2].setAttribute('d', 'M' + pt(MK[2][0], MK[2][1]) + ' L' + pt(MK[2][0] + 30, 205) + ' H780');
  flash.setAttribute('cx', n1(400 + DX / 2)); flash.setAttribute('cy', n1(326 + DY / 2));

  /* ---------- static (finished) state ---------- */
  var finalPart = function () { buildPart(1, 0, 0); };
  finalPart();

  var rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  if (rm && rm.matches) return;

  /* ---------- scenes ---------- */
  var mq = window.matchMedia('(max-width: 899px)');
  var vh = window.innerHeight, vw = window.innerWidth;

  function sceneTitle(p, pe, mobile) {
    words.forEach(function (w, i) {
      var a = 0.5 + i * 0.12, e = ease(seg(pe, a, a + 0.38));
      w.style.transform = 'translate3d(' + ((1 - e) * (i % 2 ? 90 : -90)) + 'px,0,0)';
      w.style.opacity = e;
    });
    var up = ease(seg(p, 0.10, 0.22));
    var tY = -(vh / 2 - (mobile ? 158 : 196)) * up, tS = 1 - up * (mobile ? 0.45 : 0.58);
    title.style.transform = 'translateY(calc(-50% + ' + tY.toFixed(1) + 'px)) scale(' + tS.toFixed(3) + ')';
    title.style.opacity = (1 - up * 0.42) * (1 - seg(p, 0.88, 0.93));
  }

  function sceneDesign(p) {
    var draw = ease(seg(p, 0.17, 0.34));
    wire.style.strokeDashoffset = (1 - draw).toFixed(4);
    // wireframe stays as a faint overlay once the metal fills it in
    var settled = ease(seg(p, 0.60, 0.70));
    wire.style.opacity = lerp(1, 0.32, settled);
    var dimIn = ease(seg(p, 0.30, 0.37)), dimOut = ease(seg(p, 0.88, 0.93));
    dims.forEach(function (g) { if (g) g.style.opacity = 0.85 * dimIn * (1 - dimOut); });
  }

  function scenePress(p) {
    var diesIn = ease(seg(p, 0.34, 0.38)) * (1 - ease(seg(p, 0.68, 0.73)));
    dies.forEach(function (d) { d.style.opacity = diesIn; });

    var slide = ease(seg(p, 0.37, 0.45));                  // sheet enters
    var sheetIn = ease(seg(p, 0.36, 0.40));
    var descent = seg(p, 0.48, 0.58);                      // anticipation .45–.48, then ease-in descent
    var s = descent * descent * (2 - descent);             // accelerate, then brake at contact
    s = Math.pow(descent, 2.1);
    var retract = ease(seg(p, 0.61, 0.69));
    var lift = bump(p, 0.44, 0.465, 0.485) * 6;            // press rises slightly before it drops
    var ty = -96 * (1 - s) - 96 * retract - lift;
    dieUp.style.transform = 'translate(0,' + ty.toFixed(1) + 'px)';

    var form = clamp(((96 * s) - 14) / 82, 0, 1);          // metal follows the punch once touched
    form = ease(form);
    var hit = bump(p, 0.575, 0.59, 0.62);                  // impact highlight
    buildPart(form, -460 * (1 - slide), hit);
    partG.style.opacity = sheetIn;

    flash.style.opacity = (0.95 * bump(p, 0.572, 0.585, 0.605)).toFixed(3);
    flash.setAttribute('r', (28 + 30 * seg(p, 0.572, 0.6)).toFixed(1));

    if (shadow) {                                           // ground shadow follows what is on stage
      var sh = ease(seg(p, 0.69, 0.76));
      shadow.setAttribute('rx', lerp(290, 150, sh).toFixed(1)); shadow.setAttribute('cy', lerp(428, 392, sh).toFixed(1));
    }

    var gx = -300 + ease(seg(p, 0.69, 0.80)) * 1100;       // light sweeps over the finished metal
    sheen.setAttribute('transform', 'translate(' + gx.toFixed(0) + ' 0) skewX(-22)');
    sheen.style.opacity = seg(p, 0.69, 0.72) * (1 - seg(p, 0.78, 0.80));
  }

  function sceneStage(p) {
    var inn = ease(seg(p, 0.14, 0.22)), out = ease(seg(p, 0.90, 0.97));
    var rot = (1 - ease(seg(p, 0.16, 0.42))) * -15 - ease(seg(p, 0.70, 0.90)) * 5;
    var shake = bump(p, 0.576, 0.584, 0.62) * 4.5 * Math.sin(p * 2400);
    var mv = out * Math.min(vw * 0.18, 220);
    stage.style.opacity = inn * (1 - out);
    stage.style.transform = 'translate(-50%,-50%) translate3d(' + mv.toFixed(1) + 'px,' + shake.toFixed(2) + 'px,0) scale(' + (1 - out * 0.15).toFixed(3) + ') perspective(1300px) rotateY(' + rot.toFixed(2) + 'deg)';
  }

  function scenePrinciples(p) {
    var fade = 1 - ease(seg(p, 0.89, 0.93));
    for (var i = 0; i < 3; i++) {
      var a = 0.72 + i * 0.05;
      var l = ease(seg(p, a, a + 0.04)), m = ease(seg(p, a, a + 0.02)), n = ease(seg(p, a + 0.02, a + 0.07));
      ln[i].style.strokeDashoffset = (1 - l).toFixed(4); ln[i].style.opacity = fade;
      mk[i].style.opacity = m * fade;
      mk[i].setAttribute('r', (6 + 2 * Math.sin(seg(p, a, a + 0.06) * Math.PI)).toFixed(2));
      notes[i].style.opacity = n * fade;
      notes[i].style.transform = 'translateY(' + ((1 - n) * 12).toFixed(1) + 'px)';
    }
  }

  function sceneHandover(p) {
    sub.style.opacity = ease(seg(p, 0.92, 0.95));
    var nx = ease(seg(p, 0.93, 0.97));
    nxt.style.opacity = nx;
    nxt.style.transform = 'translateY(' + ((1 - nx) * 16).toFixed(1) + 'px)';
    if (drop) drop.style.transform = 'translateX(-50%) scaleY(' + ease(seg(p, 0.97, 1)).toFixed(3) + ')';
  }

  /* ---------- driver ---------- */
  var MAXV = 0.28;                                     // max progress per second
  var cur = null, tgt = 0, pe = 0, running = false, last = 0;
  function measure() {
    var r = sec.getBoundingClientRect(), range = sec.offsetHeight - vh;
    if (range <= 0) return false;
    tgt = clamp((-r.top) / (range * 0.94), 0, 1);
    pe = clamp((vh - r.top) / vh, 0, 1);
    return true;
  }
  function render(p) {
    var mobile = mq.matches;
    sceneTitle(p, pe, mobile); sceneStage(p); sceneDesign(p); scenePress(p); scenePrinciples(p); sceneHandover(p);
  }
  function frame(t) {
    if (!measure()) { running = false; return; }
    var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t;
    if (cur === null) cur = tgt;
    var d = tgt - cur;
    // Inertia: follow the scroll position with a ~0.3 s time constant (frame-time aware),
    // and cap the playback speed so a fast flick can never skip scenes -- the sequence
    // always plays out at a readable pace, then settles gently.
    var step = d * (1 - Math.exp(-dt / 0.3));
    var cap = MAXV * dt;
    step = Math.max(-cap, Math.min(cap, step));
    cur = Math.abs(d) < 0.0004 ? tgt : cur + step;
    render(cur);
    if (cur !== tgt) requestAnimationFrame(frame); else { running = false; last = 0; }
  }
  function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }

  outro.style.opacity = 1;
  sec.classList.add('pp-js');
  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', function () { vh = window.innerHeight; vw = window.innerWidth; cur = null; kick(); });
  window.__ppFinal = function () { return { parts: F.concat(CL, HO).map(function (e) { return [e.id, e.getAttribute('d'), e.getAttribute('fill'), e.getAttribute('cx'), e.getAttribute('cy')]; }) }; };
  kick();
})();

/* The glove turn. A colourway's turn is a run of frames from the back of the hand (0) to the palm
   (180), listed in turn-data.js (window.TF_TURN, written by tools/build_assets2.py). Frames load
   coarse-to-fine so a few key angles show at once and the rest fill in; between two frames the
   canvas crossfades, so scrubbing stays smooth while frames are still arriving.
   TFSpin.scroll(section) drives the home page's pinned turn from scroll position.
   TFSpin.viewer(stage, c) is the product page's drag-to-spin. */
(function () {
  "use strict";
  var M = window.TF_TURN || {};
  var cache = {};
  /* frames wait for the page's own load, so they never hold up the first paint or the load event */
  var started = document.readyState === "complete";
  if (!started) window.addEventListener("load", function () {
    setTimeout(function () { started = true; Object.keys(cache).forEach(function (k) { cache[k].pump(); }); }, 50);
  });
  var pad = function (i) { return ("00" + i).slice(-3); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var dpr = function () { return Math.min(window.devicePixelRatio || 1, 2); };

  function Seq(c, w) {
    this.c = c; this.w = w; this.n = (M[c] && M[c]["n" + w]) || 5;
    this.img = new Array(this.n); this.ok = new Array(this.n); this.listeners = [];
    var order = [], seen = {}, step = this.n - 1;
    while (step >= 1) { for (var i = 0; i < this.n; i += step) if (!seen[i]) { seen[i] = 1; order.push(i); } step = Math.floor(step / 2); }
    for (var j = 0; j < this.n; j++) if (!seen[j]) order.push(j);
    this.queue = order; this.active = 0;
    this.pump();
  }
  Seq.prototype.src = function (i) { return "assets/turn/" + this.c + "/f" + pad(i) + "-" + this.w + ".webp"; };
  Seq.prototype.pump = function () {
    var self = this;
    if (!started) return;
    while (this.active < 6 && this.queue.length) {
      (function (i) {
        var im = new Image();
        im.decoding = "async";
        self.active++;
        im.onload = function () { self.img[i] = im; self.ok[i] = true; self.active--; self.pump(); self.listeners.forEach(function (f) { f(i); }); };
        im.onerror = function () { self.active--; self.pump(); };
        im.src = self.src(i);
      })(this.queue.shift());
    }
  };
  Seq.prototype.near = function (i) {
    for (var d = 0; d < this.n; d++) {
      if (this.ok[i - d]) return i - d;
      if (this.ok[i + d]) return i + d;
    }
    return -1;
  };
  function seq(c, w) { var k = c + "@" + w; return cache[k] || (cache[k] = new Seq(c, w)); }

  /* paint the turn at t (0 back, 1 palm) */
  function draw(ctx, s, t) {
    var cv = ctx.canvas, f = clamp(t, 0, 1) * (s.n - 1), a = Math.floor(f), b = Math.min(s.n - 1, a + 1), k = f - a;
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, cv.width, cv.height);
    if (s.ok[a] && s.ok[b]) {
      ctx.drawImage(s.img[a], 0, 0, cv.width, cv.height);
      if (k > 0.01 && b !== a) { ctx.globalAlpha = k; ctx.drawImage(s.img[b], 0, 0, cv.width, cv.height); ctx.globalAlpha = 1; }
      return true;
    }
    var nn = s.near(Math.round(f));
    if (nn >= 0) ctx.drawImage(s.img[nn], 0, 0, cv.width, cv.height);
    return false;
  }
  function pickW(cv) { return cv.getBoundingClientRect().width * dpr() > 560 ? 720 : 480; }
  function sizeCanvas(cv, w) { if (cv.width !== w) { cv.width = w; cv.height = w; } }

  /* ---------- home: pinned scroll turn ---------- */
  function scroll(sec) {
    var cv = sec.querySelector("canvas"), ctx = cv.getContext("2d");
    var pin = sec.querySelector(".turn-pin");
    var steps = [].slice.call(sec.querySelectorAll("[data-step]"));
    var calls = [].slice.call(sec.querySelectorAll("[data-show]"));
    var deg = sec.querySelector("[data-turn-deg]"), fill = sec.querySelector("[data-turn-fill]");
    var btns = [].slice.call(sec.querySelectorAll("[data-turn-c]"));
    /* No reduced-motion switch here: the turn only moves while the visitor scrolls or drags, never by
       itself. (A switch that froze it at 0 and unpinned it, 08-12-26, cut the white section short
       on any PC with animations turned off in Windows, and the glove could not be turned at all.) */
    var c = "chaos", w = pickW(cv), s, p = -1, dirty = true, lastStep = -1;

    function use(next) {
      c = next; s = seq(c, w); dirty = true;
      s.listeners.push(function () { dirty = true; });
      btns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.turnC === c)); });
    }
    sizeCanvas(cv, w);
    use(c);
    btns.forEach(function (b) { b.addEventListener("click", function () { use(b.dataset.turnC); }); });

    /* scroll progress to angle: hold the back, turn, hold the palm */
    var turnT = function (q) { var x = clamp((q - 0.06) / 0.72, 0, 1); return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
    function frame() {
      var r = sec.getBoundingClientRect(), top = pin.getBoundingClientRect().top;
      var hdrB = parseFloat(getComputedStyle(pin).top) || 0;
      var q = clamp((hdrB - r.top) / Math.max(1, r.height - pin.offsetHeight), 0, 1);
      if (q !== p || dirty) {
        p = q; dirty = false;
        var t = turnT(q), a = Math.round(t * 180);
        draw(ctx, s, t);
        var st = q < 0.2 ? 0 : q < 0.48 ? 1 : q < 0.82 ? 2 : 3;
        if (st !== lastStep) { lastStep = st; steps.forEach(function (li, i) { li.classList.toggle("is-on", i === st); }); }
        calls.forEach(function (el) {
          var k = Number(el.dataset.show), on = false;
          if (k === 0) on = a < 14;
          if (k === 1) on = a > 76 && a < 104;
          if (k === 2) on = a > 172 && st === 2;
          if (k === 3) on = a > 172 && st === 3;
          el.classList.toggle("is-on", on);
        });
        deg.textContent = pad(a) + "°";
        fill.style.transform = "scaleX(" + q.toFixed(4) + ")";
      }
      void top;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    /* Mouse: drag the glove sideways to turn it. The turn follows the page's scroll, so the drag moves
       the scroll, the way a swipe on the glove already does on a phone; the steps and callouts follow.
       Right turns toward the palm, as on the product page. Kept inside the pinned stretch. */
    var stage = sec.querySelector(".turn-stage"), x0 = 0, y0 = null, lo = 0, hi = 0;
    stage.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0 || e.target.closest("button")) return;
      e.preventDefault();                       /* no text selection drag, which would stop the moves */
      var hdrB = parseFloat(getComputedStyle(pin).top) || 0;
      lo = sec.getBoundingClientRect().top + window.scrollY - hdrB;
      hi = lo + sec.offsetHeight - pin.offsetHeight;
      x0 = e.clientX; y0 = window.scrollY;
      stage.setPointerCapture(e.pointerId);
      stage.classList.add("is-drag");
    });
    stage.addEventListener("pointermove", function (e) {
      if (y0 === null) return;
      var span = 0.72 * (hi - lo);               /* the stretch of scroll where the glove turns (turnT) */
      window.scrollTo({ top: clamp(y0 + (e.clientX - x0) / (stage.clientWidth * 0.85) * span, lo, hi), behavior: "instant" });
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (ev) {
      stage.addEventListener(ev, function () { y0 = null; stage.classList.remove("is-drag"); });
    });
  }

  /* ---------- product page: drag to spin ---------- */
  function viewer(stage, c) {
    var cv = stage.querySelector("canvas"), ctx = cv.getContext("2d"), bar = stage.querySelector(".spin-bar span");
    var w = pickW(cv), s, t = 0, target = 0, x0 = 0, t0 = 0, down = false, raf = 0, intro = true;
    sizeCanvas(cv, w);
    function set(next) {
      c = next; s = seq(c, w);
      s.listeners.push(function () { kick(); });
      kick();
    }
    function tick() {
      raf = 0;
      t += (target - t) * (down ? 0.5 : 0.18);
      if (Math.abs(target - t) < 0.0005) t = target;
      draw(ctx, s, t);
      if (bar) bar.style.transform = "scaleX(" + t.toFixed(4) + ")";
      cv.setAttribute("aria-valuenow", String(Math.round(t * 180)));
      if (t !== target) kick();
    }
    function kick() { if (!raf) raf = requestAnimationFrame(tick); }
    function used() { if (intro) { intro = false; stage.classList.add("is-used"); } }
    stage.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      down = true; x0 = e.clientX; t0 = target; used();
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener("pointermove", function (e) {
      if (!down) return;
      target = clamp(t0 + (e.clientX - x0) / (stage.clientWidth * 0.85), 0, 1);
      kick();
    });
    ["pointerup", "pointercancel"].forEach(function (ev) { stage.addEventListener(ev, function () { down = false; kick(); }); });
    cv.tabIndex = 0;
    cv.setAttribute("role", "slider");
    cv.setAttribute("aria-label", "Turn the glove. Drag sideways or use the arrow keys.");
    cv.setAttribute("aria-valuemin", "0"); cv.setAttribute("aria-valuemax", "180");
    cv.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return;
      e.preventDefault(); used(); target = clamp(target + d / 12, 0, 1); kick();
    });
    set(c);
    return {
      set: set,
      show: function (on) {
        if (!on || !intro || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        /* a short sway so people see it turns */
        setTimeout(function () { if (intro) { target = 0.3; kick(); setTimeout(function () { if (intro) { target = 0; kick(); } }, 900); } }, 400);
      }
    };
  }

  window.TFSpin = { seq: seq, draw: draw, viewer: viewer, scroll: scroll };
  var sec = document.querySelector("[data-turn]");
  if (sec) scroll(sec);
})();

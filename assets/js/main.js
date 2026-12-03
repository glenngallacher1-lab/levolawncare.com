/* ==========================================================================
   Levo Lawn Care — interactions
   - First-visit intro: a riding mower drives across, revealing the logo
   - Page transitions: mower mows the screen to lawn, then mows in the new page
   - About page: mow-to-reveal blocks + scroll-driven mowed-path timeline
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var LOGO = "assets/img/logo-white.png";
  var store = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------- Shared art ---------- */

  var MOWER_SVG =
    '<svg viewBox="0 0 230 150" aria-hidden="true">' +
      '<ellipse cx="118" cy="146" rx="100" ry="5" fill="rgba(0,0,0,.28)"/>' +
      '<circle class="puff" cx="131" cy="48" r="6" fill="#d9d4c5"/>' +
      '<circle class="puff" cx="131" cy="48" r="6" fill="#d9d4c5"/>' +
      '<circle class="puff" cx="131" cy="48" r="6" fill="#d9d4c5"/>' +
      '<g class="chassis">' +
        '<rect x="62" y="116" width="104" height="14" rx="5" fill="#2b332d"/>' +
        '<rect x="62" y="116" width="104" height="4" rx="2" fill="#3c463f"/>' +
        '<rect x="128" y="54" width="6" height="18" rx="2" fill="#2b332d"/>' +
        '<path d="M26 112V96C26 80 38 70 56 70C74 70 86 80 88 92H118L124 78C126 72 131 70 138 70H186C200 70 210 80 210 94V112Z" fill="#7bc74d"/>' +
        '<path d="M26 103H210V112H26Z" fill="#5fa63a"/>' +
        '<path d="M150 80H196M150 86H198" stroke="#5fa63a" stroke-width="2.5" stroke-linecap="round"/>' +
        '<text x="150" y="100" font-family="Outfit, sans-serif" font-weight="700" font-size="11" letter-spacing="1.5" fill="#13281c">LEVO</text>' +
        '<circle cx="206" cy="90" r="4" fill="#fff6c9"/>' +
        '<rect x="86" y="92" width="30" height="5" rx="2" fill="#2b332d"/>' +
        '<path d="M124 76L112 50" stroke="#2b332d" stroke-width="5" stroke-linecap="round"/>' +
        '<rect x="40" y="62" width="40" height="10" rx="4" fill="#1d2b22"/>' +
        '<rect x="36" y="34" width="11" height="34" rx="5" fill="#1d2b22"/>' +
        '<path d="M66 62L96 60L102 89" stroke="#24482f" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
        '<path d="M99 90H113" stroke="#2a1d14" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M51 64L55 32Q58 24 67 25L74 29L73 64Z" fill="#f5f1e6"/>' +
        '<path d="M66 34L86 50L103 49" stroke="#ece6d6" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
        '<circle cx="106" cy="49" r="4.2" fill="#e3ad88"/>' +
        '<ellipse cx="111" cy="48" rx="11" ry="3.5" fill="none" stroke="#1d2420" stroke-width="4" transform="rotate(-25 111 48)"/>' +
        '<circle cx="66" cy="16" r="9" fill="#e3ad88"/>' +
        '<path d="M56.5 15Q56.5 4.5 66.5 4.5Q76 4.5 76 14Z" fill="#7bc74d"/>' +
        '<path d="M74 13H85" stroke="#4a8a2c" stroke-width="3.5" stroke-linecap="round"/>' +
      '</g>' +
      '<g class="wheel"><circle cx="56" cy="114" r="26" fill="#161b18"/><circle cx="56" cy="114" r="20" fill="none" stroke="#2f3631" stroke-width="3" stroke-dasharray="5 5"/><circle cx="56" cy="114" r="11" fill="#ece6d6"/><path d="M56 105V123M47 114H65" stroke="#9aa39b" stroke-width="2.5"/></g>' +
      '<g class="wheel"><circle cx="180" cy="124" r="16" fill="#161b18"/><circle cx="180" cy="124" r="11" fill="none" stroke="#2f3631" stroke-width="2.5" stroke-dasharray="4 4"/><circle cx="180" cy="124" r="6" fill="#ece6d6"/><path d="M180 119V129M175 124H185" stroke="#9aa39b" stroke-width="2"/></g>' +
    '</svg>';

  var MOWER_TOP_SVG =
    '<svg viewBox="0 0 60 80" aria-hidden="true">' +
      '<rect x="0" y="24" width="60" height="26" rx="8" fill="#2b332d"/>' +
      '<rect x="3" y="50" width="13" height="23" rx="4" fill="#161b18"/>' +
      '<rect x="44" y="50" width="13" height="23" rx="4" fill="#161b18"/>' +
      '<rect x="7" y="5" width="10" height="15" rx="3" fill="#161b18"/>' +
      '<rect x="43" y="5" width="10" height="15" rx="3" fill="#161b18"/>' +
      '<rect x="12" y="2" width="36" height="72" rx="12" fill="#7bc74d"/>' +
      '<path d="M20 10H40M20 15H40" stroke="#5fa63a" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="18" cy="4.5" r="2" fill="#fff6c9"/><circle cx="42" cy="4.5" r="2" fill="#fff6c9"/>' +
      '<rect x="18" y="46" width="24" height="22" rx="6" fill="#1d2b22"/>' +
      '<circle cx="30" cy="33" r="6" fill="none" stroke="#1d2420" stroke-width="2.5"/>' +
      '<ellipse cx="30" cy="51" rx="12" ry="7" fill="#f5f1e6"/>' +
      '<rect x="26.5" y="40" width="7" height="6" rx="2" fill="#4a8a2c"/>' +
      '<circle cx="30" cy="49" r="6.5" fill="#7bc74d"/>' +
    '</svg>';

  // Deterministic pseudo-random so the grass looks the same every time
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function svgURL(svg) { return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'; }

  var GRASS = (function () {
    var r = rng(42), cols = ["#23492c", "#2e5c37", "#1d3f25", "#336840"], tips = "";
    for (var x = -2; x < 122; x += 2.6) {
      var h = 16 + r() * 24, lean = (r() - .5) * 12, c = cols[Math.floor(r() * cols.length)];
      tips += '<path d="M' + x.toFixed(1) + ' 40Q' + (x + lean * .4).toFixed(1) + ' ' + (40 - h * .6).toFixed(1) + ' ' + (x + lean).toFixed(1) + ' ' + (40 - h).toFixed(1) +
        'Q' + (x + 2 + lean * .3).toFixed(1) + ' ' + (40 - h * .5).toFixed(1) + ' ' + (x + 4.2).toFixed(1) + ' 40Z" fill="' + c + '"/>';
    }
    var body = '<rect width="90" height="90" fill="#23492c"/>', bc = ["#2e5c37", "#1a3920", "#356b3f", "#28512f"];
    for (var i = 0; i < 70; i++) {
      var bx = r() * 90, by = r() * 90, bl = 12 + r() * 16, bn = (r() - .5) * 8;
      body += '<path d="M' + bx.toFixed(1) + ' ' + by.toFixed(1) + 'q' + (bn / 2).toFixed(1) + ' ' + (-bl / 2).toFixed(1) + ' ' + bn.toFixed(1) + ' ' + (-bl).toFixed(1) +
        '" stroke="' + bc[i % 4] + '" stroke-width="2" stroke-linecap="round" fill="none"/>';
    }
    return {
      tips: svgURL('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40" viewBox="0 0 120 40">' + tips + "</svg>"),
      body: svgURL('<svg xmlns="http://www.w3.org/2000/svg" width="90" height="90" viewBox="0 0 90 90">' + body + "</svg>")
    };
  })();

  function makeTallGrass(cls) {
    var el = document.createElement("div");
    el.className = cls;
    el.innerHTML = '<div class="tips"></div><div class="body"></div>';
    el.firstChild.style.backgroundImage = GRASS.tips;
    el.lastChild.style.backgroundImage = GRASS.body;
    return el;
  }

  function makeMower() {
    var m = document.createElement("div");
    m.className = "mower";
    m.innerHTML = MOWER_SVG;
    return m;
  }

  /* ---------- Grass clippings particles ---------- */

  function Clippings(canvas) {
    var ctx = canvas.getContext("2d"), parts = [], dpr = Math.min(window.devicePixelRatio || 1, 2);
    var colors = ["#7bc74d", "#5fa63a", "#8fd862", "#4a8a2c", "#a5e07c"];
    function size() {
      var r = canvas.getBoundingClientRect();
      canvas.width = r.width * dpr; canvas.height = r.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    return {
      emit: function (x, y, n) {
        for (var i = 0; i < n; i++) {
          parts.push({ x: x + Math.random() * 10, y: y - Math.random() * 8, vx: -(1 + Math.random() * 4.5), vy: -(1.5 + Math.random() * 4.5),
            r: Math.random() * Math.PI, vr: (Math.random() - .5) * .4, life: 1, c: colors[(Math.random() * colors.length) | 0], w: 2 + Math.random() * 2, h: 4 + Math.random() * 5 });
        }
      },
      step: function () {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (var i = parts.length - 1; i >= 0; i--) {
          var p = parts[i];
          p.vy += .22; p.x += p.vx; p.y += p.vy; p.vx *= .985; p.r += p.vr; p.life -= .018;
          if (p.life <= 0) { parts.splice(i, 1); continue; }
          ctx.save(); ctx.globalAlpha = Math.min(1, p.life * 1.4); ctx.translate(p.x, p.y); ctx.rotate(p.r);
          ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
        }
        return parts.length;
      }
    };
  }

  /* ---------- Core: drive a mower across a container ---------- */
  // onFrame(edgeX) receives the x position of the cut line (under the mower's deck)
  function mowAcross(opts) {
    return new Promise(function (resolve) {
      var mower = opts.mower, width = opts.width, mw = mower.getBoundingClientRect().width;
      var mh = mw * (150 / 230);
      var start = -mw - 10, end = width + 30;
      var clip = opts.canvas ? Clippings(opts.canvas) : null;
      var t0 = null, done = false;
      var ease = function (t) { return t - Math.sin(2 * Math.PI * t) / (2 * Math.PI) * .55; };
      function frame(now) {
        if (t0 === null) t0 = now;
        var t = Math.min(1, (now - t0) / opts.duration), x = start + (end - start) * ease(t);
        mower.style.transform = "translate3d(" + x.toFixed(1) + "px," + (opts.yOffset || 0) + "px,0)";
        opts.onFrame(Math.max(0, x + mw * .58));
        if (clip) {
          if (t < 1 && x > -mw * .3 && x < width) clip.emit(x + mw * .28, opts.groundY - mh * .12, 3);
          var alive = clip.step();
        }
        if (t < 1 || (clip && alive)) {
          if (t >= 1 && !done) { done = true; resolve(); }
          requestAnimationFrame(frame);
        } else if (!done) { done = true; resolve(); }
      }
      requestAnimationFrame(frame);
    });
  }

  /* ---------- Ready promise (resolves once intro/transition is out of the way) ---------- */
  var readyResolve;
  var pageReady = new Promise(function (r) { readyResolve = r; });
  function markReady() { document.body.classList.add("is-ready"); readyResolve(); }

  /* ---------- First-visit intro ---------- */
  function runIntro() {
    var overlay = document.createElement("div");
    overlay.className = "mow-overlay loader";
    overlay.setAttribute("role", "presentation");
    overlay.innerHTML =
      '<div class="loader-band"><div class="lawn-cut"><img src="' + LOGO + '" alt=""></div></div>' +
      '<canvas></canvas>' +
      '<p class="loader-tag">Life’s full. <span class="accent">We’ve got your lawn.</span></p>';
    var band = overlay.querySelector(".loader-band");
    var tall = makeTallGrass("lawn-tall");
    band.appendChild(tall);
    var mower = makeMower();
    overlay.appendChild(mower);
    document.body.appendChild(overlay);
    root.classList.add("t-built");

    var bandRect = band.getBoundingClientRect();
    var mw = mower.getBoundingClientRect().width, mh = mw * 150 / 230;
    var groundY = bandRect.top + bandRect.height * .78;
    mower.style.top = (groundY - mh) + "px";

    var finished = false;
    function finish() {
      if (finished) return; finished = true;
      store.set("levo:intro", "1");
      overlay.classList.add("leaving");
      markReady();
      setTimeout(function () { overlay.remove(); root.classList.remove("t-intro"); }, 950);
    }

    var tag = overlay.querySelector(".loader-tag");
    var vw = window.innerWidth;
    mowAcross({
      mower: mower, width: vw, duration: Math.min(2600, 1700 + vw * .6), canvas: overlay.querySelector("canvas"), groundY: groundY,
      onFrame: function (edge) {
        tall.style.clipPath = "inset(0 0 0 " + edge + "px)";
        if (edge > vw * .55) tag.classList.add("show");
      }
    }).then(function () { setTimeout(finish, 450); });
  }

  /* ---------- Page transitions ---------- */
  function buildWipe() {
    var overlay = document.createElement("div");
    overlay.className = "mow-overlay wipe";
    overlay.innerHTML = '<div class="wipe-lawn"><img src="' + LOGO + '" alt=""></div><canvas></canvas>';
    var mower = makeMower();
    overlay.appendChild(mower);
    document.body.appendChild(overlay);
    var mw = mower.getBoundingClientRect().width, mh = mw * 150 / 230;
    var groundY = window.innerHeight / 2 + mh / 2;
    mower.style.top = (groundY - mh) + "px";
    return { overlay: overlay, lawn: overlay.querySelector(".wipe-lawn"), mower: mower, groundY: groundY };
  }

  function runEnter() {
    var w = buildWipe();
    root.classList.add("t-built");
    markReady();
    var vw = window.innerWidth;
    mowAcross({
      mower: w.mower, width: vw, duration: 850, canvas: w.overlay.querySelector("canvas"), groundY: w.groundY,
      onFrame: function (edge) { w.lawn.style.clipPath = "inset(0 0 0 " + edge + "px)"; }
    }).then(function () {
      w.overlay.remove();
      root.classList.remove("t-enter");
    });
  }

  var leaving = false;
  function runExit(href) {
    if (leaving) return; leaving = true;
    document.body.classList.remove("nav-open");
    var w = buildWipe(), vw = window.innerWidth;
    w.lawn.style.clipPath = "inset(0 100% 0 0)";
    mowAcross({
      mower: w.mower, width: vw, duration: 600, canvas: null, groundY: w.groundY,
      onFrame: function (edge) { w.lawn.style.clipPath = "inset(0 " + Math.max(0, vw - edge) + "px 0 0)"; }
    }).then(function () {
      store.set("levo:t", "1");
      window.location.href = href;
    });
  }

  function interceptLinks() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target && a.target !== "_self") return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/(\.html|\/)$/.test(url.pathname)) return;
      if (url.pathname === location.pathname && url.hash) return;
      if (url.pathname === location.pathname || (/\/(index\.html)?$/.test(url.pathname) && /\/(index\.html)?$/.test(location.pathname))) {
        e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); document.body.classList.remove("nav-open"); return;
      }
      e.preventDefault();
      runExit(url.href);
    });
    // Back/forward cache: never come back to a covered screen
    window.addEventListener("pageshow", function (e) {
      if (e.persisted) {
        leaving = false;
        document.querySelectorAll(".mow-overlay").forEach(function (o) { o.remove(); });
        root.classList.remove("t-enter", "t-intro");
        markReady();
      }
    });
  }

  /* ---------- Header, menu, scroll reveals ---------- */
  function initChrome() {
    var header = document.querySelector(".site-header");
    if (header) {
      var onScroll = function () { header.classList.toggle("is-solid", window.scrollY > 40); };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }
    var toggle = document.querySelector(".menu-toggle");
    if (toggle) {
      toggle.addEventListener("click", function () {
        var open = document.body.classList.toggle("nav-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }
    var year = document.querySelector("[data-year]");
    if (year) year.textContent = new Date().getFullYear();

    var items = document.querySelectorAll(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: .15, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- About: mow-to-reveal blocks ---------- */
  function initMowReveals() {
    var blocks = document.querySelectorAll("[data-mow-reveal]");
    if (!blocks.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) return;

    blocks.forEach(function (block) {
      block.classList.add("mow-reveal");
      var layer = document.createElement("div");
      layer.className = "mow-cover";
      layer.style.clipPath = "none";
      var tall = makeTallGrass("lawn-tall");
      tall.style.top = "-30px";
      layer.appendChild(tall);
      block.appendChild(layer);

      var rig = document.createElement("div");
      rig.style.cssText = "position:absolute;inset:-14px -10px;z-index:6;pointer-events:none;";
      var canvas = document.createElement("canvas");
      canvas.style.cssText = "position:absolute;left:0;top:-120px;width:100%;height:calc(100% + 120px);";
      var mower = makeMower();
      mower.style.width = "clamp(150px, 18vw, 220px)";
      mower.style.top = "auto";
      mower.style.bottom = "-4px";
      mower.style.transform = "translate3d(-400px,0,0)";
      rig.appendChild(canvas);
      rig.appendChild(mower);
      block.appendChild(rig);
      block._mow = { layer: layer, tall: tall, rig: rig, mower: mower, canvas: canvas };
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var b = en.target, m = b._mow;
        pageReady.then(function () {
          var w = m.rig.getBoundingClientRect().width;
          var groundY = m.canvas.getBoundingClientRect().height - 4;
          return mowAcross({
            mower: m.mower, width: w, duration: Math.min(2200, 1100 + w * .7), canvas: m.canvas, groundY: groundY,
            onFrame: function (edge) { m.layer.style.clipPath = "inset(0 0 0 " + edge + "px)"; }
          });
        }).then(function () {
          b.classList.add("mowed");
          m.rig.remove(); m.layer.remove();
        });
      });
    }, { threshold: .35 });
    blocks.forEach(function (b) { io.observe(b); });
  }

  /* ---------- About: scroll-driven mowed-path timeline ---------- */
  function initTimeline() {
    var tl = document.querySelector("[data-timeline]");
    if (!tl) return;
    var NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "timeline-svg");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML =
      '<defs><mask id="tlMask" maskUnits="userSpaceOnUse"><path class="tl-mask" fill="none" stroke="#fff" stroke-width="50" stroke-linecap="round"/></mask></defs>' +
      '<path class="tl-tall" fill="none" stroke="#23492c" stroke-width="40" stroke-linecap="round"/>' +
      '<path class="tl-tall2" fill="none" stroke="#2e5c37" stroke-width="40" stroke-dasharray="2 5"/>' +
      '<g mask="url(#tlMask)">' +
        '<path class="tl-cut" fill="none" stroke="#5c9e40" stroke-width="36" stroke-linecap="round"/>' +
        '<path class="tl-cut2" fill="none" stroke="#6cb04c" stroke-width="36" stroke-dasharray="26 26"/>' +
      '</g>';
    tl.insertBefore(svg, tl.firstChild);
    var mower = document.createElement("div");
    mower.className = "timeline-mower";
    mower.innerHTML = MOWER_TOP_SVG;
    tl.appendChild(mower);

    var paths = svg.querySelectorAll("path:not(.tl-mask)"), maskPath = svg.querySelector(".tl-mask");
    var measure = svg.querySelector(".tl-cut");
    var milestones = Array.prototype.slice.call(tl.querySelectorAll(".milestone"));
    var len = 0, dotLens = [], current = 0, target = 0, running = false;

    function build() {
      var box = tl.getBoundingClientRect();
      var pts = milestones.map(function (m) {
        var d = m.querySelector(".milestone-dot").getBoundingClientRect();
        return { x: d.left + d.width / 2 - box.left, y: d.top + d.height / 2 - box.top };
      });
      var amp = window.innerWidth > 760 ? 80 : 12;
      var x0 = pts[0].x, d = "M" + x0 + " 0", prev = { x: x0, y: 0 };
      pts.concat([{ x: pts[pts.length - 1].x, y: box.height }]).forEach(function (p, i) {
        var s = i % 2 ? -1 : 1, dy = p.y - prev.y;
        d += " C" + (prev.x + s * amp) + " " + (prev.y + dy / 3) + " " + (p.x + s * amp) + " " + (prev.y + 2 * dy / 3) + " " + p.x + " " + p.y;
        prev = p;
      });
      paths.forEach(function (p) { p.setAttribute("d", d); });
      maskPath.setAttribute("d", d);
      len = measure.getTotalLength();
      maskPath.setAttribute("stroke-dasharray", len + " " + len);
      // find path length at each milestone (nearest y)
      dotLens = pts.map(function (pt) {
        var lo = 0, hi = len;
        for (var k = 0; k < 24; k++) { var mid = (lo + hi) / 2; if (measure.getPointAtLength(mid).y < pt.y) lo = mid; else hi = mid; }
        return lo;
      });
      render(current);
    }

    function render(p) {
      var at = len * p;
      maskPath.setAttribute("stroke-dashoffset", (len - at).toFixed(1));
      var a = measure.getPointAtLength(Math.max(0, at)), b = measure.getPointAtLength(Math.min(len, at + 2));
      var ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + 90;
      mower.style.transform = "translate3d(" + a.x.toFixed(1) + "px," + a.y.toFixed(1) + "px,0) rotate(" + ang.toFixed(1) + "deg)";
      milestones.forEach(function (m, i) { m.classList.toggle("active", at >= dotLens[i] - 4); });
    }

    function computeTarget() {
      var r = tl.getBoundingClientRect(), vh = window.innerHeight;
      target = Math.max(0, Math.min(1, (vh * .6 - r.top) / r.height));
    }
    function loop() {
      current += (target - current) * (reduceMotion ? 1 : .12);
      render(current);
      if (Math.abs(target - current) > .0005) requestAnimationFrame(loop); else { current = target; render(current); running = false; }
    }
    function onScroll() { computeTarget(); if (!running) { running = true; requestAnimationFrame(loop); } }

    build();
    computeTarget(); current = target; render(current);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", function () { build(); onScroll(); });
    if ("ResizeObserver" in window) new ResizeObserver(function () { build(); }).observe(tl);
    window.addEventListener("load", build);
  }

  /* ---------- Services: 3D scroll journey through the mountain photo ---------- */
  // The photo fills the screen from the start, then the camera flies in to each stop:
  // meadow (Lawn Care) -> lake & aspens (Landscape Maintenance) -> peaks (Snow Removal).
  // cx/cy = where the camera looks in the photo (0..1 from top-left), m = zoom as a multiple
  // of "fills the screen" (1 = just fills it). Tune these if the photo changes.
  var JOURNEY_KEYS = [
    { p: 0,   cx: .5,  cy: .45, m: 1.04 },
    { p: .06, cx: .5,  cy: .45, m: 1.04 },
    { p: .27, cx: .55, cy: .87, m: 1.25, fy: .72 },  // phones: card at top, meadow below it
    { p: .54, cx: .3,  cy: .7,  m: 1.3 },
    { p: .85, cx: .5,  cy: .43, m: 1.22 },
    { p: 1,   cx: .5,  cy: .42, m: 1.3 }
  ];
  var JOURNEY_STAGES = [.12, .4, .68]; // progress where stops 1, 2 and 3 take over

  // Depth of each point in the photo: 0 = far (sky, peaks), 1 = near (meadow at the bottom).
  // Smooth on purpose, so the 3D warp never tears the photo.
  var JOURNEY_FRAG =
    "#version 300 es\n" +
    "precision highp float;\n" +
    "in vec2 vScreen; out vec4 outColor;\n" +
    "uniform sampler2D uTex; uniform vec2 uView; uniform vec2 uImg; uniform vec2 uC;\n" +
    "uniform float uS; uniform float uD; uniform vec2 uShift;\n" +
    "float depth(vec2 u){\n" +
    "  float d = pow(smoothstep(0.46, 1.0, u.y), 1.25);\n" +
    "  d += 0.06 * smoothstep(0.28, 0.56, u.y);\n" +
    "  d += 0.16 * smoothstep(0.72, 1.0, u.x) * smoothstep(0.42, 0.6, u.y) * (1.0 - smoothstep(0.72, 0.86, u.y));\n" +
    "  return clamp(d, 0.0, 1.0);\n" +
    "}\n" +
    "void main(){\n" +
    "  vec2 sp = vec2(vScreen.x, 1.0 - vScreen.y) * uView;\n" +
    "  vec2 rel = (sp - 0.5 * uView) / (uS * uImg);\n" +
    "  vec2 u = uC + rel;\n" +
    "  for (int i = 0; i < 5; i++) { float d = depth(u); u = uC + rel / (1.0 + uD * d) - uShift * d; }\n" +
    "  vec2 e = min(u, 1.0 - u);\n" +
    "  float a = smoothstep(0.0, 0.003, min(e.x, e.y));\n" +
    "  vec4 c = texture(uTex, clamp(u, 0.0, 1.0));\n" +
    "  outColor = vec4(c.rgb * a, a);\n" +
    "}\n";
  var JOURNEY_VERT =
    "#version 300 es\n" +
    "in vec2 aPos; out vec2 vScreen;\n" +
    "void main(){ vScreen = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }\n";

  function journeyGL(canvas, img) {
    var gl = canvas.getContext("webgl2", { premultipliedAlpha: true, antialias: false, alpha: true });
    if (!gl) return null;
    if (gl.getParameter(gl.MAX_TEXTURE_SIZE) < Math.max(img.naturalWidth, img.naturalHeight)) return null;
    function sh(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    }
    var prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, JOURNEY_VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, JOURNEY_FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    var aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    var u = {};
    ["uView", "uImg", "uC", "uS", "uD", "uShift"].forEach(function (n) { u[n] = gl.getUniformLocation(prog, n); });
    gl.uniform1i(gl.getUniformLocation(prog, "uTex"), 0);
    gl.clearColor(0, 0, 0, 0);
    return {
      draw: function (cam, vw, vh, iw, ih) {
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var w = Math.round(vw * dpr), h = Math.round(vh * dpr);
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        gl.viewport(0, 0, w, h);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(u.uView, vw, vh);
        gl.uniform2f(u.uImg, iw, ih);
        gl.uniform2f(u.uC, cam.cx, cam.cy);
        gl.uniform1f(u.uS, cam.s);
        gl.uniform1f(u.uD, cam.dolly);
        gl.uniform2f(u.uShift, cam.shiftX, cam.shiftY);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    };
  }

  function initJourney() {
    var j = document.querySelector("[data-journey]");
    if (!j) return;
    var sticky = j.querySelector(".journey-sticky"), img = j.querySelector(".journey-img"), canvas = j.querySelector(".journey-gl");
    var panels = Array.prototype.slice.call(j.querySelectorAll(".journey-panel"));
    var stops = Array.prototype.slice.call(j.querySelectorAll(".trail-stop"));
    var fill = j.querySelector(".trail-fill"), mowerEl = j.querySelector(".trail-mower");
    mowerEl.innerHTML = MOWER_TOP_SVG;
    var IW = 2400, IH = 3598, current = 0, target = 0, lastStage = -1, gl3d = null, visible = true;
    var sway = { x: 0, y: 0, tx: 0, ty: 0 }, fine = window.matchMedia("(pointer: fine)").matches;

    function lerp(a, b, t) { return a + (b - a) * t; }
    function camera(p, vw, vh) {
      var contain = Math.min(vw / IW, vh / IH), cover = Math.max(vw / IW, vh / IH);
      // Phones: zoom in further and frame each stop in the top half, above the service card
      var phone = vw < 761, zoomMult = phone ? 1.6 : 1, focusY = .5;
      var sc = function (k) { return k.m === 0 ? contain : cover * k.m * zoomMult; };
      var k = JOURNEY_KEYS, c = k[k.length - 1], s = sc(c), cx = c.cx, cy = c.cy;
      if (phone) focusY = c.fy || .32;
      for (var i = 1; i < k.length; i++) {
        if (p <= k[i].p) {
          var a = k[i - 1], b = k[i], t = (p - a.p) / (b.p - a.p || 1);
          t = t * t * (3 - 2 * t);
          s = Math.exp(lerp(Math.log(sc(a)), Math.log(sc(b)), t));
          cx = lerp(a.cx, b.cx, t); cy = lerp(a.cy, b.cy, t);
          if (phone) focusY = lerp(a.fy || .32, b.fy || .32, t);
          break;
        }
      }
      // shift the look-at point toward focusY on screen, fading in as the camera zooms
      var zoomIn = Math.max(0, Math.min(1, Math.log(s / (cover * 1.04)) / Math.log(1.2 * zoomMult)));
      cy += (.5 - focusY) * vh / (s * IH) * zoomIn;
      // keep the camera inside the photo once it fills the screen
      var hw = vw / (2 * s * IW), hh = vh / (2 * s * IH);
      cx = hw >= .5 ? .5 : Math.min(1 - hw, Math.max(hw, cx));
      cy = hh >= .5 ? .5 : Math.min(1 - hh, Math.max(hh, cy));
      return {
        cx: cx, cy: cy, s: s,
        dolly: Math.min(.32, 1.1 * (1 - cover * 1.04 / s)), // near ground grows faster as we fly in
        shiftX: .3 * (cx - .5) + sway.x, shiftY: .3 * (cy - .5) + sway.y  // near ground slides faster
      };
    }
    function trailProgress(p) {
      if (p <= .27) return 0;
      if (p <= .54) return (p - .27) / .27 * .5;
      if (p <= .85) return .5 + (p - .54) / .31 * .5;
      return 1;
    }
    function render(p) {
      var vw = sticky.clientWidth, vh = sticky.clientHeight, cam = camera(p, vw, vh);
      if (gl3d) {
        gl3d.draw(cam, vw, vh, IW, IH);
      } else {
        var W = IW * cam.s, H = IH * cam.s;
        img.style.width = IW + "px"; img.style.height = IH + "px";
        img.style.transform = "translate3d(" + (vw / 2 - cam.cx * W).toFixed(1) + "px," + (vh / 2 - cam.cy * H).toFixed(1) + "px,0) scale(" + cam.s.toFixed(4) + ")";
      }
      var stage = 0;
      JOURNEY_STAGES.forEach(function (s, i) { if (p >= s) stage = i + 1; });
      if (stage !== lastStage) {
        lastStage = stage;
        panels.forEach(function (el) { el.classList.toggle("is-active", +el.getAttribute("data-stage") === stage); });
        stops.forEach(function (el) {
          var n = +el.getAttribute("data-stop");
          el.classList.toggle("is-reached", stage >= n);
          el.classList.toggle("is-current", stage === n);
        });
      }
      var q = trailProgress(p) * 100;
      fill.style.height = q.toFixed(2) + "%";
      mowerEl.style.bottom = q.toFixed(2) + "%";
    }
    function computeTarget() {
      var r = j.getBoundingClientRect(), range = j.offsetHeight - sticky.clientHeight;
      target = Math.max(0, Math.min(1, -r.top / range));
    }
    function frame(now) {
      if (!visible) return;
      current += (target - current) * (reduceMotion ? 1 : .12);
      if (!reduceMotion && gl3d) {
        // gentle hand-held drift, plus a little follow when the mouse moves
        var idleX = Math.sin(now / 2600) * .004, idleY = Math.cos(now / 3400) * .003;
        sway.x += (sway.tx + idleX - sway.x) * .06;
        sway.y += (sway.ty + idleY - sway.y) * .06;
      }
      render(current);
      requestAnimationFrame(frame);
    }
    function start() {
      if (img.naturalWidth) { IW = img.naturalWidth; IH = img.naturalHeight; }
      try { gl3d = canvas ? journeyGL(canvas, img) : null; } catch (e) { gl3d = null; }
      j.classList.toggle("is-3d", !!gl3d);
      computeTarget(); current = target; render(current);
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (en) {
          var was = visible; visible = en[0].isIntersecting;
          if (visible && !was) requestAnimationFrame(frame);
        }).observe(j);
      }
      requestAnimationFrame(frame);
    }
    window.addEventListener("scroll", computeTarget, { passive: true });
    window.addEventListener("resize", function () { computeTarget(); render(current); });
    window.addEventListener("load", computeTarget);
    if (fine && !reduceMotion) {
      window.addEventListener("pointermove", function (e) {
        sway.tx = (e.clientX / window.innerWidth - .5) * -.012;
        sway.ty = (e.clientY / window.innerHeight - .5) * -.008;
      }, { passive: true });
    }
    if (img.complete && img.naturalWidth) start(); else img.addEventListener("load", start, { once: true });
  }

  /* ---------- Boot ---------- */
  function boot() {
    initChrome();
    if (!reduceMotion) interceptLinks();
    if (root.classList.contains("t-intro")) runIntro();
    else if (root.classList.contains("t-enter")) runEnter();
    else markReady();
    initMowReveals();
    initTimeline();
    initJourney();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();

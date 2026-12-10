(function () {
  "use strict";
  var doc = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 顶栏：滚动阴影 + 当前栏目高亮 ---------- */
  var topbar = document.getElementById("topbar");
  var dockTop = document.getElementById("dock-top");
  var navLinks = [].slice.call(document.querySelectorAll(".nav a[href^='#']"));
  var sections = navLinks.map(function (a) { return document.querySelector(a.getAttribute("href")); });

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (topbar) topbar.classList.toggle("is-scrolled", y > 8);
    if (dockTop) dockTop.classList.toggle("is-show", y > 600);
    var cur = -1;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i] && sections[i].getBoundingClientRect().top < 140) cur = i;
    }
    navLinks.forEach(function (a, i) { a.classList.toggle("is-active", i === cur); });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (dockTop) dockTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });

  /* ---------- 移动端菜单 ---------- */
  var toggle = document.getElementById("nav-toggle");
  var nav = document.getElementById("nav");
  function closeNav() {
    if (!toggle) return;
    document.body.classList.remove("nav-open");
    toggle.setAttribute("aria-expanded", "false");
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) closeNav(); });
  }

  /* ---------- 产品功效：把「a · b · c」拆成标签 ---------- */
  document.querySelectorAll(".hs-card-effect").forEach(function (p) {
    var parts = p.textContent.split("·").map(function (s) { return s.trim(); }).filter(Boolean);
    if (parts.length < 2) return;
    p.textContent = "";
    p.classList.add("is-chips");
    parts.forEach(function (t) {
      var s = document.createElement("span");
      s.textContent = t;
      p.appendChild(s);
    });
  });

  /* ---------- 横向滑动产品行 ---------- */
  document.querySelectorAll(".hscroll").forEach(function (row) {
    var track = row.querySelector(".hs-track");
    var prev = row.querySelector(".hs-prev");
    var next = row.querySelector(".hs-next");
    if (!track) return;
    function amount() {
      var card = track.querySelector(".hs-card");
      if (!card) return 260;
      var gap = parseFloat(getComputedStyle(track).columnGap) || 20;
      return card.getBoundingClientRect().width + gap;
    }
    function update() {
      var max = track.scrollWidth - track.clientWidth;
      if (prev) prev.disabled = track.scrollLeft <= 1;
      if (next) next.disabled = track.scrollLeft >= max - 1;
      row.classList.toggle("at-end", track.scrollLeft >= max - 1);
    }
    if (prev) prev.addEventListener("click", function () { track.scrollBy({ left: -amount(), behavior: "smooth" }); });
    if (next) next.addEventListener("click", function () { track.scrollBy({ left: amount(), behavior: "smooth" }); });
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  });

  /* ---------- 进场动画 ---------- */
  var reveals = [].slice.call(document.querySelectorAll(".reveal"));
  if (!reduce && "IntersectionObserver" in window) {
    doc.classList.add("js-reveal");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var sib = el.parentNode ? [].slice.call(el.parentNode.children).filter(function (c) { return c.classList.contains("reveal"); }) : [];
        var idx = Math.max(0, sib.indexOf(el));
        el.style.transitionDelay = Math.min(idx, 5) * 90 + "ms";
        el.classList.add("is-in");
        io.unobserve(el);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 数字滚动 ---------- */
  var nums = [].slice.call(document.querySelectorAll("[data-count]"));
  function runCount(el) {
    var end = parseInt(el.getAttribute("data-count"), 10);
    if (!end || reduce) return;
    var t0 = null, dur = 1400;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * e);
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = "0";
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCount(en.target); io2.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { io2.observe(n); });
  }

  /* ---------- 证书大图 ---------- */
  var lb = document.getElementById("lightbox");
  if (lb) {
    var lbImg = lb.querySelector("img");
    var lastFocus = null;
    function openLb(src, alt) {
      lastFocus = document.activeElement;
      lbImg.src = src;
      lbImg.alt = alt || "";
      lb.hidden = false;
      requestAnimationFrame(function () { lb.classList.add("is-open"); });
      document.body.style.overflow = "hidden";
      lb.querySelector(".lightbox-close").focus();
    }
    function closeLb() {
      lb.classList.remove("is-open");
      document.body.style.overflow = "";
      setTimeout(function () { lb.hidden = true; }, 250);
      if (lastFocus) lastFocus.focus();
    }
    document.querySelectorAll(".cert-item").forEach(function (f) {
      var img = f.querySelector("img");
      if (!img) return;
      f.setAttribute("tabindex", "0");
      f.setAttribute("role", "button");
      f.setAttribute("aria-label", "查看大图：" + img.alt);
      f.addEventListener("click", function () { openLb(img.currentSrc || img.src, img.alt); });
      f.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLb(img.currentSrc || img.src, img.alt); }
      });
    });
    lb.addEventListener("click", function (e) { if (e.target !== lbImg) closeLb(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { if (!lb.hidden) closeLb(); closeNav(); }
    });
  }
})();

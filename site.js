// Shared behaviour for all pages.
(function () {
  var c = window.NDETO_CONFIG || {};
  var fee = "KES " + Number(c.consultationFeeKES || 2500).toLocaleString("en-KE");
  var defaultMsg = "Hello Ndeto Batteries, I'd like a quote for ";

  // Contact links and text, filled from config.js
  document.querySelectorAll("[data-contact]").forEach(function (el) {
    var key = el.getAttribute("data-contact");
    var keep = !!el.dataset.keepText;
    if (key === "phone") {
      el.href = "tel:" + c.phone;
      if (!keep) el.textContent = c.phone;
    }
    if (key === "whatsapp") {
      el.href = "https://wa.me/" + c.whatsapp + "?text=" + encodeURIComponent(el.dataset.waMsg || defaultMsg);
      el.target = "_blank";
      el.rel = "noopener";
      if (!keep) el.textContent = "Chat on WhatsApp";
    }
    if (key === "email") { el.href = "mailto:" + c.email; if (!keep) el.textContent = c.email; }
    if (key === "location") el.textContent = c.location;
    if (key === "hours") el.textContent = c.hours;
  });
  var social = c.social || {};
  document.querySelectorAll("[data-social]").forEach(function (el) {
    var url = social[el.getAttribute("data-social")];
    if (!url) return;
    el.href = url; el.target = "_blank"; el.rel = "noopener"; el.hidden = false;
  });
  document.querySelectorAll("[data-fee]").forEach(function (el) { el.textContent = fee; });
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // Light / dark switch (the head script sets the starting theme)
  var root = document.documentElement;
  var themeBtn = document.querySelector(".theme-toggle");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var applyTheme = function (t) {
    root.setAttribute("data-theme", t);
    if (themeBtn) themeBtn.setAttribute("aria-label", t === "light" ? "Switch to dark mode" : "Switch to light mode");
    if (themeMeta) themeMeta.setAttribute("content", t === "light" ? "#e6eae8" : "#1e2725");
  };
  applyTheme(root.getAttribute("data-theme") || "dark");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  // Mobile menu
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("nav");
  if (toggle && nav) {
    var setOpen = function (open) {
      document.body.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    toggle.addEventListener("click", function () {
      setOpen(!document.body.classList.contains("menu-open"));
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
  }

  // Soft reveal as blocks scroll into view (skipped for reduced motion)
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!calm && "IntersectionObserver" in window) {
    var items = document.querySelectorAll(
      "main .section-head, main .service, main .steps li, main .contact-tile, main details, " +
      "main .consult, main .portrait, main .about > div, main .book > *, main .chips, main .more"
    );
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add("in");
        seen.unobserve(el);
        // Once settled, hand the element back to its own hover transitions
        setTimeout(function () {
          el.classList.remove("reveal", "in");
          el.style.transitionDelay = "";
        }, 1400);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    Array.prototype.forEach.call(items, function (el) {
      // Siblings in a grid arrive one after another
      var i = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.transitionDelay = Math.min(i, 5) * 70 + "ms";
      el.classList.add("reveal");
      seen.observe(el);
    });
  }

  // Landing: the photo splits into panels when its section arrives
  var split = document.querySelector(".split");
  if (split) {
    if (calm || !("IntersectionObserver" in window)) {
      split.classList.add("in");
    } else {
      var splitIo = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { split.classList.add("in"); splitIo.disconnect(); }
      }, { threshold: 0.18 });
      splitIo.observe(split);
    }
  }

  // The header is clear at the top of every page, and turns to glass
  // as soon as anything scrolls under it, so the links never sit on text
  var onScroll = function () {
    document.body.classList.toggle("scrolled", window.scrollY > 8);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Highlight the menu link for the section on screen
  var links = Array.prototype.slice.call(document.querySelectorAll('nav.main a[href^="#"]'));
  if (links.length && "IntersectionObserver" in window) {
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.removeAttribute("aria-current"); });
        if (byId[en.target.id]) byId[en.target.id].setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    var top = document.getElementById("top");
    if (top) io.observe(top); // at the top of the page, nothing is highlighted
    Object.keys(byId).forEach(function (id) {
      var s = document.getElementById(id);
      if (s) io.observe(s);
    });
  }
})();

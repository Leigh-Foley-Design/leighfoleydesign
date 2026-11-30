/* Leigh Foley Design — site interactions
   Plain JS + GSAP/ScrollTrigger. Every feature checks its elements exist,
   so the same file runs on every page. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- Mobile menu ---------- */
  var menuBtn = $(".nav-menu-btn");
  var menu = $("#menu");
  if (menuBtn && menu) {
    var setMenu = function (open) {
      menu.classList.toggle("is-open", open);
      menu.setAttribute("aria-hidden", String(!open));
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      menuBtn.querySelector("use").setAttribute("href", open ? "#i-close" : "#i-menu");
      document.body.classList.toggle("menu-open", open);
    };
    menuBtn.addEventListener("click", function () { setMenu(!menu.classList.contains("is-open")); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("is-open")) { setMenu(false); menuBtn.focus(); } });
  }

  /* ---------- Homepage nav: highlight the section in view ---------- */
  var navLinks = $$(".nav-links a[href^='#']");
  if (navLinks.length && "IntersectionObserver" in window) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          navLinks.forEach(function (a) { a.classList.remove("is-active"); });
          var link = byId[en.target.id];
          if (link) link.classList.add("is-active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(byId).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

  /* ---------- Sticky bar: appears once the hero has scrolled away ---------- */
  var bar = $(".sticky-bar");
  var hero = $(".hero");
  if (bar && hero && "IntersectionObserver" in window) {
    var footer = $(".site-footer");
    var heroGone = false, footerIn = false;
    var update = function () {
      var show = heroGone && !footerIn;
      bar.classList.toggle("is-visible", show);
      bar.setAttribute("aria-hidden", String(!show));
      $$("a", bar).forEach(function (a) { a.tabIndex = show ? 0 : -1; });
    };
    new IntersectionObserver(function (e) { heroGone = !e[0].isIntersecting; update(); }).observe(hero);
    if (footer) new IntersectionObserver(function (e) { footerIn = e[0].isIntersecting; update(); }).observe(footer);
  }

  /* ---------- Services toggle ---------- */
  var tabs = $$(".toggle [role='tab']");
  if (tabs.length) {
    var note = $(".js-selling-note");
    var select = function (tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
      if (note) note.hidden = tab.id !== "tab-selling";
    };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          var next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
          select(next); next.focus();
        }
      });
    });
    // "See the 3-week Sprint" in the hero opens the Launching tab
    $$("[data-tab='launching']").forEach(function (a) {
      a.addEventListener("click", function () { select($("#tab-launching")); });
    });
  }

  /* ---------- Work carousel ---------- */
  var track = $(".js-track");
  if (track) {
    var cards = $$(".work-card", track);
    var dots = $$(".js-dots span");
    var prev = $(".js-prev"), next = $(".js-next");
    var step = function () { return cards[0].getBoundingClientRect().width + 20; };
    var sync = function () {
      var i = Math.round(track.scrollLeft / step());
      dots.forEach(function (d, j) { d.classList.toggle("is-on", j === Math.min(i, dots.length - 1)); });
      if (prev) prev.disabled = track.scrollLeft < 4;
      if (next) next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    };
    if (prev) prev.addEventListener("click", function () { track.scrollBy({ left: -step(), behavior: reduceMotion ? "auto" : "smooth" }); });
    if (next) next.addEventListener("click", function () { track.scrollBy({ left: step(), behavior: reduceMotion ? "auto" : "smooth" }); });
    track.addEventListener("scroll", function () { window.requestAnimationFrame(sync); }, { passive: true });
    window.addEventListener("resize", sync);
    sync();
  }

  /* ---------- FAQ accordion + topic tabs ---------- */
  var faqItems = $$(".faq-item");
  if (faqItems.length) {
    var setOpen = function (item, open) {
      var btn = $(".faq-q", item), panel = $(".faq-a", item);
      btn.setAttribute("aria-expanded", String(open));
      panel.style.height = open ? panel.firstElementChild.offsetHeight + "px" : "0px";
    };
    faqItems.forEach(function (item, i) {
      var btn = $(".faq-q", item), panel = $(".faq-a", item);
      var id = "faq-a-" + (i + 1);
      panel.id = id; btn.setAttribute("aria-controls", id);
      setOpen(item, btn.getAttribute("aria-expanded") === "true");
      btn.addEventListener("click", function () { setOpen(item, btn.getAttribute("aria-expanded") !== "true"); });
    });
    window.addEventListener("resize", function () {
      faqItems.forEach(function (item) { if ($(".faq-q", item).getAttribute("aria-expanded") === "true") setOpen(item, true); });
    });

    var faqTabs = $$(".faq-tabs [role='tab']");
    var filter = function (tab) {
      var topic = tab.getAttribute("data-filter");
      faqTabs.forEach(function (t) { var on = t === tab; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; });
      var first = true;
      faqItems.forEach(function (item) {
        var show = item.getAttribute("data-topic") === topic;
        item.hidden = !show;
        if (show) { setOpen(item, first); first = false; }
      });
    };
    faqTabs.forEach(function (t, i) {
      t.addEventListener("click", function () { filter(t); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          var n = faqTabs[(i + (e.key === "ArrowRight" ? 1 : faqTabs.length - 1)) % faqTabs.length];
          filter(n); n.focus();
        }
      });
    });
    if (faqTabs.length) filter(faqTabs[0]);
  }

  /* ---------- Trust fixes form: prefill store URL from ?store= ---------- */
  var storeInput = $("#store-url");
  if (storeInput) {
    var val = new URLSearchParams(window.location.search).get("store");
    if (val) storeInput.value = val;
  }

  /* ---------- Trust fixes form: validate, send to Formspree, go to thanks ---------- */
  var tfForm = $(".js-tf-form");
  if (tfForm) {
    var errBox = $(".form-error", tfForm);
    var submitBtn = $("button[type='submit']", tfForm);
    tfForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = [];
      ["store-url", "tf-name", "tf-email"].forEach(function (id) {
        var f = document.getElementById(id);
        var ok = f.value.trim() !== "" && (f.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim()));
        f.setAttribute("aria-invalid", String(!ok));
        if (!ok) bad.push(f);
      });
      if (bad.length) {
        errBox.textContent = "Please add your store URL, first name and a valid email.";
        errBox.hidden = false; bad[0].focus(); return;
      }
      errBox.hidden = true;
      submitBtn.disabled = true; submitBtn.textContent = "Sending…";
      try {
        sessionStorage.setItem("tf", JSON.stringify({ name: $("#tf-name").value.trim(), email: $("#tf-email").value.trim() }));
      } catch (err) { /* storage can be blocked; the thanks page has a generic fallback */ }
      var fd = new FormData(tfForm);
      // Clear subject line in Leigh's inbox (Formspree reads _subject)
      fd.append("_subject", "New trust fixes request: " + $("#store-url").value.trim());
      fetch(tfForm.action, { method: "POST", body: fd, headers: { Accept: "application/json" } })
        .then(function (r) {
          if (!r.ok) throw new Error("Bad response");
          window.location.href = "/trust-fixes/thanks/";
        })
        .catch(function () {
          errBox.textContent = "Sorry, that didn't send. Please try again, or email me directly.";
          errBox.hidden = false;
          submitBtn.disabled = false; submitBtn.textContent = "Get my 2 free trust fixes";
        });
    });
  }

  /* ---------- Thanks page: personalise from what they just sent ---------- */
  var thanksName = $(".js-thanks-name");
  if (thanksName) {
    var data = null;
    try { data = JSON.parse(sessionStorage.getItem("tf") || "null"); } catch (err) { data = null; }
    // 5 working days from today
    var d = new Date(), added = 0;
    while (added < 5) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) added++; }
    var dateStr = d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
    // Tidy names typed all in capitals or all in lower case ("LEIGH", "leigh" -> "Leigh").
    // Mixed case ("McDonald", "Anne-Marie") is left exactly as typed.
    var tidyName = function (n) {
      if (n !== n.toUpperCase() && n !== n.toLowerCase()) return n;
      return n.toLowerCase().replace(/(^|[\s\-'’])(\S)/g, function (m, sep, ch) { return sep + ch.toUpperCase(); });
    };
    if (data && data.name) thanksName.textContent = "Thanks, " + tidyName(data.name) + ".";
    var line = $(".js-thanks-line");
    if (line) {
      line.textContent = "I'll send your 5-minute video and 2 designs to " + (data && data.email ? data.email : "your inbox") +
        " by " + dateStr + ". Keep an eye on your inbox, and check spam just in case.";
    }
  }

  /* ---------- Legal pages: contents toggle on mobile ---------- */
  var contentsBtn = $(".contents-toggle");
  if (contentsBtn) {
    var list = document.getElementById(contentsBtn.getAttribute("aria-controls"));
    contentsBtn.addEventListener("click", function () {
      var open = contentsBtn.getAttribute("aria-expanded") !== "true";
      contentsBtn.setAttribute("aria-expanded", String(open));
      list.classList.toggle("is-open", open);
    });
  }

  if (!hasGsap || reduceMotion) return;

  /* ---------- Statement: words fill from grey to black on scroll ---------- */
  $$(".js-reveal").forEach(function (el) {
    // Wrap each word of the black part in a span; the soft (grey) part stays as designed.
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while ((n = walker.nextNode())) { if (!n.parentElement.closest(".soft")) nodes.push(n); }
    nodes.forEach(function (node) {
      var frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(function (w) {
        if (!w) return;
        if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
        var sp = document.createElement("span"); sp.className = "reveal-word"; sp.textContent = w; frag.appendChild(sp);
      });
      node.parentNode.replaceChild(frag, node);
    });
    var spans = $$(".reveal-word", el);
    // Colour blends across a few words at a time, like ink spreading along the line.
    var from = [135, 132, 125], to = [36, 35, 31], spread = 3;
    var paint = function (p) {
      var head = p * (spans.length + spread);
      spans.forEach(function (sp, i) {
        var t = Math.min(1, Math.max(0, (head - i) / spread));
        sp.style.color = "rgb(" + from.map(function (c, k) { return Math.round(c + (to[k] - c) * t); }).join(",") + ")";
      });
    };
    paint(0);
    ScrollTrigger.create({
      trigger: el, start: "top 85%", end: "center 50%", scrub: 0.5,
      onUpdate: function (self) { paint(self.progress); }
    });
  });

  /* ---------- Hero: Akkermy page scrolls inside the browser ---------- */
  var shot = $(".js-browser-scroll");
  if (shot) {
    var screen = shot.parentElement;
    var run = function () {
      var distance = Math.max(0, Math.min(shot.offsetHeight * 0.42, shot.offsetHeight - screen.offsetHeight));
      gsap.to(shot, {
        y: -distance, ease: "none",
        scrollTrigger: { trigger: "#hero-media", start: "top 70%", end: "bottom top", scrub: 0.6 }
      });
    };
    if (shot.complete) run(); else shot.addEventListener("load", run);
  }

  /* ---------- Subtle scroll animations ----------
     Content is visible without JS; GSAP only adds the motion. Each item animates once. */
  var ease = "power2.out";

  // Hero: a gentle settle on page load
  // Hero text settles in with a CSS animation (see .hero-left etc. in site.css), so it starts at first paint
  var heroMedia = $(".hero-media, .case-hero-panel");
  // Slide only (no fade), so the hero image counts as painted straight away (Largest Contentful Paint)
  if (heroMedia) gsap.from(heroMedia, { y: 32, duration: 1, ease: ease, delay: 0.1, clearProps: "transform" });

  // Section headings and intro lines
  $$("main section h2").forEach(function (el) {
    if (el.closest(".hero, .case-header, .booking-options, .faq-item")) return;
    gsap.from(el, { y: 24, opacity: 0, duration: 1.1, ease: "power3.out", clearProps: "transform,opacity",
      scrollTrigger: { trigger: el, start: "top 90%", once: true } });
  });

  // Cards and list items: rise in with a small stagger, row by row
  // The work carousel moves as one piece: its track scrolls sideways and clips anything
  // nudged vertically, and the frosted-glass panels are costly to fade card by card.
  var track = $(".work-track");
  if (track) {
    gsap.from(track, { y: 40, opacity: 0, duration: 1.2, ease: "power3.out", clearProps: "transform,opacity",
      scrollTrigger: { trigger: track, start: "top 90%", once: true } });
  }
  var groups = [".service-card", ".change", ".project-card"];
  groups.forEach(function (sel) {
    var items = $$(sel).filter(function (el) { return el.offsetParent !== null; });
    if (!items.length) return;
    gsap.set(items, { y: 32, opacity: 0, willChange: "transform, opacity" });
    ScrollTrigger.batch(items, {
      start: "top 92%", once: true,
      onEnter: function (batch) { gsap.to(batch, { y: 0, opacity: 1, duration: 1.1, ease: "power3.out", stagger: 0.12, clearProps: "transform,opacity,willChange" }); }
    });
  });

  /* ---------- How I work: panel follows the step in view ---------- */
  var steps = $$(".step[data-step]");
  var stageItems = $$(".process-panel .stage > [data-step]");
  var stepText = $(".js-step-text");
  var labels = ["01 · Discovery call", "02 · Plan", "03 · Design", "04 · Live: akkermy.com"];
  if (steps.length && stageItems.length > 1) {
    var dotsEls = $$(".step-label .dots i");
    var current = null;
    var setStep = function (n) {
      if (n === current) return;
      // Only switch if this step has its own image
      if (!stageItems.some(function (el) { return el.getAttribute("data-step") === n; })) return;
      current = n;
      stageItems.forEach(function (el) { el.classList.toggle("is-on", el.getAttribute("data-step") === n); });
      dotsEls.forEach(function (d, i) { d.classList.toggle("is-on", String(i + 1) === n); });
      if (stepText) stepText.textContent = labels[n - 1];
      steps.forEach(function (st) { st.classList.toggle("is-active", st.getAttribute("data-step") === n); });
    };
    current = (stageItems.filter(function (el) { return el.classList.contains("is-on"); })[0] || {}).getAttribute ?
      stageItems.filter(function (el) { return el.classList.contains("is-on"); })[0].getAttribute("data-step") : null;
    var isMobileProcess = window.matchMedia("(max-width: 760px)").matches;
    if (isMobileProcess) setStep("1");
    steps.forEach(function (s) {
      var n = s.getAttribute("data-step");
      // Desktop: panel is sticky and follows the step in view. Mobile: the panel isn't sticky, so swiping controls it instead.
      if (!isMobileProcess) ScrollTrigger.create({
        trigger: s, start: "top 55%", end: "bottom 45%",
        onToggle: function (self) { if (self.isActive) setStep(n); }
      });
      // Desktop: hovering a step shows its image; keyboard users get the same on focus
      if (window.matchMedia("(hover: hover)").matches) s.addEventListener("mouseenter", function () { setStep(n); });
      s.setAttribute("tabindex", "0");
      s.addEventListener("focus", function () { setStep(n); });
      s.addEventListener("click", function () { setStep(n); });
    });

    // Mobile: swipe the panel left/right to move between steps; dots are tappable too
    var panel = $(".process-panel");
    var order = stageItems.map(function (el) { return el.getAttribute("data-step"); }).sort();
    var go = function (dir) {
      var i = order.indexOf(current); if (i < 0) i = order.length - 1;
      var j = Math.min(order.length - 1, Math.max(0, i + dir));
      setStep(order[j]);
    };
    if (panel) {
      var x0 = null, y0 = null;
      panel.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
      panel.addEventListener("touchend", function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) go(dx < 0 ? 1 : -1);
        x0 = y0 = null;
      }, { passive: true });
    }
    dotsEls.forEach(function (d, i) { d.addEventListener("click", function () { setStep(String(i + 1)); }); });
  }

})();

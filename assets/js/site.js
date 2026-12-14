/*
 * Friends of the Newark Free Library — shared site behavior.
 * No build step, no dependencies. Respects prefers-reduced-motion
 * throughout. Form handlers are documented stubs (see README.md).
 */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Mobile nav ---------- */
  function initNav() {
    var toggle = document.querySelector(".nav-toggle");
    var scrim = document.querySelector(".nav-scrim");
    if (!toggle) return;

    function closeNav() {
      document.documentElement.setAttribute("data-nav-open", "false");
      toggle.setAttribute("aria-expanded", "false");
    }
    function openNav() {
      document.documentElement.setAttribute("data-nav-open", "true");
      toggle.setAttribute("aria-expanded", "true");
    }

    toggle.addEventListener("click", function () {
      var isOpen = document.documentElement.getAttribute("data-nav-open") === "true";
      if (isOpen) closeNav(); else openNav();
    });
    if (scrim) scrim.addEventListener("click", closeNav);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeNav();
    });
    document.querySelectorAll(".primary-nav a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });
  }

  /* ---------- Scroll reveal (sparing — only .reveal elements) ----------
   * Uses GSAP + ScrollTrigger when the CDN loaded successfully, animating
   * each direct child with a stagger for a more deliberate entrance.
   * Falls back to the original IntersectionObserver class-toggle (same
   * visual result, no stagger) if GSAP didn't load — nothing on this site
   * depends on the CDN being reachable.
   */
  function initReveal() {
    var targets = document.querySelectorAll(".reveal");
    if (!targets.length) return;
    if (reduceMotion) {
      targets.forEach(function (t) { t.classList.add("is-visible"); });
      return;
    }
    if (window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      targets.forEach(function (el) {
        el.classList.add("is-visible");
        var kids = el.children.length > 1 ? Array.prototype.slice.call(el.children) : [el];
        if (kids[0] === el) el.style.transition = "none";
        gsap.set(kids, { opacity: 0, y: 32 });
        ScrollTrigger.create({
          trigger: el,
          start: "top 85%",
          once: true,
          onEnter: function () {
            gsap.to(kids, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.12 });
          }
        });
      });
      return;
    }
    if (!("IntersectionObserver" in window)) {
      targets.forEach(function (t) { t.classList.add("is-visible"); });
      return;
    }
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    targets.forEach(function (t) { observer.observe(t); });
  }

  /* ---------- Parallax on hero / page-header background media ---------- */
  function initParallax() {
    if (reduceMotion || !window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    document.querySelectorAll(".hero, .page-header").forEach(function (section) {
      var media = section.querySelector(".hero-media video, .hero-media img, .page-header-media img");
      if (!media) return;
      gsap.fromTo(
        media,
        { yPercent: -8 },
        { yPercent: 8, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true } }
      );
    });
  }

  /* ---------- Scroll progress bar ---------- */
  function initScrollProgress() {
    var header = document.querySelector(".site-header");
    if (!header || reduceMotion) return;
    var bar = document.createElement("div");
    bar.className = "scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    header.appendChild(bar);
    function update() {
      var scrollTop = window.scrollY || document.documentElement.scrollTop;
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (docHeight > 0 ? (scrollTop / docHeight) * 100 : 0) + "%";
    }
    document.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------- Magnetic buttons ---------- */
  function initMagnetic() {
    if (reduceMotion || window.matchMedia("(pointer: coarse)").matches) return;
    document.querySelectorAll(".btn").forEach(function (btn) {
      var strength = 0.25;
      btn.addEventListener("mousemove", function (e) {
        var r = btn.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        btn.style.transform = "translate(" + (x * strength).toFixed(1) + "px," + (y * strength).toFixed(1) + "px)";
      });
      btn.addEventListener("mouseleave", function () { btn.style.transform = ""; });
    });
  }

  /* ---------- Card tilt (events, gallery, involve cards) ---------- */
  function initTilt() {
    if (reduceMotion || window.matchMedia("(pointer: coarse)").matches) return;
    document.querySelectorAll(".event-card, .tilt-card, .gallery figure, .involve-item").forEach(function (card) {
      card.classList.add("tilt-ready");
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = "perspective(800px) rotateX(" + (py * -6).toFixed(2) + "deg) rotateY(" + (px * 6).toFixed(2) + "deg) translateZ(4px)";
      });
      card.addEventListener("mouseleave", function () { card.style.transform = ""; });
    });
  }

  /* ---------- Hero / page headline character reveal ----------
   * Each WORD is its own inline-block (so the browser only ever
   * wraps between words, never mid-letter); characters inside a
   * word are individually animated spans. A normal breaking space
   * sits between word blocks.
   */
  function initCharReveal() {
    document.querySelectorAll(".char-reveal").forEach(function (el) {
      if (el.dataset.charified) return;
      el.dataset.charified = "true";
      var text = el.textContent;
      el.setAttribute("aria-label", text);
      el.innerHTML = "";
      var charDelay = 28; // ms
      var i = 0;
      var words = text.split(" ");
      words.forEach(function (word, wIndex) {
        var wordSpan = document.createElement("span");
        wordSpan.style.display = "inline-block";
        wordSpan.setAttribute("aria-hidden", "true");
        word.split("").forEach(function (ch) {
          var span = document.createElement("span");
          span.textContent = ch;
          if (!reduceMotion) span.style.animationDelay = i * charDelay + "ms";
          wordSpan.appendChild(span);
          i++;
        });
        el.appendChild(wordSpan);
        if (wIndex < words.length - 1) {
          el.appendChild(document.createTextNode(" "));
          i++; // keep stagger timing consistent with the space
        }
      });
    });
  }

  /* ---------- Hero video ---------- */
  function initHeroVideo() {
    var video = document.querySelector(".hero-media video");
    if (!video) return;
    if (reduceMotion) {
      video.removeAttribute("autoplay");
      video.pause();
    }
  }

  /* ---------- Progress bar fill (campaign stat) ---------- */
  function initProgress() {
    document.querySelectorAll(".progress-fill").forEach(function (bar) {
      var pct = bar.getAttribute("data-pct") || "0";
      requestAnimationFrame(function () {
        bar.style.width = pct + "%";
      });
    });
  }

  /* ---------- Form stubs ----------
   * These forms have no backend yet. Submission is intercepted,
   * validated client-side, and shown as a success state so the
   * UX is complete end-to-end. See README.md "Forms" section for
   * how to wire each one to Zeffy, a mail service, or a Google Sheet.
   */
  function initStubForm(formSelector, statusSelector, successMessage) {
    var form = document.querySelector(formSelector);
    if (!form) return;
    var status = document.querySelector(statusSelector);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      if (status) {
        status.textContent = successMessage;
        status.setAttribute("data-state", "ok");
        status.setAttribute("role", "status");
      }
      form.reset();
    });
  }

  /* ---------- Init ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    initNav();
    initReveal();
    initCharReveal();
    initHeroVideo();
    initParallax();
    initScrollProgress();
    initMagnetic();
    initTilt();
    initProgress();
    initStubForm("#newsletter-form", "#newsletter-status", "Thanks — you're on the list. Watch your inbox for our next newsletter.");
    initStubForm("#volunteer-form", "#volunteer-status", "Thank you! A Friends volunteer coordinator will reach out within a week.");
    initStubForm("#join-form", "#join-status", "Welcome to the Friends! You'll receive a confirmation and payment link by email.");
    initStubForm("#campaign-form", "#campaign-status", "Thank you for supporting the Library Campaign — you'll be redirected to our secure giving page.");
    initStubForm("#annual-form", "#annual-status", "Thank you for your Annual Appeal gift — you'll be redirected to our secure giving page.");
    initStubForm("#contact-form", "#contact-status", "Message sent. We usually reply within 2–3 business days.");
  });
})();

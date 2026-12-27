/*
 * Friends of the Newark Free Library — shared site behavior.
 * No build step, no dependencies. Respects prefers-reduced-motion
 * throughout. Form wiring lives in the SITE config below (see README.md).
 */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Mobile nav ---------- */
  function initNav() {
    var toggle = document.querySelector(".nav-toggle");
    var scrim = document.querySelector(".nav-scrim");
    if (!toggle) return;

    var nav = document.getElementById("primary-nav");
    var mobile = window.matchMedia("(max-width: 900px)");

    function isOpen() { return document.documentElement.getAttribute("data-nav-open") === "true"; }
    function closeNav(returnFocus) {
      if (!isOpen()) return;
      document.documentElement.setAttribute("data-nav-open", "false");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
      if (returnFocus) toggle.focus();
    }
    function openNav() {
      document.documentElement.setAttribute("data-nav-open", "true");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Close menu");
      var first = nav && nav.querySelector("a");
      if (first) setTimeout(function () { first.focus(); }, 50);
    }

    toggle.addEventListener("click", function () {
      if (isOpen()) closeNav(false); else openNav();
    });
    if (scrim) scrim.addEventListener("click", function () { closeNav(true); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isOpen()) closeNav(true);
      // Keep Tab inside the open drawer (links + the close button).
      if (e.key === "Tab" && isOpen() && mobile.matches && nav) {
        var items = Array.prototype.slice.call(nav.querySelectorAll("a")).concat([toggle]);
        var firstEl = items[0], lastEl = items[items.length - 1];
        if (e.shiftKey && document.activeElement === firstEl) { e.preventDefault(); lastEl.focus(); }
        else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); firstEl.focus(); }
      }
    });
    if (nav) nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { closeNav(false); });
    });
    mobile.addEventListener("change", function (e) { if (!e.matches) closeNav(false); });

    // Mark the current page in the nav.
    var here = location.pathname.split("/").pop() || "index.html";
    if (nav) nav.querySelectorAll("a").forEach(function (a) {
      var href = a.getAttribute("href");
      if (href === here && !a.hasAttribute("aria-current")) a.setAttribute("aria-current", "page");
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

  /* ---------- Forms ----------
   * Every form submits somewhere real:
   *  - Giving and membership forms redirect to the matching Zeffy page,
   *    the same payment forms the Friends' existing site already uses
   *    (see README.md).
   *  - Volunteer, contact, and newsletter forms POST to a form endpoint
   *    (e.g. Formspree) and show a confirmation only after it succeeds.
   * Any URL left blank below falls back to an honest alternative: the
   * visitor's email app opens with their details filled in (they press
   * Send), or, for gifts, clear mail-a-check / email-us instructions.
   * Nothing ever shows "sent" unless it really was.
   */
  var SITE = {
    email: "FriendsofNewarkFreeLibrary@gmail.com",
    mailingAddress: "Friends of the Newark Free Library, PO Box 5539, Newark, DE 19714",
    // Zeffy page URLs, taken from the Friends' existing site. Separate
    // pages so Library Campaign and Annual Appeal totals are never combined.
    // No Annual Appeal form exists on Zeffy yet; blank falls back to mail.
    zeffy: {
      campaign: "https://www.zeffy.com/donation-form/friends-of-the-newark-free-library-capital-campaign",
      annual: "",
      membership: "https://www.zeffy.com/ticketing/friends-of-the-newark-free-library-memberships--2025"
    },
    // Form endpoints that accept a POST and reply with JSON
    // (e.g. "https://formspree.io/f/xxxxxxx").
    endpoints: {
      volunteer: "",
      contact: "",
      newsletter: ""
    }
  };

  function setStatus(status, state, html) {
    if (!status) return;
    status.setAttribute("role", "status");
    status.setAttribute("data-state", state);
    status.innerHTML = html;
  }

  function emailLink(subject, body) {
    var href = "mailto:" + SITE.email + "?subject=" + encodeURIComponent(subject) +
      (body ? "&body=" + encodeURIComponent(body) : "");
    return href;
  }

  function labelFor(form, input) {
    var label = input.id ? form.querySelector('label[for="' + input.id + '"]') : null;
    if (input.type === "radio") {
      var fs = input.closest("fieldset");
      var legend = fs && fs.querySelector("legend");
      return legend ? legend.textContent.trim() : input.name;
    }
    if (input.type === "checkbox" && input.closest("fieldset")) {
      var lg = input.closest("fieldset").querySelector("legend");
      return lg ? lg.textContent.trim() : input.name;
    }
    if (!label) return input.name;
    return label.childNodes[0] ? label.childNodes[0].textContent.trim() : label.textContent.trim();
  }

  // Human-readable summary of the form, used as the fallback email body.
  function summarize(form) {
    var rows = [];
    var groups = {};
    form.querySelectorAll("input, select, textarea").forEach(function (el) {
      if (!el.name || el.type === "submit" || el.type === "button") return;
      var key = labelFor(form, el);
      var value;
      if (el.type === "radio" || el.type === "checkbox") {
        if (!el.checked) return;
        var lab = form.querySelector('label[for="' + el.id + '"]');
        value = lab ? lab.textContent.trim() : el.value;
        if (el.type === "checkbox" && !el.closest("fieldset")) value = "Yes";
      } else {
        value = (el.value || "").trim();
        if (!value) return;
      }
      if (groups[key]) { groups[key].push(value); return; }
      groups[key] = [value];
      rows.push(key);
    });
    return rows.map(function (k) { return k.replace(/:\s*$/, "") + ": " + groups[k].join("; "); }).join("\n");
  }

  function validate(form) {
    var amount = form.querySelector('input[name="amount"]');
    if (amount) {
      var n = parseFloat(String(amount.value).replace(/[$,\s]/g, ""));
      amount.setCustomValidity(isFinite(n) && n > 0 ? "" : "Please enter a gift amount, e.g. 50.");
    }
    if (!form.checkValidity()) { form.reportValidity(); return false; }
    return true;
  }

  function mailtoFallback(form, status, subject, extraHtml) {
    var href = emailLink(subject, summarize(form));
    window.location.href = href;
    setStatus(status, "info",
      "Your email app should open with a message to us already filled in &mdash; press <strong>Send</strong> to finish. " +
      "Nothing opened? Email us at <a href=\"" + href + "\">" + SITE.email + "</a>." + (extraHtml || ""));
  }

  // Volunteer, contact, newsletter: POST to an endpoint, else email fallback.
  function initEndpointForm(formSelector, statusSelector, key, subject, successMessage) {
    var form = document.querySelector(formSelector);
    if (!form) return;
    var status = document.querySelector(statusSelector);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate(form)) return;
      var endpoint = SITE.endpoints[key];
      if (!endpoint) { mailtoFallback(form, status, subject); return; }
      var button = form.querySelector('[type="submit"]');
      if (button) button.disabled = true;
      setStatus(status, "info", "Sending&hellip;");
      var data = new FormData(form);
      data.append("_subject", subject);
      fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } })
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          setStatus(status, "ok", successMessage);
          form.reset();
        })
        .catch(function () {
          mailtoFallback(form, status, subject);
        })
        .then(function () { if (button) button.disabled = false; });
    });
  }

  // Giving & membership: redirect to the matching Zeffy page.
  function initGivingForm(formSelector, statusSelector, key, subject, noUrlHtml, useMailto) {
    var form = document.querySelector(formSelector);
    if (!form) return;
    var status = document.querySelector(statusSelector);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate(form)) return;
      var url = SITE.zeffy[key];
      if (url) {
        setStatus(status, "info", "Taking you to our secure Zeffy page to finish&hellip;");
        window.location.href = url;
        return;
      }
      if (useMailto) { mailtoFallback(form, status, subject, " " + noUrlHtml); return; }
      setStatus(status, "info", noUrlHtml.replace("{{mailto}}", emailLink(subject, summarize(form))));
    });
  }

  var checkTo = "a check payable to <strong>Friends of the Newark Free Library</strong> to PO Box 5539, Newark, DE 19714";
  var campaignCheckTo = "a check payable to <strong>Friends of the Newark Free Library</strong> to the Capital Campaign Committee, PO Box 8093, Newark, DE 19714";
  var mailCheck = "In the meantime, you can mail " + checkTo + ".";

  function initForms() {
    initEndpointForm("#newsletter-form", "#newsletter-status", "newsletter", "Email blast signup",
      "Thanks &mdash; you're on the list. Watch your inbox for our next email blast.");
    initEndpointForm("#newsletter-form-2", "#news-status", "newsletter", "Newsletter signup",
      "Thanks &mdash; you're on the list. Watch your inbox for our next newsletter.");
    initEndpointForm("#volunteer-form", "#volunteer-status", "volunteer", "Volunteer interest",
      "Thank you! A Friends volunteer will be in touch soon.");
    initEndpointForm("#contact-form", "#contact-status", "contact", "Website message",
      "Message sent &mdash; thank you. We'll reply by email as soon as we can.");
    initGivingForm("#campaign-form", "#campaign-status", "campaign", "Library Campaign gift",
      "Online giving to the Capital Campaign is opening soon. In the meantime, you can mail " + campaignCheckTo + "." +
      " Please note &ldquo;Capital Campaign&rdquo; on the memo line, or <a href=\"{{mailto}}\">email us</a> and we'll follow up.");
    initGivingForm("#annual-form", "#annual-status", "annual", "Annual Appeal gift",
      "Online giving to the Annual Appeal is opening soon. " + mailCheck +
      " Please note &ldquo;Annual Appeal&rdquo; on the memo line, or <a href=\"{{mailto}}\">email us</a> and we'll follow up.");
    initGivingForm("#join-form", "#join-status", "membership", "Membership application",
      "For levels with dues, please mail " + checkTo + ".", true);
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
    initForms();
  });
})();

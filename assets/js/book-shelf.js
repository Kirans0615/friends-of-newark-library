/*
 * Friends of the Newark Free Library — 3D category shelf.
 * Vanilla port of a CSS-3D "book carousel" concept, adapted honestly:
 * rather than inventing specific book titles/covers that aren't real
 * inventory, each "spine" represents a real used-book-sale category.
 * Click a spine to open it like a book and read what's typically in it.
 * Zero dependencies. Respects prefers-reduced-motion (see init()).
 */
(function () {
  "use strict";

  var CATEGORIES = [
    { title: "Fiction & Mystery", color: "#2d3591", spineW: 46, h: 300, blurb: "Novels, thrillers, and well-loved mysteries, usually $1–2 each." },
    { title: "Children's & YA", color: "#78b042", textColor: "#15171c", spineW: 60, h: 260, blurb: "Picture books, chapter books, and teen reads — a favorite table for families." },
    { title: "Local & Delaware", color: "#e09a2e", textColor: "#15171c", spineW: 30, h: 290, blurb: "Books about Newark, New Castle County, and Delaware history." },
    { title: "Cookbooks & Crafts", color: "#4a7a26", spineW: 38, h: 270, blurb: "Cookbooks, gardening, crafting, and hobby guides." },
    { title: "History & Biography", color: "#1e2566", spineW: 52, h: 310, blurb: "Nonfiction, biographies, and history from every era." },
    { title: "Vinyl, DVDs & Media", color: "#78b042", textColor: "#15171c", spineW: 34, h: 250, blurb: "Records, films, and audiobooks donated alongside the books." },
    { title: "Classics & Literature", color: "#2d3591", spineW: 44, h: 300, blurb: "Literary fiction and classics, often donated from personal libraries." },
    { title: "Puzzles & Library of Things", color: "#e09a2e", textColor: "#15171c", spineW: 56, h: 240, blurb: "Puzzles, games, and the kinds of things our Library of Things lends." },
  ];

  var OPEN_W = 196;
  var GAP = 64;

  function smoothstep(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function clampN(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function buildShelf(root) {
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var stage = document.createElement("div");
    stage.className = "shelf-stage";
    var track = document.createElement("div");
    track.className = "shelf-track";
    stage.appendChild(track);
    root.appendChild(stage);

    var readout = document.createElement("div");
    readout.className = "shelf-readout";
    root.appendChild(readout);

    var panel = document.createElement("div");
    panel.className = "shelf-panel";
    panel.setAttribute("role", "region");
    panel.setAttribute("aria-live", "polite");
    root.appendChild(panel);

    function renderPanel(cat) {
      panel.innerHTML =
        '<h3>' + cat.title + '</h3><p>' + cat.blurb + '</p>' +
        '<a class="btn btn-outline" href="book-sales.html#donate-books">Donate books in this category</a>';
    }

    var INITIAL_INDEX = 3;
    var state = { target: INITIAL_INDEX, current: INITIAL_INDEX, opened: -1, dragging: false, startX: 0, scrollStart: 0 };
    renderPanel(CATEGORIES[INITIAL_INDEX]);

    var wrappers = CATEGORIES.map(function (cat, i) {
      var wrap = document.createElement("div");
      wrap.className = "shelf-book";
      wrap.setAttribute("role", "button");
      wrap.setAttribute("tabindex", "0");
      wrap.setAttribute("aria-label", "Open " + cat.title + " shelf");

      var book = document.createElement("div");
      book.className = "shelf-book-inner";
      book.style.height = cat.h + "px";

      var spine = document.createElement("div");
      spine.className = "shelf-face shelf-spine";
      spine.style.width = cat.spineW + "px";
      spine.style.left = -cat.spineW / 2 + "px";
      spine.style.background = cat.color;
      spine.innerHTML = '<span style="color:' + (cat.textColor || "#fff") + '">' + cat.title + "</span>";

      var cover = document.createElement("div");
      cover.className = "shelf-face shelf-cover";
      cover.style.width = OPEN_W + "px";
      cover.style.background = "linear-gradient(160deg," + cat.color + "," + cat.color + "cc)";
      cover.innerHTML = '<span style="color:' + (cat.textColor || "#fff") + '">' + cat.title + "</span>";

      var page = document.createElement("div");
      page.className = "shelf-face shelf-page";
      page.innerHTML = '<div class="shelf-page-inner"><p class="shelf-eyebrow">At the next sale</p><h4>' + cat.title + "</h4><p>" + cat.blurb + "</p></div>";

      book.appendChild(cover);
      book.appendChild(page);
      book.appendChild(spine);
      wrap.appendChild(book);
      track.appendChild(wrap);

      function activate() {
        if (Math.round(state.current) === i) {
          var next = state.opened === i ? -1 : i;
          state.opened = next;
          if (next !== -1) renderPanel(cat);
        } else {
          state.target = i;
        }
      }
      wrap.addEventListener("click", activate);
      wrap.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(); }
      });

      return wrap;
    });

    var spineWidths = CATEGORIES.map(function (c) { return c.spineW; });

    function layout() {
      state.current += (state.target - state.current) * 0.1;
      var positions = [];
      var left = 0;
      for (var i = 0; i < CATEGORIES.length; i++) {
        positions[i] = left;
        var openness = Math.max(0, 1 - Math.abs(i - state.current));
        var eo = smoothstep(openness);
        var w = spineWidths[i] + eo * (OPEN_W - spineWidths[i]);
        left += w + GAP;
      }
      function centerOf(i, prog) {
        var openness = Math.max(0, 1 - Math.abs(i - prog));
        var eo = smoothstep(openness);
        var w = spineWidths[i] + eo * (OPEN_W - spineWidths[i]);
        return positions[i] + w / 2;
      }
      var prev = Math.floor(state.current);
      var next = clampN(prev + 1, 0, CATEGORIES.length - 1);
      var frac = state.current - prev;
      var cameraX = centerOf(prev, state.current) * (1 - frac) + centerOf(next, state.current) * frac;

      var activeIndex = clampN(Math.round(state.current), 0, CATEGORIES.length - 1);
      readout.textContent = CATEGORIES[activeIndex].title;

      wrappers.forEach(function (wrap, i) {
        var diff = i - state.current;
        var openness = Math.max(0, 1 - Math.abs(diff));
        var eo = smoothstep(openness);
        var x = positions[i] - cameraX + (1 - eo) * (spineWidths[i] / 2);
        var rotateY = (1 - eo) * 82;
        var z = eo * 44;
        var isOpen = state.opened === i;
        var openY = isOpen ? -60 : 0;
        var openZ = isOpen ? 90 : 0;

        wrap.style.zIndex = String(100 - Math.round(Math.abs(diff) * 10));
        wrap.style.transform = "translateX(" + x + "px) translateY(" + openY + "px) translateZ(" + (z + openZ) + "px)";
        wrap.classList.toggle("is-active", Math.round(state.current) === i);
        wrap.classList.toggle("is-open", isOpen);

        var inner = wrap.querySelector(".shelf-book-inner");
        inner.style.transform = "rotateY(" + (isOpen ? rotateY - 36 : rotateY) + "deg)";
      });
    }

    var raf;
    function tick() { layout(); raf = requestAnimationFrame(tick); }

    if (reduceMotion) {
      // Static, accessible fallback: lay spines out flat, no RAF loop, no 3D.
      stage.classList.add("is-static");
      layout();
    } else {
      tick();
    }

    /* Drag / wheel input */
    function onWheel(e) {
      state.target = clampN(state.target + Math.sign(e.deltaY) * 0.28, 0, CATEGORIES.length - 1);
    }
    function onDown(clientX) { state.dragging = true; state.startX = clientX; state.scrollStart = state.target; }
    function onMove(clientX) {
      if (!state.dragging) return;
      state.target = clampN(state.scrollStart + (clientX - state.startX) * -0.012, 0, CATEGORIES.length - 1);
    }
    function onUp() { state.dragging = false; }

    stage.addEventListener("wheel", onWheel, { passive: true });
    stage.addEventListener("mousedown", function (e) { onDown(e.clientX); });
    window.addEventListener("mousemove", function (e) { onMove(e.clientX); });
    window.addEventListener("mouseup", onUp);
    stage.addEventListener(
      "touchstart",
      function (e) { onDown(e.touches[0].clientX); },
      { passive: true }
    );
    stage.addEventListener(
      "touchmove",
      function (e) { onMove(e.touches[0].clientX); },
      { passive: true }
    );
    stage.addEventListener("touchend", onUp);

    /* Prev/next buttons for keyboard + non-drag users */
    var controls = document.createElement("div");
    controls.className = "shelf-controls";
    controls.innerHTML =
      '<button type="button" class="shelf-btn" data-dir="-1" aria-label="Previous category">←</button>' +
      '<button type="button" class="shelf-btn" data-dir="1" aria-label="Next category">→</button>';
    controls.addEventListener("click", function (e) {
      var btn = e.target.closest(".shelf-btn");
      if (!btn) return;
      state.target = clampN(state.target + parseInt(btn.dataset.dir, 10), 0, CATEGORIES.length - 1);
      if (reduceMotion) layout();
    });
    root.appendChild(controls);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var root = document.querySelector("[data-book-shelf]");
    if (root) buildShelf(root);
  });
})();

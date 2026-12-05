/*
 * Friends of the Newark Free Library — scroll-tilt reveal.
 * Vanilla port of a scroll-linked 3D tilt/scale reveal: as the user
 * scrolls the containing section into view, a card rotates from a
 * slight tilt to flat and scales up slightly. GPU-friendly (transform
 * only), rAF-batched, and fully inert under prefers-reduced-motion.
 */
(function () {
  "use strict";

  function initTilt() {
    var frames = document.querySelectorAll("[data-tilt-frame]");
    if (!frames.length) return;
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return; // CSS already shows the flat, final state.

    var items = Array.prototype.map.call(frames, function (frame) {
      return { frame: frame, card: frame.querySelector(".tilt-card") };
    });

    var ticking = false;

    function update() {
      ticking = false;
      var vh = window.innerHeight;
      items.forEach(function (item) {
        var rect = item.frame.getBoundingClientRect();
        // progress: 0 when frame top is at bottom of viewport, 1 when frame top reaches viewport top
        var raw = 1 - rect.top / vh;
        var progress = Math.max(0, Math.min(1, raw));
        var rotate = 18 * (1 - progress);
        var scale = 0.93 + 0.07 * progress;
        item.card.style.transform = "rotateX(" + rotate + "deg) scale(" + scale + ")";
      });
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  }

  document.addEventListener("DOMContentLoaded", initTilt);
})();

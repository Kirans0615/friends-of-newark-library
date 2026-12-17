/*
 * Friends of the Newark Free Library — React + Framer Motion islands.
 * Loaded as a plain ES module (see import map in index.html) — no build
 * step. Everything here is additive: the HTML already contains correct,
 * final content, so if this module (or its CDN) fails to load, the page
 * is simply the static version with no broken or missing content.
 */
import { animate } from "framer-motion";
import React from "react";
import { createRoot } from "react-dom/client";

var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Hero entrance (vanilla Framer Motion — no React needed) ----------
 * The headline keeps its own existing letter-reveal (site.js initCharReveal);
 * this animates the kicker, lede, and buttons in around it.
 */
function animateHero() {
  if (reduceMotion) return;
  var items = [
    document.querySelector(".hero-kicker"),
    document.querySelector(".hero .lede"),
    document.querySelector(".hero-actions")
  ].filter(Boolean);
  items.forEach(function (el, i) {
    el.style.opacity = "0";
    animate(
      el,
      { opacity: [0, 1], transform: ["translateY(24px)", "translateY(0px)"] },
      { duration: 0.7, delay: 0.5 + i * 0.15, easing: [0.16, 1, 0.3, 1] }
    );
  });
}

/* ---------- Animated stat counters (real React + Framer Motion) ----------
 * Only elements with [data-count] are touched; the visible static number
 * already in the markup is the permanent fallback until this mounts.
 */
function Counter(props) {
  var ref = React.useRef(null);
  // Start on the real value so the number is never wrong if the
  // count-up never runs (e.g. element never scrolls into view).
  var formatted = props.prefix + props.target.toLocaleString("en-US") + props.suffix;
  var state = React.useState(formatted);
  var display = state[0];
  var setDisplay = state[1];

  React.useEffect(function () {
    var node = ref.current;
    if (!node) return;
    if (reduceMotion) {
      setDisplay(props.prefix + props.target.toLocaleString("en-US") + props.suffix);
      return;
    }
    var started = false;
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !started) {
            started = true;
            animate(0, props.target, {
              duration: 1.6,
              easing: [0.16, 1, 0.3, 1],
              onUpdate: function (v) {
                setDisplay(props.prefix + Math.round(v).toLocaleString("en-US") + props.suffix);
              }
            });
            observer.disconnect();
          }
        });
      },
      { threshold: 0.4 }
    );
    observer.observe(node);
    return function () { observer.disconnect(); };
  }, [props.target, props.prefix, props.suffix]);

  return React.createElement("span", { ref: ref }, display);
}

function mountCounters() {
  document.querySelectorAll(".stat-value[data-count]").forEach(function (el) {
    var target = Number(el.dataset.count);
    if (!isFinite(target)) return;
    createRoot(el).render(
      React.createElement(Counter, { target: target, prefix: el.dataset.prefix || "", suffix: el.dataset.suffix || "" })
    );
  });
}

animateHero();
mountCounters();

/*
 * Friends of the Newark Free Library — Framer Motion hero entrance.
 * Loaded as a plain ES module (see import map in index.html) — no build
 * step. Additive only: the HTML already contains correct, final content,
 * so if this module (or its CDN) fails to load, the page is simply the
 * static version with no broken or missing content.
 *
 * This file used to also mount a React stat-counter component, but the
 * [data-count] attributes it looked for were removed site-wide in the
 * 2026-12-16 QA pass (unconfirmed campaign figures). Nothing on the site
 * uses React anymore, so it was dropped here along with the react /
 * react-dom/client entries in index.html's import map.
 */
import { animate } from "framer-motion";

var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Hero entrance ----------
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

animateHero();

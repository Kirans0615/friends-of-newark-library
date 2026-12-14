# Friends of the Newark Free Library — website

A full, from-scratch rebuild of `friendsofthenewarkfreelibrary.com`: a self-contained static site (plain HTML/CSS/JS, no build step, no framework) that you can deploy as-is to any static host.

Read `ASSUMPTIONS.md` first — it lists every judgment call made while filling gaps the source audit didn't cover, and what it deliberately left out rather than invent.

## Running it locally

No build step. Any static file server works:

```bash
cd site
python3 -m http.server 8000
# open http://localhost:8000
```

or `npx serve`, or just open `index.html` directly in a browser (everything except the two Google Maps/Zeffy iframes works fine from `file://`, too).

## Deploying it

Upload the contents of this `site/` folder to any static host — GitHub Pages, Netlify, Vercel, Cloudflare Pages, or traditional hosting. There is nothing to build or install. Point your domain's DNS/host settings at wherever you upload it, same as any static site.

**Before you go live**, double-check:
- Every page's canonical/Open Graph URLs, `sitemap.xml`, and `robots.txt` now point at the real domain, `https://friendsofthenewarkfreelibrary.com/` — confirm DNS is pointed here before removing any placeholder you were using elsewhere.

## Project structure

```
site/
├── index.html, about.html, new-library.html, events.html,
│   book-sales.html, volunteer.html, join-give.html, join.html,
│   donate.html, news.html, board.html, contact.html, 404.html
├── favicon.ico
├── robots.txt, sitemap.xml
└── assets/
    ├── css/site.css        — the entire design system (one file)
    ├── js/
    │   ├── site.js          — nav, scroll-reveal, form stubs, headline animation
    │   ├── book-shelf.js    — the 3D category "shelf" on book-sales.html
    │   └── scroll-tilt.js   — the scroll-driven tilt reveal on new-library.html
    └── images/
        ├── icons/           — logo, favicon, and app-icon variants
        ├── renderings/      — the architect's (Quinn Evans) renderings & floor plans
        └── photos/          — real community photos (parade, storytime, etc.)
```

Every page repeats the same header/footer markup rather than using includes — this keeps the site truly dependency-free and works identically whether it's opened from a file, a subfolder, or a CDN. If you'd rather not hand-edit nav/footer across 13 files when something changes, see "Turning this into a build" below.

## Forms — what's real and what's a stub

**Nothing on this site has a backend yet.** Every form (newsletter, volunteer, join, donate, contact) is a fully working, validated front end that intercepts its own submit, shows a success message, and does nothing else. This was a deliberate choice: the brief asked for a static site with "no backend required unless a feature needs one — if so, stub it cleanly and document it." Here's how to wire each one up for real, roughly fastest-to-slowest:

1. **Formspree / Getform / Basin (~10 minutes each).** Point the `<form>`'s `action` at the service's endpoint, add their required hidden field, and delete the matching `preventDefault()` block in `assets/js/site.js`'s `initStubForm()` (or just let their JS snippet take over). Good for: volunteer form, contact form.
2. **Zeffy (recommended — it's already your donations/membership/ticketing platform, no platform fee).** For `join.html` and `donate.html`, replace the form with Zeffy's embed code for your membership/donation form, or keep this page as a styled "intake" step and have its submit handler redirect to your real Zeffy URL with the collected values appended as query params. Zeffy's own embed is also what should replace the placeholder block on `events.html`.
3. **A Google Sheet via Apps Script, or a mail-forwarding service (e.g. Mailgun, a simple serverless function).** Any of the above forms can instead POST to a tiny script that appends a row or sends you an email. This is the cheapest "real backend" if you don't want a third-party form service.
4. **Newsletter signups** (`index.html` and `news.html`) — point the form at your email provider's signup endpoint (Mailchimp, Buttondown, etc.); most provide a copy-paste `<form action>` for exactly this.

## Content still needed from you

Flagged in-page as well, but collected here:

- **Board member names/photos** (`board.html`) — the old site never listed any; add your current roster.
- **Bylaws & strategic plan PDFs** (`board.html`) — link placeholders are ready, just point them at real files.
- **Newsletter PDFs** (`news.html`) — four real dates are listed (Oct 2026, Feb 2026, Sep 2025, May 2025, correctly reverse-chronological this time); link each to its actual file.
- **Temporary library location/hours** during construction — the site intentionally points visitors to New Castle County Libraries for this rather than guessing, since the Friends group doesn't run library operations.
- **Newsletter frequency** (`join.html`) — the brochure left this blank; copy currently avoids stating a specific number of issues per year.
- **Business/Civic Organization membership rate** (`join.html`) — shown as "contact us for rates" until a real number is confirmed.
- **Current campaign total** (`index.html`, `donate.html`, `new-library.html`) — the $38,000+ figure is carried over from the original audit, not re-confirmed against the brochure; update it to the current total before launch.
- **Zeffy fund IDs for the Library Campaign and Annual Appeal** (`donate.html`) — the two giving cards are now fully separate forms; make sure they're wired to two distinct Zeffy campaigns so the totals are never combined.
- **Zeffy embed codes** for events, donations, and membership (see "Forms" above).

## Accessibility & performance notes

- Semantic landmarks (`header`, `nav`, `main`, `footer`), one `<h1>` per page, logical heading order — the audit's #1 and #2 complaints.
- Every content image has real, specific alt text (the audit's #3 complaint — the old site had 90+ images with none).
- Visible focus rings (`:focus-visible`) everywhere, keyboard-operable mobile nav and book shelf, `aria-live` status regions on every form.
- Every animation respects `prefers-reduced-motion: reduce` — the hero's Ken Burns pan, the headline letter-reveal, the book shelf's 3D motion, and the scroll-tilt all either stop or fall back to a static, still-accessible layout.
- All motion is GPU-friendly (`transform`/`opacity`/`filter` only — no layout-triggering properties animated).
- Images are resized and compressed for the web (not the 3–4 MB camera-resolution originals) and every below-the-fold image uses `loading="lazy"`.
- Meta descriptions, canonical tags, Open Graph tags, and a favicon on every page — all absent on the old site per the audit.

## Turning this into a build (optional)

If thirteen copies of the same header/footer ever gets annoying to maintain by hand, the lowest-effort upgrade is Eleventy (`@11ty/eleventy`) with each page as a template extending one `base.njk` layout — it outputs the exact same static HTML, so nothing above changes for visitors or hosting. This wasn't done by default because the brief asked for something deployable as-is, with no build step required.

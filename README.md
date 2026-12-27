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

or `npx serve`, or just open `index.html` directly in a browser (everything except the Google Maps iframe works fine from `file://`, too).

## Deploying it

**Do not deploy this to Netlify.** The Friends' website, member records, and connected email blast run on **Wild Apricot**, and online payments (membership dues, Library Campaign gifts, event tickets) go through **Zeffy** forms embedded in those Wild Apricot pages. Adding a Netlify-hosted custom backend on top would mean reconciling yet another system. Two ways to use this rebuild without breaking that:

1. **Point your domain at Wild Apricot and bring this design into it** (recommended). Wild Apricot supports a custom domain and a custom theme/HTML, so the site, member records, events, and the email blast stay where they are, the Zeffy payment forms stay embedded as they are today, and `friendsofthenewarkfreelibrary.com` keeps resolving to Wild Apricot the way it does today.
2. **Host this static build elsewhere (GitHub Pages, Vercel, Cloudflare Pages — anything but Netlify) as the public-facing site**, and keep every transactional step — Join, Support Us, the email-blast signup — redirecting out to the real Zeffy forms. That's how every giving/membership form on this site is already wired (see "Forms" below).

Either way, there's nothing to build or install here — it's plain HTML/CSS/JS.

**Before you go live**, double-check:
- Every page's canonical/Open Graph URLs, `sitemap.xml`, and `robots.txt` now point at the real domain, `https://friendsofthenewarkfreelibrary.com/` — confirm DNS is pointed here before removing any placeholder you were using elsewhere.

## Integrating into Wild Apricot

This was audited end-to-end on 2026-12-18 (see `ASSUMPTIONS.md`'s "Pre-Wild-Apricot integration audit" entry for the full list of what was checked and fixed). The code itself is clean — no broken links or anchors, no missing `alt` text, no console errors, valid HTML, every form wired to something real. What's left is specific to moving plain static HTML into Wild Apricot's platform:

1. **Page URLs will change, and every internal link needs to follow.** Every page here links to its neighbors by filename (`about.html`, `donate.html#campaign`, etc.), and Wild Apricot assigns its own URL per page when you create it there. Decide each new page's URL *before* pasting content in, then do one careful find-and-replace pass of every `href="...html"` (nav, footer, buttons, cross-page links like `donate.html#campaign` and `about.html#what-we-do`) across all 13 pages to match. Don't skip this for even one link — a missed one is a dead link on a live site, not a 404 you'll notice locally.
2. **Keep shared CSS/JS out of individual page content.** Wild Apricot's page/content editor can rewrite or strip raw `<script>`/`<link>` tags pasted into a normal content block. Add `assets/css/site.css`'s contents, the Google Fonts `<link>`, and the GSAP/ScrollTrigger `<script>` tags once, site-wide, through Wild Apricot's own "custom CSS" and header/footer code injection settings (Settings → Website → Advanced, or your plan's equivalent) rather than repeating them on every page — safer than hoping 13 copy-pasted `<head>` blocks all survive the editor untouched.
3. **The import map + ES module on the homepage is the single most fragile piece.** `index.html`'s `<script type="importmap">` and `<script type="module" src="assets/js/hero-motion.js">` (a small Framer-Motion-only hero fade-in — the React dependency this used to have was dead code and was removed in the 2026-12-18 audit) depend on the browser loading real `<script>` tags in order. If Wild Apricot's editor mangles this, the page still works — it's progressive enhancement with no required content behind it — but test it on the actual Wild Apricot page after pasting, don't assume.
4. **Upload every file under `assets/`** (images, `site.css`, the four `.js` files, `hero.mp4`, the icon/favicon set) to Wild Apricot's file manager, then repoint every `src="assets/..."` and `href="assets/..."` to wherever Wild Apricot serves them from. Four images in `assets/images/` aren't referenced by any page (`icon-16.png`, `mark-source.png`, `imagine-more-cover.jpg`, `bill-signing-day.jpg`) — skip uploading those unless you plan to use them.
5. **Treat the Join/Support Us/Volunteer forms as a front door, not the final data entry.** Right now they collect fields, then redirect to the matching Zeffy form in `SITE.zeffy` (see "Forms" above), where the visitor re-enters their details. Once you're inside Wild Apricot, the cleaner move is to embed the Zeffy forms directly (as the live Join and Campaign Donations pages already do) instead of keeping two layers of data entry.
6. **Everything in "Content still needed from you" above is still the authoritative gap list** — the Annual Appeal giving form, form endpoints, and so on. Fill those in before calling this done, wherever it ends up hosted.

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
    │   ├── site.js          — nav, scroll-reveal, form wiring (SITE config), headline animation
    │   ├── book-shelf.js    — the 3D category "shelf" on book-sales.html
    │   ├── scroll-tilt.js   — the scroll-driven tilt reveal on new-library.html
│   └── hero-motion.js    — homepage hero entrance animation (progressive enhancement)
    └── images/
        ├── icons/           — logo, favicon, and app-icon variants
        ├── og-share.jpg     — 1200×630 social share image (logo over the plaza rendering)
        ├── renderings/      — the architect's (Quinn Evans) renderings & floor plans
        └── photos/          — real community photos (parade, storytime, etc.)
```

Every page repeats the same header/footer markup rather than using includes — this keeps the site truly dependency-free and works identically whether it's opened from a file, a subfolder, or a CDN. If you'd rather not hand-edit nav/footer across 13 files when something changes, see "Turning this into a build" below.

## Forms: how they work and how to connect them

Every form submits somewhere real, and nothing ever shows "sent" unless it was. All wiring lives in one place: the `SITE` config block near the bottom of `assets/js/site.js`.

```js
zeffy:     { campaign: "https://www.zeffy.com/donation-form/…", annual: "", membership: "https://www.zeffy.com/ticketing/…" },
endpoints:   { volunteer: "", contact: "", newsletter: "" }
```

| Form | Page | When its URL is set | While it's blank (current state) |
|---|---|---|---|
| Library Campaign gift | `donate.html` | Redirects to `zeffy.campaign` (set) | Shows "online giving opening soon" + mail-a-check instructions (memo: Library Campaign) + a pre-filled email link |
| Annual Appeal gift | `donate.html` | Redirects to `zeffy.annual` (blank: no Zeffy form exists yet) | Same, memo: Annual Appeal |
| Membership | `join.html` | Redirects to `zeffy.membership` (set) | Opens the visitor's email app with their details filled in, plus mail-a-check instructions |
| Volunteer | `volunteer.html` | POSTs to `endpoints.volunteer`, confirms on success | Opens a pre-filled email to FriendsofNewarkFreeLibrary@gmail.com |
| Contact | `contact.html` | POSTs to `endpoints.contact` | Same |
| Email blast / newsletter (2 forms) | `index.html`, `news.html` | POSTs to `endpoints.newsletter` | Same |

If an endpoint is set but the POST fails, the form falls back to the pre-filled email automatically.

**To go live:**
1. **Zeffy (payments):** the Friends' existing site already takes dues, Library Campaign gifts, and event tickets through Zeffy. `SITE.zeffy.campaign` and `SITE.zeffy.membership` are set to the same Zeffy forms the live site uses. An Annual Appeal form doesn't exist on Zeffy yet: create one (kept separate so Campaign and Appeal totals are never combined) and paste its URL into `SITE.zeffy.annual`. Until then that form falls back to mail-a-check instructions.
2. **Formspree (free tier is fine) for everything that isn't money:** create a form at formspree.io, copy its endpoint (`https://formspree.io/f/xxxxxxx`) into `SITE.endpoints.volunteer`, `.contact`, and `.newsletter` (one form can serve all three; each submission carries a `_subject`). Any service that accepts a multipart POST and returns 2xx works, so Getform, Basin, or a Google Apps Script web app are drop-in alternatives.
3. **Events calendar:** `events.html` currently points visitors to Facebook and the newsletter for dates. Once Wild Apricot's own events/calendar widget is live, embed it in the "Find the next event" section so dates there are always current without hand-editing this page.
4. **The homepage/footer email-blast signup vs. the quarterly newsletter on `news.html`** are two different cadences sharing one `endpoints.newsletter` POST target — that's fine as long as whatever list tool sits behind that endpoint (or Wild Apricot's own contact/email-blast list) can tag or segment the two, since right now both submissions look identical to the endpoint.

## Publishing to the live Wild Apricot site

There is no deploy script. Edits are pasted into the Wild Apricot admin by hand (site admin login needed): the stylesheet under **Website > CSS**, page text through each gadget's **Edit HTML**. `wild-apricot-live/` holds copies of what is published.

**Mailing addresses:** PO Box 5539 is general mail (Friends of the Newark Free Library). PO Box 8093 is for new-library gifts (Capital Campaign Committee). Keep both labelled wherever an address appears.

## Content still needed from you

Nothing below is shown to visitors as a placeholder. Each spot uses neutral, true copy until the real content arrives.

- **Campaign "raised so far" total.** The raised amount and progress bar are hidden site-wide; only the $1.2 million goal is shown. When you have a confirmed figure, add it in one place (the stat block on `index.html`) and mirror it on `donate.html` and `new-library.html`.
- **A Zeffy Annual Appeal form and a Formspree endpoint.** See "Forms" above.
- **The QR code on `join.html`** points at the Zeffy membership page (generated live by api.qrserver.com). Repoint it by editing the URL-encoded `data=` parameter.
- **Additional social links beyond Facebook** (`facebook.com/FNFLib`). The footer's `.footer-social` icon row is built to add more icons the same way once a real Instagram/X/etc. handle exists.
- **Newsletter PDFs** (`news.html`): each "Request a copy" link is a pre-filled email; swap for the PDF path once uploaded.
- **Newsletter frequency** (`join.html`): copy says "throughout the year."
- **Building specifics.** Seat counts, room counts and parking numbers from the design documents were removed from page copy (only room *types* remain, flagged "details may change"). Re-add numbers once the county confirms final figures.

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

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

**Do not deploy this to Netlify.** The Friends already run membership dues, donations, event tickets, and the connected email blast through **Wild Apricot** — that's the one platform that actually touches money and mail here, and splitting payment processing across two different providers (Wild Apricot *and* a Netlify-hosted custom backend) would mean reconciling two systems instead of one. Two ways to use this rebuild without breaking that:

1. **Point your domain at Wild Apricot and bring this design into it** (recommended). Wild Apricot supports a custom domain and a custom theme/HTML, so membership, donations, events, and the email blast all stay wired to the system that already collects the money, and `friendsofthenewarkfreelibrary.com` keeps resolving to Wild Apricot the way it does today.
2. **Host this static build elsewhere (GitHub Pages, Vercel, Cloudflare Pages — anything but Netlify) as the public-facing site**, and keep every transactional step — Join, Support Us, the email-blast signup — redirecting out to the real Wild Apricot URLs. That's how every giving/membership form on this site is already wired (see "Forms" below).

Either way, there's nothing to build or install here — it's plain HTML/CSS/JS.

**Before you go live**, double-check:
- Every page's canonical/Open Graph URLs, `sitemap.xml`, and `robots.txt` now point at the real domain, `https://friendsofthenewarkfreelibrary.com/` — confirm DNS is pointed here before removing any placeholder you were using elsewhere.

## Integrating into Wild Apricot

This was audited end-to-end on 2026-12-18 (see `ASSUMPTIONS.md`'s "Pre-Wild-Apricot integration audit" entry for the full list of what was checked and fixed). The code itself is clean — no broken links or anchors, no missing `alt` text, no console errors, valid HTML, every form wired to something real. What's left is specific to moving plain static HTML into Wild Apricot's platform:

1. **Page URLs will change, and every internal link needs to follow.** Every page here links to its neighbors by filename (`about.html`, `donate.html#campaign`, etc.), and Wild Apricot assigns its own URL per page when you create it there. Decide each new page's URL *before* pasting content in, then do one careful find-and-replace pass of every `href="...html"` (nav, footer, buttons, cross-page links like `donate.html#campaign` and `about.html#what-we-do`) across all 13 pages to match. Don't skip this for even one link — a missed one is a dead link on a live site, not a 404 you'll notice locally.
2. **Keep shared CSS/JS out of individual page content.** Wild Apricot's page/content editor can rewrite or strip raw `<script>`/`<link>` tags pasted into a normal content block. Add `assets/css/site.css`'s contents, the Google Fonts `<link>`, and the GSAP/ScrollTrigger `<script>` tags once, site-wide, through Wild Apricot's own "custom CSS" and header/footer code injection settings (Settings → Website → Advanced, or your plan's equivalent) rather than repeating them on every page — safer than hoping 13 copy-pasted `<head>` blocks all survive the editor untouched.
3. **The import map + ES module on the homepage is the single most fragile piece.** `index.html`'s `<script type="importmap">` and `<script type="module" src="assets/js/hero-motion.js">` (a small Framer-Motion-only hero fade-in — the React dependency this used to have was dead code and was removed in the 2026-12-18 audit) depend on the browser loading real `<script>` tags in order. If Wild Apricot's editor mangles this, the page still works — it's progressive enhancement with no required content behind it — but test it on the actual Wild Apricot page after pasting, don't assume.
4. **Upload every file under `assets/`** (images, `site.css`, the four `.js` files, `hero.mp4`, the icon/favicon set) to Wild Apricot's file manager, then repoint every `src="assets/..."` and `href="assets/..."` to wherever Wild Apricot serves them from. Four images in `assets/images/` aren't referenced by any page (`icon-16.png`, `mark-source.png`, `imagine-more-cover.jpg`, `bill-signing-day.jpg`) — skip uploading those unless you plan to use them.
5. **Treat the Join/Support Us/Volunteer forms as a front door, not the final data entry.** Right now they collect fields, then redirect to a blank `SITE.wildApricot` URL (see "Forms" above) — Wild Apricot doesn't document pre-fill parameters, so whoever fills this out will likely re-enter their info on Wild Apricot's real membership/donation page anyway. Once you're inside Wild Apricot, the cleaner long-term move is to replace these intake forms with Wild Apricot's own native membership-application, donation, and event-registration modules directly (embedded or linked), rather than keeping two layers of data entry indefinitely.
6. **Everything in "Content still needed from you" above is still the authoritative gap list** — the real Wild Apricot URLs, the QR code's destination, the board roster, the bylaws/strategic-plan PDFs, and so on. Fill those in before calling this done, wherever it ends up hosted.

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
wildApricot: { campaign: "", annual: "", membership: "" },
endpoints:   { volunteer: "", contact: "", newsletter: "" }
```

| Form | Page | When its URL is set | While it's blank (current state) |
|---|---|---|---|
| Library Campaign gift | `donate.html` | Redirects to `wildApricot.campaign` | Shows "online giving opening soon" + mail-a-check instructions (memo: Library Campaign) + a pre-filled email link |
| Annual Appeal gift | `donate.html` | Redirects to `wildApricot.annual` | Same, memo: Annual Appeal |
| Membership | `join.html` | Redirects to `wildApricot.membership` | Opens the visitor's email app with their details filled in, plus mail-a-check instructions |
| Volunteer | `volunteer.html` | POSTs to `endpoints.volunteer`, confirms on success | Opens a pre-filled email to FriendsofNewarkFreeLibrary@gmail.com |
| Contact | `contact.html` | POSTs to `endpoints.contact` | Same |
| Email blast / newsletter (2 forms) | `index.html`, `news.html` | POSTs to `endpoints.newsletter` | Same |

If an endpoint is set but the POST fails, the form falls back to the pre-filled email automatically.

**To go live:**
1. **Wild Apricot (required for anything involving money):** it's already the organization's dues/donations/ticketing platform and already runs the connected email blast, so giving and membership stay there rather than moving to a second provider. Create (or confirm) three separate Wild Apricot pages — Library Campaign, Annual Appeal, Membership — so the Campaign and Appeal totals are never combined, then paste each real page URL into `SITE.wildApricot`. Visitors re-enter their amount and level on Wild Apricot; if Wild Apricot's own forms support pre-fill query parameters, append them in `initGivingForm`.
2. **Formspree (free tier is fine) for everything that isn't money:** create a form at formspree.io, copy its endpoint (`https://formspree.io/f/xxxxxxx`) into `SITE.endpoints.volunteer`, `.contact`, and `.newsletter` (one form can serve all three; each submission carries a `_subject`). Any service that accepts a multipart POST and returns 2xx works, so Getform, Basin, or a Google Apps Script web app are drop-in alternatives.
3. **Events calendar:** `events.html` currently points visitors to Facebook and the newsletter for dates. Once Wild Apricot's own events/calendar widget is live, embed it in the "Find the next event" section so dates there are always current without hand-editing this page.
4. **The homepage/footer email-blast signup vs. the quarterly newsletter on `news.html`** are two different cadences sharing one `endpoints.newsletter` POST target — that's fine as long as whatever list tool sits behind that endpoint (or Wild Apricot's own contact/email-blast list) can tag or segment the two, since right now both submissions look identical to the endpoint.

## Content still needed from you

Nothing below is shown to visitors as a placeholder. Each spot uses neutral, true copy until the real content arrives.

- **Campaign "raised so far" total.** The raised amount and progress bar are hidden site-wide; only the $1.2 million goal is shown. When you have a confirmed figure, add it in one place (the stat block on `index.html`) and mirror it on `donate.html` and `new-library.html`.
- **Wild Apricot page URLs and a Formspree endpoint.** See "Forms" above.
- **The QR code on `join.html`.** It's generated live from a URL (api.qrserver.com, no account/key needed) rather than a static image, so it never goes stale — but it currently points at this site's own `join.html`. Point it at the real Wild Apricot membership page once that URL exists (see the HTML comment above the `<img>`), and it updates automatically.
- **Additional social links beyond Facebook** (`facebook.com/FNFLib`). The footer's `.footer-social` icon row is built to add more icons the same way once a real Instagram/X/etc. handle exists.
- **Board roster** (`board.html`): currently says the roster "will be posted here soon."
- **Bylaws and strategic plan PDFs** (`board.html`): the buttons currently open a pre-filled email request. Swap each `mailto:` for the PDF path once uploaded.
- **Newsletter PDFs** (`news.html`): each "Request a copy" link is a pre-filled email; swap for the PDF path once uploaded.
- **Newsletter frequency** (`join.html`): copy says "throughout the year."
- **Business/Civic Organization membership rate** (`join.html`): shown as "contact us for rates."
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

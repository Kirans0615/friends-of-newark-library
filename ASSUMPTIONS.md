# Assumptions & judgment calls

Per the brief: work autonomously, don't invent facts about the library, and document every ambiguous call here instead of stopping to ask. This is that document, in roughly the order each decision came up.

## Tech stack: static HTML/CSS/JS, not React/shadcn/Next.js

The brief's three "Feature" specs assumed a shadcn + Tailwind + TypeScript + Next.js project (`components/ui`, `"use client"`, `framer-motion`, `next/image`). The brief's own **Tech** requirement said the opposite: *"a single self-contained static site... that I can deploy as-is. No backend required."* Those two instructions conflict, and a Friends-of-the-library nonprofit site has no real need for a React build pipeline.

**Call made:** built a dependency-free static site, and ported the two legitimately-reusable *ideas* from the feature specs into vanilla JS/CSS:
- **Feature 1's 3D book carousel** → a 3D "category shelf" on `book-sales.html` (`assets/js/book-shelf.js`), rebuilt from scratch in plain JS using the same transform math, with no React/JSX.
- **Feature 2's `ContainerScroll`** → a scroll-driven tilt reveal on `new-library.html` (`assets/js/scroll-tilt.js`), same visual effect, framer-motion replaced with a small `requestAnimationFrame` loop.
- **Feature 3 (the "VEX" hero)** → not used as given. It's a venture-capital template (logo "VEX," "Start a Chat" button, "We back visionaries and craft ventures," an unrelated stock video URL, explicitly marked "(may not include)" in the brief) with zero connection to a library nonprofit. I kept the *mechanics* worth keeping — a full-bleed hero, a staggered character-reveal headline, a liquid-glass-style sticky nav — and rebuilt them with the library's real brand, real copy, and a real architectural rendering instead of a stock video from an unrelated company.

## Book sale categories, not fake book titles

The original 3D carousel component ships with specific invented book titles and real Unsplash cover images (and the brief's own instructions said to "fill image assets with Unsplash stock images you know exist"). Doing that on a real nonprofit's site would present fictional inventory as if it were real stock. **Call made:** the shelf browses real, generic used-book-sale *categories* (Fiction & Mystery, Children's & YA, Local & Delaware, etc.) instead of specific titles — genuinely how library book sales are organized (by table/category, not by tracked title), and nothing on it is fabricated.

## Content taken directly from the audit and the asset repo (not invented)

Everything below was confirmed either in the PDF audit or by reading the actual rendering/photo files in the `Kirans0615/newarklibarry` repo — not guessed:
- Capital campaign name **"Imagine More"** — read off the real campaign cover graphic.
- Architect **Quinn Evans**, in partnership with **New Castle County Libraries** — read off the renderings' own title blocks.
- Floor/seat counts (375 first-floor seats, 177 second-floor seats, 162-seat performance hall, 100 parking spaces, specific room lists) — read directly off the real architectural floor-plan and site-plan documents, which turned out to be in the "Rendering" folder alongside the atmospheric renderings.
- **"The Student"** as the name of the statue in the logo — confirmed via a label on the real site plan (item #11).
- The **$38,000** figure, newsletter dates (Oct 2026 / Feb 2026 / Sep 2025 / May 2025, now correctly reverse-chronological), the **$15 membership fee**, and the PO Box/email — all taken verbatim from the audit.

## PO Box conflict — resolved in favor of 5539

The audit flagged two different PO Boxes on the old site: **5539** (home page, events page, board page) and **8093** (donations page only), and explicitly called 8093 the likely error. **Call made:** standardized on PO Box 5539 everywhere, per the audit's own recommendation, rather than leaving the inconsistency or guessing which is truly correct. If 8093 is actually the right one, swap it in — it's one address, repeated identically in every page's footer plus `contact.html`.

## Membership: one real tier, not invented pricing

Only a **$15/year** membership fee is confirmed anywhere in the source material. An earlier draft of `join.html` added invented "$25 household" and "$50 patron" tiers for a nicer-looking pricing table — caught and removed, since tier pricing wasn't given and inventing it would be exactly the kind of fabricated fact the brief said not to produce. `join.html` now offers the one real tier, plus an optional free-text "add an extra gift" field instead of fake tiers.

## "Quinn Evans.jpg" was not used

One asset in the repo, labeled `Photo - Quinn Evans.jpg`, turned out on inspection to be a generic stock photo of ~150 unrelated headshots (clearly a mislabeled filler image, not an actual photo of the architecture firm or a person named Quinn Evans). It's excluded from the site rather than presented as if it depicted someone real.

## No social media links

The audit explicitly noted the old site had none, and no real handles were supplied anywhere in the brief or repo. Rather than invent a Facebook/Instagram URL, the footer's social-icon block (`assets/css/site.css`, `.footer-social`) is built and styled but left out of every page until real links exist.

## No board member names or specific meeting schedule

The audit listed "board member names/photos" as content the old site was missing — meaning there was never a confirmed roster to carry forward. `board.html` describes the governance structure generically and clearly flags where a real roster, meeting schedule, and document links need to be added, rather than inventing names or a schedule.

## Library hours/temporary location: deferred to New Castle County Libraries

The audit flagged "hours/location of the temporary setup" as missing content the old site needed, but no temporary address was given anywhere in the source material. Rather than invent one, the site frames this correctly: **Friends of the Newark Free Library is a separate nonprofit from the library's operating staff**, so current hours and materials-return logistics are pointed at New Castle County Libraries, while the Friends site focuses on what it actually controls — fundraising, membership, events, and advocacy.

## Presentation-slide chrome cropped off the renderings

The architectural renderings came from what look like campaign/board presentation slides, each with a white title bar (room name + "NEWARK FREE LIBRARY" + Quinn Evans/New Castle County Libraries logos) baked across the top. Using those directly as web photography would reproduce exactly the "text baked into images" problem the audit called out on the old site's Instagram-flyer hero. **Call made:** cropped the title bars off every atmospheric rendering (the photo-style ones used in heroes/galleries) and replaced them with real HTML captions; left the two floor-plan diagrams and the site-plan diagram uncropped, since their title blocks are informational, not decorative, and the brief for `new-library.html` presents them explicitly as "the architect's own documents."

## Color & type system

The brand palette was sampled directly from pixel values in the real logo file (navy `#2d3591`, green `#78b042`) and the real campaign cover graphic (gold `#e09a2e`), then contrast-checked against WCAG AA — true green fails as text-on-white (2.6:1) and is used decoratively only; a darkened green (`#4a7a26`, 5.1:1) carries text/button duty instead. Typefaces (Fraunces for display, Public Sans for body/UI) were chosen deliberately to avoid the generic "warm-cream-serif" AI-site look while still fitting a literary, civic nonprofit — not supplied by the brief, so this is a design judgment call, not a sourced fact.

## QA caveat: mobile viewport screenshots

The automated browser tool's window-resize didn't reflect in screenshots in this environment (it reported success but kept rendering at desktop width), so true mobile layout wasn't visually screenshotted end-to-end. All responsive behavior (nav collapse at 900px, grid collapses at 860/800/760px, etc.) was verified by code review of the actual media queries in `assets/css/site.css`, which use ordinary, conservative breakpoints — but a manual check on a real phone before launch is worth doing.

## Pages built beyond the brief's explicit list

Added `join-give.html` as a short hub page distinguishing membership from capital-campaign giving — the audit specifically called out the old site's CTAs as "overlapping asks with no clear primary action per page," so membership and campaign giving were deliberately split into two single-purpose pages (`join.html`, `donate.html`) rather than one page asking for both. Also added `404.html`, `robots.txt`, and `sitemap.xml`, none of which existed before, per the brief's "add whatever a modern nonprofit site should have."

## Second animation pass: GSAP + a hybrid React/Framer Motion island, not a framework rewrite

A later request asked for "advanced animations and modern features" using Framer Motion, explicitly accepting a hybrid approach rather than converting the whole static site to React. **Call made:**
- **Scroll reveals/parallax/magnetic buttons/card tilt/scroll-progress bar** — added to `assets/js/site.js` and `assets/css/site.css`, driven by GSAP + ScrollTrigger loaded from cdnjs on every page. `initReveal()` still falls back to the original plain-JS `IntersectionObserver` version (same visual result, no stagger) if the CDN doesn't load — same "nothing here is a hard dependency" posture as the rest of the site.
- **Page transitions** — a native `@view-transition { navigation: auto; }` CSS rule (`site.css`) instead of a JS router hack; it's a no-op progressive enhancement in browsers that don't support it yet.
- **React + Framer Motion** — isolated to `assets/js/react-islands.js`, loaded as a plain ES module via an import map (`index.html` `<head>`, esm.sh, no bundler). Scope kept deliberately narrow and safe for a static site with no build step:
  - The homepage stat counters ($38,000+, 552, 2) are genuine React components (`createRoot`, hooks) that count up on scroll into view. The static numbers stay in the HTML as written; React only replaces that text *if* the module successfully loads, so a CDN failure degrades to the plain static numbers, never a blank stat.
  - The hero's kicker/lede/buttons use Framer Motion's standalone `animate()` (the non-React "mini" API) directly on the existing elements, rather than a React component replacing the hero markup — same reasoning: progressive enhancement over the real content, not a replacement for it. The headline itself keeps the site's existing per-letter `char-reveal` effect rather than doubling up two entrance animations on the same element.

## Reused the existing book-shelf carousel on the homepage instead of the pasted 3D-carousel component

A follow-up request pasted a React/shadcn/Tailwind "3D Book Carousel" component (`cue-3d-book-carousel-reading-mode.tsx`) and asked for "a feature like this" on the homepage. That component assumes a Next.js/shadcn/Tailwind/TypeScript project this site deliberately isn't (see the tech-stack decision above), ships fictional book titles, and points at real book-cover images pulled from an unrelated third-party design-kit CDN. **Call made:** rather than re-doing that same "no React, no invented titles/cover images" judgment call a second time, the homepage reuses the *existing* `assets/js/book-shelf.js` / `.shelf-*` CSS built for `book-sales.html` — same accessible, reduced-motion-aware, keyboard-operable 3D carousel, same real category data, just a second mount point (`<div data-book-shelf>` in a new "Peek at the book sale" section) and no new code.

## Content/structure pass against the organization's official brochure (2026-12-14)

A later request pasted the organization's own brochure content and asked for a full content/structure pass separating three things that were previously blurred together: the operational Friends org, the Library Campaign (capital), and the board's Annual Appeal (recurring). This is a content-and-structure pass, not a redesign — no new visual language, same CSS system, same pages kept.

**New real facts from the brochure that supersede or add to the earlier audit-sourced facts above:**
- Real domain is **friendsofthenewarkfreelibrary.com** (the audit-era site used a placeholder `.org` pending the real domain — swapped everywhere: every page's canonical/OG tags, the homepage's schema.org JSON-LD, `robots.txt`, `sitemap.xml`).
- Real Facebook handle: **facebook.com/FNFLib** — this retracts the earlier "No social media links" call above; added to the footer's new "Connect" column and to `contact.html`'s "Find us" block, same pattern as the email/mail already there.
- Capital campaign target: **$1.2 million**. The older **$38,000+** "raised so far" figure from the audit isn't contradicted by the brochure, so both are kept together ("$38,000+ raised toward our $1.2 million goal") with a `.progress-fill` bar at `data-pct="3"` (≈3.2%, rounded down). The $38,000 figure is carried from the earlier audit, not re-confirmed in the brochure — worth a fresh number before launch.
- Membership tiers: the brochure gives **five** real tiers (Student – free, Individual – $15, Family – $25, Business/Civic Organization – amount not given, Life Member – $500), which supersedes the earlier "only one real tier, don't invent others" call above. Business/Civic is shown as "contact us for rates" rather than a guessed number, same flagging pattern as everything else undetermined in this file.
- Newsletter frequency ("you receive a newsletter ___ times a year") was explicitly left as an unconfirmed blank in the brochure itself. **Call made:** rather than put a visible "(confirm)" placeholder in front of site visitors, `join.html`'s copy says "you'll receive our newsletter throughout the year" — true and not fabricated, without inventing a count. Get the real number before launch and this is a one-line fix.
- Email casing changed to **FriendsofNewarkFreeLibrary@gmail.com** (brochure's own casing) everywhere it appears — mailto links, footer, schema.org JSON-LD. Case doesn't affect delivery, but it now matches the source document exactly.

**Three-way separation — how it's structured:**
- Nav is now exactly the six items given: About, What We Do, Support Us, Volunteer, Membership, Contact. "What We Do" is an anchor (`about.html#what-we-do`) to a second section on the About page, not a new page — the brochure's "Who are the Friends" and "What do the Friends do" read as two sections of one introduction, not two separate pages.
- **Events, Book Sales, News, and The New Library are no longer top-level nav items** (the brochure's nav list doesn't include them) but all four pages still exist and are fully reachable from a new "Explore" footer column — nothing was deleted, only decluttered out of primary nav per the explicit nav spec.
- `donate.html` is now "Support Us" with **two fully separate forms side by side** (`#campaign-form` and `#annual-form`, each with its own heading, explanation, progress framing where relevant, amount buttons, and submit button labeled "Support the Campaign" / "Give to the Annual Appeal") instead of the old single form with a shared radio toggle between funds — the old toggle was exactly the kind of blurring this pass was meant to fix. `assets/js/site.js`'s `initStubForm` calls and the page's inline amount-button script were both updated for the two form IDs.
- `join-give.html` (the old "hub distinguishing membership from campaign giving," see the "Pages built beyond the brief's explicit list" entry above) is now **redundant** — Membership (`join.html`) and Support Us (`donate.html`) do that separating job directly, each with its own nav item. Rather than delete it, it's left in place with `<meta name="robots" content="noindex">` and no more nav/footer links pointing at it, in case anything external still links there.
- The homepage hero no longer leads with the campaign ("The Imagine More Campaign" / "Imagine more for Newark.") — it now opens with the brochure's exact org-first tagline ("Support Free Books, Music & Technology for Our Community.") and the brochure's two primary buttons ("Become a Friend", "Volunteer"). The campaign still appears on the homepage, but one section down, under its own "The Library Campaign" eyebrow, so it reads as one of three things the Friends do rather than the organization's whole identity.

## New CSS: `.check-list`

Added one small component to `assets/css/site.css` (a bulleted list with a green checkmark, next to the existing `.card-row`/event-card rules) for the "What do the Friends do?" seven-item list on `about.html`. Nothing else in the file used a plain content bullet-list before this, so there wasn't an existing class to reuse — this is the only new CSS added in this pass.

## Launch polish & QA pass (2026-12-16)

A pre-launch pass: fixes, accuracy, and quality only. Same design, layout, fonts, and content structure.

**Accuracy calls**
- **Campaign raised figure hidden.** The homepage showed "$0+" (the React counter rendered its starting value of 0 and only counted up after scrolling into view) while Support Us showed "$38,000+". The $38,000 figure came from the old audit and was never re-confirmed, so per the brief it's now hidden everywhere along with the progress bar; only the brochure-confirmed **$1.2 million goal** is shown. The counter bug itself is also fixed (it now starts on the real value).
- **Quinn Evans and New Castle County Libraries: kept, confirmed publicly.** Quinn Evans' own project page (quinnevans.com/projects/newark-free-library) and WHYY coverage both describe the new Newark Free Library as a New Castle County project designed by Quinn Evans. Wording changed from "designed by Quinn Evans *with* New Castle County Libraries" to "a New Castle County Libraries project designed by Quinn Evans," which is what the sources actually say. "Built on the current library's site" is also from public county coverage.
- **Seat, room, and parking counts removed.** 552 seats, 375 and 177 per floor, the 162-seat hall, 100 parking spaces, 11 study rooms, and per-room capacities came from design-phase drawings, which change. They were removed from page copy. Room *types* remain, under a note that details may change. The floor-plan images themselves are unchanged.
- **"Music on the Green"** (homepage) wasn't a confirmed event name and contradicted the events page's "Concert series"; renamed to match. "Tickets via Zeffy" was removed from free events, and the events page's dead "Open our Zeffy page" button (it linked to zeffy.com's homepage) was replaced with Facebook and newsletter links.

**Defects fixed**
- All visitor-facing "Setup note" and "Embed placeholder" callouts were removed from donate, join, volunteer, contact, events, news, and board, and replaced with visitor-appropriate copy or nothing.
- Forms are no longer fake-success stubs (see README "Forms"). The `news.html` newsletter form also had its own inline script that always reported success; it was removed.
- **Mobile menu was broken:** `.site-header`'s `backdrop-filter` makes it the containing block for the `position: fixed` drawer, so the drawer was clipped to header height. The header is now solid on ≤900px, and the drawer and scrim stacking is fixed. The drawer is hidden from keyboard and screen readers when closed. Opening it moves focus to the first link and traps Tab inside; Escape or the scrim closes it and returns focus to the toggle, whose label switches between "Open menu" and "Close menu".
- **Contrast:** gold text failed WCAG AA (2.1–2.4:1 on light backgrounds, 4.35:1 on navy). `--gold` was nudged from `#e09a2e` to `#e6a43c` (4.8:1 on navy), and a new `--gold-ink: #93600f` is used for gold text on light backgrounds. An automated scan of every page now finds no failing text.
- Dead `href="#"` links (newsletter archive, bylaws, strategic plan) became pre-filled email requests.
- The homepage book-sale card was squeezed to a narrow column on mobile (an inline `grid-column` overrode the responsive rule).
- Footer lists showed bullet points: unclassed `<ul>`s weren't covered by the reset.
- Book-shelf panel headings went from `h4` to `h3`, so heading levels no longer skip.
- 44px minimum tap targets for the menu toggle and the header CTA on phones. Long email addresses wrap instead of overflowing.
- **Metadata:** every page now has a unique title and description, a canonical link, full Open Graph and Twitter tags, and a shared 1200×630 `og-share.jpg`.
- **404 page:** now uses the full site header and footer, and pins a `<base>` so it still styles correctly when GitHub Pages serves it for nested missing URLs.
- **Naming:** "Imagine More campaign" on the board and join-give pages became "Library Campaign". "Imagine More" is kept only as the new-library page headline, under a "The Library Campaign" eyebrow.

**Verified with headless Edge (puppeteer-core):** all 13 pages at 375, 768, and 1366px. No horizontal overflow, no broken internal links or anchors, one `h1` per page, no heading skips, every image has `alt`, every field has a label, no JS errors, and no "Setup note", "README", "$0+", or "38,000" text anywhere. Also tested: keyboard operation of the mobile menu, and every form's submit path.

## Platform correction: Wild Apricot, not Zeffy — and no Netlify (2026-12-18)

A direct correction from the organization: the real backend is **Wild Apricot**, not Zeffy — it already runs membership dues, donations, event tickets, and a connected email blast today, which is specifically why it needs to stay the system of record for anything touching money or mail. **Call made:** renamed `SITE.zeffy` to `SITE.wildApricot` in `assets/js/site.js` (same redirect-on-submit behavior, same honest mailto/mail-a-check fallback while the URL is blank — nothing about *how* forms degrade changed, only which real platform they point to), and updated every "Zeffy" mention in `README.md`, `donate.html`, and `join.html` to Wild Apricot. `README.md`'s "Deploying it" section now explicitly rules out Netlify and explains the two real deployment paths: bring this HTML/CSS into Wild Apricot as a custom theme, or host it elsewhere and keep every transactional step redirecting to Wild Apricot. No real Wild Apricot URL was supplied, so `SITE.wildApricot` stays blank — same "flag it in README, don't invent it on the page" pattern this file already follows for the Zeffy URLs it replaces.

## Distinguishing the Friends from the Library itself (2026-12-18)

A direct note from the organization: the Newark Free Library has its own website (run by New Castle County Libraries), and visitors need to clearly understand that this site, `friendsofthenewarkfreelibrary.com`, belongs to the separate Friends nonprofit — while also understanding the two genuinely overlap (the Friends fund things that happen inside the library, like the music program). **Call made:** added one short paragraph near the top of `about.html`, after the existing "who are the Friends" intro, naming both organizations plainly and naming the overlap concretely (the music program) rather than leaving it to the more indirect "not the library itself" phrasing already scattered through the footer/banner copy.

## Donor confusion about which organization a gift supports (2026-12-18)

A direct, real scenario from the organization: supporters sometimes send a sizable gift (their example: $2,000) intending it for the main library, and someone has to call and ask which organization they actually meant to support. **Call made:** added one paragraph to the top of `donate.html`'s giving section (same `.form-note` treatment already used there for the real Wild Apricot/mail-a-check disclosure, not a developer placeholder) inviting anyone unsure to reach out before or after giving, and added a matching contact-topic option to `contact.html`'s subject dropdown — addressing the actual failure mode described rather than a generic "contact us" link.

## QR code on the membership page (2026-12-18)

Added a QR code to `join.html`, generated live by `api.qrserver.com` (no account, no key, no new dependency) rather than a static image file, so repointing it later means editing the `data=` query parameter in the `<img src>` — flagged with an inline HTML comment at the point of use, not a visitor-facing "point this at the real URL" sentence (the Dec 16 QA pass specifically removed that style of visible placeholder language). It currently points at this site's own `join.html`; see `README.md`'s "Content still needed" for the real Wild Apricot URL this should become.

## Volunteer opportunities list (2026-12-18)

`volunteer.html`'s "where we need help" cards only showed 3 of the volunteer form's 9 real interest categories (the categories themselves were already real, sourced from the brochure pass earlier in this file — they just weren't all surfaced as cards above the form). **Call made:** expanded the card grid to all 9 real categories already present in the form's own `<fieldset>` (music events, book sale, parades/outreach, children's book distribution, communications, fundraising/advocacy, board/committees, Adopt a Highway) — nothing here is a new fact, just surfacing the existing real categories before the form instead of only inside it.

## "This month" calendar framing (2026-12-18)

The brief asked for a calendar that reads as "updated every month." The Dec 16 QA pass had already replaced a dead Zeffy-embed placeholder on `events.html` with honest copy pointing to Facebook and the newsletter — that honesty is kept. **Call made:** added a small inline script that labels the "Find the next event" heading with the current month name (computed from `Date()`, e.g. "Find the next event in December"), so the page itself reads as live without fabricating specific per-month event instances. Once Wild Apricot's own events widget is actually embedded there (see README "Forms" item 3), the heading and the live widget will agree automatically.

## Bi-weekly email blast vs. the quarterly newsletter (2026-12-18)

A direct note from the organization: there's a bi-weekly email blast already running through Wild Apricot, distinct from the quarterly newsletter already documented in `news.html` (Oct 2026 / Feb 2026 / Sep 2025 / May 2025). Both signup forms previously used identical "newsletter" wording, which blurred the two cadences the same way Campaign/Annual Appeal used to be blurred before the brochure pass. **Call made:** the homepage/footer form (`index.html`) is now worded as the bi-weekly email blast with its own subject line and success message in `site.js`'s `initForms()`; `news.html`'s own form keeps the quarterly-newsletter wording; and each page now links to the other so a visitor who wants the opposite cadence can find it. Both still POST to the same `endpoints.newsletter` value — flagged in `README.md`'s "Forms" section that whatever sits behind that endpoint (or Wild Apricot's own list) needs to be able to tell the two apart.

## Social links: still only Facebook confirmed (2026-12-18)

Asked to "include all social links." Facebook (`facebook.com/FNFLib`) was already confirmed and present everywhere; no other handle (Instagram, X, etc.) was supplied anywhere in this request or earlier source material. **Call made:** wired the `.footer-social` icon component (built in an earlier pass but never actually used in the footer markup) into every page's footer for the one confirmed handle, so the treatment looks finished and a second icon can be dropped in the same way the moment a real handle exists — flagged in `README.md`'s "Content still needed" list, not invented here.

## Pre-Wild-Apricot integration audit (2026-12-18)

A full pass over all 13 pages plus `assets/`, specifically to check the site is correct and ready to move into Wild Apricot. Checked mechanically (a link/anchor/alt-text crawler, `node --check` on every `.js` file, cross-referencing every form ID in `site.js` against every `<form>` in the HTML, diffing nav/footer markup byte-for-byte across all 13 pages, confirming UTF-8 validity) and by reading every page start to finish. Results and fixes:

- **No broken internal links or anchors, no missing `alt` text, no duplicate titles, every form wired, nav/footer byte-identical across all 13 pages, all JS parses clean.** Nothing to fix here — logged so a future session doesn't have to re-derive that this was actually checked, not assumed.
- **404.html was missing the `.footer-social` icon** added to the other 12 pages in the Dec 18 platform-correction pass — it was left out of that pass's file list by mistake. Added, so all 13 footers are now identical.
- **`about.html`'s new "Two organizations, two websites" callout had a contrast/layout bug:** it was wrapped in a `<section>` with an inline `background:var(--paper-warm)`, and `.form-note` *itself* also sets `background:var(--paper-warm)` — so the callout box had no visible background contrast against its own section, just the thin gold left border. Every other real `.form-note` usage on the site (the mail-in notices on `donate.html`/`join.html`, the newsletter note on `news.html`) sits on a plain section with no background override, which is the pattern this should have followed. **Fix:** removed the inline background from that section, matching the established pattern.
- **Two unescaped `&` in attribute values** (the live-generated QR code's `src` on `join.html`, and the pre-existing Google Maps iframe `src` on `contact.html`) — browsers tolerate this, but it's invalid HTML and risky to carry into a CMS that might re-serialize the markup. Escaped both to `&amp;`.
- **The Google Fonts `<link>` on all 13 pages has the same unescaped-`&` issue** (`&family=...&display=swap`) — this has been there since the very first build. Escaped to `&amp;` everywhere, mechanically, since the string is byte-identical on every page.
- **Dead React dependency, found and removed.** `index.html`'s import map loaded `react` and `react-dom/client` from esm.sh solely so `assets/js/react-islands.js` could mount a `Counter` React component on any element with `[data-count]`. The 2026-12-16 QA pass removed every `[data-count]` attribute site-wide (the unconfirmed campaign stats) but never noticed this left the React half of that file completely dead — the homepage was still loading two extra CDN scripts and running a React render pass that touched nothing. **Fix:** stripped the `Counter`/`mountCounters` code and the `react`/`react-dom/client` import-map entries, keeping only the vanilla-Framer-Motion hero fade-in that was already doing real work. Renamed the file `react-islands.js` → `hero-motion.js` since "React islands" is no longer accurate and the misleading name is exactly the kind of thing that causes confusion mid-migration; updated the one `<script src>` reference and the README project-structure listing. This is also, not coincidentally, the single most fragile piece of the site to carry into Wild Apricot (import maps + bare ES modules are the most likely thing a CMS editor mangles), so removing the unused half of it is a net risk reduction, not just a cleanup.
- **Four images in `assets/images/` are unreferenced by any page** (`icon-16.png`, `mark-source.png`, `imagine-more-cover.jpg`, `bill-signing-day.jpg`) — not a bug, just noted in README so they're not uploaded to Wild Apricot's file manager for no reason.
- **Added a dedicated "Integrating into Wild Apricot" section to `README.md`** covering what's specific to *this* migration rather than deploying the static site as-is: page URLs changing and every internal link needing a matching rewrite, keeping shared CSS/JS out of individual page content (Wild Apricot's editor can strip raw `<script>`/`<link>` tags pasted into a normal content block), the import-map/ES-module fragility called out above, re-uploading everything under `assets/` and repointing paths, and the architectural point that the Join/Support Us/Volunteer forms are a front door that collects data and discards it on redirect (Wild Apricot doesn't document pre-fill parameters) — the clean long-term state is Wild Apricot's own native membership/donation/event modules, not these intake forms kept indefinitely.

## 2026-12-21: Open items resolved by the client contact

- **Payments are Zeffy.** Confirmed: "whatever was on the old site", and the live site embeds Zeffy on Join and Campaign Donations. This supersedes the 2026-12-18 "Wild Apricot, not Zeffy" correction for payments. Wild Apricot still hosts the site and member records. `SITE.wildApricot` was renamed back to `SITE.zeffy`; campaign and membership use the live site's Zeffy forms. There's no Zeffy Annual Appeal form, so that one still falls back to mail-a-check. The join.html QR code now opens the Zeffy membership page.
- **Business/Civic membership rate: $50/year**, taken from the live Zeffy membership form.
- **Board page filled from the live site's Board Information page:** meeting schedule (7:00 PM, first Monday, Newark Senior Center while the library is closed), the 2025–26 roster, board duties, and links to the bylaws and strategic-plan PDFs hosted on the Wild Apricot site. Two things copied as-is from the source: Joe Magnus is listed as both Vice President and a Director, and the strategic plan's link text says "approved in Winter 2026" while the PDF filename says "Adopted 7-10-2023". The button here just reads "Strategic plan (PDF)".
- **Temporary library hours/address:** the old site gives none. The only related fact is the board meeting location above. The about page already sends visitors to New Castle County Libraries for library hours and operations.
- **Left unchanged on request:** the footer X icon on the live site (still points to Wild Apricot's placeholder) and the Events page.

## 2026-12-21: Home page edits and site-wide readability audit (live Wild Apricot site)

- Home: mission statement replaced with the client's wording; hero intro tightened; every call to action is now a pill button (gold primary with arrow, navy outline secondary, frosted outline on photos). "More about the Friends", "See all events" and "Renew your membership" changed from text links to buttons. Footer menu links stay as text.
- Root cause of the "can't read it" reports: most of the custom CSS only applied when `body.publicContentView` is present, which Wild Apricot drops when an admin is logged in. Content, footer, heading and link styles now use `:is(.publicContentView, body)` so they apply in both views. The header and menu layout stays public-only so the page editor keeps working; in admin view the theme's turquoise menu bar is swapped for navy.
- An automated contrast audit (text vs. real background, including text over photos and video) ran at desktop and phone widths, in both views, on Home, Campaign Case, Campaign Donations, Join, About, News, a news post, Events, Board, Volunteer and the member profile page. Fixed: dark text in the dark top band and footer on system/member pages; a leftover white-on-white "Welcome to your new Wild Apricot website" placeholder (`#id_RCXzf2r`, hidden); the faint pink Events heading (#f6989d → #b3263e, via CSS, no content edit); light-gray captions, post/comment dates and breadcrumbs; and the Volunteer tile's photo overlay.
- Not changed (content, needs the client): the system/member page footer still lists old "Library Hours" (Mon–Sat) although the building is closed.
- Follow-up, same day: the "System Page Margins" template (Contact profile, Event details, Unsubscribe pages) now uses the same footer as the main pages. Its first footer block holds `wild-apricot-live/footer-gadget.html`, replacing "Library Hours" (backup text in `wild-apricot-live/old-system-footer-hours.txt`). Its address block now matches the main pages (PO Box 5539, Newark, DE 19714), replacing "750 Library Avenue, Newark, DE 19711".
- Home page concerts block (original WA gadget `#id_pjWG5CD`, not in the saved copies): the last sentence now reads "Save your free seat by visiting the library calendar to reserve your spot."
- Client log "Update 6": Volunteer tile "Hands-on" tag now a solid gold pill; text reads "Help at concerts, book giveaways and community events like the Halloween Parade."

## 2026-12-26: Small fixes on the live Wild Apricot site

- **Typos:** Volunteer ("RIght now", "An experienced members"), About Us ("ukelele" to "ukulele"), and a stray "<" in front of the Zeffy form on Campaign Donations. The form code itself is unchanged.
- **News:** newsletter list reordered newest first. The October 2026 issue was at the bottom.
- **Image descriptions (alt text):** added to 5 photos on About Us and 5 images on Campaign Case for Support, written from the images themselves. The Case for Support cover links to a PDF, so its text says so.
- **Campaign pages footer:** the "Home 2024" template (used only by pages 18204 and 18202) had an empty footer zone. It now holds `wild-apricot-live/campaign-footer-gadget.html`, styled by the existing `.fx-foot` CSS. No stylesheet change.
- **Not changed:** the Events page and the footer X icon (on hold at the user's request), and PO Box 8093 on Campaign Donations (needs the client's answer).
- **Checked:** links on the nine menu pages. The Delaware Live and Newark Post links flagged on 12/19 load. One old Events registration link (libcal 11506959) fails. The Google Form embedded on the Volunteer page answers 401 to a logged-out request, so visitors may be asked to sign in to Google.
- The static pages already had the right spelling and newsletter order, so no HTML changes were needed here.

## 2026-12-27: Two mailboxes, Capital Campaign section, brochure guide, January 16 concert

From the client's request. Applied to these static pages; the matching live Wild Apricot snippets are in `wild-apricot-live/`.

- **Mailboxes confirmed by the client:** PO Box 5539 is Friends of the Newark Free Library (general, dues, Annual Appeal). PO Box 8093 is the Capital Campaign Committee (new-library gifts). This settles the PO Box 8093 question left open on 2026-12-26.
- **Operating work vs. Capital Campaign:** new two-card section on the home page. The button reads "Donate to the Capital Campaign".
- **Annual Appeal online:** there is still no separate Zeffy form. Here the form falls back to mail-a-check. On the live site the Annual Appeal button opens Join and Support the Friends, whose Zeffy form takes operating-budget donations.
- **Brochure guide:** six items on the home page (who, what, join with QR code, volunteer, connect, calendar).
- **Library vs. Friends:** the Events and About pages say the library runs the music programs, the Friends fund them, and link to the library's own calendar.
- **January 16, 2027 concert (The Honey Badgers):** details come from libcal event 17545481. The client supplied the photo later the same day (`assets/images/photos/honey-badgers.jpg`). The libcal page also carries an "online event" notice that conflicts with its street address; we list the address.
- **Published live and checked 2026-12-27:** stylesheet, Home, Events, About Us, Campaign Donations, Campaign Case ("Donate Now" is now "Donate to the Capital Campaign"), Join (Annual Appeal wording and both addresses), and the footers of three templates.

## 2026-12-28: Celebration Brunch date on the live Events page

- **Date changed at the user's request:** the invitation now reads "Sunday, May 2nd, 2027 | 11:30AM" (was "Sunday, May 17th"). The date is part of the picture, so the line was redrawn in a new image, `/resources/Pictures/CelebrationBrunchInvite-2027-05-02.png` in Wild Apricot Files. The old `FinalBrunchInvitenourl.png` is still there. Alt text added; markup in `wild-apricot-live/events-brunch-invite.html` (same gadget as `events-next-concert.html`, directly below it).
- **Not changed, needs the client's confirmation for 2027:** time, venue, caterer, prices, performers and speakers on the invitation, and the ticket form, which is still Zeffy's `celebration-brunch--2026`.
- The static pages do not mention the brunch, so no HTML changes were needed here.

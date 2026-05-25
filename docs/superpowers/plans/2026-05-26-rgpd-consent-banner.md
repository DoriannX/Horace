# RGPD Consent Banner Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the site CNIL-compliant by self-hosting Google Fonts (removing the only current tracker) and adding a themed Tarteaucitron consent banner that gates a new Google Maps embed.

**Architecture:** Static HTML/CSS/JS site, no build step, no package manager. Fonts move from Google CDN to vendored `woff2` files served via `@font-face`. Tarteaucitron v1.32.0 is vendored under `assets/vendor/tarteaucitron/` and configured once in `assets/js/consent.js`, loaded by all four pages. One real consent-requiring service (`googlemapsembed`) is wired on `infos.html`.

**Tech Stack:** Plain HTML5, CSS custom properties, Tarteaucitron.js v1.32.0 (vendored), Fontsource variable woff2 (vendored).

**Verification model:** This repo has **no test framework, no build, no npm**. Adding an E2E harness for a 5-file static change is out of scope (YAGNI). So "test" steps are concrete and verifiable by other means: static `grep` assertions on the source, file-existence/size checks, and manual browser DevTools observations (Network tab, Application ▸ Cookies). Each task ends with a commit.

**Source URLs (verified reachable at plan time):**
- Fonts (Fontsource via jsDelivr, variable woff2): `https://cdn.jsdelivr.net/fontsource/fonts/<id>:vf@latest/latin-wght-<style>.woff2`
- Tarteaucitron: `https://github.com/AmauriC/tarteaucitron.js` tag `v1.32.0` (Maps service key = `googlemapsembed`).

**Run all commands from the repo root:** `C:/Users/P0ulpy/Documents/GitHub/Horace` (use the Bash tool / Git Bash for the `curl`/`cp` commands below).

---

## File Structure

| File | Responsibility |
|------|----------------|
| `assets/fonts/*.woff2` | **new** — 4 vendored variable font files (Bodoni Moda normal+italic, Inter normal, JetBrains Mono normal) |
| `assets/vendor/tarteaucitron/` | **new** — vendored consent library (`tarteaucitron.js`, `tarteaucitron.services.js`, `lang/`, `css/`) |
| `assets/js/consent.js` | **new** — single source of consent config: `init()`, Maps service registration, footer-link handler |
| `styles.css` | `@font-face` blocks (top) + `.map-embed` sizing + `/* CONSENT */` theme override (bottom) |
| `index.html`, `carte.html`, `evenements.html`, `infos.html` | remove 3 font CDN `<link>`s; add 2 `<script>`s before `</body>`; normalise `.foot-bottom` |
| `infos.html` | additionally: gated Maps embed replacing the decorative `.map` block |

**Task order & dependencies:** T1 (fonts) is independent. T2 (vendor + init) must precede T3 (Maps, registers a service in `consent.js`) and T4 (footer link, adds a handler in `consent.js`). T5 (theme) is last polish. Each task is committed independently.

---

## Task 1: Self-host Google Fonts

Removes the only live third-party tracker. All three families fetched as single variable woff2 files (one per style) — covers every weight the design uses in one file each. All four italic usages in the design are Bodoni Moda (display); Inter/JetBrains Mono italics are unused, so they are not fetched.

**Files:**
- Create: `assets/fonts/bodoni-moda-latin-wght-normal.woff2`
- Create: `assets/fonts/bodoni-moda-latin-wght-italic.woff2`
- Create: `assets/fonts/inter-latin-wght-normal.woff2`
- Create: `assets/fonts/jetbrains-mono-latin-wght-normal.woff2`
- Modify: `styles.css` (prepend `@font-face`)
- Modify: `index.html`, `carte.html`, `evenements.html`, `infos.html` (remove CDN `<link>`s)

- [ ] **Step 1: Download the 4 variable woff2 files**

```bash
mkdir -p assets/fonts
curl -fL -o assets/fonts/bodoni-moda-latin-wght-normal.woff2 "https://cdn.jsdelivr.net/fontsource/fonts/bodoni-moda:vf@latest/latin-wght-normal.woff2"
curl -fL -o assets/fonts/bodoni-moda-latin-wght-italic.woff2 "https://cdn.jsdelivr.net/fontsource/fonts/bodoni-moda:vf@latest/latin-wght-italic.woff2"
curl -fL -o assets/fonts/inter-latin-wght-normal.woff2 "https://cdn.jsdelivr.net/fontsource/fonts/inter:vf@latest/latin-wght-normal.woff2"
curl -fL -o assets/fonts/jetbrains-mono-latin-wght-normal.woff2 "https://cdn.jsdelivr.net/fontsource/fonts/jetbrains-mono:vf@latest/latin-wght-normal.woff2"
```

- [ ] **Step 2: Verify the files are real woff2 (not 404 HTML), non-empty**

```bash
ls -l assets/fonts/*.woff2
for f in assets/fonts/*.woff2; do printf '%s ' "$f"; head -c 4 "$f"; echo; done
```
Expected: 4 files, each well over 10 KB; each prints magic bytes `wOF2`. If any is tiny or prints HTML, the URL 404'd — fall back to static weights (`.../<id>@latest/latin-400-normal.woff2` etc.) and adjust the `@font-face` `src` filenames accordingly.

- [ ] **Step 3: Prepend `@font-face` blocks to `styles.css`**

Insert at the very top of `styles.css`, before the existing first rule:

```css
/* FONTS (self-hosted — see assets/fonts/, replaces Google CDN) */
@font-face{font-family:"Bodoni Moda";src:url("assets/fonts/bodoni-moda-latin-wght-normal.woff2") format("woff2");font-weight:400 900;font-style:normal;font-display:swap}
@font-face{font-family:"Bodoni Moda";src:url("assets/fonts/bodoni-moda-latin-wght-italic.woff2") format("woff2");font-weight:400 900;font-style:italic;font-display:swap}
@font-face{font-family:"Inter";src:url("assets/fonts/inter-latin-wght-normal.woff2") format("woff2");font-weight:100 900;font-style:normal;font-display:swap}
@font-face{font-family:"JetBrains Mono";src:url("assets/fonts/jetbrains-mono-latin-wght-normal.woff2") format("woff2");font-weight:100 800;font-style:normal;font-display:swap}

```
Family names exactly match the existing `--font-display`/`--font-body`/`--font-mono` tokens, so no other CSS changes.

- [ ] **Step 4: Remove the 3 Google Fonts CDN `<link>`s from each of the 4 HTML files**

In `index.html`, `carte.html`, `evenements.html`, `infos.html`, delete these three consecutive lines from `<head>` (keep `<link rel="stylesheet" href="styles.css">`):

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..900;1,6..96,400..900&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
```

- [ ] **Step 5: Verify no CDN font references remain and `@font-face` is present**

```bash
grep -rn "fonts.googleapis.com\|fonts.gstatic.com" *.html ; echo "exit=$?"
grep -c "@font-face" styles.css
```
Expected: first `grep` prints nothing and `exit=1` (no matches). Second prints `4`.

- [ ] **Step 6: Manual browser check**

Open `index.html` and `infos.html` in a browser, DevTools ▸ Network, filter `font`. Expected: woff2 requests load from `assets/fonts/` (status 200), **zero** requests to `fonts.googleapis.com` / `fonts.gstatic.com`. Headings render in Bodoni Moda (serif display), body in Inter, mono labels in JetBrains Mono — visually identical to `main`.

- [ ] **Step 7: Commit**

```bash
git add assets/fonts styles.css index.html carte.html evenements.html infos.html
git commit -m "refactor(fonts): self-host Google Fonts, remove CDN links (#4)"
```

---

## Task 2: Vendor Tarteaucitron + shared init

Vendors the consent library locally (loading it from a CDN would itself be a pre-consent third-party call) and configures it once. After this task the banner appears, persists a choice, but gates nothing yet (no service registered until T3).

**Files:**
- Create: `assets/vendor/tarteaucitron/` (lib + `lang/` + `css/`)
- Create: `assets/js/consent.js`
- Modify: `index.html`, `carte.html`, `evenements.html`, `infos.html` (add 2 `<script>`s before `</body>`)

- [ ] **Step 1: Vendor Tarteaucitron v1.32.0**

```bash
git clone --depth 1 --branch v1.32.0 https://github.com/AmauriC/tarteaucitron.js.git "$TEMP/tac"
mkdir -p assets/vendor/tarteaucitron
cp "$TEMP/tac/tarteaucitron.js" "$TEMP/tac/tarteaucitron.services.js" assets/vendor/tarteaucitron/
cp -r "$TEMP/tac/lang" assets/vendor/tarteaucitron/lang
cp -r "$TEMP/tac/css" assets/vendor/tarteaucitron/css
rm -rf "$TEMP/tac"
```
(If `$TEMP` is unset in your shell, substitute any scratch dir, e.g. `/tmp/tac`.)

- [ ] **Step 2: Verify the vendored files exist**

```bash
ls assets/vendor/tarteaucitron/tarteaucitron.js assets/vendor/tarteaucitron/tarteaucitron.services.js assets/vendor/tarteaucitron/lang/tarteaucitron.fr.js assets/vendor/tarteaucitron/css/tarteaucitron.css
grep -c "googlemapsembed" assets/vendor/tarteaucitron/tarteaucitron.services.js
```
Expected: all four paths listed (no "No such file"); `grep -c` ≥ `1` (the Maps embed service is present).

- [ ] **Step 3: Create `assets/js/consent.js`**

```js
/* Horace — consent (Tarteaucitron v1.32.0, vendored at assets/vendor/tarteaucitron/) */
window.tarteaucitronForceLanguage = "fr";

tarteaucitron.init({
  privacyUrl: "mentions.html#cookies",   // page lands with issue #7
  bodyPosition: "bottom",
  hashtag: "#tarteaucitron",
  cookieName: "tarteaucitron",
  orientation: "bottom",
  groupServices: false,
  showAlertSmall: false,                 // use the full banner, not the small corner alert
  cookieslist: true,                     // list cookies inside the panel
  closePopup: false,
  showIcon: false,                       // footer "Gérer les cookies" is the re-open entry (T4)
  adblocker: false,
  DenyAllCta: true,                      // "Tout refuser"
  AcceptAllCta: true,                    // "Tout accepter"
  highPrivacy: true,                     // nothing loads before an explicit choice
  handleBrowserDNTRequest: false,
  removeCredit: true,
  moreInfoLink: true,
  useExternalCss: true,                  // we theme it in styles.css (T5)
  useExternalJs: false,
  mandatory: true,
  mandatoryCta: true
});

/* Services registered in later tasks (T3 adds googlemapsembed). */

/* Footer "Gérer les cookies" link → reopen the panel (all pages). Added in T4. */
```

- [ ] **Step 4: Add the two script tags to each of the 4 HTML files**

Immediately before the closing `</body>` (after the existing inline nav `<script>` block), add:

```html
<script src="assets/vendor/tarteaucitron/tarteaucitron.js"></script>
<script src="assets/js/consent.js"></script>
```
Order matters: the library must load before `consent.js`. `tarteaucitron.js` auto-loads `tarteaucitron.services.js`, `lang/`, and `css/` relative to its own path. **Contingency:** if the browser console reports a missing service (or T3's map never gates), add `<script src="assets/vendor/tarteaucitron/tarteaucitron.services.js"></script>` between the two tags above.

- [ ] **Step 5: Verify wiring in source**

```bash
grep -lc "assets/vendor/tarteaucitron/tarteaucitron.js" index.html carte.html evenements.html infos.html
grep -lc "assets/js/consent.js" index.html carte.html evenements.html infos.html
```
Expected: all four filenames listed for both greps.

- [ ] **Step 6: Manual browser check**

Open `index.html` (use a local server if `file://` blocks the script: `python -m http.server` then visit `http://localhost:8000`). Expected: a French consent banner appears at the bottom on first load with **Tout accepter / Tout refuser / Personnaliser**. Click "Tout refuser" → banner closes; reload → it does **not** reappear (consent cookie `tarteaucitron` set). DevTools console shows no Tarteaucitron errors.

- [ ] **Step 7: Commit**

```bash
git add assets/vendor/tarteaucitron assets/js/consent.js index.html carte.html evenements.html infos.html
git commit -m "feat(consent): vendor tarteaucitron v1.32.0 + shared init (#4)"
```

---

## Task 3: Gate the Google Maps embed (`infos.html`)

Replaces the decorative CSS-art `.map` block with a real, consent-gated Google Maps iframe via Tarteaucitron's keyless `googlemapsembed` service. Pre-consent: Tarteaucitron's default themed placeholder. The library reads `data-url`, `title`, and width/height from a `<div class="googlemapsembed">` and injects the iframe only after consent.

**Note (deliberate):** the old `.map` CSS rules are left in `styles.css` (now unused) rather than deleted, because `.pin`/`.ball` classes are shared with `.infos-photo .pin` and `.priv-photo .pin` — removing the map ruleset risks those. Dead-CSS cleanup is a separate concern.

**Files:**
- Modify: `assets/js/consent.js` (register the service)
- Modify: `infos.html` (replace the `<!-- MAP -->` block contents)
- Modify: `styles.css` (add `.map-embed` sizing)

- [ ] **Step 1: Register the Maps service in `consent.js`**

Replace the placeholder comment line `/* Services registered in later tasks (T3 adds googlemapsembed). */` with:

```js
/* Google Maps embed (infos.html, div.googlemapsembed) — requires consent */
(tarteaucitron.job = tarteaucitron.job || []).push("googlemapsembed");
```

- [ ] **Step 2: Replace the decorative map block in `infos.html`**

Find the `<!-- MAP -->` section (a `<section class="section flush">` containing `<div class="map" …>` with `.grid-lines`, `.ribbon`, `.pin`, `.cta-overlay`). Replace the **entire section** with:

```html
<!-- MAP -->
<section class="section flush">
  <div class="map-embed">
    <div class="googlemapsembed"
         title="HORACE — 40 rue Poquelin Molière, Bordeaux"
         data-url="https://maps.google.com/maps?q=40%20rue%20Poquelin%20Moli%C3%A8re%2C%2033000%20Bordeaux&amp;output=embed"
         width="100%" height="100%"></div>
  </div>
</section>
```
The outbound "Itinéraire Google →" link in the address section above (unchanged) remains the plain-link path to Google Maps.

- [ ] **Step 3: Add `.map-embed` sizing to `styles.css`**

Append near the other layout rules (e.g. right after the existing `.map{…}` rule):

```css
/* consent-gated maps embed (replaces decorative .map) */
.map-embed{width:100%; aspect-ratio:21/9; background:var(--navy-deep)}
.map-embed .googlemapsembed, .map-embed iframe{display:block; width:100%; height:100%; border:0}
```
The `21/9` ratio matches the old decorative map's footprint.

- [ ] **Step 4: Verify source wiring**

```bash
grep -n "googlemapsembed" assets/js/consent.js infos.html
grep -c "class=\"map\"" infos.html ; echo "old-map-div exit=$?"
```
Expected: `consent.js` shows the `.push("googlemapsembed")` line; `infos.html` shows the `<div class="googlemapsembed" …>`. The second `grep -c` prints `0` (decorative `class="map"` div is gone; `exit=1`).

- [ ] **Step 5: Manual browser check**

Serve locally and open `infos.html`. With **no prior choice** (clear the `tarteaucitron` cookie / use a private window): the map area shows Tarteaucitron's "authorize Google Maps Embed" placeholder, **no** iframe in the DOM, DevTools ▸ Application ▸ Cookies shows **0** Google cookies. Click "Tout accepter" (or authorize Maps in the panel) → the Google Maps iframe loads showing the address. Reload after refusing → no iframe, no Google cookies.

- [ ] **Step 6: Commit**

```bash
git add assets/js/consent.js infos.html styles.css
git commit -m "feat(consent): gate Google Maps embed on infos (#4)"
```

---

## Task 4: Footer "Gérer les cookies" link (all 4 pages)

Normalises the inconsistent `.foot-bottom` (index: `Mentions légales · Cookies`; others: `Mentions légales`) into one shared markup with a working re-open control on every page.

**Files:**
- Modify: `index.html`, `carte.html`, `evenements.html`, `infos.html` (`.foot-bottom`)
- Modify: `assets/js/consent.js` (click handler)

- [ ] **Step 1: Add the click handler to `consent.js`**

Replace the placeholder comment `/* Footer "Gérer les cookies" link → reopen the panel (all pages). Added in T4. */` with:

```js
/* Footer "Gérer les cookies" → reopen the consent panel (delegated, every page) */
document.addEventListener("click", function (e) {
  var link = e.target.closest(".js-cookies");
  if (link) { e.preventDefault(); tarteaucitron.userInterface.openPanel(); }
});
```

- [ ] **Step 2: Normalise `.foot-bottom` in all 4 pages**

In each of `index.html`, `carte.html`, `evenements.html`, `infos.html`, replace the second `<span>` inside `.foot-bottom` so the block reads (keep each page's existing `©` first span text):

```html
    <div class="foot-bottom">
      <span>© HORACE 2026 — café · cuisine · canons</span>
      <span><a href="mentions.html">Mentions légales</a> · <a href="#" class="js-cookies">Gérer les cookies</a></span>
    </div>
```
(`index.html`'s old `<span>Mentions légales · Cookies</span>` and the others' `<span>Mentions légales</span>` are replaced by the second `<span>` above. Match each page's existing first-span copy — `infos`/`carte`/`evenements` first spans vary slightly; leave the first span as-is.)

- [ ] **Step 3: Verify source wiring**

```bash
grep -lc "js-cookies" index.html carte.html evenements.html infos.html
grep -c "js-cookies\|openPanel" assets/js/consent.js
```
Expected: all four HTML filenames listed; `consent.js` count ≥ `2`.

- [ ] **Step 4: Manual browser check**

On each page, after making a prior consent choice, click "Gérer les cookies" in the footer. Expected: the Tarteaucitron panel reopens. "Mentions légales" links to `mentions.html` (will 404 until issue #7 ships — expected).

- [ ] **Step 5: Commit**

```bash
git add assets/js/consent.js index.html carte.html evenements.html infos.html
git commit -m "feat(consent): add 'Gérer les cookies' footer link (#4)"
```

---

## Task 5: Theme override (navy / cream / red)

Tarteaucitron ships a white default theme; `useExternalCss:true` (set in T2) suppresses its CSS so the banner/panel can be styled into the design system.

**Files:**
- Modify: `styles.css` (append `/* CONSENT */` section)

- [ ] **Step 1: Append the theme block to the end of `styles.css`**

```css
/* CONSENT (tarteaucitron) — themed to navy/cream/red, useExternalCss:true */
#tarteaucitronRoot *{font-family:var(--font-body)}
#tarteaucitronAlertBig,
#tarteaucitron,
#tarteaucitron .tarteaucitronBorder,
#tarteaucitronServices{background:var(--navy-deep) !important; color:var(--cream) !important}
#tarteaucitronAlertBig{box-shadow:0 -8px 32px rgba(0,0,0,.4)}
#tarteaucitronRoot #tarteaucitronAlertBig #tarteaucitronDisclaimerAlert,
#tarteaucitronRoot #tarteaucitronAlertBig #tarteaucitronDisclaimerAlert *{color:var(--cream) !important}
#tarteaucitron .tarteaucitronH1,#tarteaucitron .tarteaucitronH2,#tarteaucitron .tarteaucitronH3{color:var(--cream) !important}
/* accept = red primary */
#tarteaucitronPersonalize2,
#tarteaucitronRoot #tarteaucitronAlertBig #tarteaucitronPersonalize2,
.tarteaucitronAllow{background:var(--red) !important; border-color:var(--red) !important; color:var(--cream) !important}
#tarteaucitronPersonalize2:hover,.tarteaucitronAllow:hover{background:var(--red-dark) !important}
/* refuse / customize = cream outline on navy */
#tarteaucitronAllDenied2,
#tarteaucitronCloseAlert,
.tarteaucitronDeny{background:transparent !important; border:1.5px solid rgba(244,236,220,.5) !important; color:var(--cream) !important}
#tarteaucitronAllDenied2:hover,.tarteaucitronDeny:hover{border-color:var(--cream) !important; background:rgba(244,236,220,.06) !important}
/* monospace small-caps labels, matching .foot-bottom */
#tarteaucitron .tarteaucitronName .tarteaucitronH2,#tarteaucitronServices .tarteaucitronTitle button{font-family:var(--font-mono)}
```

- [ ] **Step 2: Verify the block is present**

```bash
grep -c "CONSENT (tarteaucitron)" styles.css
```
Expected: `1`.

- [ ] **Step 3: Manual browser check**

Serve locally, clear the `tarteaucitron` cookie, reload. Expected: the banner and the "Personnaliser" panel render on **navy** background with **cream** text; "Tout accepter" is **red**; "Tout refuser"/"Personnaliser" are cream-outlined — no white third-party box. Selectors may need light tuning against the live DOM (Tarteaucitron ids are stable but verify in DevTools); adjust until the banner reads as part of the site.

- [ ] **Step 4: Commit**

```bash
git add styles.css
git commit -m "style(consent): theme tarteaucitron navy/cream/red (#4)"
```

---

## Acceptance criteria (from the spec — final check after all tasks)

- [ ] Banner appears on first visit; not after accept/refuse (cookie persists).
- [ ] Refuse → DevTools ▸ Application ▸ Cookies = **0** third-party cookies; no Maps iframe in DOM.
- [ ] Accept → Maps iframe loads on `infos.html`.
- [ ] Buttons: Tout accepter / Tout refuser / Personnaliser.
- [ ] "Gérer les cookies" footer link reopens the panel on all 4 pages.
- [ ] Banner/panel styled navy/cream/red (not default white).
- [ ] **0** requests to `fonts.googleapis.com` / `fonts.gstatic.com`; brand type unchanged.
- [ ] French copy, no AI-tells (cf #32).

## Out of scope
- Analytics (Plausible/Matomo) — `consent.js` is left extensible; nothing ships.
- Creating `mentions.html` (#7) — the privacy/footer links point at it; it 404s until #7.
- Dead `.map` CSS removal (shared `.pin`/`.ball` risk; separate cleanup).
- 404 page.

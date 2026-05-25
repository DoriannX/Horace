# RGPD consent banner — Tarteaucitron + self-hosted fonts + gated Maps

**Issue:** [#4](https://github.com/DoriannX/Horace/issues/4) · labels: `blocker`, `legal`
**Date:** 2026-05-25
**Branch:** `fix/4-rgpd-consent-banner`

## Problem

The site sets no consent mechanism, yet it loads a third-party resource that French law (CNIL, since 2022) treats as a tracker: **Google Fonts via CDN**. Every page's `<head>` carries:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:…&family=Inter:…&family=JetBrains+Mono:…" rel="stylesheet">
```

That request leaks the visitor's IP to Google before any consent. A Google Maps **iframe** and analytics are planned next — both require consent too. This ticket is a démo blocker.

Current state, verified in the repo:
- Fonts: CDN `<link>` ×3 in `index.html`, `carte.html`, `evenements.html`, `infos.html`.
- Maps: only plain outbound `<a href="https://maps.google.com/…">` links (no cookies). The "map" on `infos.html` (§ `<!-- MAP -->`, the `.map` block) is **decorative CSS art** (`.grid-lines`, `.ribbon`, `.pin`, `.ball`), not a real embed.
- Analytics: none.
- No `<script>` libraries, no build step, no JS files. Each page has a small inline nav script before `</body>`.
- Footers are **inconsistent**: `index.html` `.foot-bottom` reads `Mentions légales · Cookies`; `carte/evenements/infos` read only `Mentions légales`. None is a working link.

## Decision

Three coordinated changes:

1. **Self-host the Google Fonts** so the only current tracker disappears. Brand typography (Bodoni Moda display face) then renders for every visitor regardless of consent, and fonts leave the consent scope entirely.
2. **Install Tarteaucitron.js**, vendored locally, French + themed to the design system — the CNIL-recognised FR consent platform, future-proof for analytics.
3. **Add one real gated service now — a Google Maps iframe** on `infos.html` — so the banner has a genuine third-party service to consent to (CNIL frowns on a cookie banner that sets zero cookies).

Confirmed during brainstorming:
- **Driver:** future-proof consent now (Maps iframe + analytics imminent), not a font-only quick fix.
- **Fonts:** self-host (not gate CDN fonts behind consent — that would break the brand for anyone who refuses).
- **Scope this PR:** infra + fonts + gated Maps iframe (pulls the "hors tickets" map into #4).
- **Maps pre-consent state:** Tarteaucitron's default themed placeholder (not a custom CSS-art fallback).

Rejected alternatives:
- **Custom vanilla-JS banner:** hand-rolling audited consent storage / re-display / granular categories is a compliance risk Tarteaucitron already solves.
- **Gate CDN fonts behind consent:** refusers and undecided visitors get system fallback fonts → broken brand on a design-forward site.
- **Tarteaucitron from CDN:** loading the consent lib itself from a third party is a pre-consent third-party call. Vendor it.

## §1 — Self-host fonts

**Vendor files** → `assets/fonts/` (woff2 only; all target browsers support it):

| Family | What to fetch | Notes |
|--------|---------------|-------|
| Bodoni Moda | variable woff2, **upright + italic** | preserves the `opsz` optical-size + `wght 400–900` axes the design relies on |
| Inter | weights 400, 500, 600, 700 | matches the CDN request |
| JetBrains Mono | weights 400, 500 | matches the CDN request |

Source: Fontsource or google-webfonts-helper. Self-host the exact axes/weights the CDN URL requested so rendering is unchanged.

**`styles.css`** — prepend `@font-face` blocks. Family names match the existing tokens exactly, so no rule changes are needed downstream:

```css
@font-face{font-family:"Bodoni Moda";src:url("assets/fonts/bodoni-moda-var.woff2") format("woff2");font-weight:400 900;font-style:normal;font-display:swap}
@font-face{font-family:"Bodoni Moda";src:url("assets/fonts/bodoni-moda-italic-var.woff2") format("woff2");font-weight:400 900;font-style:italic;font-display:swap}
@font-face{font-family:"Inter";src:url("assets/fonts/inter-400.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}
/* … 500/600/700 … */
@font-face{font-family:"JetBrains Mono";src:url("assets/fonts/jetbrains-mono-400.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}
/* … 500 … */
```

Existing tokens (unchanged): `--font-display:"Bodoni Moda",Georgia,serif` · `--font-body:"Inter",…` · `--font-mono:"JetBrains Mono",…`.

**Each HTML page** — remove the 3 CDN `<link>` lines from `<head>`. Keep `<link rel="stylesheet" href="styles.css">`.

**Acceptance:** DevTools ▸ Network shows **0** requests to `fonts.googleapis.com` / `fonts.gstatic.com`; pages render in Bodoni Moda / Inter / JetBrains Mono identically to today.

## §2 — Tarteaucitron install + config

**Vendor** the full Tarteaucitron dist → `assets/vendor/tarteaucitron/` including its `lang/` and `css/` subfolders (the library auto-loads them relative to its own script path). Pin a known version.

**Shared init** → new `assets/js/consent.js` (single source, no per-page duplication):

```js
tarteaucitron.init({
  privacyUrl: "mentions.html#cookies",   // §6 — page lands with #7
  hashtag: "#tarteaucitron",
  cookieName: "tarteaucitron",
  orientation: "bottom",
  groupServices: false,
  showAlertSmall: true,
  cookieslist: true,
  closePopup: false,
  showIcon: false,                       // footer link is the re-open entry point (§4)
  DenyAllCta: true,
  AcceptAllCta: true,
  highPrivacy: true,                     // no consent until explicit action; nothing loads before
  removeCredit: true,
  useExternalCss: true,                  // we style it in styles.css (§5), not their default theme
  lang: "fr"
});
// Maps service registered in §3.
```

> **Implementation note:** the exact `init` keys above are illustrative of intent (high-privacy, FR, bottom, external CSS, footer-driven re-open). Validate each key name against the vendored Tarteaucitron version's docs before wiring — option names have drifted between releases.

**Each HTML page** — before `</body>`, alongside the existing inline nav script, add:

```html
<script src="assets/vendor/tarteaucitron/tarteaucitron.js"></script>
<script src="assets/js/consent.js"></script>
```

Relative `assets/…` paths resolve from repo root where all four pages live.

**Acceptance:** first visit → banner appears (FR, bottom, accept-all / refuse-all / personnaliser). After accept or refuse → hidden on reload (consent cookie persists).

## §3 — Gated Google Maps iframe (`infos.html`)

Replace the contents of the decorative `.map` block (the `<!-- MAP -->` section) with a Tarteaucitron-managed Google Maps **iframe embed** (no API key — the iframe `maps.google.com/maps?…&output=embed` style for `40 rue Poquelin Molière, Bordeaux`). Register the service in `consent.js`:

```js
tarteaucitron.user.mapscoord = "…";        // or the embed query for the address
(tarteaucitron.job = tarteaucitron.job || []).push("gmapsembed");
```

> **Implementation note:** Tarteaucitron exposes several Maps services (`gmaps` needs a JS-API key; `gmapsembed` is a keyless iframe). The keyless embed is the target. The exact service id + required `tarteaucitron.user.*` attributes will be pinned against the vendored version's docs during implementation — do not hard-code from memory.

Pre-consent: Tarteaucitron's **default themed placeholder** (per brainstorming). On accept → iframe loads. On refuse → iframe never loads, 0 Google cookies. The outbound "Itinéraire Google" / "Ouvrir Google Maps" `<a>` links stay (plain links, no cookies).

**Acceptance:** refuse → DevTools ▸ Application ▸ Cookies shows **0** third-party cookies and no map iframe in the DOM; accept → map renders.

## §4 — Footer "Gérer les cookies" link (all 4 pages)

Normalise every `.foot-bottom` to a consistent, working control:

```html
<div class="foot-bottom">
  <span>© HORACE 2026 — café · cuisine · canons</span>
  <span><a href="mentions.html">Mentions légales</a> · <a href="#" class="js-cookies">Gérer les cookies</a></span>
</div>
```

Wire the link in `consent.js` (delegated listener, runs on every page):

```js
document.addEventListener("click", e => {
  if (e.target.closest(".js-cookies")) { e.preventDefault(); tarteaucitron.userInterface.openPanel(); }
});
```

Removes the static `· Cookies` text on `index.html` and the bare `Mentions légales` on the other three in favour of this shared markup.

**Acceptance:** the link reopens the consent panel on all four pages, after a prior choice.

## §5 — Theme override (`styles.css`)

Tarteaucitron ships a default white theme. With `useExternalCss:true`, append a scoped block to `styles.css` overriding its panel/banner/buttons to the design system:

- Banner / panel background → `--navy-deep`; text → `--cream`.
- "Tout accepter" → `--red` (primary), hover `--red-dark`.
- "Tout refuser" / "Personnaliser" → `--btn-line` treatment (cream border on navy).
- Fonts → `--font-body`; small-caps labels → `--font-mono` to match `.foot-bottom`.

Selectors target `#tarteaucitron`, `#tarteaucitronRoot`, `.tarteaucitronAlert*`, `#tarteaucitronPercentage`, etc. Keep it in a clearly commented `/* CONSENT (tarteaucitron) */` section.

**Acceptance:** banner + panel read as part of the site (navy/cream/red), not a white third-party box.

## §6 — Mentions légales (#7 dependency)

`privacyUrl` and the footer "Mentions légales" link point to `mentions.html#cookies`. That page is **issue #7** and does not exist yet → the link 404s until #7 ships. #7 must document the Google Maps cookie. Cross-reference on both issues; this PR does **not** create `mentions.html`.

## §7 — Copy

All visible strings in French, no AI-tells (cf #32). Tarteaucitron's FR `lang/` covers the framework; review the banner intro / category labels for natural phrasing.

## Out of scope

- Analytics wiring (Plausible/Matomo). The platform is left extensible — a future service registration in `consent.js` — but no analytics ships here.
- The custom CSS-art Maps fallback (rejected in favour of the default placeholder).
- Creating `mentions.html` (#7).
- 404 page (mentioned in the issue as a future page).

## Files touched

| File | Change |
|------|--------|
| `index.html`, `carte.html`, `evenements.html`, `infos.html` | remove 3 font CDN `<link>`s; add 2 `<script>`s before `</body>`; normalise `.foot-bottom` |
| `infos.html` | gated Maps iframe in the `.map` block |
| `styles.css` | `@font-face` blocks (§1) + `/* CONSENT */` theme override (§5) |
| `assets/fonts/*` | **new** — vendored woff2 |
| `assets/vendor/tarteaucitron/*` | **new** — vendored lib + lang/ + css/ |
| `assets/js/consent.js` | **new** — shared init, Maps service, footer-link wiring |

## Test plan

1. **Fonts:** Network tab → 0 `fonts.g*` requests; visual diff vs `main` shows identical type.
2. **First visit:** banner shows (FR, bottom, 3 buttons).
3. **Refuse:** Application ▸ Cookies = 0 third-party; no map iframe in DOM; reload → no banner.
4. **Accept:** map iframe loads; reload → no banner.
5. **Footer link:** reopens panel on all 4 pages.
6. **Theme:** banner/panel navy/cream/red, not white.

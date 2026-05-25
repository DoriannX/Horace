# Unify CSS — migrate inline styles into `styles.css`

**Issue:** [#6](https://github.com/DoriannX/Horace/issues/6) · labels: `design-system`, `blocker`, `tech-debt`
**Date:** 2026-05-25
**Branch:** `worktree-worktree-6-unify-css`

## Problem

CSS is spread across five files. The four HTML pages each carry an inline `<style>` block, plus `styles.css` holds a partial base.

| File | Inline CSS | Lines |
|------|-----------|-------|
| `index.html` | full `<style>` (variables + nav + hero + all sections + footer) | 13–404 |
| `carte.html` | page-specific `<style>` (anchor, menu-section, dish, formule) | 14–60 |
| `evenements.html` | page-specific `<style>` (evcard, priv, form, quotes) | 13–69 |
| `infos.html` | page-specific `<style>` (addr-grid, map, access, contact, faq) | 13–71 |
| `styles.css` | partial base (variables + nav + sections + page-hero + footer) | 1–99 |

The core defect: **`index.html` does not link `styles.css`** and redeclares nearly the entire base inside its own `<style>`. The other three pages link `styles.css` *and* add a page-specific `<style>`. Two independent copies of the base have already drifted, which is why this ticket is a blocker for all downstream visual tickets (#8, #11, #12, #22, …).

This is **not** a mechanical copy-paste. The two base copies disagree, so a naive merge would break rendering. The genuine conflicts are enumerated in §2.

## Decision

Full migration to a **single source file, `styles.css`**, organized into commented sections. All four pages link it; all `<style>` blocks and inline `style="…"` attributes are removed.

Guiding priorities, confirmed during brainstorming:
1. **One canonical design system** wins over byte-perfect preservation. Minor visual drift is acceptable where the two sources disagree — cohesion is the point of the ticket.
2. **Spacing scale:** `index.html`'s larger scale is canonical (`--space-xl:80px; --space-2xl:128px; --space-3xl:200px`).

Rejected alternatives:
- **Split files** (base.css + per-page css): contradicts "single source," adds `<link>`s and sync burden; a ~650-line file needs no splitting at this scale.
- **`@layer` / token-layer architecture:** cascade machinery for a problem that section ordering already solves; overhead with no payoff for a 4-page static site, no build step.

## §1 — Target structure of `styles.css`

Single file, commented sections, ordered so later context overrides win predictably. Expected ~600–700 lines (vs ~100 today).

```
/* RESET */            *,*::before,*::after; html; body; img; a; h1–h5
/* VARIABLES */        :root — canonical tokens
/* TYPO / UTILITIES */ .eyebrow, .eyebrow .dot
/* BUTTONS */          .btn, .btn-primary, .btn-line, .btn-line.dark, .btn-ghost
/* NAV */              .nav, .nav.scrolled, .nav.solid, .bm, .links, .end, .burger, mobile @media
/* HERO (home) */      .hero, .hero-bg, .hero-inner, .hero-sub, .hero-cta, .hero-info, .ballon, .scroll-cue
/* SECTIONS */         .section (.cream/.tint), .wrap, .sec-head
/* PAGE-HERO */        .page-hero (inner pages)
/* HOME COMPONENTS */  .intro, .carte-photos, .dish-card (+ .c1–.c5), .carte-foot, .feed, .infos, .no-resa, .hrs, .hrs-row
/* CARTE */            .anchor, .menu-section, .ms-head, .mgrid, .dish, .formule, .evol
/* EVENTS */           .events, .evcard, .priv, .stats, .form-wrap, .form-grid, .field, .form-submit, .quotes
/* INFOS */            .addr-grid, .addr, .map, .access-grid, .contact-grid, .faq
/* FOOTER */           .foot, .foot-grid, .foot-brand, .foot-bottom
```

Page-unique component classes (the bulk of carte/evenements/infos blocks) have no cross-page name collisions and move verbatim into their commented page section.

## §2 — Conflict resolution (canonical picks)

Only these classes/tokens are defined by two sources with differing values. Every other rule is page-unique and moves as-is.

| Conflict | Canonical choice | Resulting drift |
|----------|------------------|-----------------|
| `--space-xl / 2xl / 3xl` | `index.html` → **80 / 128 / 200px** | carte/evenements/infos sections slightly more airy |
| `body` rule | keep `text-rendering:optimizeLegibility` (index superset) | none |
| `.nav.scrolled` / `.nav.solid` | `styles.css` → **`rgba(15,26,48,.85)` + `blur(16px)`**, applied to both `.scrolled` and `.solid` | home scrolled-nav slightly more opaque (.65→.85) |
| `.no-resa` | `index.html` version (8px white dot, `font 12px`) | infos dot 7→8px, imperceptible |
| `.hrs` / `.hrs-row` (color-context) | **base = dark-section variant** (cream text/borders, from infos) + **`.section.cream .hrs-row` override** = navy text/borders (home). Uses the existing `.section.cream h2{color:var(--navy)}` idiom. | none — both renders preserved |
| `.events` / `.evcard` | `evenements.html` version: `.evcard` gains hover lift + `transition`; `.events` defined as **grid-only** (no width). | home events-teaser gains hover lift; img `brightness(.6→.55)`, gradient `.85→.9`, h4 `1.6→1.5rem` |
| `.intro-text .quote` vs bare `.quote` | keep both — `index` scopes under `.intro-text`, `evenements` uses bare `.quote`; no collision | none |

**Verified context facts** (drive the choices above):
- `index.html:643` — `.no-resa`/`.hrs`/`.hrs-row` live inside `<section class="section cream">`, so the `.section.cream` override is correct.
- `index.html:567,578` — home `.events` is inside `.wrap` (no own width). `evenements.html:113` — events-page `.events` is self-contained with its own `max-width`+padding. To unify `.events` to grid-only, the events page `.events` must sit inside a `.wrap` (see §4).

## §3 — Inline `style="…"` cleanup

Target: **0 inline styles** (issue permits ≤2–3 documented one-shots).

| Location | Current inline | Resolution |
|----------|---------------|------------|
| `index.html:429` | ballon `background-size/position` | fold into `.ballon` rule |
| `index.html:609` | `.mono style="max-width:32em"` | utility `.mono-wide` or fold into context rule |
| `index.html:657` | `<h3 style="font-size:1.875rem; margin-bottom:…">` | `.addr` heading rule in INFOS/HOME section |
| `index.html:658` | `<p style="margin/color/max-width">` | rule on the address paragraph |
| `index.html:659` | `.btn-line style="border-color/color:navy"` | use existing **`.btn-line.dark`** class |
| `index.html:688`, `carte:205`, `evenements:237`, `infos:211` | footer tagline `style="margin-top;max-width:32ch"` | single `.foot-brand p` rule (already covered by `.foot p`); add `max-width:32ch` there, drop inline |
| `carte.html:180` | `.row style="border-bottom-color:navy"` + `h2/p style="color:navy"` | handled by `.menu-section.cream` context rules (already exist) — remove inline |
| `evenements:108,168,196` / `infos:104,146,192` | `<h2 style="color:var(--cream)">` | these set the heading to cream on dark sections; make the section base color correct so override is unnecessary, OR add `.head-cream` utility. Prefer correct base. |
| `infos:113` | `<p style="font-family:display; font-style:italic; color:cream; …">` | utility/rule in INFOS section |
| `infos:114` | `<div style="display:flex; gap; margin-top; flex-wrap">` | utility `.cta-row` (reusable; same shape as `evenements:95`) |
| `evenements:95` | `<div style="display:flex; gap; margin-top; flex-wrap">` | same `.cta-row` utility |
| `infos:119` | `.eyebrow style="margin-bottom:var(--space-md)"` | utility `.mb-md` or context rule |
| `infos:127` | `<p style="font-family:mono; …color:rgba(244,236,220,.55); …">` | `.fineprint` utility in INFOS section |
| `infos:133` | `<section style="padding:0">` | `.section.flush` modifier (`padding:0`) |
| `evenements:187` | `.btn-primary style="margin-top:var(--space-md)"` | `.mt-md` utility or context rule |

New utility classes introduced (kept minimal, documented): `.cta-row`, plus a small set of margin utilities (`.mt-md`, `.mb-md`) **only if** folding into context rules proves awkward. Preference order: (1) fold into an existing component rule, (2) reuse an existing class, (3) add a named utility. Avoid a sprawling utility layer.

## §4 — HTML changes (all four files)

1. **`index.html`:** add `<link rel="stylesheet" href="styles.css">` in `<head>` (currently missing — the root cause). Delete `<style>` block (lines 13–404). Strip inline styles per §3.
2. **`carte.html`:** delete `<style>` (14–60). Strip inline styles per §3. (`<link>` already present.)
3. **`evenements.html`:** delete `<style>` (13–69). Wrap the `.events` grid in a `.wrap` container (1 structural change so the grid-only `.events` gets site-standard width). Strip inline styles per §3.
4. **`infos.html`:** delete `<style>` (13–71). Strip inline styles per §3.

No JS changes. No new files beyond this spec. No build tooling.

## §5 — Verification

No automated test suite exists (static HTML/CSS). Verification is grep-based + visual.

**Mechanical (acceptance gates from the issue):**
- `grep -rl '<style>' *.html` → **0 files**
- `grep -c 'style="' *.html` → **0** per file (or ≤3, each documented with an inline comment)
- `wc -l styles.css` → ~600–700 lines
- `styles.css` contains the commented section headers from §1

**Visual regression (per page × 3 breakpoints: 320 / 768 / 1280px):**
1. Capture "before" screenshots of all four pages at all three breakpoints **before** touching code (baseline reference).
2. After migration, capture "after" and compare.
3. Specific checks:
   - `index.html` renders correctly now that it links `styles.css` (was relying on its inline block).
   - Nav scrolled/solid background state on every page.
   - Home cream-section hours (`.hrs-row`) text legible (navy on cream).
   - Infos dark-section hours text legible (cream on dark).
   - Events cards hover lift works; gradient/brightness acceptable.
   - Footer layout + tagline width on all pages.
   - Mobile burger menu (`@media max-width:900px`).

Accept minor, intentional drift listed in §2. Anything unlisted is a regression to fix.

## Out of scope

- Downstream visual tickets (#8 H1, #11 hero, #12 favicon, #22 mobile menu) — this ticket unblocks them but does not implement them.
- Any content/copy changes.
- Build tooling, CSS preprocessing, minification.

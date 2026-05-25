# Remove hero-right (hardcoded date) — design

**Issue:** [DoriannX/Horace#11](https://github.com/DoriannX/Horace/issues/11) — *Date hero hardcodée + bloc hero-right caché* (label: `bug`)
**Date:** 2026-05-25
**Branch:** `fix/11-remove-hero-right` → PR to `dev`

## Problem

`index.html` hero has a `.hero-right` block (lines 444-455) containing a hardcoded date:

```html
<div class="hero-right">
  <div class="hero-info">
    Aujourd'hui · vendredi 22 mai
    <b>9h00 → 18h30</b>
    <hr>
    Brunch · dimanche
    <b>9h30 → 14h30</b>
    <hr>
    40, rue Poquelin Molière
    <b>33000 Bordeaux</b>
  </div>
</div>
```

- The block is hidden — `.hero-right{display:none}` (line 156) — so it renders nothing.
- The date `vendredi 22 mai` is hardcoded and would expire if the block were ever re-enabled.
- Its CSS (`.hero-info`, `.hero-info b`, `.hero-info hr`, lines 157-167) is therefore dead.

## Decision

**Delete the block and its CSS entirely** (issue decision). The hours/brunch/address it holds are duplicated in user-visible locations (footer of `index.html`, plus `infos.html` and other page heroes), so deletion loses no information.

## Changes

**File:** `index.html` only.

> `#6` (CSS unification into `styles.css`) is **not** merged to `dev` yet, so the homepage hero CSS still lives in the inline `<style>` block of `index.html`. All edits land there, not in `styles.css`.

| # | Action | Target |
|---|--------|--------|
| 1 | Delete markup | lines 444-455 — `<div class="hero-right">…</div>` (the whole block incl. `.hero-info`) |
| 2 | Delete CSS rule | line 156 — `.hero-right{display:none}` |
| 3 | Delete CSS rules | lines 157-167 — `.hero-info`, `.hero-info b`, `.hero-info hr` |

After deletion `.hero-inner` keeps a single child (`.hero-left`).

## Kept (out of scope)

- **`.hero-left`** wrapper and **`.hero-left .eyebrow`** (line 141) — `.hero-left` is the grid item wrapping eyebrow/h1/sub/cta. Removing it would promote those 4 elements to direct children of the `display:grid` `.hero-inner`, each becoming its own grid row with `gap:var(--space-2xl)` between them → broken spacing. Leave untouched.
- **`.hero-inner`** (lines 135-140) — already `grid-template-columns:1fr` (single column). Removing the 2nd child does not change its layout. No edit.
- **`styles.css`** — serves the other pages; homepage hero CSS is inline in `index.html`. No edit.
- The `Ouvert · 14h22` span (`index.html:417`) — a separate hardcoded-time concern, not part of this issue.

## Acceptance criteria (from issue)

- [ ] No `vendredi 22 mai` reference remains — `grep -rn "22 mai"` → 0 hits
- [ ] Hero homepage renders clean, layout intact
- [ ] No residual dead CSS (`hero-right` / `hero-info`)
- [ ] CSS bundle slightly smaller
- [ ] Mobile render OK (no residual gap)

## Verification plan

Static site, no automated tests. Manual checks:

1. `grep -n "22 mai"` and `grep -n "hero-right\|hero-info"` on `index.html` → both 0 hits.
2. Open `index.html` in a browser; hero renders eyebrow + H1 + subtitle + CTA buttons, centered, no empty column or residual gap where `.hero-right` was.
3. Check mobile width (~375px): `.hero-inner` still single column, no leftover gap.

# H1 hero markup fix — design

**Issue:** [DoriannX/Horace#10](https://github.com/DoriannX/Horace/issues/10) — *Fix markup H1 hero index* (labels: `bug`, `blocker`)
**Date:** 2026-05-25
**Branch:** `worktree-fix+h1-hero-markup`

## Problem

`index.html:434` H1 hero markup:

```html
<h1>HORACE<em>, café</em><em>cuisine<span class="dot"> · </span>canons.</em></h1>
```

Two adjacent `<em>` with no separator between them. Renders:

> HORACE, café**cuisine** · canons.

"café" and "cuisine" collide (no space). The middot separator ` · ` exists before "canons" but not before "cuisine" → asymmetric, unreadable.

## Decision

- **Render (Option A — middot):** `HORACE, café · cuisine · canons.`
  - Chosen for coherence: footer tagline (`index.html:687`) and meta `<title>` (`index.html:5`) both already use ` · ` separators.
- **Markup (Approach 1 — single `<em>` wraps the tagline):** minimal markup, no CSS change.

## Change

**File:** `index.html` line 434 only.

**New markup:**

```html
<h1>HORACE<em>, café<span class="dot"> · </span>cuisine<span class="dot"> · </span>canons.</em></h1>
```

- `HORACE` stays roman (h1 base style).
- `, café · cuisine · canons.` italic (inside `<em>`).
- Two red `.dot` separators, each with content `" · "` (space–middot–space) → real spacing, no collisions.

## CSS

**No change.** Existing rules cover it:

- `index.html:148` — `.hero h1 em { font-style:italic; font-weight:400; color:var(--cream); opacity:.85 }`
- `index.html:149` — `.hero h1 .dot { color:var(--red); font-style:normal }`

Dots render red, upright, at .85 opacity (inherited from parent `em`) — consistent with the italic tagline tone.

## Coherence

| Location | String | Separator |
|----------|--------|-----------|
| H1 (`:434`, after fix) | `HORACE, café · cuisine · canons.` | ` · ` |
| Footer tagline (`:687`) | `café · cuisine · canons` | ` · ` |
| Meta title (`:5`) | `HORACE — café · cuisine · canons · Bordeaux` | ` · ` |

All aligned. ✓

## Responsive

`font-size: clamp(3.5rem, 9vw + .5rem, 8rem)`, `line-height:.92` — unchanged. At narrow widths the phrase may wrap across lines; acceptable because spacing is real (` · `), so no words stick together regardless of wrap point.

## Out of scope

- No edits to footer (`:687`) or meta title (`:5`) — already coherent.
- No edits to `styles.css` — that file serves the other pages (carte/evenements/infos); the homepage hero styles live in the inline `<style>` block of `index.html`.
- No font-size / clamp changes.

## Acceptance criteria (from issue)

- [ ] Readable render on mobile + desktop
- [ ] No stuck words
- [ ] Coherent with footer tagline + meta title
- [ ] Tested at 3 breakpoints
- [ ] Italic Bodoni vs roman alignment verified

## Verification plan

Static site, no automated tests. Manual visual check of `index.html`:

1. Open in browser; confirm H1 reads `HORACE, café · cuisine · canons.` with red middots, no stuck words.
2. Check 3 breakpoints (e.g. ~375px mobile, ~768px tablet, ~1280px desktop): clamp scales cleanly, wrapping (if any) keeps separators.
3. Confirm `HORACE` roman vs italic tagline alignment on the shared baseline.

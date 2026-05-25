# H1 Hero Markup Fix Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix the collided "cafécuisine" in the homepage hero `<h1>` so it renders `HORACE, café · cuisine · canons.`

**Architecture:** Single-line markup edit to `index.html:434`. Wrap the whole tagline in one `<em>` with two red `.dot` separators (each content `" · "`). No CSS change — existing `.hero h1 em` and `.hero h1 .dot` rules already style it.

**Tech Stack:** Static HTML + inline `<style>` (no build, no test framework). Verification = grep assertions + manual browser check.

**Spec:** `docs/superpowers/specs/2026-05-25-h1-hero-markup-design.md` ([issue #10](https://github.com/DoriannX/Horace/issues/10))

---

### Task 1: Fix the hero H1 markup

**Files:**
- Modify: `index.html:434` (homepage hero `<h1>`)

**No automated test framework exists** (static site). Steps use grep assertions on the file as the "test", plus a manual visual check.

- [ ] **Step 1: Confirm the buggy baseline**

Run:
```bash
grep -n 'HORACE<em>, café</em><em>cuisine' index.html
```
Expected: one match on line 434 (the adjacent `</em><em>` collision is present).

- [ ] **Step 2: Apply the fix**

Replace the entire line 434. Old line (6-space indent):
```html
      <h1>HORACE<em>, café</em><em>cuisine<span class="dot"> · </span>canons.</em></h1>
```
New line (preserve the 6-space indent):
```html
      <h1>HORACE<em>, café<span class="dot"> · </span>cuisine<span class="dot"> · </span>canons.</em></h1>
```

- [ ] **Step 3: Verify the collision is gone**

Run:
```bash
grep -c '</em><em>' index.html
```
Expected: `0` (no adjacent em tags anywhere in the file).

- [ ] **Step 4: Verify the new H1 is present and correct**

Run:
```bash
grep -n 'HORACE<em>, café<span class="dot"> · </span>cuisine<span class="dot"> · </span>canons.</em></h1>' index.html
```
Expected: one match on line 434.

- [ ] **Step 5: Verify coherence anchors are unchanged**

Run:
```bash
grep -n 'café · cuisine · canons' index.html
```
Expected: matches on line 5 (meta `<title>`) and line 687 (footer `.tagline`) still intact — confirms the H1 now matches both. The H1 line itself uses the same ` · ` separator, so it reads coherently with these.

- [ ] **Step 6: Manual visual check at 3 breakpoints**

Open `index.html` in a browser (or use the `verify`/`run` skill). Confirm:
1. Hero H1 reads **HORACE, café · cuisine · canons.** — `HORACE` upright (roman), tagline italic, red middots, **no stuck words**.
2. Resize to ~375px (mobile), ~768px (tablet), ~1280px (desktop): `clamp()` scales cleanly; if the phrase wraps, separators stay attached and no words collide.
3. `HORACE` roman vs italic tagline sit on a shared baseline (Bodoni italic alignment looks intentional).

If any check fails, stop and revisit the spec before committing.

- [ ] **Step 7: Commit**

```bash
git add index.html
git commit -m "fix: separate café/cuisine in hero H1 with middot separators (#10)"
```

---

## Acceptance criteria (from issue #10)

- [ ] Readable render on mobile + desktop (Step 6.1, 6.2)
- [ ] No stuck words (Step 3, Step 6.1)
- [ ] Coherent with footer tagline + meta title (Step 5)
- [ ] Tested at 3 breakpoints (Step 6.2)
- [ ] Italic Bodoni vs roman alignment verified (Step 6.3)

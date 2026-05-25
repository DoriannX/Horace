# Remove hero-right (hardcoded date) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Delete the dead, hidden `.hero-right` block (hardcoded date `vendredi 22 mai`) and its orphaned CSS from `index.html`.

**Architecture:** Single-file edit. The block is `display:none` so deletion changes nothing visible; `.hero-inner` is already a single-column grid, so removing its second child leaves layout intact. The hours/brunch/address it held are duplicated in the footer + `infos.html`, so no information is lost.

**Tech Stack:** Static HTML/CSS site. Homepage hero CSS lives **inline** in the `<style>` block of `index.html` (the CSS-unification into `styles.css`, issue #6, is not merged to `dev`). No build, no test runner — verification is `grep` assertions + manual visual check.

**Spec:** `docs/superpowers/specs/2026-05-25-remove-hero-right-design.md`

---

### Task 1: Delete the hero-right block and its CSS

**Files:**
- Modify: `index.html` (markup ~lines 444-455; inline CSS ~lines 156-167)

Line numbers are a reference; match on the exact strings below (they are unique in the file).

- [ ] **Step 1: Delete the markup block**

Remove this entire block (the second child of `.hero-inner`, sitting between the close of `.hero-left` and the close of `.hero-inner`):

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

After removal the hero structure is:

```html
  <div class="hero-inner">
    <div class="hero-left">
      ...
    </div>
  </div>
```

- [ ] **Step 2: Delete the orphaned CSS**

Remove the `.hero-right` rule and the three `.hero-info` rules. Delete this exact block:

```css
.hero-right{display:none}
.hero-info{
  background:rgba(15,26,48,.55); backdrop-filter:blur(8px);
  padding:var(--space-md) var(--space-lg);
  border:1px solid rgba(244,236,220,.18);
  border-radius:var(--radius-sm);
  font-family:var(--font-mono); font-size:11px; letter-spacing:.12em;
  text-transform:uppercase; color:var(--cream); line-height:2;
  min-width:260px;
}
.hero-info b{display:block; font-family:var(--font-display); font-style:italic; font-weight:500; font-size:17px; letter-spacing:.01em; text-transform:none; color:var(--cream); margin-top:2px; opacity:.92}
.hero-info hr{border:none; border-top:1px solid rgba(244,236,220,.15); margin:10px 0}
```

The line directly above (`.hero-cta{...}`, line 155) and the blank line + `/* floating red ball ... */` comment below (lines 168-169) stay. **Do not** touch `.hero-inner` (135-140), `.hero-left .eyebrow` (141), or `.hero h1` rules — they are still in use.

- [ ] **Step 3: Verify removal (grep assertions)**

Run from the worktree root:

```bash
grep -c "hero-right" index.html   # expected: 0
grep -c "hero-info" index.html    # expected: 0
grep -c "22 mai" index.html       # expected: 0
```

Expected: every count is `0`. If any is non-zero, a fragment was missed — find and remove it.

- [ ] **Step 4: Verify nothing in-use was removed (grep assertions)**

```bash
grep -c "hero-inner" index.html       # expected: >=2 (rule + markup)
grep -c "hero-left" index.html        # expected: >=2 (rule + markup)
grep -c "class=\"hero-cta\"" index.html  # expected: 1
```

Expected: all present. These confirm the hero scaffold and CTA survived.

- [ ] **Step 5: Visual check**

Open `index.html` in a browser:
- Hero shows eyebrow + H1 (`HORACE, café · cuisine · canons.`) + subtitle + the two CTA buttons, centered.
- No empty column, no residual gap where `.hero-right` used to sit.
- Narrow the window to ~375px: still single column, no leftover gap, no horizontal scroll.

- [ ] **Step 6: Commit**

```bash
git add index.html
git commit -m "fix: remove dead hero-right block + orphaned CSS (#11)

The hero-right block was display:none (hidden) and held a hardcoded
date 'vendredi 22 mai'. Its CSS (.hero-info rules) was therefore dead.
Hours/brunch/address are duplicated in the footer + infos.html, so no
information is lost. .hero-inner is already single-column, layout intact.

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"
```

---

### Task 2: Open the PR

**Files:** none (git/gh only)

- [ ] **Step 1: Push the branch**

```bash
git push -u origin fix/11-remove-hero-right
```

- [ ] **Step 2: Open the PR against `dev`**

```bash
gh pr create --base dev --title "fix: remove dead hero-right block + hardcoded date (#11)" --body "Closes #11

Deletes the hidden \`.hero-right\` block (hardcoded \`vendredi 22 mai\`) and its orphaned CSS (\`.hero-info\` rules) from \`index.html\`.

- Block was \`display:none\` → no visible change.
- \`.hero-inner\` already single-column → layout intact.
- Hours/brunch/address duplicated in footer + infos.html → no info lost.

Verified: \`grep\` for \`hero-right\` / \`hero-info\` / \`22 mai\` → 0 hits; hero renders intact desktop + mobile.

🤖 Generated with [Claude Code](https://claude.com/claude-code)"
```

PR targets `dev` (repo convention). `Closes #11` will not auto-close on merge to `dev` (non-default branch) — close manually after merge per the updating-github-issues skill.

- [ ] **Step 3: Update issue #11 + project board**

Per the updating-github-issues skill: comment the PR link on #11 and move its project card to **In review**.

```bash
gh issue comment 11 --repo DoriannX/Horace --body "PR ouverte : <url>. Suppression bloc hero-right + CSS orphelin."
# Move project card → In review (project "Task", field/option ids: discover via gh project field-list)
gh project item-edit --project-id PVT_kwHOCPFu684BYujt --id PVTI_lAHOCPFu684BYujtzgtuXtI \
  --field-id PVTSSF_lAHOCPFu684BYujtzhTyP9o --single-select-option-id df73e18b
```

---

## Notes on scope (from spec — do NOT do these)

- Do **not** remove `.hero-left` — it is the grid item wrapping eyebrow/h1/sub/cta; removing it would promote 4 elements to direct grid children and break spacing.
- Do **not** edit `styles.css` — homepage hero CSS is inline in `index.html`; `styles.css` serves the other pages.
- Do **not** touch the `Ouvert · 14h22` span (`index.html:417`) — separate concern, not this issue.

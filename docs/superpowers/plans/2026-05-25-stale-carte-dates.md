# Stale Carte Dates Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove every frozen date / week-number from the carte content so the site never looks stale, keeping the "carte évolutive" narrative.

**Architecture:** Five in-place text edits across two hand-written HTML files (`carte.html`, `index.html`). No logic, no layout, no JS. Each edit swaps a dated string for an atemporal one (or deletes a redundant line). Verification is by `ripgrep`, not a test runner.

**Tech Stack:** Static hand-written HTML5 (UTF-8, CRLF). No build step, no package manager, no test framework. `rg` (ripgrep) for verification. Browser for a visual smoke check.

---

## ⚠️ Critical execution notes

- **Match by text, not line number.** The issue's line numbers (83/194/492/559) are stale (markup compacted in #6). Use the exact `old_string` values below; the line numbers here are informational.
- **Preserve special characters verbatim.** Files are UTF-8 and contain `·` (middot U+00B7), `—` (em dash U+2014), `→` (arrow U+2192), `«` `»` (guillemets), `°` (degree, in `n°07`), and accented letters (`é`, `à`). Copy strings exactly — do not "normalize" punctuation.
- **CRLF line endings.** Git may warn `LF will be replaced by CRLF`; that is expected and harmless.
- **Work in the worktree** `.claude/worktrees/fix-19-stale-carte-dates` on branch `fix/19-stale-carte-dates` (already created, based on `dev`).
- **No test runner exists.** Do not search for `npm test` / `pytest`. The acceptance check is the `rg` command in Task 3.

## File structure

| File | Responsibility | Edits |
|------|----------------|-------|
| `carte.html` | Standalone full-carte page | meta description (`:7`), hero eyebrow (`:36`), evol block stamp removal (`:147`) |
| `index.html` | Home page (carte teaser section) | Chapitre II eyebrow (`:88`), carte-foot stamp (`:155`) |

No files created. No files deleted.

---

### Task 1: `carte.html` — remove frozen dates (3 edits)

**Files:**
- Modify: `carte.html` (lines ~7, ~36, ~147)

- [ ] **Step 1: Confirm the three stale strings are present (the "failing test")**

Run:
```bash
rg -n "semaine du 18 mai|lundi 18 mai 2026|n°07" carte.html
```
Expected: 3 matches — lines 7 (meta), 36 (eyebrow), 147 (mono).

- [ ] **Step 2: Edit the meta description (`carte.html:7`)**

`old_string`:
```html
<meta name="description" content="La carte de HORACE, semaine du 18 mai. Brunch, plats carni & végé, desserts, boissons, cave naturelle.">
```
`new_string`:
```html
<meta name="description" content="La carte de HORACE, évolutive au fil des saisons et des marchés. Brunch, plats carni & végé, desserts, boissons, cave naturelle.">
```

- [ ] **Step 3: Edit the hero eyebrow (`carte.html:36`, 4-space indent)**

`old_string`:
```html
    <div class="eyebrow"><span class="dot"></span>Carte · semaine du 18 mai · n°07</div>
```
`new_string`:
```html
    <div class="eyebrow"><span class="dot"></span>Carte · au fil des saisons</div>
```

- [ ] **Step 4: Delete the redundant update stamp (`carte.html:147`, 2-space indent)**

Replace the three-line block so the `<span class="mono">…</span>` line is removed (the quote above and the lede at `:38` already carry the message).

`old_string`:
```html
  <p>« Notre carte change avec les saisons et les marchés. »</p>
  <span class="mono">Dernière mise à jour · lundi 18 mai 2026 · 9h</span>
  <a class="btn btn-primary" href="evenements.html#privatisation">Privatiser HORACE →</a>
```
`new_string`:
```html
  <p>« Notre carte change avec les saisons et les marchés. »</p>
  <a class="btn btn-primary" href="evenements.html#privatisation">Privatiser HORACE →</a>
```

- [ ] **Step 5: Verify all three are gone, replacements present (the "passing test")**

Run:
```bash
rg -n "semaine du 18 mai|lundi 18 mai 2026|n°07" carte.html; echo "exit=$?"
rg -n "au fil des saisons|évolutive au fil des saisons" carte.html
```
Expected: first command → no matches, `exit=1`. Second → 2 matches (meta line + eyebrow line).

No commit yet — commit happens in Task 3 after both files verify.

---

### Task 2: `index.html` — remove frozen dates (2 edits)

**Files:**
- Modify: `index.html` (lines ~88, ~155)

- [ ] **Step 1: Confirm the two stale strings are present**

Run:
```bash
rg -n "Chapitre II — Semaine du 18 mai|Dernière mise à jour · 18.05.2026" index.html
```
Expected: 2 matches — lines 88 (eyebrow), 155 (mono). Note: `—` is an em dash, `·` a middot.

- [ ] **Step 2: Edit the Chapitre II eyebrow (`index.html:88`, 8-space indent)**

`old_string`:
```html
        <div class="eyebrow">Chapitre II — Semaine du 18 mai</div>
```
`new_string`:
```html
        <div class="eyebrow">Chapitre II — Au menu</div>
```

- [ ] **Step 3: Edit the carte-foot stamp (`index.html:155`, 6-space indent)**

`old_string`:
```html
      <span class="mono">Dernière mise à jour · 18.05.2026 — la carte bouge avec le marché.</span>
```
`new_string`:
```html
      <span class="mono">La carte bouge avec le marché.</span>
```

- [ ] **Step 4: Verify gone, replacement present**

Run:
```bash
rg -n "Semaine du 18 mai|18.05.2026" index.html; echo "exit=$?"
rg -n "Chapitre II — Au menu|La carte bouge avec le marché" index.html
```
Expected: first → no matches, `exit=1`. Second → 2 matches.

No commit yet.

---

### Task 3: Acceptance verification + commit

**Files:** none modified (verify + commit only).

- [ ] **Step 1: Run the issue's acceptance grep (must return nothing)**

Run:
```bash
rg -n "semaine du 18|18 mai 2026|18\.05\.2026|n°0[0-9]" carte.html index.html; echo "exit=$?"
```
Expected: no output, `exit=1`. (Any match = a stale string survived; fix before committing.)

- [ ] **Step 2: Confirm only legitimate future-event dates remain**

Run:
```bash
rg -n "\bmai\b" carte.html index.html; echo "exit=$?"
```
Expected: no output, `exit=1` (no "mai" left in carte/index; the surviving agenda dates are juin/juillet).

- [ ] **Step 3: Visual smoke check (no layout break)**

Open `carte.html` and `index.html` in a browser. Confirm:
- `carte.html` hero eyebrow reads `Carte · au fil des saisons`; the evol block shows the quote then the "Privatiser HORACE →" button with no empty gap where the stamp was.
- `index.html` carte section eyebrow reads `Chapitre II — Au menu`; the carte-foot reads `La carte bouge avec le marché.`
- No broken characters (mojibake) in `·`, `—`, `→`, `«` `»`.

- [ ] **Step 4: Commit both files**

```bash
git add carte.html index.html
git commit -m "$(cat <<'EOF'
fix: remove frozen dates/number from carte content (#19)

Hero eyebrows, the carte meta description and the two "Dernière mise
à jour" stamps no longer pin a week number or calendar date. The
"carte évolutive" narrative is kept, now fully atemporal (zero upkeep).

- carte.html: meta description, hero eyebrow, drop redundant stamp line
- index.html: Chapitre II eyebrow → "Au menu", carte-foot → atemporal

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

- [ ] **Step 5: Confirm clean tree**

Run:
```bash
git status --short
```
Expected: empty (all changes committed).

---

## Out of scope (do NOT touch)

- `Ouvert · 14h22` hardcoded on all 4 pages — separate bug, separate issue (see spec).
- Event dates juin/juillet in `index.html` agenda and `evenements.html` — legitimate future events.
- Testimonial dates, `© 2026`, `depuis 2019`, brunch `9h30 → 14h30`, "formule allongée → 15h".
- Global anti-"style IA" rewrite — that's issue #32.

## Done criteria

- [ ] Task 3 Step 1 acceptance grep returns nothing (`exit=1`).
- [ ] Five edits applied; narrative intact and atemporal.
- [ ] Both files committed on `fix/19-stale-carte-dates`; clean tree.

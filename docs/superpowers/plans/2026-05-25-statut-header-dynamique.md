# Dynamic Header Status Badge — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the hardcoded `Ouvert · 14h22` header badge with a live open/closed indicator driven by real Europe/Paris time and opening hours, consistent on all 4 pages.

**Architecture:** One shared, dependency-free `status.js` (loaded via `<script defer>` on every page). Pure logic (time → status text) is isolated and unit-tested under Node's built-in test runner via a `date` injection seam; a thin `render()` adapter writes to the DOM and is verified manually in a browser. A CommonJS export guard makes the file `require()`-able in Node while a `typeof document` guard keeps the browser boot code from running under test.

**Tech Stack:** Vanilla ES (browser `<script>`, no bundler/build step), `Intl.DateTimeFormat` for timezone+DST, `node:test` + `node:assert` for tests (Node ≥18; verified on v24). No npm dependencies, no `package.json`.

**Design spec:** `docs/superpowers/specs/2026-05-25-statut-header-dynamique-design.md`

---

## File Structure

| File | Status | Responsibility |
|------|--------|----------------|
| `status.js` | **Create** (repo root) | `HORAIRES` data + pure status logic + `render()` DOM adapter + browser boot. Single source for the badge. |
| `test/status.test.js` | **Create** | Node unit tests for the pure logic (deterministic via injected dates). |
| `index.html` | Modify | Badge markup + `<script defer src="status.js">`. |
| `carte.html` | Modify | Badge markup + `<script defer src="status.js">`. |
| `evenements.html` | Modify | Badge markup + `<script defer src="status.js">`. |
| `infos.html` | Modify | Badge markup + `<script defer src="status.js">`. |
| `styles.css` | Modify | 3 dot states (neutral default / `.is-open` green / `.is-closed` red). |

**Boundary note:** `HORAIRES` duplicates hours that also exist as *text* in `infos.html` (table) and the footer `.hrs-row`s. No build step can dedupe them on a static site, so `status.js` carries a header comment naming `infos.html` as canonical; both change together. Sunday `14h30` must match issue #5.

**Test command (used throughout):** `node --test` run from the repo root (the worktree root). It auto-discovers `test/status.test.js`.

---

## Task 1: Pure status logic + Node test suite

The heart of the feature: data + pure functions, fully test-driven. No DOM code yet, so the file stays clean to `require()` under Node.

**Files:**
- Create: `test/status.test.js`
- Create: `status.js`

- [ ] **Step 1: Write the failing test file**

Create `test/status.test.js`:

```js
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  toMin, minToHHMM, fmtTime, nowParis, nextOpeningLabel, statusText,
} = require('../status.js');

// UTC instant → { day, minutes, hhmm } in Europe/Paris. May 2026 = CEST (+2); Jan = CET (+1).
const at = iso => nowParis(new Date(iso));

test('toMin parses HH:MM to minutes', () => {
  assert.equal(toMin('09:30'), 570);
  assert.equal(toMin('18:30'), 1110);
});

test('minToHHMM formats minutes back to HH:MM', () => {
  assert.equal(minToHHMM(540), '09:00');
  assert.equal(minToHHMM(870), '14:30');
});

test('fmtTime drops :00 minutes, keeps others', () => {
  assert.equal(fmtTime('09:00'), '9h');
  assert.equal(fmtTime('09:30'), '9h30');
  assert.equal(fmtTime('18:30'), '18h30');
});

test('nowParis maps a UTC instant to Europe/Paris (CEST +2)', () => {
  assert.deepEqual(at('2026-05-26T10:00:00Z'), { day: 2, minutes: 720, hhmm: '12h00' });
});

test('nowParis handles winter DST (CET +1)', () => {
  assert.deepEqual(at('2026-01-13T08:00:00Z'), { day: 2, minutes: 540, hhmm: '09h00' });
});

test('nextOpeningLabel picks the right next slot', () => {
  assert.equal(nextOpeningLabel(1, 180), 'mar. 9h');    // Monday closed → Tuesday
  assert.equal(nextOpeningLabel(0, 900), 'mar. 9h');    // Sunday 15:00 after close → Tuesday
  assert.equal(nextOpeningLabel(2, 480), 'à 9h');       // Tuesday 08:00 before open → today
  assert.equal(nextOpeningLabel(6, 1140), 'dim. 9h30'); // Saturday 19:00 → Sunday
  assert.equal(nextOpeningLabel(2, 1110), 'mer. 9h');   // Tuesday 18:30 (close excluded) → Wednesday
});

test('statusText: open during hours', () => {
  assert.deepEqual(statusText(at('2026-05-26T10:00:00Z')), { open: true, text: 'Ouvert · 12h00' });
});

test('statusText: closed all Monday', () => {
  assert.deepEqual(statusText(at('2026-05-25T01:00:00Z')), { open: false, text: 'Fermé · ouvre mar. 9h' });
});

test('statusText: closed Sunday afternoon (after 14h30)', () => {
  assert.deepEqual(statusText(at('2026-05-24T13:00:00Z')), { open: false, text: 'Fermé · ouvre mar. 9h' });
});

test('statusText: closed before opening shows same-day "à"', () => {
  assert.deepEqual(statusText(at('2026-05-26T06:00:00Z')), { open: false, text: 'Fermé · ouvre à 9h' });
});

test('statusText: closed Saturday evening → Sunday', () => {
  assert.deepEqual(statusText(at('2026-05-30T17:00:00Z')), { open: false, text: 'Fermé · ouvre dim. 9h30' });
});

test('statusText: open boundary at exactly 09:00 (and winter DST)', () => {
  assert.deepEqual(statusText(at('2026-01-13T08:00:00Z')), { open: true, text: 'Ouvert · 09h00' });
});

test('statusText: close boundary 18:30 is exclusive (closed)', () => {
  assert.deepEqual(statusText(at('2026-05-26T16:30:00Z')), { open: false, text: 'Fermé · ouvre mer. 9h' });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `node --test`
Expected: FAIL — `Cannot find module '../status.js'` (the module does not exist yet).

- [ ] **Step 3: Write the minimal implementation**

Create `status.js` (pure logic + export guard only — no DOM yet):

```js
'use strict';

/* Statut d'ouverture HORACE — badge header dynamique (issue #34).
 * SOURCE DES HORAIRES : canonique = infos.html (tableau) + footer .hrs-row.
 * Pas d'étape de build → garder HORAIRES synchronisé avec ce texte. Dimanche aligné #5.
 * jour 0=dim … 6=sam ; null = fermé ; valeur = créneaux [ouverture, fermeture] en "HH:MM". */
const HORAIRES = {
  0: [['09:30', '14:30']], // dim — brunch (aligné #5)
  1: null,                 // lun — fermé
  2: [['09:00', '18:30']], // mar
  3: [['09:00', '18:30']], // mer
  4: [['09:00', '18:30']], // jeu
  5: [['09:00', '18:30']], // ven
  6: [['09:30', '18:30']], // sam
};

const FR_DAYS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];

const toMin = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
const minToHHMM = n => `${String((n / 60) | 0).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
const fmtTime = hhmm => { const [h, m] = hhmm.split(':'); return `${+h}h${m === '00' ? '' : m}`; };

// Heure de Paris (pas du visiteur). hourCycle h23 → "00".."23". `date` = couture de test.
function nowParis(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Paris', hourCycle: 'h23',
    weekday: 'short', hour: '2-digit', minute: '2-digit',
  }).formatToParts(date);
  const get = t => parts.find(x => x.type === t).value;
  const day = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[get('weekday')];
  const hh = get('hour'), mm = get('minute');
  return { day, minutes: (+hh) * 60 + (+mm), hhmm: `${hh}h${mm}` };
}

// "à 9h" (créneau plus tard aujourd'hui) ou "mar. 9h" (prochain jour ouvert).
function nextOpeningLabel(day, minutes) {
  const todayRanges = HORAIRES[day];
  if (todayRanges) {
    const later = todayRanges.map(([o]) => toMin(o)).filter(m => m > minutes).sort((a, b) => a - b)[0];
    if (later != null) return `à ${fmtTime(minToHHMM(later))}`;
  }
  for (let i = 1; i <= 7; i++) {
    const d = (day + i) % 7, ranges = HORAIRES[d];
    if (ranges) return `${FR_DAYS[d]} ${fmtTime(ranges[0][0])}`; // ranges[0][0] = ouverture du 1er créneau
  }
  return ''; // injoignable : au moins un jour ouvert
}

// État + texte du badge. Pur → testable via la couture `date` de nowParis.
function statusText(t = nowParis()) {
  const ranges = HORAIRES[t.day];
  const open = !!ranges && ranges.some(([o, c]) => t.minutes >= toMin(o) && t.minutes < toMin(c));
  return { open, text: open ? `Ouvert · ${t.hhmm}` : `Fermé · ouvre ${nextOpeningLabel(t.day, t.minutes)}` };
}

// Export pour les tests Node (typeof module indéfini en navigateur → ignoré).
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { HORAIRES, toMin, minToHHMM, fmtTime, nowParis, nextOpeningLabel, statusText };
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `node --test`
Expected: PASS — `# tests 13`, `# pass 13`, `# fail 0`, exit code 0.

- [ ] **Step 5: Commit**

```bash
git add status.js test/status.test.js
git commit -m "feat: add pure open/closed status logic + tests (#34)"
```

---

## Task 2: DOM render + browser boot

Add the thin DOM adapter and the browser-only boot. Not unit-tested (no DOM in Node — adding jsdom would pull a dependency this static site doesn't need); verified in the browser in Task 5. The `typeof document` guard keeps Node tests green.

**Files:**
- Modify: `status.js` (insert before the export guard)

- [ ] **Step 1: Add `render()` + boot block**

In `status.js`, insert the following **between** the `statusText` function and the `// Export pour les tests Node` guard:

```js
// Adaptateur DOM (fin, non testé en Node — vérifié au navigateur).
function render() {
  const els = document.querySelectorAll('[data-status]');
  if (!els.length) return;
  const { open, text } = statusText();
  els.forEach(el => {
    el.classList.toggle('is-open', open);
    el.classList.toggle('is-closed', !open);
    const label = el.querySelector('.open-dot__text');
    if (label) label.textContent = text;
  });
}

// Boot navigateur uniquement (ignoré quand chargé via require() en Node).
if (typeof document !== 'undefined') {
  render();
  setInterval(render, 30_000);                  // horloge ≤ 1 min
  document.addEventListener('visibilitychange', // corrige l'horloge figée après veille / changement d'onglet
    () => { if (!document.hidden) render(); });
}
```

- [ ] **Step 2: Verify Node tests still pass (boot guard regression)**

Run: `node --test`
Expected: PASS — `# fail 0`. (Proves `require('../status.js')` does not execute `render()`/`setInterval`, which would throw `document is not defined`.)

- [ ] **Step 3: Commit**

```bash
git add status.js
git commit -m "feat: render status badge to DOM + 30s/visibility refresh (#34)"
```

---

## Task 3: Wire the badge markup on all 4 pages

Replace the static badge with the `data-status` hook + neutral no-JS fallback text, and load `status.js`. The badge line and the inline `<script>` opener are unique within each file.

**Files:**
- Modify: `index.html`
- Modify: `carte.html`
- Modify: `evenements.html`
- Modify: `infos.html`

- [ ] **Step 1: Replace the badge markup in all 4 files**

In **each** of `index.html`, `carte.html`, `evenements.html`, `infos.html`, replace this exact line:

```html
    <span class="open-dot"><span>Ouvert · 14h22</span></span>
```

with:

```html
    <span class="open-dot" data-status>
      <span class="open-dot__text">Horaires</span>
    </span>
```

- [ ] **Step 2: Add the `status.js` tag before each page's inline `<script>`**

`index.html` — replace:
```html
<script>
const nav=document.getElementById('topnav');
```
with:
```html
<script defer src="status.js"></script>
<script>
const nav=document.getElementById('topnav');
```

`carte.html` — replace:
```html
<script>
document.querySelectorAll('.links a').forEach(a=>a.addEventListener('click',()=>{
```
with:
```html
<script defer src="status.js"></script>
<script>
document.querySelectorAll('.links a').forEach(a=>a.addEventListener('click',()=>{
```

`evenements.html` — replace:
```html
<script>
document.querySelectorAll('.links a').forEach(a=>a.addEventListener('click',()=>document.getElementById('links').classList.remove('open')));
```
with:
```html
<script defer src="status.js"></script>
<script>
document.querySelectorAll('.links a').forEach(a=>a.addEventListener('click',()=>document.getElementById('links').classList.remove('open')));
```

`infos.html` — replace:
```html
<script>
document.querySelectorAll('.links a').forEach(a=>a.addEventListener('click',()=>document.getElementById('links').classList.remove('open')));
```
with:
```html
<script defer src="status.js"></script>
<script>
document.querySelectorAll('.links a').forEach(a=>a.addEventListener('click',()=>document.getElementById('links').classList.remove('open')));
```

- [ ] **Step 3: Verify wiring**

Run: `node -e "for (const f of ['index','carte','evenements','infos']) { const s=require('fs').readFileSync(f+'.html','utf8'); console.log(f, /data-status/.test(s) && /open-dot__text/.test(s) && /<script defer src=\"status.js\">/.test(s) ? 'OK' : 'MISSING'); }"`
Expected: `index OK`, `carte OK`, `evenements OK`, `infos OK`.

- [ ] **Step 4: Commit**

```bash
git add index.html carte.html evenements.html infos.html
git commit -m "feat: wire dynamic status badge markup on all pages (#34)"
```

---

## Task 4: CSS — three dot states

Move the green dot from default to `.is-open`; default becomes neutral grey (honest no-JS / pre-render state); add red `.is-closed`. This fixes the root cause (the dot was hardcoded always-green).

**Files:**
- Modify: `styles.css`

- [ ] **Step 1: Replace the `.open-dot::before` rule with three states**

In `styles.css`, replace this exact line:

```css
.nav .end .open-dot::before{content:""; width:8px; height:8px; border-radius:50%; background:#7ed957; box-shadow:0 0 8px rgba(126,217,87,.5); animation:pulse 2.5s var(--ease) infinite}
```

with:

```css
.nav .end .open-dot::before{content:""; width:8px; height:8px; border-radius:50%; background:#9aa1ab}
.nav .end .open-dot.is-open::before{background:#7ed957; box-shadow:0 0 8px rgba(126,217,87,.5); animation:pulse 2.5s var(--ease) infinite}
.nav .end .open-dot.is-closed::before{background:#c0392b; box-shadow:0 0 8px rgba(192,57,43,.5)}
```

Leave the `.nav .end .open-dot{display:inline-flex...}` line above it and the mobile rule `.nav .end .mono, .nav .end .open-dot span{display:none}` unchanged — the mobile rule still matches `.open-dot__text` (a `span`), so the text stays hidden on mobile while the colored dot remains the signal.

- [ ] **Step 2: Verify the rule exists**

Run: `node -e "const s=require('fs').readFileSync('styles.css','utf8'); console.log(/open-dot\.is-open::before/.test(s) && /open-dot\.is-closed::before/.test(s) && /open-dot::before\{content:\"\"; width:8px; height:8px; border-radius:50%; background:#9aa1ab\}/.test(s) ? 'OK' : 'MISSING');"`
Expected: `OK`.

- [ ] **Step 3: Commit**

```bash
git add styles.css
git commit -m "feat: neutral/open/closed dot states for status badge (#34)"
```

---

## Task 5: Full verification

Logic correctness is covered by Task 1's tests. This task confirms the browser wiring, the three dot colors, mobile behavior, and the no-JS fallback — the things Node cannot check.

**Files:** none (verification only)

- [ ] **Step 1: All unit tests green**

Run: `node --test`
Expected: `# pass 13`, `# fail 0`, exit 0.

- [ ] **Step 2: Live render (open or closed per current Paris time)**

Open `index.html` in a browser. Confirm the badge text changed from the literal `Ouvert · 14h22` to a live value (`Ouvert · HH`hMM` with a green dot, or `Fermé · ouvre …` with a red dot) matching the current Europe/Paris time and the `HORAIRES` table.

- [ ] **Step 3: Closed-state text + red dot (force the clock)**

Temporarily set the OS date to a Monday (any time), reload `index.html`. Expected: `Fermé · ouvre mar. 9h`, red dot, no pulse. Revert the OS date afterwards. (Exact text strings are already proven per-case by Task 1; this confirms the DOM path renders them.)

- [ ] **Step 4: Three dot colors via DevTools**

In DevTools console on any page, run each and confirm the dot color/animation:
```js
const b = document.querySelector('[data-status]');
b.classList.remove('is-open','is-closed');            // neutral grey, no pulse
b.classList.add('is-open');                            // green, pulsing
b.classList.replace('is-open','is-closed');            // red, no pulse
```

- [ ] **Step 5: Mobile — text hidden, dot visible**

In DevTools responsive mode at width ≤ 640px, confirm the badge text is hidden and only the colored dot shows.

- [ ] **Step 6: No-JS fallback**

In DevTools, disable JavaScript, reload `infos.html`. Expected: badge shows the neutral text `Horaires` with a grey dot (no fake "Ouvert", no fake time). Re-enable JavaScript.

- [ ] **Step 7: Cross-page consistency**

Open `carte.html`, `evenements.html`, `infos.html`. Confirm each shows the same live status as `index.html`.

---

## Self-Review (completed during planning)

- **Spec coverage:** shared `status.js` (Task 1–2, all pages Task 3) · Europe/Paris + DST (Task 1, `nowParis` + winter test) · `HORAIRES` Sunday 14h30 (Task 1) · open/closed + next-opening text (Task 1 `statusText`/`nextOpeningLabel`) · 30s + visibility refresh (Task 2) · 3 dot states + mobile (Task 4, Task 5 steps 4–5) · neutral no-JS fallback (Task 3 markup, Task 5 step 6) · cross-page consistency (Task 5 step 7). All spec acceptance criteria mapped.
- **No placeholders:** every code/test/command step is concrete. All `statusText`/`nextOpeningLabel`/`nowParis` expected values were executed against a prototype of this exact logic (21/21 assertions pass) before this plan was written.
- **Type/name consistency:** `toMin`, `minToHHMM`, `fmtTime`, `nowParis`, `nextOpeningLabel`, `statusText`, `render`, `HORAIRES`, `FR_DAYS`, classes `is-open`/`is-closed`, hook `data-status`, label class `open-dot__text` are used identically across status.js, tests, markup, and CSS.

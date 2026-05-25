# Sync horaire brunch dimanche — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Unifier l'heure de fin du brunch dimanche régulier à `9h30 → 14h30` sur toutes les pages.

**Architecture:** Site statique HTML, aucun build ni templating. Les horaires sont codés en dur dans chaque fichier. Le fix = 3 remplacements de chaîne `15h00` → `14h30` sur les occurrences du brunch *régulier*, en laissant intacts les 2 évènements « formule allongée → 15h ». Pas de framework de test : la vérification se fait par `grep`.

**Tech Stack:** HTML statique.

**Spec:** `docs/superpowers/specs/2026-05-25-brunch-horaires-sync-design.md`

---

### Task 1: Corriger les 3 occurrences du brunch régulier

**Files:**
- Modify: `index.html:450`
- Modify: `index.html:665`
- Modify: `infos.html:125`

- [ ] **Step 1: État de départ (vérif pré-fix)**

Run: `grep -nE "9h30 → 15h00|9h30 → 14h30" index.html carte.html infos.html`
Expected (3× `15h00` régulier + 1× `14h30` dans carte) :
```
index.html:450:        <b>9h30 → 15h00</b>
index.html:665:          <div class="hrs-row"><b>Dimanche · brunch</b><em>9h30 → 15h00</em></div>
carte.html:107:      <div class="ms-meta">Dimanche · 9h30 → 14h30</div>
infos.html:125:        <div class="hrs-row"><b>Dimanche · brunch</b><em>9h30 → 15h00</em></div>
```

- [ ] **Step 2: `index.html:450` (bloc hero, caché cf #11)**

Remplacer :
```html
        <b>9h30 → 15h00</b>
```
par :
```html
        <b>9h30 → 14h30</b>
```

- [ ] **Step 3: `index.html:665` (footer hrs-row)**

Remplacer :
```html
          <div class="hrs-row"><b>Dimanche · brunch</b><em>9h30 → 15h00</em></div>
```
par :
```html
          <div class="hrs-row"><b>Dimanche · brunch</b><em>9h30 → 14h30</em></div>
```

- [ ] **Step 4: `infos.html:125`**

Remplacer :
```html
        <div class="hrs-row"><b>Dimanche · brunch</b><em>9h30 → 15h00</em></div>
```
par :
```html
        <div class="hrs-row"><b>Dimanche · brunch</b><em>9h30 → 14h30</em></div>
```

- [ ] **Step 5: Vérif — plus aucun `15h00` brunch régulier**

Run: `grep -nE "9h30 → 15h00" *.html`
Expected: aucune sortie (exit code 1).

- [ ] **Step 6: Vérif — formule allongée intacte**

Run: `grep -nE "formule allong|→ 15h<" *.html`
Expected: `index.html:594` et `evenements.html:138` affichent toujours `9h30 → 15h` / `Formule allongée · 9h30 → 15h`. NE PAS modifier.

- [ ] **Step 7: Vérif globale critère d'acceptation**

Run: `grep -nE "9h30|14h30|15h00" *.html`
Expected : toutes les lignes du brunch *régulier* = `9h30 → 14h30` (`index:450`, `index:665`, `carte:107`, `infos:125`) ; seuls `index:594` + `evenements:138` montrent `15h`.

- [ ] **Step 8: Commit**

```bash
git add index.html infos.html
git commit -m "fix: unifie horaire brunch dimanche à 9h30 → 14h30 (#5)"
```

---

## Notes hors scope

- **#11** — `index.html:450` est dans un bloc actuellement caché ; corrigé quand même (bon si le bloc revient).
- **#27** — JSON-LD `openingHoursSpecification` devra refléter `14h30` (issue séparée).
- **Confirmation client** — valeur `14h30` retenue par cohérence interne, non vérifiable en ligne. À confirmer ; bascule triviale vers `15h00` si besoin.

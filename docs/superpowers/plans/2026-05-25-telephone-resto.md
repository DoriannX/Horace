# Ajout du téléphone resto — Plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Afficher le téléphone `05 56 90 01 93` (lien `tel:` cliquable) sur les 4 pages du site + carte contact dédiée et bouton d'appel sur la page Infos.

**Architecture:** Édition HTML directe, sans build (site statique). Lien unique partout : `<a href="tel:+33556900193">05 56 90 01 93</a>`. Footer : ligne ajoutée au bloc `Adresse` (style hérité de `.foot a`, aucun CSS footer). Infos : nouvelle carte contact en 1re position + grille passée en `auto-fit` + bouton « Appeler » près de l'adresse.

**Tech Stack:** HTML statique, CSS (`styles.css` + `<style>` inline par page). Aucun framework, aucun test runner.

**Vérification (pas de test runner) :** assertions par `grep` (présence + nombre d'occurrences du lien `tel:`) puis contrôle visuel navigateur. Référence : spec `docs/superpowers/specs/2026-05-25-telephone-resto-design.md`.

**Total attendu de `tel:+33556900193` à la fin :** 6 occurrences — `index.html` ×1, `carte.html` ×1, `evenements.html` ×1, `infos.html` ×3 (footer + carte + bouton).

---

## Fichiers touchés

- Modifier : `index.html` (footer, bloc Adresse)
- Modifier : `carte.html` (footer, bloc Adresse)
- Modifier : `evenements.html` (footer, bloc Adresse)
- Modifier : `infos.html` (footer + section contact + `<style>` inline + bloc adresse)

Aucun fichier créé. Aucune modif de `styles.css` (la règle `.foot a` y existe déjà et suffit).

---

### Task 1 : Téléphone dans les 4 footers

**Files:**
- Modify: `index.html` (bloc `Adresse`, ~l.704-708 — bloc multi-lignes)
- Modify: `carte.html` (bloc `Adresse`, ~l.209 — div compact)
- Modify: `evenements.html` (bloc `Adresse`, ~l.240 — div compact)
- Modify: `infos.html` (bloc `Adresse`, ~l.214 — div compact)

- [ ] **Step 1 : Éditer `index.html` (footer multi-lignes)**

Remplacer (ancre unique dans le fichier) :

```html
        <h5>Adresse</h5>
        40, r. Poquelin Molière<br>
        33000 Bordeaux<br>
        Pas de réservations
```

par :

```html
        <h5>Adresse</h5>
        40, r. Poquelin Molière<br>
        33000 Bordeaux<br>
        <a href="tel:+33556900193">05 56 90 01 93</a><br>
        Pas de réservations
```

- [ ] **Step 2 : Éditer `carte.html` (footer compact)**

Remplacer (ancre unique dans le fichier) `33000 Bordeaux<br>Pas de réservations</div>` par :

```
33000 Bordeaux<br><a href="tel:+33556900193">05 56 90 01 93</a><br>Pas de réservations</div>
```

- [ ] **Step 3 : Éditer `evenements.html` (footer compact)**

Remplacer (ancre unique dans le fichier) `33000 Bordeaux<br>Pas de réservations</div>` par :

```
33000 Bordeaux<br><a href="tel:+33556900193">05 56 90 01 93</a><br>Pas de réservations</div>
```

- [ ] **Step 4 : Éditer `infos.html` (footer compact)**

Remplacer (ancre unique dans le fichier) `33000 Bordeaux<br>Pas de réservations</div>` par :

```
33000 Bordeaux<br><a href="tel:+33556900193">05 56 90 01 93</a><br>Pas de réservations</div>
```

- [ ] **Step 5 : Vérifier — 1 lien `tel:` par footer**

Run (PowerShell ou bash, depuis la racine du worktree) :

```bash
grep -c "tel:+33556900193" index.html carte.html evenements.html infos.html
```

Expected :
```
index.html:1
carte.html:1
evenements.html:1
infos.html:1
```
(`infos.html` montera à 3 après Tasks 2-3.)

- [ ] **Step 6 : Commit**

```bash
git add index.html carte.html evenements.html infos.html
git commit -m "feat: téléphone cliquable dans les footers 4 pages (#1)"
```

---

### Task 2 : Carte « Téléphone » + correctif grille (infos.html)

**Files:**
- Modify: `infos.html` (`.contact-grid` dans `<style>` inline, ~l.53)
- Modify: `infos.html` (section contact `.contact-grid`, ~l.166-167)

- [ ] **Step 1 : Correctif grille — `<style>` inline**

Remplacer la règle complète (ancre unique) :

```css
.contact-grid{max-width:var(--max-w); margin:0 auto; padding:0 32px; display:grid; grid-template-columns:1fr 1fr 1fr; gap:var(--space-lg)}
```

par :

```css
.contact-grid{max-width:var(--max-w); margin:0 auto; padding:0 32px; display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:var(--space-lg)}
```

(Ne pas toucher la règle mobile `@media (max-width:840px){.contact-grid{grid-template-columns:1fr}}` — elle reste.)

- [ ] **Step 2 : Ajouter la carte Téléphone en 1re position**

Remplacer :

```html
  <div class="contact-grid">
    <div class="contact-card">
      <div class="lab">— Email</div>
```

par :

```html
  <div class="contact-grid">
    <div class="contact-card">
      <div class="lab">— Téléphone</div>
      <h4>Nous appeler</h4>
      <p style="color:var(--text-muted); margin-bottom:var(--space-sm); font-size:.92rem">Privatisations, allergènes urgents, demandes spéciales.</p>
      <a href="tel:+33556900193">05 56 90 01 93</a>
    </div>
    <div class="contact-card">
      <div class="lab">— Email</div>
```

- [ ] **Step 3 : Vérifier — grille corrigée + carte présente**

Run :
```bash
grep -c "auto-fit" infos.html ; grep -c "— Téléphone" infos.html ; grep -c "tel:+33556900193" infos.html
```
Expected : `1` (auto-fit), `1` (— Téléphone), `2` (footer + carte ; le bouton vient en Task 3).

- [ ] **Step 4 : Commit**

```bash
git add infos.html
git commit -m "feat: carte contact téléphone + grille auto-fit sur infos (#1)"
```

---

### Task 3 : Bouton « Appeler » près de l'adresse (infos.html)

**Files:**
- Modify: `infos.html` (bloc `.addr`, rangée de boutons, ~l.114-116)

- [ ] **Step 1 : Ajouter le bouton d'appel**

Remplacer (ancre unique : texte « Itinéraire Google → » suivi du `</div>`) :

```html
        <a class="btn btn-line" href="https://maps.google.com/?q=40+rue+Poquelin+Molière+Bordeaux">Itinéraire Google →</a>
      </div>
```

par :

```html
        <a class="btn btn-line" href="https://maps.google.com/?q=40+rue+Poquelin+Molière+Bordeaux">Itinéraire Google →</a>
        <a class="btn btn-line" href="tel:+33556900193">Appeler · 05 56 90 01 93</a>
      </div>
```

- [ ] **Step 2 : Vérifier — 3 liens `tel:` dans infos.html**

Run :
```bash
grep -c "tel:+33556900193" infos.html
```
Expected : `3` (footer + carte + bouton).

- [ ] **Step 3 : Commit**

```bash
git add infos.html
git commit -m "feat: bouton Appeler près de l'adresse sur infos (#1)"
```

---

### Task 4 : Vérification finale (cross-pages + visuel)

**Files:** aucun (vérification seule, pas de commit).

- [ ] **Step 1 : Compte total des liens `tel:`**

Run :
```bash
grep -c "tel:+33556900193" index.html carte.html evenements.html infos.html
```
Expected :
```
index.html:1
carte.html:1
evenements.html:1
infos.html:3
```
Total = 6.

- [ ] **Step 2 : Vérifier le format d'affichage (espacé, ×6)**

Run :
```bash
grep -ro "05 56 90 01 93" index.html carte.html evenements.html infos.html | wc -l
```
Expected : `6`.

- [ ] **Step 3 : Contrôle visuel navigateur**

Ouvrir chaque page dans un navigateur et vérifier :
- [ ] `index.html` — footer : `05 56 90 01 93` visible dans le bloc Adresse, cliquable (survol → soulignement rouge).
- [ ] `carte.html` — footer : idem.
- [ ] `evenements.html` — footer : idem.
- [ ] `infos.html` — footer : idem ; **carte « Téléphone »** en 1re position dans la grille contact (4 cartes alignées proprement, pas de carte orpheline) ; **bouton « Appeler »** à côté de « Itinéraire Google → ».
- [ ] Mobile (largeur réduite / DevTools responsive) : pas de débordement ; grille contact en 1 colonne ; boutons adresse passent à la ligne.
- [ ] Sur mobile réel (iPhone + Android) : un tap sur le numéro ouvre le composeur sur `+33556900193`.

- [ ] **Step 4 : Statut git propre**

Run :
```bash
git status --porcelain
```
Expected : vide (tout est commité).

---

## Hors périmètre (rappel)

- `mentions.html` — issue #7 (fichier inexistant).
- JSON-LD `telephone` — issue #27.
- Téléphone dans la nav desktop — écarté (cf spec, Décision 2).

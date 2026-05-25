# Adresse + transports + date d'ouverture (#18) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Corriger la date d'ouverture affichée (→ 2017, formulation durable) et documenter la validation adresse/transports de l'issue #18.

**Architecture:** Site statique HTML/CSS, pas de build ni de runner de test. La seule modification de code = 2 lignes dans `index.html`. Adresse et faits transports sont déjà corrects (vérifiés, cf. spec) → aucune modif. Vérification = `grep` + ouverture navigateur. Incohérence Quinconces (6 min vs 3 min) et option Gambetta = laissées au client, hors code.

**Tech Stack:** HTML statique. Vérification via `grep` (ou l'outil Grep). Git pour les commits.

**Spec:** `docs/superpowers/specs/2026-05-25-infos-address-transports-date-design.md`

---

### Task 1: Corriger la date d'ouverture → 2017 (`index.html`)

**Files:**
- Modify: `index.html` (ligne 41 eyebrow, ligne 66 intro)

> ⚠️ Les numéros de ligne de l'issue (433/470/658) sont périmés (CSS migré vers `styles.css`, #6/#37). Lignes réelles : `index.html` 41/66/254, `infos.html` 92-95. Les étapes ciblent des chaînes uniques → indépendantes du numéro de ligne.

- [ ] **Step 1: Baseline — confirmer l'état faux actuel**

Run:
```
grep -nE "depuis 2019|Sept ans déjà" index.html
```
Expected (2 lignes, l'état à corriger) :
```
41:      <div class="eyebrow"><span class="dot"></span>Bordeaux · Bistro contemporain · depuis 2019</div>
66:        <p>Sept ans déjà. Une équipe qui vient du Black List, exigeante sur le grain, plus encore sur l'assiette. Une carte qui change quand le marché change.</p>
```

- [ ] **Step 2: Éditer la ligne 41 (eyebrow)**

Remplacer exactement :
```
Bordeaux · Bistro contemporain · depuis 2019
```
par :
```
Bordeaux · Bistro contemporain · depuis 2017
```

- [ ] **Step 3: Éditer la ligne 66 (intro)**

Remplacer exactement :
```
<p>Sept ans déjà. Une équipe qui vient du Black List
```
par :
```
<p>Depuis 2017. Une équipe qui vient du Black List
```
(Le reste de la phrase — « …exigeante sur le grain, plus encore sur l'assiette. Une carte qui change quand le marché change.</p> » — reste inchangé.)

- [ ] **Step 4: Vérifier — plus aucune trace fausse, valeurs 2017 présentes**

Run:
```
grep -nE "2019|[Ss]ept ans" *.html
```
Expected: **aucune sortie** (exit 1). Aucune trace de « 2019 » ni « Sept ans » dans tout le site.

Run:
```
grep -nE "depuis 2017|Depuis 2017" index.html
```
Expected (2 lignes) :
```
41:      <div class="eyebrow"><span class="dot"></span>Bordeaux · Bistro contemporain · depuis 2017</div>
66:        <p>Depuis 2017. Une équipe qui vient du Black List, exigeante sur le grain, plus encore sur l'assiette. Une carte qui change quand le marché change.</p>
```

- [ ] **Step 5: Vérification visuelle (navigateur)**

Ouvrir `index.html` dans un navigateur. Confirmer :
- Eyebrow du hero affiche « Bordeaux · Bistro contemporain · depuis 2017 ».
- Paragraphe Chapitre I commence par « Depuis 2017. ».
- Aucune régression de mise en page.

- [ ] **Step 6: Commit**

```bash
git add index.html
git commit -m "fix: correct opening date to 2017 in hero (#18)"
```

---

### Task 2: Finaliser l'issue #18 (récap + cases à cocher)

**Files:** aucun (housekeeping GitHub). REQUIRED SUB-SKILL au moment de l'exécution : superpowers:finishing-a-development-branch pour le choix PR/merge, et la skill updating-github-issues pour le commentaire + déplacement de carte.

- [ ] **Step 1: Cocher les cases « date d'ouverture » dans le corps de l'issue**

Via `gh issue edit 18 --repo DoriannX/Horace --body-file <fichier>` (récupérer le corps avec `gh issue view 18 --json body`), cocher :
- [x] Corriger date d'ouverture
- [x] `index.html:41` (issue : 433) : depuis 2019 → depuis 2017
- [x] `index.html:66` (issue : 470) : Sept ans déjà → reformulé (« Depuis 2017 »)
- [x] Adresse confirmée → utilisable #27 / #25

Laisser **décochées** (action terrain client) : les cases « Vérifier transports avec Google Maps » (temps de marche réels, arceaux vélo) et « Reste à valider ».

- [ ] **Step 2: Commentaire de récap sur l'issue**

```
gh issue comment 18 --repo DoriannX/Horace --body-file - <<'EOF'
✅ Date d'ouverture corrigée → 2017 (`index.html:41` « depuis 2017 », `:66` « Depuis 2017 », formulation durable). Vérif : `grep -nE "2019|[Ss]ept ans" *.html` → vide.

Transports : faits publics vérifiés web (tram B/C, parkings Mériadeck/Tourny, VCub = réels). Restent **à confirmer terrain** : temps de marche (4/6 min, 500 m, 3/7 min), incohérence Quinconces 6 min (`infos.html:92`) vs 3 min (`:95`, et intro `:45`), présence arceaux vélo.

Issue laissée **ouverte** : la validation terrain transports reste due côté client.
EOF
```

- [ ] **Step 3: Ne pas fermer l'issue**

La partie transports reste provisoire (validation terrain client) → laisser l'issue ouverte. La carte projet passera « In review » à l'ouverture de la PR (géré par finishing-a-development-branch), pas « Done ».

---

## Hors scope (rappel spec)

- Copie transports `index.html:254`, `infos.html:92-95` : pas de modif (faits corrects, temps non vérifiables en ligne).
- #27 (JSON-LD `foundingDate 2017-08-31` + `address`), #25 (vraie carte Google) : issues séparées.
- Réconciliation Quinconces 6/3 min et ajout Gambetta : décision client.

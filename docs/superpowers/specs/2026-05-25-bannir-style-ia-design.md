# Bannir le style IA dans les textes du site — Design (#32)

**Date :** 2026-05-25
**Issue :** [#32](https://github.com/DoriannX/Horace/issues/32) — *Revoir tous les textes — bannir style IA (em-dashes, tournures, etc.)*
**Branche :** `fix/32-bannir-style-ia` (worktree, base `dev`)
**Dépendances :** #6 (unif CSS) — CLOSED, débloqué. Lié #14 (témoignages factices) — OPEN.

## 1. Problème

Le site porte des marqueurs stylistiques typiques d'un texte généré par IA : tirets cadratins `—` en connecteurs de propositions, parallélismes rigides, énumérations à deux-points, adjectifs galvaudés. Un client averti ou un journaliste resto le repère → impression « site fait à la va-vite » plutôt que « voix éditoriale soignée ».

## 2. Objectif

Réécrire les textes des 4 pages pour qu'ils sonnent humains et oraux, **sans modifier aucun fait** (prix, horaires, adresse, plats, dates, coordonnées). Critère d'acceptation principal de l'issue : **zéro `—` visible** (hors plages numériques en demi-cadratin `–`).

## 3. Périmètre

**Fichiers traités :** `index.html`, `carte.html`, `evenements.html`, `infos.html`.

**Exclus :**
- `README.md` — documentation dev, hors liste de l'issue.
- Commentaires CSS (`/* … */`) et HTML (`<!-- … -->`) — non visibles par l'utilisateur.
- `mentions.html` — n'existe pas encore (sera rédigé sans IA le jour de sa création).
- Vrais témoignages — relèvent de #14. Ici on réécrit seulement les textes factices actuels pour qu'ils soient moins lisses (voir R8).
- Relecture humaine externe (critère de l'issue) — étape manuelle hors automatisation, signalée dans la PR.

> Note : les numéros de ligne de l'issue sont obsolètes (décalés depuis le fix #10 sur le hero). On travaille par contenu, pas par ligne.

## 4. Règles de transformation

| # | Règle |
|---|-------|
| **R1** | **Em-dash `—` — purge totale.** *Connecteur de proposition en prose* → virgule, point ou parenthèses selon le contexte. *Séparateur de design* (eyebrows `Chapitre N — X`, footer `© … — …`, `<title>`, `aria-label`) → middot `·` (déjà le séparateur maison). *Label décoratif de tête* (`— Email`, `— Horaires`) → tiret de tête retiré. *Cellule prix* `—` → `·`. *Chaînes de maquette JS/mono* → `·` ou ponctuation. Cible : aucun `—` visible. |
| **R2** | **En-dash `–`** — conservé pour les plages numériques / horaires (`18h–22h`, `19h–minuit`, `15–20`). Aucune action. |
| **R3** | **Points-virgules** — aucun en prose actuellement. Ne pas en introduire dans les réécritures. |
| **R4** | **Voix** — casser les parallélismes triples rigides, les énumérations introduites par deux-points et les listes artificielles à 3 éléments (ex. la meta description). Varier les longueurs de phrase, fragments autorisés. **Tous les faits préservés** (et les mots-clés SEO de la meta conservés). |
| **R5** | **Adjectifs galvaudés** (`chaleureux`, `au top`, `impeccable`…) — remplacés par un détail concret dans les passages réécrits. |
| **R6** | **Guillemets** — `« … »` pour les citations littérales en prose (déjà le cas dans `carte.html`). Les pull-quotes décoratifs (générés en CSS `::before/::after`) restent inchangés : élément typographique, pas de la prose. Espace insécable léger dans `«&nbsp;… »` et avant `: ? !` sur les lignes réécrites — sans sur-emploi (le sur-emploi de nbsp est lui-même un marqueur). |
| **R7** | **Typo** — `mirroir` → `miroir` (`index.html`, section Carnet). |
| **R8** | **Témoignages** (`evenements.html`, ×4) — réécrits plus oraux et moins lisses, en supprimant l'empilement d'adjectifs génériques. Attribution (nom, type, date) conservée. Provisoires en attendant les vrais retours de #14. |

## 5. Direction de voix — échantillons validés

**index.html — double parallélisme rigide (le marqueur le plus fort) :**
> **Avant :** On cuisine au gaz, on tire le café main par main, on coupe les légumes à la commande. La salle tient une trentaine de couverts, la rue tient quatre tables aux beaux jours, le comptoir tient une dizaine d'amis.
> **Après :** On cuisine au gaz, le café se tire à la main, les légumes se coupent à la commande. La salle fait une trentaine de couverts. Quatre tables sur le trottoir aux beaux jours, et une dizaine d'habitués au comptoir.

**index.html — deux-points + énumération :**
> **Avant :** Le résultat&nbsp;: une carte qui bouge chaque semaine, un brunch qui se mérite (arriver tôt le dimanche), une cave courte et nature, et autant de pâtisseries qu'il en faut pour tenir l'après-midi.
> **Après :** La carte bouge chaque semaine. Le brunch se mérite, venez tôt le dimanche. Côté cave, c'est court et nature. Et assez de pâtisseries pour tenir l'après-midi.

**evenements.html — témoignage (R8) :**
> **Avant :** Service impeccable, lieu chaleureux, équipe au top. Brunch privatisé pour 22 personnes — tout le monde s'est régalé. On reviendra.
> **Après :** Brunch privatisé à 22, l'équipe a assuré du début à la fin. Les gens en parlent encore. On revient, c'est sûr.

**Em-dash prose simple (motif répété) :**
> **Avant :** La porte est ouverte du mardi au dimanche — pas de réservations.
> **Après :** La porte est ouverte du mardi au dimanche. Pas de réservations.

**Conservé tel quel** (lecture déjà humaine, seul l'em-dash éventuel est corrigé) : la triade temporelle du hero (« Le matin… À midi… Le soir… ») et « plus encore sur l'assiette » dans l'intro.

## 6. Inventaire des dispositions

Em-dash visibles à traiter, par fichier (les commentaires CSS/HTML conservant `—` sont exclus). `P` = prose → ponctuation, `S` = séparateur → `·`, `L` = label → tiret retiré, `V` = réécriture de voix (R4/R8).

**index.html :** `<title>` (S) · `<meta description>` liste 3 items → voix (V, mots-clés SEO conservés) · hero `Pas de réservations — on garde…` (P) · `Chapitre II/III/IV/V — …` ×4 eyebrows (S) · `Toute la carte — … — est sur…` (P, parenthèses) · mono `18.05.2026 — la carte bouge` (P) · mono `…lancements — on a déjà accueilli…` (P) · Carnet `…ici — pas un mirroir…` (P + R7) · `module de réservation — on travaille…` (P) · adresse `Molière — 33000 Bordeaux` (S) · footer `© 2026 — café…` (S) · intro double-triade (V) · intro deux-points (V).

**carte.html :** `<title>` (S) · brunch `dimanche — arriver tôt` (P) · entrée `marché — demandez en salle` (P) · cave `Loire — vif, salin, droit` (P) · prix cell `—` (→ `·`) · footer `© 2026 — café…` (S).

**evenements.html :** `<title>` (S) · lede `sur-mesure — la porte…` (P) · `Chapitre I/II/III/IV — …` ×4 eyebrows (S) · alert maquette `Maquette — formulaire…` (S/P) · mono `Maquette — formulaire actif…` (S/P) · 4 témoignages (V/R8, dont 2 avec `—`).

**infos.html :** `<title>` (S) · lede `dimanche — pas de réservations` (P) · `Chapitre I–IV — …` ×4 eyebrows (S) · `Rue pavée calme — repérez…` (P) · `arriver tôt — surtout pour le brunch` (P) · mono `évoluer — événements annoncés…` (P) · `aria-label="Carte — HORACE"` (S) · `piétonnier — le mode le plus pratique…` (P) · `Ligne B — arrêt…` / `Ligne C — arrêt…` (P, virgule) · `page dédiée — formulaire structuré` (P) · labels `— Email` / `— Instagram` / `— Privatisations` / `— Horaires d'ouverture` (L) · `Questions fréquentes — groupes…` (P, deux-points) · FAQ `cuisine et l'espace — surtout le week-end` (P) · FAQ `à emporter, oui — sur place…` (P) · FAQ `Oui — toutes les cartes…` (P) · FAQ `chaque semaine — pour les allergènes…` (P) · FAQ `choix d'équipe — on préfère…` (P).

## 7. Vérification

- `grep -nE '—' *.html` ne renvoie plus que des lignes de commentaires CSS/HTML (aucun texte visible).
- Le diff ne touche que ponctuation et prose — **jamais** un prix, un horaire, une adresse, un nom de plat ou une date (revue ligne par ligne du diff).
- Relecture à voix haute de chaque bloc réécrit : si ça sonne « lu par une IA », refaire.
- Aucun nouveau `;` ni sur-emploi de `&nbsp;` introduit.
- *(Manuel, hors scope automatisé)* relecture par 2–3 personnes sans contexte — signalé comme suite dans la PR.

## 8. Exécution / git

- Travail dans le worktree `fix/32-bannir-style-ia` (base `dev`).
- Édition des 4 fichiers, commit(s) groupé(s) par fichier ou unique.
- PR → `dev`. Mention `Closes #32`.
- À la PR : carte board → In review. À la fusion : récap + carte → Done, cocher les checkboxes de l'issue (per workflow projet).

## 9. Hors périmètre

- `README.md`, le concept de structure « Chapitre I/II/… » lui-même (seul son séparateur change), les vrais témoignages (#14), la relecture humaine externe.

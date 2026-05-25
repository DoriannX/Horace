# Bannir le style IA — Implementation Plan (#32)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Supprimer les marqueurs de style IA des 4 pages HTML (em-dash, parallélismes rigides, listes artificielles, témoignages trop lisses) sans modifier aucun fait.

**Architecture :** Site statique HTML/CSS, aucun build ni framework de test. Chaque tâche traite **un fichier** par une série d'éditions `old → new` exactes (outil Edit). La « vérification » remplace les tests unitaires : `grep` doit ne plus trouver de `—` visible (hors commentaires CSS/HTML), et le diff ne touche que ponctuation/prose. Un commit par fichier.

**Tech Stack :** HTML statique, `grep` pour la vérification, `git`.

**Spec :** `docs/superpowers/specs/2026-05-25-bannir-style-ia-design.md` (règles R1–R8).

**Règle d'or sur chaque édition :** ne jamais altérer un prix, un horaire, une adresse, un nom de plat, une date ou une coordonnée. Si une réécriture risque de toucher un fait, s'arrêter et signaler.

---

## Task 1 : index.html

**Files:**
- Modify: `index.html`

- [ ] **Step 1 — Édition 1.1 : title (séparateur → `·`)**

OLD: `<title>HORACE — café · cuisine · canons · Bordeaux</title>`
NEW: `<title>HORACE · café · cuisine · canons · Bordeaux</title>`

- [ ] **Step 2 — Édition 1.2 : meta description (liste 3 items → voix, mots-clés SEO conservés)**

OLD: `<meta name="description" content="HORACE, bistro contemporain à Bordeaux. Cuisine de saison, cave naturelle, table accueillante. 40 rue Poquelin Molière. Pas de réservations.">`
NEW: `<meta name="description" content="HORACE, bistro contemporain à Bordeaux. On cuisine au marché, la carte change chaque semaine, la cave est nature. 40 rue Poquelin Molière. Pas de réservations.">`

- [ ] **Step 3 — Édition 1.3 : hero sub (em-dash prose → point)**

OLD: `        une bouteille au comptoir. <em>Pas de réservations</em> — on garde la porte ouverte.`
NEW: `        une bouteille au comptoir. <em>Pas de réservations</em>. On garde la porte ouverte.`

- [ ] **Step 4 — Édition 1.4 : intro, double parallélisme rigide (R4)**

OLD: `        <p>HORACE est un café-cuisine qui ne s'embarrasse pas du décorum. On cuisine au gaz, on tire le café main par main, on coupe les légumes à la commande. La salle tient une trentaine de couverts, la rue tient quatre tables aux beaux jours, le comptoir tient une dizaine d'amis.</p>`
NEW: `        <p>HORACE est un café-cuisine qui ne s'embarrasse pas du décorum. On cuisine au gaz, le café se tire à la main, les légumes se coupent à la commande. La salle fait une trentaine de couverts. Quatre tables sur la rue aux beaux jours, et une dizaine d'amis au comptoir.</p>`

- [ ] **Step 5 — Édition 1.5 : intro, deux-points + énumération (R4)**

OLD: `        <p>Le résultat&nbsp;: une carte qui bouge chaque semaine, un brunch qui se mérite (arriver tôt le dimanche), une cave courte et nature, et autant de pâtisseries qu'il en faut pour tenir l'après-midi.</p>`
NEW: `        <p>La carte bouge chaque semaine. Le brunch se mérite, venez tôt le dimanche. Côté cave, c'est court et nature. Et assez de pâtisseries pour tenir l'après-midi.</p>`

- [ ] **Step 6 — Édition 1.6 : eyebrow Chapitre II (séparateur → `·`)**

OLD: `        <div class="eyebrow">Chapitre II — Semaine du 18 mai</div>`
NEW: `        <div class="eyebrow">Chapitre II · Semaine du 18 mai</div>`

- [ ] **Step 7 — Édition 1.7 : carte sec-head (em-dash paire → parenthèses)**

OLD: `        <p>Six plats vedettes en photo. Toute la carte — brunch, plats, desserts, cave — est sur la page suivante.</p>`
NEW: `        <p>Six plats vedettes en photo. Toute la carte (brunch, plats, desserts, cave) est sur la page suivante.</p>`

- [ ] **Step 8 — Édition 1.8 : carte-foot mono (em-dash prose → point)**

OLD: `      <span class="mono">Dernière mise à jour · 18.05.2026 — la carte bouge avec le marché.</span>`
NEW: `      <span class="mono">Dernière mise à jour · 18.05.2026. La carte bouge avec le marché.</span>`

- [ ] **Step 9 — Édition 1.9 : eyebrow Chapitre III (séparateur → `·`)**

OLD: `        <div class="eyebrow">Chapitre III — Agenda</div>`
NEW: `        <div class="eyebrow">Chapitre III · Agenda</div>`

- [ ] **Step 10 — Édition 1.10 : events-foot mono (em-dash prose → point)**

OLD: `      <span class="mono" style="max-width:32em">Anniversaires, séminaires, after-works, lancements — on a déjà accueilli un peu de tout.</span>`
NEW: `      <span class="mono" style="max-width:32em">Anniversaires, séminaires, after-works, lancements. On a déjà accueilli un peu de tout.</span>`

- [ ] **Step 11 — Édition 1.11 : eyebrow Chapitre IV (séparateur → `·`)**

OLD: `        <div class="eyebrow">Chapitre IV — Le carnet</div>`
NEW: `        <div class="eyebrow">Chapitre IV · Le carnet</div>`

- [ ] **Step 12 — Édition 1.12 : carnet (em-dash prose → point + typo `mirroir`→`miroir`, R7)**

OLD: `        <p>On documente la vie du café ici — pas un mirroir d'Instagram, plutôt un carnet de bord. Photos prises maison, pas filtrées.</p>`
NEW: `        <p>On documente la vie du café ici. Pas un miroir d'Instagram, plutôt un carnet de bord. Photos prises maison, pas filtrées.</p>`

- [ ] **Step 13 — Édition 1.13 : eyebrow Chapitre V (séparateur → `·`)**

OLD: `        <div class="eyebrow">Chapitre V — Pratique</div>`
NEW: `        <div class="eyebrow">Chapitre V · Pratique</div>`

- [ ] **Step 14 — Édition 1.14 : infos sec-head (em-dash prose → point)**

OLD: `        <p>Pas de module de réservation — on travaille au premier arrivé, premier servi. Pour une privatisation, écrivez-nous.</p>`
NEW: `        <p>Pas de module de réservation. On fonctionne au premier arrivé, premier servi. Pour une privatisation, écrivez-nous.</p>`

- [ ] **Step 15 — Édition 1.15 : adresse h3 (séparateur → `·`)**

OLD: `        <h3 style="font-size:1.875rem; margin-bottom:var(--space-md)">40, rue Poquelin Molière — 33000 Bordeaux</h3>`
NEW: `        <h3 style="font-size:1.875rem; margin-bottom:var(--space-md)">40, rue Poquelin Molière · 33000 Bordeaux</h3>`

- [ ] **Step 16 — Édition 1.16 : footer-bottom (séparateur → `·`)**

OLD: `      <span>© HORACE 2026 — café · cuisine · canons</span>`
NEW: `      <span>© HORACE 2026 · café · cuisine · canons</span>`

- [ ] **Step 17 — Vérifier : plus aucun `—` visible dans index.html**

Run: `grep -nE '—' index.html`
Expected : uniquement les lignes de commentaires CSS (`/* ─── … — … ─── */`), aucune ligne de contenu (`<p>`, `<title>`, `<meta>`, `<span>`, `<div class="eyebrow">`, `<h3>`).

- [ ] **Step 18 — Commit**

```bash
git add index.html
git commit -m "style(content): purge AI markers in index.html (#32)"
```

---

## Task 2 : carte.html

**Files:**
- Modify: `carte.html`

- [ ] **Step 1 — Édition 2.1 : title (séparateur → `·`)**

OLD: `<title>La carte — HORACE · Bordeaux</title>`
NEW: `<title>La carte · HORACE · Bordeaux</title>`

- [ ] **Step 2 — Édition 2.2 : brunch desc (em-dash prose → point)**

OLD: `    <p class="desc">Formule complète ou plat seul. Servi exclusivement le dimanche — arriver tôt, pas de réservations.</p>`
NEW: `    <p class="desc">Formule complète ou plat seul. Servi exclusivement le dimanche. Arrivez tôt, pas de réservations.</p>`

- [ ] **Step 3 — Édition 2.3 : entrée des chef(fe)s (em-dash prose → point)**

OLD: `<div class="dish-desc">L'inspiration du marché — demandez en salle.</div>`
NEW: `<div class="dish-desc">L'inspiration du marché. Demandez en salle.</div>`

- [ ] **Step 4 — Édition 2.4 : cave Mosse (em-dash prose → fusion)**

OLD: `<div class="dish-desc">Chenin nature, Loire — vif, salin, droit.</div>`
NEW: `<div class="dish-desc">Chenin nature de Loire, vif, salin, droit.</div>`

- [ ] **Step 5 — Édition 2.5 : cellule prix « Demandez le sommelier » (`—` → `·`)**

OLD: `<article class="dish"><div class="dish-name">Demandez le sommelier</div><div class="dish-price">—</div><div class="dish-desc">Une trentaine de références en cave.</div></article>`
NEW: `<article class="dish"><div class="dish-name">Demandez le sommelier</div><div class="dish-price">·</div><div class="dish-desc">Une trentaine de références en cave.</div></article>`

- [ ] **Step 6 — Édition 2.6 : guillemets pull-quote (nbsp interne, R6)**

OLD: `  <p>« Notre carte change avec les saisons et les marchés. »</p>`
NEW: `  <p>«&nbsp;Notre carte change avec les saisons et les marchés.&nbsp;»</p>`

- [ ] **Step 7 — Édition 2.7 : footer-bottom (séparateur → `·`)**

OLD: `    <div class="foot-bottom"><span>© HORACE 2026 — café · cuisine · canons</span><span>Mentions légales</span></div>`
NEW: `    <div class="foot-bottom"><span>© HORACE 2026 · café · cuisine · canons</span><span>Mentions légales</span></div>`

- [ ] **Step 8 — Vérifier**

Run: `grep -nE '—' carte.html`
Expected : uniquement le commentaire HTML `<!-- CAVE (cream block — contrast) -->`. Aucune ligne de contenu visible.

- [ ] **Step 9 — Commit**

```bash
git add carte.html
git commit -m "style(content): purge AI markers in carte.html (#32)"
```

---

## Task 3 : evenements.html

**Files:**
- Modify: `evenements.html`

- [ ] **Step 1 — Édition 3.1 : title (séparateur → `·`)**

OLD: `<title>Événements &amp; privatisations — HORACE · Bordeaux</title>`
NEW: `<title>Événements &amp; privatisations · HORACE · Bordeaux</title>`

- [ ] **Step 2 — Édition 3.2 : lede (em-dash prose → point)**

OLD: `    <p class="lede">Dégustations, soirées, brunchs spéciaux, événements privés. Le lieu se prête au sur-mesure — la porte est ouverte, la cuisine s'adapte.</p>`
NEW: `    <p class="lede">Dégustations, soirées, brunchs spéciaux, événements privés. Le lieu se prête au sur-mesure. La porte est ouverte, la cuisine s'adapte.</p>`

- [ ] **Step 3 — Édition 3.3 : eyebrow Chapitre I (séparateur → `·`)**

OLD: `        <div class="eyebrow">Chapitre I — Agenda</div>`
NEW: `        <div class="eyebrow">Chapitre I · Agenda</div>`

- [ ] **Step 4 — Édition 3.4 : eyebrow Chapitre II (séparateur → `·`)**

OLD: `        <div class="eyebrow">Chapitre II — Privatisations</div>`
NEW: `        <div class="eyebrow">Chapitre II · Privatisations</div>`

- [ ] **Step 5 — Édition 3.5 : eyebrow Chapitre III (séparateur → `·`)**

OLD: `      <div><div class="eyebrow">Chapitre III — Demande</div><h2 style="color:var(--cream)">Parlez-nous<br>de votre <em>projet.</em></h2></div>`
NEW: `      <div><div class="eyebrow">Chapitre III · Demande</div><h2 style="color:var(--cream)">Parlez-nous<br>de votre <em>projet.</em></h2></div>`

- [ ] **Step 6 — Édition 3.6 : eyebrow Chapitre IV (séparateur → `·`)**

OLD: `      <div><div class="eyebrow">Chapitre IV — Témoignages</div><h2>Ils ont <em>privatisé.</em></h2></div>`
NEW: `      <div><div class="eyebrow">Chapitre IV · Témoignages</div><h2>Ils ont <em>privatisé.</em></h2></div>`

- [ ] **Step 7 — Édition 3.7 : alert maquette (em-dash → `·`)**

OLD: `  <form class="form-wrap" onsubmit="event.preventDefault(); alert('Maquette — formulaire non actif. En production : Netlify Forms vers bonjour@horace-cafe.fr')">`
NEW: `  <form class="form-wrap" onsubmit="event.preventDefault(); alert('Maquette · formulaire non actif. En production : Netlify Forms vers bonjour@horace-cafe.fr')">`

- [ ] **Step 8 — Édition 3.8 : mono maquette (em-dash → `·`)**

OLD: `      <span class="mono">Maquette — formulaire actif via Netlify Forms en production.</span>`
NEW: `      <span class="mono">Maquette · formulaire actif via Netlify Forms en production.</span>`

- [ ] **Step 9 — Édition 3.9 : témoignage Sophie (R8, em-dash + adjectifs génériques)**

OLD: `    <article class="quote"><p>Service impeccable, lieu chaleureux, équipe au top. Brunch privatisé pour 22 personnes — tout le monde s'est régalé. On reviendra.</p><div class="who">Sophie M. · brunch · février 2026</div></article>`
NEW: `    <article class="quote"><p>Brunch privatisé à 22, l'équipe a assuré du début à la fin. Les gens en parlent encore. On revient, c'est sûr.</p><div class="who">Sophie M. · brunch · février 2026</div></article>`

- [ ] **Step 10 — Édition 3.10 : témoignage Antoine (R8, parallélisme léger)**

OLD: `    <article class="quote"><p>Lancement de bouquin format cocktail. La cuisine s'est calée sur le thème, l'équipe a géré la logistique, et nos invités sont restés deux heures de plus que prévu.</p><div class="who">Antoine D. · soirée · novembre 2025</div></article>`
NEW: `    <article class="quote"><p>Lancement de bouquin en format cocktail. La cuisine s'est calée sur le thème, la logistique a suivi sans accroc. Nos invités sont restés deux bonnes heures de plus que prévu.</p><div class="who">Antoine D. · soirée · novembre 2025</div></article>`

- [ ] **Step 11 — Édition 3.11 : témoignage Marie (R8, em-dash + `exceptionnel`)**

OLD: `    <article class="quote"><p>Séminaire petite jauge. Vraie attention au détail, rien n'a été sous-traité. Et le café est exceptionnel — même nos parisiens l'ont dit.</p><div class="who">Marie C. · séminaire · mars 2026</div></article>`
NEW: `    <article class="quote"><p>Séminaire en petite jauge. Vraie attention au détail, rien n'a été sous-traité. Et le café, même nos Parisiens n'ont rien trouvé à redire.</p><div class="who">Marie C. · séminaire · mars 2026</div></article>`

> Témoignage Camille (`janvier 2026`) : **inchangé** — déjà oral et concret, sert de modèle de voix.

- [ ] **Step 12 — Vérifier**

Run: `grep -nE '—' evenements.html`
Expected : aucune ligne. (Les `–` demi-cadratins des plages `18h–22h`, `19h–minuit`, `15–20` restent — c'est voulu.)

- [ ] **Step 13 — Commit**

```bash
git add evenements.html
git commit -m "style(content): purge AI markers + rewrite testimonials in evenements.html (#32)"
```

---

## Task 4 : infos.html

**Files:**
- Modify: `infos.html`

- [ ] **Step 1 — Édition 4.1 : title (séparateur → `·`)**

OLD: `<title>Infos pratiques — HORACE · Bordeaux</title>`
NEW: `<title>Infos pratiques · HORACE · Bordeaux</title>`

- [ ] **Step 2 — Édition 4.2 : lede (em-dash prose → point)**

OLD: `    <p class="lede">40 rue Poquelin Molière, à deux pas du Grand Théâtre. La porte est ouverte du mardi au dimanche — pas de réservations.</p>`
NEW: `    <p class="lede">40 rue Poquelin Molière, à deux pas du Grand Théâtre. La porte est ouverte du mardi au dimanche. Pas de réservations.</p>`

- [ ] **Step 3 — Édition 4.3 : eyebrow Chapitre I (séparateur → `·`)**

OLD: `      <div><div class="eyebrow">Chapitre I — Adresse</div><h2 style="color:var(--cream)"><em>Adresse</em><br>&amp; horaires.</h2></div>`
NEW: `      <div><div class="eyebrow">Chapitre I · Adresse</div><h2 style="color:var(--cream)"><em>Adresse</em><br>&amp; horaires.</h2></div>`

- [ ] **Step 4 — Édition 4.4 : adresse (em-dash prose → point)**

OLD: `      <p>Quartier Grand-Théâtre. Rue pavée calme — repérez la façade aux fenêtres bleu nuit et au ballon rouge.</p>`
NEW: `      <p>Quartier Grand-Théâtre. Rue pavée calme. Repérez la façade aux fenêtres bleu nuit et au ballon rouge.</p>`

- [ ] **Step 5 — Édition 4.5 : premier arrivé (em-dash prose → virgule)**

OLD: `      <p style="font-family:var(--font-display); font-style:italic; color:var(--cream); font-size:1.05rem">Premier arrivé, premier servi. Le week-end, mieux vaut arriver tôt — surtout pour le brunch du dimanche.</p>`
NEW: `      <p style="font-family:var(--font-display); font-style:italic; color:var(--cream); font-size:1.05rem">Premier arrivé, premier servi. Le week-end, mieux vaut arriver tôt, surtout pour le brunch du dimanche.</p>`

- [ ] **Step 6 — Édition 4.6 : label eyebrow Horaires (tiret de tête retiré)**

OLD: `      <div class="eyebrow" style="margin-bottom:var(--space-md)">— Horaires d'ouverture</div>`
NEW: `      <div class="eyebrow" style="margin-bottom:var(--space-md)">Horaires d'ouverture</div>`

- [ ] **Step 7 — Édition 4.7 : mono horaires (em-dash prose → point)**

OLD: `      <p style="font-family:var(--font-mono); font-size:11px; letter-spacing:.1em; text-transform:uppercase; color:rgba(244,236,220,.55); margin-top:var(--space-md)">Horaires susceptibles d'évoluer — événements annoncés sur Instagram.</p>`
NEW: `      <p style="font-family:var(--font-mono); font-size:11px; letter-spacing:.1em; text-transform:uppercase; color:rgba(244,236,220,.55); margin-top:var(--space-md)">Horaires susceptibles d'évoluer. Événements annoncés sur Instagram.</p>`

- [ ] **Step 8 — Édition 4.8 : aria-label map (séparateur → `·`)**

OLD: `  <div class="map" aria-label="Carte — HORACE">`
NEW: `  <div class="map" aria-label="Carte · HORACE">`

- [ ] **Step 9 — Édition 4.9 : eyebrow Chapitre II (séparateur → `·`)**

OLD: `      <div><div class="eyebrow">Chapitre II — Accès</div><h2 style="color:var(--cream)">Comment <em>venir.</em></h2></div>`
NEW: `      <div><div class="eyebrow">Chapitre II · Accès</div><h2 style="color:var(--cream)">Comment <em>venir.</em></h2></div>`

- [ ] **Step 10 — Édition 4.10 : accès piétonnier (em-dash prose → point)**

OLD: `      <div class="right"><p>Tram, vélo, voiture, à pied. Bordeaux centre est piétonnier — le mode le plus pratique reste le tram ou les chaussures.</p></div>`
NEW: `      <div class="right"><p>Tram, vélo, voiture, à pied. Bordeaux centre est piétonnier. Le mode le plus pratique reste le tram ou les chaussures.</p></div>`

- [ ] **Step 11 — Édition 4.11 : carte Tram (em-dash → virgule, ×2 dans la même ligne)**

OLD: `    <div class="access-card"><div class="ico">T.</div><h4>Tram</h4><p>Ligne B — arrêt <b>Grand-Théâtre</b> · 4 min. Ligne C — arrêt <b>Quinconces</b> · 6 min.</p></div>`
NEW: `    <div class="access-card"><div class="ico">T.</div><h4>Tram</h4><p>Ligne B, arrêt <b>Grand-Théâtre</b> · 4 min. Ligne C, arrêt <b>Quinconces</b> · 6 min.</p></div>`

- [ ] **Step 12 — Édition 4.12 : eyebrow Chapitre III (séparateur → `·`)**

OLD: `      <div><div class="eyebrow">Chapitre III — Contact</div><h2>Nous <em>écrire.</em></h2></div>`
NEW: `      <div><div class="eyebrow">Chapitre III · Contact</div><h2>Nous <em>écrire.</em></h2></div>`

- [ ] **Step 13 — Édition 4.13 : page dédiée (em-dash prose → point)**

OLD: `      <div class="right"><p>Réponse sous 48 heures. Pour une privatisation, passez par la page dédiée — formulaire structuré pour gagner du temps.</p></div>`
NEW: `      <div class="right"><p>Réponse sous 48 heures. Pour une privatisation, passez par la page dédiée. Formulaire structuré pour gagner du temps.</p></div>`

- [ ] **Step 14 — Édition 4.14 : label Email (tiret de tête retiré)**

OLD: `      <div class="lab">— Email</div>`
NEW: `      <div class="lab">Email</div>`

- [ ] **Step 15 — Édition 4.15 : label Instagram (tiret de tête retiré)**

OLD: `      <div class="lab">— Instagram</div>`
NEW: `      <div class="lab">Instagram</div>`

- [ ] **Step 16 — Édition 4.16 : label Privatisations (tiret de tête retiré)**

OLD: `      <div class="lab">— Privatisations</div>`
NEW: `      <div class="lab">Privatisations</div>`

- [ ] **Step 17 — Édition 4.17 : eyebrow Chapitre IV (séparateur → `·`)**

OLD: `      <div><div class="eyebrow">Chapitre IV — Questions</div><h2 style="color:var(--cream)">Bon à <em>savoir.</em></h2></div>`
NEW: `      <div><div class="eyebrow">Chapitre IV · Questions</div><h2 style="color:var(--cream)">Bon à <em>savoir.</em></h2></div>`

- [ ] **Step 18 — Édition 4.18 : intro FAQ (em-dash → deux-points + nbsp)**

OLD: `      <div class="right"><p>Questions fréquentes — groupes, enfants, animaux, take-away, paiement, allergènes, réservations.</p></div>`
NEW: `      <div class="right"><p>Questions fréquentes&nbsp;: groupes, enfants, animaux, take-away, paiement, allergènes, réservations.</p></div>`

- [ ] **Step 19 — Édition 4.19 : FAQ groupes (em-dash prose → virgule)**

OLD: `    <div class="faq-item"><details><summary>Acceptez-vous les groupes ?</summary><div class="a">Jusqu'à 8 personnes sans prévenir, on s'arrange. Au-delà, mieux vaut nous écrire en avance pour qu'on cale la cuisine et l'espace — surtout le week-end.</div></details></div>`
NEW: `    <div class="faq-item"><details><summary>Acceptez-vous les groupes ?</summary><div class="a">Jusqu'à 8 personnes sans prévenir, on s'arrange. Au-delà, mieux vaut nous écrire en avance pour qu'on cale la cuisine et l'espace, surtout le week-end.</div></details></div>`

- [ ] **Step 20 — Édition 4.20 : FAQ take-away (em-dash prose → point)**

OLD: `    <div class="faq-item"><details><summary>Possible en take-away ?</summary><div class="a">Pâtisseries, sandwichs et cafés à emporter, oui — sur place ou commande rapide au comptoir. Les plats chauds sont servis exclusivement en salle.</div></details></div>`
NEW: `    <div class="faq-item"><details><summary>Possible en take-away ?</summary><div class="a">Pâtisseries, sandwichs et cafés à emporter, oui. Sur place ou commande rapide au comptoir. Les plats chauds sont servis exclusivement en salle.</div></details></div>`

- [ ] **Step 21 — Édition 4.21 : FAQ carte bancaire (em-dash prose → virgule)**

OLD: `    <div class="faq-item"><details><summary>Carte bancaire acceptée ?</summary><div class="a">Oui — toutes les cartes principales, sans contact, Apple Pay, Google Pay. Espèces également bienvenues.</div></details></div>`
NEW: `    <div class="faq-item"><details><summary>Carte bancaire acceptée ?</summary><div class="a">Oui, toutes les cartes principales, sans contact, Apple Pay, Google Pay. Espèces également bienvenues.</div></details></div>`

- [ ] **Step 22 — Édition 4.22 : FAQ allergènes (em-dash prose → point + nbsp avant `:`)**

OLD: `    <div class="faq-item"><details><summary>Allergènes : comment être informé ?</summary><div class="a">Notre carte change chaque semaine — pour les allergènes, demandez en salle, on indique au cas par cas. Allergies sévères : prévenez en amont par mail.</div></details></div>`
NEW: `    <div class="faq-item"><details><summary>Allergènes&nbsp;: comment être informé ?</summary><div class="a">Notre carte change chaque semaine. Pour les allergènes, demandez en salle, on indique au cas par cas. Allergies sévères&nbsp;: prévenez en amont par mail.</div></details></div>`

- [ ] **Step 23 — Édition 4.23 : FAQ pas de réservations (em-dash prose → point)**

OLD: `    <div class="faq-item"><details><summary>Pourquoi pas de réservations ?</summary><div class="a">C'est un choix d'équipe — on préfère garder la salle vivante et tourner sans no-show. Premier arrivé, premier servi. Le week-end, mieux vaut arriver tôt.</div></details></div>`
NEW: `    <div class="faq-item"><details><summary>Pourquoi pas de réservations ?</summary><div class="a">C'est un choix d'équipe. On préfère garder la salle vivante et tourner sans no-show. Premier arrivé, premier servi. Le week-end, mieux vaut arriver tôt.</div></details></div>`

- [ ] **Step 24 — Vérifier**

Run: `grep -nE '—' infos.html`
Expected : aucune ligne.

- [ ] **Step 25 — Commit**

```bash
git add infos.html
git commit -m "style(content): purge AI markers in infos.html (#32)"
```

---

## Task 5 : Vérification finale (cross-file)

**Files:** aucun (vérification + relecture).

- [ ] **Step 1 — Zéro em-dash visible sur tout le site**

Run: `grep -rnE '—' index.html carte.html evenements.html infos.html`
Expected : seules restent les lignes de **commentaires** CSS (`/* … */`) dans `index.html` et le commentaire HTML `<!-- CAVE … contrast … -->` dans `carte.html`. Aucune ligne de contenu rendu.

- [ ] **Step 2 — Demi-cadratins conservés uniquement sur des plages numériques**

Run: `grep -rnE '–' *.html`
Expected : `18h–22h`, `19h–minuit`, `15–20` (plages numériques/horaires). Si un `–` apparaît ailleurs qu'une plage chiffrée, le corriger.

- [ ] **Step 3 — Aucun fait modifié (revue du diff)**

Run: `git diff dev -- '*.html'`
Vérifier que **chaque** ligne supprimée/ajoutée ne change que de la ponctuation ou de la formulation — jamais un prix (`€`), un horaire (`9h00`, `→`), une adresse, un nom de plat, une date, un email ou un `@handle`.

- [ ] **Step 4 — Relecture à voix haute**

Lire chaque bloc réécrit (Éditions 1.4, 1.5, 3.9–3.11) à voix haute. Si ça sonne « lu par une IA », réajuster avant la PR.

- [ ] **Step 5 — Pas de nouveau marqueur introduit**

Run: `grep -rnE ';' index.html carte.html evenements.html infos.html | grep -vE '(<style|/\*|;\}|: ?[^;]*;|&[a-z]+;|function|var |const |document|window|=>)'`
Vérifier qu'aucun point-virgule n'a été introduit dans la **prose** (les `;` de CSS/JS/entités HTML sont attendus ; aucun en texte courant).

> Suite manuelle (hors automatisation, critère de l'issue) : faire relire les textes par 2–3 personnes sans contexte avant de considérer #32 clos. À signaler dans la PR.

---

## Self-Review (effectué)

- **Couverture spec :** R1 (em-dash) → toutes les éditions `S`/`P`/`L` + cellule prix + chaînes maquette ✓. R2 (en-dash) → Task 5 Step 2 ✓. R3 (pas de `;`) → Task 5 Step 5 ✓. R4 (voix : parallélismes, énumérations, liste 3 items) → Éditions 1.2, 1.4, 1.5 ✓. R5 (adjectifs galvaudés) → Éditions 3.9–3.11 ✓. R6 (guillemets/nbsp) → Éditions 2.6, 4.18, 4.22 ✓. R7 (typo `mirroir`) → Édition 1.12 ✓. R8 (témoignages) → Éditions 3.9–3.11, Camille inchangé ✓.
- **Placeholders :** aucun — chaque édition contient le texte exact `OLD`/`NEW`.
- **Cohérence :** séparateur unifié = `·` partout ; tirets de tête retirés (jamais `·` en préfixe de label) ; messages de commit homogènes `style(content): … (#32)`.

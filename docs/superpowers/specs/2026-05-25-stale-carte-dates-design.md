# Dates figées de la carte (n°07 + semaine du 18 mai) — Design

**Issue :** #19 (content, ux) · Lié : #32 (réécriture style)
**Date :** 2026-05-25
**Branche :** `fix/19-stale-carte-dates` (basée sur `dev`)

## Problème

Le contenu de la carte affiche des dates et un numéro figés. Une semaine après le déploiement,
la « carte de la semaine » paraît périmée → impression d'abandon.

> ⚠️ **Les numéros de ligne de l'issue sont périmés.** L'issue cite `carte.html:83/194` et
> `index.html:492/559`, mais le markup a été compacté depuis (migration CSS #6). Les vraies
> positions sont ci-dessous. **On repère par le texte, pas par le numéro de ligne.**

| # | Fichier · ligne réelle | Contenu actuel | Dans l'issue ? |
|---|------------------------|----------------|----------------|
| 1 | `carte.html:7` (meta) | `…HORACE, semaine du 18 mai. Brunch…` | ❌ manquant |
| 2 | `carte.html:36` (eyebrow) | `Carte · semaine du 18 mai · n°07` | ✅ |
| 3 | `carte.html:147` (mono) | `Dernière mise à jour · lundi 18 mai 2026 · 9h` | ✅ |
| 4 | `index.html:88` (eyebrow) | `Chapitre II — Semaine du 18 mai` | ✅ |
| 5 | `index.html:155` (mono) | `Dernière mise à jour · 18.05.2026 — la carte bouge avec le marché.` | ✅ |

Le n°2 (meta description) n'est pas dans la liste de l'issue mais contient la **même** date figée.
C'est le texte d'aperçu Google / partage réseaux, et il **échoue au grep d'acceptation de l'issue**.

## Décision

**Approche atemporelle complète** — zéro maintenance future, rien ne peut se périmer.
C'est l'approche qui répond le mieux à l'intention de l'issue (éviter l'effet « abandonné »).
Le narratif « carte évolutive » est déjà porté ailleurs (lede `carte.html:38`, citation
`carte.html:146`, intro `index.html:477`) — on s'appuie dessus.

### Changements

**1. `carte.html:7` — meta description**
```
- <meta name="description" content="La carte de HORACE, semaine du 18 mai. Brunch, plats carni & végé, desserts, boissons, cave naturelle.">
+ <meta name="description" content="La carte de HORACE, évolutive au fil des saisons et des marchés. Brunch, plats carni & végé, desserts, boissons, cave naturelle.">
```

**2. `carte.html:36` — eyebrow hero** (le `n°07` saute, `· au fil des saisons` reprend le ton du lede juste en dessous)
```
- <div class="eyebrow"><span class="dot"></span>Carte · semaine du 18 mai · n°07</div>
+ <div class="eyebrow"><span class="dot"></span>Carte · au fil des saisons</div>
```

**3. `carte.html:147` — ligne mono retirée** (la citation `:146` au-dessus + le lede `:38` portent déjà le message ; conserver une date ou la dupliquer n'apporte rien)
```
  <section class="evol">
    <p>« Notre carte change avec les saisons et les marchés. »</p>
-   <span class="mono">Dernière mise à jour · lundi 18 mai 2026 · 9h</span>
    <a class="btn btn-primary" href="evenements.html#privatisation">Privatiser HORACE →</a>
  </section>
```

**4. `index.html:88` — eyebrow Chapitre II** (`Au menu` plutôt que `Ce qu'on cuisine` qui doublonnerait le h2 `:89`)
```
- <div class="eyebrow">Chapitre II — Semaine du 18 mai</div>
+ <div class="eyebrow">Chapitre II — Au menu</div>
```

**5. `index.html:155` — carte-foot mono** (on garde la 2e moitié, sans la date)
```
- <span class="mono">Dernière mise à jour · 18.05.2026 — la carte bouge avec le marché.</span>
+ <span class="mono">La carte bouge avec le marché.</span>
```

### Ne pas toucher (dates légitimes)

- **Dates d'événements** juin/juillet : `index.html` agenda (12/23 juin, 05 juillet) +
  `evenements.html` (12/18/23 juin, 05/13/14 juillet). Événements futurs datés — légitimes.
- **Témoignages** `evenements.html` (« février 2026 », « novembre 2025 », etc.) — attributions.
- `© HORACE 2026`, `depuis 2019`, brunch `9h30 → 14h30`, « formule allongée → 15h ».
- Narratif déjà atemporel : `carte.html:38, 141, 146` ; `index.html:477, 502, 621`.

## Hors scope

- **`Ouvert · 14h22`** — statut « ouvert » figé, codé en dur sur les **4 pages**
  (`carte:25`, `index:25`, `infos:23`, `evenements:24`). Même esprit (valeur figée qui se fait
  passer pour du temps réel) mais autre classe de bug, et touche `infos`/`evenements` que #19 ne
  couvre pas. → **Issue séparée à ouvrir.**
- **#32** — réécriture anti-« style IA » : les nouvelles formulations ci-dessus sont volontairement
  naturelles, mais la passe stylistique globale reste #32.

## Vérification

Test d'acceptation de l'issue — aucune date figée ne doit subsister dans le contenu carte :
```
rg -n "semaine du 18|18 mai 2026|18\.05\.2026|n°0[0-9]" carte.html index.html
```
→ **0 résultat** attendu après les retouches.

Contrôle complémentaire — `rg -n "mai" *.html` ne doit plus rien retourner dans `carte.html`/
`index.html` (les seules dates restantes sont en juin/juillet, événements futurs).

## Critères d'acceptation

- [ ] Aucune date figée ni numéro dans le contenu carte (les 5 retouches faites).
- [ ] Le narratif assume la nature évolutive sans forcer le client à maintenir quoi que ce soit.
- [ ] Meta description `carte.html` atemporelle (aperçu Google/réseaux propre).
- [ ] Le grep d'acceptation retourne 0 résultat ; dates juin/juillet (événements) intactes.
- [ ] Formulations naturelles (pas de « style IA » criant, cf #32).

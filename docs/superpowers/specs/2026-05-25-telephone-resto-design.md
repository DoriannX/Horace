# Ajouter le téléphone du restaurant — Design

**Issue :** #1 (content) · Milestone : Données à valider
**Date :** 2026-05-25
**Branche :** `worktree-worktree-1-resto-phone`

## Problème

Aucun numéro de téléphone n'apparaît sur le site. Critique pour un restaurant : beaucoup
de clients appellent (privatisations, allergènes urgents, demandes spéciales, repérage dans
le quartier).

## Donnée client validée

**Téléphone :** `05 56 90 01 93`

| Usage | Valeur |
|-------|--------|
| Affichage (lisible, français) | `05 56 90 01 93` |
| Lien `href` (international) | `tel:+33556900193` |

Forme unique partout : `<a href="tel:+33556900193">05 56 90 01 93</a>`.

## Décisions

Trois choix tranchés avec le mainteneur avant rédaction :

1. **Footer (4 pages) → bloc « Adresse ».** Le téléphone est ajouté comme ligne cliquable
   dans le bloc `Adresse` existant, au-dessus de `Pas de réservations`. La grille du footer
   reste à 4 colonnes (aucun changement de mise en page). Édition identique sur les 4 pages.
2. **Nav desktop → non.** L'étape optionnelle de l'issue (afficher le numéro dans la nav)
   est écartée : YAGNI, masquée sur mobile de toute façon, footer + page Infos suffisent.
3. **`infos.html` section contact → nouvelle carte dédiée + correctif grille.** Le téléphone
   étant « critique », il devient une carte `Téléphone` placée **en premier** dans
   `.contact-grid`. La grille passe de `1fr 1fr 1fr` (3 colonnes fixes) à
   `repeat(auto-fit, minmax(240px, 1fr))` pour que 4 cartes s'alignent proprement au lieu
   d'une 4e carte orpheline sur une 2e ligne. La règle mobile (`@media max-width:840px → 1fr`)
   est conservée.

## Style — aucun CSS de footer nécessaire

La règle existante `.foot a` (présente dans `styles.css` **et** dans le `<style>` inline de
`index.html`) donne déjà aux liens du footer leur apparence (crème, soulignement rouge au
survol). Envelopper le numéro dans `<a href="tel:…">` le rend automatiquement visible et
cliquable, cohérent avec les autres liens du footer. Aucune nouvelle règle CSS pour le footer.

## Changements

### 1. Footers — les 4 pages

Insérer la ligne `<a href="tel:+33556900193">05 56 90 01 93</a><br>` avant `Pas de réservations`
dans le bloc `Adresse`.

| Fichier | Ligne (bloc Adresse) | Forme |
|---------|----------------------|-------|
| `index.html` | 704-708 (bloc multi-lignes) | ajout ligne avant `Pas de réservations` (l.707) |
| `carte.html` | 209 (div compact 1 ligne) | insérer avant `Pas de réservations` |
| `evenements.html` | 240 (div compact 1 ligne) | insérer avant `Pas de réservations` |
| `infos.html` | 214 (div compact 1 ligne) | insérer avant `Pas de réservations` |

Résultat bloc `Adresse` :

```html
<h5>Adresse</h5>
40, r. Poquelin Molière<br>
33000 Bordeaux<br>
<a href="tel:+33556900193">05 56 90 01 93</a><br>
Pas de réservations
```

### 2. `infos.html` — carte contact dédiée

Nouvelle carte **en première position** dans `.contact-grid` (avant la carte « Email », l.167) :

```html
<div class="contact-card">
  <div class="lab">— Téléphone</div>
  <h4>Nous appeler</h4>
  <p style="color:var(--text-muted); margin-bottom:var(--space-sm); font-size:.92rem">Privatisations, allergènes urgents, demandes spéciales.</p>
  <a href="tel:+33556900193">05 56 90 01 93</a>
</div>
```

### 3. `infos.html` — correctif grille contact

`<style>` inline, l.53 :

```css
/* avant */ .contact-grid{ … grid-template-columns:1fr 1fr 1fr; … }
/* après */ .contact-grid{ … grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); … }
```

La règle mobile l.59 (`.contact-grid{grid-template-columns:1fr}`) reste inchangée.

### 4. `infos.html` — bouton « Appeler » près de l'adresse

Dans le bloc `.addr` (rangée de boutons l.114-116), après le bouton « Itinéraire Google → »,
ajouter un `btn-line` cohérent (le `flex-wrap` existant gère le mobile) :

```html
<a class="btn btn-line" href="tel:+33556900193">Appeler · 05 56 90 01 93</a>
```

## Hors périmètre

- **`mentions.html`** (étape de l'issue, cf #7) — le fichier **n'existe pas encore**. Relève
  de l'issue #7, pas de #1.
- **JSON-LD `telephone`** — issue #27 (débloquée par celle-ci).
- **Numéro dans la nav** — écarté (cf Décision 2).

## Critères d'acceptation

- Numéro visible sur les 4 pages (footer) + page Infos (carte contact + bouton près de l'adresse).
- Lien `tel:` fonctionnel : un tap mobile ouvre le composeur sur `+33556900193`.
- Affichage français espacé `05 56 90 01 93`, `href` au format international.
- Pas de débordement de mise en page : le footer ne gagne qu'une ligne ; la grille contact en
  `auto-fit` évite la carte orpheline ; les boutons adresse passent à la ligne (`flex-wrap`).
- Vérification visuelle : ouvrir les 4 pages + Infos dans un navigateur.

## Note (hors périmètre, pour plus tard)

Le footer est dupliqué à l'identique dans les 4 fichiers HTML — il dérivera avec le temps.
Non traité ici (périmètre = téléphone). À signaler comme dette éventuelle (footer partagé).

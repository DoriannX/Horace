# Sync horaire brunch dimanche — Design

**Issue :** #5 (blocker, bug, content) · Milestone : Démo client
**Date :** 2026-05-25
**Branche :** `fix/5-brunch-horaires-sync`

## Problème

L'heure de fin du brunch du dimanche est incohérente entre les pages :
3 occurrences disent `15h00`, 1 dit `14h30`.

| Fichier | Ligne | Valeur actuelle | Concept |
|---------|-------|-----------------|---------|
| `index.html` | 450 | `9h30 → 15h00` | brunch régulier (bloc hero, caché cf #11) |
| `index.html` | 665 | `9h30 → 15h00` | brunch régulier (footer hrs-row) |
| `infos.html` | 125 | `9h30 → 15h00` | brunch régulier |
| `carte.html` | 107 | `9h30 → 14h30` | brunch régulier (outlier) |

> Note : l'issue listait 3 fichiers ; `index.html:665` (footer) est une 4e occurrence du brunch régulier omise dans l'issue.

## Décision

**Brunch dimanche régulier = `9h30 → 14h30` partout.**

⚠️ **À confirmer client.** La vraie heure de fin de service brunch n'est **pas publiée en ligne**
(recherche web + Perplexity : seules les heures d'ouverture du lieu sont publiques — 9h30→17h30/18h30 le
week-end — pas la fin du service brunch ; info disponible uniquement via Instagram @horace.cafe ou téléphone).

Valeur retenue par cohérence interne, en attendant confirmation :

1. **Cohérence évènement** : il existe « Brunch fête des pères, **formule allongée → 15h** ». Si le brunch
   régulier finissait déjà à 15h, « allongée » n'aurait aucun sens. Avec 14h30, la formule allongée (15h)
   devient une vraie extension de +30 min.
2. **Cohérence cuisine** : le service du midi ferme déjà à 14h30 dans `carte.html` (`12h → 14h30`).
3. La majorité actuelle (3× `15h00`) ne prouve rien — c'est probablement la valeur qui a dérivé.

Bloquer la démo client sur un fait non vérifiable en ligne coûte plus que de retenir la valeur cohérente
et de la marquer « à confirmer ». Bascule triviale vers `15h00` si le client le dit.

## Changements

**Éditer (`15h00` → `14h30`) :**
- `index.html:450`
- `index.html:665`
- `infos.html:125`

**Ne pas toucher :**
- `carte.html:107` — déjà `14h30`.
- `index.html:594` + `evenements.html:138` — « formule allongée → 15h », évènement distinct,
  volontairement à 15h.

**Pas de conflit ailleurs :** l'intro `index.html:477` (« brunch qui se mérite ») et la FAQ
`infos.html:203` (« pourquoi pas de réservations ») ne citent aucune heure.

## Vérification

```
grep -nE "9h30|14h30|15h00" *.html
```

Critères d'acceptation :
- Toutes les lignes du brunch **régulier** affichent `9h30 → 14h30` (4 occurrences sync).
- Seuls les 2 évènements « formule allongée » affichent `15h`.
- Mention « dimanche » + horaire cohérents partout.

## Hors scope (issues liées)

- **#11** — bloc hero-right `index.html:450` actuellement caché ; si supprimé, cette occurrence disparaît.
  La corriger quand même : si le bloc revient, il sera bon.
- **#27** — JSON-LD `openingHoursSpecification` devra refléter `14h30` une fois la valeur confirmée.

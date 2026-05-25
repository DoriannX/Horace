# Valider adresse + transports + date d'ouverture — Design

**Issue :** #18 (content)
**Date :** 2026-05-25
**Branche :** `fix/18-infos-address-transports-date` (base `dev`)

## Problème

Ticket de **validation** : confirmer adresse, transports et date d'ouverture affichés sur le site, puis corriger les incohérences.

État après confirmation client (2026-05-25) :

| Donnée | Site actuel | Réel (client) | Verdict |
|--------|-------------|---------------|---------|
| Adresse | `40 rue Poquelin Molière, 33000 Bordeaux` | idem | ✅ correct, aucune modif |
| Ouverture (eyebrow) | `index.html:41` « depuis 2019 » | 31 août 2017 | 🔴 faux |
| Ouverture (intro) | `index.html:66` « Sept ans déjà » | 31 août 2017 | 🔴 faux |
| Transports | `index.html:254`, `infos.html:92-95` | — | ⚠️ à vérifier |

Hits « ans » / « anniversaire » **hors sujet** (ne pas toucher) : `evenements.html:174` (témoignage client « 40 ans, comptoir privatisé »), `infos.html:129` (type d'évènement dans une liste).

> ⚠️ **Numéros de ligne** : ceux de l'issue (`index.html` 433/470/658, `infos.html` 151-154) sont **périmés** — le CSS inline a été migré vers `styles.css` (#6/#37), décalant le contenu vers le haut. Lignes réelles vérifiées ce jour : `index.html` **41 / 66 / 254**, `infos.html` **92-95** (+ intro 45, 52). Les éditions ci-dessous ciblent des chaînes uniques, donc indépendantes du numéro de ligne.

## Décision

### 1. Date d'ouverture → ancrer 2017, formulation durable

- `index.html:41` : « depuis 2019 » → « **depuis 2017** » (année fixe = déjà durable).
- `index.html:66` : « Sept ans déjà. » → « **Depuis 2017.** »

Choix « depuis 2017 » plutôt que « Huit ans déjà » : évite la maintenance annuelle — un compteur d'années en dur redeviendrait faux à chaque anniversaire (9 ans dès août 2026). Les deux lignes ancrent la même année → cohérence.

> **Note âge** : ouvert 31 août 2017 → mai 2026 = **8 ans** (8 ans 9 mois ; 9ᵉ anniversaire en août 2026). « Sept ans » était faux quel que soit le calcul.

### 2. Transports → vérifier les faits publics (web), garder les temps, marquer « à confirmer terrain »

Approche calquée sur le précédent #5 : ce qui est vérifiable en ligne est vérifié et corrigé si faux ; ce qui ne l'est pas (temps de marche réels) est conservé et explicitement marqué « à confirmer », sans bloquer la démo.

## Changements

**Éditer (`index.html` uniquement) :**

| Ligne | Avant | Après |
|-------|-------|-------|
| 41 | `…Bistro contemporain · depuis 2019` | `…Bistro contemporain · depuis 2017` |
| 66 | `<p>Sept ans déjà. Une équipe…` | `<p>Depuis 2017. Une équipe…` |

(Le reste de la phrase ligne 66 — « Une équipe qui vient du Black List… » — est inchangé.)

**Ne pas toucher :**
- Adresse (présente dans 4 fichiers) — déjà correcte.
- Copie transports `index.html:254`, `infos.html:92-95` — aucun fait faux trouvé (cf. table ci-dessous) ; temps de marche conservés.
- `evenements.html:174`, `infos.html:129` — hors sujet.

## Vérification transports (web, 2026-05-25)

| Affirmation site | Vérification | Verdict |
|------------------|--------------|---------|
| Tram B → arrêt Grand-Théâtre | Ligne B dessert Grand-Théâtre (pl. de la Comédie) | ✅ réel |
| Tram C → arrêt Quinconces | Quinconces desservi par B / C / D | ✅ réel |
| Parking Mériadeck | Existe — 28 rue Claude Bonnier, 33000 | ✅ réel |
| Parking Allées de Tourny | Existe — sous les Allées, 957 places (Indigo) | ✅ réel |
| VCub Quinconces + Grand-Théâtre | Les deux stations existent | ✅ réel |
| Temps : 4 min, 6 min, 500 m, 3 min, 7 min | Non publiés en ligne | ⚠️ à confirmer terrain (Google Maps) |

**Localisation** : la rue est dans le **Triangle d'Or**, à ~200–230 m **et** de Gambetta (Tram A/B, arrêt le plus proche, ~199 m) **et** de Grand-Théâtre (Tram B, ~229 m). « Quartier Grand-Théâtre » reste défendable ; ajouter Gambetta serait une amélioration (option, pas un correctif).

### 🔴 Incohérence interne à trancher (client)

`infos.html:92` annonce « Quinconces · **6 min** » (marche vers l'arrêt), alors que **deux** autres mentions donnent **3 min** pour le même lieu : `infos.html:95` (« Depuis Quinconces : 3 min ») et `infos.html:45` (intro : « à 3 min des Quinconces »). Le « 6 min » est donc l'unique aberrant sur trois mentions. Tous sont des temps de marche non vérifiés → laissés « à confirmer », à réconcilier sur le terrain (le « 3 min » domine mais reste à valider). **Pas de valeur inventée ici.**

## Vérification (critères d'acceptation)

```
grep -nE "2019|[Ss]ept ans" *.html   # → vide (plus aucune trace)
grep -n  "depuis 2017"  index.html   # → ligne 41
grep -n  "Depuis 2017"  index.html   # → ligne 66
```

- Date d'ouverture = 2017 partout, aucune mention « 2019 » ni « Sept ans ».
- Anniversaire : plus de compteur d'années en dur → cohérent quelle que soit l'année courante.
- Faits transports vérifiés web ; temps de marche + incohérence Quinconces documentés pour le client.

## Hors scope (issues liées)

- **#27** — JSON-LD : `foundingDate` = `2017-08-31` et `address` confirmée → utilisables.
- **#25** — vraie carte Google : adresse confirmée → utilisable.

## Sources (vérification web, 2026-05-25)

- Localisation rue : [Moovit](https://moovitapp.com/index/en/public_transit-Rue_Poquelin_Moli%C3%A8re-Bordeaux-street_2625736-924), [france-streets (Triangle d'Or)](https://france-streets.openalfa.com/streets/rue-poquelin-moliere-33000-bordeaux-triangle-d-or-bordeaux-centre-bordeaux)
- Tram B / Quinconces : [Wikipédia — Ligne B](https://fr.wikipedia.org/wiki/Ligne_B_du_tramway_de_Bordeaux), [Wikipedia — Quinconces stop](https://en.wikipedia.org/wiki/Station_Quinconces_(Tram_de_Bordeaux))
- Parkings : [Mappy — Mériadeck](https://fr.mappy.com/poi/5fa3db351d7e01430493e5f2), [PagesJaunes — Tourny](https://www.pagesjaunes.fr/pros/64168155)
- VCub : [vcub.fr — Grand-Théâtre](https://www.vcub.fr/stations/Grand-Theatre)

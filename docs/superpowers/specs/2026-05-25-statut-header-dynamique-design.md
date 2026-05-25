# Badge statut header dynamique — Design

**Issue :** #34 (bug, ux) · **Date :** 2026-05-25
**Branche :** `worktree-fix+34-statut-header-dynamique` (base : `dev`)

## Problème

Le badge `Ouvert · 14h22` du header est 100 % statique sur les 4 pages :
- texte codé en dur (heure figée),
- point vert CSS toujours allumé (n'affiche jamais `Fermé`),
- aucun JS ne lit l'horloge ni les horaires.

→ à 3 h du matin un lundi (jour de fermeture), le site affiche toujours « Ouvert · 14h22 ».

Markup actuel, identique sur les 4 pages :
```html
<span class="open-dot"><span>Ouvert · 14h22</span></span>
```
`index.html:25` · `carte.html:25` · `evenements.html:24` · `infos.html:23`

> Les n° de ligne diffèrent de l'issue (93-94, 417…) : le CSS inline a migré vers `styles.css` (#6 fermé).

## Décisions

1. **Architecture** — un fichier `status.js` partagé (logique du badge uniquement), chargé sur les 4 pages
   via `<script defer src="status.js"></script>`. Les scripts inline existants par page (nav scroll,
   fermeture menu mobile, scroll-spy) ne sont **pas** touchés. Premier JS externe du projet — parallèle à #6
   qui a unifié le CSS. Le badge est ciblé par un attribut `data-status` (0 ou 1 badge par page, les deux OK).
2. **Dimanche = `14h30`** dans `HORAIRES`, aligné sur la décision #5 (fin brunch). Bascule triviale si le
   client confirme une autre valeur.
3. **Fermé → prochaine ouverture** : `Fermé · ouvre mar. 9h` (et non l'horloge courante, peu utile fermé).

## Données — `HORAIRES`

Source unique, lisible machine. Jour `0=dim … 6=sam` ; `null` = fermé ; valeur = tableau de créneaux
`[ouverture, fermeture]` (`"HH:MM"`) — le tableau autorise un service coupé plus tard sans refonte.

```js
const HORAIRES = {
  0: [['09:30','14:30']], // dim — brunch (aligné #5)
  1: null,                // lun — fermé
  2: [['09:00','18:30']], // mar
  3: [['09:00','18:30']], // mer
  4: [['09:00','18:30']], // jeu
  5: [['09:00','18:30']], // ven
  6: [['09:30','18:30']], // sam
};
```

⚠️ **Duplication assumée.** Ces horaires existent aussi en **texte** dans `infos.html` (tableau) et les
`hrs-row` du footer. Pas d'étape de build → deux endroits. `status.js` porte un commentaire d'en-tête
désignant `infos.html` comme canonique ; les deux changent ensemble. Le dimanche `14h30` doit matcher #5.

## Logique (sans dépendance, DST-safe)

```js
// Heure de Paris (pas du visiteur). hourCycle h23 → "00".."23". Param date = couture de test.
function nowParis(date = new Date()) {
  const p = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Paris', hourCycle: 'h23',
    weekday: 'short', hour: '2-digit', minute: '2-digit',
  }).formatToParts(date);
  const get = t => p.find(x => x.type === t).value;
  const day = { Sun:0, Mon:1, Tue:2, Wed:3, Thu:4, Fri:5, Sat:6 }[get('weekday')];
  const hh = get('hour'), mm = get('minute');
  return { day, minutes: (+hh) * 60 + (+mm), hhmm: `${hh}h${mm}` }; // hhmm: "14h22"
}

const toMin = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
const minToHHMM = n => `${String((n / 60) | 0).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;

function computeStatus(t = nowParis()) {
  const ranges = HORAIRES[t.day];
  const open = !!ranges && ranges.some(([o, c]) => t.minutes >= toMin(o) && t.minutes < toMin(c));
  return { open, hhmm: t.hhmm, day: t.day, minutes: t.minutes };
}

// "à 9h" (créneau plus tard aujourd'hui) ou "mar. 9h" (jour suivant ouvert)
const FR_DAYS = ['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'];
const fmtTime = hhmm => { const [h, m] = hhmm.split(':'); return `${+h}h${m === '00' ? '' : m}`; };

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
```

Exemples : lun. 10h → `ouvre mar. 9h` · dim. 16h → `ouvre mar. 9h` · mar. 8h → `ouvre à 9h` ·
sam. 19h → `ouvre dim. 9h30`.

## Rendu

```
ouvert → "Ouvert · 14h22"        + point vert (pulse)
fermé  → "Fermé · ouvre mar. 9h"  + point rouge (no pulse)
```

```js
function render() {
  const els = document.querySelectorAll('[data-status]');
  if (!els.length) return;
  const { open, hhmm, day, minutes } = computeStatus();
  const text = open ? `Ouvert · ${hhmm}` : `Fermé · ouvre ${nextOpeningLabel(day, minutes)}`;
  els.forEach(el => {
    el.classList.toggle('is-open', open);
    el.classList.toggle('is-closed', !open);
    el.querySelector('.open-dot__text').textContent = text;
  });
}
render();
setInterval(render, 30_000);                     // horloge ≤ 1 min
document.addEventListener('visibilitychange',     // corrige l'horloge figée après veille / changement d'onglet
  () => { if (!document.hidden) render(); });
```

## Markup (4 pages) + fallback sans JS

```html
<span class="open-dot" data-status>
  <span class="open-dot__text">Horaires</span>
</span>
```
Texte initial **neutre** « Horaires » (pas de fausse heure). Sans JS, le badge reste honnête (texte neutre +
point gris, cf. CSS). Avec JS, `render()` remplace au chargement.

## CSS (`styles.css`)

3 états au lieu d'un point toujours vert (corrige la cause racine « toujours allumé »). Défaut = gris neutre
(état no-JS / pré-rendu honnête) ; JS ajoute la classe d'état.

```css
/* défaut neutre (no-JS / pré-rendu) */
.nav .end .open-dot::before{ background:#9aa1ab; box-shadow:none; animation:none }
.nav .end .open-dot.is-open::before{ background:#7ed957; box-shadow:0 0 8px rgba(126,217,87,.5); animation:pulse 2.5s var(--ease) infinite }
.nav .end .open-dot.is-closed::before{ background:#c0392b; box-shadow:0 0 8px rgba(192,57,43,.5); animation:none }
```
- Règle mobile inchangée (`.nav .end .open-dot span{display:none}` matche toujours `.open-dot__text`) :
  texte masqué, **couleur du point** = signal mobile.
- `status.js` est `defer` → flash gris→couleur < 100 ms, imperceptible.
- *Note : déplace le vert de « défaut » vers `.is-open` — un peu plus large que « ajouter `.is-closed` »
  de l'issue, mais c'est précisément le correctif du « point toujours vert ».*

## Fichiers touchés

- **NOUVEAU** `status.js` (racine, à côté de `styles.css`)
- `index.html` / `carte.html` / `evenements.html` / `infos.html` — markup badge + `<script defer src="status.js">`
- `styles.css` — 3 états du point

## Critères d'acceptation (issue)

- Heure affichée = heure réelle Europe/Paris, MAJ ≤ 1 min. ✓ (30 s + visibilitychange)
- `Fermé` (point rouge) hors horaires + le lundi. ✓
- `Ouvert` (point vert) pendant les horaires. ✓
- Cohérent sur les 4 pages. ✓ (script partagé)
- Pas de régression mobile (texte masqué, point visible). ✓
- Fallback propre sans JS. ✓ (neutre « Horaires » + point gris)

## Vérification

Pas de test runner sur ce site statique. Fonctions pures (`computeStatus`, `nextOpeningLabel`, `toMin`,
`fmtTime`) testables isolément via la couture `date` de `nowParis`. Le harnais exact (script Node jetable
sur les fonctions pures vs. vérif manuelle navigateur) est tranché dans le plan d'implémentation.

Matrice manuelle :

| Moment (Paris)   | Attendu                      |
|------------------|------------------------------|
| lun. (tte heure) | `Fermé · ouvre mar. 9h` (rouge) |
| mar. 12h00       | `Ouvert · 12h00` (vert)      |
| dim. 15h00       | `Fermé · ouvre mar. 9h` (rouge) |
| mar. 08h00       | `Fermé · ouvre à 9h` (rouge) |
| sam. 19h00       | `Fermé · ouvre dim. 9h30`    |
| mobile           | point visible (couleur), texte masqué |
| JS désactivé     | « Horaires » + point gris    |

## Hors scope / dépendances

- **#5** — le dimanche `14h30` doit matcher la valeur que #5 fait atterrir (et le texte `infos.html`).
- **#18** — les horaires *publiés* (`15h00` dim. / `18h30` w-e) peuvent différer des horaires *réels* du lieu ;
  le badge reflète le **publié** (`infos.html`), pas les horaires « réels ». Non tranché ici.
- **#27** — JSON-LD `openingHoursSpecification` réutilisera les mêmes valeurs plus tard.
- Branche : l'outil worktree natif a produit `worktree-fix+34-…` (et non `fix/34-…`) ; tête de la future PR.

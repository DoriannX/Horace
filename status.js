'use strict';

/* Statut d'ouverture HORACE — badge header dynamique (issue #34).
 * SOURCE DES HORAIRES : canonique = infos.html (tableau) + footer .hrs-row.
 * Pas d'étape de build → garder HORAIRES synchronisé avec ce texte. Dimanche aligné #5.
 * jour 0=dim … 6=sam ; null = fermé ; valeur = créneaux [ouverture, fermeture] en "HH:MM". */
const HORAIRES = {
  0: [['09:30', '14:30']], // dim — brunch (aligné #5)
  1: null,                 // lun — fermé
  2: [['09:00', '18:30']], // mar
  3: [['09:00', '18:30']], // mer
  4: [['09:00', '18:30']], // jeu
  5: [['09:00', '18:30']], // ven
  6: [['09:30', '18:30']], // sam
};

const FR_DAYS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];

const toMin = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
const minToHHMM = n => `${String((n / 60) | 0).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
const fmtTime = hhmm => { const [h, m] = hhmm.split(':'); return `${+h}h${m === '00' ? '' : m}`; };

// Heure de Paris (pas du visiteur). hourCycle h23 → "00".."23". `date` = couture de test.
function nowParis(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Paris', hourCycle: 'h23',
    weekday: 'short', hour: '2-digit', minute: '2-digit',
  }).formatToParts(date);
  const get = t => parts.find(x => x.type === t).value;
  const day = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[get('weekday')];
  const hh = get('hour'), mm = get('minute');
  return { day, minutes: (+hh) * 60 + (+mm), hhmm: `${hh}h${mm}` };
}

// "à 9h" (créneau plus tard aujourd'hui) ou "mar. 9h" (prochain jour ouvert).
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

// État + texte du badge. Pur → testable via la couture `date` de nowParis.
function statusText(t = nowParis()) {
  const ranges = HORAIRES[t.day];
  const open = !!ranges && ranges.some(([o, c]) => t.minutes >= toMin(o) && t.minutes < toMin(c));
  return { open, text: open ? `Ouvert · ${t.hhmm}` : `Fermé · ouvre ${nextOpeningLabel(t.day, t.minutes)}` };
}

// Adaptateur DOM (fin, non testé en Node — vérifié au navigateur).
function render() {
  const els = document.querySelectorAll('[data-status]');
  if (!els.length) return;
  const { open, text } = statusText();
  els.forEach(el => {
    el.classList.toggle('is-open', open);
    el.classList.toggle('is-closed', !open);
    const label = el.querySelector('.open-dot__text');
    if (label) label.textContent = text;
  });
}

// Boot navigateur uniquement (ignoré quand chargé via require() en Node).
if (typeof document !== 'undefined') {
  render();
  setInterval(render, 30_000);                  // horloge ≤ 1 min
  document.addEventListener('visibilitychange', // corrige l'horloge figée après veille / changement d'onglet
    () => { if (!document.hidden) render(); });
}

// Export pour les tests Node (typeof module indéfini en navigateur → ignoré).
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { HORAIRES, toMin, minToHHMM, fmtTime, nowParis, nextOpeningLabel, statusText };
}

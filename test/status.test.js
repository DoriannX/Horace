'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  toMin, minToHHMM, fmtTime, nowParis, nextOpeningLabel, statusText,
} = require('../status.js');

// UTC instant → { day, minutes, hhmm } in Europe/Paris. May 2026 = CEST (+2); Jan = CET (+1).
const at = iso => nowParis(new Date(iso));

test('toMin parses HH:MM to minutes', () => {
  assert.equal(toMin('09:30'), 570);
  assert.equal(toMin('18:30'), 1110);
});

test('minToHHMM formats minutes back to HH:MM', () => {
  assert.equal(minToHHMM(540), '09:00');
  assert.equal(minToHHMM(870), '14:30');
});

test('fmtTime drops :00 minutes, keeps others', () => {
  assert.equal(fmtTime('09:00'), '9h');
  assert.equal(fmtTime('09:30'), '9h30');
  assert.equal(fmtTime('18:30'), '18h30');
});

test('nowParis maps a UTC instant to Europe/Paris (CEST +2)', () => {
  assert.deepEqual(at('2026-05-26T10:00:00Z'), { day: 2, minutes: 720, hhmm: '12h00' });
});

test('nowParis handles winter DST (CET +1)', () => {
  assert.deepEqual(at('2026-01-13T08:00:00Z'), { day: 2, minutes: 540, hhmm: '09h00' });
});

test('nextOpeningLabel picks the right next slot', () => {
  assert.equal(nextOpeningLabel(1, 180), 'mar. 9h');    // Monday closed → Tuesday
  assert.equal(nextOpeningLabel(0, 900), 'mar. 9h');    // Sunday 15:00 after close → Tuesday
  assert.equal(nextOpeningLabel(2, 480), 'à 9h');       // Tuesday 08:00 before open → today
  assert.equal(nextOpeningLabel(6, 1140), 'dim. 9h30'); // Saturday 19:00 → Sunday
  assert.equal(nextOpeningLabel(2, 1110), 'mer. 9h');   // Tuesday 18:30 (close excluded) → Wednesday
});

test('statusText: open during hours', () => {
  assert.deepEqual(statusText(at('2026-05-26T10:00:00Z')), { open: true, text: 'Ouvert · 12h00' });
});

test('statusText: closed all Monday', () => {
  assert.deepEqual(statusText(at('2026-05-25T01:00:00Z')), { open: false, text: 'Fermé · ouvre mar. 9h' });
});

test('statusText: closed Sunday afternoon (after 14h30)', () => {
  assert.deepEqual(statusText(at('2026-05-24T13:00:00Z')), { open: false, text: 'Fermé · ouvre mar. 9h' });
});

test('statusText: closed before opening shows same-day "à"', () => {
  assert.deepEqual(statusText(at('2026-05-26T06:00:00Z')), { open: false, text: 'Fermé · ouvre à 9h' });
});

test('statusText: closed Saturday evening → Sunday', () => {
  assert.deepEqual(statusText(at('2026-05-30T17:00:00Z')), { open: false, text: 'Fermé · ouvre dim. 9h30' });
});

test('statusText: open boundary at exactly 09:00 (and winter DST)', () => {
  assert.deepEqual(statusText(at('2026-01-13T08:00:00Z')), { open: true, text: 'Ouvert · 09h00' });
});

test('statusText: close boundary 18:30 is exclusive (closed)', () => {
  assert.deepEqual(statusText(at('2026-05-26T16:30:00Z')), { open: false, text: 'Fermé · ouvre mer. 9h' });
});

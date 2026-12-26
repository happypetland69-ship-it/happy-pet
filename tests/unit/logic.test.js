import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dueOf, vacKey } from '../../js/data/vaccines.js';
import { hashPass } from '../../js/utils/crypto.js';
import { ageAt, clamp } from '../../js/utils/format.js';
import { phoneError } from '../../js/utils/validate.js';

test('clamp keeps stats between 0 and 100', () => {
  assert.equal(clamp(-5), 0);
  assert.equal(clamp(140), 100);
  assert.equal(clamp(55), 55);
});

test('ageAt reports weeks for young pets and years for adults', () => {
  assert.equal(ageAt('2026-01-01', '2026-02-12'), '6 สัปดาห์');
  assert.equal(ageAt('2024-03-05', '2026-12-26'), '2 ปี 9 เดือน');
  assert.equal(ageAt('', '2026-12-26'), '');
});

test('phoneError validates Thai phone numbers', () => {
  assert.equal(phoneError('081-234-5678'), '');
  assert.notEqual(phoneError(''), '');
  assert.notEqual(phoneError('12ab'), '');
});

test('vacKey groups different spellings of the same vaccine', () => {
  assert.equal(vacKey('วัคซีนรวมแมว'), 'combo');
  assert.equal(vacKey('พิษสุนัขบ้า เข็มสอง'), 'rabies');
});

test('dueOf uses only the latest dose and labels the reminder stage', () => {
  const pet = {
    born: 1,
    vacs: [
      { name: 'พิษสุนัขบ้า', date: '2025-01-01', next: '2026-01-01' },
      { name: 'พิษสุนัขบ้า', date: '2026-01-01', next: '2026-12-28' },
    ],
  };
  const due = dueOf(pet, '2026-12-26');
  assert.equal(due.length, 1);
  assert.equal(due[0].stage, 'd3');
});

test('hashPass depends on the salt', async () => {
  const first = await hashPass('secret1', 'a');
  assert.equal(first.length, 64);
  assert.notEqual(first, await hashPass('secret1', 'b'));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { ENAM_FREQUENCY_MIN, enamFrequencyFor } from '../src/core/enam-frequency.js';

const psoriasis = 'enam-60e187e6f184ae80cac3e9062d3cd753';
const endometritis = 'enam-50f3640e670e87fc2a5d60fdbf4ccc39';
const epidural = 'enam-3235d198b65e69d69e5389185ee3763d';
const pancreatitis = 'enam-1d1967c3e5918c9085fe0d2348dcb55a';
const bibliographic = (id, overrides = {}) => ({ id, book: 'ENAM 2025', provenance: { kind: 'bibliographic' }, ...overrides });

test('verified objectives cite at least three distinct official exam dates and numbered items', () => {
  for (const id of [psoriasis, endometritis, epidural, pancreatitis]) {
    const result = enamFrequencyFor(bibliographic(id));
    assert.ok(result.count >= ENAM_FREQUENCY_MIN);
    assert.equal(result.count, new Set(result.appearances.map(({ date }) => date)).size);
    for (const item of result.appearances) {
      assert.match(item.date, /^\d{4}-\d{2}-\d{2}$/);
      assert.match(item.url, /^https:\/\/www\.aspefam\.org\.pe\/enam\/.+\.pdf$/);
      assert.ok(Number.isInteger(item.question) && item.question > 0);
    }
    assert.ok(Object.isFrozen(result));
    assert.ok(Object.isFrozen(result.appearances));
  }
});

test('topic match, practice simulacros and claimed imports do not establish frequency', () => {
  assert.equal(enamFrequencyFor(null), null);
  assert.equal(enamFrequencyFor(bibliographic(psoriasis, { book: 'CRIMED' })), null);
  assert.equal(enamFrequencyFor(bibliographic(psoriasis, { provenance: { kind: 'practice' } })), null);
  assert.equal(enamFrequencyFor(bibliographic('unverified-id', { tags: ['Psoriasis'], examYear: 2025, frequency: 99 })), null);
});

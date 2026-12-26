import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatPaise, rupeesToPaise } from './money.js';

test('converts typed rupees to exact paise', () => {
  assert.equal(rupeesToPaise('900'), 90000);
  assert.equal(rupeesToPaise('19.99'), 1999);
  assert.equal(rupeesToPaise('0.5'), 50);
});

test('rejects text that is not an amount', () => {
  for (const text of ['', 'abc', '-5', '1.234']) {
    assert.throws(() => rupeesToPaise(text));
  }
});

test('shows paise as rupees', () => {
  assert.equal(formatPaise(90000), '₹900.00');
});

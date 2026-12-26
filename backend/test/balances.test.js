import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateBalances, splitEqually, suggestPayments } from '../src/utils/balances.js';

const members = ['amit', 'karan', 'riya'];
const dinner = { paidBy: 'amit', amount: 90000 };
const cab = { paidBy: 'riya', amount: 10000 };

test('splits an amount that divides exactly', () => {
  assert.deepEqual(splitEqually(90000, 3), [30000, 30000, 30000]);
});

test('shares add up to the total when it does not divide exactly', () => {
  assert.deepEqual(splitEqually(10000, 3), [3334, 3333, 3333]);
  assert.deepEqual(splitEqually(101, 3), [34, 34, 33]);
});

test('the payer is owed everything except their own share', () => {
  const balances = calculateBalances(members, [dinner], []);
  assert.deepEqual(balances, { amit: 60000, karan: -30000, riya: -30000 });
});

test('balances add up to zero with uneven splits', () => {
  const balances = calculateBalances(members, [dinner, cab], []);
  assert.deepEqual(balances, { amit: 56666, karan: -33333, riya: -23333 });
  assert.equal(balances.amit + balances.karan + balances.riya, 0);
});

test('a settlement clears the debt', () => {
  const payment = { fromUser: 'riya', toUser: 'amit', amount: 30000 };
  const balances = calculateBalances(members, [dinner], [payment]);
  assert.deepEqual(balances, { amit: 30000, karan: -30000, riya: 0 });
});

test('suggested payments clear every balance', () => {
  assert.deepEqual(suggestPayments({ amit: 50000, karan: -30000, riya: -20000 }), [
    { from: 'karan', to: 'amit', amount: 30000 },
    { from: 'riya', to: 'amit', amount: 20000 },
  ]);
  assert.deepEqual(suggestPayments({ a: 100, b: 300, c: -400, d: 0 }), [
    { from: 'c', to: 'a', amount: 100 },
    { from: 'c', to: 'b', amount: 300 },
  ]);
});

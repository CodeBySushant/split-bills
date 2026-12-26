import { HttpError } from './httpError.js';

const MIN_EXPENSE = 100; // ₹1 in paise
const MAX_EXPENSE = 10_000_000; // ₹1,00,000 in paise

// Throws a 400 error when the condition is false.
export function check(condition, message) {
  if (!condition) throw new HttpError(400, message);
}

function checkText(value, label) {
  check(typeof value === 'string' && value.trim(), `${label} is required`);
  check(value.length <= 100, `${label} must be 100 characters or fewer`);
}

export function validateGroup({ name, memberIds } = {}) {
  checkText(name, 'Group name');
  check(Array.isArray(memberIds), 'memberIds must be a list of user ids');
}

export function validateExpense({ description, amount } = {}) {
  checkText(description, 'Description');
  check(Number.isInteger(amount), 'Amount must be a whole number of paise');
  check(
    amount >= MIN_EXPENSE && amount <= MAX_EXPENSE,
    'Amount must be between ₹1 and ₹1,00,000'
  );
}

export function validateSettlement({ amount } = {}) {
  check(Number.isInteger(amount) && amount > 0, 'Amount must be a whole number of paise above 0');
}

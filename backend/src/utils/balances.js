// Splits paise equally. Leftover paise go to the first people, one each, so the
// shares always add up to the exact amount: splitEqually(10000, 3) -> [3334, 3333, 3333]
export function splitEqually(amount, count) {
  const base = Math.floor(amount / count);
  const leftover = amount % count;
  return Array.from({ length: count }, (_, i) => (i < leftover ? base + 1 : base));
}

// Returns { userId: paise }. Positive = others owe them. Negative = they owe others.
export function calculateBalances(memberIds, expenses, settlements) {
  const balances = Object.fromEntries(memberIds.map((id) => [id, 0]));

  for (const { amount, paidBy } of expenses) {
    const shares = splitEqually(amount, memberIds.length);
    memberIds.forEach((id, i) => (balances[id] -= shares[i]));
    balances[paidBy] += amount;
  }
  for (const { fromUser, toUser, amount } of settlements) {
    balances[fromUser] += amount;
    balances[toUser] -= amount;
  }
  return balances;
}

// Suggests who should pay whom, so that every balance reaches zero.
export function suggestPayments(balances) {
  const people = Object.entries(balances).map(([id, balance]) => ({ id, balance }));
  const debtors = people.filter((person) => person.balance < 0);
  const creditors = people.filter((person) => person.balance > 0);
  const payments = [];

  for (const debtor of debtors) {
    for (const creditor of creditors) {
      const amount = Math.min(-debtor.balance, creditor.balance);
      if (amount === 0) continue; // one of them is already settled
      payments.push({ from: debtor.id, to: creditor.id, amount });
      debtor.balance += amount;
      creditor.balance -= amount;
    }
  }
  return payments;
}

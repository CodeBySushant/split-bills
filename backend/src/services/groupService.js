import { pool, withTransaction } from '../db/pool.js';
import { calculateBalances, suggestPayments } from '../utils/balances.js';
import { check } from '../utils/validate.js';

export async function listGroups(userId) {
  const { rows } = await pool.query(
    `SELECT g.id, g.name
     FROM groups g JOIN group_members gm ON gm.group_id = g.id
     WHERE gm.user_id = $1
     ORDER BY g.created_at DESC`,
    [userId]
  );
  return rows;
}

export async function createGroup({ name, memberIds }, creatorId) {
  // The creator is always a member. A Set removes duplicates.
  const ids = [...new Set([creatorId, ...memberIds])];
  check(ids.length >= 2, 'A group needs at least 2 members, including you');

  return withTransaction(async (client) => {
    const users = await client.query('SELECT id FROM users WHERE id = ANY($1::uuid[])', [ids]);
    check(users.rows.length === ids.length, 'One or more members do not exist');

    const { rows } = await client.query(
      'INSERT INTO groups (name) VALUES ($1) RETURNING id, name',
      [name.trim()]
    );
    for (const userId of ids) {
      await client.query('INSERT INTO group_members (group_id, user_id) VALUES ($1, $2)', [
        rows[0].id,
        userId,
      ]);
    }
    return rows[0];
  });
}

// "db" is the pool, or the transaction's client when called from addSettlement.
async function getMembers(groupId, db = pool) {
  const { rows } = await db.query(
    `SELECT u.id, u.name
     FROM users u JOIN group_members gm ON gm.user_id = u.id
     WHERE gm.group_id = $1
     ORDER BY u.name`,
    [groupId]
  );
  return rows;
}

export async function getGroup(groupId, db = pool) {
  const group = await db.query('SELECT id, name FROM groups WHERE id = $1', [groupId]);
  const members = await getMembers(groupId, db);
  const { rows: expenses } = await db.query(
    `SELECT id, description, amount, paid_by AS "paidBy", created_at AS "createdAt"
     FROM expenses WHERE group_id = $1 ORDER BY created_at DESC`,
    [groupId]
  );
  const { rows: settlements } = await db.query(
    `SELECT id, from_user AS "fromUser", to_user AS "toUser", amount, created_at AS "createdAt"
     FROM settlements WHERE group_id = $1 ORDER BY created_at DESC`,
    [groupId]
  );

  const memberIds = members.map((member) => member.id);
  const balances = calculateBalances(memberIds, expenses, settlements);
  return {
    ...group.rows[0],
    members: members.map((member) => ({ ...member, balance: balances[member.id] })),
    expenses,
    settlements,
    suggestions: suggestPayments(balances),
  };
}

export async function addExpense(groupId, { description, amount, paidBy }) {
  const members = await getMembers(groupId);
  check(members.some((member) => member.id === paidBy), 'paidBy must be a member of the group');

  const { rows } = await pool.query(
    `INSERT INTO expenses (group_id, description, amount, paid_by)
     VALUES ($1, $2, $3, $4)
     RETURNING id, description, amount, paid_by AS "paidBy", created_at AS "createdAt"`,
    [groupId, description.trim(), amount, paidBy]
  );
  return rows[0];
}

export async function addSettlement(groupId, { from, to, amount }) {
  return withTransaction(async (client) => {
    // Lock the group, so two clicks at the same time can't clear the same debt twice.
    await client.query('SELECT id FROM groups WHERE id = $1 FOR UPDATE', [groupId]);

    const { members } = await getGroup(groupId, client);
    const payer = members.find((member) => member.id === from);
    const receiver = members.find((member) => member.id === to);
    check(payer && receiver, 'Both people must be members of the group');
    check(
      amount <= -payer.balance && amount <= receiver.balance,
      'Amount is more than the payer owes or the receiver is owed'
    );

    const { rows } = await client.query(
      `INSERT INTO settlements (group_id, from_user, to_user, amount)
       VALUES ($1, $2, $3, $4)
       RETURNING id, from_user AS "fromUser", to_user AS "toUser", amount`,
      [groupId, from, to, amount]
    );
    return rows[0];
  });
}

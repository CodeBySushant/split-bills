import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { AddExpenseForm } from '../components/AddExpenseForm.jsx';
import { Message } from '../components/Message.jsx';
import { SettleUp } from '../components/SettleUp.jsx';
import { formatPaise } from '../utils/money.js';

function Balance({ paise }) {
  if (paise > 0) return <strong className="positive">gets back {formatPaise(paise)}</strong>;
  if (paise < 0) return <strong className="negative">owes {formatPaise(-paise)}</strong>;
  return <span className="hint">settled up</span>;
}

export function GroupPage({ currentUser }) {
  const { id } = useParams();
  const [group, setGroup] = useState(null); // null means still loading
  const [error, setError] = useState('');

  const loadGroup = async () => setGroup(await api.getGroup(id));

  useEffect(() => {
    loadGroup().catch((err) => setError(err.message));
  }, [id]);

  if (error) return <Message message={{ type: 'error', text: error }} />;
  if (!group) return <p>Loading…</p>;

  const nameOf = (userId) => group.members.find((member) => member.id === userId).name;

  return (
    <>
      <Link to="/">← My groups</Link>
      <h1>{group.name}</h1>
      <div className="columns">
        <div>
          <section className="panel">
            <h2>Balances</h2>
            {group.members.map((member) => (
              <div className="row" key={member.id}>
                <span>{member.name}</span>
                <Balance paise={member.balance} />
              </div>
            ))}
          </section>

          <section className="panel">
            <h2>Expenses</h2>
            {group.expenses.length === 0 && <p className="hint">No expenses yet.</p>}
            {group.expenses.map((expense) => (
              <div className="row" key={expense.id}>
                <span>
                  {expense.description}
                  <small>
                    Paid by {nameOf(expense.paidBy)},{' '}
                    {new Date(expense.createdAt).toLocaleDateString('en-IN')}
                  </small>
                </span>
                <strong>{formatPaise(expense.amount)}</strong>
              </div>
            ))}
          </section>

          {group.settlements.length > 0 && (
            <section className="panel">
              <h2>Payments</h2>
              {group.settlements.map((payment) => (
                <div className="row" key={payment.id}>
                  <span>
                    {nameOf(payment.fromUser)} paid {nameOf(payment.toUser)}
                  </span>
                  <strong>{formatPaise(payment.amount)}</strong>
                </div>
              ))}
            </section>
          )}
        </div>

        <div>
          <AddExpenseForm
            groupId={id}
            members={group.members}
            currentUserId={currentUser.id}
            onAdded={loadGroup}
          />
          <SettleUp
            groupId={id}
            suggestions={group.suggestions}
            nameOf={nameOf}
            onSettled={loadGroup}
          />
        </div>
      </div>
    </>
  );
}

import { useState } from 'react';
import { api } from '../api.js';
import { rupeesToPaise } from '../utils/money.js';
import { useSubmit } from '../utils/useSubmit.js';
import { Message } from './Message.jsx';

export function AddExpenseForm({ groupId, members, currentUserId, onAdded }) {
  const [description, setDescription] = useState('');
  const [rupees, setRupees] = useState('');
  const [paidBy, setPaidBy] = useState(currentUserId);
  const { busy, message, submit } = useSubmit();

  function handleSubmit(event) {
    event.preventDefault();
    submit(async () => {
      await api.addExpense(groupId, { description, amount: rupeesToPaise(rupees), paidBy });
      setDescription('');
      setRupees('');
      await onAdded();
    }, 'Expense added');
  }

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <h2>Add expense</h2>
      <label>
        Description
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Dinner"
        />
      </label>
      <label>
        Amount (₹)
        <input
          value={rupees}
          onChange={(e) => setRupees(e.target.value)}
          inputMode="decimal"
          placeholder="900.00"
        />
      </label>
      <label>
        Paid by
        <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
          {members.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </select>
      </label>
      <p className="hint">Split equally among all {members.length} members.</p>
      <button disabled={busy}>{busy ? 'Adding…' : 'Add expense'}</button>
      <Message message={message} />
    </form>
  );
}

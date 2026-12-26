import { api } from '../api.js';
import { formatPaise } from '../utils/money.js';
import { useSubmit } from '../utils/useSubmit.js';
import { Message } from './Message.jsx';

// Shows who should pay whom. "Mark as paid" records that payment.
export function SettleUp({ groupId, suggestions, nameOf, onSettled }) {
  const { busy, message, submit } = useSubmit();

  function markAsPaid(payment) {
    submit(async () => {
      await api.addSettlement(groupId, payment);
      await onSettled();
    }, 'Payment recorded');
  }

  return (
    <section className="panel">
      <h2>Settle up</h2>
      {suggestions.length === 0 && <p className="hint">Nobody owes anything.</p>}
      {suggestions.map((payment) => (
        <div className="row" key={payment.from + payment.to}>
          <span>
            {nameOf(payment.from)} pays {nameOf(payment.to)}{' '}
            <strong>{formatPaise(payment.amount)}</strong>
          </span>
          <button className="secondary" disabled={busy} onClick={() => markAsPaid(payment)}>
            {busy ? 'Saving…' : 'Mark as paid'}
          </button>
        </div>
      ))}
      <Message message={message} />
    </section>
  );
}

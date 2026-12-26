import { useState } from 'react';
import { api } from '../api.js';
import { useSubmit } from '../utils/useSubmit.js';
import { Message } from './Message.jsx';

export function CreateGroupForm({ users, onCreated }) {
  const [name, setName] = useState('');
  const [memberIds, setMemberIds] = useState([]);
  const { busy, message, submit } = useSubmit();

  function toggleMember(id) {
    setMemberIds(
      memberIds.includes(id) ? memberIds.filter((other) => other !== id) : [...memberIds, id]
    );
  }

  function handleSubmit(event) {
    event.preventDefault();
    submit(async () => {
      await api.createGroup({ name, memberIds });
      setName('');
      setMemberIds([]);
      await onCreated();
    }, 'Group created');
  }

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <h2>Create group</h2>
      <label>
        Group name
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Goa Trip" />
      </label>
      <p className="hint">Pick members. You are added automatically.</p>
      {users.map((user) => (
        <label key={user.id} className="check">
          <input
            type="checkbox"
            checked={memberIds.includes(user.id)}
            onChange={() => toggleMember(user.id)}
          />
          {user.name}
        </label>
      ))}
      <button disabled={busy}>{busy ? 'Creating…' : 'Create group'}</button>
      <Message message={message} />
    </form>
  );
}

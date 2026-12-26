import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { CreateGroupForm } from '../components/CreateGroupForm.jsx';
import { Message } from '../components/Message.jsx';

export function GroupsPage({ currentUser }) {
  const [groups, setGroups] = useState(null); // null means still loading
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  const loadGroups = async () => setGroups(await api.getGroups());
  const loadUsers = async () => setUsers(await api.getUsers());

  useEffect(() => {
    Promise.all([loadGroups(), loadUsers()]).catch((err) => setError(err.message));
  }, []);

  if (error) return <Message message={{ type: 'error', text: error }} />;
  if (!groups) return <p>Loading…</p>;

  return (
    <div className="columns">
      <section className="panel">
        <h2>My groups</h2>
        {groups.length === 0 && <p className="hint">No groups yet. Create your first one.</p>}
        {groups.map((group) => (
          <div className="row" key={group.id}>
            <Link to={`/groups/${group.id}`}>{group.name}</Link>
          </div>
        ))}
      </section>
      <CreateGroupForm
        users={users.filter((user) => user.id !== currentUser.id)}
        onCreated={loadGroups}
      />
    </div>
  );
}

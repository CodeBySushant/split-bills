import { useState } from 'react';
import { api } from '../api.js';
import { Message } from '../components/Message.jsx';
import { useSubmit } from '../utils/useSubmit.js';

export function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { busy, message, submit } = useSubmit();

  function handleSubmit(event) {
    event.preventDefault();
    submit(async () => onLogin(await api.login(email, password)), 'Logged in');
  }

  return (
    <main className="login">
      <h1>Split Bills</h1>
      <form className="panel" onSubmit={handleSubmit}>
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        <Message message={message} />
      </form>
      <p className="hint">Demo login: amit@example.com, password demo1234</p>
    </main>
  );
}

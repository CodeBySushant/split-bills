import { useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import { clearSession, getSession, saveSession } from './api.js';
import { GroupPage } from './pages/GroupPage.jsx';
import { GroupsPage } from './pages/GroupsPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';

export function App() {
  const [user, setUser] = useState(getSession()?.user);

  function handleLogin(session) {
    saveSession(session);
    setUser(session.user);
  }

  function handleLogout() {
    clearSession();
    setUser(null);
  }

  if (!user) return <LoginPage onLogin={handleLogin} />;

  return (
    <>
      <header>
        <Link to="/">Split Bills</Link>
        <span>{user.name}</span>
        <button className="secondary" onClick={handleLogout}>
          Log out
        </button>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<GroupsPage currentUser={user} />} />
          <Route path="/groups/:id" element={<GroupPage currentUser={user} />} />
        </Routes>
      </main>
    </>
  );
}

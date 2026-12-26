const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

// The session is { token, user }. localStorage keeps it after a page refresh.
export const getSession = () => JSON.parse(localStorage.getItem('session'));
export const saveSession = (session) => localStorage.setItem('session', JSON.stringify(session));
export const clearSession = () => localStorage.removeItem('session');

async function request(path, body) {
  const session = getSession();
  const response = await fetch(BASE_URL + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.token}` },
    body: JSON.stringify(body),
  }).catch(() => {
    throw new Error('Could not reach the server');
  });

  // Our token expired: go back to the login page.
  if (response.status === 401 && session) {
    clearSession();
    window.location.reload();
  }

  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

export const api = {
  login: (email, password) => request('/auth/login', { email, password }),
  getUsers: () => request('/users'),
  getGroups: () => request('/groups'),
  createGroup: (group) => request('/groups', group),
  getGroup: (id) => request(`/groups/${id}`),
  addExpense: (id, expense) => request(`/groups/${id}/expenses`, expense),
  addSettlement: (id, settlement) => request(`/groups/${id}/settlements`, settlement),
};

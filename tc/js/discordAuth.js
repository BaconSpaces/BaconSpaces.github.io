const CLIENT_ID = '1588335801257697303';
const REDIRECT_URI = window.location.origin + window.location.pathname;

export function loginWithDiscord() {
  const state = crypto.randomUUID();
  sessionStorage.setItem('discord_state', state);
  const q = new URLSearchParams({ client_id: CLIENT_ID, redirect_uri: REDIRECT_URI, response_type: 'token', scope: 'identify', state });
  window.location.assign(`https://discord.com/oauth2/authorize?${q}`);
}

export async function checkAdminLogin() {
  const out = { loggedIn: false, username: null, isAdmin: false };
  const hash = new URLSearchParams(window.location.hash.slice(1));
  const token = hash.get('access_token');
  if (!token) return out;
  history.replaceState(null, '', window.location.pathname + window.location.search);
  if (hash.get('state') !== sessionStorage.getItem('discord_state')) return out;
  sessionStorage.removeItem('discord_state');
  try {
    const res = await fetch('https://discord.com/api/users/@me', { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) return out;
    const { username } = await res.json();
    return { loggedIn: true, username, isAdmin: username === 'bacon_space' };
  } catch {
    return out;
  }
}

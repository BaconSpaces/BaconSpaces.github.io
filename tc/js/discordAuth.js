const WORKER_URL = 'https://YOUR-WORKER.workers.dev'; // no trailing slash

export function loginWithDiscord() {
  window.location.assign(`${WORKER_URL}/login`);
}

export async function checkAdminLogin() {
  const out = { loggedIn: false, username: null, isAdmin: false };
  const ticket = new URLSearchParams(window.location.hash.slice(1)).get('ticket');
  if (!ticket) return out;
  history.replaceState(null, '', window.location.pathname + window.location.search);
  try {
    const res = await fetch(`${WORKER_URL}/me?ticket=${encodeURIComponent(ticket)}`);
    return res.ok ? await res.json() : out;
  } catch {
    return out;
  }
}

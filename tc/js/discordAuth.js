// Name-only login: the name is remembered in this browser. No server, no Discord.
const load = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
let user = null;

export function loginWithDiscord() {
  if (user) {
    localStorage.removeItem('tw_user');
    return window.location.reload();
  }
  const name = (prompt('Enter your pilot name:') || '').trim().slice(0, 20);
  if (!name) return;
  localStorage.setItem('tw_user', JSON.stringify({ name }));
  window.location.reload();
}

export async function checkAdminLogin() {
  user = load('tw_user');
  if (!user?.name) return { loggedIn: false, username: null, isAdmin: false };
  return { loggedIn: true, username: user.name, isAdmin: false, score: 0, lit: [], ...load(`tw_profile_${user.name}`) };
}

export function saveProgress(score, lit) {
  if (user) localStorage.setItem(`tw_profile_${user.name}`, JSON.stringify({ score, lit }));
}

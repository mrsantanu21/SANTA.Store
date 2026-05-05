/* ============================================================
   auth.js — SANTA. Authentication Utilities
   Shared across all pages: guards, header injection, logout
   ============================================================ */

const API_BASE = '/api';

// ── Token helpers ──────────────────────────────────────────────────────────
function getToken()     { return localStorage.getItem('santa_token'); }
function getUser()      { try { return JSON.parse(localStorage.getItem('santa_user') || 'null'); } catch { return null; } }
function clearAuth()    { localStorage.removeItem('santa_token'); localStorage.removeItem('santa_user'); }
function isLoggedIn()   { return !!getToken(); }

// ── Redirect to login if not authenticated ─────────────────────────────────
function requireAuth() {
  if (!isLoggedIn()) {
    const next = encodeURIComponent(location.pathname + location.search);
    location.replace(`/login.html?next=${next}`);
  }
}

// ── Fetch current user from API (refreshes stored data) ───────────────────
async function fetchMe() {
  const token = getToken();
  if (!token) return null;
  try {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.status === 401) { clearAuth(); return null; }
    if (!res.ok) return null;
    const user = await res.json();
    localStorage.setItem('santa_user', JSON.stringify(user));
    return user;
  } catch { return null; }
}

// ── Logout ─────────────────────────────────────────────────────────────────
function logout() {
  clearAuth();
  location.replace('/login.html');
}

// ── Authenticated fetch helper ─────────────────────────────────────────────
async function authFetch(url, opts = {}) {
  const token = getToken();
  opts.headers = { ...(opts.headers || {}), 'Authorization': `Bearer ${token}` };
  const res = await fetch(url, opts);
  if (res.status === 401) { clearAuth(); location.replace('/login.html'); }
  return res;
}

// ── Inject auth state into nav user icon ──────────────────────────────────
function injectNavAuth() {
  const user = getUser();
  const accountBtn = document.getElementById('btn-account');
  if (!accountBtn) return;

  if (user) {
    // Show initials avatar badge
    const initials = ((user.first_name?.[0] || '') + (user.last_name?.[0] || '')) || user.email[0].toUpperCase();
    accountBtn.innerHTML = `
      <span style="
        display:inline-flex;align-items:center;justify-content:center;
        width:28px;height:28px;border-radius:50%;
        background:var(--accent,#e1ff00);color:#000;
        font-weight:800;font-size:0.7rem;font-family:'Cabinet Grotesk',sans-serif;
        border:2px solid rgba(255,255,255,0.2);
      ">${initials}</span>`;
    accountBtn.title = `${user.first_name || user.email} — Account`;
  } else {
    // Show guest icon, link to login
    accountBtn.href = 'login.html';
  }
}

// ── Wire up logout buttons ─────────────────────────────────────────────────
function wireLogoutButtons() {
  document.getElementById('btn-logout-desktop')?.addEventListener('click', logout);
  document.getElementById('btn-logout-mobile')?.addEventListener('click', logout);
}

// ── Populate account page fields ───────────────────────────────────────────
function populateAccountPage(user) {
  if (!user) return;
  const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val || ''; };
  const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val || ''; };

  setVal('field-first',  user.first_name);
  setVal('field-last',   user.last_name);
  setVal('field-email',  user.email);
  setVal('field-phone',  user.phone);
  setTxt('display-name', `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email);

  const initials = ((user.first_name?.[0] || '') + (user.last_name?.[0] || '')) || user.email[0].toUpperCase();

  // Small sidebar avatar
  const avatarImg = document.getElementById('user-avatar');
  if (avatarImg) {
    if (user.avatar_url) { avatarImg.src = user.avatar_url; avatarImg.style.display = 'block'; }
  }
  const avatarInitialsEl = document.getElementById('avatar-initials');
  if (avatarInitialsEl) { avatarInitialsEl.textContent = initials; }

  // Large profile avatar
  const avatarLg = document.getElementById('user-avatar-lg');
  if (avatarLg) {
    if (user.avatar_url) { avatarLg.src = user.avatar_url; avatarLg.style.display = 'block'; }
  }
  const initialsLg = document.getElementById('avatar-initials-lg');
  if (initialsLg) { initialsLg.textContent = initials; }
}

// ── Save profile ───────────────────────────────────────────────────────────
async function saveProfile(data) {
  return authFetch(`${API_BASE}/auth/me`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

// ── Change password ────────────────────────────────────────────────────────
async function changePassword(currentPw, newPw) {
  return authFetch(`${API_BASE}/auth/change-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ current_password: currentPw, new_password: newPw }),
  });
}

// ── Auto-init on DOMContentLoaded ─────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  injectNavAuth();
  wireLogoutButtons();
});

import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js';
import { getAuth, signOut } from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js';

const signedOut = document.getElementById('signedOut');
const panel = document.getElementById('accountPanel');
const form = document.getElementById('accountForm');
const status = document.getElementById('accountStatus');
const button = document.getElementById('saveAccount');
const signOutButton = document.getElementById('signOut');
let firebaseAuth = null;

try {
  const response = await fetch('/api/auth/config', { cache: 'no-store' });
  const data = await response.json();
  if (response.ok && data.configured) {
    firebaseAuth = getAuth(initializeApp(data.config));
    await firebaseAuth.authStateReady();
  }
} catch { /* The server session can still be checked below. */ }

async function refreshSession() {
  if (!firebaseAuth?.currentUser) return false;
  try {
    const idToken = await firebaseAuth.currentUser.getIdToken(true);
    const response = await fetch('/api/auth/session', { method: 'POST', credentials: 'same-origin', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken }) });
    return response.ok;
  } catch { return false; }
}

async function accountRequest(path, options = {}) {
  let response = await fetch(path, { cache: 'no-store', credentials: 'same-origin', ...options });
  if (response.status === 401 && await refreshSession()) response = await fetch(path, { cache: 'no-store', credentials: 'same-origin', ...options });
  return response;
}

signOutButton.addEventListener('click', async () => {
  signOutButton.disabled = true;
  try {
    const response = await fetch('/api/auth/session', { method: 'DELETE', credentials: 'same-origin' });
    if (!response.ok) throw Error('Server sign-out failed');
    if (firebaseAuth) await signOut(firebaseAuth).catch(() => {});
    location.replace('/');
  } catch {
    status.textContent = 'Could not sign out. Please retry.';
    signOutButton.disabled = false;
  }
});

async function loadAccount() {
  try {
    const response = await accountRequest('/api/account');
    if (response.status === 401) { signedOut.classList.remove('hidden'); return; }
    if (!response.ok) throw Error('Account details are temporarily unavailable.');
    const data = await response.json();
    panel.classList.remove('hidden');
    document.getElementById('accountEmail').textContent = `Signed in as ${data.email}`;
    if (data.exists) {
      document.getElementById('displayName').value = data.account.displayName;
      document.getElementById('division').value = data.account.division;
      button.textContent = 'Save profile';
      status.textContent = data.canPostAdoption ? 'Your account is ready for adoption posts, subject to the in-person identity check.' : `Adoption posts unlock ${new Date(data.adoptionEligibleAt).toLocaleString()}.`;
    }
  } catch {
    signedOut.classList.remove('hidden');
    status.textContent = 'Account details are temporarily unavailable. Reload and try again.';
  }
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (button.disabled) return;
  button.disabled = true;
  status.textContent = 'Saving your account…';
  try {
    const response = await accountRequest('/api/account', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ displayName: form.displayName.value, division: form.division.value }) });
    if (response.status === 401) { panel.classList.add('hidden'); signedOut.classList.remove('hidden'); return; }
    if (!response.ok) throw Error('Could not save your account.');
    const data = await response.json();
    status.textContent = data.canPostAdoption ? 'Your account is ready. Adoption posts still require the in-person identity check.' : `Account created. You can share photos and Pet SOS reports now. Adoption posts unlock ${new Date(data.adoptionEligibleAt).toLocaleString()}.`;
    button.textContent = 'Save profile';
  } catch { status.textContent = 'Could not save your account. Please try again.'; }
  finally { button.disabled = false; }
});

loadAccount();

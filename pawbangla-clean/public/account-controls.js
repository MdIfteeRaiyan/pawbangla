const check = document.getElementById('confirm');
const button = document.getElementById('delete');
const status = document.getElementById('status');
const signIn = document.querySelector('a[href^="/login.html"]');
let recentAuthentication = false;

function lockDeletion(message, reauthenticate = false) {
  recentAuthentication = false;
  check.checked = false;
  check.disabled = true;
  button.disabled = true;
  signIn.hidden = false;
  signIn.href = reauthenticate ? '/login.html?reauth=1&return_to=%2Faccount.html' : '/login.html?return_to=%2Faccount.html';
  signIn.textContent = reauthenticate ? 'Sign in again to confirm' : 'Sign in to PawBangla';
  status.textContent = message;
}

async function loadAccountState() {
  lockDeletion('Checking account access…');
  try {
    const response = await fetch('/api/me', { cache: 'no-store', credentials: 'same-origin' });
    if (!response.ok) throw Error('Account status is temporarily unavailable. Reload and try again.');
    const data = await response.json();
    if (!data.authenticated) return lockDeletion('Sign in before deleting PawBangla data.');
    if (data.deletionStatus === 'completed') return lockDeletion('PawBangla app data has been removed. Your Firebase sign-in identity still exists; contact the site owner for provider-account deletion.');
    if (data.deletionStatus === 'processing') status.textContent = 'A previous deletion stopped partway through. Sign in again if needed, then retry to finish it.';
    if (!data.recentAuthentication) return lockDeletion(`Signed in as ${data.email}. Confirm your identity again to continue.`, true);
    recentAuthentication = true;
    signIn.hidden = true;
    check.disabled = false;
    if (data.deletionStatus !== 'processing') status.textContent = `Signed in as ${data.email}. Review the notice and confirm before continuing.`;
  } catch {
    lockDeletion('Account status is temporarily unavailable. Reload and try again.');
  }
}

check.addEventListener('change', () => { button.disabled = !recentAuthentication || !check.checked; });
button.addEventListener('click', async () => {
  if (!recentAuthentication || !check.checked || button.disabled) return;
  button.disabled = true;
  status.textContent = 'Removing your PawBangla records…';
  try {
    const response = await fetch('/api/me', { method: 'DELETE', credentials: 'same-origin' });
    const data = await response.json();
    if (response.status === 401 || data.code === 'RECENT_SIGN_IN_REQUIRED') return lockDeletion('Sign in again before deleting account data.', true);
    if (!response.ok) throw Error('Deletion could not be confirmed. Please retry or contact PawBangla.');
    status.textContent = data.message;
    button.textContent = 'PawBangla data removed';
    check.disabled = true;
    recentAuthentication = false;
  } catch {
    status.textContent = 'Deletion could not be confirmed. Please retry or contact PawBangla.';
    button.disabled = false;
  }
});

loadAccountState();

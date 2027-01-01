// Keep protected forms hidden until the Worker confirms a valid session.
(async () => {
  const space = new URLSearchParams(location.search).get('space');
  if (!['share-photo', 'report-cat', 'verify-adopter'].includes(space)) return;
  const form = document.querySelector(`#${space} form`);
  if (!form) return;
  let message = '';
  try {
    const response = await fetch('/api/me', { cache: 'no-store', credentials: 'same-origin' });
    if (!response.ok) throw Error('unavailable');
    const account = await response.json();
    if (account.authenticated) {
      document.documentElement.dataset.memberAuth = 'yes';
      return;
    }
    message = 'Sign in before filling out this form.';
  } catch { message = 'Account access is temporarily unavailable. Please try again.'; }
  const panel = document.createElement('div');
  panel.className = 'listing-preview';
  const text = document.createElement('p');
  text.textContent = message;
  panel.append(text);
  if (message.startsWith('Sign in')) {
    const link = document.createElement('a');
    link.className = 'btn';
    link.href = `/login.html?return_to=${encodeURIComponent(`/${space}`)}`;
    link.target = '_top';
    link.textContent = 'Sign in to continue';
    panel.append(link);
  } else {
    const retry = document.createElement('button');
    retry.className = 'btn';
    retry.type = 'button';
    retry.textContent = 'Retry';
    retry.addEventListener('click', () => location.reload());
    panel.append(retry);
  }
  form.replaceWith(panel);
})();

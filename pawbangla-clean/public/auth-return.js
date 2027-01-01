export function safeReturnDestination(value, fallback = '/account-setup.html') {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || value.includes('\\') || /[\x00-\x1f\x7f]/.test(value)) return fallback;
  try {
    const target = new URL(value, 'https://pawbangla.invalid');
    if (target.origin !== 'https://pawbangla.invalid') return fallback;
    const allowed = new Set(['/', '/adopt', '/find-care', '/care', '/help', '/report-cat', '/community', '/share-photo', '/about', '/account-setup', '/account', '/verify-adopter', '/review', '/account-setup.html', '/account.html', '/review.html', '/share-photo.html', '/report-cat.html', '/verify-adopter.html']);
    if (!allowed.has(target.pathname)) return fallback;
    return target.pathname + target.search + target.hash;
  } catch { return fallback; }
}

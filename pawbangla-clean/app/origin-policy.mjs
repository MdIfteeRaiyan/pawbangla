export function sameOriginRequest(request) {
  const origin = request.headers.get('origin');
  try { return Boolean(origin) && origin === new URL(request.url).origin; }
  catch { return false; }
}

const JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
let cachedKeys = null;

async function googleSigningKeys() {
  if (cachedKeys && cachedKeys.expiresAt > Date.now()) return cachedKeys.keys;
  const response = await fetch(JWKS_URL, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw Error('Firebase signing keys unavailable');
  const body = await response.json();
  if (!Array.isArray(body.keys)) throw Error('Invalid Firebase signing keys');
  const cacheSeconds = Number(response.headers.get('cache-control')?.match(/max-age=(\d+)/)?.[1] ?? 3600);
  cachedKeys = { keys: body.keys, expiresAt: Date.now() + Math.min(Math.max(cacheSeconds, 0), 86_400) * 1000 };
  return body.keys;
}

function decodeBase64Url(value) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(normalized + '='.repeat((4 - normalized.length % 4) % 4));
  return Uint8Array.from(binary, character => character.charCodeAt(0));
}

function decodeJson(segment) {
  return JSON.parse(new TextDecoder().decode(decodeBase64Url(segment)));
}

export async function verifyIdToken(token, projectId, { fetchJwks = googleSigningKeys, nowSeconds = Math.floor(Date.now() / 1000) } = {}) {
  if (!projectId || typeof token !== 'string' || token.length > 10_000) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const header = decodeJson(parts[0]);
    const claims = decodeJson(parts[1]);
    if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid) return null;
    const keys = await fetchJwks();
    const jwk = keys.find(key => key.kid === header.kid && key.kty === 'RSA' && (!key.use || key.use === 'sig') && (!key.alg || key.alg === 'RS256'));
    if (!jwk) return null;
    const publicKey = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const signature = decodeBase64Url(parts[2]);
    const signed = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
    if (!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', publicKey, signature, signed))) return null;
    if (claims.aud !== projectId || claims.iss !== `https://securetoken.google.com/${projectId}`) return null;
    if (typeof claims.sub !== 'string' || !claims.sub || claims.sub.length > 128) return null;
    if (!Number.isInteger(claims.exp) || claims.exp <= nowSeconds) return null;
    if (!Number.isInteger(claims.iat) || claims.iat > nowSeconds + 60 || claims.iat < nowSeconds - 7200 || claims.exp <= claims.iat) return null;
    if (!Number.isInteger(claims.auth_time) || claims.auth_time > nowSeconds + 60 || claims.auth_time > claims.iat + 60) return null;
    if (claims.email_verified !== true || typeof claims.email !== 'string' || !claims.email.includes('@')) return null;
    const fullName = typeof claims.name === 'string' ? claims.name.slice(0, 120) : null;
    return { userId: claims.sub, email: claims.email.toLowerCase(), fullName, displayName: fullName || claims.email, authTime: claims.auth_time };
  } catch { return null; }
}

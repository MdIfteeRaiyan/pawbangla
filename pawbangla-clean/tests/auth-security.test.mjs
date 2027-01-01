import { test } from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { verifyIdToken } from '../app/firebase-token.mjs';
import { hasRecentAuthentication, hasPrivilegedUid, isOwnerUid, mayReviewRecord } from '../app/auth-policy.mjs';
import { safeReturnDestination } from '../public/auth-return.js';
import { sameOriginRequest } from '../app/origin-policy.mjs';

const now = Math.floor(Date.now() / 1000);
const projectId = 'synthetic-test-project';
const pair = await webcrypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const key = { ...await webcrypto.subtle.exportKey('jwk', pair.publicKey), kid: 'synthetic-key', alg: 'RS256', use: 'sig' };
const base = { aud: projectId, iss: `https://securetoken.google.com/${projectId}`, sub: 'member-uid', exp: now + 3600, iat: now, auth_time: now, email_verified: true, email: 'Member@Example.invalid', name: 'Test Member' };
const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
async function signed(claims = base, header = { alg: 'RS256', kid: 'synthetic-key' }) {
  const payload = `${encode(header)}.${encode(claims)}`;
  const signature = await webcrypto.subtle.sign('RSASSA-PKCS1-v1_5', pair.privateKey, new TextEncoder().encode(payload));
  return `${payload}.${Buffer.from(signature).toString('base64url')}`;
}
const verify = token => verifyIdToken(token, projectId, { fetchJwks: async () => [key], nowSeconds: now });

test('valid signed and verified Firebase claims identify only the token subject', async () => {
  const user = await verify(await signed());
  assert.equal(user.userId, 'member-uid');
  assert.equal(user.email, 'member@example.invalid');
  assert.equal(user.authTime, now);
});

test('invalid tokens and claims cannot enter the session', async () => {
  const variants = [
    { aud: 'another-project' }, { iss: 'https://securetoken.google.com/another-project' },
    { exp: now - 1 }, { iat: now + 120 }, { auth_time: now + 120 },
    { email_verified: false }, { sub: '' }, { email: 'not-an-email' },
  ];
  for (const change of variants) assert.equal(await verify(await signed({ ...base, ...change })), null, JSON.stringify(change));
  assert.equal(await verify(await signed(base, { alg: 'none', kid: 'synthetic-key' })), null);
  assert.equal(await verify('not.a.token'), null);
  const token = await signed();
  assert.equal(await verify(`${token.slice(0, -3)}abc`), null);
  assert.equal(await verifyIdToken(token, '', { fetchJwks: async () => [key], nowSeconds: now }), null);
});

test('role grants require an exact configured Firebase UID', () => {
  assert.equal(isOwnerUid('owner-uid', 'owner-uid'), true);
  assert.equal(isOwnerUid('owner@example.invalid', 'owner-uid'), false);
  assert.equal(isOwnerUid('owner-uid', ''), false);
  assert.equal(hasPrivilegedUid('reviewer-2', 'owner-uid', 'reviewer-1, reviewer-2'), true);
  assert.equal(hasPrivilegedUid('member-uid', 'owner-uid', 'reviewer-1, reviewer-2'), false);
  assert.equal(hasPrivilegedUid('owner@example.invalid', undefined, ''), false);
});

test('sensitive action requires authentication within five minutes', () => {
  assert.equal(hasRecentAuthentication(now - 299, now), true);
  assert.equal(hasRecentAuthentication(now - 301, now), false);
  assert.equal(hasRecentAuthentication(now + 120, now), false);
  assert.equal(hasRecentAuthentication(undefined, now), false);
});

test('a reviewer cannot approve or verify their own record', () => {
  assert.equal(mayReviewRecord('reviewer-uid', 'reviewer-uid'), false);
  assert.equal(mayReviewRecord('reviewer-uid', 'member-uid'), true);
  assert.equal(mayReviewRecord('reviewer-uid', ''), false);
});

test('return destination rejects external, protocol-relative and internal auth routes', () => {
  for (const value of ['https://evil.invalid', '//evil.invalid', '/\\evil.invalid', '/api/admin/me', '/login.html', '/%0aevil', 'javascript:alert(1)']) {
    assert.equal(safeReturnDestination(value), '/account-setup.html', value);
  }
  assert.equal(safeReturnDestination('/adopt?animal=cat#results'), '/adopt?animal=cat#results');
});

test('state-changing requests require an exact same origin', () => {
  const request = origin => new Request('https://pawbangla.invalid/api/auth/session', { method: 'POST', headers: origin ? { Origin: origin } : {} });
  assert.equal(sameOriginRequest(request('https://pawbangla.invalid')), true);
  assert.equal(sameOriginRequest(request('https://evil.invalid')), false);
  assert.equal(sameOriginRequest(request('https://pawbangla.invalid.evil.invalid')), false);
  assert.equal(sameOriginRequest(request('https://pawbangla.invalid/path')), false);
  assert.equal(sameOriginRequest(request(null)), false);
});

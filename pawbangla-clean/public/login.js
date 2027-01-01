import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail, signOut, reload } from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js';
import { safeReturnDestination } from './auth-return.js';

const status = document.getElementById('status');
const google = document.getElementById('google');
const signIn = document.getElementById('signin');
const signUp = document.getElementById('signup');
const reset = document.getElementById('reset');
const form = document.getElementById('authForm');
const email = document.getElementById('email');
const password = document.getElementById('password');
const controls = [google, signIn, signUp, reset];
const params = new URL(location.href).searchParams;
const reauthenticate = params.get('reauth') === '1';
const returnTo = safeReturnDestination(params.get('return_to'), reauthenticate ? '/account.html' : '/account-setup.html');
const bangla = localStorage.getItem('pawbangla-language') === 'bn' || (!localStorage.getItem('pawbangla-language') && navigator.language?.startsWith('bn'));
const messages = {
  unavailable: ['Sign-in is temporarily unavailable. Please try again later.', 'সাইন ইন সাময়িকভাবে বন্ধ আছে। পরে আবার চেষ্টা করুন।'],
  invalid: ['Email or password is incorrect.', 'ইমেইল বা পাসওয়ার্ড সঠিক নয়।'],
  emailUsed: ['An account already uses this email. Sign in instead.', 'এই ইমেইলে একটি অ্যাকাউন্ট আছে। সাইন ইন করুন।'],
  weak: ['Use a password with at least 8 characters.', 'কমপক্ষে ৮ অক্ষরের পাসওয়ার্ড দিন।'],
  email: ['Enter a valid email address.', 'সঠিক ইমেইল ঠিকানা দিন।'],
  cancelled: ['Google sign-in was closed. You can try again.', 'গুগল সাইন ইন বন্ধ হয়েছে। আবার চেষ্টা করতে পারেন।'],
  domain: ['Sign-in is unavailable on this address. Please contact PawBangla.', 'এই ঠিকানায় সাইন ইন চালু নেই। PawBangla-তে যোগাযোগ করুন।'],
  method: ['This sign-in method is unavailable. Try another method.', 'এই সাইন ইন পদ্ধতি চালু নেই। অন্য পদ্ধতি ব্যবহার করুন।'],
  network: ['Connection failed. Check your internet and try again.', 'ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।'],
  rate: ['Too many attempts. Wait a while and try again.', 'অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।'],
  generic: ['Sign-in could not be completed. Please try again.', 'সাইন ইন সম্পন্ন হয়নি। আবার চেষ্টা করুন।'],
  expired: ['Your session expired. Please sign in again.', 'আপনার সেশনের মেয়াদ শেষ। আবার সাইন ইন করুন।'],
  verify: ['Check your inbox and verify your email, then sign in again.', 'ইমেইল যাচাই করে আবার সাইন ইন করুন।'],
  verifyRetry: ['Your email is not verified. We could not send another link; try again later.', 'ইমেইল যাচাই হয়নি। নতুন লিংক পাঠানো যায়নি; পরে চেষ্টা করুন।'],
  connecting: ['Connecting to Google…', 'গুগলে সংযোগ করা হচ্ছে…'],
  signingIn: ['Signing in…', 'সাইন ইন হচ্ছে…'],
  finishing: ['Finishing secure sign-in…', 'নিরাপদ সাইন ইন সম্পন্ন হচ্ছে…'],
  creating: ['Creating your account…', 'অ্যাকাউন্ট তৈরি হচ্ছে…'],
  created: ['Account created. Verify the email we sent, then sign in.', 'অ্যাকাউন্ট তৈরি হয়েছে। পাঠানো ইমেইল যাচাই করে সাইন ইন করুন।'],
  createdRetry: ['Account created, but the verification email could not be sent. Sign in later to request another link.', 'অ্যাকাউন্ট তৈরি হয়েছে, কিন্তু যাচাই ইমেইল পাঠানো যায়নি। পরে সাইন ইন করে নতুন লিংক নিন।'],
  enterEmail: ['Enter your email address first.', 'প্রথমে ইমেইল ঠিকানা দিন।'],
  resetSent: ['If an account uses that email, a password reset link has been sent.', 'এই ইমেইলে অ্যাকাউন্ট থাকলে পাসওয়ার্ড পরিবর্তনের লিংক পাঠানো হয়েছে।'],
  reauth: ['Sign in again to confirm this sensitive action.', 'এই গুরুত্বপূর্ণ কাজ নিশ্চিত করতে আবার সাইন ইন করুন।'],
};
const say = (key, error = false) => { status.textContent = (messages[key] || messages.generic)[bangla ? 1 : 0]; status.classList.toggle('error', error); };
const friendly = error => ({
  'auth/invalid-credential': 'invalid', 'auth/wrong-password': 'invalid', 'auth/user-not-found': 'invalid',
  'auth/email-already-in-use': 'emailUsed', 'auth/weak-password': 'weak', 'auth/invalid-email': 'email',
  'auth/popup-closed-by-user': 'cancelled', 'auth/cancelled-popup-request': 'cancelled',
  'auth/unauthorized-domain': 'domain', 'auth/operation-not-allowed': 'method',
  'auth/network-request-failed': 'network', 'auth/too-many-requests': 'rate',
  'auth/user-token-expired': 'expired',
}[error?.code] || 'generic');

let auth;
let busy = false;
async function run(task) {
  if (busy) return;
  busy = true;
  controls.forEach(control => { control.disabled = true; });
  try { await task(); }
  catch (error) { say(friendly(error), true); }
  finally { busy = false; controls.forEach(control => { control.disabled = false; }); }
}

async function clearServerSession() {
  const response = await fetch('/api/auth/session', { method: 'DELETE', credentials: 'same-origin', cache: 'no-store' });
  if (!response.ok) throw Error('SESSION_CLEAR_FAILED');
}

async function establishSession(user) {
  await reload(user);
  if (!user.emailVerified) {
    await clearServerSession();
    try { await sendEmailVerification(user); say('verify'); }
    catch { say('verifyRetry', true); }
    await signOut(auth);
    return;
  }
  say('finishing');
  const token = await user.getIdToken(true);
  const response = await fetch('/api/auth/session', { method: 'POST', credentials: 'same-origin', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: token }) });
  if (!response.ok) { await clearServerSession().catch(() => {}); throw Error('SESSION_CREATE_FAILED'); }
  location.replace(returnTo);
}

try {
  const response = await fetch('/api/auth/config', { cache: 'no-store' });
  if (!response.ok) throw Error('CONFIG_UNAVAILABLE');
  const data = await response.json();
  if (!data.configured) throw Error('CONFIG_UNAVAILABLE');
  auth = getAuth(initializeApp(data.config));
} catch {
  say('unavailable', true);
  controls.forEach(control => { control.disabled = true; });
  email.disabled = true;
  password.disabled = true;
}

if (auth) {
  await run(async () => {
    await auth.authStateReady();
    const redirect = await getRedirectResult(auth);
    if (redirect?.user) await establishSession(redirect.user);
    else if (reauthenticate) say('reauth');
    else if (auth.currentUser) await establishSession(auth.currentUser);
  });

  google.addEventListener('click', () => run(async () => {
    say('connecting');
    await clearServerSession();
    try {
      const credential = await signInWithPopup(auth, new GoogleAuthProvider());
      await establishSession(credential.user);
    } catch (error) {
      if (error?.code !== 'auth/popup-blocked') throw error;
      await signInWithRedirect(auth, new GoogleAuthProvider());
    }
  }));

  form.addEventListener('submit', event => {
    event.preventDefault();
    run(async () => {
      say('signingIn');
      await clearServerSession();
      const credential = await signInWithEmailAndPassword(auth, email.value.trim(), password.value);
      await establishSession(credential.user);
    });
  });

  signUp.addEventListener('click', () => {
    if (!form.reportValidity()) return;
    if (password.value.length < 8) return say('weak', true);
    run(async () => {
      say('creating');
      await clearServerSession();
      let created = false;
      try {
        const credential = await createUserWithEmailAndPassword(auth, email.value.trim(), password.value);
        created = true;
        await sendEmailVerification(credential.user);
        await signOut(auth);
        say('created');
      } catch (error) {
        if (!created) throw error;
        await signOut(auth).catch(() => {});
        say('createdRetry', true);
      }
    });
  });

  reset.addEventListener('click', () => {
    if (!email.value.trim()) return say('enterEmail', true);
    run(async () => {
      await sendPasswordResetEmail(auth, email.value.trim());
      say('resetSent');
    });
  });
}

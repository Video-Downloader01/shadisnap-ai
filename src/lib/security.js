// ShadiSnap AI - Multi-Layer Client Security Engine
// 1. Brute-force Lockout (5 attempts -> 5 min cooldown, persisted across reloads)
// 2. Timed Session Tokens (2-hour auto-expiry)
// 3. Constant-time PIN comparison

const MAX_ATTEMPTS = 5;
const LOCK_DURATION_MS = 5 * 60 * 1000; // 5 minutes
const SESSION_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

function safeCompare(a, b) {
  const s1 = String(a || "");
  const s2 = String(b || "");
  let diff = s1.length ^ s2.length;
  const len = Math.max(s1.length, s2.length);
  for (let i = 0; i < len; i++) {
    diff |= (s1.charCodeAt(i) || 0) ^ (s2.charCodeAt(i) || 0);
  }
  return diff === 0;
}

export function verifyPinConstantTime(inputPin, actualPin) {
  return safeCompare(String(inputPin || "").trim(), String(actualPin || "").trim());
}

function getLockState(scope) {
  try {
    const raw = localStorage.getItem(`ss_sec_lock_${scope}`);
    if (!raw) return { attempts: 0, lockedUntil: 0 };
    return JSON.parse(raw);
  } catch {
    return { attempts: 0, lockedUntil: 0 };
  }
}

function setLockState(scope, state) {
  try {
    localStorage.setItem(`ss_sec_lock_${scope}`, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function getRemainingLockSeconds(scope) {
  const st = getLockState(scope);
  if (!st.lockedUntil) return 0;
  const diff = st.lockedUntil - Date.now();
  if (diff <= 0) {
    setLockState(scope, { attempts: 0, lockedUntil: 0 });
    return 0;
  }
  return Math.ceil(diff / 1000);
}

export function recordFailedAttempt(scope) {
  const st = getLockState(scope);
  const attempts = (st.attempts || 0) + 1;
  if (attempts >= MAX_ATTEMPTS) {
    const lockedUntil = Date.now() + LOCK_DURATION_MS;
    setLockState(scope, { attempts, lockedUntil });
    return { locked: true, remainingAttempts: 0, lockSeconds: Math.ceil(LOCK_DURATION_MS / 1000) };
  }
  setLockState(scope, { attempts, lockedUntil: 0 });
  return { locked: false, remainingAttempts: MAX_ATTEMPTS - attempts, lockSeconds: 0 };
}

export function clearLockAttempts(scope) {
  setLockState(scope, { attempts: 0, lockedUntil: 0 });
}

export function createTimedSession(scope) {
  const payload = {
    exp: Date.now() + SESSION_TTL_MS,
    nonce: Math.random().toString(36).slice(2, 12),
  };
  try {
    sessionStorage.setItem(`ss_sess_${scope}`, JSON.stringify(payload));
  } catch {
    // ignore
  }
}

export function isTimedSessionValid(scope) {
  try {
    const raw = sessionStorage.getItem(`ss_sess_${scope}`);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (!parsed.exp || Date.now() > parsed.exp) {
      sessionStorage.removeItem(`ss_sess_${scope}`);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function clearTimedSession(scope) {
  try {
    sessionStorage.removeItem(`ss_sess_${scope}`);
  } catch {
    // ignore
  }
}

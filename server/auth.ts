import crypto from 'crypto';

const SESSION_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const revokedTokenIds = new Set<string>();

// Simple in-memory failed login throttle per IP
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const stored = Buffer.from(keyHex, 'hex');
    if (derived.length !== stored.length) return false;
    return crypto.timingSafeEqual(derived, stored);
  } catch {
    return false;
  }
}

export function verifyConstantTimeString(input: string, target: string): boolean {
  const a = crypto.createHash('sha256').update(input, 'utf8').digest();
  const b = crypto.createHash('sha256').update(target, 'utf8').digest();
  return crypto.timingSafeEqual(a, b);
}

export function createSessionToken(): { token: string; expiresAt: number } {
  const exp = Date.now() + SESSION_TTL_MS;
  const jti = crypto.randomBytes(16).toString('hex');
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp, jti }), 'utf8').toString(
    'base64url',
  );
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt: exp };
}

export function verifySessionToken(
  token: string | undefined,
): { valid: boolean; jti?: string; expiresAt?: number } {
  if (!token) return { valid: false };
  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false };
  const [payload, sig] = parts;
  if (!payload || !sig) return { valid: false };

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return { valid: false };
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
      jti?: string;
    };
    if (decoded.role !== 'admin' || !decoded.exp || !decoded.jti) {
      return { valid: false };
    }
    if (Date.now() > decoded.exp || revokedTokenIds.has(decoded.jti)) {
      return { valid: false };
    }
    return { valid: true, jti: decoded.jti, expiresAt: decoded.exp };
  } catch {
    return { valid: false };
  }
}

export function revokeSessionToken(token: string | undefined): void {
  const result = verifySessionToken(token);
  if (result.valid && result.jti) {
    revokedTokenIds.add(result.jti);
  }
}

export function checkLoginRateLimit(clientKey: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const entry = loginAttempts.get(clientKey);
  if (!entry || now > entry.resetAt) {
    return { allowed: true };
  }
  if (entry.count >= 8) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((entry.resetAt - now) / 1000),
    };
  }
  return { allowed: true };
}

export function recordFailedLogin(clientKey: string): void {
  const now = Date.now();
  const entry = loginAttempts.get(clientKey);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(clientKey, { count: 1, resetAt: now + 1000 * 60 * 10 });
  } else {
    entry.count += 1;
  }
}

export function clearFailedLogins(clientKey: string): void {
  loginAttempts.delete(clientKey);
}

export function extractBearerToken(authHeader: string | undefined): string | undefined {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return undefined;
  const token = authHeader.slice(7).trim();
  return token.length > 0 ? token : undefined;
}

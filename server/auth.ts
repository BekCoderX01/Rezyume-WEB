import crypto from 'node:crypto';
import type { CookieOptions } from 'express';

export const OWNER_COOKIE_NAME = 'owner_session';
export const DEFAULT_SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

export interface AuthConfig {
  ownerPassword?: string;
  sessionSecret?: string;
  sessionTtlMs?: number;
}

export interface OwnerSessionPayload {
  role: 'owner';
  iat: number;
  exp: number;
}

const PROCESS_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

export function getExpectedOwnerSecret(override?: string): string {
  const candidate =
    override?.trim() ||
    process.env.OWNER_PASSWORD?.trim() ||
    process.env.OWNER_PIN?.trim();
  return candidate || 'otabek2026';
}

export function getSessionSecret(override?: string): string {
  return (
    override?.trim() ||
    process.env.SESSION_SECRET?.trim() ||
    PROCESS_FALLBACK_SECRET
  );
}

function sha256Digest(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

export function verifyOwnerCredential(input: unknown, config?: AuthConfig): boolean {
  if (typeof input !== 'string') {
    return false;
  }
  const trimmed = input.trim();
  if (!trimmed) {
    return false;
  }
  const actualDigest = sha256Digest(trimmed);
  const expectedDigest = sha256Digest(getExpectedOwnerSecret(config?.ownerPassword));
  return crypto.timingSafeEqual(actualDigest, expectedDigest);
}

export function createSessionToken(config?: AuthConfig & { nowMs?: number }): string {
  const now = config?.nowMs ?? Date.now();
  const ttl = config?.sessionTtlMs ?? DEFAULT_SESSION_TTL_MS;
  const payload: OwnerSessionPayload = {
    role: 'owner',
    iat: now,
    exp: now + ttl,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret(config?.sessionSecret))
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(
  token: unknown,
  config?: AuthConfig & { nowMs?: number },
): OwnerSessionPayload | null {
  if (typeof token !== 'string' || !token) {
    return null;
  }
  const parts = token.split('.');
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return null;
  }

  const [encoded, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret(config?.sessionSecret))
    .update(encoded)
    .digest('base64url');

  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
  } catch {
    return null;
  }

  if (typeof parsed !== 'object' || parsed === null) {
    return null;
  }

  const record = parsed as Record<string, unknown>;
  if (
    record.role !== 'owner' ||
    typeof record.iat !== 'number' ||
    !Number.isFinite(record.iat) ||
    typeof record.exp !== 'number' ||
    !Number.isFinite(record.exp)
  ) {
    return null;
  }

  const now = config?.nowMs ?? Date.now();
  if (record.exp <= now) {
    return null;
  }

  return {
    role: 'owner',
    iat: record.iat,
    exp: record.exp,
  };
}

export function getOwnerCookieBaseOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
  };
}

export function getOwnerCookieOptions(ttlMs = DEFAULT_SESSION_TTL_MS): CookieOptions {
  return {
    ...getOwnerCookieBaseOptions(),
    maxAge: ttlMs,
  };
}

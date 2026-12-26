import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { IncomingMessage, ServerResponse } from 'http';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import {
  DEFAULT_WORLD_CONTENT,
  FIELD_LIMITS,
  type WorldEditableContent,
} from '../src/types/world';

export interface VercelRequest extends IncomingMessage {
  body?: unknown;
  query?: Record<string, string | string[] | undefined>;
  headers: IncomingMessage['headers'];
  method?: string;
  socket: IncomingMessage['socket'];
}

export interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
}

const OWNER_EMAIL = (process.env.OWNER_EMAIL || 'ammuluhasini56@gmail.com').trim().toLowerCase();

let firebaseProjectId = process.env.FIREBASE_PROJECT_ID || '';
try {
  const cfgPath = path.join(process.cwd(), 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    if (typeof cfg.projectId === 'string') {
      firebaseProjectId = cfg.projectId;
    }
  }
} catch {
  // Ignore read errors
}

const SESSION_SECRET: Buffer = process.env.SESSION_SECRET
  ? crypto.createHash('sha256').update(process.env.SESSION_SECRET).digest()
  : crypto.randomBytes(32);

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

// Server-side salted scrypt hash configured per owner request (never exposed to browser code)
let activeCodeHash: { salt: string; hash: string } = {
  salt: 'c1707a014f0c0a9b963d805bc652e467',
  hash: '2da92735d2d46713f6babc4c422dee04ecda26866c9e347419d21dd4aa3421c3acd6721759a5644902cdb9fb027c9a210dec786f5f58475c2735fa4250d9e041',
};

let publishedContent: WorldEditableContent = { ...DEFAULT_WORLD_CONTENT };
let publishedAtIso: string | null = null;

export function getPublishedContent() {
  return { content: publishedContent, updatedAt: publishedAtIso };
}

export function setPublishedContent(next: WorldEditableContent) {
  publishedContent = next;
  publishedAtIso = new Date().toISOString();
  return publishedAtIso;
}

export function hashPasscode(code: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(code, salt, 64).toString('hex');
  return { salt, hash: derived };
}

export function updateActiveCodeHash(newCode: string): void {
  activeCodeHash = hashPasscode(newCode);
}

export function verifyPasscodeConstantTime(code: string): boolean {
  const candidateHex = crypto.scryptSync(code, activeCodeHash.salt, 64).toString('hex');
  const a = Buffer.from(candidateHex, 'hex');
  const b = Buffer.from(activeCodeHash.hash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function applyHeaders(res: VercelResponse): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cache-Control', 'no-store');
}

export function sendJson(res: VercelResponse, statusCode: number, data: unknown): void {
  applyHeaders(res);
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

export async function readBody(req: VercelRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk: Buffer) => {
      raw += chunk.toString('utf8');
      if (raw.length > 128 * 1024) {
        raw = '';
        req.destroy();
        resolve({});
      }
    });
    req.on('end', () => {
      if (!raw) {
        resolve({});
        return;
      }
      try {
        const parsed = JSON.parse(raw);
        resolve(parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

export function extractBearer(req: VercelRequest): string {
  const header = req.headers.authorization || '';
  if (typeof header !== 'string' || !header.startsWith('Bearer ')) return '';
  return header.slice(7).trim();
}

export function getClientIp(req: VercelRequest): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

interface SessionPayload {
  role: 'visitor';
  iat: number;
  exp: number;
  jti: string;
}

export function issueVisitorToken(): { token: string; expiresAt: number } {
  const now = Date.now();
  const payload: SessionPayload = {
    role: 'visitor',
    iat: now,
    exp: now + SESSION_TTL_MS,
    jti: crypto.randomBytes(12).toString('hex'),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payloadB64).digest('base64url');
  return { token: `${payloadB64}.${sig}`, expiresAt: payload.exp };
}

export function verifyVisitorToken(token: string): SessionPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payloadB64).digest('base64url');
  const a = Buffer.from(sigB64, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as SessionPayload;
    if (payload.role !== 'visitor' || typeof payload.exp !== 'number' || payload.exp < Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

const FIREBASE_JWKS = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')
);

export async function verifyOwnerFirebaseToken(
  token: string
): Promise<{ uid: string; email: string } | null> {
  if (!token || !firebaseProjectId) return null;
  try {
    const { payload } = await jwtVerify(token, FIREBASE_JWKS, {
      issuer: `https://securetoken.google.com/${firebaseProjectId}`,
      audience: firebaseProjectId,
    });
    const email = typeof payload.email === 'string' ? payload.email.toLowerCase() : '';
    const emailVerified = payload.email_verified === true;
    const uid = typeof payload.sub === 'string' ? payload.sub : '';
    if (!uid || !emailVerified || email !== OWNER_EMAIL) {
      return null;
    }
    return { uid, email };
  } catch {
    return null;
  }
}

export function validateWorldPayload(input: unknown): WorldEditableContent | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return null;
  }
  const obj = input as Record<string, unknown>;
  const keys = Object.keys(FIELD_LIMITS) as (keyof WorldEditableContent)[];
  const validated = {} as WorldEditableContent;
  for (const key of keys) {
    const val = obj[key];
    if (typeof val !== 'string') return null;
    if (val.trim().length < 1 || val.length > FIELD_LIMITS[key]) return null;
    validated[key] = val;
  }
  return validated;
}

// Per-IP rate limiting (in-memory per warm serverless instance)
const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 8;
const attemptsByIp = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = attemptsByIp.get(ip);
  if (!entry || entry.resetAt <= now) {
    return { allowed: true, retryAfterSec: 0 };
  }
  if (entry.count >= MAX_ATTEMPTS) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  if (attemptsByIp.size > 500) {
    for (const [k, v] of attemptsByIp) {
      if (v.resetAt <= now) attemptsByIp.delete(k);
    }
  }
  const entry = attemptsByIp.get(ip);
  if (!entry || entry.resetAt <= now) {
    attemptsByIp.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

export function clearAttempts(ip: string): void {
  attemptsByIp.delete(ip);
}

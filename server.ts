import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { createServer as createViteServer } from 'vite';
import {
  DEFAULT_WORLD_CONTENT,
  FIELD_LIMITS,
  type WorldEditableContent,
} from './src/types/world.ts';

let publishedContent: WorldEditableContent = { ...DEFAULT_WORLD_CONTENT };

let publishedAtIso: string | null = null;

function validateWorldPayload(input: unknown): WorldEditableContent | null {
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

// Read Firebase web config projectId (public identifier, not a secret)
const rootDir = process.cwd();
let firebaseProjectId = process.env.FIREBASE_PROJECT_ID || '';
try {
  const cfgPath = path.join(rootDir, 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    if (typeof cfg.projectId === 'string') {
      firebaseProjectId = cfg.projectId;
    }
  }
} catch {
  // Ignore read errors; owner token verification checks projectId explicitly
}

const OWNER_EMAIL = (process.env.OWNER_EMAIL || 'ammuluhasini56@gmail.com').trim().toLowerCase();
const SESSION_SECRET: Buffer = process.env.SESSION_SECRET
  ? crypto.createHash('sha256').update(process.env.SESSION_SECRET).digest()
  : crypto.randomBytes(32);

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

// Passcode hash management (never store plaintext passcodes or hardcode codes in source)
function hashPasscode(code: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(code, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPasscodeConstantTime(code: string, stored: { salt: string; hash: string }): boolean {
  const candidateHex = crypto.scryptSync(code, stored.salt, 64).toString('hex');
  const a = Buffer.from(candidateHex, 'hex');
  const b = Buffer.from(stored.hash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// Server-side salted scrypt hash configured per owner request (never exposed to browser code).
let claimedCodeHashed: { salt: string; hash: string } = {
  salt: 'c1707a014f0c0a9b963d805bc652e467',
  hash: '2da92735d2d46713f6babc4c422dee04ecda26866c9e347419d21dd4aa3421c3acd6721759a5644902cdb9fb027c9a210dec786f5f58475c2735fa4250d9e041',
};

function getActiveCodeHash(): { source: 'claimed'; record: { salt: string; hash: string } } {
  return { source: 'claimed', record: claimedCodeHashed };
}

// Signed HMAC-SHA256 session tokens (Bearer token held in React memory only)
interface SessionPayload {
  role: 'visitor';
  iat: number;
  exp: number;
  jti: string;
}

function issueVisitorToken(): { token: string; expiresAt: number } {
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

function verifyVisitorToken(token: string): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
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

// Remote JWK verification for Firebase Auth ID Tokens (no IAM / no Admin SDK needed)
const FIREBASE_JWKS = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')
);

async function verifyOwnerFirebaseToken(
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

function extractBearer(req: Request): string {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return '';
  return header.slice(7).trim();
}

// Simple per-IP rate limiting for passcode verification attempts
const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 8;
const attemptsByIp = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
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

function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  if (attemptsByIp.size > 500) {
    for (const [key, val] of attemptsByIp) {
      if (val.resetAt <= now) attemptsByIp.delete(key);
    }
  }
  const entry = attemptsByIp.get(ip);
  if (!entry || entry.resetAt <= now) {
    attemptsByIp.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearAttempts(ip: string): void {
  attemptsByIp.delete(ip);
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(express.json({ limit: '128kb' }));

  // Baseline security headers
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // Never cache API responses
  app.use('/api', (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Public entrance status (never leaks the secret code or hashes)
  app.get('/api/access/status', (_req: Request, res: Response) => {
    const active = getActiveCodeHash();
    res.json({
      configured: active.record !== null,
      source: active.source,
      siteTitle: publishedContent.siteTitle,
      loginSubtitle: publishedContent.loginSubtitle,
      hasPublishedContent: publishedAtIso !== null,
      updatedAt: publishedAtIso,
    });
  });

  // One-time bootstrap endpoint when LOVE_WORLD_ACCESS_CODE is unset and no code has been claimed yet
  app.post('/api/access/setup', (req: Request, res: Response) => {
    const active = getActiveCodeHash();
    if (active.record !== null) {
      res.status(409).json({
        error: 'The secret access code is already configured. Sign in to the Owner Studio to change it.',
      });
      return;
    }
    const rawCode = typeof req.body?.code === 'string' ? req.body.code.trim() : '';
    const rawConfirm = typeof req.body?.confirmCode === 'string' ? req.body.confirmCode.trim() : '';
    if (rawCode.length < 4 || rawCode.length > 32) {
      res.status(400).json({ error: 'Choose a secret code between 4 and 32 characters.' });
      return;
    }
    if (rawCode !== rawConfirm) {
      res.status(400).json({ error: 'The two secret codes do not match.' });
      return;
    }
    claimedCodeHashed = hashPasscode(rawCode);
    const session = issueVisitorToken();
    res.status(201).json({
      configured: true,
      source: 'claimed',
      token: session.token,
      expiresAt: session.expiresAt,
    });
  });

  // Verify visitor passcode on the server with constant-time comparison and rate limiting
  app.post('/api/access/verify', (req: Request, res: Response) => {
    const active = getActiveCodeHash();
    if (!active.record) {
      res.status(409).json({
        error: 'Please set up the secret access code first.',
        needsSetup: true,
      });
      return;
    }

    const ip = req.ip || 'unknown';
    const rate = checkRateLimit(ip);
    if (!rate.allowed) {
      res.status(429).json({
        error: `Too many tries, my love. Please wait ${Math.max(1, Math.ceil(rate.retryAfterSec / 60))} minute(s) and try again.`,
      });
      return;
    }

    const rawCode = req.body?.code;
    const submitted =
      typeof rawCode === 'string'
        ? rawCode.trim()
        : typeof rawCode === 'number'
          ? String(rawCode).trim()
          : '';
    if (!submitted || submitted.length > 64) {
      recordFailedAttempt(ip);
      res.status(401).json({
        error: "Oops! That's not our secret code, try again, my love.",
      });
      return;
    }

    const ok = verifyPasscodeConstantTime(submitted, active.record);
    if (!ok) {
      recordFailedAttempt(ip);
      res.status(401).json({
        error: "Oops! That's not our secret code, try again, my love.",
      });
      return;
    }

    clearAttempts(ip);
    const session = issueVisitorToken();
    res.json({
      authenticated: true,
      token: session.token,
      expiresAt: session.expiresAt,
    });
  });

  // Verify active visitor session token
  app.get('/api/access/session', (req: Request, res: Response) => {
    const token = extractBearer(req);
    const payload = verifyVisitorToken(token);
    if (!payload) {
      res.status(401).json({ authenticated: false });
      return;
    }
    res.json({
      authenticated: true,
      role: payload.role,
      expiresAt: payload.exp,
    });
  });

  // Logout acknowledgement (client clears in-memory token)
  app.post('/api/access/logout', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Owner-only: update server-side secret code hash
  app.put('/api/access/code', async (req: Request, res: Response) => {
    const token = extractBearer(req);
    const owner = await verifyOwnerFirebaseToken(token);
    if (!owner) {
      res.status(403).json({ error: 'Only the verified owner can update the secret code.' });
      return;
    }
    const newCode = typeof req.body?.code === 'string' ? req.body.code.trim() : '';
    const confirmCode = typeof req.body?.confirmCode === 'string' ? req.body.confirmCode.trim() : '';
    if (newCode.length < 4 || newCode.length > 32) {
      res.status(400).json({ error: 'Secret code must be between 4 and 32 characters.' });
      return;
    }
    if (newCode !== confirmCode) {
      res.status(400).json({ error: 'The two secret codes do not match.' });
      return;
    }
    claimedCodeHashed = hashPasscode(newCode);
    res.json({ ok: true, source: 'claimed' });
  });

  // Protected private letters read (requires valid visitor session OR verified owner Firebase ID token)
  app.get('/api/content', async (req: Request, res: Response) => {
    const token = extractBearer(req);
    const visitor = verifyVisitorToken(token);
    if (visitor) {
      res.json({ content: publishedContent, updatedAt: publishedAtIso });
      return;
    }
    const owner = await verifyOwnerFirebaseToken(token);
    if (owner) {
      res.json({ content: publishedContent, updatedAt: publishedAtIso });
      return;
    }
    res.status(401).json({ error: 'Please unlock A Little World of Us to read these letters.' });
  });

  // Owner-only: publish edited Firestore letter snapshot to the protected visitor endpoint
  app.put('/api/content', async (req: Request, res: Response) => {
    const token = extractBearer(req);
    const owner = await verifyOwnerFirebaseToken(token);
    if (!owner) {
      res.status(403).json({ error: 'Only the verified owner can publish content.' });
      return;
    }
    const validated = validateWorldPayload(req.body?.content);
    if (!validated) {
      res.status(400).json({ error: 'Content validation failed. Please check required fields and lengths.' });
      return;
    }
    publishedContent = validated;
    publishedAtIso = new Date().toISOString();
    res.json({ ok: true, updatedAt: publishedAtIso });
  });

  // Reject unknown /api routes with JSON 404
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'Not found' });
  });

  // Always return JSON for API parsing / runtime errors
  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/api')) {
      const status =
        typeof (err as { status?: unknown })?.status === 'number'
          ? (err as { status: number }).status
          : 500;
      res.status(status).json({
        error: status === 400 ? 'Invalid request payload.' : 'Server error while verifying request.',
      });
      return;
    }
    next(err);
  });

  // Vite dev middleware vs built static bundle
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(rootDir, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`A Little World of Us server running on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

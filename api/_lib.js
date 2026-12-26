import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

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
  // Ignore missing config file on serverless cold start
}

const SESSION_SECRET = process.env.SESSION_SECRET
  ? crypto.createHash('sha256').update(process.env.SESSION_SECRET).digest()
  : crypto.randomBytes(32);

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

// Server-side salted scrypt hash configured per owner request (never exposed to browser code)
let activeCodeHash = {
  salt: 'c1707a014f0c0a9b963d805bc652e467',
  hash: '2da92735d2d46713f6babc4c422dee04ecda26866c9e347419d21dd4aa3421c3acd6721759a5644902cdb9fb027c9a210dec786f5f58475c2735fa4250d9e041',
};

const FIELD_LIMITS = {
  siteTitle: 100,
  loginSubtitle: 240,
  loveCheckHeading: 120,
  loveCheckQuestion: 120,
  noPageTitle: 120,
  noPageMessage: 240,
  chooseHeading: 120,
  chooseSubtitle: 180,
  bestFriendHeading: 140,
  bestFriendSubtitle: 220,
  bestFriendLetter: 12000,
  bestFriendClosingHeading: 140,
  bestFriendClosingMessage: 4000,
  coupleHeading: 140,
  coupleSubtitle: 220,
  coupleLetter: 12000,
  coupleClosingHeading: 140,
  coupleClosingMessage: 4000,
  signatureLine: 120,
};

let publishedContent = {
  siteTitle: 'A Little World of Us Nannaaa ♡',
  loginSubtitle:
    "Somewhere between all the stars and all the love, there's a little world waiting just for you.",
  loveCheckHeading: 'Before we go any further...',
  loveCheckQuestion: 'Do you really love me chinnu ? ❤️',
  noPageTitle: 'HAHAHAHA! 😂',
  noPageMessage: "Uh uh! You have no option. It's only me in your life raa bangaram! ❤️",
  chooseHeading: 'Yayyyy! I knew it! ❤️',
  chooseSubtitle: 'Sare kani mana bond apudu bagundedhi antav?',
  bestFriendHeading: 'My Favourite Human, My Bestestttt Friend! 🫂',
  bestFriendSubtitle:
    'Some friendships are special, and ours is one of my favourite things.',
  bestFriendLetter: [
    'My bestieeee,',
    'Rey pichi propose chesukoni couples gaa undi kuda malla friendship eyy bagundi antunav chudu ninnu sampestha raa kothii..🤦‍♀️! enduku ela emi ani chepalenu kani that was the time, nen naa schooling loo chaala low loo unina kothi i was thinking to have a bestfriend who can take care of me, be my own friend that no one has rights to occupy.. apudu ochav nuv naa life loki 😁. Just oka chinna request peti, daily baa love songs peti, nene niku react iyelaa chesav baaga, nuv pete song nachi nene nee song ki final ga react iya, then next nuv nanu adigina first question nee leg ela undi ani.. nijam ga nak leg ala iyendi ani kani nak antu oka chinnapati friend naa kosam wait chesthunadu ani kani em telidu asalu 🫠. May be epudu kuda nak aa first message chusthe i feel very happyyy asalu.. inka start iyendi kuda mana happiness, bond, nicknames, memories 😍. ANd uh was the first person i felt as the lifelong best one in my life and fixed that I always wanted you only you with me till the end. All the days you were next to me supporting me in all the situations without judging me,, we were childish, we were emotional, but one want is that I was very happy with you and till my last breath only you will be my bestesttttttt friend raa KOTHIIII 🐒🐒 ',
  ].join('\n'),
  bestFriendClosingHeading: 'One More Thing, My Favourite Human',
  bestFriendClosingMessage: 'May this cute friendship last forever buddyyy ♾️',
  coupleHeading: 'My Favourite Love Story ❤️',
  coupleSubtitle: "If I could choose again, I'd still choose you.",
  coupleLetter: [
    'Ohh my dear Chinnu Garuu 🧿💫,',
    'Couple ane pere entha baa undi kanna asalu vinaniki 🫠. May be ne lanti oka person na life loki radam nak chaaala lucky gaa undi nannaa😁. Nak telusu nanna nak naa life loo evaru undaru ani, kani nak nuv ookatee kavali bujji kavali ante just kavali ani kaadu na life motham nuvee undali, na prati moment nithonee undali ani korukuntuna kanna. Chepaniki em undi bujjii anni already chepesaa gaa kani.. next nak enni janmalu unna nak prati janmaloo nuvee kavali Bujji 🥺.. evaru em Anukuna evaru ela chusina nak nuv chalu.. may be niku nenu chalu ani nuv chepe stage ki ochelaa ninnu chusukuntuu love chestha chinnodaa 🫣.. telusu kadaa nanna mana gurinchi enni fights ochina enni misunderstandings ochina Kalisi solve chesukundam anthe kani separation matram asalu odhuu bujjii pleachuuu nanna 🥺... Nijam gaa natho evaru unna lekuna nuv nannu happy gaa chuchukuntav ane nammakam nak undi nanna 🫂🧿.. chusthuna kadaa ee days anni.. just boyfriend role lonee entha baa natho unnav antee husband role loo inka enthaa prema chupisthav Bujji naku 🥹🫠.. naa prati happiness loo thodu untav naa prati sadness loo thodu untav nak em kakunda chinna pilla ni chusukunatu chusukuntav . Inkem kavali raa bangaram asalu naku inka 😫😚😚..',
    'Apudu chepthunee unta kanii.. I luveeee uhh more than I love myself bavaa 😁💗 ',
  ].join('\n'),
  coupleClosingHeading: 'One Last Secret Note 💌',
  coupleClosingMessage: 'Shall we get married Chinnuu🤌🏻??',
  signatureLine: 'Always yours, with all my heart kannaaa ♡',
};

let publishedAtIso = null;

export function getPublishedContent() {
  return { content: publishedContent, updatedAt: publishedAtIso };
}

export function setPublishedContent(next) {
  publishedContent = next;
  publishedAtIso = new Date().toISOString();
  return publishedAtIso;
}

export function hashPasscode(code, saltHex) {
  const salt = saltHex ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(code, salt, 64).toString('hex');
  return { salt, hash: derived };
}

export function updateActiveCodeHash(newCode) {
  activeCodeHash = hashPasscode(newCode);
}

export function verifyPasscodeConstantTime(code) {
  const candidateHex = crypto.scryptSync(code, activeCodeHash.salt, 64).toString('hex');
  const a = Buffer.from(candidateHex, 'hex');
  const b = Buffer.from(activeCodeHash.hash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function applyHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cache-Control', 'no-store');
}

export function sendJson(res, statusCode, data) {
  applyHeaders(res);
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

export async function readBody(req) {
  if (Buffer.isBuffer(req.body)) {
    try {
      const parsed = JSON.parse(req.body.toString('utf8'));
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }
  if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
    return req.body;
  }
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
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
        resolve(parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

export function extractBearer(req) {
  const header = req.headers.authorization || '';
  if (typeof header !== 'string' || !header.startsWith('Bearer ')) return '';
  return header.slice(7).trim();
}

export function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function issueVisitorToken() {
  const now = Date.now();
  const payload = {
    role: 'visitor',
    iat: now,
    exp: now + SESSION_TTL_MS,
    jti: crypto.randomBytes(12).toString('hex'),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payloadB64).digest('base64url');
  return { token: `${payloadB64}.${sig}`, expiresAt: payload.exp };
}

export function verifyVisitorToken(token) {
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
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (payload.role !== 'visitor' || typeof payload.exp !== 'number' || payload.exp < Date.now()) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

let cachedJwks = null;

export async function verifyOwnerFirebaseToken(token) {
  if (!token || !firebaseProjectId) return null;
  try {
    const { createRemoteJWKSet, jwtVerify } = await import('jose');
    if (!cachedJwks) {
      cachedJwks = createRemoteJWKSet(
        new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')
      );
    }
    const { payload } = await jwtVerify(token, cachedJwks, {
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

export function validateWorldPayload(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return null;
  }
  const validated = {};
  for (const [key, maxLen] of Object.entries(FIELD_LIMITS)) {
    const val = input[key];
    if (typeof val !== 'string') return null;
    if (val.trim().length < 1 || val.length > maxLen) return null;
    validated[key] = val;
  }
  return validated;
}

const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 8;
const attemptsByIp = new Map();

export function checkRateLimit(ip) {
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

export function recordFailedAttempt(ip) {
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

export function clearAttempts(ip) {
  attemptsByIp.delete(ip);
}

import {
  checkRateLimit,
  clearAttempts,
  getClientIp,
  issueVisitorToken,
  readBody,
  recordFailedAttempt,
  sendJson,
  verifyPasscodeConstantTime,
  type VercelRequest,
  type VercelResponse,
} from '../_lib';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const ip = getClientIp(req);
  const rate = checkRateLimit(ip);
  if (!rate.allowed) {
    sendJson(res, 429, {
      error: `Too many tries, my love. Please wait ${Math.max(1, Math.ceil(rate.retryAfterSec / 60))} minute(s) and try again.`,
    });
    return;
  }

  const body = await readBody(req);
  const rawCode = body?.code;
  const submitted =
    typeof rawCode === 'string'
      ? rawCode.trim()
      : typeof rawCode === 'number'
        ? String(rawCode).trim()
        : '';

  if (!submitted || submitted.length > 64) {
    recordFailedAttempt(ip);
    sendJson(res, 401, {
      error: "Oops! That's not our secret code, try again, my love.",
    });
    return;
  }

  const ok = verifyPasscodeConstantTime(submitted);
  if (!ok) {
    recordFailedAttempt(ip);
    sendJson(res, 401, {
      error: "Oops! That's not our secret code, try again, my love.",
    });
    return;
  }

  clearAttempts(ip);
  const session = issueVisitorToken();
  sendJson(res, 200, {
    authenticated: true,
    token: session.token,
    expiresAt: session.expiresAt,
  });
}

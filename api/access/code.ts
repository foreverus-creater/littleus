import {
  extractBearer,
  readBody,
  sendJson,
  updateActiveCodeHash,
  verifyOwnerFirebaseToken,
  type VercelRequest,
  type VercelResponse,
} from '../_lib';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'PUT') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }
  const token = extractBearer(req);
  const owner = await verifyOwnerFirebaseToken(token);
  if (!owner) {
    sendJson(res, 403, { error: 'Only the verified owner can update the secret code.' });
    return;
  }
  const body = await readBody(req);
  const newCode = typeof body?.code === 'string' ? body.code.trim() : '';
  const confirmCode = typeof body?.confirmCode === 'string' ? body.confirmCode.trim() : '';
  if (newCode.length < 4 || newCode.length > 32) {
    sendJson(res, 400, { error: 'Secret code must be between 4 and 32 characters.' });
    return;
  }
  if (newCode !== confirmCode) {
    sendJson(res, 400, { error: 'The two secret codes do not match.' });
    return;
  }
  updateActiveCodeHash(newCode);
  sendJson(res, 200, { ok: true, source: 'claimed' });
}

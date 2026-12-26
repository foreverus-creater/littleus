import {
  extractBearer,
  sendJson,
  verifyVisitorToken,
  type VercelRequest,
  type VercelResponse,
} from '../_lib';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }
  const token = extractBearer(req);
  const payload = verifyVisitorToken(token);
  if (!payload) {
    sendJson(res, 401, { authenticated: false });
    return;
  }
  sendJson(res, 200, {
    authenticated: true,
    role: payload.role,
    expiresAt: payload.exp,
  });
}

import { extractBearer, sendJson, verifyVisitorToken } from '../_lib.js';

export default function handler(req, res) {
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

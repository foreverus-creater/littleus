import { sendJson, type VercelRequest, type VercelResponse } from '../_lib';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }
  sendJson(res, 200, { ok: true });
}

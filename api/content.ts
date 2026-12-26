import {
  extractBearer,
  getPublishedContent,
  readBody,
  sendJson,
  setPublishedContent,
  validateWorldPayload,
  verifyOwnerFirebaseToken,
  verifyVisitorToken,
  type VercelRequest,
  type VercelResponse,
} from './_lib';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    const token = extractBearer(req);
    const visitor = verifyVisitorToken(token);
    if (visitor) {
      sendJson(res, 200, getPublishedContent());
      return;
    }
    const owner = await verifyOwnerFirebaseToken(token);
    if (owner) {
      sendJson(res, 200, getPublishedContent());
      return;
    }
    sendJson(res, 401, { error: 'Please unlock A Little World of Us to read these letters.' });
    return;
  }

  if (req.method === 'PUT') {
    const token = extractBearer(req);
    const owner = await verifyOwnerFirebaseToken(token);
    if (!owner) {
      sendJson(res, 403, { error: 'Only the verified owner can publish content.' });
      return;
    }
    const body = await readBody(req);
    const validated = validateWorldPayload(body?.content);
    if (!validated) {
      sendJson(res, 400, { error: 'Content validation failed. Please check required fields and lengths.' });
      return;
    }
    const updatedAt = setPublishedContent(validated);
    sendJson(res, 200, { ok: true, updatedAt });
    return;
  }

  sendJson(res, 405, { error: 'Method not allowed' });
}

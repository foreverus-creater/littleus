import { getPublishedContent, sendJson, type VercelRequest, type VercelResponse } from '../_lib';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }
  const { content, updatedAt } = getPublishedContent();
  sendJson(res, 200, {
    configured: true,
    source: 'claimed',
    siteTitle: content.siteTitle,
    loginSubtitle: content.loginSubtitle,
    hasPublishedContent: updatedAt !== null,
    updatedAt,
  });
}

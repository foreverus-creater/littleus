import { getPublishedContent, sendJson } from '../_lib.js';

export default function handler(req, res) {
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

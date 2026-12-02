// /api/shopify — the bridge to the headless Shopify engine.
// GET  → connection status
// POST { action: 'seed', offset }            → copy the demo catalog into Shopify (idempotent, in batches)
// POST { action: 'publish', product, images } → create/update one AI-listed product in Shopify
// POST { action: 'checkout', items, via }     → real Shopify checkout URL (draft order invoice)
import { readJson, send, cors } from '../lib/http.js';
import { shopifyEnabled, status, seed, upsertProduct, checkout } from '../lib/shopify.js';

export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return send(res, 204);
  try {
    if (req.method === 'GET') {
      const go = new URL(req.url, 'http://x').searchParams.get('go');
      if (go) {
        // Branded checkout link: /api/shopify?go=<Shopify checkout URL> → 302 to Shopify. Only Shopify hosts are allowed.
        let u; try { u = new URL(go); } catch { return send(res, 400, { error: 'Bad URL' }); }
        const host = (process.env.SHOPIFY_STORE_DOMAIN || '').replace(/^https?:\/\//, '').replace(/\/.*$/, '');
        if (u.protocol !== 'https:' || !(u.hostname === host || u.hostname.endsWith('.myshopify.com') || u.hostname.endsWith('.shopify.com'))) return send(res, 400, { error: 'Not a Shopify checkout URL' });
        return send(res, 302, null, { Location: u.toString(), 'Cache-Control': 'no-store' });
      }
      return send(res, 200, await status(), { 'Cache-Control': 'no-store' });
    }
    if (!shopifyEnabled()) return send(res, 200, { connected: false, error: 'Shopify is not configured on this deployment.' });
    const body = await readJson(req);
    switch (body.action) {
      case 'seed': return send(res, 200, await seed(Number(body.offset) || 0, Math.min(10, Number(body.limit) || 6)));
      case 'publish': {
        const p = body.product || {};
        if (!p.id || !p.name) return send(res, 400, { error: 'product.id and product.name are required' });
        const images = (Array.isArray(body.images) ? body.images : []).slice(0, 3);
        return send(res, 200, { ok: true, ...(await upsertProduct(p, { images })) });
      }
      case 'checkout': return send(res, 200, await checkout(body.items || [], { via: body.via }));
      default: return send(res, 400, { error: 'Unknown action' });
    }
  } catch (e) {
    return send(res, 502, { error: String(e.message || e) });
  }
}

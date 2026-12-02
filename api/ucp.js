// Served at /.well-known/ucp — a simplified, illustrative merchant profile in the spirit of the
// Universal Commerce Protocol (UCP). Not a certified UCP implementation.
import { send, cors, originOf } from '../lib/http.js';

export default function handler(req, res) {
  cors(res);
  const o = originOf(req);
  send(res, 200, {
    _note: 'Illustrative demo profile, simplified from the UCP concept. Not a certified implementation.',
    ucp: { version: '2026-01-11' },
    merchant: { name: 'AI AI captain!', country: 'GR', currency: 'EUR', languages: ['el', 'en', 'it'] },
    capabilities: { discovery: true, checkout: 'merchant_hosted', fulfillment: ['shipping_gr', 'islands_ferry', 'click_and_collect'], discount: false },
    endpoints: { mcp: `${o}/api/mcp`, catalog: `${o}/api/products` },
    payment: { handlers: ['merchant_checkout_page'], agent_payments: 'not_supported_human_confirms' },
    policies: { returns_days: 30, pyrotechnics: 'ground_and_ferry_only' },
  });
}

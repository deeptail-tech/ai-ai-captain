// The store as an MCP server (Streamable HTTP, stateless, JSON responses).
// Add https://<your-app>.vercel.app/api/mcp as a custom connector in Claude (or any MCP client) and shop by chatting.
import { readJson, send, cors, originOf } from '../lib/http.js';
import { STORE_TOOLS, CHECKOUT_TOOL, runTool } from '../lib/tools.js';
import { shopifyEnabled, checkout as shopifyCheckout } from '../lib/shopify.js';
import { loadCatalog } from '../lib/source.js';

const SUPPORTED = ['2025-11-25', '2025-06-18', '2025-03-26'];
const TOOLS = [...STORE_TOOLS, CHECKOUT_TOOL].map((t) => ({
  name: t.name,
  title: t.name.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase()),
  description: t.description,
  inputSchema: t.input_schema,
  annotations: { readOnlyHint: t.name !== 'create_checkout', openWorldHint: false },
}));

const INSTRUCTIONS = 'AI AI captain! is a (fictional) Greek chandlery. Search the catalog, read product details and store guides, then create a checkout link the human buyer confirms on the store. Prices come from the store; never compute totals yourself.';

async function handleRpc(msg, origin) {
  const { id, method, params = {} } = msg || {};
  const ok = (result) => ({ jsonrpc: '2.0', id, result });
  const err = (code, message) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message } });
  if (!msg || msg.jsonrpc !== '2.0' || typeof method !== 'string') return err(-32600, 'Invalid Request');
  const isNotification = id === undefined || id === null;
  switch (method) {
    case 'initialize': {
      const v = SUPPORTED.includes(params.protocolVersion) ? params.protocolVersion : SUPPORTED[1];
      return ok({ protocolVersion: v, capabilities: { tools: { listChanged: false } }, serverInfo: { name: 'ai-ai-captain', title: 'AI AI captain!', version: '1.0.0' }, instructions: INSTRUCTIONS });
    }
    case 'ping': return ok({});
    case 'tools/list': return ok({ tools: TOOLS });
    case 'tools/call': {
      const tool = TOOLS.find((t) => t.name === params.name);
      if (!tool) return err(-32602, `Unknown tool: ${params.name}`);
      let out = runTool(params.name, params.arguments || {}, { origin });
      if (params.name === 'create_checkout' && !out.error && out.lines?.length && shopifyEnabled()) {
        try {
          const sc = await shopifyCheckout(out.lines.map((l) => ({ id: l.id, qty: l.qty })), { via: 'agent' });
          out = { ...out, subtotal: sc.total, currency: sc.currency, checkout_url: `${origin}/api/shopify?go=${encodeURIComponent(sc.checkout_url)}`, order: sc.order, engine: 'shopify', note: 'Secure Shopify checkout. The buyer confirms shipping and payment there. Demo store in test mode: no real charges.' };
        } catch (e) { out = { ...out, engine: 'demo', shopify_error: String(e.message || e) }; }
      }
      return ok({ content: [{ type: 'text', text: JSON.stringify(out, null, 2) }], structuredContent: out, isError: Boolean(out.error) });
    }
    case 'resources/list': return ok({ resources: [] });
    case 'prompts/list': return ok({ prompts: [] });
    default:
      if (isNotification) return null;
      return err(-32601, `Method not found: ${method}`);
  }
}

export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return send(res, 204);
  if (req.method === 'DELETE') return send(res, 200, {});
  if (req.method === 'GET') {
    if ((req.headers.accept || '').includes('text/event-stream')) return send(res, 405, null, { Allow: 'POST' });
    return send(res, 200, { name: 'AI AI captain! MCP server', transport: 'streamable-http (POST JSON-RPC)', endpoint: `${originOf(req)}/api/mcp`, tools: TOOLS.map((t) => t.name) });
  }
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });

  const [body] = await Promise.all([readJson(req), loadCatalog()]);
  const origin = originOf(req);
  const msgs = Array.isArray(body) ? body : [body];
  const replies = (await Promise.all(msgs.map(async (m) => {
    const isNote = m && (m.id === undefined || m.id === null) && m.method;
    const r = await handleRpc(m, origin);
    return isNote ? null : r;
  }))).filter(Boolean);
  if (!replies.length) return send(res, 202);
  const headers = {};
  if (msgs.some((m) => m && m.method === 'initialize')) headers['Mcp-Session-Id'] = 'kalamari-' + Math.random().toString(36).slice(2, 10);
  return send(res, 200, Array.isArray(body) ? replies : replies[0], headers);
}

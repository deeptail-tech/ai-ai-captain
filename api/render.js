// Back office: product photo -> clean 3D-style studio render, via Vercel AI Gateway (image edit).
// Auth: AI_GATEWAY_API_KEY if set, otherwise the project's Vercel OIDC token (no key needed on Vercel).
import { readJson, send, cors } from '../lib/http.js';

const MODEL = process.env.RENDER_MODEL || 'openai/gpt-image-2';

const PROMPT = `Turn the product in this photo into a photorealistic 3D studio product render for an e-commerce hero image.
Keep the product's exact design, shape, proportions, parts, materials and colours. Do not invent, add or remove parts, logos or text.
Show the product only (no paper leaflets, packaging, hands or people), clean and well lit, at a slight three-quarter hero angle,
floating just above a seamless soft gradient background (warm sand to light ocean blue), soft studio lighting, gentle shadow and reflection, crisp detail.`;

export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return send(res, 204);
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  const body = await readJson(req);
  const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(body.image || '');
  if (!m) return send(res, 400, { error: 'Send a JPEG/PNG/WebP data URL as "image".' });

  if (process.env.RENDER_MOCK === '1') return send(res, 200, { mode: 'mock', model: 'mock', image: body.image });

  const token = process.env.AI_GATEWAY_API_KEY || req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN;
  if (!token) return send(res, 200, { mode: 'unavailable', error: 'No AI Gateway credentials (deploy on Vercel or set AI_GATEWAY_API_KEY).' });

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 110000);
  try {
    const fd = new FormData();
    fd.append('model', MODEL);
    fd.append('prompt', PROMPT + (body.hint ? `\nProduct: ${String(body.hint).slice(0, 200)}` : ''));
    fd.append('image', new Blob([Buffer.from(m[2], 'base64')], { type: m[1] }), 'product.' + m[1].split('/')[1]);
    fd.append('size', '1024x1024');
    fd.append('quality', process.env.RENDER_QUALITY || 'medium');
    fd.append('n', '1');
    const r = await fetch('https://ai-gateway.vercel.sh/v1/images/edits', {
      method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd, signal: ctrl.signal,
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`${r.status} ${data?.error?.message || JSON.stringify(data).slice(0, 200)}`);
    const item = data?.data?.[0] || {};
    const image = item.b64_json ? `data:image/png;base64,${item.b64_json}` : item.url;
    if (!image) throw new Error('No image returned');
    return send(res, 200, { mode: 'live', model: MODEL, image });
  } catch (e) {
    return send(res, 200, { mode: 'error', error: String(e.message || e).slice(0, 300) });
  } finally {
    clearTimeout(timer);
  }
}

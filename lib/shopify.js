// Shopify as the headless commerce engine behind AI AI captain!.
// Our app owns the experience (agentic search, AI back office, MCP). Shopify owns products, inventory, orders and payments.
// Auth: a Dev Dashboard app + the client credentials grant (the token is fetched server-side and cached; secrets stay in env vars).
import { PRODUCTS, CATEGORIES } from './catalog.js';

const SEED = PRODUCTS.slice(); // the built-in catalog, snapshotted before lib/source.js swaps in Shopify's list

const DOMAIN = () => (process.env.SHOPIFY_STORE_DOMAIN || '').replace(/^https?:\/\//, '').replace(/\/.*$/, '');
const VERSION = process.env.SHOPIFY_API_VERSION || '2026-10';
export const shopifyEnabled = () => Boolean(DOMAIN() && process.env.SHOPIFY_CLIENT_ID && process.env.SHOPIFY_CLIENT_SECRET);

let TOKEN = null; // { value, exp }
async function token() {
  if (TOKEN && TOKEN.exp > Date.now() + 60_000) return TOKEN.value;
  const r = await fetch(`https://${DOMAIN()}/admin/oauth/access_token`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' },
    body: new URLSearchParams({ grant_type: 'client_credentials', client_id: process.env.SHOPIFY_CLIENT_ID, client_secret: process.env.SHOPIFY_CLIENT_SECRET }),
  });
  const text = await r.text();
  let d; try { d = JSON.parse(text); } catch { d = {}; }
  if (!r.ok || !d.access_token) throw new Error(`Shopify token request failed (${r.status}): ${(d.error_description || d.error || text).toString().slice(0, 200)}`);
  TOKEN = { value: d.access_token, exp: Date.now() + (Number(d.expires_in) || 3600) * 1000, scope: d.scope };
  return TOKEN.value;
}

export async function gql(query, variables = {}) {
  const r = await fetch(`https://${DOMAIN()}/admin/api/${VERSION}/graphql.json`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'X-Shopify-Access-Token': await token() },
    body: JSON.stringify({ query, variables }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || d.errors) throw new Error(`Shopify API error (${r.status}): ${JSON.stringify(d.errors || d).slice(0, 300)}`);
  return d.data;
}

const userErr = (o) => { const e = o?.userErrors || []; if (e.length) throw new Error(e.map((x) => `${(x.field || []).join('.')}: ${x.message}`).join('; ')); };
const storeHandle = () => DOMAIN().replace(/\.myshopify\.com$/, '');
const adminUrl = (gid) => `https://admin.shopify.com/store/${storeHandle()}/products/${String(gid).split('/').pop()}`;
const escHtml = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export async function status() {
  if (!shopifyEnabled()) return { connected: false };
  const d = await gql(`{ shop { name myshopifyDomain currencyCode } productsCount { count } }`);
  return { connected: true, shop: d.shop.name, domain: d.shop.myshopifyDomain, currency: d.shop.currencyCode, products: d.productsCount?.count ?? null, scope: TOKEN?.scope, admin: `https://admin.shopify.com/store/${storeHandle()}` };
}

let LOCATION = null;
async function locationId() {
  if (LOCATION) return LOCATION;
  const d = await gql(`{ locations(first: 1) { nodes { id } } }`);
  LOCATION = d.locations.nodes[0]?.id;
  if (!LOCATION) throw new Error('No Shopify location found');
  return LOCATION;
}

// Upload a data-URL image to Shopify's staged storage, return a resourceUrl productSet can use.
async function stageImage(dataUrl, filename) {
  const m = /^data:(image\/[a-z+.-]+);base64,(.+)$/i.exec(dataUrl || '');
  if (!m) return /^https?:\/\//.test(dataUrl || '') ? dataUrl : null;
  const mime = m[1]; const buf = Buffer.from(m[2], 'base64');
  const ext = mime.split('/')[1].replace('jpeg', 'jpg').replace(/\+.*/, '');
  const d = await gql(`mutation($input: [StagedUploadInput!]!) { stagedUploadsCreate(input: $input) { stagedTargets { url resourceUrl parameters { name value } } userErrors { field message } } }`,
    { input: [{ resource: 'IMAGE', filename: `${filename}.${ext}`, mimeType: mime, httpMethod: 'POST', fileSize: String(buf.length) }] });
  userErr(d.stagedUploadsCreate);
  const t = d.stagedUploadsCreate.stagedTargets[0];
  const form = new FormData();
  t.parameters.forEach((p) => form.append(p.name, p.value));
  form.append('file', new Blob([buf], { type: mime }), `${filename}.${ext}`);
  const up = await fetch(t.url, { method: 'POST', body: form });
  if (!up.ok) throw new Error(`Image upload failed (${up.status})`);
  return t.resourceUrl;
}

const PRODUCT_SET = `mutation($input: ProductSetInput!, $identifier: ProductSetIdentifiers) {
  productSet(synchronous: true, input: $input, identifier: $identifier) {
    product { id handle title variants(first: 1) { nodes { id price } } }
    userErrors { field message code }
  } }`;

// Create or update one product (upsert by handle = our product id).
export async function upsertProduct(p, { images = [] } = {}) {
  const cat = CATEGORIES.find((c) => c.id === p.category);
  const specs = Object.entries(p.specs || {});
  const descriptionHtml = `<p>${escHtml(p.short || '')}</p>${p.description ? `<p>${escHtml(p.description)}</p>` : ''}` +
    (specs.length ? `<table>${specs.map(([k, v]) => `<tr><th>${escHtml(k)}</th><td>${escHtml(v)}</td></tr>`).join('')}</table>` : '');
  const files = [];
  for (const [i, img] of images.entries()) {
    const src = await stageImage(img.src, `${p.id}-${i}`);
    if (src) files.push({ originalSource: src, contentType: 'IMAGE', alt: img.alt || p.name });
  }
  const metafields = [
    p.name_el && { namespace: 'kalamari', key: 'name_el', type: 'single_line_text_field', value: p.name_el },
    p.name_it && { namespace: 'kalamari', key: 'name_it', type: 'single_line_text_field', value: p.name_it },
    p.description_el && { namespace: 'kalamari', key: 'description_el', type: 'multi_line_text_field', value: p.description_el },
    p.description_it && { namespace: 'kalamari', key: 'description_it', type: 'multi_line_text_field', value: p.description_it },
    specs.length && { namespace: 'kalamari', key: 'specs', type: 'json', value: JSON.stringify(p.specs) },
  ].filter(Boolean);
  const input = {
    title: p.name, handle: p.id, vendor: p.brand || 'AI AI captain!', productType: cat?.name || p.category || '',
    status: 'ACTIVE', descriptionHtml, tags: [...new Set([...(p.tags || []), 'captain-kalamari', ...(p.isNew ? ['ai-listed'] : [])])],
    seo: p.seo_title ? { title: p.seo_title, description: p.seo_description || '' } : undefined,
    productOptions: [{ name: 'Title', values: [{ name: 'Default Title' }] }],
    variants: [{
      optionValues: [{ optionName: 'Title', name: 'Default Title' }],
      price: Number(p.price || 0).toFixed(2),
      compareAtPrice: p.compare_at ? Number(p.compare_at).toFixed(2) : null,
      sku: p.sku || undefined,
      inventoryItem: { tracked: true },
      inventoryQuantities: [{ locationId: await locationId(), name: 'available', quantity: Math.max(0, Number(p.stock) || 0) }],
    }],
    metafields,
  };
  if (files.length) input.files = files;
  const d = await gql(PRODUCT_SET, { input, identifier: { handle: p.id } });
  userErr(d.productSet);
  const prod = d.productSet.product;
  return { id: prod.id, handle: prod.handle, variant: prod.variants.nodes[0]?.id, admin_url: adminUrl(prod.id) };
}

export async function seed(offset = 0, limit = 6) {
  const batch = SEED.slice(offset, offset + limit);
  const done = [];
  for (const p of batch) { try { done.push({ id: p.id, ok: true, ...(await upsertProduct(p)) }); } catch (e) { done.push({ id: p.id, ok: false, error: e.message }); } }
  const next = offset + limit < SEED.length ? offset + limit : null;
  return { done, next, total: SEED.length };
}

// Real Shopify checkout: a draft order whose invoice URL is Shopify's hosted checkout. Prices come from Shopify.
export async function checkout(items = [], { via = 'web' } = {}) {
  const want = items.filter((i) => i && i.id).map((i) => ({ id: String(i.id), qty: Math.max(1, Math.min(99, parseInt(i.qty, 10) || 1)) }));
  if (!want.length) throw new Error('Cart is empty');
  const q = want.map((i) => `handle:${JSON.stringify(i.id)}`).join(' OR ');
  const d = await gql(`query($q: String!) { products(first: 50, query: $q) { nodes { handle variants(first: 1) { nodes { id } } } } }`, { q });
  const byHandle = Object.fromEntries(d.products.nodes.map((n) => [n.handle, n.variants.nodes[0]?.id]));
  const missing = want.filter((i) => !byHandle[i.id]).map((i) => i.id);
  const lineItems = want.filter((i) => byHandle[i.id]).map((i) => ({ variantId: byHandle[i.id], quantity: i.qty }));
  if (!lineItems.length) throw new Error(`None of these products are in Shopify yet: ${missing.join(', ')}`);
  const r = await gql(`mutation($input: DraftOrderInput!) { draftOrderCreate(input: $input) { draftOrder { id name invoiceUrl totalPriceSet { shopMoney { amount currencyCode } } } userErrors { field message } } }`,
    { input: { lineItems, tags: ['captain-kalamari', via === 'agent' ? 'via-agent' : 'via-web'], note: via === 'agent' ? 'Cart built by an AI agent via MCP. Buyer reviews and pays.' : 'AI AI captain! web checkout.' } });
  userErr(r.draftOrderCreate);
  const o = r.draftOrderCreate.draftOrder;
  return { checkout_url: o.invoiceUrl, order: o.name, total: Number(o.totalPriceSet.shopMoney.amount), currency: o.totalPriceSet.shopMoney.currencyCode, missing, engine: 'shopify' };
}

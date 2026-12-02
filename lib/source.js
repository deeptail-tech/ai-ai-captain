// Where the store's products come from. With Shopify connected, Shopify is the source of truth
// (products, prices, stock, images); the built-in catalog is the fallback if Shopify can't be reached.
import { PRODUCTS, CATEGORIES } from './catalog.js';
import { shopifyEnabled, gql } from './shopify.js';

// The built-in catalog, snapshotted before any swap. The live list is PRODUCTS itself, updated in place,
// so every helper in catalog.js (search, pricing, tools, MCP) uses Shopify's data without other changes.
const BUILTIN_LIST = PRODUCTS.slice();
function setBaseProducts(list) { const next = Array.isArray(list) && list.length ? list : BUILTIN_LIST; PRODUCTS.splice(0, PRODUCTS.length, ...next); }

const TTL = 30_000;
let CACHE = { at: 0, list: null, source: 'catalog', error: null };
const CAT_EMOJI = { safety: '🛟', navigation: '🧭', power: '⚡', maintenance: '🧽', fun: '🏄' };
const BUILTIN = Object.fromEntries(BUILTIN_LIST.map((p) => [p.id, p]));
const ORDER = Object.fromEntries(BUILTIN_LIST.map((p, i) => [p.id, i]));

const QUERY = `query($cursor: String) {
  products(first: 100, after: $cursor, query: "tag:captain-kalamari AND status:active", sortKey: CREATED_AT, reverse: true) {
    pageInfo { hasNextPage endCursor }
    nodes {
      id handle title vendor productType tags descriptionHtml
      media(first: 3) { nodes { ... on MediaImage { image { url altText } } } }
      variants(first: 1) { nodes { price compareAtPrice sku inventoryQuantity } }
      metafields(namespace: "kalamari", first: 10) { nodes { key value } }
    }
  } }`;

const unhtml = (s) => String(s || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();

export function toProduct(n) {
  const builtin = BUILTIN[n.handle];
  const mf = Object.fromEntries((n.metafields?.nodes || []).map((m) => [m.key, m.value]));
  const v = n.variants?.nodes?.[0] || {};
  const cat = CATEGORIES.find((c) => c.name === n.productType || c.id === n.productType) || CATEGORIES.find((c) => (n.tags || []).includes(c.id));
  const paras = [...String(n.descriptionHtml || '').matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => unhtml(m[1])).filter(Boolean);
  let specs = builtin?.specs || {};
  try { if (mf.specs) specs = JSON.parse(mf.specs); } catch {}
  const imgs = (n.media?.nodes || []).map((m) => m.image).filter(Boolean);
  const render = imgs.find((i) => /^studio render/i.test(i.altText || ''));
  const photo = imgs.find((i) => i !== render);
  const tags = (n.tags || []).filter((t) => t !== 'captain-kalamari' && t !== 'ai-listed');
  const p = {
    id: n.handle, sku: v.sku || builtin?.sku || '', category: cat?.id || builtin?.category || 'fun', brand: n.vendor || builtin?.brand || '',
    name: n.title, name_el: mf.name_el || builtin?.name_el || '',
    price: Number(v.price) || 0, compare_at: v.compareAtPrice ? Number(v.compareAtPrice) : null,
    stock: Number.isFinite(v.inventoryQuantity) ? v.inventoryQuantity : (builtin?.stock ?? 0),
    emoji: builtin?.emoji || CAT_EMOJI[cat?.id] || '📦',
    short: paras[0] || unhtml(n.descriptionHtml).slice(0, 160) || builtin?.short || '',
    description: paras[1] || builtin?.description || undefined,
    specs, tags: tags.length ? tags : builtin?.tags || [],
    isNew: (n.tags || []).includes('ai-listed') || undefined,
  };
  if (n.id) p.shopify_admin = `https://admin.shopify.com/store/${(process.env.SHOPIFY_STORE_DOMAIN || '').replace(/^https?:\/\//, '').replace(/\.myshopify\.com.*$/, '')}/products/${String(n.id).split('/').pop()}`;
  if (render) { p.image = render.url; p.imageAI = true; if (photo) p.photo = photo.url; }
  else if (photo) { p.image = photo.url; p.imageAI = false; }
  return p;
}

export async function loadCatalog({ force = false } = {}) {
  if (!shopifyEnabled()) { setBaseProducts(BUILTIN_LIST); return { products: PRODUCTS, source: 'catalog' }; }
  if (!force && CACHE.list && Date.now() - CACHE.at < TTL) { setBaseProducts(CACHE.list); return { products: PRODUCTS, source: CACHE.source }; }
  try {
    const out = []; let cursor = null;
    for (let page = 0; page < 5; page++) {
      const d = await gql(QUERY, { cursor });
      out.push(...d.products.nodes.map(toProduct));
      if (!d.products.pageInfo.hasNextPage) break;
      cursor = d.products.pageInfo.endCursor;
    }
    // Keep the shop's curated order: products added in Shopify or by the AI back office first
    // (newest first, as Shopify returns them), then the catalog in its own order.
    const rank = (p) => (p.id in ORDER ? ORDER[p.id] : -1);
    out.sort((a, b) => rank(a) - rank(b));
    CACHE = { at: Date.now(), list: out, source: 'shopify', error: null };
  } catch (e) {
    // Keep serving the last good list (or the built-in catalog) if Shopify is unreachable.
    CACHE = { at: Date.now() - TTL + 5_000, list: CACHE.list || BUILTIN_LIST, source: CACHE.list && CACHE.source === 'shopify' ? 'shopify (stale)' : 'catalog (fallback)', error: String(e.message || e) };
  }
  setBaseProducts(CACHE.list);
  return { products: PRODUCTS, source: CACHE.source, error: CACHE.error };
}

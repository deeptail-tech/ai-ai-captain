import { send, cors } from '../lib/http.js';
import { CATEGORIES } from '../lib/catalog.js';
import { loadCatalog } from '../lib/source.js';

export default async function handler(req, res) {
  cors(res);
  const { products, source, error } = await loadCatalog();
  send(res, 200, { categories: CATEGORIES, products, source, ...(error ? { warning: error } : {}) }, { 'Cache-Control': 'public, max-age=0, s-maxage=15, stale-while-revalidate=60' });
}

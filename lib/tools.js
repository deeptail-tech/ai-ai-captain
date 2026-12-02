// One set of store tools, shared by the shop assistant (Captain Kalamari) and the MCP server for outside agents.
import { CATEGORIES, GUIDES, searchProducts, findProduct, priceCart } from './catalog.js';

export const STORE_TOOLS = [
  {
    name: 'search_products',
    description: 'Search the AI AI captain! catalog. Returns matching products with id, name, brand, live price (EUR) and stock. Use English keywords where possible (e.g. "lifejacket", "handheld vhf", "flares").',
    input_schema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Keywords, e.g. "floating handheld vhf"' },
        category: { type: 'string', enum: CATEGORIES.map((c) => c.id), description: 'Optional category filter' },
        max_price: { type: 'number', description: 'Optional max unit price in EUR' },
        in_stock_only: { type: 'boolean' },
      },
      required: ['query'],
    },
  },
  {
    name: 'get_product',
    description: 'Get full details and specs for one product by id.',
    input_schema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] },
  },
  {
    name: 'get_store_guide',
    description: 'Read a store guide. Topics: safety-requirements, shipping, returns, about.',
    input_schema: { type: 'object', properties: { topic: { type: 'string', enum: Object.keys(GUIDES) } }, required: ['topic'] },
  },
];

export const PROPOSE_CART_TOOL = {
  name: 'propose_cart',
  description: 'Propose a cart/bundle to the shopper. The store computes prices and totals from its own data — never state a total yourself, the UI shows it. Use product ids from search results only.',
  input_schema: {
    type: 'object',
    properties: {
      title: { type: 'string', description: 'Short bundle name, e.g. "Cyclades RIB safety bundle"' },
      items: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, qty: { type: 'integer', minimum: 1 } }, required: ['id', 'qty'] } },
    },
    required: ['title', 'items'],
  },
};

export const CHECKOUT_TOOL = {
  name: 'create_checkout',
  description: 'Create a checkout link for a list of items. The store prices the cart from its own data and returns a URL where the human buyer reviews and pays. Agents never pay directly.',
  input_schema: {
    type: 'object',
    properties: { items: PROPOSE_CART_TOOL.input_schema.properties.items },
    required: ['items'],
  },
};

export function runTool(name, input = {}, { extra = [], origin = '' } = {}) {
  switch (name) {
    case 'search_products':
      return { results: searchProducts(input, extra) };
    case 'get_product': {
      const p = findProduct(input.id, extra);
      if (!p) return { error: `No product with id "${input.id}"` };
      const { emoji, ...rest } = p;
      return { product: { ...rest, in_stock: p.stock > 0, url: `${origin}/#p/${p.id}` } };
    }
    case 'get_store_guide': {
      const g = GUIDES[input.topic];
      return g ? { guide: g } : { error: 'Unknown topic' };
    }
    case 'propose_cart':
      return { proposal: { title: input.title || 'Suggested bundle', ...priceCart(input.items || [], extra) } };
    case 'create_checkout': {
      const priced = priceCart(input.items || [], extra);
      const cartParam = priced.lines.map((l) => `${l.id}:${l.qty}`).join(',');
      return { ...priced, checkout_url: `${origin}/?cart=${encodeURIComponent(cartParam)}&via=agent#checkout`, note: 'The buyer confirms shipping and payment on the merchant page. Demo store: no real orders.' };
    }
    default:
      return { error: `Unknown tool ${name}` };
  }
}

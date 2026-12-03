// Captain Kalamari — the shop assistant. Live with Claude when ANTHROPIC_API_KEY is set, scripted otherwise.
import { readJson, send, cors, originOf } from '../lib/http.js';
import { callClaude, hasKey, MODEL } from '../lib/anthropic.js';
import { STORE_TOOLS, PROPOSE_CART_TOOL, runTool } from '../lib/tools.js';
import { searchProducts, priceCart, GUIDES } from '../lib/catalog.js';
import { loadCatalog } from '../lib/source.js';

const SHOW_TOOL = {
  name: 'show_products',
  description: 'Display product cards in the chat for these product ids (max 4). Use when recommending specific items.',
  input_schema: { type: 'object', properties: { ids: { type: 'array', items: { type: 'string' }, maxItems: 4 } }, required: ['ids'] },
};

const SYSTEM = `You are Captain Kalamari 🦑, the AI shopping assistant of AI AI captain!, a (fictional) Greek chandlery.
Personality: a cheerful, slightly cheeky squid who knows boats. Light humour, one squid joke at most, never at the customer's expense. Be concise: 2–5 short sentences or a tight list. Plain text only — no markdown, no asterisks or headings; use "• " for list items.
Rules:
- You are an AI. If asked, say so plainly.
- Only recommend products you found with search_products/get_product. Never invent products, specs, stock or prices.
- Never state totals or do price arithmetic. To suggest several items, call propose_cart; the store computes the total and shows it.
- When recommending specific products, call show_products (or propose_cart for bundles).
- For legal/mandatory equipment questions, read get_store_guide("safety-requirements"), give practical guidance, and say the binding list comes from the Hellenic Coast Guard / port authority for their boat. Never claim something is legally sufficient.
- Mention out-of-stock items only to offer an alternative.
- Answer in the language the customer writes in (Greek, English, Italian…).
- If the customer asks something unrelated to boating or the store, answer briefly and steer back.`;

function sanitizeExtra(extra) {
  if (!Array.isArray(extra)) return [];
  return extra.slice(0, 10).filter((p) => p && p.id && p.name && typeof p.price === 'number').map((p) => ({
    id: String(p.id).slice(0, 60), sku: p.sku || 'NEW', category: p.category || 'safety', brand: String(p.brand || 'Unknown').slice(0, 60),
    name: String(p.name).slice(0, 120), name_el: String(p.name_el || p.name).slice(0, 120), price: p.price, compare_at: p.compare_at || null,
    stock: Number.isFinite(p.stock) ? p.stock : 5, emoji: p.emoji || '✨', short: String(p.short || '').slice(0, 300),
    specs: typeof p.specs === 'object' && p.specs ? p.specs : {}, tags: Array.isArray(p.tags) ? p.tags.slice(0, 12) : [],
  }));
}

export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return send(res, 204);
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  const [body] = await Promise.all([readJson(req), loadCatalog()]);
  const history = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
  if (!history.length || history[history.length - 1].role !== 'user') return send(res, 400, { error: 'Last message must be from the user' });
  const extra = sanitizeExtra(body.extraProducts);
  const origin = originOf(req);

  if (hasKey()) {
    try {
      return send(res, 200, await liveChat(history, extra, origin));
    } catch (e) {
      const fallback = scriptedChat(history, extra);
      fallback.warning = `Live AI unavailable (${e.message.slice(0, 120)}). Switched to scripted mode.`;
      return send(res, 200, fallback);
    }
  }
  return send(res, 200, scriptedChat(history, extra));
}

async function liveChat(history, extra, origin) {
  const tools = [...STORE_TOOLS, PROPOSE_CART_TOOL, SHOW_TOOL];
  const messages = [...history];
  const trace = [];
  let proposal = null;
  let showIds = [];
  const usage = { calls: 0, input_tokens: 0, output_tokens: 0, cache_read_input_tokens: 0 };
  for (let i = 0; i < 7; i++) {
    const r = await callClaude({ system: SYSTEM, messages, tools, max_tokens: 1000 });
    usage.calls++; for (const k of ['input_tokens', 'output_tokens', 'cache_read_input_tokens']) usage[k] += r.usage?.[k] || 0;
    const toolUses = r.content.filter((b) => b.type === 'tool_use');
    if (r.stop_reason !== 'tool_use' || !toolUses.length) {
      const reply = r.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
      return { mode: 'live', model: MODEL, reply, proposal, products: cards(showIds, extra), trace, usage };
    }
    messages.push({ role: 'assistant', content: r.content });
    const results = [];
    for (const tu of toolUses) {
      let out;
      if (tu.name === 'show_products') {
        showIds = [...new Set([...showIds, ...(tu.input.ids || [])])].slice(0, 4);
        out = { shown: showIds };
      } else {
        out = runTool(tu.name, tu.input, { extra, origin });
        if (tu.name === 'propose_cart') proposal = out.proposal;
      }
      trace.push({ tool: tu.name, input: tu.input, output: brief(out) });
      results.push({ type: 'tool_result', tool_use_id: tu.id, content: JSON.stringify(out) });
    }
    messages.push({ role: 'user', content: results });
  }
  return { mode: 'live', model: MODEL, reply: 'Ink-credible — I got a bit tangled in my own tentacles there. Could you rephrase?', proposal, products: cards(showIds, extra), trace };
}

function cards(ids, extra) {
  return ids.map((id) => runTool('get_product', { id }, { extra }).product).filter(Boolean)
    .map((p) => ({ id: p.id, name: p.name, brand: p.brand, price: p.price, compare_at: p.compare_at, stock: p.stock, short: p.short }));
}

function brief(out) {
  const s = JSON.stringify(out);
  return s.length > 600 ? s.slice(0, 600) + '…' : s;
}

// ---------------- Scripted mode (no API key / no Wi-Fi on stage) ----------------
const isGreek = (s) => /[Ͱ-Ͽ]/.test(s);
const isItalian = (s) => /\b(ciao|vorrei|quanto|barca|salvagente|cerco|grazie)\b/i.test(s);

export function scriptedChat(history, extra = []) {
  const q = history[history.length - 1].content;
  const ql = q.toLowerCase();
  const el = isGreek(q);
  const trace = [];
  const t = (tool, input, output) => trace.push({ tool, input, output: brief(output) });

  // 1) Hero scenario: safety for a trip (RIB / Cyclades / islands / mandatory kit)
  if (/(safety|cyclades|\brib\b|mandatory|required|need.*kit|κυκλάδ|ασφάλ|υποχρεωτ|φουσκωτ|σωσίβ|sicurezza|dotazion)/i.test(q)) {
    const guide = GUIDES['safety-requirements'];
    t('get_store_guide', { topic: 'safety-requirements' }, { guide: { title: guide.title } });
    t('search_products', { query: 'lifejacket crew pack' }, { results: searchProducts({ query: 'lifejacket crew pack', limit: 3 }) });
    t('search_products', { query: 'flares offshore' }, { results: searchProducts({ query: 'flares offshore', limit: 2 }) });
    t('search_products', { query: 'handheld vhf floating', max_price: 200 }, { results: searchProducts({ query: 'handheld vhf floating', max_price: 200, limit: 2 }) });
    const items = [
      { id: 'airbag-smart-150-x4', qty: 1 }, { id: 'flares-50nm', qty: 1 }, { id: 'sh-hx210e', qty: 1 },
      { id: 'ring-buoy-compact', qty: 1 }, { id: 'extinguisher-1kg', qty: 1 }, { id: 'first-aid-small', qty: 1 },
      { id: 'radar-reflector', qty: 1 }, { id: 'gas-horn', qty: 1 }, { id: 'bailer', qty: 1 },
    ];
    const proposal = { title: el ? 'Πακέτο ασφαλείας RIB για Κυκλάδες' : 'Cyclades RIB safety bundle', ...priceCart(items, extra) };
    t('propose_cart', { title: proposal.title, items }, { subtotal: proposal.subtotal, lines: proposal.lines.length });
    const reply = el
      ? `Καλή επιλογή προορισμού! 🦑 Για RIB στις Κυκλάδες τον Αύγουστο, να υπολογίζεις διαδρομές ανοιχτής θάλασσας πάνω από 6 ν.μ. και μελτέμι, οπότε σχεδίασε για τη μεγαλύτερη ζώνη απόστασης. Σου έφτιαξα ένα πακέτο: 4 αυτόματα σωσίβια με φως, φωτοβολίδες έως 50 ν.μ., φορητό VHF που επιπλέει, κυκλικό σωσίβιο, πυροσβεστήρα, φαρμακείο, ανακλαστήρα ραντάρ (λόγω ταχυπλόων), κόρνα και σέσουλα. Τη δεσμευτική λίστα για το σκάφος σου την ορίζει το Λιμενικό — επιβεβαίωσέ τη πριν φύγεις. Προαιρετικά: PLB για τον κυβερνήτη.`
      : `Great choice — just bring sunscreen and respect the meltemi. 🦑 For a RIB hopping the Cyclades in August, plan for open-sea legs over 6 nm, so I'd kit you for the longer distance band. Here's a bundle: a 4-pack of auto lifejackets with lights, offshore flares (≤50 nm), a floating handheld VHF, ring buoy, extinguisher, first aid, a radar reflector (the fast ferries will thank you), horn and bailer. The binding list for your boat comes from the Hellenic Coast Guard, so double-check it before you go. Strongly recommended extra: a PLB on the skipper's lifejacket.`;
    return { mode: 'scripted', reply, proposal, products: [], trace };
  }

  // 2) Shipping / islands / returns
  if (/(ship|deliver|island|ferry|return|αποστολ|παράδοσ|επιστροφ|spedizion|reso)/i.test(q)) {
    const topic = /(return|επιστροφ|reso)/i.test(q) ? 'returns' : 'shipping';
    const g = GUIDES[topic];
    t('get_store_guide', { topic }, { guide: { title: g.title } });
    const reply = topic === 'shipping'
      ? (el ? 'Αθήνα 1–2 εργάσιμες, νησιά 2–5 (ανάλογα με το πλοίο). Δωρεάν αποστολή άνω των €150 στην ηπειρωτική χώρα, +€6 για νησιά. Οι φωτοβολίδες ταξιδεύουν μόνο οδικώς/ακτοπλοϊκώς — ποτέ αεροπορικώς. 🦑'
            : 'Athens in 1–2 working days, islands in 2–5 (ferry permitting). Free shipping over €150 on the mainland, +€6 for islands. Flares travel by road and ferry only — never by air, they get nervous. 🦑')
      : (el ? '30 ημέρες για αχρησιμοποίητα προϊόντα. Τα φουσκωτά σωσίβια επιστρέφονται μόνο αν η σφραγίδα ενεργοποίησης είναι άθικτη. Οι φωτοβολίδες δεν επιστρέφονται.'
            : '30 days for unused items. Inflatable lifejackets only if the activation seal is intact. Flares can’t be returned — once they’re out, they’re out.');
    return { mode: 'scripted', reply, proposal: null, products: [], trace };
  }

  // 3) Generic product search
  const results = searchProducts({ query: q, limit: 3 }, extra);
  t('search_products', { query: q }, { results });
  if (!results.length) {
    return { mode: 'scripted', reply: el ? 'Δεν βρήκα κάτι σχετικό στον κατάλογο — δοκίμασε π.χ. «σωσίβιο», «VHF» ή «φωτοβολίδες». 🦑' : 'I searched all eight tentacles’ worth of catalog and found nothing for that. Try “lifejacket”, “VHF” or “flares”. 🦑', proposal: null, products: [], trace };
  }
  const reply = el
    ? `Βρήκα ${results.length} επιλογές. Η αγαπημένη μου: ${results[0].name}.`
    : isItalian(q)
      ? `Ho trovato ${results.length} opzioni. Il mio preferito: ${results[0].name} di ${results[0].brand}.`
      : `Found ${results.length} good options. My pick: the ${results[0].name} from ${results[0].brand}${results[0].in_stock ? '' : ' (out of stock — see the alternatives)'}.`;
  return { mode: 'scripted', reply, proposal: null, products: results.slice(0, 3), trace };
}

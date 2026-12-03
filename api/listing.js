// Back office: photo -> complete product listing in EL / EN / IT.
import { readJson, send, cors } from '../lib/http.js';
import { callClaude, hasKey, MODEL } from '../lib/anthropic.js';
import { CATEGORIES } from '../lib/catalog.js';

const LISTING_TOOL = {
  name: 'publish_listing',
  description: 'Return the draft product listing for the merchant to review.',
  input_schema: {
    type: 'object',
    properties: {
      category: { type: 'string', enum: CATEGORIES.map((c) => c.id) },
      brand: { type: 'string', description: 'Brand if visible on the product, otherwise "Unknown"' },
      emoji: { type: 'string', description: 'One emoji representing the product' },
      name_en: { type: 'string' }, name_el: { type: 'string' }, name_it: { type: 'string' },
      short_en: { type: 'string', description: 'One witty-but-useful sentence, max 20 words' },
      description_en: { type: 'string', description: '60–90 words' },
      description_el: { type: 'string', description: 'Natural Greek, 60–90 words' },
      description_it: { type: 'string', description: 'Natural Italian, 60–90 words' },
      specs: {
        type: 'array',
        items: { type: 'object', properties: { label: { type: 'string' }, value: { type: 'string' }, source: { type: 'string', enum: ['visible', 'inferred'] } }, required: ['label', 'value', 'source'] },
      },
      tags: { type: 'array', items: { type: 'string' } },
      seo_title: { type: 'string', description: 'Max 60 chars' },
      seo_description: { type: 'string', description: 'Max 155 chars' },
      alt_text: { type: 'string', description: 'Accessible image description' },
      price_suggestion_eur: { type: 'object', properties: { low: { type: 'number' }, high: { type: 'number' }, rationale: { type: 'string' } }, required: ['low', 'high', 'rationale'] },
      questions_for_owner: { type: 'array', items: { type: 'string' }, description: 'What you could NOT determine from the photo and the merchant must confirm (sizes, certifications, compatibility…)' },
      confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
    },
    required: ['category', 'brand', 'emoji', 'name_en', 'name_el', 'name_it', 'short_en', 'description_en', 'description_el', 'description_it', 'specs', 'tags', 'seo_title', 'seo_description', 'alt_text', 'price_suggestion_eur', 'questions_for_owner', 'confidence'],
  },
};

const SYSTEM = `You write product listings for AI AI captain!, a fun (fictional) Greek chandlery. Tone: clear, practical, a little playful.
Look carefully at the photo. Only put specs you can see (source "visible") or safely infer (source "inferred"). Never invent certifications, ratings or measurements — ask for them in questions_for_owner instead.
If the photo is not a boating product, still write a playful listing as if the store sold it, and set confidence "low".
Read any visible labels, manuals or leaflets in the photo and use them for specs (mark those "visible").
Always answer by calling the publish_listing tool exactly once. Do not reply with plain text.`;

export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return send(res, 204);
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  const body = await readJson(req);
  const m = /^data:(image\/(?:jpeg|png|webp|gif));base64,(.+)$/.exec(body.image || '');
  const hint = String(body.hint || '').slice(0, 300);

  if (!m || !hasKey()) {
    return send(res, 200, { mode: 'scripted', listing: SAMPLE, ...(m ? {} : { note: 'No image received — showing the sample listing.' }) });
  }
  try {
    const started = Date.now();
    const ask = (timeoutMs) => callClaude({
      system: SYSTEM,
      max_tokens: 8000, // three languages + specs: 2000 was cutting real-photo listings short
      timeoutMs,
      tools: [LISTING_TOOL],
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: m[1], data: m[2] } },
          { type: 'text', text: `Create the listing for this product.${hint ? ` Merchant note: ${hint}` : ''}` },
        ],
      }],
    });
    const extract = (r) => {
      const tu = r.content.find((b) => b.type === 'tool_use');
      if (tu?.input && r.stop_reason !== 'max_tokens') return tu.input;
      const txt = r.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
      try { return JSON.parse(txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1)); } catch { return null; }
    };
    let last = await ask(95000);
    let listing = extract(last);
    // One retry if the first answer was unusable and there is still time in the 60 s function budget.
    if (!listing && Date.now() - started < 35000) { last = await ask(75000); listing = extract(last); }
    if (!listing) { console.error('listing failed', last.stop_reason, JSON.stringify(last.content).slice(0, 500)); throw new Error(`No listing returned, stop: ${last.stop_reason}`); }
    return send(res, 200, { mode: 'live', model: MODEL, usage: last.usage, listing: { ...SAMPLE_SHAPE, ...listing } });
  } catch (e) {
    return send(res, 200, { mode: 'scripted', listing: SAMPLE, warning: `Live AI unavailable (${e.message.slice(0, 120)}). Showing the sample listing.` });
  }
}

const SAMPLE_SHAPE = { specs: [], tags: [], questions_for_owner: [], price_suggestion_eur: { low: 0, high: 0, rationale: '' }, confidence: 'medium', emoji: '📦', brand: 'Unknown', category: 'safety' };

const SAMPLE = {
  category: 'safety', brand: 'Unknown', emoji: '🪢',
  name_en: 'Braided Mooring Line with Spliced Eye — Navy Blue',
  name_el: 'Πλεκτό σχοινί πρόσδεσης με θηλιά — Μπλε navy',
  name_it: 'Cima d’ormeggio intrecciata con gassa impiombata — Blu navy',
  short_en: 'Tie up like a pro, even after a long lunch at the taverna.',
  description_en: 'A soft, double-braided mooring line with a factory-spliced eye at one end. Easy on the hands, kind to your cleats and good-looking enough for a Mykonos quay. The navy colour hides harbour grime and the tight braid resists chafe. Ideal as a stern or bow line for small and medium boats. Confirm diameter and length below before ordering.',
  description_el: 'Μαλακό, διπλής πλέξης σχοινί πρόσδεσης με έτοιμη θηλιά στη μία άκρη. Φιλικό στα χέρια και στις κουπαστές, και αρκετά όμορφο για το λιμάνι της Μυκόνου. Το μπλε χρώμα κρύβει τη βρωμιά του λιμανιού και η σφιχτή πλέξη αντέχει στην τριβή. Ιδανικό για πρυμάτσα ή πλώρη σε μικρά και μεσαία σκάφη. Επιβεβαίωσε διάμετρο και μήκος πριν την παραγγελία.',
  description_it: 'Cima d’ormeggio morbida a doppia treccia con gassa impiombata a un’estremità. Delicata sulle mani e sulle bitte, abbastanza elegante per la banchina di Mykonos. Il blu navy nasconde lo sporco del porto e la treccia compatta resiste allo sfregamento. Ideale come cima di poppa o di prua per barche piccole e medie. Verifica diametro e lunghezza prima dell’ordine.',
  specs: [
    { label: 'Construction', value: 'Double braid', source: 'visible' },
    { label: 'End', value: 'Spliced eye', source: 'visible' },
    { label: 'Colour', value: 'Navy blue', source: 'visible' },
    { label: 'Material', value: 'Likely polyester', source: 'inferred' },
  ],
  tags: ['mooring line', 'rope', 'dock line', 'braided', 'σχοινί πρόσδεσης'],
  seo_title: 'Braided Mooring Line with Spliced Eye | AI AI captain!',
  seo_description: 'Soft double-braid mooring line with spliced eye. Chafe-resistant, easy on hands. Fast delivery to Athens and the islands.',
  alt_text: 'Coiled navy-blue braided rope with a spliced loop at one end, on a wooden deck.',
  price_suggestion_eur: { low: 24, high: 39, rationale: 'Typical range for 10–12 mm, 8–10 m braided dock lines in Greek and Italian chandleries.' },
  questions_for_owner: ['What is the diameter (mm) and length (m)?', 'Is it 100% polyester or a blend?', 'What is the breaking load?'],
  confidence: 'medium',
};

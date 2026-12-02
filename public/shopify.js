// Headless Shopify glue: the custom front end stays ours, Shopify takes products, orders and payments.
// Loaded last; it wraps publish() and the checkout button. Does nothing if Shopify isn't configured.
(function () {
  let SHOP = null;
  const css = `
  .shopify-pill{font-size:12px;font-weight:500;padding:6px 10px;border-radius:999px;background:var(--mint);color:var(--ok);white-space:nowrap;text-decoration:none}
  .shopify-link{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:500;color:var(--ink);background:var(--mint);border-radius:999px;padding:6px 12px;text-decoration:none;margin-top:10px}
  .shopify-note{font-size:12px;color:var(--muted);margin-top:8px}
  @media (max-width:900px){.shopify-pill{display:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  async function boot() {
    try { SHOP = await fetch('/api/shopify').then((r) => r.json()); } catch { SHOP = null; }
    if (!SHOP || !SHOP.connected) return;
    const pill = document.createElement('a');
    pill.className = 'shopify-pill'; pill.href = SHOP.admin; pill.target = '_blank'; pill.rel = 'noopener';
    pill.textContent = '● Shopify'; pill.title = `Orders & payments by Shopify (${SHOP.domain})`;
    document.getElementById('mode').after(pill);
    const po = document.getElementById('placeOrder'); if (po) po.textContent = 'Pay securely with Shopify →';
    try { renderCheckout(); } catch {}
    // Shopify is now the source of truth: drop local copies of products that live in Shopify
    // (and synced ones that were deleted there), keep only never-synced local drafts.
    for (let i = 0; i < 40 && !BASE.length; i++) await new Promise((r) => setTimeout(r, 100));
    const ids = new Set(BASE.map((p) => p.id));
    const keep = LOCAL.filter((l) => !l.shopify_admin && !ids.has(l.id));
    if (keep.length !== LOCAL.length) { LOCAL = keep; store.set('local', LOCAL); renderGrid(); }
  }

  // ---- images: shrink data URLs so uploads stay small ----
  function shrink(src, max = 1200, q = 0.88) {
    if (!src || !src.startsWith('data:')) return Promise.resolve(src);
    return new Promise((ok) => {
      const img = new Image();
      img.onload = () => { const s = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', q)); };
      img.onerror = () => ok(null); img.src = src;
    });
  }

  // ---- publish: also create the product in Shopify ----
  const _publish = window.publish;
  window.publish = publish = async function () {
    const L = LISTING;
    await _publish.apply(this, arguments);
    if (!SHOP || !SHOP.connected) return;
    const p = LOCAL[0]; if (!p) return;
    // give the 3D render a moment to attach if it just finished
    await new Promise((r) => setTimeout(r, 300));
    const imgs = [];
    if (p.image) imgs.push({ src: await shrink(p.image), alt: (p.imageAI ? 'Studio render: ' : '') + (L?.alt_text || p.name) });
    if (p.photo && p.photo !== p.image) imgs.push({ src: await shrink(p.photo), alt: L?.alt_text || p.name });
    if (!imgs.length && IMG) imgs.push({ src: await shrink(IMG), alt: L?.alt_text || p.name });
    const product = { ...p, image: undefined, photo: undefined, name_it: L?.name_it, description_el: L?.description_el, description_it: L?.description_it, seo_title: L?.seo_title, seo_description: L?.seo_description };
    toast('🛍️ Sending to Shopify…');
    try {
      const r = await fetch('/api/shopify', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'publish', product, images: imgs.filter((i) => i.src) }) }).then((r) => r.json());
      if (r.error) throw new Error(r.error);
      p.shopify_admin = r.admin_url; store.set('local', LOCAL);
      toast('✅ Live in Shopify too. Open it from the product page.');
    } catch (e) { toast('⚠️ Shopify sync failed: ' + e.message); }
  };

  // ---- product modal: link to the Shopify admin for AI-listed products ----
  const _openProduct = window.openProduct;
  window.openProduct = openProduct = function (id) {
    _openProduct.apply(this, arguments);
    const p = P(id); if (!p || !p.shopify_admin) return;
    const row = document.querySelector('#modal .info .row');
    if (row) row.insertAdjacentHTML('afterend', `<a class="shopify-link" href="${esc(p.shopify_admin)}" target="_blank" rel="noopener">View in Shopify admin ↗</a>`);
  };

  // ---- checkout: hand over to Shopify's hosted checkout ----
  const _renderCheckout = window.renderCheckout;
  window.renderCheckout = renderCheckout = function () {
    _renderCheckout.apply(this, arguments);
    if (!SHOP || !SHOP.connected) return;
    document.querySelector('.checkout .shopify-note')?.remove();
    document.getElementById('coShip').insertAdjacentHTML('afterend', '<div class="shopify-note">Payment, shipping and the order are handled by Shopify. Test mode: no real charges.</div>');
  };
  const po = document.getElementById('placeOrder');
  const _place = po.onclick;
  po.onclick = async () => {
    if (!SHOP || !SHOP.connected) return _place && _place();
    if (!CART.length) return;
    po.disabled = true; const label = po.textContent; po.textContent = 'Opening Shopify checkout…';
    try {
      const r = await fetch('/api/shopify', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'checkout', items: CART, via: VIA_AGENT ? 'agent' : 'web' }) }).then((r) => r.json());
      if (r.error || !r.checkout_url) throw new Error(r.error || 'No checkout URL');
      if (r.missing?.length) toast('Some items aren’t in Shopify yet and were left out.');
      window.open(r.checkout_url, '_blank', 'noopener');
    } catch (e) { toast('⚠️ Checkout failed: ' + e.message); }
    po.disabled = false; po.textContent = label;
  };

  boot();
})();

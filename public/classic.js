// "Classic e-shop" features, to contrast with agentic search:
// keyword search that matches words literally, and rule-based "customers also bought" / "you might also like".
(function () {
  const css = `
  .csearch{display:flex;gap:10px;align-items:center;margin:22px 0 0;max-width:720px}
  .csearch input{flex:1;border:1.5px solid var(--line);border-radius:12px;padding:12px 14px;font-size:16px;background:#fff;outline:0;min-width:0}
  .csearch input:focus{border-color:var(--navy)}
  .csearch small{color:var(--muted);font-size:12px;font-weight:700;white-space:nowrap}
  .noresults{grid-column:1/-1;background:var(--paper);border:2px dashed var(--line);border-radius:var(--r);padding:34px;text-align:center}
  .noresults h3{margin:0 0 6px;font-size:22px}
  .noresults p{margin:0 0 16px;color:var(--muted)}
  .recos{padding:6px 24px 24px;border-top:1px solid var(--line)}
  .recos h4{margin:16px 0 10px;font-size:15px;display:flex;justify-content:space-between;align-items:baseline}
  .recos h4 small{font-size:11px;color:var(--muted);font-weight:700;text-transform:uppercase;letter-spacing:.4px}
  .rrow{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
  .rc{display:flex;gap:10px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:14px;padding:8px 10px;cursor:pointer;min-width:0}
  .rc:hover{border-color:var(--navy)}
  .rc .e{width:42px;height:42px;border-radius:10px;display:grid;place-items:center;font-size:24px;flex:none;overflow:hidden;position:relative}
  .rc .e img{width:100%;height:100%;object-fit:cover}
  .rc .t{min-width:0;flex:1}
  .rc .t b{display:block;font-size:12.5px;line-height:1.2;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
  .rc .t small{font-size:12px;font-weight:800}
  .rc button{border:0;background:var(--navy);color:#fff;border-radius:8px;padding:5px 8px;font-weight:800;font-size:12px;flex:none}
  .fbt{margin-top:14px;padding-top:12px;border-top:1px dashed var(--line)}
  .fbt h4{margin:0 0 8px;font-size:14px}
  .fbt .rrow{grid-template-columns:1fr}
  @media (max-width:700px){.rrow{grid-template-columns:1fr}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // ---------- classic keyword search ----------
  let Q = '';
  const box = document.createElement('div'); box.className = 'csearch';
  box.innerHTML = '<input id="csq" type="search" placeholder="Search products…" autocomplete="off" aria-label="Search products"><small>classic keyword search</small>';
  const catbar = document.getElementById('catbar'); catbar.parentNode.insertBefore(box, catbar);
  const input = box.querySelector('input');
  input.addEventListener('input', () => { Q = input.value.trim(); renderGrid(); });

  // Literal matching, like a typical shop search: every word must appear in the product name.
  const words = (s) => s.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (p) => { const n = (p.name + ' ' + p.brand).toLowerCase(); return words(Q).every((w) => n.includes(w)); };

  const _renderGrid = window.renderGrid;
  window.renderGrid = renderGrid = function () {
    _renderGrid.apply(this, arguments);
    if (!Q) return;
    let shown = 0;
    document.querySelectorAll('#grid .card').forEach((c) => { const ok = matches(P(c.dataset.id) || { name: '', brand: '' }); c.style.display = ok ? '' : 'none'; if (ok) shown++; });
    if (!shown) {
      const d = document.createElement('div'); d.className = 'noresults';
      d.innerHTML = `<h3>No results for “${esc(Q)}”</h3><p>Try fewer or different keywords, or check the spelling.</p><button class="btn c" type="button">🦑 Ask Captain Kalamari instead</button>`;
      d.querySelector('button').onclick = () => askSquid(Q);
      document.getElementById('grid').appendChild(d);
    }
  };

  // ---------- rule-based recommendations ----------
  const ALSO = {
    'sh-hx210e': ['airbag-smart-150', 'flares-coastal-3nm', 'gas-horn'],
    'icom-m94de': ['ocean-signal-plb1', 'radar-reflector', 'airbag-smart-150'],
    'sh-gx1400gps': ['glomex-ra112', 'radar-reflector', 'icom-m94de'],
    'glomex-ra112': ['sh-gx1400gps', 'radar-reflector', 'binoculars-10x50'],
    'airbag-smart-150': ['ocean-signal-plb1', 'sh-hx210e', 'gas-horn'],
    'airbag-smart-150-x4': ['flares-50nm', 'ring-buoy-compact', 'first-aid-small'],
    'hurricane-evo-290': ['ocean-signal-plb1', 'flares-50nm', 'icom-m94de'],
    'ocean-signal-plb1': ['hurricane-evo-290', 'icom-m94de', 'flares-50nm'],
    'boss-mr632uab': ['boss-mr50w', 'jobe-swath-2', 'sticker-wind-rose'],
    'boss-mr50w': ['boss-mr632uab', 'jobe-swath-2', 'sticker-wind-rose'],
    'eurovinil-tender-180': ['epropulsion-spirit-1-plus', 'samoa-150', 'bailer'],
    'epropulsion-spirit-1-plus': ['eurovinil-tender-180', 'oceansouth-cover-suzuki', 'samoa-150'],
    'garmin-striker-4plus': ['navionics-ionian', 'binoculars-10x50', 'lowrance-eagle7'],
    'lowrance-eagle7': ['navionics-ionian', 'garmin-striker-4plus', 'glomex-ra112'],
    'boero-admiral-933': ['bardahl-top-diesel', 'oceansouth-cover-suzuki', 'bailer'],
  };
  const overlap = (a, b) => (a.tags || []).filter((t) => (b.tags || []).includes(t)).length;
  function alsoBought(p) {
    const ids = (ALSO[p.id] || []).filter((id) => P(id));
    if (ids.length >= 3) return ids.slice(0, 3).map(P);
    const rest = allP().filter((x) => x.id !== p.id && !ids.includes(x.id) && x.stock > 0)
      .sort((a, b) => overlap(b, p) - overlap(a, p) || (b.category === p.category) - (a.category === p.category));
    return [...ids.map(P), ...rest].slice(0, 3);
  }
  function similar(p, exclude) {
    return allP().filter((x) => x.id !== p.id && x.category === p.category && !exclude.includes(x.id) && x.stock > 0)
      .sort((a, b) => Math.abs(a.price - p.price) - Math.abs(b.price - p.price)).slice(0, 3);
  }
  const card = (x) => `<div class="rc" data-open="${esc(x.id)}"><span class="e tile ${esc(x.category)}">${x.image ? `<img src="${x.image}" alt="">` : esc(x.emoji || '📦')}</span><span class="t"><b>${esc(x.name)}</b><small>${eur(x.price)}</small></span><button type="button" data-add="${esc(x.id)}">+</button></div>`;
  function wire(root) {
    root.addEventListener('click', (e) => {
      const a = e.target.closest('[data-add]'); if (a) { e.stopPropagation(); addToCart(a.dataset.add); return; }
      const o = e.target.closest('[data-open]'); if (o) openProduct(o.dataset.open);
    });
  }

  const _openProduct = window.openProduct;
  window.openProduct = openProduct = function (id) {
    _openProduct.apply(this, arguments);
    const p = P(id); if (!p) return;
    const also = alsoBought(p); const sim = similar(p, also.map((x) => x.id));
    const r = document.createElement('div'); r.className = 'recos';
    r.innerHTML = `<h4>Customers also bought <small>rule-based</small></h4><div class="rrow">${also.map(card).join('')}</div>` +
      (sim.length ? `<h4>You might also like <small>same category, similar price</small></h4><div class="rrow">${sim.map(card).join('')}</div>` : '');
    wire(r); document.getElementById('modal').appendChild(r);
  };

  const _renderCart = window.renderCart;
  window.renderCart = renderCart = function () {
    _renderCart.apply(this, arguments);
    if (!CART.length) return;
    const inCart = CART.map((l) => l.id);
    const sug = [...new Set(CART.flatMap((l) => (ALSO[l.id] || [])))].filter((id) => !inCart.includes(id) && P(id) && P(id).stock > 0).slice(0, 3);
    if (!sug.length) return;
    const f = document.createElement('div'); f.className = 'fbt';
    f.innerHTML = `<h4>Frequently bought together</h4><div class="rrow">${sug.map((id) => card(P(id))).join('')}</div>`;
    wire(f); document.getElementById('cartItems').appendChild(f);
  };
})();

// Headless Shopify glue (no-op unless Shopify is configured).
(function () { const s = document.createElement('script'); s.src = '/shopify.js'; document.body.appendChild(s); })();

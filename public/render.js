// Studio-render add-on: photo -> AI 3D studio render, shown with a 3D tilt effect and an "AI-generated" label.
// Loaded after the main script; it wraps generate / renderListing / publish / renderGrid / openProduct.
(function () {
  const css = `
  .rnd{display:grid;grid-template-columns:120px 1fr;gap:14px;align-items:start;margin:4px 0 16px}
  .rnd .orig{background:#fff;border:1px solid var(--line);border-radius:14px;padding:6px;text-align:center;font-size:11px;color:var(--muted);font-weight:700}
  .rnd .orig img{width:100%;border-radius:9px;display:block;margin-bottom:4px}
  .stage{position:relative;border-radius:18px;min-height:240px;background:linear-gradient(135deg,#f7efe2,#cdeef4);display:grid;place-items:center;overflow:hidden;perspective:900px}
  .stage .shine{position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.65) 50%,transparent 70%);background-size:250% 100%;animation:shine 1.6s linear infinite}
  @keyframes shine{from{background-position:150% 0}to{background-position:-100% 0}}
  .stage .msg{position:relative;font-weight:800;color:var(--navy);text-align:center;padding:20px}
  .stage .msg small{display:block;font-weight:600;color:var(--muted);margin-top:4px}
  .tilt{transition:transform .15s ease-out;transform-style:preserve-3d;will-change:transform}
  .tilt img{display:block;max-width:100%;max-height:340px;border-radius:14px;box-shadow:0 30px 60px -25px rgba(11,37,69,.45);animation:dev 1.2s ease-out}
  @keyframes dev{from{filter:blur(14px) saturate(0);opacity:0;transform:scale(.96)}to{filter:none;opacity:1;transform:none}}
  .float{animation:floaty 5s ease-in-out infinite}
  @keyframes floaty{50%{transform:translateY(-8px) rotateX(4deg) rotateY(-6deg)}}
  .ailabel{position:absolute;left:10px;bottom:10px;background:rgba(11,37,69,.85);color:#fff;font-size:11px;font-weight:800;padding:4px 8px;border-radius:999px;z-index:2}
  .tile img.pimg{width:100%;height:100%;object-fit:cover;position:absolute;inset:0}
  .pd .tile{perspective:900px}
  .pd .tile .tilt{width:86%;position:relative}
  .pd .tile .tilt img{max-height:none;width:100%}
  .pd .realph{position:absolute;right:10px;bottom:10px;width:84px;background:#fff;border-radius:10px;padding:4px;font-size:10px;font-weight:800;color:var(--muted);text-align:center;box-shadow:0 4px 12px rgba(0,0,0,.15);z-index:2}
  .pd .realph img{width:100%;border-radius:7px;display:block}
  @media (max-width:560px){.rnd{grid-template-columns:80px 1fr}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  let R = { status: 'idle', image: null, orig: null, t0: 0, secs: 0, error: '', model: '' };

  const shrink = (src, max = 768, q = 0.82) => new Promise((ok) => {
    const im = new Image();
    im.onload = () => { const s = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', q)); };
    im.onerror = () => ok(null); im.src = src;
  });

  function attachTilt(el) {
    const box = el.parentElement;
    box.addEventListener('mousemove', (e) => { const b = box.getBoundingClientRect(); const x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5; el.classList.remove('float'); el.style.transform = `rotateY(${x * 22}deg) rotateX(${-y * 18}deg) scale(1.03)`; });
    box.addEventListener('mouseleave', () => { el.style.transform = ''; el.classList.add('float'); });
  }

  function paintStage() {
    const stage = document.getElementById('rndStage'); if (!stage) return;
    if (R.status === 'pending') {
      const s = ((performance.now() - R.t0) / 1000).toFixed(0);
      stage.innerHTML = `<div class="shine"></div><div class="msg">🎨 Rendering a 3D studio shot… ${s}s<small>Same product, new photo studio. Usually 15–40 s.</small></div>`;
    } else if (R.status === 'done') {
      stage.innerHTML = `<span class="ailabel">✨ AI-generated image</span><div class="tilt float"><img src="${R.image}" alt="AI studio render of the product"></div>`;
      attachTilt(stage.querySelector('.tilt'));
      const t = document.querySelector('#result .timer'); if (t && !t.dataset.r) { t.dataset.r = 1; t.textContent += ` · render ${R.secs}s`; }
    } else if (R.status === 'error') {
      stage.innerHTML = `<div class="msg">🙈 The render didn't come out this time.<small>${(R.error || '').replace(/[<>&]/g, '')}</small><br><button class="btn g" id="rndRetry" style="margin-top:8px">Try again</button></div>`;
      document.getElementById('rndRetry').onclick = () => startRender(R.orig);
    }
  }
  let tick;
  async function startRender(image) {
    R = { status: 'pending', image: null, orig: image, t0: performance.now(), secs: 0, error: '', model: '' };
    clearInterval(tick); tick = setInterval(() => { if (R.status === 'pending') paintStage(); else clearInterval(tick); }, 1000);
    paintStage();
    try {
      const r = await fetch('/api/render', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ image, hint: document.getElementById('hint')?.value || '' }) }).then((x) => x.json());
      if (R.orig !== image) return; // a newer render started
      if (!r.image) throw new Error(r.error || 'No image');
      R.image = await shrink(r.image, 900, 0.85) || r.image; R.model = r.model; R.status = 'done'; R.secs = ((performance.now() - R.t0) / 1000).toFixed(1);
    } catch (e) { if (R.orig !== image) return; R.status = 'error'; R.error = String(e.message || e); }
    paintStage(); applyToPublished();
  }

  // ---- wrap generate: kick off the render in parallel with the listing ----
  const _generate = window.generate;
  window.generate = generate = function (image) {
    if (image && LIVE) startRender(image); else R = { status: 'idle' };
    return _generate.apply(this, arguments);
  };

  // ---- wrap renderListing: add the before/after render stage ----
  const _renderListing = window.renderListing;
  window.renderListing = renderListing = function () {
    _renderListing.apply(this, arguments);
    if (R.status === 'idle' || !R.orig) return;
    const top = document.querySelector('#result .res-top');
    const wrap = document.createElement('div'); wrap.className = 'rnd';
    wrap.innerHTML = `<div class="orig"><img src="${R.orig}" alt="Original photo">Your photo</div><div class="stage" id="rndStage"></div>`;
    top.after(wrap); paintStage();
    document.getElementById('pubBtn').onclick = publish;
  };

  // ---- wrap publish: attach the render (or the photo) to the new product ----
  let lastPublishedId = null;
  const _publish = window.publish;
  window.publish = publish = async function () {
    const orig = R.orig ? await shrink(R.orig, 520, 0.8) : null;
    _publish.apply(this, arguments);
    const p = LOCAL[0]; lastPublishedId = p?.id;
    if (p && orig) { p.photo = orig; store.set('local', LOCAL); }
    applyToPublished();
  };
  function applyToPublished() {
    const p = LOCAL.find((x) => x.id === lastPublishedId); if (!p) return;
    if (R.status === 'done' && R.image) { p.image = R.image; p.imageAI = true; }
    else if (p.photo && !p.image) { p.image = p.photo; p.imageAI = false; }
    store.set('local', LOCAL); renderGrid();
  }

  // ---- show images in the grid and product modal ----
  const _renderGrid = window.renderGrid;
  window.renderGrid = renderGrid = function () {
    _renderGrid.apply(this, arguments);
    allP().filter((p) => p.image).forEach((p) => {
      const t = document.querySelector(`.card[data-id="${CSS.escape(p.id)}"] .tile`);
      if (t) { const badge = t.querySelector('.badge'); t.innerHTML = `<img class="pimg" src="${p.image}" alt="${esc(p.name)}">`; if (badge) t.appendChild(badge); if (p.imageAI) t.insertAdjacentHTML('beforeend', '<span class="badge r">✨ AI render</span>'); }
    });
  };
  const _openProduct = window.openProduct;
  window.openProduct = openProduct = function (id) {
    _openProduct.apply(this, arguments);
    const p = P(id); if (!p || !p.image) return;
    const tile = document.querySelector('#modal .pd .tile'); if (!tile) return;
    tile.innerHTML = `${p.imageAI ? '<span class="ailabel">✨ AI-generated image</span>' : ''}<div class="tilt float"><img src="${p.image}" alt="${esc(p.name)}"></div>${p.imageAI && p.photo ? `<div class="realph"><img src="${p.photo}" alt="Real photo">Real photo</div>` : ''}`;
    attachTilt(tile.querySelector('.tilt'));
  };

  // re-render once so already-published items show their images
  try { renderGrid(); } catch {}
})();

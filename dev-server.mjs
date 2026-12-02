// Local dev server that mimics Vercel: static files from /public, functions from /api, rewrites from vercel.json.
// Usage: ANTHROPIC_API_KEY=sk-... node dev-server.mjs   (omit the key for scripted mode)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
const PORT = process.env.PORT || 3000;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };

http.createServer(async (req, res) => {
  let url = new URL(req.url, `http://${req.headers.host}`);
  for (const r of cfg.rewrites || []) if (url.pathname === r.source) url = new URL(r.destination + url.search, url);
  try {
    if (url.pathname.startsWith('/api/')) {
      const file = path.join(root, 'api', url.pathname.slice(5).replace(/[^a-z0-9_-]/gi, '') + '.js');
      if (!fs.existsSync(file)) { res.statusCode = 404; return res.end('Not found'); }
      req.query = Object.fromEntries(url.searchParams);
      const mod = await import(pathToFileURL(file).href);
      return await mod.default(req, res);
    }
    let file = path.join(root, 'public', decodeURIComponent(url.pathname));
    if (!file.startsWith(path.join(root, 'public'))) { res.statusCode = 403; return res.end(); }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) { res.statusCode = 404; return res.end('Not found'); }
    res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    fs.createReadStream(file).pipe(res);
  } catch (e) {
    console.error(e);
    res.statusCode = 500; res.end(String(e));
  }
}).listen(PORT, () => console.log(`Boaty McShopface on http://localhost:${PORT} (${process.env.ANTHROPIC_API_KEY ? 'LIVE AI' : 'scripted mode'})`));

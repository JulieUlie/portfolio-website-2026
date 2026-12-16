// Serves the site the way Cloudflare does in production (wrangler.jsonc one folder up):
//   html_handling "auto-trailing-slash": /lab/sql serves lab/sql.html, /lab/sql.html redirects to /lab/sql,
//   /index.html redirects to /; not_found_handling "404-page": unknown paths get 404.html with status 404;
//   files listed in .assetsignore are never served.
// Usage: node tests/support/serve.mjs [port]   (default 8790)
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, normalize, extname, sep } from 'node:path';

const root = fileURLToPath(new URL('../../', import.meta.url));
const port = Number(process.argv[2] || process.env.PORT || 8790);
const ignored = readFileSync(join(root, '.assetsignore'), 'utf8').split(/\r?\n/).map(l => l.trim()).filter(l => l && !l.startsWith('#'));
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml', '.md': 'text/markdown; charset=utf-8', '.json': 'application/json',
};

const isFile = async p => { try { return (await stat(p)).isFile(); } catch { return false; } };
const send = async (res, status, file) => {
  res.writeHead(status, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(await readFile(file));
};

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  let path = decodeURIComponent(url.pathname);
  const first = path.split('/')[1] || '';
  if (ignored.includes(first)) return send(res, 404, join(root, '404.html'));
  if (path === '/index.html') { res.writeHead(307, { location: '/' + url.search }).end(); return; }
  if (path.endsWith('.html')) { res.writeHead(307, { location: path.slice(0, -5) + url.search }).end(); return; }
  if (path.endsWith('/')) path += 'index.html';
  const file = normalize(join(root, path));
  if (!file.startsWith(root.replace(/[\\/]$/, '') + sep)) { res.writeHead(403).end(); return; }
  if (await isFile(file)) return send(res, 200, file);
  if (!extname(file) && await isFile(file + '.html')) return send(res, 200, file + '.html');
  return send(res, 404, join(root, '404.html'));
}).listen(port, '127.0.0.1', () => console.log(`portfolio on http://127.0.0.1:${port}`));

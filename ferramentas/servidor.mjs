// Serve a pasta out/ como uma hospedagem comum: node ferramentas/servidor.mjs [porta]
import http from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname, join, normalize } from 'node:path'; import { gzipSync } from 'node:zlib';
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain', '.xml': 'application/xml' };
http.createServer(async (q, r) => {
  const c = normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^(\.\.[\\/])+/, '');
  for (const f of c.endsWith('\\') || c.endsWith('/') ? [c + 'index.html'] : [c, c + '.html']) try {
    let d = await readFile(join('out', f)); const e = extname(f), h = { 'content-type': T[e] ?? 'application/octet-stream', 'cache-control': /_next|fontes|img|marca/.test(f) ? 'public,max-age=31536000' : 'no-cache' };
    if (/html|js|css|svg|txt/.test(e)) { d = gzipSync(d); h['content-encoding'] = 'gzip'; } r.writeHead(200, h); return r.end(d);
  } catch {}
  r.writeHead(404, { 'content-type': T['.html'] }); r.end(await readFile('out/404.html').catch(() => '404'));
}).listen(+(process.argv[2] ?? 4311), () => console.log('pronto'));

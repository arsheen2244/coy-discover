import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openDb, seed } from './db.js';
import { createService, HttpError } from './service.js';

const PUBLIC = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.map': 'application/json', '.svg': 'image/svg+xml', '.json': 'application/json' };

export function createServer(db) {
  const svc = createService(db);
  const send = (res, status, body) => {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(body));
  };
  const readJson = (req) => new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => { data += c; if (data.length > 10_000) { reject(new HttpError(413, 'Body too large')); req.destroy(); } });
    req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch { reject(new HttpError(400, 'Invalid JSON')); } });
  });

  return http.createServer(async (req, res) => {
    const { pathname } = new URL(req.url, 'http://x');
    try {
      if (req.method === 'GET' && pathname === '/feed') return send(res, 200, { profiles: await svc.feed() });
      if (req.method === 'GET' && pathname === '/matches') return send(res, 200, { matches: await svc.matches() });
      if (req.method === 'POST' && pathname === '/swipe') {
        const { targetId, direction } = await readJson(req);
        return send(res, 200, await svc.swipe(targetId, direction));
      }
      if (req.method === 'POST' && pathname === '/reset') { await seed(db); return send(res, 200, { ok: true }); } // demo helper
      if (req.method !== 'GET') throw new HttpError(405, 'Method not allowed');

      // static files (SPA)
      let file = path.normalize(path.join(PUBLIC, pathname === '/' ? 'index.html' : pathname));
      if (!file.startsWith(PUBLIC) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(PUBLIC, 'index.html');
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    } catch (e) {
      if (e instanceof HttpError) return send(res, e.status, { error: e.message });
      console.error(e);
      send(res, 500, { error: 'Internal error' });
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = process.env.PORT || 3000;
  // TURSO_DATABASE_URL (hosted, survives restarts) wins; otherwise a local SQLite file.
  const db = await openDb(process.env.TURSO_DATABASE_URL || process.env.DB_FILE || 'data/coy.db', process.env.TURSO_AUTH_TOKEN);
  createServer(db).listen(port, () => console.log(`Coy Discover → http://localhost:${port}`));
}

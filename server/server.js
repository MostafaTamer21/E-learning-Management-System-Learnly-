/**
 * Mock Firebase Realtime Database + static file server (no dependencies).
 *
 * Implements the same REST API that the Angular app calls on Firebase:
 *   GET    /db/<path>.json   PUT / PATCH / DELETE /db/<path>.json   POST /db/<path>.json (returns { name })
 * Data is stored in server/db.json (created from seed.js on first start).
 * If the Angular app has been built (dist/learnly/browser) it is served as well, so
 *   npm run serve   ->   http://localhost:3000   (app + API on one server)
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'db.json');
const DIST = path.join(__dirname, '..', 'dist', 'learnly', 'browser');

let db;
if (fs.existsSync(DB_FILE)) {
  try { db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch { db = null; }
}
if (!db) {
  db = require('./seed')();
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  console.log('Database created from seed data.');
}

let saveTimer;
const persist = () => {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => fs.writeFile(DB_FILE, JSON.stringify(db, null, 2), () => {}), 100);
};

let lastPush = 0, counter = 0;
const pushId = () => {
  const now = Date.now();
  counter = now === lastPush ? counter + 1 : 0;
  lastPush = now;
  return '-' + now.toString(36) + counter.toString(36) + Math.random().toString(36).slice(2, 7);
};

const segments = (p) => p.split('/').filter(Boolean).map(decodeURIComponent);
const get = (segs) => segs.reduce((node, s) => (node && typeof node === 'object' ? node[s] : undefined), db);
function parentOf(segs, create) {
  let node = db;
  for (const s of segs.slice(0, -1)) {
    if (typeof node[s] !== 'object' || node[s] === null) {
      if (!create) return null;
      node[s] = {};
    }
    node = node[s];
  }
  return node;
}

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
}
const json = (res, code, body) => {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body === undefined ? null : body));
};

function handleApi(req, res, pathname) {
  const segs = segments(pathname.replace(/^\/db/, '').replace(/\.json$/, ''));
  let raw = '';
  req.on('data', (c) => (raw += c));
  req.on('end', () => {
    let body;
    try { body = raw ? JSON.parse(raw) : null; } catch { return json(res, 400, { error: 'Invalid JSON' }); }

    switch (req.method) {
      case 'GET':
        return json(res, 200, segs.length ? get(segs) ?? null : db);
      case 'POST': {
        const id = pushId();
        const parent = segs.length ? parentOf([...segs, id], true) : db;
        parent[segs.length ? id : id] = body;
        persist();
        return json(res, 200, { name: id });
      }
      case 'PUT': {
        if (!segs.length) return json(res, 400, { error: 'Cannot replace the root' });
        parentOf(segs, true)[segs[segs.length - 1]] = body;
        persist();
        return json(res, 200, body);
      }
      case 'PATCH': {
        const parent = segs.length ? parentOf(segs, true) : null;
        const key = segs[segs.length - 1];
        const target = parent ? (parent[key] = typeof parent[key] === 'object' && parent[key] ? parent[key] : {}) : db;
        Object.assign(target, body);
        persist();
        return json(res, 200, body);
      }
      case 'DELETE': {
        const parent = segs.length ? parentOf(segs, false) : null;
        if (parent) delete parent[segs[segs.length - 1]];
        persist();
        return json(res, 200, null);
      }
      default:
        return json(res, 405, { error: 'Method not allowed' });
    }
  });
}

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.ico': 'image/x-icon', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain' };

function handleStatic(res, pathname) {
  if (!fs.existsSync(DIST)) {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    return res.end('Mock Firebase API is running at /db/*.json\nBuild the app (npm run build) to serve it here, or use "npm start" (ng serve on :4200).');
  }
  let file = path.join(DIST, path.normalize(pathname).replace(/^(\.\.[\\/])+/, ''));
  if (!file.startsWith(DIST) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(DIST, 'index.html'); // SPA fallback
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}

http
  .createServer((req, res) => {
    cors(res);
    if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
    const { pathname } = new URL(req.url, 'http://localhost');
    if (pathname.startsWith('/db')) return handleApi(req, res, pathname);
    handleStatic(res, pathname);
  })
  .listen(PORT, () => console.log(`Learnly server listening on http://localhost:${PORT}  (API: /db/*.json)`));

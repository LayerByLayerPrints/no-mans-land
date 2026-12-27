// No Man's Land — serves the game and relays multiplayer between players in the same war.
// Every player joins the "lobby" room; picking a war joins that war's room too. The server only
// passes each player's latest state (position, stance, shots) to the others in the same room, and relays the
// short setup messages two players' browsers swap to open a direct voice-chat link (the voices themselves go browser to browser).
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const ROOT = __dirname;
const PORT = process.env.PORT || 3000;
const TYPES = { '.webmanifest': 'application/manifest+json', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.json': 'application/json' };
const PUBLIC = new Set(['/index.html', '/manifest.webmanifest', '/sw.js']);

const server = http.createServer((req, res) => {
  let url = decodeURIComponent((req.url || '/').split('?')[0]);
  if (url === '/') url = '/index.html';
  if (url === '/healthz') { res.writeHead(200); return res.end('ok'); }
  // only the page and its js/ folder are served
  if (!PUBLIC.has(url) && !/^\/js\/[a-z0-9_-]+\.js$/i.test(url) && !/^\/icons\/[a-z0-9_.-]+\.(png|svg)$/i.test(url)) { res.writeHead(404); return res.end('Not found'); }
  const file = path.join(ROOT, url);
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': url.endsWith('.html') || url === '/sw.js' ? 'no-cache' : 'public, max-age=300' });
    res.end(data);
  });
});

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 8 * 1024 });
const rooms = new Map(); // name -> Map(peerId -> client)
let nextId = 1;
const ROOM_RE = /^[a-z0-9][a-z0-9_.-]{0,47}$/;

function send(ws, msg) { if (ws.readyState === 1) ws.send(JSON.stringify(msg)); }
function members(name) { let r = rooms.get(name); if (!r) rooms.set(name, r = new Map()); return r; }
function snapshot(name) { return [...members(name).values()].map(c => ({ peer: c.id, presence: c.pres[name] || {} })); }
function broadcast(name, msg, except) { for (const c of members(name).values()) if (c !== except) send(c.ws, msg); }

function join(c, name) {
  if (!ROOM_RE.test(name) || c.rooms.has(name) || c.rooms.size >= 8) return;
  c.rooms.add(name); members(name).set(c.id, c); c.pres[name] = {};
  send(c.ws, { t: 'peers', room: name, me: c.id, peers: snapshot(name) });
  broadcast(name, { t: 'joined', room: name, peer: c.id, presence: {} }, c);
}
function leave(c, name) {
  if (!c.rooms.has(name)) return;
  c.rooms.delete(name); delete c.pres[name];
  const r = members(name); r.delete(c.id); if (!r.size) rooms.delete(name);
  broadcast(name, { t: 'left', room: name, peer: c.id });
}

wss.on('connection', ws => {
  const c = { id: 'p' + (nextId++).toString(36) + Math.random().toString(36).slice(2, 6), ws, rooms: new Set(), pres: {}, tokens: 60, last: Date.now() };
  join(c, 'lobby');
  ws.on('message', raw => {
    // simple rate limit: about 40 messages a second
    const now = Date.now(); c.tokens = Math.min(80, c.tokens + (now - c.last) * 0.04); c.last = now;
    if (c.tokens < 1) return; c.tokens--;
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if (m.t === 'join' && typeof m.room === 'string') join(c, m.room);
    else if (m.t === 'leave' && typeof m.room === 'string' && m.room !== 'lobby') leave(c, m.room);
    else if (m.t === 'sig' && typeof m.room === 'string' && m.room !== 'lobby' && c.rooms.has(m.room) && typeof m.to === 'string' && m.data && typeof m.data === 'object') {
      // voice chat setup between two players in the same war: passed on to that one player, nothing kept
      const to = members(m.room).get(m.to);
      if (to && to !== c) send(to.ws, { t: 'sig', room: m.room, from: c.id, data: m.data });
    }
    else if (m.t === 'presence' && typeof m.room === 'string' && c.rooms.has(m.room) && m.data && typeof m.data === 'object' && !Array.isArray(m.data)) {
      const merged = Object.assign({}, c.pres[m.room], m.data);
      for (const k of Object.keys(merged)) if (merged[k] === null) delete merged[k];
      if (JSON.stringify(merged).length > 4096) return;
      c.pres[m.room] = merged;
      broadcast(m.room, { t: 'presence', room: m.room, peer: c.id, presence: merged }, c);
    }
  });
  ws.on('close', () => { for (const r of [...c.rooms]) leave(c, r); });
  ws.on('error', () => {});
});

// keep connections alive through proxies
setInterval(() => { for (const ws of wss.clients) { try { ws.ping(); } catch {} } }, 25000);

server.listen(PORT, () => console.log(`No Man's Land on http://localhost:${PORT}`));

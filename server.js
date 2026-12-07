const http = require("http");
const fs = require("fs");
const path = require("path");
const { WebSocketServer } = require("ws");

const PAGE = path.join(__dirname, "public", "index.html");
const server = http.createServer((req, res) => {
  if (req.url === "/health") { res.writeHead(200); return res.end("ok"); }
  fs.readFile(PAGE, (err, data) => {
    if (err) { res.writeHead(500); return res.end("Missing page"); }
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(data);
  });
});

const OBJ = [["🍎","Apple"],["🔑","Key"],["✏️","Pen"],["🧦","Sock"],["🍌","Banana"],["⚽","Ball"],["📱","Phone"],["🥄","Spoon"],["🧸","Teddy bear"],["🎧","Headphones"],["🕶️","Sunglasses"],["🪥","Toothbrush"],["🍕","Pizza slice"],["🧲","Magnet"]];
const EMO = ["😂","🤨","😱","🤥","👏","🔥"];
const rooms = {};
let nextId = 1;
const pick = a => a[Math.floor(Math.random() * a.length)];
const clean = (s, n) => String(s || "").replace(/[<>&"']/g, "").slice(0, n);
const send = (ws, o) => { if (ws.readyState === 1) ws.send(JSON.stringify(o)); };

function view(room, p) {
  const inGame = room.ph === "play" || room.ph === "vote";
  const scores = {};
  room.players.forEach(q => { scores[q.id] = q.score; });
  return {
    t: "state", ph: room.ph, you: p.id, host: room.host, round: room.round, big: room.big, event: room.event, scores,
    players: room.players.map(q => ({ id: q.id, name: q.name, face: q.face })),
    card: inGame ? { imp: p.imp, o: room.obj } : null,
    locked: p.vote !== null,
    result: room.ph === "res" ? room.result : null,
  };
}
function push(room) { room.players.forEach(p => send(p.ws, view(room, p))); }

function applyEvent(room) {
  let k = pick(["swap", "blackout", "oneword"]);
  if (k === "swap") {
    const imps = room.players.filter(p => p.imp), crew = room.players.filter(p => !p.imp);
    if (imps.length && crew.length) { const a = pick(imps), b = pick(crew); a.imp = false; b.imp = true; }
    else k = "blackout";
  }
  room.event = { k, n: ++room.evn };
}

function maybeFinish(room) {
  if (room.ph !== "vote" || !room.players.length) return;
  if (!room.players.every(p => p.vote !== null)) return;
  const cnt = {};
  room.players.forEach(p => p.vote.forEach(id => { cnt[id] = (cnt[id] || 0) + 1; }));
  const need = room.players.length;
  const caught = room.players.filter(p => (cnt[p.id] || 0) * 2 > need).map(p => p.id);
  const imps = room.players.filter(p => p.imp).map(p => p.id);
  const ok = caught.length === imps.length && imps.every(id => caught.includes(id));
  const all = imps.length === room.players.length;
  room.players.forEach(p => { if (ok ? (all || !p.imp) : p.imp) p.score += ok ? 1 : 2; });
  const roles = {};
  room.players.forEach(p => { roles[p.id] = p.imp; });
  room.result = { roles, o: room.obj, caught, ok, all };
  room.ph = "res";
}

const wss = new WebSocketServer({ server });
wss.on("connection", ws => {
  let room = null, me = null;
  ws.on("message", raw => {
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (m.t === "ping") return;
    if (m.t === "join" && !room) {
      const code = clean(m.room, 12).toLowerCase();
      if (!code) return;
      room = rooms[code] || (rooms[code] = { code, players: [], host: null, ph: "lobby", obj: null, result: null, round: 0, evn: 0, event: null, big: false });
      if (room.ph !== "lobby") { send(ws, { t: "error", msg: "A game is already in progress in this room." }); room = null; return; }
      if (room.players.length >= 10) { send(ws, { t: "error", msg: "Room is full (10 players)." }); room = null; return; }
      me = { id: "p" + nextId++, ws, name: clean(m.name, 14) || "Player", face: clean(m.face, 4) || "🙂", imp: false, vote: null, score: 0 };
      room.players.push(me);
      if (!room.host) room.host = me.id;
      return push(room);
    }
    if (!room || !me) return;
    if (m.t === "name") { me.name = clean(m.name, 14) || "Player"; return push(room); }
    if (m.t === "react" && EMO.includes(m.emo)) {
      room.players.forEach(p => send(p.ws, { t: "react", id: me.id, emo: m.emo }));
      return;
    }
    const isHost = room.host === me.id;
    if (m.t === "start" && isHost && room.ph === "lobby" && room.players.length >= 3) {
      const n = room.players.length, r = Math.random();
      let c = 1;
      if (m.mode === "two" && n >= 4) c = 2;
      if (m.mode === "chaos") c = r < 0.6 ? 1 : (r < 0.85 && n >= 4 ? 2 : n);
      const order = room.players.slice().sort(() => Math.random() - 0.5);
      room.players.forEach(p => { p.imp = false; p.vote = null; });
      order.slice(0, c).forEach(p => { p.imp = true; });
      room.obj = pick(OBJ);
      room.round++; room.event = null;
      if (Math.random() < 0.4) applyEvent(room);
      room.ph = "play";
      return push(room);
    }
    if (m.t === "tovote" && isHost && room.ph === "play") { room.ph = "vote"; return push(room); }
    if (m.t === "vote" && room.ph === "vote" && me.vote === null) {
      const ids = room.players.map(p => p.id);
      me.vote = (Array.isArray(m.sel) ? m.sel : []).filter(id => ids.includes(id));
      maybeFinish(room);
      return push(room);
    }
    if (m.t === "again" && isHost && room.ph === "res") {
      room.ph = "lobby"; room.result = null; room.event = null;
      room.players.forEach(p => { p.imp = false; p.vote = null; });
      return push(room);
    }
    if (m.t === "cheat" && isHost) {
      const c = clean(m.code, 12).toLowerCase();
      if (c === "bighead") { room.big = !room.big; return push(room); }
      if (room.ph !== "play") return;
      if (c === "chaos") { applyEvent(room); return push(room); }
      if (c === "spy") {
        const others = room.players.filter(p => p !== me);
        if (!others.length) return;
        const t = pick(others);
        return send(ws, { t: "spy", name: t.name, imp: t.imp, o: room.obj });
      }
    }
  });
  ws.on("close", () => {
    if (!room || !me) return;
    room.players = room.players.filter(p => p !== me);
    if (!room.players.length) { delete rooms[room.code]; return; }
    if (room.host === me.id) room.host = room.players[0].id;
    maybeFinish(room);
    push(room);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log("Hidden Hands running on port " + PORT));

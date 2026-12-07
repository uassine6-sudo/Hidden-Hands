const http = require("http");
const fs = require("fs");
const path = require("path");
const { WebSocketServer } = require("ws");

const PAGE = path.join(__dirname, "public", "index.html");
const server = http.createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200);
    return res.end("ok");
  }
  fs.readFile(PAGE, (err, data) => {
    if (err) {
      res.writeHead(500);
      return res.end("Missing page");
    }
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(data);
  });
});

const OBJ = [
  ["🍎", "Apple", "🍐", "Pear"],
  ["🔑", "Key", "🪙", "Coin"],
  ["✏️", "Pen", "🖍️", "Crayon"],
  ["🧦", "Sock", "🧤", "Glove"],
  ["🍌", "Banana", "🍋", "Lemon"],
  ["⚽", "Ball", "🏀", "Basketball"],
  ["📱", "Phone", "📟", "Pager"],
  ["🥄", "Spoon", "🍴", "Fork"],
  ["🧸", "Teddy bear", "🪆", "Nesting doll"],
  ["🎧", "Headphones", "🎤", "Microphone"],
  ["🕶️", "Sunglasses", "🥽", "Goggles"],
  ["🪥", "Toothbrush", "🪮", "Hairbrush"],
  ["🍕", "Pizza slice", "🌮", "Taco"],
  ["🧲", "Magnet", "🔋", "Battery"],
];

const rooms = {};
let nextId = 1;

const clean = (s, n) =>
  String(s || "")
    .replace(/[<>&"']/g, "")
    .slice(0, n);
const send = (ws, o) => {
  if (ws.readyState === 1) ws.send(JSON.stringify(o));
};

function view(room, p) {
  const inGame = room.ph === "play" || room.ph === "vote";
  let myCard = null;
  if (inGame && room.obj) {
    if (p.imp) myCard = { imp: true, decoy: false, o: [room.obj[0], room.obj[1]] };
    else if (p.decoy)
      myCard = { imp: false, decoy: true, o: [room.obj[2], room.obj[3]] };
    else myCard = { imp: false, decoy: false, o: [room.obj[0], room.obj[1]] };
  }
  return {
    t: "state",
    ph: room.ph,
    you: p.id,
    host: room.host,
    players: room.players.map((q) => ({
      id: q.id,
      name: q.name,
      face: q.face,
      xrayImp: p.boss ? q.imp : undefined,
      xrayDecoy: p.boss ? q.decoy : undefined,
    })),
    card: myCard,
    locked: p.vote !== null,
    spotlight: room.spotlight || null,
    result: room.ph === "res" ? room.result : null,
  };
}

function push(room) {
  room.players.forEach((p) => send(p.ws, view(room, p)));
}
function broadcast(room, payload) {
  room.players.forEach((p) => send(p.ws, payload));
}

function maybeFinish(room) {
  if (room.ph !== "vote" || !room.players.length) return;
  if (!room.players.every((p) => p.vote !== null)) return;
  const cnt = {};
  room.players.forEach((p) =>
    p.vote.forEach((id) => {
      cnt[id] = (cnt[id] || 0) + 1;
    })
  );
  const need = room.players.length;
  const caught = room.players
    .filter((p) => (cnt[p.id] || 0) * 2 > need)
    .map((p) => p.id);
  const imps = room.players.filter((p) => p.imp).map((p) => p.id);
  const ok = caught.length === imps.length && imps.every((id) => caught.includes(id));
  const roles = {};
  const decoys = {};
  room.players.forEach((p) => {
    roles[p.id] = p.imp;
    decoys[p.id] = p.decoy;
  });
  room.result = {
    roles,
    decoys,
    o: room.obj ? [room.obj[0], room.obj[1]] : ["❓", "Unknown"],
    decoyObj: room.obj ? [room.obj[2], room.obj[3]] : ["❓", "Decoy"],
    caught,
    ok,
    all: imps.length === room.players.length,
  };
  room.spotlight = null;
  room.ph = "res";
}

const wss = new WebSocketServer({ server });
wss.on("connection", (ws) => {
  let room = null,
    me = null;
  ws.on("message", (raw) => {
    let m;
    try {
      m = JSON.parse(raw);
    } catch (e) {
      return;
    }
    if (m.t === "ping") return;
    if (m.t === "join" && !room) {
      const code = clean(m.room, 12).toLowerCase();
      if (!code) return;
      room =
        rooms[code] ||
        (rooms[code] = {
          code,
          players: [],
          host: null,
          ph: "lobby",
          obj: null,
          result: null,
          rig: null,
          spotlight: null,
        });
      if (room.ph !== "lobby") {
        send(ws, { t: "error", msg: "A game is already in progress in this room." });
        room = null;
        return;
      }
      if (room.players.length >= 10) {
        send(ws, { t: "error", msg: "Room is full (10 players)." });
        room = null;
        return;
      }
      const rawName = clean(m.name, 22);
      const isBoss = /#boss$/i.test(rawName);
      const cleanName =
        clean(rawName.replace(/#boss$/i, "").trim(), 14) || "Player";
      me = {
        id: "p" + nextId++,
        ws,
        name: cleanName,
        face: clean(m.face, 4) || "🙂",
        imp: false,
        decoy: false,
        vote: null,
        boss: isBoss,
      };
      room.players.push(me);
      if (!room.host) room.host = me.id;
      send(ws, { t: "boss", enabled: me.boss });
      return push(room);
    }
    if (!room || !me) return;

    if (m.t === "name") {
      const rawName = clean(m.name, 22);
      if (/#boss$/i.test(rawName)) me.boss = true;
      me.name = clean(rawName.replace(/#boss$/i, "").trim(), 14) || "Player";
      send(ws, { t: "boss", enabled: me.boss });
      return push(room);
    }

    if (m.t === "unlock_boss") {
      me.boss = true;
      send(ws, { t: "boss", enabled: true });
      return push(room);
    }

    if (m.t === "boss_rig" && me.boss) {
      room.rig = m.rig || null;
      send(ws, {
        t: "toast",
        msg: room.rig ? "Next deal rigged!" : "Rig cleared.",
      });
      return;
    }
    if (m.t === "boss_flip" && me.boss && room.ph === "play") {
      const target = room.players.find((p) => p.id === m.targetId);
      if (target) {
        target.imp = !target.imp;
        if (target.imp) target.decoy = false;
        send(ws, { t: "toast", msg: "Flipped " + target.name + "!" });
        return push(room);
      }
    }
    if (m.t === "boss_sfx" && me.boss) {
      const sfx = ["dramatic", "buzz", "siren", "crickets"].includes(m.sfx)
        ? m.sfx
        : "dramatic";
      broadcast(room, { t: "sfx", sfx });
      return;
    }
    if (m.t === "boss_spot" && me.boss && room.ph === "play") {
      const target = room.players.find((p) => p.id === m.targetId);
      room.spotlight = target
        ? { id: target.id, name: target.name, until: Date.now() + 10000 }
        : null;
      return push(room);
    }

    const isHost = room.host === me.id;
    if (
      m.t === "start" &&
      isHost &&
      room.ph === "lobby" &&
      room.players.length >= 3
    ) {
      const n = room.players.length,
        r = Math.random();
      room.players.forEach((p) => {
        p.imp = false;
        p.decoy = false;
        p.vote = null;
      });
      room.obj = OBJ[Math.floor(Math.random() * OBJ.length)];
      room.spotlight = null;

      if (room.rig === "all_imp") {
        room.players.forEach((p) => {
          p.imp = true;
        });
      } else if (room.rig && room.rig.startsWith("force:")) {
        const forcedId = room.rig.slice(6);
        const forced = room.players.find((p) => p.id === forcedId);
        if (forced) forced.imp = true;
        if (m.mode === "two" && n >= 4) {
          const others = room.players
            .filter((p) => p.id !== forcedId)
            .sort(() => Math.random() - 0.5);
          if (others[0]) others[0].imp = true;
        }
      } else {
        let c = 1;
        if (m.mode === "two" && n >= 4) c = 2;
        if (m.mode === "chaos") c = r < 0.6 ? 1 : r < 0.85 && n >= 4 ? 2 : n;
        const order = room.players.slice().sort(() => Math.random() - 0.5);
        order.slice(0, c).forEach((p) => {
          p.imp = true;
        });
        if (m.mode === "double") {
          const innocents = room.players
            .filter((p) => !p.imp)
            .sort(() => Math.random() - 0.5);
          if (innocents[0]) innocents[0].decoy = true;
        }
      }
      room.rig = null;
      room.ph = "play";
      return push(room);
    }

    if (m.t === "tovote" && isHost && room.ph === "play") {
      room.spotlight = null;
      room.ph = "vote";
      return push(room);
    }
    if (m.t === "vote" && room.ph === "vote" && me.vote === null) {
      const ids = room.players.map((p) => p.id);
      me.vote = (Array.isArray(m.sel) ? m.sel : []).filter((id) =>
        ids.includes(id)
      );
      maybeFinish(room);
      return push(room);
    }
    if (m.t === "again" && isHost && room.ph === "res") {
      room.ph = "lobby";
      room.result = null;
      room.spotlight = null;
      room.players.forEach((p) => {
        p.imp = false;
        p.decoy = false;
        p.vote = null;
      });
      return push(room);
    }
  });

  ws.on("close", () => {
    if (!room || !me) return;
    room.players = room.players.filter((p) => p !== me);
    if (!room.players.length) {
      delete rooms[room.code];
      return;
    }
    if (room.host === me.id) room.host = room.players[0].id;
    maybeFinish(room);
    push(room);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log("Hidden Hands running on port " + PORT));

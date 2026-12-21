// room-art.js — one flooded signal room in a single frame, drawn every tick.
// Brass, bone and drowned teal. What matters catches the eye second: the
// three locks carry brass plates, the clue hangs in plain sight as glass.

export const HOTSPOTS = [
  { id: "glass", label: "Stained glass: wave, moon, bell", x: 66, y: 88, w: 278, h: 158 },
  { id: "drawer", label: "Lock 1 — desk drawer, three symbol dials", x: 86, y: 424, w: 288, h: 86 },
  { id: "logbook", label: "Keeper's logbook", x: 128, y: 382, w: 130, h: 40 },
  { id: "porthole", label: "Porthole: the sea is higher than the floor", x: 408, y: 116, w: 188, h: 188 },
  { id: "gauge", label: "Tide gauge", x: 602, y: 112, w: 52, h: 204 },
  { id: "clock", label: "Stopped clock", x: 664, y: 92, w: 116, h: 116 },
  { id: "chart", label: "Tide chart, pinned crooked", x: 788, y: 92, w: 178, h: 216 },
  { id: "safe", label: "Lock 2 — wall safe, rotary dial", x: 788, y: 336, w: 182, h: 178 },
  { id: "winch", label: "Winch over the floor grate", x: 596, y: 420, w: 150, h: 128 },
  { id: "grate", label: "Iron floor grate", x: 548, y: 590, w: 220, h: 52 },
  { id: "rug", label: "Sodden rug", x: 96, y: 592, w: 320, h: 48 },
  { id: "fusebox", label: "Fuse box", x: 990, y: 104, w: 96, h: 138 },
  { id: "lamp", label: "Signal lamp", x: 984, y: 272, w: 118, h: 128 },
  { id: "door", label: "Lock 3 — the tide door, keypad and chain", x: 1124, y: 86, w: 146, h: 556 },
];

const INK = "#0b2027";
const BONE = "#e8dcc0";
const BRASS = "#c9973f";
const BRASS_DARK = "#8a6425";
const TEAL = "#17414d";
const RUST = "#96502e";
const VIOLET = "#c39bff";

export function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function plate(ctx, x, y, text, w) {
  ctx.save();
  ctx.fillStyle = "#2a1e0e";
  roundedRect(ctx, x, y, w, 24, 5);
  ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = "#f3d489";
  ctx.font = "bold 13px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + w / 2, y + 13);
  ctx.restore();
}

export function drawSymbol(ctx, symbol, cx, cy, size, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, size / 9);
  ctx.lineCap = "round";
  if (symbol === "wave") {
    for (const dy of [-size * 0.28, size * 0.05, size * 0.38]) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = cx - size / 2 + (i / 24) * size;
        const py = cy + dy + Math.sin((i / 24) * Math.PI * 2) * size * 0.13;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (symbol === "moon") {
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.42, Math.PI * 0.35, Math.PI * 1.65);
    ctx.arc(cx + size * 0.30, cy, size * 0.34, Math.PI * 1.55, Math.PI * 0.45, true);
    ctx.closePath();
    ctx.fill();
  } else if (symbol === "bell") {
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.38, cy + size * 0.30);
    ctx.quadraticCurveTo(cx - size * 0.30, cy - size * 0.34, cx, cy - size * 0.40);
    ctx.quadraticCurveTo(cx + size * 0.30, cy - size * 0.34, cx + size * 0.38, cy + size * 0.30);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy + size * 0.44, size * 0.11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - size * 0.44, cy + size * 0.28, size * 0.88, size * 0.09);
  } else if (symbol === "star") {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? size * 0.46 : size * 0.19;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (symbol === "anchor") {
    ctx.beginPath();
    ctx.arc(cx, cy - size * 0.34, size * 0.12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy - size * 0.22);
    ctx.lineTo(cx, cy + size * 0.42);
    ctx.moveTo(cx - size * 0.30, cy - size * 0.05);
    ctx.lineTo(cx + size * 0.30, cy - size * 0.05);
    ctx.moveTo(cx - size * 0.40, cy + size * 0.18);
    ctx.quadraticCurveTo(cx - size * 0.36, cy + size * 0.46, cx, cy + size * 0.42);
    ctx.quadraticCurveTo(cx + size * 0.36, cy + size * 0.46, cx + size * 0.40, cy + size * 0.18);
    ctx.stroke();
  } else { // key
    ctx.beginPath();
    ctx.arc(cx - size * 0.22, cy, size * 0.24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + size * 0.02, cy);
    ctx.lineTo(cx + size * 0.46, cy);
    ctx.moveTo(cx + size * 0.30, cy);
    ctx.lineTo(cx + size * 0.30, cy + size * 0.24);
    ctx.moveTo(cx + size * 0.46, cy);
    ctx.lineTo(cx + size * 0.46, cy + size * 0.30);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWallsAndFloor(ctx, state, t) {
  const wall = ctx.createLinearGradient(0, 58, 0, 592);
  wall.addColorStop(0, "#1b4a57");
  wall.addColorStop(0.55, TEAL);
  wall.addColorStop(1, "#0e2c35");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 58, 1280, 534);
  // Riveted iron panels.
  ctx.strokeStyle = "rgba(6,24,30,0.55)";
  ctx.lineWidth = 2;
  for (let x = 160; x < 1280; x += 160) {
    ctx.beginPath(); ctx.moveTo(x, 58); ctx.lineTo(x, 592); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 330); ctx.lineTo(1280, 330); ctx.stroke();
  ctx.fillStyle = "rgba(201,151,63,0.5)";
  for (let x = 24; x < 1280; x += 160) {
    for (const y of [76, 314, 576]) {
      ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Damp stains and a crack that was not there yesterday.
  ctx.fillStyle = "rgba(4,20,24,0.35)";
  for (const [x, y, w, h] of [[360, 58, 90, 220], [700, 58, 60, 150], [980, 400, 130, 192]]) {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(5,18,22,0.8)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(392, 58); ctx.lineTo(408, 130); ctx.lineTo(396, 196); ctx.lineTo(420, 268);
  ctx.stroke();
  // Pipes along the ceiling, one dripping.
  ctx.fillStyle = "#274b52";
  ctx.fillRect(0, 58, 1280, 16);
  ctx.fillStyle = "#3a666e";
  ctx.fillRect(0, 58, 1280, 5);
  const dripPhase = (t / 1400) % 1;
  ctx.fillStyle = "rgba(160,220,230,0.85)";
  ctx.beginPath();
  ctx.ellipse(452, 78 + dripPhase * 500, 3, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Floor: wet planks, water creeping as the air thins.
  const floor = ctx.createLinearGradient(0, 592, 0, 648);
  floor.addColorStop(0, "#3d2c1c");
  floor.addColorStop(1, "#241809");
  ctx.fillStyle = floor;
  ctx.fillRect(0, 592, 1280, 56);
  ctx.strokeStyle = "rgba(0,0,0,0.5)";
  for (let x = 0; x < 1280; x += 92) {
    ctx.beginPath(); ctx.moveTo(x, 592); ctx.lineTo(x - 18, 648); ctx.stroke();
  }
  const waterLevel = 648 - Math.min(38, 10 + (3600 - state.airSeconds) / 48);
  ctx.fillStyle = "rgba(38,120,138,0.45)";
  ctx.beginPath();
  ctx.moveTo(0, 648);
  for (let x = 0; x <= 1280; x += 40) {
    ctx.lineTo(x, waterLevel + Math.sin(t / 480 + x / 90) * 2.5);
  }
  ctx.lineTo(1280, 648);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(170,230,240,0.5)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Lamplight and brass, reflected in the water at the furniture's feet.
  ctx.fillStyle = "rgba(255,196,92,0.20)";
  for (const [rx, rw] of [[300, 90], [830, 120], [1150, 80]]) {
    ctx.beginPath();
    ctx.ellipse(rx, Math.min(642, waterLevel + 12), rw / 2, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStainedGlass(ctx, t) {
  // The clue in plain sight: three panes, wave then moon then bell.
  ctx.save();
  ctx.fillStyle = "#12262d";
  roundedRect(ctx, 62, 84, 286, 166, 10);
  ctx.fill();
  ctx.strokeStyle = BRASS_DARK;
  ctx.lineWidth = 4;
  ctx.stroke();
  const panes = [
    { symbol: "wave", bg: "#14586b", fg: "#aee6ef" },
    { symbol: "moon", bg: "#2c2a55", fg: "#f0e3ae" },
    { symbol: "bell", bg: "#5d3418", fg: "#f6c66b" },
  ];
  panes.forEach((pane, i) => {
    const x = 76 + i * 92;
    const glow = 0.85 + Math.sin(t / 900 + i) * 0.15;
    ctx.globalAlpha = glow;
    ctx.fillStyle = pane.bg;
    roundedRect(ctx, x, 98, 80, 118, 36);
    ctx.fill();
    ctx.globalAlpha = 1;
    drawSymbol(ctx, pane.symbol, x + 40, 152, 52, pane.fg);
    ctx.fillStyle = BONE;
    ctx.font = "bold 12px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(pane.symbol.toUpperCase(), x + 40, 202);
    ctx.strokeStyle = "#0a1a20";
    ctx.lineWidth = 3;
    roundedRect(ctx, x, 98, 80, 118, 36);
    ctx.stroke();
  });
  plate(ctx, 118, 254, "THE KEEPER'S WINDOW", 174);
  ctx.restore();
}

function drawDesk(ctx, state, t) {
  ctx.save();
  // Desk body and top.
  ctx.fillStyle = "#4a3220";
  ctx.fillRect(56, 414, 352, 178);
  ctx.fillStyle = "#5f4128";
  ctx.fillRect(44, 398, 376, 22);
  ctx.strokeStyle = "#2c1c0e";
  ctx.lineWidth = 2;
  ctx.strokeRect(44, 398, 376, 22);
  // Logbook, mug, oil lamp on top.
  ctx.fillStyle = "#6e2f26";
  roundedRect(ctx, 128, 384, 128, 18, 3);
  ctx.fill();
  ctx.fillStyle = BONE;
  ctx.fillRect(136, 388, 112, 8);
  ctx.fillStyle = "#20343c";
  ctx.font = "bold 11px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("KEEPER'S LOG", 192, 396);
  ctx.fillStyle = "#31545e";
  roundedRect(ctx, 284, 378, 30, 24, 4);
  ctx.fill();
  ctx.strokeStyle = "#31545e";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(320, 390, 8, -1.2, 1.2); ctx.stroke();
  const flicker = 0.8 + Math.sin(t / 130) * 0.12 + Math.sin(t / 47) * 0.08;
  const lampGlow = ctx.createRadialGradient(368, 366, 4, 368, 366, 110);
  lampGlow.addColorStop(0, `rgba(255,196,92,${0.5 * flicker})`);
  lampGlow.addColorStop(1, "rgba(255,196,92,0)");
  ctx.fillStyle = lampGlow;
  ctx.fillRect(250, 250, 240, 230);
  ctx.fillStyle = BRASS_DARK;
  ctx.fillRect(356, 382, 26, 18);
  ctx.fillStyle = "#ffb84d";
  ctx.beginPath();
  ctx.ellipse(369, 368, 7, 13 * flicker, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(232,220,192,0.55)";
  ctx.lineWidth = 2;
  roundedRect(ctx, 358, 348, 22, 36, 9);
  ctx.stroke();
  // Drawer front: Lock 1, its three dials visible even from across the room.
  ctx.fillStyle = state.drawerOpen ? "#241708" : "#54381f";
  roundedRect(ctx, 86, 424, 288, 86, 6);
  ctx.fill();
  ctx.strokeStyle = BRASS_DARK;
  ctx.lineWidth = 3;
  ctx.stroke();
  if (state.drawerOpen) {
    ctx.fillStyle = "#120b04";
    ctx.fillRect(98, 436, 264, 40);
    ctx.fillStyle = BONE;
    ctx.font = "italic 14px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("empty but for dust and a smell of rain", 230, 462);
    ctx.fillStyle = "#3d2812";
    ctx.fillRect(86, 486, 288, 24);
  } else {
    state.drawerSymbols.forEach((symbol, i) => {
      const cx = 140 + i * 78;
      ctx.fillStyle = "#1d2c33";
      ctx.beginPath(); ctx.arc(cx, 458, 27, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = BRASS;
      ctx.lineWidth = 3;
      ctx.stroke();
      drawSymbol(ctx, symbol, cx, 458, 30, "#f3d489");
    });
    ctx.fillStyle = BRASS;
    ctx.beginPath(); ctx.arc(352, 458, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = INK;
    ctx.fillRect(349, 452, 6, 12);
  }
  plate(ctx, 128, 520, state.drawerOpen ? "LOCK 1 — OPEN" : "LOCK 1 · DRAWER", 204);
  // Lower cupboard doors.
  ctx.strokeStyle = "#2c1c0e";
  ctx.lineWidth = 2;
  ctx.strokeRect(86, 552, 132, 34);
  ctx.strokeRect(242, 552, 132, 34);
  ctx.restore();
}

function drawPortholeAndGauge(ctx, state, t) {
  ctx.save();
  const cx = 502, cy = 210, r = 88;
  const sea = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sea.addColorStop(0, "#7fb6b8");
  sea.addColorStop(0.45, "#2e7d8c");
  sea.addColorStop(1, "#0d3d4d");
  ctx.fillStyle = sea;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  // Waves and a drowned bell silhouette rolling past.
  ctx.strokeStyle = "rgba(230,250,250,0.65)";
  ctx.lineWidth = 3;
  for (let row = 0; row < 4; row++) {
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const px = cx - r + (i / 40) * r * 2;
      const py = cy - 30 + row * 34 + Math.sin(i / 4 + t / 500 + row) * 5;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 0.55;
  drawSymbol(ctx, "bell", cx + Math.sin(t / 2600) * 26, cy + 34, 64, "#06222c");
  ctx.globalAlpha = 1;
  ctx.restore();
  ctx.strokeStyle = BRASS_DARK;
  ctx.lineWidth = 12;
  ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = BRASS;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * (r + 4), cy + Math.sin(a) * (r + 4), 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Tide gauge: the red mark at 9 is where the water stopped rising.
  ctx.fillStyle = "#d8cba6";
  roundedRect(ctx, 606, 112, 44, 204, 5);
  ctx.fill();
  ctx.strokeStyle = BRASS_DARK;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "center";
  for (let n = 0; n <= 9; n++) {
    const y = 292 - n * 18;
    ctx.fillStyle = n === 9 ? "#a52f22" : "#31454e";
    ctx.fillText(String(n), 628, y + 5);
    ctx.fillRect(606, y, n % 3 === 0 ? 14 : 8, 2);
  }
  ctx.fillStyle = "rgba(38,120,138,0.55)";
  ctx.fillRect(608, 292 - 9 * 18, 40, 9 * 18 + 20);
  ctx.restore();
}

function drawClock(ctx) {
  // Stopped at 7:10 — the hour the bell drowned, kept by a dead clock.
  ctx.save();
  const cx = 722, cy = 150, r = 54;
  ctx.fillStyle = "#e6d9b8";
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#3a2a16";
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.fillStyle = "#31454e";
  ctx.font = "bold 16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const numerals = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(n, cx + Math.cos(a) * 38, cy + Math.sin(a) * 38);
  });
  ctx.strokeStyle = INK;
  ctx.lineCap = "round";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos((7.17 / 12) * Math.PI * 2 - Math.PI / 2) * 28,
             cy + Math.sin((7.17 / 12) * Math.PI * 2 - Math.PI / 2) * 28);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos((2 / 12) * Math.PI * 2 - Math.PI / 2) * 42,
             cy + Math.sin((2 / 12) * Math.PI * 2 - Math.PI / 2) * 42);
  ctx.stroke();
  ctx.fillStyle = RUST;
  ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawTideChart(ctx) {
  // Pinned crooked. It reads the final code's order aloud, if you let it.
  ctx.save();
  ctx.translate(877, 200);
  ctx.rotate(-0.035);
  ctx.fillStyle = "#e2d3ac";
  ctx.fillRect(-89, -108, 178, 216);
  ctx.strokeStyle = "#8a7648";
  ctx.lineWidth = 2;
  ctx.strokeRect(-89, -108, 178, 216);
  ctx.fillStyle = "#31454e";
  ctx.font = "bold 17px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("TIDE TABLE", 0, -82);
  ctx.font = "italic 12px Georgia, serif";
  ctx.fillText("read high water to low", 0, -62);
  ctx.strokeStyle = "rgba(49,69,78,0.5)";
  ctx.beginPath(); ctx.moveTo(-72, -50); ctx.lineTo(72, -50); ctx.stroke();
  // Shuffled on purpose: the player sorts by height, the chart does not.
  const rows = [
    ["DOOR", "7.7 m"],
    ["SAFE", "9.1 m"],
    ["CLOCK", "6.9 m"],
    ["PORTHOLE", "8.4 m"],
  ];
  ctx.font = "bold 12.5px Georgia, serif";
  rows.forEach((row, i) => {
    const y = -22 + i * 34;
    ctx.textAlign = "left";
    ctx.fillStyle = "#22363f";
    ctx.fillText(row[0], -72, y);
    ctx.textAlign = "right";
    ctx.fillStyle = "#1d5a6b";
    ctx.font = "bold 16px Georgia, serif";
    ctx.fillText(row[1], 72, y);
    ctx.font = "bold 12.5px Georgia, serif";
  });
  ctx.font = "italic 12px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#6e2f26";
  ctx.fillText("the sea keeps the order", 0, 96);
  ctx.fillStyle = RUST;
  ctx.beginPath(); ctx.arc(0, -102, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawSafe(ctx, state) {
  ctx.save();
  ctx.fillStyle = "#22343c";
  roundedRect(ctx, 788, 336, 182, 178, 10);
  ctx.fill();
  ctx.strokeStyle = "#0c1c22";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = "rgba(201,151,63,0.65)";
  ctx.lineWidth = 2;
  roundedRect(ctx, 800, 348, 158, 130, 8);
  ctx.stroke();
  if (state.safeOpen) {
    ctx.fillStyle = "#0a1418";
    roundedRect(ctx, 806, 354, 146, 118, 6);
    ctx.fill();
    ctx.fillStyle = BONE;
    ctx.font = "italic 14px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("a fuse, a violet lens,", 879, 404);
    ctx.fillText("and a note about a key", 879, 426);
    // The door swung wide.
    ctx.fillStyle = "#2c434d";
    ctx.beginPath();
    ctx.moveTo(788, 336); ctx.lineTo(726, 366); ctx.lineTo(726, 496); ctx.lineTo(788, 514);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = BRASS_DARK;
    ctx.stroke();
  } else {
    const cx = 879, cy = 408;
    ctx.fillStyle = "#16262e";
    ctx.beginPath(); ctx.arc(cx, cy, 46, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = BONE;
    ctx.font = "bold 15px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let n = 0; n < 10; n++) {
      const a = (n / 10) * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(String(n), cx + Math.cos(a) * 34, cy + Math.sin(a) * 34);
    }
    ctx.fillStyle = BRASS;
    ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#a52f22";
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - 58); ctx.lineTo(cx + 6, cy - 58); ctx.lineTo(cx, cy - 46);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#0a1418";
    roundedRect(ctx, 836, 466, 86, 26, 4);
    ctx.fill();
    ctx.fillStyle = "#9fe8c9";
    ctx.font = "bold 18px monospace";
    const shown = [0, 1, 2].map((i) => state.safeEntry[i] ?? "·").join(" ");
    ctx.fillText(shown, 879, 480);
  }
  plate(ctx, 812, 522, state.safeOpen ? "LOCK 2 — OPEN" : "LOCK 2 · SAFE DIAL", 134);
  ctx.restore();
}

function drawWinchAndGrate(ctx, state) {
  ctx.save();
  // Winch frame and drum.
  ctx.fillStyle = "#31454e";
  ctx.fillRect(604, 470, 14, 78);
  ctx.fillRect(712, 470, 14, 78);
  ctx.fillStyle = "#22343c";
  roundedRect(ctx, 614, 438, 102, 52, 8);
  ctx.fill();
  ctx.strokeStyle = BRASS_DARK;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = "rgba(201,151,63,0.8)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(628 + i * 18, 442);
    ctx.lineTo(628 + i * 18, 486);
    ctx.stroke();
  }
  if (state.crankFitted) {
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(716, 464); ctx.lineTo(748, 464); ctx.lineTo(748, 500);
    ctx.stroke();
    ctx.fillStyle = "#6e2f26";
    roundedRect(ctx, 738, 496, 20, 30, 6);
    ctx.fill();
  } else {
    ctx.fillStyle = "#0a1418";
    ctx.fillRect(708, 456, 16, 16);
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 2;
    ctx.strokeRect(708, 456, 16, 16);
  }
  // No plate here: the winch speaks for itself, plates are for locks.
  // Chain from drum to grate.
  ctx.strokeStyle = "rgba(20,34,40,0.9)";
  ctx.lineWidth = 4;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.moveTo(665, 490);
  ctx.lineTo(665, state.grateLifted ? 556 : 592);
  ctx.stroke();
  ctx.setLineDash([]);
  // Floor grate, lifted or shut.
  const gy = state.grateLifted ? 548 : 594;
  ctx.fillStyle = "#101e24";
  ctx.fillRect(548, 594, 220, 48);
  ctx.fillStyle = "#2c434d";
  roundedRect(ctx, 548, gy, 220, 40, 4);
  ctx.fill();
  ctx.strokeStyle = "#0a1418";
  ctx.lineWidth = 3;
  for (let x = 566; x < 760; x += 24) {
    ctx.beginPath(); ctx.moveTo(x, gy + 4); ctx.lineTo(x, gy + 36); ctx.stroke();
  }
  if (state.grateLifted && !state.inventory.includes("screwdriver")) {
    ctx.strokeStyle = "#d8d8d8";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(624, 622); ctx.lineTo(676, 622); ctx.stroke();
    ctx.strokeStyle = "#a52f22";
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(676, 622); ctx.lineTo(706, 622); ctx.stroke();
  }
  ctx.restore();
}

function drawShelfAndCrate(ctx) {
  ctx.save();
  ctx.fillStyle = "#4a3220";
  ctx.fillRect(424, 356, 210, 12);
  const books = ["#6e2f26", "#1f4d4a", "#7a5a1e", "#2c2a55", "#5d3418", "#31545e", "#6e2f26"];
  books.forEach((color, i) => {
    ctx.fillStyle = color;
    const h = 52 + ((i * 13) % 18);
    ctx.fillRect(436 + i * 22, 356 - h, 17, h);
    ctx.fillStyle = "rgba(232,220,192,0.75)";
    ctx.fillRect(436 + i * 22, 356 - h + 8, 17, 3);
  });
  ctx.fillRect(604, 282, 10, 22);
  ctx.fillStyle = "#0d3d4d";
  ctx.beginPath(); ctx.ellipse(609, 336, 7, 12, 0.4, 0, Math.PI * 2); ctx.fill();
  // Crate with rope and a gaff.
  ctx.fillStyle = "#5f4128";
  ctx.fillRect(440, 492, 104, 86);
  ctx.strokeStyle = "#2c1c0e";
  ctx.lineWidth = 3;
  ctx.strokeRect(440, 492, 104, 86);
  ctx.beginPath();
  ctx.moveTo(440, 492); ctx.lineTo(544, 578);
  ctx.moveTo(544, 492); ctx.lineTo(440, 578);
  ctx.stroke();
  ctx.strokeStyle = "#b99a62";
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(492, 486, 26, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(492, 486, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawFuseBoxAndLamp(ctx, state, t) {
  ctx.save();
  // Fuse box.
  ctx.fillStyle = "#31454e";
  roundedRect(ctx, 990, 104, 96, 138, 8);
  ctx.fill();
  ctx.strokeStyle = "#0c1c22";
  ctx.lineWidth = 3;
  ctx.stroke();
  if (state.fuseBoxOpen) {
    ctx.fillStyle = "#0a1418";
    roundedRect(ctx, 1000, 116, 76, 100, 5);
    ctx.fill();
    // Two fuse slots; one filled once the glass fuse is seated.
    for (const y of [140, 182]) {
      ctx.fillStyle = "#22343c";
      roundedRect(ctx, 1014, y, 48, 22, 10);
      ctx.fill();
      ctx.strokeStyle = BRASS_DARK;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    if (state.fuseFitted) {
      ctx.fillStyle = "rgba(190,240,255,0.85)";
      roundedRect(ctx, 1022, 144, 32, 14, 7);
      ctx.fill();
      ctx.strokeStyle = "#ffb84d";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(1026, 151); ctx.lineTo(1038, 145); ctx.lineTo(1044, 157); ctx.lineTo(1052, 151);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#a52f22";
      ctx.font = "bold 12px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("EMPTY", 1038, 155);
    }
    ctx.fillStyle = state.lampOn ? "#9fe8c9" : "#5a6e76";
    ctx.beginPath(); ctx.arc(1038, 228, 6, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = BONE;
    ctx.font = "bold 14px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("FUSES", 1038, 140);
    ctx.fillStyle = BRASS;
    for (const [x, y] of [[1004, 118], [1072, 118], [1004, 228], [1072, 228]]) {
      ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x + 4, y); ctx.stroke();
    }
    ctx.fillStyle = "#a52f22";
    ctx.font = "bold 22px Georgia, serif";
    ctx.fillText("⚡", 1038, 196);
  }
  // The box already says FUSES; a second plate only shouts.
  // Signal lamp on its shelf.
  ctx.fillStyle = "#4a3220";
  ctx.fillRect(978, 392, 130, 12);
  const lampCx = 1043, lampCy = 336;
  if (state.lampOn) {
    const beam = ctx.createRadialGradient(lampCx, lampCy, 8, lampCx, lampCy, 260);
    const tint = state.lensFitted ? "167,120,255" : "255,214,130";
    beam.addColorStop(0, `rgba(${tint},0.55)`);
    beam.addColorStop(1, `rgba(${tint},0)`);
    ctx.fillStyle = beam;
    ctx.fillRect(lampCx - 280, lampCy - 280, 560, 560);
  }
  ctx.fillStyle = "#22343c";
  roundedRect(ctx, 1006, 292, 74, 92, 10);
  ctx.fill();
  ctx.strokeStyle = BRASS_DARK;
  ctx.lineWidth = 3;
  ctx.stroke();
  const lensColor = !state.lampOn ? "#3a4a52" : state.lensFitted ? "#a678ff" : "#ffd682";
  ctx.fillStyle = lensColor;
  ctx.beginPath(); ctx.arc(lampCx, lampCy, 30, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = "rgba(20,34,40,0.55)";
  ctx.lineWidth = 2;
  for (const r of [20, 11]) {
    ctx.beginPath(); ctx.arc(lampCx, lampCy, r, 0, Math.PI * 2); ctx.stroke();
  }
  if (state.lampOn) {
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath(); ctx.arc(lampCx - 10, lampCy - 12, 7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = BRASS_DARK;
  ctx.fillRect(1034, 384, 18, 10);
  plate(ctx, 982, 410, state.lensFitted ? "VIOLET LAMP" : "SIGNAL LAMP", 122);
  ctx.restore();
}

function drawDoor(ctx, state, t) {
  ctx.save();
  const x = 1124, y = 86, w = 146, h = 556;
  if (state.escaped) {
    // Dawn through the open door.
    const dawn = ctx.createLinearGradient(0, y, 0, y + h);
    dawn.addColorStop(0, "#f6c66b");
    dawn.addColorStop(0.5, "#e88a5a");
    dawn.addColorStop(1, "#2e7d8c");
    ctx.fillStyle = dawn;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#fff3d0";
    ctx.beginPath(); ctx.arc(x + w / 2, y + 150, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,243,208,0.8)";
    ctx.lineWidth = 3;
    for (let row = 0; row < 5; row++) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = x + (i / 24) * w;
        const py = y + 330 + row * 42 + Math.sin(i / 3 + t / 600) * 4;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    // The door itself, swung toward the viewer.
    ctx.fillStyle = "#1d3a44";
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x - 64, y + 46); ctx.lineTo(x - 64, y + h - 30); ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = BRASS_DARK;
    ctx.lineWidth = 3;
    ctx.stroke();
  } else {
    ctx.fillStyle = "#1d3a44";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "#0a1c22";
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, w, h);
    // Riveted bands and a small barred window.
    ctx.fillStyle = "#274b52";
    for (const by of [y + 70, y + 250, y + 470]) ctx.fillRect(x, by, w, 26);
    ctx.fillStyle = "#0d2c38";
    roundedRect(ctx, x + 38, y + 24, 70, 84, 32);
    ctx.fill();
    ctx.strokeStyle = BRASS_DARK;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = "#101e24";
    ctx.lineWidth = 5;
    for (const bx of [x + 56, x + 73, x + 90]) {
      ctx.beginPath(); ctx.moveTo(bx, y + 28); ctx.lineTo(bx, y + 104); ctx.stroke();
    }
    ctx.fillStyle = BRASS;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.arc(x + 14, y + 40 + i * 96, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + w - 14, y + 40 + i * 96, 4, 0, Math.PI * 2); ctx.fill();
    }
    // Keypad on the door: Lock 3 shows its teeth.
    ctx.fillStyle = "#101e24";
    roundedRect(ctx, x + 30, y + 196, 86, 128, 8);
    ctx.fill();
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "#0a2a1e";
    ctx.fillRect(x + 40, y + 206, 66, 26);
    ctx.fillStyle = "#9fe8c9";
    ctx.font = "bold 19px monospace";
    ctx.textAlign = "center";
    const lockout = performance.now() < state.keypadLockoutUntil;
    ctx.fillText(lockout ? "WAIT" : (state.keypadEntry.padEnd(4, "·")), x + 73, y + 226);
    ctx.font = "bold 13px monospace";
    for (let n = 1; n <= 9; n++) {
      const bx = x + 48 + ((n - 1) % 3) * 25;
      const by = y + 246 + Math.floor((n - 1) / 3) * 25;
      ctx.fillStyle = "#22343c";
      roundedRect(ctx, bx - 10, by - 10, 20, 20, 4);
      ctx.fill();
      ctx.fillStyle = BONE;
      ctx.fillText(String(n), bx, by + 5);
    }
    // Wheel handle.
    ctx.strokeStyle = BRASS_DARK;
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x + 73, y + 392, 30, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(x + 73, y + 392);
      ctx.lineTo(x + 73 + Math.cos(a) * 30, y + 392 + Math.sin(a) * 30);
      ctx.stroke();
    }
    // The chain, until the iron key turns.
    if (!state.chainOpen) {
      ctx.strokeStyle = "#7d8b93";
      ctx.lineWidth = 8;
      ctx.setLineDash([12, 6]);
      ctx.beginPath();
      ctx.moveTo(x - 6, y + 430);
      ctx.quadraticCurveTo(x + w / 2, y + 486, x + w + 4, y + 430);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#22282e";
      roundedRect(ctx, x + 52, y + 448, 42, 50, 7);
      ctx.fill();
      ctx.strokeStyle = BRASS;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath(); ctx.arc(x + 73, y + 448, 13, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = BRASS;
      ctx.beginPath(); ctx.arc(x + 73, y + 468, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(x + 70, y + 468, 6, 14);
    } else {
      ctx.strokeStyle = "#39434a";
      ctx.lineWidth = 6;
      ctx.setLineDash([12, 6]);
      ctx.beginPath();
      ctx.moveTo(x + 6, y + 470);
      ctx.quadraticCurveTo(x + 40, y + 540, x + 20, y + 556);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  plate(ctx, x + 6, y + h - 34, state.escaped ? "LOCK 3 — OPEN" : "LOCK 3 · TIDE DOOR", w - 12);
  ctx.restore();
}

function drawRugAndKeyGlint(ctx, state, t) {
  ctx.save();
  ctx.fillStyle = "#4d2a30";
  roundedRect(ctx, 96, 596, 320, 44, 8);
  ctx.fill();
  ctx.strokeStyle = "#7a4a3a";
  ctx.lineWidth = 3;
  roundedRect(ctx, 108, 604, 296, 28, 6);
  ctx.stroke();
  ctx.strokeStyle = "rgba(201,151,63,0.6)";
  ctx.lineWidth = 2;
  for (let x = 140; x < 400; x += 44) {
    ctx.beginPath();
    ctx.moveTo(x, 618); ctx.lineTo(x + 14, 606); ctx.lineTo(x + 28, 618); ctx.lineTo(x + 14, 630);
    ctx.closePath();
    ctx.stroke();
  }
  if (state.uvRevealed && !state.keyFound) {
    const pulse = 0.6 + Math.sin(t / 220) * 0.4;
    ctx.globalAlpha = pulse;
    drawSymbol(ctx, "key", 356, 616, 34, "#ffe9a8");
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawUvNumerals(ctx, state, t) {
  if (!state.uvRevealed) return;
  ctx.save();
  const pulse = 0.82 + Math.sin(t / 420) * 0.18;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = VIOLET;
  ctx.shadowColor = "#8b5cf6";
  ctx.shadowBlur = 18;
  ctx.font = "bold 44px Georgia, serif";
  ctx.textAlign = "center";
  // Four numerals, one on each thing the tide table names.
  ctx.fillText("6", 826, 382);   // on the safe's own door frame
  ctx.fillText("8", 398, 224);   // on the porthole's brass ring
  ctx.fillText("1", 1197, 252);  // door, above its keypad
  ctx.fillText("3", 722, 232);   // clock, below its face
  ctx.font = "italic bold 19px Georgia, serif";
  ctx.fillText("read the tide, not the numbers", 640, 560);
  ctx.restore();
}

function drawHoverAndRipples(ctx, state, t) {
  ctx.save();
  if (state.hover && !state.panel) {
    const spot = HOTSPOTS.find((h) => h.id === state.hover);
    if (spot) {
      ctx.strokeStyle = "rgba(243,212,137,0.9)";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -t / 40;
      roundedRect(ctx, spot.x, spot.y, spot.w, spot.h, 10);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = "bold 15px Georgia, serif";
      const labelW = ctx.measureText(spot.label).width + 24;
      const lx = Math.min(Math.max(spot.x, 8), 1280 - labelW - 8);
      const ly = Math.max(66, spot.y - 34);
      ctx.fillStyle = "rgba(8,24,30,0.92)";
      roundedRect(ctx, lx, ly, labelW, 28, 6);
      ctx.fill();
      ctx.strokeStyle = BRASS;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = "#f3d489";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(spot.label, lx + 12, ly + 15);
    }
  }
  for (const ripple of state.ripples) {
    const age = (t - ripple.at) / 450;
    if (age < 0 || age > 1) continue;
    ctx.strokeStyle = `rgba(243,212,137,${0.8 * (1 - age)})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(ripple.x, ripple.y, 8 + age * 34, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawRoom(ctx, state, t) {
  ctx.save();
  if (performance.now() < state.shakeUntil) {
    ctx.translate(Math.sin(t / 18) * 4, Math.cos(t / 23) * 3);
  }
  drawWallsAndFloor(ctx, state, t);
  drawStainedGlass(ctx, t);
  drawPortholeAndGauge(ctx, state, t);
  drawClock(ctx);
  drawTideChart(ctx);
  drawShelfAndCrate(ctx);
  drawDesk(ctx, state, t);
  drawSafe(ctx, state);
  drawWinchAndGrate(ctx, state);
  drawFuseBoxAndLamp(ctx, state, t);
  drawRugAndKeyGlint(ctx, state, t);
  drawDoor(ctx, state, t);
  drawUvNumerals(ctx, state, t);
  // Hanging bulb, swinging a little too much for a still room.
  const sway = Math.sin(t / 1700) * 12;
  ctx.strokeStyle = "#101e24";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(372, 58);
  ctx.lineTo(372 + sway, 128);
  ctx.stroke();
  const bulbGlow = ctx.createRadialGradient(372 + sway, 140, 4, 372 + sway, 140, 190);
  bulbGlow.addColorStop(0, "rgba(255,220,150,0.34)");
  bulbGlow.addColorStop(1, "rgba(255,220,150,0)");
  ctx.fillStyle = bulbGlow;
  ctx.fillRect(162, 58, 420, 300);
  ctx.fillStyle = "#ffe2a0";
  ctx.beginPath(); ctx.arc(372 + sway, 140, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = BRASS_DARK;
  ctx.lineWidth = 3;
  ctx.stroke();
  drawHoverAndRipples(ctx, state, t);
  // Vignette: the corners are not to be trusted.
  const vignette = ctx.createRadialGradient(640, 360, 340, 640, 360, 820);
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(2,10,13,0.55)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 58, 1280, 590);
  ctx.restore();
}

// panels.js — close-ups with weight: symbol dials, a rotary safe dial,
// a keypad that remembers, the log page, and the clue journal.

import { roundedRect, drawSymbol } from "./room-art.js";
import { CLUE_TEXT } from "./puzzles.js";
import { ITEMS, CLUE_TOTAL } from "./state.js";

const BONE = "#e8dcc0";
const BRASS = "#c9973f";

export const PANEL = { x: 330, y: 118, w: 620, h: 452 };

function panelShell(ctx, title, subtitle) {
  ctx.save();
  ctx.fillStyle = "rgba(3,14,18,0.72)";
  ctx.fillRect(0, 58, 1280, 590);
  const { x, y, w, h } = PANEL;
  const body = ctx.createLinearGradient(0, y, 0, y + h);
  body.addColorStop(0, "#1d3a44");
  body.addColorStop(1, "#10262e");
  ctx.fillStyle = body;
  roundedRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#f3d489";
  ctx.font = "bold 30px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(title, x + w / 2, y + 52);
  ctx.fillStyle = "rgba(232,220,192,0.85)";
  ctx.font = "italic 17px Georgia, serif";
  ctx.fillText(subtitle, x + w / 2, y + 84);
  // Close cross.
  ctx.strokeStyle = BONE;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + w - 42, y + 24); ctx.lineTo(x + w - 22, y + 44);
  ctx.moveTo(x + w - 22, y + 24); ctx.lineTo(x + w - 42, y + 44);
  ctx.stroke();
  ctx.restore();
}

export function panelCloseHit(px, py) {
  const { x, y, w } = PANEL;
  return px > x + w - 56 && px < x + w - 8 && py > y + 10 && py < y + 58;
}

export function drawerDialCenters() {
  return [0, 1, 2].map((i) => ({ x: 490 + i * 150, y: 330, r: 62 }));
}

function drawDrawerPanel(ctx, state) {
  panelShell(ctx, "LOCK 1 · THE DESK DRAWER", "Three symbol dials. Click a dial to turn it. The window remembers the order.");
  drawerDialCenters().forEach((dial, i) => {
    ctx.save();
    ctx.fillStyle = "#16262e";
    ctx.beginPath(); ctx.arc(dial.x, dial.y, dial.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = "rgba(201,151,63,0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(dial.x, dial.y, dial.r - 12, 0, Math.PI * 2); ctx.stroke();
    drawSymbol(ctx, state.drawerSymbols[i], dial.x, dial.y - 8, 62, "#f3d489");
    ctx.fillStyle = BONE;
    ctx.font = "bold 16px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(state.drawerSymbols[i].toUpperCase(), dial.x, dial.y + 40);
    ctx.fillStyle = "#a52f22";
    ctx.beginPath();
    ctx.moveTo(dial.x - 8, dial.y - dial.r - 16);
    ctx.lineTo(dial.x + 8, dial.y - dial.r - 16);
    ctx.lineTo(dial.x, dial.y - dial.r - 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });
  ctx.save();
  ctx.fillStyle = "rgba(232,220,192,0.8)";
  ctx.font = "italic 16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(state.clues.has("glass")
    ? "You have seen this order before, in coloured glass."
    : "Six symbols, three dials, one right order. Something in this room shows it.", 640, 492);
  ctx.restore();
}

export function safeDialCenter() {
  return { x: 560, y: 352, r: 108 };
}

export function safeDigitAt(px, py, dialAngle = 0) {
  const { x, y, r } = safeDialCenter();
  const dx = px - x, dy = py - y;
  const dist = Math.hypot(dx, dy);
  if (dist < r * 0.42 || dist > r * 1.12) return null;
  // The labels rotate with the dial, so un-rotate the click to name one.
  let angle = Math.atan2(dy, dx) + Math.PI / 2 - dialAngle;
  angle = ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  return Math.round((angle / (Math.PI * 2)) * 10) % 10;
}

function drawSafePanel(ctx, state) {
  panelShell(ctx, "LOCK 2 · THE WALL SAFE", "A rotary dial. Click each digit in turn: three digits, one story.");
  const { x, y, r } = safeDialCenter();
  ctx.save();
  ctx.fillStyle = "#16262e";
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = "rgba(201,151,63,0.4)";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r - 26, 0, Math.PI * 2); ctx.stroke();
  ctx.font = "bold 30px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  // Ease the dial toward the pointer with a heavy, ratcheted turn.
  if (state.safeDialSpin) {
    const age = Math.min(1, (performance.now() - state.safeDialSpin.at) / 520);
    const ease = 1 - Math.pow(1 - age, 3);
    state.safeDialAngle = state.safeDialSpin.from
      + (state.safeDialSpin.to - state.safeDialSpin.from) * ease;
    if (age >= 1) state.safeDialSpin = null;
  }
  for (let n = 0; n < 10; n++) {
    const a = (n / 10) * Math.PI * 2 - Math.PI / 2 + state.safeDialAngle;
    const entered = state.safeEntry.includes(n);
    ctx.fillStyle = entered ? "#9fe8c9" : BONE;
    ctx.fillText(String(n), x + Math.cos(a) * (r - 26), y + Math.sin(a) * (r - 26));
    ctx.strokeStyle = "rgba(232,220,192,0.5)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r - 8), y + Math.sin(a) * (r - 8));
    ctx.lineTo(x + Math.cos(a) * (r - 16), y + Math.sin(a) * (r - 16));
    ctx.stroke();
  }
  ctx.fillStyle = BRASS;
  ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2a1e0e";
  ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#a52f22";
  ctx.beginPath();
  ctx.moveTo(x - 9, y - r - 20); ctx.lineTo(x + 9, y - r - 20); ctx.lineTo(x, y - r - 4);
  ctx.closePath();
  ctx.fill();
  // Entry readout and the log page's riddle, side by side.
  ctx.fillStyle = "#0a1418";
  roundedRect(ctx, 726, 262, 168, 64, 8);
  ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#9fe8c9";
  ctx.font = "bold 38px monospace";
  const shown = [0, 1, 2].map((i) => state.safeEntry[i] ?? "·").join(" ");
  ctx.fillText(shown, 810, 296);
  ctx.fillStyle = BONE;
  ctx.font = "italic 16px Georgia, serif";
  const lines = state.clues.has("drawer")
    ? ["'Safe turns to the hour", "the bell drowned, then", "the tide mark where", "she stopped.'"]
    : ["The dial wants three", "digits. The room knows", "them; you have not", "asked it yet."];
  lines.forEach((line, i) => ctx.fillText(line, 810, 366 + i * 26));
  ctx.restore();
}

export function keypadButtons() {
  const buttons = [];
  const labels = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "clear", "0", "enter"];
  labels.forEach((label, i) => {
    buttons.push({
      label,
      x: 512 + (i % 3) * 92,
      y: 300 + Math.floor(i / 3) * 62,
      w: 80,
      h: 52,
    });
  });
  return buttons;
}

function drawKeypadPanel(ctx, state) {
  panelShell(ctx, "LOCK 3 · THE TIDE DOOR", "Four digits. Read the tide, not the numbers. Guessing feeds the water.");
  ctx.save();
  const lockout = performance.now() < state.keypadLockoutUntil;
  ctx.fillStyle = "#0a2a1e";
  roundedRect(ctx, 512, 216, 256, 62, 8);
  ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = lockout ? "#ff9a8a" : "#9fe8c9";
  ctx.font = "bold 40px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(lockout ? "WAIT" : state.keypadEntry.padEnd(4, "·").split("").join(" "), 640, 248);
  for (const btn of keypadButtons()) {
    ctx.fillStyle = btn.label === "enter" ? "#1f4d3a" : btn.label === "clear" ? "#4d2a26" : "#22343c";
    roundedRect(ctx, btn.x, btn.y, btn.w, btn.h, 9);
    ctx.fill();
    ctx.strokeStyle = "rgba(201,151,63,0.7)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = BONE;
    ctx.font = "bold 24px Georgia, serif";
    const text = btn.label === "clear" ? "CLR" : btn.label === "enter" ? "OPEN" : btn.label;
    ctx.fillText(text, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1);
  }
  ctx.fillStyle = "rgba(232,220,192,0.85)";
  ctx.font = "italic 16px Georgia, serif";
  ctx.fillText(state.uvRevealed
    ? "Violet numerals, tide-table order. You already know this code."
    : "You have not seen the numerals yet. The lamp knows a colour you have not tried.", 640, 566 - 24);
  ctx.restore();
}

function drawJournalPanel(ctx, state) {
  panelShell(ctx, `CLUE JOURNAL · ${state.clues.size} OF ${CLUE_TOTAL}`, "Everything the room has told you, in the order it told you.");
  ctx.save();
  ctx.textAlign = "left";
  let y = 238;
  if (state.clues.size === 0) {
    ctx.fillStyle = BONE;
    ctx.font = "italic 18px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Nothing yet. The stained glass is a good first look.", 640, 330);
  }
  for (const id of state.clues) {
    ctx.fillStyle = BRASS;
    ctx.beginPath(); ctx.arc(392, y - 6, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = BONE;
    ctx.font = "16px Georgia, serif";
    wrapText(ctx, CLUE_TEXT[id], 412, y, 500, 21);
    y += CLUE_TEXT[id].length > 78 ? 52 : 34;
    if (y > 540) break;
  }
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "";
  let cy = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = trial;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}

function drawEndPanel(ctx, state) {
  const won = state.escaped;
  panelShell(ctx,
    won ? "YOU ARE OUT" : "THE ROOM KEEPS YOU",
    won ? "Dawn, salt air, and a bell somewhere under the water, still counting."
        : "The air ran out. The tide table will be read by the next keeper.");
  ctx.save();
  ctx.textAlign = "center";
  const minutes = Math.floor((3600 - state.airSeconds) / 60);
  const seconds = Math.floor((3600 - state.airSeconds) % 60);
  const stats = [
    ["Time in the vault", `${minutes}m ${String(seconds).padStart(2, "0")}s`],
    ["Air to spare", `${Math.max(0, Math.floor(state.airSeconds / 60))} minutes`],
    ["Clues chained", `${state.clues.size} of ${CLUE_TOTAL}`],
    ["Locks opened", `${[state.drawerOpen, state.safeOpen, state.escaped].filter(Boolean).length} of 3`],
    ["Hints taken", String(state.hintsUsed)],
    ["Wrong tries", String(state.wrongTries)],
    ["Items carried out", state.inventory.map((id) => ITEMS[id].name).join(", ") || "none"],
  ];
  let y = 252;
  for (const [label, value] of stats) {
    ctx.fillStyle = "rgba(232,220,192,0.75)";
    ctx.font = "16px Georgia, serif";
    ctx.textAlign = "right";
    ctx.fillText(label, 612, y);
    ctx.fillStyle = "#f3d489";
    ctx.font = "bold 17px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillText(value.length > 42 ? `${value.slice(0, 42)}…` : value, 632, y);
    y += 36;
  }
  ctx.fillStyle = "#1f4d3a";
  roundedRect(ctx, 540, 506, 200, 48, 10);
  ctx.fill();
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = BONE;
  ctx.font = "bold 19px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("PLAY AGAIN", 640, 537);
  ctx.restore();
}

export function playAgainHit(px, py) {
  return px > 540 && px < 740 && py > 506 && py < 554;
}

export function drawPanel(ctx, state) {
  if (!state.panel) return;
  if (state.panel === "drawer") drawDrawerPanel(ctx, state);
  else if (state.panel === "safe") drawSafePanel(ctx, state);
  else if (state.panel === "keypad") drawKeypadPanel(ctx, state);
  else if (state.panel === "journal") drawJournalPanel(ctx, state);
  else if (state.panel === "win" || state.panel === "lose") drawEndPanel(ctx, state);
}

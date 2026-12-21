// hud.js — title, objective, air, lock pips, inventory, and the message
// line. The inventory is always on screen: what you have found is the game.

import { roundedRect, drawSymbol } from "./room-art.js";
import { ITEMS, CLUE_TOTAL, currentObjective, locksOpen } from "./state.js";
import { hintReady } from "./puzzles.js";

const BONE = "#e8dcc0";
const BRASS = "#c9973f";

export const SLOT = { x: 196, y: 654, size: 58, gap: 8, count: 6 };
export const HINT_BUTTON = { x: 1104, y: 10, w: 78, h: 38 };
export const JOURNAL_BUTTON = { x: 994, y: 10, w: 100, h: 38 };
export const MUTE_BUTTON = { x: 1192, y: 10, w: 78, h: 38 };

export function slotAt(px, py) {
  for (let i = 0; i < SLOT.count; i++) {
    const x = SLOT.x + i * (SLOT.size + SLOT.gap);
    if (px >= x && px <= x + SLOT.size && py >= SLOT.y && py <= SLOT.y + SLOT.size) return i;
  }
  return null;
}

export function slotCenter(index) {
  return {
    x: SLOT.x + index * (SLOT.size + SLOT.gap) + SLOT.size / 2,
    y: SLOT.y + SLOT.size / 2,
  };
}

function drawItemGlyph(ctx, glyph, cx, cy) {
  ctx.save();
  if (glyph === "crank") {
    ctx.strokeStyle = "#f3d489";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy + 12); ctx.lineTo(cx - 14, cy - 6); ctx.lineTo(cx + 8, cy - 6);
    ctx.stroke();
    ctx.fillStyle = "#a52f22";
    roundedRect(ctx, cx + 4, cy - 16, 12, 20, 5);
    ctx.fill();
  } else if (glyph === "page") {
    ctx.fillStyle = "#e2d3ac";
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 17); ctx.lineTo(cx + 8, cy - 17); ctx.lineTo(cx + 15, cy - 9);
    ctx.lineTo(cx + 15, cy + 17); ctx.lineTo(cx - 13, cy + 17);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#7a5a1e";
    ctx.lineWidth = 2;
    for (const dy of [-6, 1, 8]) {
      ctx.beginPath(); ctx.moveTo(cx - 8, cy + dy); ctx.lineTo(cx + 10, cy + dy); ctx.stroke();
    }
  } else if (glyph === "driver") {
    ctx.strokeStyle = "#d8d8d8";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx - 16, cy + 14); ctx.lineTo(cx + 4, cy - 6); ctx.stroke();
    ctx.strokeStyle = "#a52f22";
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(cx + 4, cy - 6); ctx.lineTo(cx + 15, cy - 17); ctx.stroke();
  } else if (glyph === "fuse") {
    ctx.fillStyle = "rgba(190,240,255,0.9)";
    roundedRect(ctx, cx - 17, cy - 8, 34, 16, 8);
    ctx.fill();
    ctx.strokeStyle = "#ffb84d";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy); ctx.lineTo(cx - 4, cy - 5); ctx.lineTo(cx + 3, cy + 5); ctx.lineTo(cx + 13, cy);
    ctx.stroke();
    ctx.fillStyle = BRASS;
    ctx.fillRect(cx - 20, cy - 6, 5, 12);
    ctx.fillRect(cx + 15, cy - 6, 5, 12);
  } else if (glyph === "lens") {
    const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 22);
    glow.addColorStop(0, "rgba(195,155,255,0.95)");
    glow.addColorStop(1, "rgba(139,92,246,0.15)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, cy, 21, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#c39bff";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.beginPath(); ctx.arc(cx - 5, cy - 6, 4, 0, Math.PI * 2); ctx.fill();
  } else if (glyph === "key") {
    drawSymbol(ctx, "key", cx, cy, 38, "#f3d489");
  }
  ctx.restore();
}

function topButton(ctx, btn, label, active) {
  ctx.save();
  ctx.fillStyle = active ? "#5d4310" : "#16262e";
  roundedRect(ctx, btn.x, btn.y, btn.w, btn.h, 8);
  ctx.fill();
  ctx.strokeStyle = active ? "#f3d489" : "rgba(201,151,63,0.65)";
  ctx.lineWidth = active ? 2.5 : 1.5;
  ctx.stroke();
  ctx.fillStyle = active ? "#ffe9a8" : BONE;
  ctx.font = "bold 14px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1);
  ctx.restore();
}

export function drawHud(ctx, state, muted) {
  ctx.save();
  // Top bar.
  ctx.fillStyle = "#0a1f27";
  ctx.fillRect(0, 0, 1280, 58);
  ctx.fillStyle = BRASS;
  ctx.fillRect(0, 58, 1280, 2);
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f3d489";
  ctx.font = "bold 24px Georgia, serif";
  ctx.fillText("THE TIDE VAULT", 18, 22);
  ctx.fillStyle = "rgba(232,220,192,0.85)";
  ctx.font = "italic 13px Georgia, serif";
  ctx.fillText("3 locks · 9 clues · 60 minutes of air", 18, 45);
  // Objective, centred where the eye lands first.
  ctx.textAlign = "center";
  ctx.fillStyle = BONE;
  ctx.font = "16px Georgia, serif";
  const objective = currentObjective(state);
  ctx.fillText(objective.length > 74 ? `${objective.slice(0, 74)}…` : objective, 640, 22);
  // Lock pips and clue count.
  const open = locksOpen(state);
  for (let i = 0; i < 3; i++) {
    const x = 560 + i * 44;
    ctx.fillStyle = i < open ? "#2e7d5b" : "#3a2a16";
    roundedRect(ctx, x, 34, 36, 18, 5);
    ctx.fill();
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = i < open ? "#d8ffe9" : "#c9b489";
    ctx.font = "bold 11px Georgia, serif";
    ctx.fillText(i < open ? "OPEN" : `LOCK ${i + 1}`, x + 18, 44);
  }
  ctx.fillStyle = "rgba(232,220,192,0.9)";
  ctx.font = "bold 13px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText(`clues ${state.clues.size}/${CLUE_TOTAL}`, 700, 44);
  // Air gauge.
  const airFrac = Math.max(0, state.airSeconds / 3600);
  ctx.fillStyle = "#16262e";
  roundedRect(ctx, 792, 34, 120, 16, 8);
  ctx.fill();
  ctx.fillStyle = airFrac > 0.25 ? "#4db6c9" : "#e05a4d";
  if (airFrac > 0) {
    roundedRect(ctx, 794, 36, Math.max(8, 116 * airFrac), 12, 6);
    ctx.fill();
  }
  ctx.fillStyle = BONE;
  ctx.font = "bold 13px Georgia, serif";
  const mm = Math.floor(Math.max(0, state.airSeconds) / 60);
  const ss = Math.floor(Math.max(0, state.airSeconds) % 60);
  ctx.fillText(`AIR ${mm}:${String(ss).padStart(2, "0")}`, 792, 20);
  topButton(ctx, JOURNAL_BUTTON, "JOURNAL", state.panel === "journal");
  topButton(ctx, HINT_BUTTON, hintReady(state) ? "HINT !" : "HINT", hintReady(state));
  topButton(ctx, MUTE_BUTTON, muted ? "MUTED" : "SOUND", false);

  // Bottom bar: inventory left, the room's voice right.
  ctx.fillStyle = "#0a1f27";
  ctx.fillRect(0, 648, 1280, 72);
  ctx.fillStyle = BRASS;
  ctx.fillRect(0, 646, 1280, 2);
  ctx.fillStyle = "#f3d489";
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("INVENTORY", 18, 676);
  ctx.fillStyle = "rgba(232,220,192,0.7)";
  ctx.font = "italic 12px Georgia, serif";
  ctx.fillText("click to select,", 18, 694);
  ctx.fillText("then use it", 18, 708);
  for (let i = 0; i < SLOT.count; i++) {
    const x = SLOT.x + i * (SLOT.size + SLOT.gap);
    const id = state.inventory[i];
    const selected = id && state.selected === id;
    ctx.fillStyle = selected ? "#3d2f10" : "#132830";
    roundedRect(ctx, x, SLOT.y, SLOT.size, SLOT.size, 9);
    ctx.fill();
    ctx.strokeStyle = selected ? "#ffe9a8" : "rgba(201,151,63,0.55)";
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    if (id) {
      drawItemGlyph(ctx, ITEMS[id].glyph, x + SLOT.size / 2, SLOT.y + 24);
      ctx.fillStyle = selected ? "#ffe9a8" : BONE;
      ctx.font = "bold 9.5px Georgia, serif";
      ctx.textAlign = "center";
      const name = { crank: "CRANK", logpage: "LOG PAGE", screwdriver: "DRIVER", fuse: "FUSE", lens: "LENS", ironkey: "KEY" }[id];
      ctx.fillText(name, x + SLOT.size / 2, SLOT.y + 50);
    } else {
      ctx.fillStyle = "rgba(232,220,192,0.28)";
      ctx.font = "bold 13px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(String(i + 1), x + SLOT.size / 2, SLOT.y + 32);
    }
  }
  // Message, wrapped into the space beside the inventory.
  ctx.fillStyle = BONE;
  ctx.font = "16.5px Georgia, serif";
  ctx.textAlign = "left";
  wrapMessage(ctx, state.message, 612, 672, 648, 22, 2);
  ctx.restore();
}

function wrapMessage(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  lines.slice(0, maxLines).forEach((l, i) => {
    const shown = i === maxLines - 1 && lines.length > maxLines ? `${l}…` : l;
    ctx.fillText(shown, x, y + i * lineHeight);
  });
}

export function drawFlyItem(ctx, state) {
  if (!state.flyItem) return;
  const age = (performance.now() - state.flyItem.startedAt) / 620;
  if (age >= 1) {
    state.flyItem = null;
    return;
  }
  const index = Math.max(0, state.inventory.indexOf(state.flyItem.id));
  const target = slotCenter(index);
  const ease = 1 - Math.pow(1 - age, 3);
  const x = state.flyItem.fromX + (target.x - state.flyItem.fromX) * ease;
  const y = state.flyItem.fromY + (target.y - state.flyItem.fromY) * ease
    - Math.sin(age * Math.PI) * 70;
  ctx.save();
  ctx.globalAlpha = 0.35 + ease * 0.65;
  ctx.fillStyle = "rgba(243,212,137,0.25)";
  ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.fill();
  drawItemGlyph(ctx, ITEMS[state.flyItem.id].glyph, x, y);
  ctx.restore();
}

// main.js — input and the frame loop. Clicks land on hotspots, panels,
// inventory slots and HUD buttons; keys mirror them for keyboard players.

import { freshState, say } from "./state.js";
import { drawRoom, HOTSPOTS } from "./room-art.js";
import { drawPanel, panelCloseHit, drawerDialCenters, safeDigitAt, keypadButtons, playAgainHit } from "./panels.js";
import { drawHud, drawFlyItem, slotAt, HINT_BUTTON, JOURNAL_BUTTON, MUTE_BUTTON } from "./hud.js";
import {
  examineHotspot, useDrawer, useWinch, useSafe, useFuseBox, useLamp,
  useDoor, pressKeypad, takeHint,
} from "./puzzles.js";
import { sfx, toggleMute } from "./audio.js";
import { applyShotPreset } from "./shots.js";

const canvas = document.getElementById("room");
const ctx = canvas.getContext("2d");
let state = freshState();
let muted = false;
let lastTick = performance.now();

const shotName = new URLSearchParams(location.search).get("shot");
const isShot = applyShotPreset(state, shotName);

function toRoomCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 720,
  };
}

function inButton(btn, x, y) {
  return x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h;
}

function hotspotAt(x, y) {
  // Later hotspots sit on top of earlier ones (door over lamp shelf, etc).
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const spot = HOTSPOTS[i];
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
  }
  return null;
}

function handlePanelClick(x, y) {
  if (state.panel === "win" || state.panel === "lose") {
    if (playAgainHit(x, y)) {
      state = freshState();
      say(state, "The tide door seals again. Three locks. Nine clues. Sixty minutes of air.");
      sfx.bell();
    }
    return;
  }
  if (panelCloseHit(x, y)) {
    state.panel = null;
    sfx.click();
    return;
  }
  if (state.panel === "drawer") {
    const dials = drawerDialCenters();
    for (let i = 0; i < dials.length; i++) {
      if (Math.hypot(x - dials[i].x, y - dials[i].y) <= dials[i].r + 8) {
        useDrawer(state, i);
        return;
      }
    }
    return;
  }
  if (state.panel === "safe") {
    const digit = safeDigitAt(x, y, state.safeDialAngle);
    if (digit !== null) useSafe(state, digit);
    return;
  }
  if (state.panel === "keypad") {
    for (const btn of keypadButtons()) {
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
        pressKeypad(state, btn.label);
        return;
      }
    }
  }
}

function handleRoomClick(spot) {
  if (!spot) return;
  switch (spot.id) {
    case "drawer": useDrawer(state, null); break;
    case "safe": useSafe(state, null); break;
    case "winch": useWinch(state); break;
    case "fusebox": useFuseBox(state); break;
    case "lamp": useLamp(state); break;
    case "door": useDoor(state); break;
    default: examineHotspot(state, spot.id); break;
  }
}

canvas.addEventListener("pointermove", (event) => {
  const { x, y } = toRoomCoords(event);
  const spot = state.panel ? null : hotspotAt(x, y);
  state.hover = spot ? spot.id : null;
});

canvas.addEventListener("pointerdown", (event) => {
  const { x, y } = toRoomCoords(event);
  // Once the room has won or lost, only Play Again answers.
  if (state.escaped || state.drowned) {
    handlePanelClick(x, y);
    return;
  }
  if (state.safePending) return; // let the dial finish its turn
  state.ripples.push({ x, y, at: performance.now() });
  if (state.ripples.length > 6) state.ripples.shift();
  if (inButton(HINT_BUTTON, x, y)) { takeHint(state); return; }
  if (inButton(JOURNAL_BUTTON, x, y)) {
    state.panel = state.panel === "journal" ? null : "journal";
    sfx.click();
    return;
  }
  if (inButton(MUTE_BUTTON, x, y)) {
    muted = toggleMute();
    say(state, muted ? "Sound off. The dripping continues without you." : "Sound on. Clicks, dials, and a bell under water.");
    return;
  }
  const slot = slotAt(x, y);
  if (slot !== null) {
    const id = state.inventory[slot];
    if (id) {
      state.selected = state.selected === id ? null : id;
      sfx.click();
      if (id === "logpage" && state.selected === id) {
        say(state, "Torn log page: 'Safe: read the number under the short hand, then the long hand, then the red mark.'");
      }
    }
    return;
  }
  if (state.panel) {
    handlePanelClick(x, y);
    return;
  }
  handleRoomClick(hotspotAt(x, y));
});

window.addEventListener("keydown", (event) => {
  const key = event.key;
  if (state.escaped || state.drowned) return; // Play Again is a click, not a key
  if (state.safePending) return; // Esc and J wait for the dial
  if (key === "Escape") {
    state.panel = null;
    return;
  }
  if (key === "h" || key === "H") { takeHint(state); return; }
  if (key === "j" || key === "J") {
    state.panel = state.panel === "journal" ? null : "journal";
    return;
  }
  if (key >= "1" && key <= "6" && state.panel !== "keypad" && state.panel !== "safe") {
    const id = state.inventory[Number(key) - 1];
    if (id) state.selected = state.selected === id ? null : id;
    return;
  }
  if (state.panel === "keypad") {
    if (key >= "0" && key <= "9") pressKeypad(state, key);
    else if (key === "Enter") pressKeypad(state, "enter");
    else if (key === "Backspace") pressKeypad(state, "clear");
    return;
  }
  if (state.panel === "safe" && key >= "0" && key <= "9") {
    useSafe(state, Number(key));
    return;
  }
  if (state.panel === "drawer" && key >= "1" && key <= "3") {
    useDrawer(state, Number(key) - 1);
  }
});

function frame(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (!isShot && !state.escaped && !state.drowned) {
    state.airSeconds -= dt;
    if (state.airSeconds <= 0) {
      state.airSeconds = 0;
      state.drowned = true;
      state.panel = "lose";
      say(state, "The air ran out. The room keeps its locks, and its keeper's secrets.");
      sfx.bell();
    }
  }
  ctx.clearRect(0, 0, 1280, 720);
  drawRoom(ctx, state, now);
  drawPanel(ctx, state);
  drawHud(ctx, state, muted);
  drawFlyItem(ctx, state);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

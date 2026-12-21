// shots.js — screenshot presets: real states of the real game, reached by
// ?shot=cover|dial|violet|escape, so the maker's screenshots show the room
// mid-chain, at the safe dial, under violet light, and at the open door.

import { say } from "./state.js";

export function applyShotPreset(state, name) {
  if (!name) return false;
  state.airSeconds = 41 * 60 + 12;
  if (name === "cover") {
    // Mid-chain: Lock 1 open, crank fitted, four items carried, Lock 2 next.
    state.clues = new Set(["glass", "logbook", "drawer", "clock", "gauge", "chart"]);
    state.drawerSymbols = ["wave", "moon", "bell"];
    state.drawerOpen = true;
    state.crankFitted = true;
    state.grateLifted = true;
    state.inventory = ["crank", "logpage", "screwdriver"];
    state.selected = "screwdriver";
    state.hover = "safe";
    say(state, "Wave, moon, bell opened the drawer. The log page: short hand, long hand, red mark — the safe dial is next.");
    return true;
  }
  if (name === "dial") {
    state.clues = new Set(["glass", "logbook", "drawer", "clock", "gauge"]);
    state.drawerSymbols = ["wave", "moon", "bell"];
    state.drawerOpen = true;
    state.crankFitted = true;
    state.grateLifted = true;
    state.inventory = ["crank", "logpage", "screwdriver"];
    state.safeEntry = [7, 2];
    state.safeDialAngle = -(2 / 10) * Math.PI * 2; // 2 resting at the pointer
    state.panel = "safe";
    say(state, "The safe dial turns with weight. Two digits entered; the tide gauge knows the third.");
    return true;
  }
  if (name === "violet") {
    state.clues = new Set(["glass", "logbook", "drawer", "clock", "gauge", "chart", "safe", "lamp", "door"]);
    state.drawerSymbols = ["wave", "moon", "bell"];
    state.drawerOpen = true;
    state.crankFitted = true;
    state.grateLifted = true;
    state.safeOpen = true;
    state.fuseBoxOpen = true;
    state.fuseFitted = true;
    state.lampOn = true;
    state.lensFitted = true;
    state.uvRevealed = true;
    state.inventory = ["crank", "logpage", "screwdriver", "fuse", "lens"];
    state.selected = "lens";
    say(state, "Violet light wakes the writing: a numeral on each place the tide table names. Match them by height, high water to low.");
    return true;
  }
  if (name === "escape") {
    state.clues = new Set(["glass", "logbook", "drawer", "clock", "gauge", "chart", "safe", "lamp", "door"]);
    state.drawerSymbols = ["wave", "moon", "bell"];
    state.drawerOpen = true;
    state.crankFitted = true;
    state.grateLifted = true;
    state.safeOpen = true;
    state.fuseBoxOpen = true;
    state.fuseFitted = true;
    state.lampOn = true;
    state.lensFitted = true;
    state.uvRevealed = true;
    state.keyFound = true;
    state.chainOpen = true;
    state.escaped = true;
    state.inventory = ["crank", "logpage", "screwdriver", "fuse", "lens", "ironkey"];
    state.airSeconds = 23 * 60 + 40;
    say(state, "High water to low, numeral by numeral — the tide door opens on dawn.");
    return true;
  }
  return false;
}

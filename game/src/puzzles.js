// puzzles.js — nine clues in one chain. Every lock is opened by the clue
// before it, and the final keypad punishes guessing with rising water.

import { addClue, giveItem, hasItem, say } from "./state.js";
import { sfx } from "./audio.js";

export const SYMBOLS = ["wave", "moon", "bell", "star", "anchor", "key"];
export const DRAWER_CODE = ["wave", "moon", "bell"]; // the stained glass, left to right
export const SAFE_CODE = [7, 2, 9]; // clock hour, clock minute-hand, red tide mark
export const DOOR_CODE = "6813"; // safe, porthole, door, clock — tide table order

export const CLUE_TEXT = {
  glass: "Stained glass, left to right: WAVE, MOON, BELL.",
  logbook: "Logbook: 'Drawer keeps the window's order.'",
  drawer: "Log page: short hand, long hand, red mark.",
  clock: "Clock stopped at 7:10, when the bell drowned.",
  gauge: "Tide gauge red mark: 9, where water stopped.",
  chart: "Tide table lists heights. Read high to low.",
  safe: "Safe note: 'Key sleeps under the rug.'",
  lamp: "Violet numerals glow on four named things.",
  door: "Keypad scratch: 'Read the tide, not the numbers.'",
};

function progress(state) {
  state.lastProgressAt = performance.now();
}

export function examineHotspot(state, id) {
  switch (id) {
    case "glass":
      addClue(state, "glass");
      say(state, "Three panes in plain sight: a wave, a moon, a bell. The keeper looked at this every day.");
      sfx.click();
      return;
    case "logbook":
      addClue(state, "logbook");
      say(state, "Last entry, water-spotted: 'Drawer keeps the window's order. I never wrote it down. I never had to.'");
      sfx.click();
      return;
    case "porthole":
      say(state, state.uvRevealed
        ? "Violet writing on the brass ring: a glowing 8. Outside, the drowned bell rolls past."
        : "The sea is higher than the floor and patient about it. Something bell-shaped drifts past.");
      sfx.splash();
      return;
    case "gauge":
      addClue(state, "gauge");
      say(state, "Tide gauge. The water stopped at the red mark: 9. For now.");
      sfx.click();
      return;
    case "clock":
      addClue(state, "clock");
      say(state, state.uvRevealed
        ? "Stopped at 7:10, and violet light shows a 3 burned into its face."
        : "Stopped at 7:10 — the hour the bell drowned. The second hand twitches and gives up.");
      sfx.click();
      return;
    case "chart":
      addClue(state, "chart");
      say(state, "Tide table: four places, four heights, no order given. Underneath, in pencil: 'read high water to low. The sea keeps the order.'");
      sfx.click();
      return;
    case "rug":
      if (state.uvRevealed && !state.keyFound) {
        state.keyFound = true;
        giveItem(state, "ironkey", 356, 616);
        say(state, "Under the sodden rug, exactly where violet light pointed: the iron chain key.");
        sfx.pickup();
      } else {
        say(state, "A sodden rug with a pattern of diamonds. Something under it might matter, in the right light.");
        sfx.click();
      }
      return;
    case "grate":
      if (!state.grateLifted) {
        say(state, "An iron floor grate, chained to the winch. Below it, dark water and something metallic.");
        sfx.clunk();
      } else if (!hasItem(state, "screwdriver")) {
        giveItem(state, "screwdriver", 660, 620);
        say(state, "In the grate's sump: a screwdriver, still dry enough to work.");
        sfx.pickup();
      } else {
        say(state, "The sump below the grate is empty now, except for water that keeps arriving.");
        sfx.splash();
      }
      return;
    default:
      return;
  }
}

export function useDrawer(state, dialIndex) {
  if (state.drawerOpen) {
    say(state, "The drawer hangs open. Dust, rain-smell, nothing else.");
    return;
  }
  if (dialIndex === null || dialIndex === undefined) {
    state.panel = "drawer";
    sfx.click();
    return;
  }
  const current = SYMBOLS.indexOf(state.drawerSymbols[dialIndex]);
  state.drawerSymbols[dialIndex] = SYMBOLS[(current + 1) % SYMBOLS.length];
  sfx.dialTurn();
  if (state.drawerSymbols.join() === DRAWER_CODE.join()) {
    state.drawerOpen = true;
    state.panel = null;
    addClue(state, "drawer");
    giveItem(state, "crank", 230, 458);
    giveItem(state, "logpage", 230, 458);
    say(state, "Wave, moon, bell — the drawer sighs open. A crank handle and a torn log page: 'Safe: read the number under the short hand, then the long hand, then the red mark.'");
    sfx.clunk();
    progress(state);
  }
}

export function useWinch(state) {
  if (state.grateLifted) {
    say(state, "The grate hangs from its chain, dripping. The winch holds.");
    sfx.creak();
    return;
  }
  if (!state.crankFitted) {
    if (hasItem(state, "crank") && state.selected === "crank") {
      state.crankFitted = true;
      say(state, "The crank seats into the winch with a clunk. Now turn it.");
      sfx.clunk();
      progress(state);
    } else if (hasItem(state, "crank")) {
      say(state, "The winch socket is empty and crank-shaped. Select the crank handle, then use the winch.");
      sfx.click();
    } else {
      say(state, "A winch with no crank, chained to the floor grate. Something in this room turns it.");
      sfx.click();
    }
    return;
  }
  state.grateLifted = true;
  say(state, "You haul the crank round. The grate rises, chain singing, and the sump below gives up a screwdriver.");
  sfx.creak();
  setTimeout(() => sfx.splash(), 350);
  progress(state);
}

export function useSafe(state, digit) {
  if (state.safePending) return; // the last digit is still turning home
  if (state.safeOpen) {
    say(state, "The safe stands open: fuse and lens taken, the keeper's note read.");
    return;
  }
  if (digit === null || digit === undefined) {
    state.panel = "safe";
    sfx.click();
    return;
  }
  state.safeEntry.push(digit);
  // The dial physically turns until the chosen digit meets the pointer.
  let target = -(digit / 10) * Math.PI * 2;
  while (target > state.safeDialAngle) target -= Math.PI * 2;
  state.safeDialSpin = { from: state.safeDialAngle, to: target, at: performance.now() };
  sfx.dialTurn();
  if (state.safeEntry.length < 3) return;
  if (state.safeEntry.join() === SAFE_CODE.join()) {
    // Let the dial finish its turn to the last digit before the door swings.
    state.safePending = true;
    setTimeout(() => {
      state.safePending = false;
      if (state.drowned || state.escaped) return; // the room ended mid-turn
      state.safeOpen = true;
      state.panel = null;
      addClue(state, "safe");
      giveItem(state, "fuse", 879, 408);
      giveItem(state, "lens", 879, 408);
      say(state, "Short hand, long hand, red mark — the safe opens: a glass fuse, a violet lens, and a note. 'Key sleeps under the rug, where violet light can find it.'");
      sfx.clunk();
      progress(state);
    }, 620);
  } else {
    state.safeEntry = [];
    state.wrongTries++;
    state.shakeUntil = performance.now() + 320;
    say(state, "The dial spins free and resets. The safe is not impressed. Hour, minute-hand, tide mark.");
    sfx.denied();
  }
}

export function useFuseBox(state) {
  if (!state.fuseBoxOpen) {
    if (hasItem(state, "screwdriver") && state.selected === "screwdriver") {
      state.fuseBoxOpen = true;
      say(state, "Four screws, one screwdriver, no mercy. The fuse box opens on an empty slot.");
      sfx.clunk();
      progress(state);
    } else if (hasItem(state, "screwdriver")) {
      say(state, "Four screws hold the fuse box shut. Select the screwdriver, then use the box.");
      sfx.click();
    } else {
      say(state, "The fuse box is screwed shut. The screws are old, brass, and waiting for a tool.");
      sfx.click();
    }
    return;
  }
  if (!state.fuseFitted) {
    if (hasItem(state, "fuse") && state.selected === "fuse") {
      state.fuseFitted = true;
      state.lampOn = true;
      say(state, "The glass fuse seats. Somewhere a relay wakes, and the signal lamp blooms warm.");
      sfx.lampHum();
      progress(state);
    } else if (hasItem(state, "fuse")) {
      say(state, "One empty fuse slot. Select the glass fuse, then use the box.");
      sfx.click();
    } else {
      say(state, "An empty fuse slot, shaped exactly like the fuse this room is hiding.");
      sfx.click();
    }
    return;
  }
  say(state, "The fuse hums its small song. The lamp has power.");
  sfx.lampHum();
}

export function useLamp(state) {
  if (!state.lampOn) {
    say(state, "The signal lamp is dark. It wants power before it wants anything else.");
    sfx.click();
    return;
  }
  if (!state.lensFitted) {
    if (hasItem(state, "lens") && state.selected === "lens") {
      state.lensFitted = true;
      state.uvRevealed = true;
      addClue(state, "lamp");
      say(state, "The violet lens clicks home — and the room changes its story. A numeral glows on each of four things the tide table names. Match them by height, high water to low.");
      sfx.lampHum();
      setTimeout(() => sfx.bell(), 300);
      progress(state);
    } else if (hasItem(state, "lens")) {
      say(state, "The lamp burns warm and ordinary. Select the violet lens, then use the lamp.");
      sfx.click();
    } else {
      say(state, "Warm light, honest light. It shows everything except what is hidden.");
      sfx.click();
    }
    return;
  }
  say(state, "Violet light. The numerals hold their glow, and something under the rug glints back.");
  sfx.lampHum();
}

export function useDoor(state) {
  addClue(state, "door");
  if (!state.chainOpen) {
    if (hasItem(state, "ironkey") && state.selected === "ironkey") {
      state.chainOpen = true;
      say(state, "The iron key turns like it remembers you. The chain slithers to the floor. Only the keypad is left.");
      sfx.clunk();
      progress(state);
      state.panel = "keypad";
      return;
    }
    if (hasItem(state, "ironkey")) {
      say(state, "Chain first, keypad second. Select the iron chain key, then use the door.");
      sfx.click();
      return;
    }
    say(state, "A chained tide door with a keypad. Scratched small above it: 'Read the tide, not the numbers.' The chain wants its key.");
    sfx.clunk();
    return;
  }
  state.panel = "keypad";
  sfx.click();
}

export function pressKeypad(state, key) {
  if (performance.now() < state.keypadLockoutUntil) {
    say(state, "The keypad is sulking after three wrong tries. The water used the time well.");
    sfx.denied();
    return;
  }
  if (key === "clear") {
    state.keypadEntry = "";
    sfx.click();
    return;
  }
  if (key === "enter") {
    submitDoorCode(state);
    return;
  }
  if (state.keypadEntry.length >= 4) return;
  state.keypadEntry += key;
  sfx.keyBeep();
  if (state.keypadEntry.length === 4) submitDoorCode(state);
}

function submitDoorCode(state) {
  if (state.keypadEntry.length < 4) {
    say(state, "Four digits. The tide table knows the order; the violet numerals know the rest.");
    sfx.denied();
    return;
  }
  if (state.keypadEntry === DOOR_CODE) {
    state.escaped = true;
    state.panel = "win";
    say(state, "6, 8, 1, 3 — safe, porthole, door, clock, high water to low. The tide door opens on dawn.");
    sfx.escape();
    setTimeout(() => sfx.bell(), 500);
    progress(state);
    return;
  }
  state.wrongTries++;
  state.keypadWrong++;
  state.keypadEntry = "";
  state.shakeUntil = performance.now() + 380;
  const tries = state.keypadWrong % 3 === 0;
  if (tries) {
    state.keypadLockoutUntil = performance.now() + 20000;
    state.airSeconds = Math.max(0, state.airSeconds - 180);
    if (state.airSeconds <= 0) {
      state.drowned = true;
      state.panel = "lose";
      say(state, "The last of the air goes to the water. The room keeps its locks.");
      sfx.bell();
      return;
    }
    say(state, "Wrong. The keypad locks for twenty seconds and the room drinks three minutes of your air. Guessing is expensive here.");
  } else {
    say(state, "Wrong code. The door does not argue; it just stays shut, and the water listens.");
  }
  sfx.denied();
}

// A hint exists only once the room has stalled: forty seconds without
// progress unlocks it, and each hint names the next link in the chain.
export function hintReady(state) {
  return performance.now() - state.lastProgressAt > 40000 && !state.escaped;
}

export function nextHint(state) {
  if (!state.clues.has("glass") && !state.drawerOpen) return "Look at the stained glass first. The keeper hung the answer in plain sight.";
  if (!state.drawerOpen) return "The drawer dials want the window's order, left to right: wave, moon, bell.";
  if (!state.crankFitted) return "Select the crank handle in your inventory, then click the winch.";
  if (!state.grateLifted) return "Click the winch again to haul the grate up.";
  if (!hasItem(state, "screwdriver")) return "The lifted grate's sump is holding something. Click the grate.";
  if (!state.safeOpen) return "Safe dial: the number under the clock's short hand, then its long hand, then the gauge's red mark.";
  if (!state.fuseBoxOpen) return "Select the screwdriver, then click the fuse box.";
  if (!state.fuseFitted) return "Select the glass fuse, then click the open fuse box.";
  if (!state.uvRevealed) return "Select the violet lens, then click the lit signal lamp.";
  if (!state.keyFound) return "Violet light makes the rug worth a second look. Click it.";
  if (!state.chainOpen) return "Select the iron chain key, then click the tide door.";
  return "Sort the tide table by height, high to low, then read the violet numeral on each place in that order. That sequence is the code.";
}

export function takeHint(state) {
  if (!hintReady(state)) {
    const wait = Math.ceil((40000 - (performance.now() - state.lastProgressAt)) / 1000);
    say(state, `The room gives no hint to the impatient. Keep looking — a hint unlocks if you stall (${wait}s).`);
    sfx.click();
    return;
  }
  state.hintsUsed++;
  state.lastProgressAt = performance.now();
  say(state, `Hint: ${nextHint(state)}`);
  sfx.bell();
}

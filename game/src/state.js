// state.js — the whole run in one object: locks, clues, inventory, air.

export const ITEMS = {
  crank: { name: "Crank handle", glyph: "crank" },
  logpage: { name: "Torn log page", glyph: "page" },
  screwdriver: { name: "Screwdriver", glyph: "driver" },
  fuse: { name: "Glass fuse", glyph: "fuse" },
  lens: { name: "Violet lens", glyph: "lens" },
  ironkey: { name: "Iron chain key", glyph: "key" },
};

export const CLUE_TOTAL = 9;

export function freshState() {
  return {
    startedAt: performance.now(),
    lastProgressAt: performance.now(),
    airSeconds: 60 * 60,
    panel: null, // drawer | safe | keypad | log | journal | win | lose
    message: "The tide door sealed behind you. Three locks. Nine clues. Sixty minutes of air.",
    messageAt: performance.now(),
    hover: null,
    selected: null,
    inventory: [],
    clues: new Set(),
    hintsUsed: 0,
    wrongTries: 0,
    keypadWrong: 0, // separate: safe mistakes never punish the door
    safeDialAngle: 0,
    safeDialSpin: null, // {from, to, at} rotary dial turning to the pointer
    // Lock 1: the desk drawer, three symbol dials.
    drawerSymbols: ["bell", "wave", "moon"],
    drawerOpen: false,
    // The winch and the floor grate it lifts.
    crankFitted: false,
    grateLifted: false,
    // Lock 2: the wall safe, a rotary dial entered digit by digit.
    safeEntry: [],
    safeOpen: false,
    // Power: fuse box, then the signal lamp with its violet lens.
    fuseBoxOpen: false,
    fuseFitted: false,
    lampOn: false,
    lensFitted: false,
    uvRevealed: false,
    keyFound: false,
    chainOpen: false,
    // Lock 3: the tide door keypad.
    keypadEntry: "",
    keypadLockoutUntil: 0,
    escaped: false,
    drowned: false,
    shakeUntil: 0,
    flyItem: null, // {id, fromX, fromY, startedAt} pickup animation
    ripples: [],
    seen: new Set(),
  };
}

export function addClue(state, id) {
  if (!state.clues.has(id)) {
    state.clues.add(id);
    state.lastProgressAt = performance.now();
    return true;
  }
  return false;
}

export function giveItem(state, id, fromX, fromY) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
  state.flyItem = { id, fromX, fromY, startedAt: performance.now() };
  state.lastProgressAt = performance.now();
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function say(state, text) {
  state.message = text;
  state.messageAt = performance.now();
  const el = document.getElementById("status");
  if (el) el.textContent = text;
}

export function locksOpen(state) {
  return [state.drawerOpen, state.safeOpen, state.escaped].filter(Boolean).length;
}

export function currentObjective(state) {
  if (state.escaped) return "Out. The tide lets go of the door.";
  if (!state.drawerOpen) return "Lock 1: three symbols, in the window's order.";
  if (!state.crankFitted) return "Fit the crank to the winch. Lift the grate.";
  if (!state.safeOpen) return "Lock 2: the log page knows the dial's story.";
  if (!state.fuseBoxOpen) return "Open the fuse box with what the grate hid.";
  if (!state.fuseFitted) return "Seat the fuse. Wake the signal lamp.";
  if (!state.uvRevealed) return "What does violet light show that daylight hides?";
  if (!state.chainOpen) return "Lock 3: read the tide, not the numbers.";
  return "Lock 3: one true code opens the tide door.";
}

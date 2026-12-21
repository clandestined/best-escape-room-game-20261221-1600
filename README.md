# THE TIDE VAULT — 3 Locks, 9 Clues, 60 Minutes of Air

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/clandestined/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/clandestined/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

A flooded signal room, one frame, three locks. The stained glass hangs the
first answer in plain sight — wave, moon, bell — and every lock after it is
opened by the clue before it: a torn log page, a clock stopped at the hour
the bell drowned, a tide gauge's red mark, a violet lens that wakes writing
daylight cannot see. The final keypad rewards reading the tide table's
order, and punishes guessing with rising water and lost air.

## Play it

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
node serve.ts        # then open http://localhost:8080
```

| Control | Action |
|---|---|
| Mouse click | Examine, turn dials, press the keypad |
| 1–6 | Select an inventory item, then click where it belongs |
| H | Hint — only once the room has stalled for 40 seconds |
| J | Clue journal (9 clues) |
| Esc | Close a close-up |

## The chain

1. **Lock 1, desk drawer** — three symbol dials, ordered by the stained glass.
2. **Winch and grate** — the crank lifts the floor grate; the sump holds a screwdriver.
3. **Lock 2, wall safe** — rotary dial: clock hour, minute-hand, red tide mark.
4. **Fuse box and signal lamp** — power, then the violet lens reveals four numerals.
5. **Lock 3, tide door** — iron key for the chain, then the keypad code in tide-table order: safe, porthole, door, clock.

Sixty minutes of air. Three wrong keypad tries lock it and cost three
minutes. Hints unlock only when you have stalled.

## Structure

- `game/src/room-art.js` — the room in one frame, drawn every tick
- `game/src/puzzles.js` — the nine-clue chain and the stall-only hint
- `game/src/panels.js` — dial, safe, keypad and journal close-ups
- `game/src/hud.js` — objective, air, lock pips, inventory
- `game/src/state.js` — the whole run in one object
- `game/src/audio.js` — synthesized clicks, dials and a drowned bell
- `game/src/shots.js` — screenshot presets of real game states
- `game/src/main.js` — input and the frame loop

MIT licensed. Plays offline from static files, no network request.

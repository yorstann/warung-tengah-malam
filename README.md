# Warung Tengah Malam

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/yorstann/warung-tengah-malam/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/yorstann/warung-tengah-malam/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

An Indonesian coffee stall locked from the inside at midnight, its owner
gone, dawn 45 minutes away — **3 connected rooms (Warung → Dapur →
Gudang Belakang), a 9-puzzle interlocking chain, three locks, a keypad
and two dials, a real-use inventory, a clue journal, tiered hints, a
countdown timer and an auditable score ledger**, all code-drawn on one
canvas with warm amber light against teal midnight.

Shown in the screenshots, in the brief's own order: **one room in a
single frame** (the warung: neon sign, menu board, padlocked rolling
door, gudang keypad door, dapur door, counter and crooked mat);
**two or three locks** (drawer, dapur door, the big rolling-door
padlock); **a clue hidden in plain sight** (the menu board prices —
Kopi 7, Teh 3, Indomie 9, Gorengan 2 — read in the receipt's order
Kopi, Gorengan, Indomie, Teh give the keypad code **7-2-9-3**);
**a keypad and dials** (gudang keypad, three-burner stove dial order
BIRU→KUNING→MERAH, safe dial **11-47-22** from the stopped clock and
the calendar); **an inventory of what you have found** (small key,
screwdriver, receipt, dapur key, gudang card, padlock key, crank —
each one really spent on its lock, marked terpakai in the bar).

The chain: crooked mat → small key → drawer (screwdriver + receipt) →
fan panel (dapur key) → dapur → stove dial order (oven note) → safe
dial 11-47-22 (gudang card + padlock key) → keypad 7293 → gudang
crank → fit crank → open padlock → roll the door up into dawn.

Score formula, printed in the dossier and on the result screen:

`Skor = 1000 (lolos) + sisa detik×2 + puzzle×50 − hint×75 − salah kode×25`

Every number in the screenshots comes from one genuine staged run
(seed 2212) played through the same engine actions a player clicks:
shot 1 warung cover — puzzle 3/9, timer 38:42, inventory 4, score
3×50 − 1×75 = **75**; shot 2 dapur safe dial set 11-47-22 ready to open —
puzzle 5/9, timer 29:15, inventory 4, score **175**; shot 3 gudang
engkol hero — puzzle 7/9, timer 21:03, inventory 6, score **275**;
shot 4 escape at dawn — puzzle 9/9, timer 14:36 left, score
1000 + 876×2 + 9×50 − 75 = **3127**. Timer only falls, inventory and
puzzle count only grow, and each score is the previous score plus its
visible delta.

## How to play

Open `game/index.html` in a desktop browser (or `node serve.ts` and
visit http://127.0.0.1:8124/). Click objects to examine them, click an
inventory item to select it, then click its lock. Keys 1/2/3 move
between rooms once unlocked, J opens the clue journal, H buys a tiered
hint (−75), Esc closes a panel, R restarts after escaping. Wrong
keypad or safe codes cost −25. Escape before the 45:00 dawn timer
runs out; the faster and cleaner the run, the higher the score.

## Structure

- `game/src/engine.js` — deterministic engine: 9-puzzle chain, locks,
  keypad/dial codes, inventory, journal, hints, score ledger, and the
  staged seed-2212 run behind the screenshots.
- `game/src/render.js` — code-drawn rooms, props, HUD, inventory bar,
  keypad/dial/journal panels and the dawn result screen.
- `game/src/main.js` — mouse/keyboard input, timer, synthesized sound,
  screenshot staging (`?shot=1..4`).
- `main.ts` — hands in game/, screenshots/ and dossier.json.

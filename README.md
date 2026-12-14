# Emberfall Tactics

![make.fun competition](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)
![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/bigD90girth/emberfall-tactics/rank.svg)
![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/bigD90girth/emberfall-tactics/reward.svg)

A turn-based tactics game about a hilltop village that is, inconveniently, on fire.
You command four heroes against raiders who would very much like the village to keep
burning. The twist is that the fire is a player too: every round it spreads downwind
to flammable tiles, closing routes, flushing enemies out of cover, and turning high
ground into safe islands. Height is the other half of the game — fight from above for
extra damage and bow range, and knock people off ledges to watch the fall do your work.

**Play it:** https://bigd90girth.github.io/emberfall-tactics/game/

Entered in the make.fun [best turn-based tactics game](https://make.fun/c/best-turn-based-tactics-game-20261213-1600)
competition. New here? [Join make.fun with my referral](https://make.fun/?ref=kk8gvjx9).

## How to play

1. Pick a squad of 4 from 8 classes on the roster screen.
2. Click a hero. Blue tiles are where they can move; red tiles are their attack range.
3. Keys `1`–`3` (or the buttons) choose between their three abilities.
4. Click an enemy in range and you get a forecast first: hit chance, damage, crit,
   the counterattack coming back, and every bonus spelled out — height, fall, fire.
   Press Enter to commit, Esc to think again. `U` undoes a move before you attack.
5. `E` ends your turn. Enemy intent bubbles tell you who each raider means to hit and
   for how much, so the enemy phase should never surprise you — only punish you.
6. Hatched orange tiles are where the fire spreads next round. Plan around them,
   or better, shove somebody into them.

Arrow keys move a cursor and Enter clicks it, if you prefer the keyboard. Touch taps
follow the same flow as mouse clicks.

## What's in it

- **8 classes, 24 abilities** — Knight, Archer, Pyromancer, Cleric, Rogue, Lancer,
  Warden, Alchemist. Ledge shoves, ember volleys, fire walls, binding roots, oil
  slicks you ignite yourself, a smoke step that grants a second move.
- **11 maps, 3 acts** — the village, terraced fields, the summit shrine. Objectives
  rotate: rout the raiders, hold the gate for 6 rounds, escort the miller to the
  bridge, seize the shrine. Beat Captain Vess on map 10 and the Emberlord climbs
  out of the ashes for one more fight, because of course he does.
- **Fire that spreads** with a shown wind direction and a hatched preview, plus
  burning ground, burning units, oil, and a cleric who can douse a whole area.
- **Height everywhere** — elevation levels with cliff faces, uphill hit penalties,
  +damage and +range from above, knockback fall damage in the forecast.
- **Readable combat** — turn-order strip by speed, HP bars and status pips, enemy
  intents, miss feedback that says *why* ("MISS — cover!"), floating damage numbers.
- **Hand-drawn chibi units** — every hero and raider is drawn in code with cel
  shading, armour, capes and oversized weapons, on textured terrain: wheat you
  can count, timber-frame houses with smoking chimneys, brick cliff faces.
- **Campaign glue** — star ratings by speed and losses, a boon choice between maps
  (+HP, +ATK, or +MOVE for the whole squad), victory and defeat screens.
- Enemy AI that paths around fire, prefers high ground, focuses your wounded, and
  batters the gate when it cannot reach a hero.

## Running it locally

The game is static files under `game/` with no build step and no network requests —
open `game/index.html` in a desktop browser, or serve it:

```
node serve.ts        # then open http://localhost:8080/
```

`main.ts` is the hand-in program: it copies `game/` and `screenshots/` to the output
directory and writes `dossier.json` with the vendored make.fun library.

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Source is split by job under `game/src/`: classes, maps, state, board (ranges and
fire spread), combat (forecasts and knockback), ai (intents), flow (turn phases),
rendering for board/units/HUD/screens, input, audio (synthesised, no assets), and
seeded screenshot states. MIT licensed.

# Map of Low Tide

Look here first, then open only the one or two files you need. `grep -rn "k_shift" src` finds anything by its id.

- Edit only `dev/`, and pictures through `dev/art/`. In the folder above, `index.html`, `js/`, `sw.js` and `manifest.webmanifest` are built; changes there are lost.
- After any change run `npm run check`. Every line must say `ok`.
- This repository is public. No names, account ids or private notes in it.

## Commands (in `dev/`)
| | |
|---|---|
| `npm i` | once, on a new machine (browser tests also need Python with Playwright and Pillow) |
| `npm run quick` | build and check everything except the browser, a few seconds |
| `npm run check` | the same plus a real browser playing the game, under a minute |
| `python3 test/browser.py fits` | one browser part: rooms fits pockle hands orders bosses saving moving fights trouble menus music offline |
| `python3 test/look.py pick:debt` | pictures of a screen, phone beside desktop, in `shots/look.png`. Run it bare for the options |
| `CH=debt KIT=1 N=100 OPEN=1 npm run -s sim` | a bot plays whole runs and reports how often it wins |
| `N=300 npm run -s fuzz` | a reckless player in every room and fight: crashes, lost or doubled cards and relics, a wrong warning above your health. Run it after any rules change |
| `python3 test/monkey.py 6` | six restless players tapping, dragging and reloading on real screens for 6 minutes |
| `npm run format` | tidy the code (rules, ui, tests, sound; the data files keep one item per line on purpose) |

## Where things are
Files join in name order, so the number in front is the order. Names are shared across files, except that everything in `src/ui` is private to it.

**`src/data/`: words and numbers, one card, relic or foe per line**
01 KEYWORDS (full meaning) and SHORT (one line) of every word · 02 statuses, ghost jobs · 03 Diver `d_` · 04 Saltwife `s_` · 05 Captain `k_` · 06 found while climbing the salvage bar · 07 build cards · 08 fused `f_` · 09 Debtor `b_` · 10 clogs, curses, quests · 10a the second batch for all four divers · 10b cards that care what came before, and cursed cards · 11 second upgrades · 12 CHARS · 13 enchantments, afflictions · 14 relics · 14a KITS (three ways to start) and their relics · 15 vials · 16 FOES · 17 ACTS, ALT (other places) · 18 elder gifts · 19 ? events · 20 daily dives · 21 sleeves, outfits · 22 SETS (builds), FUSE (pairs) · 23 joining two saves · 24 LEVELS, FEATS, DEPTHS

**`src/rules/`: what happens, no drawing**
01 state: `G` the run, `C` the fight, `UI` the hooks the screen fills in · 02 make, vals, cost, pool · 03 gold, HP, gaining and removing · 04 builds and fusing · 05 map, newRun, startAct, rooms · 06 damage and block sums, BURST, DUE, fire · 07 `X`, everything a card can do (`x.hit`, `x.block`, `x.borrow`) · 08 turns: startCombat, playCard, endTurn, foeAct, debt · 09 rewards, salvage, incoming damage · 10 daily

**`src/ui/`: what you see**
01 saving (store, cloud) · 02 card html, word explanations · 03 top bar · 04 overlays: pick, fork, fuse, builds · 05 menu, save codes · 06 locker, unlocks, past dives, wardrobe, notes · 07 text boxes · 08 page helpers · 09 guided first fight · 10 title, choose a diver, daily · 11 every room between fights (SCREENS), `show()` · 12 map · 13 fight effects and the queue that plays them (CARDFX, FOEFX say which effect) · 14 foes, ghosts, intents · 15 preview and undo · 16 fight screen (`sync`), and GAUGE, the box for each diver's resource · 17 hand · 18 playing cards, Repay, end turn · 19 touch, mouse, keys · 20 starting up

**The rest:** `src/art.js` picture lookups, ICONS (order of the icon sheet) · `src/fx.js` effect drawing · `src/audio.js` sound effects, and when music starts and stops · `src/music/` 01 where each recorded note is (made by `music/samples.py`), 02 TUNES, 03 the band that plays them, recordings in `../snd/` · `src/css/` styles by area, screen sizes last · `src/page.html`, `src/sw.js` · `../img/` the game's pictures: `c_` card, `f_` foe, `h_` diver or outfit, `g_` ghost, `v_` vial, `bg`, `back_` sleeve, `s_` a diver's scene, `frame_`

## Adding things
The check says what is missing, so add the data first and let it tell you.
- **Card:** one line in its data file. `v` values, `u` upgraded values, `x` text with `{d}`, `t:1` needs a target, `r` rarity, `do(x,v,t)`. Then a picture, `CARDFX` if it attacks, and a test in `test/rules.mjs`.
- **New word in card text:** KEYWORDS and SHORT in 01, status in 02 if it is one.
- **Foe:** 16-foes, its place in 17-acts, `FOEFX`, picture `f_id`.
- **? room:** `19-` or `19a-events`. Options: `when` hides one, `if` greys it out, `ic` an icon; `x` and `o` may be functions; a `do` that returns no text stays in the room. Keep one option that costs nothing. Picture `e_<id>` (or `pic`), listed in ROOMS in `art/produce.py`. `solo` rooms only come up when called.
- **Foe's body:** every foe is listed once in BODY (`16a-bodies`): float, swim, sway, crawl, stand, heavy or hang. `ui/14a-alive.js` bends the still picture (idle, wind-up, blows); `08-motion.css` has the entrance, lunge and death for each. `python3 test/frames.py diver crab,octo "X.rawAll(99)"` shows motion as a strip.
- **Boss:** also words in `16b-boss-words` (`sub`, `say`, `rage`); the entrance is `ui/14b-boss-entrance.js`. Signature moves are statuses or move fields: `parry`, `netted`, `brittle`, `dance`, `echo`, the `seed` card, `row` and `ex` (the divorced pair), `swallow` and status `belly` (Old Open-Wide), `toll` and `easy` (the Ferryman's offers). Give a new boss one like these, not bigger numbers.
- **Second bosses:** `G.foil` on the run (one flag per act), FOIL in `05-map`. Acts 1 and 2 swap theirs in; in Act 3 the Ferryman is a `ferry` room before the Duchess. `side` marks the half of a pair that needs no name card.
- **Stakes:** `G.dare` is what was asked for on the map, `G.stake` what this fight is, STAKES holds the numbers. Never in daily dives.
- **Marked monsters:** MARKS and `markMap` in `05-map`, one per map, always avoidable. Tricks: `keeps`, `asleep`, `eats`.
- **The Captain's orders:** `canOrder` and `giveOrder` in `08-turns`, once a turn, free. On touch a tap must never open a text box first: it opens under the finger and catches the tap. Holding a ghost reads him.
- **Strange relics:** `14b`. `r:'b'` are bargains, two offered after a boss and optional. Growing ones use `grown(id)` and `growR(id)`.
- **Balance knobs:** ODDS (card rarity) in 03-run, TOUGH (enemy HP by act) in 01-state, KITS in 14a.
- **Phones:** upright sizes in `11-screen-sizes.css`, on its side in `12-phone-sideways.css` (`sideways()` in code). More than 6 cards upright become two rows. On its side, cards in the hand are cut short to cost, name and words, and `fitText` in `17-hand` picks the letter size. `LAND=1 python3 test/look.py ...` shows two phones on their side.
- **Mr. Pockle:** `rules/05a-pockle.js`, all in `G.pk` (`mood`, `stole`, `met`). The thief hunt is beside him: `G.hunt`, a `hunt` node on the map. Relics `r:'p'` only come from him.
- **Foe tricks already there:** `shed` (new shape at half HP, picture `f_<id>2`), `spill` (who climbs out), `hatch` with status `egg`, `filch`, `snatch`, `flee`, `leaks`, `mend`, `guard`, status `guardf`.
- **How you beat it (v0.18):** statuses `mortar` `knit` (with `again`) `keg` (with `blast`, `boom`) `soak` `even` `stitch` `tight` `slip` `pop` `lurk` `lit` `dazed` `getup` `split` `hose` `plated` `arms`. Counted per turn: `e.took`, `e.hits`, reset in `startTurn`. Give a new foe a way to be beaten, not bigger numbers.
- **Trouble:** `rules/05b-trouble.js`. Cursed loot is rarity `h` (`isFoul`), relics say their price in `bad`, cards get worse through `rot`/`every` (`c.w` on the deck card). `G.follow` is What Follows (`part` foes stalk1 to 3). Shortcuts are `cut` rooms: `hop(n)` gives the row they lead to, never assume the next one. Bets: `G.bet` asked for, `G.wager` on this fight.
- **Play-order cards:** `after` on the card, `lately('vent')` in its effect, `did()` in `07-actions` records what a card did. `cued` lights it up in the hand.
- **New relics** go into `G.fresh` and get their own screen (`relics` in `11-rooms`) before anything else shows.
- **Kit:** ten cards, at most two of any build, never both halves of a fusion, or it starts too strong.
- **Diver:** CHARS, KITS, a scene `s_<id>`, cards, a starting relic, SETS and FUSE (three each), OUTFITS and a sleeve, daily decks, `GAUGE`, pictures, tests, and the bot in `test/sim.mjs` if there is a new resource. Unlocking comes from `lk` and `lock` in CHARS.

## Music
- TUNES in `src/music/02-tunes.js`. Five places (calm `c`, fight `f`, elite `e`), nine bosses (`b`, named by the boss's id), the title. `tune()` in `ui/11-rooms.js` picks the piece; PLACETUNE says which place has which.
- Real notes played by the game, so a new piece costs no download unless it needs a new instrument. Melodies are written out (`n`), accompaniment is a pattern over the chords (`p`), drums are letters (`d`). `w:'1011'` rests a part on some times through, so it does not wear out.
- `hers` is the Duchess's tune. Scraps of it are in the title and every place; only she plays all of it. The coat plays the Captain's march backwards.
- A boss walks in to silence (`AU.hush`), its theme slams in with its name (`bossTune`), and `AU.finish` ends it. No change at half health, on purpose.
- **New boss or place:** add its piece, or the check complains.
- `python3 music/listen.py thirst:b` writes a sound file to `shots/music/` and measures it. Aim for calm -28.5, fight -25.5, elite -24.5, boss -22.5 LUFS with `lv`.
- **Instruments:** `music/samples.py` holds the list. Only CC0 recordings (VSCO 2 Community Edition and VCSL, both by Versilian Studios). MP3, because claude.ai cannot review M4A.

## Pictures (`dev/art/`)
A shape in `render.html` (scene number `S`) is rendered in four passes to `raw/`, engraved by `etch` in `cards.py`, and saved to `../img/`.
Scenes: 0–64 Diver, first foes and backdrops · 70 Captain Fathom · 100–138 Captain · 150–153 ghosts · 160–171 icons · 180–183 outfits · 190–196 card-stealing and puzzle foes · 200–226 Saltwife · 230–265 builds and fused · 270–282 kelp forest and whale graveyard · 290–292 title, submarine, helmet · 300–343 Debtor. 65–68 the divers' scenes · 350–413 second batch of cards · 420–433 shape changers, thieves, teams · 440 Lookout. 505–523 play-order and cursed cards, 530–551 v0.18 foes, icons, squeeze, porthole, hull. New ones start at 560 · 450 Mr. Pockle, 451–468 ? rooms, 470–472 his relic icons, 473–482 strange relics, 483–494 the redrawn Act 2 and 3 enemies, 495 Forest Seed, 500–504 the second bosses (503 is the inside of 502), 69 the stomach backdrop `bg5`
1. Write `if(S==350){…}`, and add its size to `render.py` if it is not a card picture.
2. `python3 render.py 0.4 350 0,1` for a quick look, then `python3 render.py 1 350`.
3. Add it to a list in `produce.py` or `debt.py`, then `python3 produce.py card:d_kick`. Scenes missing from `raw/` render themselves.
4. After changing a shape, delete its files in `raw/` first.

The title's boards and sea floor: `python3 poster.py boards floor dune`, drawn flat, no scene.

Most of the first 55 icons, the vials and the elders came from old drawings and have no scene.

## Releasing: two copies

`sh dev/release.sh "what changed"` does everything for the public copy and prints the file list for the Claude copy. It stops if a check fails or a merge needs a person. After updating the Claude copy, `sh dev/release.sh done`.
1. `npm run check`, all ok.
2. Commit and push `main`: https://tstro56.github.io/low-tide/ follows in a minute or so. A phone shows the new version on the open after next.
3. The claude.ai copy: put the seven files in `dev/out/claude/` at its top level, plus any changed `img/` and `snd/` files.

## Easy to get wrong
- **Old saves must load.** Never rename an id (`gull` is the Cross Puffer, `thirst` the Duchess, `gulls` the Herring Parliament). New fields on `G` need a fallback.
- Saves are `lowtide.*`; the ones in SYNC also go to the player's account on claude.ai. Two copies join in `mergeSave`, and nothing earned may be lost.
- `incoming()` (the number above your health) walks through `endTurn` in order. Change one, change the other; `npm run fuzz` compares them.
- `trial()` swaps `G` and `C` for copies while it runs. Never start it inside somebody else's turn of code.
- Daily dives ignore what you have unlocked (`avail`), so they are the same for everyone.
- Randomness in rules goes through `rnd()`, or daily dives stop being the same for everyone.
- No text box may pop up while a card is being chosen: iPhones may cancel the tap.
- Class names are shared by the whole page: `.tx` is card text, `.mi` a menu line.
- `UI.*` hooks must also work when nothing fills them in, because the bot plays without a screen.

**Look up one function:** `sh dev/graph.sh hurtFoe` prints its code and every use. Optional; the game never depends on it.

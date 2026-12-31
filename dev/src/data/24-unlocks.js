/* ---------- what lasts between runs ---------- */
// Salvage fills a bar after every run. lk on a card, relic, vial or event is the level (or feat) that opens it.
const LEVELS=[100,130,170,210,260,310,360,420,480,550,620];
const FEATS={
 hit:{n:'One Enormous Hit',d:'Deal 100 damage with a single hit.'},
 clean:{n:'Not a Scratch',d:'Beat an elite without losing any HP.'},
 light:{n:'Travel Light',d:'Beat the Duchess with 8 relics or fewer.'},
 paid:{n:'Her Favourite Customer',d:'Pay the Duchess 3 times in one fight.'},
 pickle:{n:'Fully Pickled',d:'Get 40 Brine on one enemy.'},
 crew:{n:'High Turnover',d:'Lose 6 ghosts in one fight.'},
 hoard:{n:'It\'s Not Hoarding',d:'Hold 400 pearls at once.'},
 omen:{n:'Bad Feeling About This',d:'Gain 3 Bad Omens in one run.'},
 lose:{n:'Keep Practising',d:'Lose 3 runs.'},
 small:{n:'Small Boat',d:'Win with 15 cards or fewer.'}};
// The ladder: win at one depth to open the next. Every rule above it still applies.
const DEPTHS=[
 {n:'Thin Air',d:'Your air lasts 10 turns a fight. After that you lose 3 HP at the start of every turn.'},
 {n:'High Pressure',d:'Elites have 20% more HP and start with 1 Strength.'},
 {n:'Cold Water',d:'Air pockets heal less, and beating a boss no longer heals you all the way.'},
 {n:'Barnacles',d:'Two of your cards start every fight Barnacled.'},
 {n:'It Knows You Are Here',d:'Bosses have 10% more HP and start with 1 Strength.'}];

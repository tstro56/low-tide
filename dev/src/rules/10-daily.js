// Daily foes are tougher, because your deck already works: HP multiplier and extra Strength
const DAYQ = [
  [1.6, 2],
  [1.4, 2],
  [1.2, 1],
];
// Same day, same dive: everything about it comes from the day number
function dailyPlan(day) {
  let h = (day * 2654435761) >>> 0;
  const r = n => {
    h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
    h = (h ^ (h >>> 13)) >>> 0;
    return h % n;
  };
  r(2);
  const k = DAILY[(day * 5) % DAILY.length];
  return { day, ...k, act: r(3), twist: TWISTS[r(TWISTS.length)], seed: r(2 ** 31) };
}
function newDaily(day) {
  const p = dailyPlan(day);
  newRun(p.c, p.seed);
  G.rng = p.seed | 0; // newRun rolls more or less often depending on what you have unlocked
  G.daily = { day, n: p.n, twist: p.twist };
  G.deck = p.d.split(' ').flatMap(x => {
    const [id, n] = x.split('*');
    return Array.from({ length: +n || 1 }, () => make(id));
  });
  shuffle(G.deck.filter(canUp))
    .slice(0, [0, 3, 8][p.act])
    .forEach(c => (c.up = 1));
  G.act = p.act;
  G.relics.push(p.twist);
  for (let i = 0; i < [0, 1, 5][p.act]; i++) {
    const id = randRelic();
    if (id) {
      G.relics.push(id);
      RELICS[id].get?.();
    }
  }
  G.place = null;
  G.foil = null;
  G.gold = [90, 160, 220][p.act];
  G.map = genMap();
  G.pos = null;
  G.path = [];
  G.screen = 'map';
}
const diveScore = () =>
  G.floor * 10 +
  (G.elites || 0) * 40 +
  (G.bosses || 0) * 150 +
  G.kills * 5 +
  Math.floor(G.gold / 10) +
  (G.screen === 'won' ? G.hp * 2 : 0);

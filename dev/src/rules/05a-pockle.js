/* ---------- Mr. Pockle, who keeps the Bargain Barge and remembers everything ---------- */
// G.pk: mood (below 0 he is cross, above 0 he likes you), stole, met (acts he has turned up in), half, word, dead, last
const pk = () => G.pk || (G.pk = { mood: 0, stole: 0, met: [] });
const mood = n => {
  const p = pk();
  p.mood = Math.max(-5, Math.min(5, p.mood + n));
  UI.note(n > 0 ? 'Mr. Pockle will remember that kindly' : 'Mr. Pockle will remember that');
};
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
// What he charges: 7% less for each step he likes you, 10% more for each step he does not
const shopRate = () => {
  const p = pk();
  let r = p.dead ? 0.5 : p.mood > 0 ? 1 - 0.07 * p.mood : 1 - 0.1 * p.mood;
  if (p.half) r *= 0.5;
  if (has('scales')) r *= 0.75;
  return r;
};
const haggleOdds = () => (has('scales') ? 100 : clamp(50 + 10 * pk().mood, 20, 80));
const stealOdds = k => clamp(65 - 12 * pk().stole - (k === 'r' ? 20 : 0), 15, 65);
const wares = s => [...s.cards.filter(x => x.c), ...s.relics, ...s.pots];
function haggle() {
  const s = G.shop,
    won = rnd() * 100 < haggleOdds();
  s.hag = won ? 1 : -1;
  for (const x of wares(s)) x.p = Math.round(x.p * (won ? 0.75 : 1.15));
  if (!won) mood(-1);
  return won;
}
// Take something without paying. Get caught and he bites, and the hatch closes.
function swipe(k) {
  const s = G.shop,
    won = rnd() * 100 < stealOdds(k);
  if (won) {
    pk().stole++;
    mood(-1);
  } else {
    s.shut = 1;
    loseOut(10);
    mood(-2);
  }
  return won;
}
const counter = () => shuffle(Object.keys(RELICS).filter(r => RELICS[r].r === 'p' && !G.relics.includes(r)));
// A ? room that turns into a fight
function ambush(enc, guard = null) {
  G.kind = 'elite';
  G.guard = guard;
  G.enc = enc;
  G.rule = null;
  G.screen = 'combat';
}
// He turns up in the first or second ? room of each act
function pockleHere() {
  const p = pk();
  if (G.daily || p.dead || p.met.includes(G.act)) return null;
  p.odd = (p.odd || 0) + 1;
  if (p.odd < 2 && rnd() < 0.5) return null;
  p.odd = 0;
  p.met.push(G.act);
  return 'pock' + (G.act + 1);
}
/* ---------- a thief that got away goes to ground further down the map, and this time it is cornered ---------- */
// G.hunt: id, relic or gold, at (its room)
function getAway(e) {
  const relic = e.st.swag ? C.gone : null,
    gold = e.st.purse || 0;
  if (relic) {
    G.relics.splice(G.relics.indexOf(relic), 1);
    C.gone = null;
  }
  if (!relic && (gold < 15 || FOES[e.id].leaks || G.hunt?.relic)) return;
  const old = G.hunt; // one den at a time: the newer thief moves in on the older one's pearls
  if (old?.at && G.map[old.at[0]]?.[old.at[1]]?.type === 'hunt') G.map[old.at[0]][old.at[1]].type = 'fight';
  if (old?.relic) {
    G.relics.push(old.relic);
    UI.note(`The thieves fight over it. You get ${RELICS[old.relic].n} back`);
  }
  G.hunt = { id: e.id, relic, gold: gold + (old?.gold || 0), at: null };
}
function trackHunt() {
  const h = G.hunt;
  if (!h) return;
  const row = G.pos ? G.pos.r : -1,
    here = h.at && G.map[h.at[0]][h.at[1]];
  if (here?.type === 'hunt' && h.at[0] > row && below().has(here)) return;
  if (here?.type === 'hunt') here.type = 'fight'; // you swam past it
  h.at = null;
  const l = [...below()].filter(n => n.r > row + 1 && n.r < ROWS - 1 && ['fight', 'event'].includes(n.type)),
    near = l.filter(n => n.r === Math.min(...l.map(n => n.r)));
  if (near.length) {
    const n = one(near);
    n.type = 'hunt';
    n.rule = null;
    h.at = [n.r, n.c];
    UI.note('The thief has gone to ground. It is marked on your map');
  } else if (G.act === ACTS.length - 1 && row === ROWS - 1) {
    if (h.relic) G.relics.push(h.relic);
    G.gold += h.gold;
    UI.note(
      `You find ${h.relic ? RELICS[h.relic].n : h.gold + ' pearls'} dropped outside the last air pocket. It is sticky`,
    );
    G.hunt = null;
  }
}
// Every room you can still reach from here
function below() {
  const seen = new Set();
  let l = G.pos?.r >= ROWS ? [] : nextNodes().filter(n => !['boss', 'ferry'].includes(n.type));
  while (l.length) {
    const nx = [];
    for (const n of l)
      if (!seen.has(n)) {
        seen.add(n);
        if (n.r < ROWS - 1) for (const c of n.to) nx.push(G.map[n.r + 1][c]);
      }
    l = nx;
  }
  return seen;
}

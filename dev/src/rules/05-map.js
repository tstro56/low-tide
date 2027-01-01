/* ---------- map: goes down, 9 rows then the boss ---------- */
const ROWS = 9,
  COLS = 5;
function genMap() {
  const g = Array.from({ length: ROWS }, () => Array(COLS).fill(null)),
    at = (r, c) => g[r][c] || (g[r][c] = { r, c, to: [], type: null });
  let first = -1;
  for (let p = 0; p < 4; p++) {
    let c;
    do c = ri(0, COLS - 1);
    while (p === 1 && c === first);
    if (!p) first = c;
    for (let r = 0; r < ROWS; r++) {
      const n = at(r, c);
      if (r === ROWS - 1) break;
      const o = [-1, 0, 1].filter(d => c + d >= 0 && c + d < COLS && !(d && g[r][c + d]?.to.includes(c)));
      const nc = c + one(o);
      if (!n.to.includes(nc)) n.to.push(nc);
      c = nc;
    }
  }
  const par = (r, c) => (r ? g[r - 1].filter(n => n && n.to.includes(c)) : []),
    clash = (n, t) =>
      ['elite', 'rest', 'shop', 'hold', 'current'].includes(t) &&
      (par(n.r, n.c).some(p => p.type === t) || n.to.some(c => g[n.r + 1]?.[c]?.type === t));
  for (let r = 0; r < ROWS; r++)
    for (const n of g[r])
      if (n) {
        if (r === 0) n.type = 'fight';
        else if (r === 4) n.type = 'chest';
        else if (r === ROWS - 1) n.type = 'rest';
        else
          for (let k = 0; k < 30; k++) {
            const x = rnd() * 100,
              t =
                x < 40
                  ? 'fight'
                  : x < 58
                    ? 'event'
                    : x < 71
                      ? 'elite'
                      : x < 80
                        ? 'shop'
                        : x < 88
                          ? 'hold'
                          : x < 94
                            ? 'current'
                            : 'rest';
            if (
              (t === 'current' && (r > ROWS - 3 || r < 1)) ||
              ((t === 'elite' || t === 'rest') && r < 3) ||
              (t === 'rest' && r === ROWS - 2) ||
              clash(n, t)
            )
              continue;
            n.type = t;
            break;
          }
        if (!n.type) n.type = 'fight';
      }
  for (const t of ['elite', 'shop'])
    if (!g.flat().some(n => n?.type === t)) {
      const l = g.flat().filter(n => n && n.r > 4 && n.r < ROWS - 1 && !clash(n, t));
      if (l.length) one(l).type = t;
    }
  // elites show who they are and what they guard, so the hard path is a real choice
  const had = [];
  for (const n of g.flat())
    if (n?.type === 'elite') {
      n.enc = one(placeOf().elite);
      let id = randRelic();
      for (let k = 0; k < 6 && had.includes(id); k++) id = randRelic();
      if (id && !had.includes(id)) {
        had.push(id);
        n.relic = id;
      }
    }
  if (placeOf().rule) for (const n of g.flat()) if (n?.type === 'fight' && n.r && rnd() < 0.4) n.rule = placeOf().rule;
  if (!G.daily) {
    markMap(g);
    cutMap(g);
  }
  return g;
}
// One marked monster on every map. There is always a way around it, and what it guards is there to see
const MARKS = ['grudge2', 'pale', 'gloom'];
function markMap(g) {
  const l = g
    .flat()
    .filter(
      n =>
        n &&
        n.r > 1 &&
        n.r < ROWS - 1 &&
        ['fight', 'event'].includes(n.type) &&
        g[n.r - 1].every(p => !p?.to.includes(n.c) || p.to.length > 1),
    );
  if (!l.length) return;
  const deepest = l.filter(n => n.r > 2),
    n = one(deepest.length ? deepest : l),
    rare = Object.keys(RELICS).filter(
      k => RELICS[k].r === 'r' && avail(RELICS[k]) && !taken(k) && !g.flat().some(q => q?.relic === k),
    );
  n.type = 'mark';
  n.rule = null;
  n.enc = [MARKS[G.act]];
  n.relic = rare.length ? one(rare) : randRelic();
}
const nextNodes = () => {
  if (!G.pos) return G.map[0].filter(Boolean);
  if (G.pos.r === ROWS - 1) return [{ r: ROWS, c: 2, type: ferryHere() ? 'ferry' : 'boss' }];
  if (G.pos.r === ROWS) return [{ r: ROWS + 1, c: 2, type: 'boss' }];
  if (G.free) return G.map[G.pos.r + 1].filter(Boolean);
  const at = G.map[G.pos.r][G.pos.c];
  return at.to.map(c => G.map[hop(at)][c]);
};
function newRun(char, seed, depth = 0, kit = 0) {
  const d = CHARS[char],
    k = KITS[char][kit] || KITS[char][0];
  G = {
    v: 1,
    depth,
    elites: 0,
    bosses: 0,
    seed,
    rng: seed | 0,
    uid: 0,
    char,
    hp: d.hp,
    max: d.hp,
    gold: 90,
    deck: [],
    relics: [],
    potions: [null, null, null],
    pity: 0,
    floor: 0,
    kills: 0,
    seen: [],
    removeCost: 60,
    t0: Date.now(),
  };
  G.kit = kit;
  G.deck = kitDeck(k.deck).map(i => make(i));
  G.relics.push(k.relic);
  /* Captain Fathom has to be met once before his act can be swapped out */ G.place = [
    rnd() < 0.5 ? 1 : 0,
    UI.open?.('captain') && rnd() < 0.5 ? 1 : 0,
    0,
  ];
  /* and each act has a second boss. In Act 3 he stands in front of the Duchess */ G.foil = [
    rnd() < 0.5 ? 1 : 0,
    UI.open?.('captain') && rnd() < 0.5 ? 1 : 0,
    1,
  ];
  startAct(0);
}
function startAct(a) {
  G.act = a;
  G.map = genMap();
  G.pos = null;
  G.path = [];
  G.fights = 0;
  G.last = '';
  const l = GIFTS.map((g, i) => i).filter(i => GIFTS[i].a.includes(a) && !(GIFTS[i].relic && has(GIFTS[i].relic)));
  G.gifts = shuffle(l).slice(0, 3);
  G.screen = 'bless';
}
async function takeGift(i) {
  const g = GIFTS[i];
  if (g.relic) gainRelic(g.relic);
  else await g.do();
  G.screen = 'map';
}
const FOIL = [['mort', 'dot'], ['gulp']],
  ferryHere = (a = G.act) => a === ACTS.length - 1 && !!G.foil?.[a];
const bossOf = a =>
    G.foil?.[a] && FOIL[a] ? FOIL[a] : a === 1 && G.char === 'cap' && !G.place?.[1] ? ['coat'] : placeOf(a).boss,
  deep = n => (G.depth || 0) >= n;
function enterNode(n) {
  if (n.type === 'hunt' && !G.hunt) n.type = 'fight';
  for (const r of G.relics) RELICS[r].enter?.(n.type);
  G.free = 0;
  G.guard = n.relic || null;
  G.pos = { r: n.r, c: n.c };
  G.path.push([n.r, n.c]);
  G.floor++;
  const a = placeOf();
  G.kind = n.type;
  G.rule = n.rule || null;
  G.cornered = n.type === 'hunt' ? 1 : 0;
  G.chase = G.brute = 0;
  G.wager = null;
  G.stake = 0;
  if (canDare() && DARES.includes(n.type)) {
    G.stake = G.dare || 0;
    G.dare = 0;
    placeBet();
  }
  if (n.type === 'fight') {
    const l = (G.fights++ < 2 ? a.easy : a.hard).filter(e => e.join() !== G.last);
    G.enc = one(l);
    G.last = G.enc.join();
    G.screen = 'combat';
  } else if (n.type === 'hunt') {
    G.kind = 'fight';
    G.enc = [G.hunt.id];
    G.screen = 'combat';
  } else if (n.type === 'cut') {
    enterCut(n);
  } else if (n.type === 'mark') {
    G.kind = 'elite';
    G.enc = n.enc;
    G.screen = 'combat';
  } else if (n.type === 'ferry') {
    G.kind = 'boss';
    G.enc = ['ferry'];
    G.screen = 'combat';
  } else if (n.type === 'elite') {
    G.enc = n.enc || one(a.elite);
    G.screen = 'combat';
  } else if (n.type === 'boss') {
    G.enc = bossOf(G.act);
    G.screen = 'combat';
  } else if (n.type === 'event') {
    const ev = Object.keys(EVENTS).filter(e => !EVENTS[e].solo && avail(EVENTS[e]));
    let l = ev.filter(e => !G.seen.includes(e));
    if (!l.length) {
      G.seen = [];
      l = ev;
    }
    const him = pockleHere(),
      id = him || one(l);
    if (!him) G.seen.push(id);
    G.ev = { id, res: null, n: 0, pick: counter().slice(0, 2) };
    G.screen = 'event';
  } else if (n.type === 'chest') {
    G.chest = { id: randRelic(), open: false };
    G.screen = 'chest';
  } else if (n.type === 'shop') {
    G.shop = null;
    const pr = { c: 50, u: 75, r: 140 },
      rp = { c: 140, u: 180, r: 240 };
    const cards = G.daily ? [] : rollCards('shop', 5).map(c => ({ c, p: pr[CARDS[c.id].r] + ri(-6, 6) }));
    if (cards.length) {
      const sale = one(cards);
      sale.p = Math.floor(sale.p / 2);
      sale.sale = 1;
    }
    const rate = shopRate(),
      fair = p => Math.round(p * rate);
    pk().half = 0;
    for (const x of cards) x.p = fair(x.p);
    const s = {
      cards,
      relics: [],
      pots: [randPotion(), randPotion()].map(id => ({ id, p: fair(ri(42, 56)) })),
      removed: 0,
      fused: 0,
    };
    G.shop = s;
    for (let i = 0; i < 2; i++) {
      const id = randRelic();
      if (id) s.relics.push({ id, p: fair(rp[RELICS[id].r] + ri(-10, 10)) });
    }
    // he shows his favorites what is under the counter
    const under = pk().mood >= 2 && !pk().dead && counter()[0];
    if (under) s.relics[1] = { id: under, p: fair(170), under: 1 };
    s.say = quests(['shop'])[0] || null;
    G.screen = 'shop';
  } else if (n.type === 'hold') {
    G.hold = { step: 0, got: [], bust: 0 };
    G.screen = 'hold';
  } else if (n.type === 'current') G.screen = 'current';
  else G.screen = 'rest';
}
// Raising the stakes: your call before any fight. Tougher foes, better loot. G.dare is what you have asked for, G.stake what this fight is
const DARES = ['fight', 'elite', 'mark', 'hunt', 'ferry', 'boss'],
  canDare = () => !G.daily && !G.tut,
  STAKES = [
    { n: 'Raise the stakes', hp: 1, gold: 1 },
    {
      n: 'Stakes raised',
      hp: 1.2,
      gold: 2,
      d: 'Next fight: foes have 20% more HP and hit harder. Double pearls, and a card comes upgraded.',
    },
    {
      n: 'Stakes doubled',
      hp: 1.45,
      gold: 3,
      d: 'Next fight: foes have 45% more HP and hit much harder. Triple pearls, a vial, and every card upgraded, one of them rare.',
    },
  ];
// Cargo hold: every swim further in is better loot and worse odds. Lose your nerve too late and you drop the lot.
const HOLD = [
  {
    safe: 92,
    n: '40 pearls',
    take: () => {
      G.gold += 40;
    },
  },
  {
    safe: 78,
    n: 'a vial',
    take: () => {
      if (!gainPotion(randPotion())) G.gold += 35;
    },
  },
  { safe: 64, n: 'a relic', take: () => gainRelic(randRelic()) },
  { safe: 50, n: 'a rare card, upgraded', take: () => addCard(one(pool('r')), 1) },
];
function holdPush() {
  const h = G.hold,
    s = HOLD[h.step];
  if (rnd() * 100 < s.safe) {
    h.got.push(h.step);
    h.step++;
  } else {
    h.bust = 1;
    h.got = [];
    loseOut(9);
  }
}
function holdLeave() {
  for (const i of G.hold.got) HOLD[i].take();
  G.hold = null;
  G.screen = 'map';
}

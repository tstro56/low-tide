// Rules only: no drawing in here. UI hooks are filled in by ui.js (or by the test bot).
let G = null,
  C = null;
const UI = {
  pick: async (t, l, n) => l.slice(0, n),
  beat: async () => {},
  fx() {},
  note() {},
  open: () => false,
  feat() {},
  award() {},
  ghost: async l => l[0],
  fork: async () => 1,
  fuse: async l => l[0],
};
// Locked things stay out of every reward until found. A daily dive never holds any, so it is the same for everyone
const avail = o => !o.lk || (!G?.daily && UI.open(o.lk));
const rnd = () => {
  let t = (G.rng = (G.rng + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), 1 | t);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)),
  one = a => a[Math.floor(rnd() * a.length)];
const shuffle = a => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const TOUGH = [1.05, 1.2, 1.33]; // enemy HP by act, outside daily dives
const mine = () => (C?.gone ? G.relics.filter(r => r !== C.gone) : G.relics); // a stolen relic does nothing until you get it back
const has = r => mine().includes(r);
const taken = r => G.relics.includes(r) || G.hunt?.relic === r; // yours, even if a thief has it right now
/* ---------- cards ---------- */
const make = (id, up = 0, ench = null) => ({ uid: ++G.uid, id, up, ench });
const p2 = (c, k) => c.up === 2 && path2(c.id) === k;
const vals = c => {
  const d = CARDS[c.id],
    v = { ...d.v, ...(c.up === 1 ? d.u : {}) };
  if (c.g) v[d.grow] += c.g; // grown during this fight
  if (d.rot) v[d.rot] += Math.floor((c.w || 0) / (d.every || 1)); // cursed: worse for the rest of the run
  return v;
};
const kw = (c, k) => {
  const d = CARDS[c.id],
    u = c.up === 1 && d.u.k != null ? d.u.k : d.k || '';
  if (k === 'exhaust' && p2(c, 'lasting')) return c.ench === 'buoyant';
  return (
    u.includes(k) ||
    (k === 'retain' && p2(c, 'ready')) ||
    (k === 'retain' && c.ench === 'tarred') ||
    (k === 'exhaust' && c.ench === 'buoyant')
  );
};
const cost = c => {
  const d = CARDS[c.id];
  if (d.cost == null) return null;
  if (c.free) return 0;
  if (c.aff === 'mis') return c.cst;
  let n = c.up === 1 && d.u.cost != null ? d.u.cost : d.cost;
  if (p2(c, 'light')) n--;
  if (C && d.costf) n = d.costf(C, n);
  if (c.ench === 'buoyant') n--;
  if (C && !C.n && has('t_first')) return 0;
  if (C && d.y === 'A' && !C.atk && ps('table') && !C.crew.length) return 0;
  if (c.aff === 'barn' || c.aff === 'tang') n++;
  return Math.max(0, n);
};
const canUp = c => !c.up && 'ASP'.includes(CARDS[c.id].y);
const canEnch = (c, e) =>
  !c.ench && ENCHANTS[e].on.includes(CARDS[c.id].y) && (!ENCHANTS[e].need || ENCHANTS[e].need(c));
const pool = (r, ch = G.char) =>
  Object.keys(CARDS).filter(
    k => CARDS[k].c === ch && avail(CARDS[k]) && (!r || CARDS[k].r === r) && !'basic f'.split(' ').includes(CARDS[k].r),
  );
/* ---------- run helpers (also used by gifts and events) ---------- */
const heal = n => {
  const o = G.hp;
  G.hp = Math.min(G.max, G.hp + n);
  UI.fx('heal', 'p', G.hp - o);
};
const gainMax = n => {
  G.max += n;
  G.hp += n;
};
const loseOut = n => {
  G.hp = Math.max(1, G.hp - n);
};
const addCard = (id, up = 0) => {
  const c = make(id, up);
  G.deck.push(c);
  if (id === 'omen') {
    G.omens = (G.omens || 0) + 1;
    if (G.omens >= 3) UI.feat('omen');
  }
  UI.note('Added ' + CARDS[id].n);
  return c;
};
const gainRelic = id => {
  if (!id) return;
  G.relics.push(id);
  (G.fresh = G.fresh || []).push(id); // shown on its own screen before you move on
  RELICS[id].get?.();
  UI.note('Relic: ' + RELICS[id].n);
};
// Relics that grow: how far each has come this run
const grown = k => G.grow?.[k] || 0;
const growR = (k, max = 99) => {
  G.grow = { ...G.grow, [k]: Math.min(max, grown(k) + 1) };
};
const randRelic = () => {
  const r = rnd(),
    w = r < 0.5 ? 'c' : r < 0.85 ? 'u' : 'r',
    f = x =>
      Object.keys(RELICS).filter(
        k => x.includes(RELICS[k].r) && avail(RELICS[k]) && !taken(k) && !(G.shop?.relics || []).some(s => s.id === k),
      );
  let l = f(w);
  if (!l.length) l = f('cur');
  return l.length ? one(l) : null;
};
const randPotion = () => one(Object.keys(POTIONS).filter(k => avail(POTIONS[k])));
const gainPotion = p => {
  const i = G.potions.indexOf(null);
  if (i < 0) return false;
  G.potions[i] = p;
  return true;
};
const pickDeck = async (title, f, n) => {
  const l = G.deck.filter(f);
  return l.length ? UI.pick(title, l, Math.min(n, l.length)) : [];
};
const removePick = async n => {
  for (const c of await pickDeck(`Remove ${n > 1 ? n + ' cards' : 'a card'}`, c => CARDS[c.id].y !== 'Q', n))
    G.deck.splice(G.deck.indexOf(c), 1);
};
const upgradePick = async n => {
  const l = await pickDeck(`Upgrade ${n > 1 ? n + ' cards' : 'a card'}`, canUp, n);
  for (const c of l) c.up = await UI.fork(c);
  return l.length;
};
const upgradeRandom = n =>
  shuffle(G.deck.filter(canUp))
    .slice(0, n)
    .forEach(c => {
      UI.note(CARDS[c.id].n + ' upgraded. ' + (UI.change?.(c) || ''));
      c.up = 1;
    });
const enchantPick = async (e, n) => {
  (await pickDeck(`Enchant with ${ENCHANTS[e].n}: ${ENCHANTS[e].d}`, c => canEnch(c, e), n)).forEach(c => (c.ench = e));
};
const transformPick = async n => {
  for (const c of await pickDeck('Transform a card', () => 1, n)) {
    G.deck.splice(G.deck.indexOf(c), 1);
    addCard(one(pool()));
  }
};
const addPick = async r => {
  const l = shuffle(pool(r))
    .slice(0, 3)
    .map(id => make(id));
  for (const c of await UI.pick('Choose a card', l, 1)) G.deck.push(c);
};
// How good the cards on offer are: percent rare and uncommon, how fast a rare comes due, and how often one is upgraded, by act
const ODDS = { r: 3, u: 30, pity: 0.5, up: [0, 0.1, 0.25] };
const rollCards = (kind, n = 3) => {
  const out = [],
    snob = has('snob') && kind !== 'shop';
  if (snob) n = 1;
  while (out.length < n) {
    const x = rnd() * 100 - (kind === 'elite' ? 8 : 0),
      r = kind === 'boss' || snob ? 'r' : x < ODDS.r + G.pity ? 'r' : x < ODDS.r + ODDS.u ? 'u' : 'c';
    const l = pool(r).filter(k => !out.some(o => o.id === k));
    if (!l.length) continue;
    if (r === 'r') G.pity = 0;
    else G.pity += ODDS.pity;
    const lead = setsFor().sort((a, b) => setCount(b) - setCount(a))[0],
      fit = setCount(lead) ? l.filter(k => SETOF[k] === lead) : [];
    /* rewards lean a little toward the build you have started */ const c = make(
      one(fit.length && rnd() < 0.25 ? fit : l),
      rnd() < ODDS.up[G.act] ? 1 : 0,
    );
    out.push(c);
  }
  return out;
};
/* ---------- builds and fusing ---------- */
const setCount = k =>
  new Set(G.deck.filter(c => SETOF[c.id] === k).map(c => c.id)).size +
  new Set(G.deck.filter(c => SETOF[c.id] === k && CARDS[c.id].r === 'f').map(c => c.id)).size;
const setsFor = (ch = G.char) => Object.keys(SETS).filter(k => SETS[k].c === ch),
  inSet = k => !!C?.sets?.includes(k);
const owns = id => G.deck.some(c => c.id === id),
  recipes = () => FUSE.filter(f => CARDS[f[2]].c === G.char),
  ready = () => recipes().filter(f => owns(f[0]) && owns(f[1])),
  canFuse = () => ready().length > 0;
const halves = () =>
  recipes()
    .flatMap(([a, b]) => (owns(a) && !owns(b) ? [b] : owns(b) && !owns(a) ? [a] : []))
    .filter(id => CARDS[id].r !== 'basic' && avail(CARDS[id]));
function fuse(f) {
  const take = id => {
      const l = G.deck
        .filter(c => c.id === id)
        .sort((a, b) => (b.up ? 1 : 0) - (a.up ? 1 : 0) || (b.ench ? 1 : 0) - (a.ench ? 1 : 0))[0];
      G.deck.splice(G.deck.indexOf(l), 1);
      return l;
    },
    a = take(f[0]),
    b = take(f[1]),
    c = make(f[2], a.up || b.up ? 1 : 0);
  const e = a.ench || b.ench;
  if (e && canEnch(c, e)) c.ench = e;
  G.deck.push(c);
  G.fused = (G.fused || 0) + 1;
  return c;
}
const fusePick = async () => {
  const f = await UI.fuse(ready());
  if (!f) return null;
  return fuse(f);
};

const placeOf = (a = G.act, g = G) => (g?.place?.[a] ? ALT[a] : ACTS[a]),
  bgOf = () => (G ? (placeOf().bg ?? G.act) : 0);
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
        if (n.r < ROWS - 1) for (const c of n.to) nx.push(G.map[hop(n)][c]);
      }
    l = nx;
  }
  return seen;
}
// Trouble you ask for: cursed loot, what follows you for it, shortcuts, and bets on yourself
/* ---------- cursed loot: always optional, and it gets worse the longer you keep it ---------- */
const isFoul = id => RELICS[id]?.r === 'h' || CARDS[id]?.r === 'h',
  foul = () => G.relics.filter(isFoul).length + G.deck.filter(c => isFoul(c.id)).length;
// One thing you do not own yet, or null
const cursed = () => {
  const l = [...Object.keys(RELICS), ...Object.keys(CARDS)].filter(
    k => isFoul(k) && !G.relics.includes(k) && !G.deck.some(c => c.id === k),
  );
  return l.length ? one(l) : null;
};
function takeCursed(id) {
  if (!id) return;
  if (RELICS[id]) gainRelic(id);
  else addCard(id);
  if (!G.follow) G.follow = { v: 0, n: 0 };
}
/* ---------- what follows you. G.follow: v times driven off, n ordinary fights since, here it is in this one ---------- */
const FOLLOW = 4, // this many fights after you take something, or after you last saw it
  followIn = () => (G.follow && foul() && !G.daily ? Math.max(1, FOLLOW - G.follow.n) : 0), // how many ordinary fights until it comes
  following = () => G.kind === 'fight' && !G.cornered && followIn() === 1;
function arrive() {
  const v = G.follow.v || 0,
    id = 'stalk' + Math.min(3, v + 1),
    d = FOES[id],
    [hp] = sized(d, Math.round(ri(...d.hp) * (1 + 0.2 * Math.max(0, v - 2))));
  const e = { uid: 900 + v, id, hp, max: hp, block: 0, st: born(d), i: 0, ph: 0 };
  e.st.purse = 30 + 15 * Math.min(3, v);
  C.en.push(e);
  G.follow = { ...G.follow, here: 1, off: 0 };
  UI.fx('arrive', e);
}
/* ---------- a shortcut: one on the map in Acts 1 and 2. It jumps two rows, and something is in it ---------- */
const WAYS = {
  brute: { n: 'Something big', d: 'A fight harder than any elite. Beat it for a rare relic and a rare card.' },
  chase: { n: 'Something fast', d: 'Stay alive for 4 turns and you are through. Beat it instead and you get a relic.' },
  squeeze: {
    n: 'A tight squeeze',
    d: 'No fight. You will not fit through with everything you have, so choose what to lose.',
  },
};
const WAYROWS = 3; // from the shortcut, this many rows down
function cutMap(g) {
  if (G.act >= ACTS.length - 1) return;
  const spots = [];
  for (let r = 1; r + WAYROWS < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      if (g[r][c]) continue;
      const up = g[r - 1].filter(n => n && Math.abs(n.c - c) < 2),
        dn = g[r + WAYROWS].filter(n => n && Math.abs(n.c - c) < 2);
      if (up.length && dn.length) spots.push([r, c, up, dn]);
    }
  if (!spots.length) return;
  const [r, c, up, dn] = one(spots),
    way = one(Object.keys(WAYS));
  const n = (g[r][c] = { r, c, to: dn.slice(0, 2).map(x => x.c), type: 'cut', way, dark: rnd() < 0.35 ? 1 : 0 });
  if (way === 'brute') n.enc = one(placeOf().elite);
  for (const p of up.slice(0, 2)) p.to.push(c);
}
// Which rows a room leads to: the next one, or further for a shortcut
const hop = n => n.r + (n.type === 'cut' ? WAYROWS : 1);
function enterCut(n) {
  G.screen = 'combat';
  if (n.way === 'squeeze') {
    G.screen = 'squeeze';
    return;
  }
  G.kind = 'elite';
  if (n.way === 'chase') {
    G.chase = 4;
    G.enc = ['mako'];
    return;
  }
  G.brute = 1;
  G.enc = n.enc || one(placeOf().elite);
  const rare = Object.keys(RELICS).filter(k => RELICS[k].r === 'r' && avail(RELICS[k]) && !taken(k));
  G.guard = rare.length ? one(rare) : randRelic();
}
const SQUEEZE = () => {
  const hp = Math.ceil(G.max * 0.2),
    gold = Math.max(60, Math.floor(G.gold / 2)),
    r = G.relics.filter(x => !isFoul(x) && RELICS[x].r !== 's' && !RELICS[x].get).at(-1),
    up = G.deck.filter(c => c.up);
  return [
    { t: 'Skin', s: `Lose ${hp} HP.`, ic: 'heart', if: () => G.hp > hp, do: () => loseOut(hp) },
    { t: 'Pearls', s: `Drop ${gold} pearls.`, ic: 'coin', if: () => G.gold >= gold, do: () => (G.gold -= gold) },
    {
      t: 'A relic',
      s: r ? `Leave your ${RELICS[r].n} behind.` : 'You have none you could leave.',
      ic: r ? RELICS[r].i : 'crate',
      if: () => !!r,
      do: () => G.relics.splice(G.relics.indexOf(r), 1),
    },
    {
      t: 'What your cards learned',
      s: up.length > 1 ? 'Two random upgrades rub off.' : 'You need two upgraded cards for this.',
      ic: 'book',
      if: () => up.length > 1,
      do: () =>
        shuffle(up)
          .slice(0, 2)
          .forEach(c => (c.up = 0)),
    },
    // never a dead end
    {
      t: 'Breath',
      s: 'Lose 6 max HP.',
      ic: 'lungs',
      do: () => {
        G.max = Math.max(10, G.max - 6);
        G.hp = Math.min(G.hp, G.max);
      },
    },
  ];
};
/* ---------- betting on yourself. G.bet: what you asked for on the map. G.wager: the bet on this fight ---------- */
const BETS = [
  { n: 'Bet on yourself' },
  { k: 'clean', n: 'Bet: no blood', d: 'win without losing any HP' },
  { k: 'less', n: 'Bet: one hand tied', d: 'win with 1 less energy each turn', pay: 3 },
  { k: 'nopow', n: 'Bet: no Powers', d: 'win without playing a Power' },
];
const betSize = () => [30, 50, 70][G.act],
  betPay = i => BETS[i].pay || 2, // times your stake, if you win
  // no easy money: the Powers bet needs a deck that would miss them
  betOk = i =>
    !i || (G.gold >= betSize() && (BETS[i].k !== 'nopow' || G.deck.filter(c => CARDS[c.id].y === 'P').length >= 3)),
  nextBet = () => {
    let i = G.bet || 0;
    do i = (i + 1) % BETS.length;
    while (!betOk(i));
    return i;
  };
function placeBet() {
  const i = G.bet || 0;
  G.bet = 0;
  G.wager = null;
  if (!i || !betOk(i)) return;
  G.gold -= betSize();
  G.wager = { k: BETS[i].k, n: betSize(), pay: betPay(i) };
}
/* ---------- combat ---------- */
// The Duchess: every relic is a grudge, and pearls make her skip her worst attack. The price doubles each time.
// The Ferryman names something else every turn (toll), and uses whatever you hand over.
const wantsPay = () => alive().find(e => foeMove(e).worst && !e.paid) || null,
  tollOf = () => wantsPay() && foeMove(wantsPay()).toll,
  payPrice = () =>
    ({ gold: 30 + 10 * (C.tolls || 0), hp: 6, card: 1 })[tollOf()] || (G.pk?.word ? 15 : 40) * 2 ** (C.pays || 0),
  canPay = () => {
    const t = tollOf();
    return t === 'hp' ? G.hp > payPrice() : t === 'card' ? C.hand.length > 0 : G.gold >= payPrice();
  };
// What your card is worth to him: an Attack hits you, anything else shields him, a Power makes him stronger, a clog is a clog
function giveCard(e, c) {
  C.hand.splice(C.hand.indexOf(c), 1);
  const d = CARDS[c.id],
    k = (d.cost || 0) + 1;
  e.giftT = C.turn;
  if (d.y === 'A') e.st.gifta = 4 * k;
  else if (d.y === 'S') e.st.giftb = 5 * k;
  else if (d.y === 'P') X.st(e, 'str', 2);
  else UI.note('He looks at it, and then at you');
}
const giftNow = e => (e.giftT < C.turn && e.st.gifta) || 0;
async function payFoe() {
  const e = C && C.phase === 'you' && !C.over && wantsPay(),
    n = e && payPrice(),
    toll = e && foeMove(e).toll;
  if (!e || !canPay()) return false;
  if (toll) {
    if (toll === 'card') {
      const [c] = await UI.pick('Give him a card. He plays it next turn', C.hand, 1);
      if (!c) return false;
      giveCard(e, c);
    } else if (toll === 'hp') {
      X.lose(n);
      const h = Math.min(2 * n, e.max - e.hp);
      e.hp += h;
      UI.fx('heal', e, h);
    } else {
      G.gold -= n;
      C.tolls = (C.tolls || 0) + 1;
    }
    e.paid = 1;
    UI.fx('paid', e, toll === 'gold' ? n : 0);
    if (toll === 'gold') X.st(e, 'str', 1);
    return true;
  }
  G.gold -= n;
  C.pays = (C.pays || 0) + 1;
  e.paid = 1;
  UI.fx('paid', e, n);
  return true;
}
const BURST = 10,
  burst = p => (p >= BURST ? p * 2 : p); // a big enough Vent counts double
const alive = () => C.en.filter(e => e.hp > 0),
  ps = k => C.p.st[k] || 0;
const limit = () => 15 + ps('rated') + (has('bolts') ? 5 : 0);
const DUE = 5,
  RATE = 7; // turns to pay in, and what 1 energy pays off
const fire = (h, a) => {
  for (const r of mine()) RELICS[r][h]?.(a);
  for (const k of Object.keys(C.p.st)) if (C.p.st[k] > 0) STATUS[k][h]?.(C.p.st[k], a);
  for (const k of C.sets || []) SETS[k][h]?.(a);
};
function calcHit(src, t, b, card) {
  let d = b;
  if (src === 'p' && t?.st.rooted && alive().some(e => e.id === 'stalk')) d *= 0.5;
  if (src === 'p' && t && !t.st.guardf && alive().some(e => e.st.guardf)) d *= 0.5;
  if (src === 'p' && card && ps('thick') && CARDS[card.id].y === 'A' && C.atk === (C.cur ? 1 : 0)) d *= 0.5;
  if ((src === 'p' || src === 'crew') && t?.st.split) d += 2 * (t.hits || 0);
  if (src === 'p') {
    d += ps('str');
    if (card?.ench === 'barbed') d += 4;
    if (card && !C.whet && has('whet')) d += 8;
    if (ps('weak')) d *= 0.75;
    if (card?.ench === 'blood') d *= 1.5;
    if (t?.st.vuln) d *= 1.5;
    if (t?.st.belly) d *= 1.5;
  }
  if (src === 'p' && card) {
    if (inSet('allin') && C.owe >= 20) d += 4;
    if (inSet('side') && X.ebb()) d += 3;
    if (has('bolts') && C.press >= 10) d += 2;
    if (!C.crew.length)
      d += (has('chair') ? 3 : 0) + (ps('table') && C.atk <= (C.cur ? 1 : 0) && CARDS[card.id].y === 'A' ? 6 : 0);
    if (has('lampw') && X.ebb() && CARDS[card.id].y === 'A' && C.atk <= (C.cur ? 1 : 0)) d += 2;
    if (has('xmirror') && CARDS[card.id].y === 'A') d += 4;
    if (has('pteeth')) d += Math.floor(G.gold / 100);
    if (has('glassh') && CARDS[card.id].y === 'A') d *= 1.4;
    if (!C.whet && has('lastr')) d *= 2;
  } else if (src === 'crew') {
    if (t?.st.vuln) d *= 1.5;
  } else if (src !== 'p') {
    d += (src.st.str || 0) + (src.st.bone || 0) + (src.st.count || 0);
    if (ps('thick') && src === alive().find(e => foeMove(e).d)) d *= 0.5;
    if (src.st.weak) d *= 0.75;
    if (ps('vuln')) d *= 1.5;
    if (has('glassh')) d *= 1.25;
  }
  if (has('t_loud')) d *= 1.5;
  return Math.max(0, Math.floor(d));
}
const calcBlock = (n, card) => {
  n += ps('dex') + (card && inSet('side') && X.flow() ? 3 : 0) + (card?.ench === 'tarred' ? 4 : 0);
  if (ps('frail')) n *= 0.75;
  return Math.max(0, Math.floor(n));
};
const foeMove = e => {
  const d = FOES[e.id];
  if (e.st.dazed) return { n: 'Caught Out' };
  const m = (e.ph ? d.m2 : d.m)[e.i];
  if (m.wall) return { ...m, d: Math.min(m.wall, e.block) }; // what is left of the wall lands on you
  if (m.x && e.st.arms) return { ...m, x: Math.max(1, m.x - Math.floor((e.took || 0) / 12)) };
  if (e.paid) return m.easy || d.pay;
  if (m.echo) return { ...m, d: Math.max(m.d, Math.min(30, C.big || 0)) }; // your own biggest hit this turn
  return m.flee && G.cornered ? d.m.reduce((a, b) => ((b.d || 0) > (a.d || 0) ? b : a)) : m; // nowhere left to run
};
const loose = e => {
  // what a beaten foe lets go of
  if (e.loot?.length) {
    UI.note(`You get back ${e.loot.map(c => CARDS[c.id].n).join(' and ')}`);
    for (const c of e.loot) (C.hand.length < 10 ? C.hand : C.disc).push(c);
    e.loot = null;
    e.st.loot = 0;
  }
  if (e.st.purse) {
    G.gold += e.st.purse;
    UI.note(`You get ${e.st.purse} pearls`);
    e.st.purse = 0;
  }
  if (e.st.swag) {
    UI.note(`You get your ${RELICS[C.gone].n} back`);
    C.gone = null;
    e.st.swag = 0;
  }
  if (FOES[e.id].spill) {
    // whoever was in the coat climbs out and takes his place
    const l = FOES[e.id].spill.map((id, k) => {
      const hp = Math.round(e.max * 0.24);
      return {
        uid: e.uid * 10 + 100 + k,
        id,
        hp,
        max: hp,
        block: 0,
        st: born(FOES[id]),
        i: k % FOES[id].m.length,
        ph: 0,
        fresh: C.phase === 'foe' ? 1 : 0,
      };
    });
    C.en.splice(C.en.indexOf(e), 1, ...l);
    UI.fx('spill', e, l);
  }
  if (FOES[e.id].blast && C.en.some(o => o !== e && o.hp > 0)) {
    UI.note('It goes off among them');
    for (const o of alive()) hurtFoe(o, FOES[e.id].blast);
  }
  if (FOES[e.id].part) {
    G.follow = { ...G.follow, v: (G.follow?.v || 0) + 1, n: 0, off: 1 };
    UI.note('It lets go, and sinks out of sight');
  }
  if (FOES[e.id].vine) {
    let n = 0;
    for (const c of [...C.draw, ...C.disc, ...C.hand])
      if (c.aff === 'tang') {
        c.aff = null;
        n++;
      }
    if (n) UI.note('Your cards come free');
  }
  if (FOES[e.id].heart)
    for (const o of alive()) {
      o.hp = 0;
      UI.fx('die', o);
    }
  const w = FOES[e.id].ex && C.en.find(o => o.id === FOES[e.id].ex && o.hp > 0);
  if (w && !w.ph) {
    // the one who is left: a turn of grief, then fury
    w.ph = 1;
    w.i = 0;
    w.st.spat = 0;
    w.st.grief = 1;
    w.late = C.phase === 'foe' && w.acted === C.turn ? 1 : 0;
    UI.fx('rage', w);
  }
  if (e.id === 'snuff') for (const c of [...C.draw, ...C.disc, ...C.hand]) if (c.aff === 'dark') c.aff = null;
};
function hurtFoe(e, n, pierce) {
  if (e.hp <= 0) return;
  if (!pierce && ((e.st.closed && UI.src === 'card') || (e.st.shell && n < 10))) {
    UI.fx('blocked', e, 1);
    return;
  }
  // only the heavier of the pair can be hurt
  if (!pierce && e.st.even && alive().some(o => o.st.even && o.hp > e.hp)) {
    UI.fx('blocked', e, 1);
    return;
  }
  if (!pierce) {
    if (e.st.split) e.hits = (e.hits || 0) + 1;
    if (FOES[e.id].st?.slip) {
      if (e.st.slip) n = Math.ceil(n / 2);
      e.st.slip = e.st.slip ? 0 : 1;
    }
    if (e.st.soak) {
      n = Math.min(n, 8);
      if (!--e.st.soak) UI.note('It is wrung out');
    }
  }
  if (e.st.shell && !pierce) {
    e.st.shell = 0;
    UI.note('The shell cracks open');
  }
  if (e.st.parry && !pierce && UI.src === 'card') {
    n = Math.floor(n / 2);
    if (!--e.st.parry) {
      UI.note('His guard is down');
      X.st(e, 'vuln', 2);
    }
  }
  if (UI.src === 'card') C.big = Math.max(C.big || 0, n);
  const b = pierce ? 0 : Math.min(e.block, n);
  e.block -= b;
  n -= b;
  if (b && !e.block && e.st.bone) {
    e.st.bone = Math.max(0, e.st.bone - 2);
    UI.note('Two bones break off');
  }
  if (b && e.st.plated) n = 0;
  if (b && !e.block && e.st.lurk && e.i === 1) {
    e.st.dazed = 1;
    UI.note('Caught out');
  }
  const spare = n - e.hp;
  e.hp = Math.max(0, e.hp - n);
  e.took = (e.took || 0) + n;
  for (const k of ['stitch', 'hose', 'lit'])
    if (e.st[k] && n) {
      e.st[k] = Math.max(0, e.st[k] - n);
      if (e.st[k]) continue;
      if (k === 'hose') e.st.str = 0;
      if (k === 'lit') e.st.dazed = 1;
      UI.note({ stitch: 'The stitches tear', hose: 'It lets off steam', lit: 'The fuse goes out' }[k]);
    }
  if (!e.hp && e.st.getup && spare < e.st.getup) {
    e.hp = Math.ceil(e.max / 3);
    e.st.getup = 0;
    UI.note('He gets back up');
  }
  if (UI.src === 'card' && n + b >= 100) UI.feat('hit');
  UI.fx(n ? 'hit' : 'blocked', e, n || b);
  if (e.hp > 0 && n) {
    if (e.st.belly) {
      e.st.belly = Math.max(0, e.st.belly - n);
      if (!e.st.belly) cutOut(e);
    }
    if (e.st.asleep && (e.woke = (e.woke || 0) + n) >= 30) wake(e, 1);
  }
  if (FOES[e.id].shed && !e.ph && e.hp > 0 && e.hp <= e.max / 2) {
    e.ph = 1;
    e.i = 0;
    e.block = 0;
    e.st = { ...FOES[e.id].shed, ...(e.st.brine ? { brine: e.st.brine } : {}), ...(e.st.str ? { str: e.st.str } : {}) };
    UI.fx('change', e);
  }
  if (e.hp <= 0) {
    G.kills++;
    UI.fx('die', e);
    loose(e);
    if (e.st.pop && spare > 0) for (const o of alive()) hurtFoe(o, spare);
    fire('kill', e);
  }
}
// Inside Old Open-Wide: cut through the belly and you are out, with whatever else was in there
function swallowed(e) {
  C.gulps = (C.gulps || 0) + 1;
  e.ph = 1;
  e.i = 0;
  e.late = 1; // it starts on you next turn
  e.st.belly = 36 + 8 * C.gulps;
  C.p.st.acid = 5;
  UI.fx('swallow', e);
}
function cutOut(e) {
  e.ph = 0;
  e.i = 0;
  e.block = 0;
  C.p.st.acid = 0;
  G.gold += 20;
  UI.fx('spit', e);
  X.st(e, 'vuln', 2);
}
function wake(e, early) {
  e.st.asleep = 0;
  e.ph = 1;
  e.i = 0;
  if (early) X.st(e, 'vuln', 2);
  UI.fx('rage', e);
}
function hurtMe(n, pierce) {
  if (C.over) return;
  const b = pierce ? 0 : Math.min(C.p.block, n);
  C.p.block -= b;
  n -= b;
  if (n && !C.bub && has('bubble')) {
    C.bub = 1;
    UI.note('The bubble pops');
    UI.fx('blocked', 'p', n);
    return;
  }
  UI.fx(n ? 'hit' : 'blocked', 'p', n || b);
  if (!n) return;
  G.hp -= n;
  C.bled = 1;
  if (!pierce && ps('brittle')) for (const e of alive()) if (FOES[e.id].m.some(m => m.st?.brittle)) X.st(e, 'bone', 1);
  if (G.hp <= 0 && has('bellr') && !G.bellUsed) {
    G.bellUsed = 1;
    G.hp = Math.floor(G.max * 0.4);
    UI.note("Dead Man's Bell rings");
  }
  if (G.hp <= 0) {
    G.hp = 0;
    C.over = 'lose';
    return;
  }
  fire('hurt');
}
const FALL = 12;
const jobVal = g => JOBS[g.j].v + (g.j === 'cook' ? 0 : ps('rank') + (inSet('crew') && C.crew.length >= 3 ? 2 : 0));
// What happened while this card was played. lately('vent'): did the card before this one do that?
const did = k => {
    if (C.now) C.now[k] = 1;
  },
  lately = k => !!C?.prev?.[k];
const X = {
  hit(t, d, n = 1) {
    for (let i = 0; i < n; i++) {
      if (!t || t.hp <= 0 || C.over) break;
      UI.src = 'card';
      hurtFoe(t, calcHit('p', t, d, C.cur));
      UI.src = '';
      if (t.st.thorns) hurtMe(t.st.thorns);
    }
  },
  hitAll(d) {
    for (const e of alive()) X.hit(e, d);
  },
  hitRand(d, n) {
    for (let i = 0; i < n && alive().length; i++) X.hit(one(alive()), d);
  },
  raw(t, n) {
    hurtFoe(t, n);
  },
  rawAll(n) {
    for (const e of alive()) hurtFoe(e, n);
  },
  block(n) {
    X.rawBlock(calcBlock(n, C.cur));
  },
  rawBlock(n) {
    C.p.block += n;
    UI.fx('block', 'p', n);
  },
  st(t, k, n) {
    if (!t || t.hp <= 0 || !n) return;
    if (k === 'brine') did('brine');
    if (k === 'brine' && inSet('brine')) n++;
    t.st[k] = (t.st[k] || 0) + n;
    if (k === 'brine' && t.st[k] >= 40) UI.feat('pickle');
    UI.fx('st', t, [k, n]);
  },
  all(k, n) {
    for (const e of alive()) X.st(e, k, n);
  },
  me(k, n) {
    C.p.st[k] = (C.p.st[k] || 0) + n;
    UI.fx('st', 'p', [k, n]);
  },
  press(n) {
    if (!n) return;
    C.press += n;
    did('press');
    UI.fx('press', 'p', n);
    fire('pressed', n);
  },
  spend(n) {
    if (C.press < n) return false;
    C.press -= n;
    C.spent = (C.spent || 0) + 1;
    UI.fx('spend', 'p', n);
    fire('spent', n);
    return true;
  },
  pay(n) {
    if (G.gold < n) {
      UI.note(`That costs ${n} pearls`);
      return false;
    }
    G.gold -= n;
    UI.fx('tipped', 'p', n);
    return true;
  },
  flip() {
    const h = rnd() < 0.5 || !!ps('loaded');
    UI.fx('flip', 'p', h ? 'Heads' : 'Tails');
    return h;
  },
  vent() {
    const p = C.press;
    if (p) {
      did('vent');
      if (p >= BURST) did('burst');
      C.press = p >= BURST && inSet('burst') ? 3 : 0;
      C.vented = 1;
      C.vents = (C.vents || 0) + 1;
      UI.fx(p >= BURST ? 'burst' : 'vent', 'p', p);
      fire('vent', p);
    }
    if (p >= BURST && ps('triple')) {
      C.p.st.triple = 0;
      return p * 3;
    }
    return burst(p);
  },
  // the debt: borrow, pay it off, or make it somebody else's
  borrow(n) {
    if (!n || C.over) return;
    if (!C.owe) C.due = DUE;
    C.owe += n;
    did('borrow');
    UI.fx('owe', 'p', n);
    fire('borrow', n);
  },
  settle(n) {
    n = Math.min(n, C.owe);
    if (!n) return 0;
    C.owe -= n;
    if (!C.owe) C.due = 0;
    return n;
  },
  repay(n) {
    n = X.settle(n);
    if (!n) return 0;
    did('repay');
    UI.fx('repay', 'p', n);
    fire('repaid', n);
    if (!C.owe) fire('cleared');
    return n;
  },
  pin(t, n) {
    if (!t || t.hp <= 0) return 0;
    n = X.settle(n);
    if (!n) {
      UI.note('You owe nothing to pin');
      return 0;
    }
    UI.fx('pin', t, n);
    hurtFoe(t, inSet('blame') ? Math.floor(n * 1.5) : n, true);
    fire('pinned', t);
    if (!C.owe) fire('cleared');
    return n;
  },
  stall(n) {
    if (C.owe) {
      C.due += n;
      UI.note(`Due in ${C.due} turns`);
    }
  },
  turnTide() {
    C.tide = C.tide === 'ebb' ? 'flow' : 'ebb';
    did('tide');
    C.tides = (C.tides || 0) + 1;
    C.tideN = (C.tideN || 0) + 1;
    UI.fx('tide');
    fire('tide');
  },
  slack() {
    C.slack = 1;
  },
  ebb: () => C.slack || ps('storm') || C.tide === 'ebb',
  flow: () => C.slack || ps('storm') || C.tide === 'flow',
  energy(n) {
    C.energy += n;
  },
  // a cursed card gets worse for the rest of the run, not only this fight
  rot() {
    const c = C.cur,
      o = G.deck.find(x => x.uid === c.uid);
    c.w = (c.w || 0) + 1;
    if (o) o.w = c.w;
  },
  lose(n) {
    hurtMe(n, true);
  },
  maxhp(n) {
    gainMax(n);
    UI.note(`+${n} max HP`);
  },
  draw(n) {
    for (let i = 0; i < n; i++) {
      if (C.hand.length >= 10) return;
      if (!C.draw.length) {
        if (!C.disc.length) return;
        C.draw = shuffle(C.disc);
        C.disc = [];
      }
      const c = C.draw.pop();
      C.hand.push(c);
      if (CARDS[c.id].cost == null && has('kitten')) n++;
    }
  },
  // the crew
  aboard(j) {
    did('aboard');
    const g = { uid: 'g' + ++C.gid, j };
    if (C.crew.length >= 3) {
      UI.note(`No room for a fourth. The ${JOBS[j].n} does his job once and leaves.`);
      return X.work(g);
    }
    C.crew.push(g);
    UI.fx('aboard', g);
    if (ps('shanty')) X.work(g);
  },
  drop(g) {
    C.crew = C.crew.filter(x => x.uid !== g.uid);
    C.lost++;
    did('over');
    C.back = g.j;
    if (C.lost >= 6) UI.feat('crew');
    UI.fx('over', g);
    fire('over', g);
  },
  async over() {
    if (!C.crew.length || C.over) return null;
    const g = await UI.ghost(C.crew);
    if (!g) return null;
    X.drop(g);
    return g;
  },
  work(g, now) {
    if (!alive().length) return;
    if (g.j === 'gun') {
      const t = alive().reduce((a, b) => (b.hp < a.hp ? b : a));
      UI.src = 'crew';
      UI.fx('order', g);
      hurtFoe(t, calcHit('crew', t, jobVal(g)));
      UI.src = '';
    } else {
      UI.fx('order', g);
      if (g.j === 'bos') X.rawBlock(jobVal(g));
      else if (g.j === 'look')
        X.st(
          alive().reduce((a, b) => (b.hp > a.hp ? b : a)),
          'vuln',
          2,
        );
      else if (now) X.draw(1);
      else C.fed++;
    }
  },
  async crewAct() {
    for (let i = 0; i < (ps('twice') ? 2 : 1); i++)
      for (const g of [...C.crew]) {
        if (C.over || !alive().length || !C.crew.includes(g)) continue;
        for (let k = 0; k < (ps('mate') && g === C.crew[0] ? 3 : 1) && alive().length; k++) {
          X.work(g);
          await UI.beat(0.18);
        }
      }
  },
  async exhaustPick() {
    if (!C.hand.length) return;
    const [c] = await UI.pick('Exhaust a card', C.hand, 1);
    if (c) {
      C.hand.splice(C.hand.indexOf(c), 1);
      exhaust(c);
    }
  },
  async recover() {
    if (!C.disc.length) return;
    const [c] = await UI.pick('Return a card to your hand', C.disc, 1);
    if (c) {
      C.disc.splice(C.disc.indexOf(c), 1);
      C.hand.push(c);
    }
  },
  async freePick() {
    const l = C.hand.filter(c => cost(c) > 0);
    if (!l.length) return;
    const [c] = await UI.pick('This card costs 0 this turn', l, 1);
    if (c) c.free = 1;
  },
};
const canRepay = () => !!C && !C.over && C.phase === 'you' && C.owe > 0 && C.energy > 0;
function payDebt() {
  if (!canRepay()) return false;
  C.energy--;
  X.repay(RATE);
  C.prev = { repay: 1 };
  check();
  return true;
}
// The Captain's orders: once a turn, one ghost does his job right now, for nothing
const canOrder = () => !!(C && !C.over && C.phase === 'you' && C.crew.length && C.ordered !== C.turn && alive().length);
function giveOrder(g) {
  if (!canOrder() || !C.crew.includes(g)) return false;
  C.ordered = C.turn;
  X.work(g, true);
  check();
  return true;
}
async function collect() {
  const n = C.owe;
  C.due = 0;
  UI.fx('collect', 'p', n);
  if (ps('house')) {
    for (const e of alive()) hurtFoe(e, n, true);
    if (check()) return;
  }
  C.owe = 0;
  X.lose(n);
  if (!C.over) {
    fire('collected');
    fire('cleared');
  }
}
const exhaust = c => {
  C.exh.push(c);
  fire('exhaust', c);
};
const noPow = c => G.wager?.k === 'nopow' && CARDS[c.id].y === 'P', // you bet you could do without
  canPlay = c => C && !C.over && C.phase === 'you' && cost(c) != null && cost(c) <= C.energy && !noPow(c);
// A foe's HP and extra Strength: act, daily, depth, and the stakes you raised. R: relics she holds against you
const sized = (d, hp, R = 0) => {
  let q = (has('t_big') ? 1.35 : 1) * (G.daily ? 1 : TOUGH[G.act]),
    st = Math.floor(R / 3);
  if (G.brute) {
    q *= 1.25;
    st++;
  }
  if (G.stake) {
    q *= STAKES[G.stake].hp;
    st += G.stake * (G.act ? 2 : 1);
  }
  /* deeper acts are tougher, to match decks with a build bonus */ if (G.daily) {
    q *= DAYQ[G.act][0];
    st += DAYQ[G.act][1];
  }
  if (d.elite && deep(2)) {
    q *= 1.2;
    st++;
  }
  if (d.boss && deep(5)) {
    q *= 1.1;
    st++;
  }
  return [Math.floor(hp * q), st];
};
// What a foe starts with, also when it climbs out of something, hatches or grows back mid-fight
const born = (d, R = 0) => {
  const [, st] = sized(d, 0, R);
  return { ...d.st, ...(R ? { grudge: R } : {}), ...(st ? { str: st + (d.st?.str || 0) } : {}) };
};
function startCombat() {
  const n = G.enc.length;
  C = {
    sets: setsFor().filter(k => setCount(k) >= 3),
    crew: [],
    gid: 0,
    lost: 0,
    fed: 0,
    owe: 0,
    due: 0,
    turn: 0,
    energy: 0,
    press: 0,
    tide: 'flow',
    slack: 0,
    atk: 0,
    p: { block: 0, st: {} },
    en: G.enc.map((id, k) => {
      const d = FOES[id],
        R = d.greed ? G.relics.length : 0,
        [hp] = sized(d, ri(...d.hp) + R * 3, R);
      return {
        uid: k,
        id,
        hp,
        max: hp,
        block: 0,
        st: born(d, R),
        i:
          d.boss || (d.elite && n === 1) || id === 'cannon' || d.first
            ? 0
            : n > 1
              ? (k + ri(0, 1)) % d.m.length
              : ri(0, 1) % d.m.length,
        ph: 0,
      };
    }),
    draw: shuffle(G.deck.map(c => ({ ...c }))),
    hand: [],
    disc: [],
    exh: [],
    phase: 'you',
    over: null,
  };
  for (const e of C.en) {
    if (e.st.bone) e.block = e.st.bone * 4;
    if (e.st.knit && C.en.filter(o => o.id === e.id).length < 2) e.st.knit = 0; // nobody to sing with
  }
  if (G.cornered && G.hunt) {
    const e = C.en[0];
    e.hp = Math.ceil(e.max * 0.8);
    e.i = 1;
    if (G.hunt.gold) e.st.purse = G.hunt.gold;
    if (G.hunt.relic) {
      if (!G.relics.includes(G.hunt.relic)) G.relics.push(G.hunt.relic);
      C.gone = G.hunt.relic;
      e.st.swag = 1;
    }
  }
  if (G.chase) C.p.st.chase = G.chase;
  if (G.rule && G.kind === 'fight') C.p.st[G.rule] = G.rule === 'bones' ? 3 : 1;
  if (deep(1)) C.p.st.air = 10;
  if (deep(4))
    shuffle(C.draw.filter(c => CARDS[c.id].cost != null))
      .slice(0, 2)
      .forEach(c => (c.aff = 'barn'));
  if (G.gold >= 400) UI.feat('hoard');
  for (const c of C.draw.filter(c => p2(c, 'eager')).slice(0, 5)) {
    C.draw.splice(C.draw.indexOf(c), 1);
    C.draw.push(c);
  }
  fire('start');
  startTurn();
}
function startTurn() {
  C.turn++;
  if (C.turn > 1 && !ps('iron') && !ps('harbor')) C.p.block = 0;
  C.p.st.harbor = 0;
  C.phase = 'you';
  C.slack = 0;
  C.atk = 0;
  C.n = 0;
  C.prev = C.now = null;
  C.big = 0;
  C.step = null;
  C.vented = 0;
  C.tides = 0;
  C.p.st.cover = 0;
  for (const e of C.en) {
    // what is counted turn by turn starts again
    e.took = e.hits = 0;
    for (const k of ['soak', 'stitch', 'hose']) if (FOES[e.id].st?.[k]) e.st[k] = FOES[e.id].st[k];
  }
  if (C.turn > 1 && C.p.st.air) {
    C.p.st.air--;
    if (!C.p.st.air) {
      C.p.st.noair = 1;
      UI.note('Your air has run out');
    }
  }
  if (C.turn === 2 && following()) arrive();
  C.energy = (G.wager?.k === 'less' ? 2 : 3) + mine().reduce((s, r) => s + (RELICS[r].e || 0), 0) + (C.bonusE || 0);
  C.bonusE = 0;
  if (G.char === 'salt') {
    if (ps('neap')) C.p.st.neap = 0;
    else X.turnTide();
  }
  fire('turn');
  if (C.over) return;
  const fed = C.fed;
  C.fed = 0;
  X.draw(
    5 +
      fed +
      (has('t_hand') ? 3 : 0) +
      (has('bath') && G.deck.length <= 15 ? 1 : 0) +
      ps('songs') +
      (has('hollow') ? 1 : 0) -
      (has('cement') ? 1 : 0) +
      (C.turn === 1 && has('whistle') ? 2 : 0),
  );
  check();
}
const check = () => {
  // what followed you leaves with the last of the others
  if (!C.over && alive().length && alive().every(e => FOES[e.id].part)) {
    for (const e of alive()) {
      e.hp = 0;
      e.st = {};
      UI.fx('flee', e);
    }
  }
  if (!C.over && !alive().length) C.over = 'win';
  return C.over;
};
async function playCard(c, t) {
  if (!canPlay(c)) return false;
  const d = CARDS[c.id];
  if (d.t && (!t || t.hp <= 0)) t = alive()[0];
  C.energy -= cost(c);
  C.n = (C.n || 0) + 1;
  C.hand.splice(C.hand.indexOf(c), 1);
  c.free = 0;
  C.phase = 'busy';
  UI.fx('play', c, t);
  if (c.aff === 'stung') X.lose(2);
  if (ps('netted') && C.n > 4) X.lose(3);
  const step = d.y === 'A' ? 'A' : 'B';
  if (ps('dance') && C.step === step) X.lose(4);
  C.step = step;
  if (c.ench === 'blood') X.lose(2);
  c.aff = null;
  if (!C.over) {
    C.cur = c;
    C.now = {};
    if (d.y === 'A') C.atk++;
    if (c.ench === 'swift' && !c.sw) {
      c.sw = 1;
      X.draw(1);
    }
    await d.do(X, vals(c), t);
    if (p2(c, 'quick') && !C.over) X.draw(1);
    C.cur = null;
    if (d.y === 'A') C.whet = 1;
    fire('played', c);
    C.prev = C.now;
    C.now = null;
    for (const e of alive()) {
      if (FOES[e.id].wary) e.st.closed = d.y === 'A' ? 1 : 0;
      if (e.st.keeps) e.st.count = (e.st.count || 0) + 1;
    }
  }
  C.fin = null;
  if (d.y !== 'P') {
    if (kw(c, 'exhaust')) exhaust(c);
    else {
      C.disc.push(c);
      C.fin = c.uid;
    }
  }
  C.phase = 'you';
  check();
  return true;
}
async function usePotion(i, t) {
  const p = POTIONS[G.potions[i]];
  if (!p || !((C && !C.over && C.phase === 'you') || ((!C || C.over) && p.any))) return false;
  G.potions[i] = null;
  if (p.t && !t) t = alive()[0];
  p.do(X, t);
  if (C) {
    for (const r of mine()) RELICS[r].vial?.();
    check();
  }
  return true;
}
async function endTurn() {
  if (C.phase !== 'you' || C.over) return;
  C.phase = 'foe';
  fire('end');
  const over = C.press - limit();
  if (over > 0) {
    UI.note('The suit cracks');
    if (ps('shard')) X.rawAll(over * ps('shard'));
    if (check()) return;
    X.lose(over);
  }
  if (C.owe && !--C.due) {
    await collect();
    if (C.over) return;
  }
  if (C.fin != null && alive().some(e => e.st.eats)) {
    const c = C.disc.find(c => c.uid === C.fin);
    if (c) {
      C.disc.splice(C.disc.indexOf(c), 1);
      UI.note(`It eats your ${CARDS[c.id].n}`);
      exhaust(c);
    }
  }
  C.fin = null;
  if (ps('acid')) {
    X.lose(ps('acid'));
    C.p.st.acid += 2;
    if (C.over) return;
  }
  for (const c of C.hand) if (c.id === 'leech' || c.id === 'gold') X.lose(2);
  for (const c of C.hand)
    if (c.id === 'seed') {
      const s = C.en.find(e => FOES[e.id].vine && e.hp <= 0 && !e.fresh),
        f = alive().find(e => FOES[e.id].heart);
      if (s) regrow(s);
      else if (f) {
        const n = Math.min(10, f.max - f.hp);
        f.hp += n;
        UI.fx('heal', f, n);
      }
    }
  if (check()) return;
  if (C.crew.length) {
    await X.crewAct();
    if (check()) return;
  }
  if (ps('bones') && !--C.p.st.bones) {
    C.p.st.bones = 3;
    UI.note('Bones fall');
    X.rawAll(FALL);
    if (check()) return;
    hurtMe(FALL);
    if (C.over) return;
  }
  const keep = [];
  for (const c of C.hand) {
    c.free = 0;
    if (kw(c, 'ethereal')) exhaust(c);
    else if (kw(c, 'retain')) {
      if (CARDS[c.id].held) c.g = (c.g || 0) + CARDS[c.id].held;
      keep.push(c);
    } else C.disc.push(c);
  }
  C.hand = keep;
  for (const k of ['weak', 'frail']) if (C.p.st[k]) C.p.st[k]--;
  C.p.st.netted = C.p.st.dance = 0;
  for (const e of C.en)
    if (e.hp <= 0 && FOES[e.id].twin && alive().some(x => FOES[x.id].twin && !x.fresh)) {
      e.hp = Math.ceil(e.max / 2);
      e.block = 0;
      e.st = born(FOES[e.id]);
      e.fresh = 1;
      UI.fx('relight', e);
    }
  // back on its feet, if another of its kind is still standing
  for (const e of C.en) {
    const a = FOES[e.id].again;
    if (!a || e.hp > 0) continue;
    if (!alive().some(o => o.id === e.id && !o.fresh)) continue;
    e.wait = (e.wait ?? a) - 1;
    if (e.wait > 0) continue;
    delete e.wait;
    e.hp = Math.ceil(e.max / 2);
    e.block = 0;
    e.st = born(FOES[e.id]);
    e.fresh = 1;
    UI.fx('relight', e);
  }
  const hadV = ps('vuln');
  UI.fx('foes');
  UI.fx('sync');
  await UI.beat(1);
  for (const e of alive()) {
    // all at once, so Block given to a friend lasts
    if (e.block && e.st.tight) X.st(e, 'str', 2);
    if (!e.st.mortar) e.block = 0;
  }
  for (const e of [...C.en]) {
    if (e.hp <= 0) continue;
    if (e.st.brine) {
      UI.src = 'brine';
      hurtFoe(e, e.st.brine, true);
      UI.src = '';
      if (!ps('choir')) e.st.brine--;
      UI.fx('sync');
      await UI.beat(0.8);
      if (check()) return;
      if (e.hp <= 0) continue;
    }
    if (e.fresh) {
      e.fresh = 0;
      continue;
    }
    e.acted = C.turn;
    await foeAct(e);
    if (!alive().length) break;
    UI.fx('sync');
    await UI.beat(1);
    if (C.over) return;
  }
  if (check()) return;
  for (const e of C.en) e.fresh = 0; // anyone who turned up during the enemies' turn is ready for the next one
  if (hadV) C.p.st.vuln--;
  if (ps('brittle')) C.p.st.brittle--;
  for (const e of alive()) {
    e.paid = 0;
    for (const k of ['weak', 'vuln', 'frail']) if (e.st[k]) e.st[k]--;
    const d = FOES[e.id];
    e.st.dazed = 0;
    if (e.st.lit && d.m[e.i].d) e.st.lit = 0;
    if (d.leaks && e.st.purse) e.st.purse = Math.max(0, e.st.purse - d.leaks);
    if (e.st.egg && !--e.st.egg) {
      const n = FOES[d.hatch];
      e.id = d.hatch;
      e.hp = e.max = sized(n, ri(...n.hp))[0];
      e.st = { ...born(n), ...(e.st.brine ? { brine: e.st.brine } : {}) };
      e.i = 0;
      UI.fx('change', e);
      continue;
    }
    if (e.late) {
      e.late = 0;
      continue;
    }
    if (e.ph && e.st.grief) e.st.grief = 0;
    if (e.st.asleep && !--e.st.asleep) {
      wake(e);
      continue;
    }
    if (d.m2 && !e.ph && !d.ex && !d.gulp && !d.sleeps && e.hp <= e.max / 2) {
      e.ph = 1;
      e.i = 0;
      if (d.boss) UI.fx('rage', e);
      else UI.note(d.n + ' changes');
    } else e.i = (e.i + 1) % (e.ph ? d.m2 : d.m).length;
  }
  if (ps('chase') && !--C.p.st.chase) {
    C.fled = 1;
    C.over = 'win';
    for (const e of alive()) UI.fx('flee', e);
    return;
  }
  startTurn();
}
function regrow(o) {
  o.hp = o.max;
  o.block = 0;
  o.st = born(FOES[o.id]);
  o.fresh = 1;
  UI.fx('relight', o);
}
function filch(e, n) {
  n = Math.min(n, G.gold);
  if (!n) return;
  G.gold -= n;
  e.st.purse = (e.st.purse || 0) + n;
  UI.fx('steal', e, `${n} pearls`);
}
async function foeAct(e) {
  const m = foeMove(e);
  if (e.st.stitch && e.took) {
    const n = Math.min(e.took, e.max - e.hp);
    e.hp += n;
    UI.fx('heal', e, n);
  }
  UI.fx('act', e, m);
  if (giftNow(e)) {
    UI.note('He plays your card');
    hurtMe(calcHit(e, null, e.st.gifta));
    e.st.gifta = 0;
    if (C.over) return;
  }
  if (e.st.giftb && e.giftT < C.turn) {
    e.block += e.st.giftb;
    UI.fx('block', e, e.st.giftb);
    e.st.giftb = 0;
  }
  if (m.row) {
    const o = alive().find(o => o.id === FOES[e.id].ex);
    if (o) {
      let n = m.row + (e.st.str || 0);
      if (e.st.weak) n *= 0.75;
      if (o.st.vuln) n *= 1.5;
      hurtFoe(o, Math.floor(n));
      if (e.hp <= 0) return;
    }
  }
  if (m.d)
    for (let i = 0; i < (m.x || 1); i++) {
      if (ps('cover') && C.crew.length) {
        C.p.st.cover--;
        UI.note('A ghost takes it for you');
        X.drop(C.crew[0]);
        if (check()) return;
        if (e.hp <= 0) return;
        continue;
      }
      hurtMe(calcHit(e, null, m.d));
      if (ps('spite')) X.st(e, 'brine', ps('spite'));
      if (C.over) return;
      if (m.x) await UI.beat(0.35);
    }
  if (m.wall) e.block = 0;
  if (m.boom) {
    e.hp = 0;
    e.st = {};
    UI.fx('die', e);
    check();
    return;
  }
  if (m.d && e.st.count) e.st.count = 0;
  if (m.swallow) return swallowed(e);
  if (m.b) {
    e.block += m.b;
    UI.fx('block', e, m.b);
  }
  if (e.st.bone && !m.self?.bone) {
    e.block += e.st.bone * 4;
    UI.fx('block', e, e.st.bone * 4);
  }
  if (m.guard)
    for (const o of alive()) {
      o.block += m.guard;
      UI.fx('block', o, m.guard);
    }
  if (m.mend)
    for (const o of alive()) {
      const n = Math.min(m.mend, o.max - o.hp);
      o.hp += n;
      UI.fx('heal', o, n);
    }
  if (m.snatch) {
    const l = G.relics.filter(r => 'curf'.includes(RELICS[r].r) && !RELICS[r].get);
    if (l.length && !C.gone) {
      C.gone = one(l);
      e.st.swag = 1;
      UI.fx('steal', e, `your ${RELICS[C.gone].n}`);
    } else filch(e, 40);
  }
  if (m.filch) filch(e, m.filch);
  if (m.flee) {
    if (e.st.swag) UI.note(`It got away with your ${RELICS[C.gone].n}`);
    else if (e.st.purse) UI.note(`It got away with ${e.st.purse} pearls`);
    getAway(e);
    e.hp = 0;
    e.st = {};
    UI.fx('flee', e);
    check();
    return;
  }
  if (m.grow) {
    let n = m.grow;
    for (const o of C.en)
      if (n && o.id === 'stalk' && o.hp <= 0) {
        n--;
        regrow(o);
      }
  }
  if (m.h) {
    e.hp = Math.min(e.max, e.hp + m.h);
    UI.fx('heal', e, m.h);
  }
  for (const k in m.st || {}) X.me(k, m.st[k]);
  for (const k in m.self || {}) X.st(e, k, m.self[k]);
  if (m.self?.bone) {
    e.block += e.st.bone * 4;
    UI.fx('block', e, e.st.bone * 4);
  }
  for (const k in m.all || {}) X.all(k, m.all[k]);
  if (m.add) for (let i = 0; i < m.add[1]; i++) C.disc.push(make(m.add[0]));
  if (m.steal) {
    const rk = { basic: 0, c: 1, u: 2, r: 3 },
      l = shuffle([...C.draw, ...C.disc].filter(c => rk[CARDS[c.id].r] != null))
        .sort((a, b) => rk[CARDS[b.id].r] - rk[CARDS[a.id].r])
        .slice(0, m.steal);
    for (const c of l) {
      for (const p of [C.draw, C.disc]) if (p.includes(c)) p.splice(p.indexOf(c), 1);
      (e.loot = e.loot || []).push(c);
      e.st.loot = e.loot.length;
      UI.fx('steal', e, CARDS[c.id].n);
    }
  }
  if (m.aff) {
    const l = shuffle(
      [...C.draw, ...C.disc].filter(c => !c.aff && CARDS[c.id].cost != null && CARDS[c.id].y !== 'X'),
    ).slice(0, m.aff[1]);
    l.forEach(c => {
      c.aff = m.aff[0];
      if (c.aff === 'mis') c.cst = ri(0, 3);
    });
    UI.fx('aff', 'p', m.aff);
  }
}
// Quest cards count something, then open. Returns what to say.
function quests(on) {
  const say = [];
  for (const c of [...G.deck]) {
    const q = CARDS[c.id].quest;
    if (!q || !on.includes(q.on)) continue;
    c.q = (c.q || 0) + 1;
    if (c.q < q.n) continue;
    G.deck.splice(G.deck.indexOf(c), 1);
    say.push(q.done());
  }
  return say;
}
function finishCombat() {
  // call after C.over==='win'
  fire('win');
  const k = G.kind,
    fled = C.fled,
    bled = C.bled,
    rw = {
      gold: Math.floor(
        (k === 'boss' ? ri(85, 100) : k === 'elite' ? ri(32, 42) : ri(14, 22)) *
          (has('purse') ? 1.25 : 1) *
          STAKES[G.stake || 0].gold,
      ),
      cards: G.daily ? null : rollCards(k, has('spy') ? 4 : 3),
      notes: [],
    };
  if (G.stake && rw.cards) {
    if (G.stake > 1 && !rw.cards.some(c => CARDS[c.id].r === 'r')) rw.cards[0] = make(one(pool('r')), 1);
    for (const c of G.stake > 1 ? rw.cards : rw.cards.slice(0, 1)) c.up = c.up || 1;
    rw.potion = G.stake > 1 ? randPotion() : null;
  }
  if (G.brute && rw.cards) rw.cards[0] = make(one(pool('r')), 1);
  if (G.daily && k !== 'boss' && G.deck.some(canUp)) rw.mend = 1;
  if (k === 'elite' && !fled) {
    G.elites = (G.elites || 0) + 1;
    if (!C.bled) UI.feat('clean');
  }
  if (k === 'boss') {
    G.bosses = (G.bosses || 0) + 1;
    if (!G.daily) {
      if (G.act === 0) UI.award('crab');
      if (G.act === 1) UI.award(outfitKey(G.char, 1));
      if (G.enc[0] === 'thirst' && !C.pays) UI.award('crown');
    }
  }
  if (C.pays >= 3) UI.feat('paid');
  if (G.enc[0] === 'thirst' && G.relics.length <= 8) UI.feat('light');
  if (has('vow')) rw.gold = 0;
  // a bargain after the first two bosses: take one of two, or neither
  if (k === 'boss' && !G.daily && G.act < ACTS.length - 1)
    rw.deal = shuffle(Object.keys(RELICS).filter(r => RELICS[r].r === 'b' && !G.relics.includes(r))).slice(0, 2);
  if (!rw.potion && rnd() < 0.4) rw.potion = randPotion();
  // the bet you made on yourself
  if (G.wager) {
    const w = G.wager;
    G.wager = null;
    if (w.k === 'clean' && bled) rw.notes.push(`You bled, so the bet is lost. ${w.n} pearls, gone.`);
    else {
      rw.gold += w.n * w.pay;
      rw.notes.push(`You win your bet: ${w.n * w.pay} pearls.`);
    }
  }
  // what follows you
  if (G.follow?.here) {
    if (G.follow.off) rw.notes.push('It let go of you for now. Whatever it is, you have only seen part of it.');
    G.follow = { v: G.follow.v || 0, n: G.follow.off ? 0 : 1 };
  } else if (foul() && k === 'fight') G.follow = { v: 0, ...G.follow, n: Math.min(FOLLOW, (G.follow?.n || 0) + 1) };
  if (G.enc[0] === 'mako')
    rw.notes.push(
      fled
        ? 'You come out the far side with it snapping at your boots. It does not fit through the gap. You check twice.'
        : 'It sinks past you, still swimming, out of habit.',
    );
  rw.notes.push(...quests(k === 'elite' && !fled ? ['win', 'elite'] : ['win'])); // first, since a quest may hand you a relic
  if (k === 'elite' && !fled) rw.relic = G.guard && !taken(G.guard) ? G.guard : randRelic();
  if (G.hunt && G.cornered) {
    rw.gold += 25;
    rw.notes.push('It gives everything back, and looks at you as if you were the thief.');
    G.hunt = null;
  }
  if (G.enc[0] === 'pockle') {
    pk().dead = 1;
    rw.notes.push(
      '"Good," says Mr. Pockle, from the floor. "Good. I would have charged you more." He means it. He is almost proud.',
    );
  }
  if (G.enc[0] === 'mort')
    rw.notes.push(
      'They sit side by side in the wreckage of the furniture, not speaking. After a while, one of them passes the other the lamp.',
    );
  if (G.enc[0] === 'gulp')
    rw.notes.push(
      'It sneezes. Out come a rowing boat, a man with a lamp, and the last nine years. He asks you who won the boat race.',
    );
  if (G.enc[0] === 'ferry') {
    const n = Math.min(G.max - G.hp, Math.floor(G.max * 0.4));
    G.hp += n;
    rw.notes.push(
      `He rows you the rest of the way. You sleep in the bottom of the boat and wake ${n ? `with ${n} HP back` : 'rested'}. "She is expecting you," he says. "She is expecting everybody."`,
    );
  }
  if (G.enc[0] === 'forest')
    rw.notes.push('The stalks lean apart, all at once, and there is the bottom. It was a door. It was always a door.');
  if (G.enc[0] === 'collect')
    rw.notes.push(
      'He sits down among the pieces and starts sorting them again, smallest first. He does not look up as you go by.',
    );
  if (k === 'boss' && ['captain', 'coat'].includes(G.enc[0])) {
    rw.notes.push(
      G.char === 'cap'
        ? 'The coat folds itself, lies down on the deck, and lets you go. You do not put it back on.'
        : 'Captain Fathom lowers his sword. "Ninety years I have guarded her door," he says. "If you get back up, ask for me."',
    );
    if (UI.unlock?.('captain')) rw.notes.push('You can now play as the Drowned Captain.');
  }
  C = null;
  G.reward = rw;
  G.screen = 'reward';
}
function leaveReward() {
  if (G.reward?.cards && has('stubb')) growR('stubb');
  G.reward = null;
  if (G.kind === 'boss' && G.enc[0] !== 'ferry') {
    if (G.daily) {
      G.screen = 'won';
      return;
    }
    if (G.act === ACTS.length - 1) {
      if (G.deck.length <= 15) UI.feat('small');
      G.screen = 'won';
      return;
    }
    G.hp = deep(3) ? Math.min(G.max, G.hp + Math.floor(G.max * 0.6)) : G.max;
    startAct(G.act + 1);
  } else G.screen = 'map';
}
const restHeal = () => Math.floor(G.max * (deep(3) ? 0.25 : 0.35)) + (has('eel') ? 12 : 0);

const salvage = () =>
  Math.round(
    (G.floor * 8 + (G.elites || 0) * 25 + (G.bosses || 0) * 80 + (G.screen === 'won' ? 200 : 0)) *
      (1 + (G.depth || 0) * 0.1),
  );
// What you lose if you end the turn now. Walks through endTurn in the same order, without rolling dice:
// enemies your crew or powers might kill first are still counted, so the number may be too high but should not be too low.
function incoming() {
  const held = [C.p.st, ...alive().map(e => e.st)],
    me = (C.p.st = { ...C.p.st }),
    foes = alive();
  for (const e of foes) e.st = { ...e.st, ...(e.st.tight && e.block ? { str: (e.st.str || 0) + 2 } : {}) };
  let b = C.p.block,
    raw = 0,
    fall = 0,
    stop = 0,
    self = 0,
    net = 0,
    bub = !C.bub && has('bubble'),
    cov = Math.min(C.crew.length, ps('cover'));
  const hit = (n, pierce) => {
    const x = pierce ? 0 : Math.min(b, n);
    b -= x;
    if (pierce) self += n;
    else {
      raw += n;
      stop += x;
    }
    n -= x;
    if (n && bub) return ((bub = false), 0);
    net += n;
    return n;
  };
  try {
    // the end of your turn
    for (const r of mine()) {
      if (r === 'coat' && !b) b += 6;
      if (r === 'net') b += 2 * C.hand.length;
    }
    if (ps('flood') && X.flow()) b += ps('flood');
    if (inSet('deep') && C.press >= 10) b += 7;
    const over = C.press - limit();
    if (over > 0) hit(over, true);
    const due = C.owe && C.due === 1,
      hold = ps('house') && due ? foes.filter(e => e.hp + (e.st.getup || 0) > C.owe) : foes; // who is left after the house wins
    if (!hold.length) return { raw, fall, stop, self, net };
    if (due) {
      hit(C.owe, true);
      if (inSet('clean')) b += 8;
    }
    const burn = has('whale') ? 4 : 0;
    if (burn && C.fin != null && foes.some(e => e.st.eats) && C.disc.some(c => c.uid === C.fin)) b += burn;
    if (ps('acid')) hit(ps('acid'), true);
    for (const c of C.hand) if (c.id === 'leech' || c.id === 'gold') hit(2, true);
    for (const g of C.crew)
      if (g.j === 'bos') b += jobVal(g) * (ps('twice') ? 2 : 1) * (ps('mate') && g === C.crew[0] ? 3 : 1);
    if (ps('bones') === 1) hit((fall = FALL));
    b += burn * C.hand.filter(c => kw(c, 'ethereal')).length;
    // then each of them in turn, with whatever the ones before did to you or for them
    const gone = new Set(),
      fed = new Map(); // healed by a friend, so Brine may no longer finish it
    const seeds = C.hand.filter(c => c.id === 'seed').length;
    for (const e of hold) if (FOES[e.id].heart) fed.set(e, 10 * seeds);
    for (const e of hold) {
      const kill = Math.min(e.max, e.hp + (fed.get(e) || 0)) + (e.st.getup ? e.st.getup : 0); // one that gets back up still hits you
      if (gone.has(e) || e.fresh || (e.st.brine || 0) >= kill) continue;
      const m = foeMove(e);
      if (giftNow(e)) hit(calcHit(e, null, e.st.gifta));
      const o = m.row && hold.find(o => o.id === FOES[e.id].ex);
      if (o && Math.floor((m.row + (e.st.str || 0)) * (e.st.weak ? 0.75 : 1) * (o.st.vuln ? 1.5 : 1)) >= o.hp)
        gone.add(o);
      if (m.d)
        for (let i = 0; i < (m.x || 1); i++) {
          if (cov) {
            cov--;
            if (has('call')) b += 4;
            continue;
          }
          if (hit(calcHit(e, null, m.d)) && ps('brittle') && FOES[e.id].m.some(m => m.st?.brittle))
            e.st.bone = (e.st.bone || 0) + 1;
        }
      if (m.mend) for (const x of hold) fed.set(x, (fed.get(x) || 0) + m.mend);
      for (const k in m.st || {}) me[k] = (me[k] || 0) + m.st[k];
      for (const k in m.all || {}) for (const x of hold) x.st[k] = (x.st[k] || 0) + m.all[k];
    }
  } finally {
    C.p.st = held[0];
    foes.forEach((e, i) => (e.st = held[i + 1]));
  }
  return { raw, fall, stop, self, net };
}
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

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

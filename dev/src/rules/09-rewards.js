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

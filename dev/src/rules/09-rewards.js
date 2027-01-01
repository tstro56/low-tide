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
  if (G.daily && k !== 'boss' && G.deck.some(canUp)) rw.mend = 1;
  if (k === 'elite') {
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
  if (k === 'elite') rw.relic = G.guard && !has(G.guard) ? G.guard : randRelic();
  rw.notes.push(...quests(k === 'elite' ? ['win', 'elite'] : ['win']));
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
function incoming() {
  let raw = 0,
    cov = C.crew.length ? ps('cover') : 0,
    b = C.p.block + C.crew.filter(g => g.j === 'bos').reduce((a, g) => a + jobVal(g), 0) * (ps('twice') ? 2 : 1);
  if (!C.p.block && has('coat')) b += 6;
  if (inSet('deep') && C.press >= 10) b += 7;
  if (has('net')) b += 2 * C.hand.length;
  for (const e of alive()) {
    if ((e.st.brine || 0) >= e.hp) continue;
    const m = foeMove(e);
    if (m.d)
      for (let i = 0; i < (m.x || 1); i++) {
        if (cov) {
          cov--;
          continue;
        }
        raw += calcHit(e, null, m.d);
      }
    if (giftNow(e)) raw += calcHit(e, null, e.st.gifta);
  }
  const fall = ps('bones') === 1 ? FALL : 0;
  raw += fall;
  const self =
    Math.max(0, C.press - limit()) +
    (C.owe && C.due === 1 ? C.owe : 0) +
    ps('acid') +
    2 * C.hand.filter(c => c.id === 'leech' || c.id === 'gold').length;
  return { raw, fall, stop: Math.min(raw, b), self, net: Math.max(0, raw - b) + self };
}

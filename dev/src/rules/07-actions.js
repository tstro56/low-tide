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

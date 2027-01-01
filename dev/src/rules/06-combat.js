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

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

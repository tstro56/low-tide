/* ---------- combat ---------- */
// The Duchess: every relic is a grudge, and pearls make her skip her worst attack. The price doubles each time.
const payPrice = () => (G.pk?.word ? 15 : 40) * 2 ** (C.pays || 0),
  wantsPay = () => alive().find(e => foeMove(e).worst && !e.paid) || null;
function payFoe() {
  const e = C && C.phase === 'you' && !C.over && wantsPay(),
    n = e && payPrice();
  if (!e || G.gold < n) return false;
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
  if (src === 'p') {
    d += ps('str');
    if (card?.ench === 'barbed') d += 4;
    if (card && !C.whet && has('whet')) d += 8;
    if (ps('weak')) d *= 0.75;
    if (card?.ench === 'blood') d *= 1.5;
    if (t?.st.vuln) d *= 1.5;
  }
  if (src === 'p' && card) {
    if (inSet('allin') && C.owe >= 20) d += 4;
    if (inSet('side') && X.ebb()) d += 3;
    if (has('bolts') && C.press >= 10) d += 2;
    if (!C.crew.length)
      d += (has('chair') ? 3 : 0) + (ps('table') && C.atk <= (C.cur ? 1 : 0) && CARDS[card.id].y === 'A' ? 6 : 0);
    if (has('lampw') && X.ebb() && CARDS[card.id].y === 'A' && C.atk <= (C.cur ? 1 : 0)) d += 3;
    if (has('pteeth')) d += Math.floor(G.gold / 100);
    if (has('glassh') && CARDS[card.id].y === 'A') d *= 1.4;
    if (!C.whet && has('lastr')) d *= 2;
  } else if (src === 'crew') {
    if (t?.st.vuln) d *= 1.5;
  } else if (src !== 'p') {
    d += (src.st.str || 0) + (src.st.bone || 0);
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
  if (e.paid) return d.pay;
  const m = (e.ph ? d.m2 : d.m)[e.i];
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
        st: {},
        i: k % FOES[id].m.length,
        ph: 0,
        fresh: C.phase === 'foe' ? 1 : 0,
      };
    });
    C.en.splice(C.en.indexOf(e), 1, ...l);
    UI.fx('spill', e, l);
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
  if (e.id === 'snuff') for (const c of [...C.draw, ...C.disc, ...C.hand]) if (c.aff === 'dark') c.aff = null;
};
function hurtFoe(e, n, pierce) {
  if (e.hp <= 0) return;
  if (!pierce && ((e.st.closed && UI.src === 'card') || (e.st.shell && n < 10))) {
    UI.fx('blocked', e, 1);
    return;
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
  e.hp = Math.max(0, e.hp - n);
  if (UI.src === 'card' && n + b >= 100) UI.feat('hit');
  UI.fx(n ? 'hit' : 'blocked', e, n || b);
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
    fire('kill', e);
  }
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

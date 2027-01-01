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

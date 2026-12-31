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

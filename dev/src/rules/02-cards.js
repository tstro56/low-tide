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

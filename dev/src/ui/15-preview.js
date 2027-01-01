// Try a card on a copy of the fight, with the screen switched off, to see what it would do
let pv = null,
  pvN = 0;
async function trial(c, t) {
  const g = G,
    k = C,
    keep = { ...UI },
    i = C.hand.indexOf(c),
    ti = t ? t.uid : -1;
  G = JSON.parse(JSON.stringify(g));
  C = JSON.parse(JSON.stringify(k));
  Object.assign(UI, {
    fx() {},
    note() {},
    feat() {},
    unlock() {},
    beat: async () => {},
    pick: async () => [],
    ghost: async () => null,
    fork: async () => 1,
  });
  let r = null;
  try {
    await playCard(C.hand[i], ti < 0 ? null : C.en.find(e => e.uid === ti));
    if (G.rng === g.rng)
      r = {
        en: Object.fromEntries(k.en.map(o => [o.uid, C.en.find(e => e.uid === o.uid)?.hp ?? 0])),
        bl: C.p.block - k.p.block,
      };
  } catch {}
  G = g;
  C = k;
  Object.assign(UI, keep);
  return r;
}
async function preview() {
  const id = ++pvN;
  pv = null;
  paintPv();
  await 0; // trial() swaps the whole fight for a copy, so let whoever called us finish first
  if (id !== pvN || !C || !sel || busy || !canPlay(sel) || sel.aff === 'dark' || !CARDS[sel.id]) return;
  const c = sel,
    o = {};
  if (CARDS[c.id].t) {
    for (const t of alive()) {
      const r = await trial(c, t);
      if (id !== pvN) return;
      if (r)
        for (const e of alive()) {
          const h = r.en[e.uid];
          if (e === t || (h < (o[e.uid] ?? e.hp) && !CARDS[c.id].t)) o[e.uid] = h;
        }
    }
  } else {
    const r = await trial(c, null);
    if (id !== pvN) return;
    if (r) for (const e of alive()) o[e.uid] = r.en[e.uid];
  }
  if (sel === c && !busy) {
    pv = o;
    paintPv();
  }
}
function paintPv() {
  for (const e of C?.en || []) {
    const h = uel(e)?.querySelector('.hp');
    if (!h) continue;
    h.querySelector('.pv')?.remove();
    uel(e).querySelector('.pvb')?.remove();
    const n = pv?.[e.uid],
      t = h.querySelector(':scope>span');
    if (e.hp <= 0 || !t) continue;
    h.classList.toggle('kill', n === 0);
    if (n == null || n === e.hp) {
      t.textContent = `${e.hp}/${e.max}`;
      continue;
    }
    t.textContent = n ? `${e.hp} → ${n}` : 'Dies';
    h.insertAdjacentHTML(
      'beforeend',
      `<em class="pv" style="left:${(n / e.max) * 100}%;width:${((e.hp - n) / e.max) * 100}%"></em>`,
    );
    uel(e)
      .querySelector('.pic')
      .insertAdjacentHTML('beforeend', `<span class="pvb ${n ? '' : 'k'}">${n ? '−' + (e.hp - n) : 'Dies'}</span>`);
  }
}
// Undo: allowed as long as the card drew nothing and rolled no dice
const past = [];
const snap = () => JSON.stringify({ G, C });
const mark = (before, rng, draw) => {
  if (C && !C.over && G.rng === rng && C.draw.length === draw) past.push(before);
  else past.length = 0;
};
function undo() {
  if (busy || !C || !past.length) return;
  const x = JSON.parse(past.pop());
  G = x.G;
  C = x.C;
  sel = pot = null;
  wasHp.clear();
  for (const e of C.en) {
    const el = uel(e);
    el?.classList.remove('dying', 'dead');
  }
  AU.sfx('tide');
  sync();
}

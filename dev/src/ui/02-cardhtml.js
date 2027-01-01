/* ---------- card html ---------- */
const num = (n, b) => `<span class="${n > b ? 'up' : n < b ? 'dn' : ''}">${n}</span>`;
function text(c, t) {
  const d = CARDS[c.id],
    v = vals(c),
    live = C && !C.over;
  let s = d.x.replace(/\{(\w+)\}/g, (_, k) =>
    k === 'd'
      ? num(live ? calcHit('p', t, v.d, c) : v.d + (c.ench === 'barbed' ? 4 : 0), v.d)
      : k === 'b'
        ? num(live ? calcBlock(v.b, c) : v.b + (c.ench === 'tarred' ? 4 : 0), v.b)
        : v[k],
  );
  s = s.replace(kwRe, '<b>$1</b>');
  for (const k of ['Retain', 'Exhaust', 'Ethereal']) if (kw(c, k.toLowerCase())) s += ` <b>${k}.</b>`;
  if (p2(c, 'quick')) s += ' <span class="up">Draw 1.</span>';
  if (p2(c, 'eager')) s += ' <b>Eager.</b>';
  if (live && d.vent && v.m != null && C.press) {
    const n = v.m * burst(C.press);
    s += ` <span class="up">Now ${v.d != null ? calcHit('p', t, v.d + n, c) : calcBlock(v.b + n, c)}.</span>`;
  }
  return s;
}
function card(c, { tag = 'button', cls = '', attr = '', t } = {}) {
  if (c.aff === 'dark' && C)
    return `<${tag} class="card dk ${cls}" data-uid="${c.uid}" ${attr} data-tip="In the Dark|${AFFLICT.dark.d.replace(/"/g, '')}" aria-label="A card you can't see">${backPic('bk')}<span class="co">${cost(c)}</span><span class="tag bad">In the Dark</span></${tag}>`;
  const d = CARDS[c.id],
    k = cost(c),
    b = c.up === 1 && d.u.cost != null ? d.u.cost : d.cost;
  const tx = text(c, t),
    len = tx.replace(/<[^>]+>/g, '').length,
    q = d.quest,
    face = k != null ? k : q ? `${c.q || 0}/${q.n}` : '×';
  return `<${tag} class="card ${d.y} ${c.up ? 'up' : ''} ${cls}" data-uid="${c.uid}" ${attr} ${/data-(pk|fz)/.test(attr) ? '' : cardTip(c, /^h /.test(cls))} aria-label="${d.n}${c.up ? ' upgraded' : ''}">${img('c_' + c.id, 'ar')}${img('frame_' + FRAME[d.y], 'fr')}${'ur'.includes(d.r) ? img('gem_' + d.r, 'gm') : ''}<span class="co ${k == null ? 'na' : k < b ? 'less' : k > b ? 'more' : ''}">${face}</span><span class="nm ${d.n.length > 13 ? 'sm' : ''}">${d.n}${c.up ? '+' : ''}</span><span class="tx ${len > 86 ? 'xs' : len > 58 ? 'sm' : ''}"><span>${tx}</span></span>${c.ench ? `<span class="tag">${ENCHANTS[c.ench].n}</span>` : ''}${c.aff ? `<span class="tag bad">${AFFLICT[c.aff].n}</span>` : ''}</${tag}>`;
}
const buildOf = c => {
  const k = SETOF[c.id];
  if (!k || !G || CARDS[c.id].c !== G.char) return [];
  const n = Math.min(3, setCount(k)),
    f = recipes().find(f => f[0] === c.id || f[1] === c.id),
    o = f && (f[0] === c.id ? f[1] : f[0]);
  return [
    [`Build: ${SETS[k].n}`, `${n >= 3 ? `Bonus active: ${SETS[k].d}` : `You have ${n} of 3. Bonus: ${SETS[k].d}`}`],
    ...(f ? [['Fuses', `With ${CARDS[o].n}, into ${CARDS[f[2]].n}.${owns(o) ? ' You have that card.' : ''}`]] : []),
  ];
};
// Short flag on an offered card when it finishes a build or a fusing pair
const flagOf = c => {
  const k = SETOF[c.id];
  if (!k || CARDS[c.id].c !== G.char || owns(c.id)) return '';
  if (recipes().some(f => (f[0] === c.id && owns(f[1])) || (f[1] === c.id && owns(f[0])))) return 'data-flag="Fuses"';
  return setCount(k) === 2 ? 'data-flag="Third card"' : '';
};
const explain = (c, plain) => {
  const set = [
    ...new Set(
      text(c)
        .replace(/<[^>]+>/g, '')
        .match(kwRe) || [],
    ),
  ].filter(k => k !== 'Block');
  return [
    ...(c.ench ? [[ENCHANTS[c.ench].n, ENCHANTS[c.ench].d]] : []),
    ...(c.aff ? [[AFFLICT[c.aff].n, AFFLICT[c.aff].d]] : []),
    ...set.map(k => [k, KEYWORDS[k]]),
    ...(plain ? [] : buildOf(c)),
  ];
};
// What an upgrade does, as plain text: "Deal 6 → 9 damage."
const change2 = c => {
  const k = path2(c.id),
    n = cost({ ...c, free: 0 });
  return k === 'light' ? `Costs ${n} → ${Math.max(0, n - 1)}.` : PATHS[k];
};
const change = c => {
  const d = CARDS[c.id],
    a = vals(c),
    b = { ...a, ...d.u },
    ex = k => ((k === 'd' && c.ench === 'barbed') || (k === 'b' && c.ench === 'tarred') ? 4 : 0);
  let s = d.x.replace(/\{(\w+)\}/g, (_, k) => (a[k] === b[k] ? a[k] + ex(k) : `${a[k] + ex(k)} → ${b[k] + ex(k)}`));
  if (d.u.cost != null) {
    const o = c.ench === 'buoyant' ? 1 : 0;
    s = `Costs ${Math.max(0, d.cost - o)} → ${Math.max(0, d.u.cost - o)}. ${s}`;
  }
  if (kw(c, 'exhaust') && !kw({ ...c, up: 1 }, 'exhaust')) s += ' No longer Exhausts.';
  return s;
};
UI.change = change;
// Explanations open as one short line per word. More shows the full text.
const brief = (n, d) => {
  const k = n.replace(/^Now: /, '').replace(/ \d+$/, '');
  return (
    SHORT[k] ||
    (n.startsWith('Now: ') || n.startsWith('Build') || n === 'Fuses' || DEFS[k] ? d.split(/(?<=[.!?])\s/)[0] : d)
  );
};
const esc = s => s.replace(/</g, '&lt;');
const gist = l => {
  const cut = l.length > 1 ? l.filter(x => x[0] !== 'When upgraded, pick one') : l,
    more = cut.length < l.length || l.some(([n, d]) => brief(n, d) !== d);
  return `<div class="gist">${l
    .map(x => {
      const b = brief(...x);
      return `<p class="${cut.includes(x) ? '' : 'xt'}"><b>${x[0]}</b> ${b === x[1] ? x[1] : `<span class="br">${b}</span><span class="fu">${x[1]}</span>`}</p>`;
    })
    .join('')}${more ? '<button class="more" type="button">More</button>' : ''}</div>`;
};
const tips = l => [...new Map(l.map(x => [x[0], x])).values()].map(x => x.join('|')).join('¦');
const cardTip = (c, inHand) => {
  const l = explain(c);
  if (!inHand && canUp(c)) l.push(['When upgraded, pick one', change(c) + ' Or: ' + change2(c)]);
  return l.length ? `data-tip="${tips(l).replace(/"/g, '&quot;')}"` : '';
};
// Explains every named effect, enchantment or special card mentioned in a description
const DEFS = { ...KEYWORDS };
delete DEFS.Block;
for (const x of Object.values({ ...ENCHANTS, ...AFFLICT })) DEFS[x.n] = x.d;
for (const c of Object.values(CARDS)) if (!c.c) DEFS[c.n] = c.x;
const defRe = new RegExp('\\b(' + Object.keys(DEFS).join('|') + ')s?\\b', 'g'),
  nested = new Set(Object.values(ENCHANTS).map(e => e.n));
const defs = s => [
  ...new Map(
    [...s.matchAll(defRe)]
      .flatMap(m => [[m[1], DEFS[m[1]]], ...(nested.has(m[1]) ? defs(DEFS[m[1]]) : [])])
      .map(x => [x[0], x]),
  ).values(),
];
const gloss = s =>
  s +
  defs(s)
    .map(([n, d]) => `<span class="gl"><em>${n}:</em> ${d}</span>`)
    .join('');
const defTip = (n, d) => `data-tip="${tips([[n, d], ...defs(d)]).replace(/"/g, '&quot;')}"`;
const tipAttr = (n, d) => `data-tip="${n}|${d.replace(/"/g, '&quot;')}"`;
const vial = id => img('v_' + id);
const emptyVial = img('v_ink', 'dim');

const codex = () =>
  showCards(
    CHARS[G.char].n + ': all cards',
    Object.keys(CARDS)
      .filter(k => CARDS[k].c === G.char && avail(CARDS[k]))
      .map((id, i) => ({ uid: -i - 1, id, up: 0 })),
  );
UI.unlock = k => {
  const l = store.get('lowtide.unlock') || [];
  if (l.includes(k)) return false;
  store.set('lowtide.unlock', [...l, k]);
  return true;
};
const prog = { sal: 0, lvl: 0, feats: [], losses: 0, ...store.get('lowtide.prog') },
  keep = () => store.set('lowtide.prog', prog);
// Is this open? k is a salvage level, a feat, or a diver's lk. Any sign of having earned a diver counts.
UI.open = k => {
  if (typeof k === 'number') return prog.lvl >= k;
  const c = Object.keys(CHARS).find(c => CHARS[c].lk === k);
  if (!c) return prog.feats.includes(k);
  return (
    (store.get('lowtide.unlock') || []).includes(k) ||
    !!store.get('lowtide.wins')?.length ||
    saved?.char === c ||
    (store.get('lowtide.log') || []).some(x => x.c === c && !x.day)
  );
};
const featRelic = k => Object.keys(RELICS).find(r => RELICS[r].lk === k);
UI.feat = k => {
  if (prog.feats.includes(k)) return;
  prog.feats.push(k);
  keep();
  AU.sfx('buff');
  UI.note(`Feat: ${FEATS[k].n}. You can now find ${RELICS[featRelic(k)].n}.`);
};
const found = n => [
  ...Object.keys(CARDS)
    .filter(k => CARDS[k].lk === n)
    .map(k => ['card', k]),
  ...Object.keys(RELICS)
    .filter(k => RELICS[k].lk === n)
    .map(k => ['relic', k]),
  ...Object.keys(POTIONS)
    .filter(k => POTIONS[k].lk === n)
    .map(k => ['vial', k]),
  ...Object.keys(EVENTS)
    .filter(k => EVENTS[k].lk === n)
    .map(k => ['event', k]),
];
const chip = ([t, k]) => {
  const d = { card: CARDS, relic: RELICS, vial: POTIONS, event: EVENTS }[t][k];
  return `<div class="opt auto"><i>${t === 'card' ? img('c_' + k, 'thumb') : t === 'vial' ? vial(k) : motif(d.i)}</i><span><b>${d.n}</b>${t === 'card' ? `A card for ${CHARS[d.c].n}.` : t === 'event' ? 'Something odd to run into.' : gloss(d.d)}</span></div>`;
};
const salBar = (from, to, need) =>
  `<div class="sal"><u style="--a:${from / need};--b:${to / need}"></u><span>${Math.round(to)}/${need}</span></div>`;
// Turn a finished run into salvage, once, and say what it opened
function bank() {
  if (G.bank) return G.bank;
  const n = salvage(),
    news = [];
  let a = prog.sal,
    lv = prog.lvl;
  prog.sal += n;
  while (prog.lvl < LEVELS.length && prog.sal >= LEVELS[prog.lvl]) {
    prog.sal -= LEVELS[prog.lvl];
    prog.lvl++;
    news.push(...found(prog.lvl));
  }
  if (prog.lvl >= LEVELS.length) prog.sal = 0;
  keep();
  return (G.bank = { n, from: lv === prog.lvl ? a : 0, news });
}
const bankHtml = b =>
  `<div class="bank"><p><b>+${b.n} salvage</b>${prog.lvl < LEVELS.length ? ` Level ${prog.lvl + 1} opens at ${LEVELS[prog.lvl]}.` : ' You have found everything down there.'}</p>${prog.lvl < LEVELS.length ? salBar(b.from, prog.sal, LEVELS[prog.lvl]) : ''}</div>${b.news.length ? `<h3>New in the sea from now on</h3><div class="row" style="gap:10px">${b.news.map(chip).join('')}</div>` : ''}`;
const locker = () =>
  overlay(
    'Salvage locker',
    `<div class="mid"><p class="lead">Every run brings up salvage, win or lose. The deeper you get, the more you bring. What it opens can turn up in any later run.</p>${prog.lvl < LEVELS.length ? salBar(0, prog.sal, LEVELS[prog.lvl]) : ''}
 ${LEVELS.map((x, i) => {
   const o = i < prog.lvl,
     l = found(i + 1);
   return o
     ? `<h3>Level ${i + 1}</h3><div class="row" style="gap:10px">${l.map(chip).join('')}</div>`
     : i === prog.lvl
       ? `<h3>Level ${i + 1}: next</h3><p class="lead">${l.length} new thing${l.length > 1 ? 's' : ''}: ${[
           ['card', 'card'],
           ['relic', 'relic'],
           ['vial', 'vial'],
           ['event', 'event'],
         ]
           .map(([t, w]) => {
             const n = l.filter(y => y[0] === t).length;
             return n ? `${n} ${w}${n > 1 ? 's' : ''}` : '';
           })
           .filter(Boolean)
           .join(', ')}.</p>`
       : '';
 }).join(
   '',
 )}${prog.lvl < LEVELS.length - 1 ? `<p class="lead">${LEVELS.length - prog.lvl - 1} more level${LEVELS.length - prog.lvl > 2 ? 's' : ''} below that.</p>` : ''}
 <h2>Feats</h2><p class="lead">Each one opens a strange relic.</p>${Object.keys(FEATS)
   .map(k => {
     const f = FEATS[k],
       o = prog.feats.includes(k),
       r = RELICS[featRelic(k)];
     return `<div class="opt ${o ? '' : 'shut'}"><i>${motif(r.i)}</i><span><b>${f.n}</b>${f.d}${o ? `<span class="gl"><em>${r.n}:</em> ${r.d}</span>` : ''}</span></div>`;
   })
   .join('')}</div>`,
  );
// A lost run counts toward Keep Practising, once
const countLoss = () => {
  if (G.bank || G.floor < 3) return;
  prog.losses++;
  if (prog.losses >= 3) UI.feat('lose');
};
// Starting a new dive over one you left: it is logged and pays its salvage, as if you had given it up
const leaveRun = () => {
  if (!saved) return;
  G = JSON.parse(JSON.stringify(saved));
  countLoss();
  logRun(false);
  const { n } = bank();
  G = saved = null;
  if (n) UI.note(`The dive you left brings up ${n} salvage`);
};
// Past dives, newest first. Each keeps its deck.
const logRun = won => {
  if (G.logged || G.tut) return;
  G.logged = 1;
  const l = store.get('lowtide.log') || [];
  l.unshift({
    t: Date.now(),
    c: G.char,
    kit: G.kit || 0,
    act: G.act,
    floor: G.floor,
    won,
    pl: G.place,
    by: won ? '' : G.fell || 'Gave up',
    k: G.kills,
    depth: G.depth || 0,
    day: G.daily?.n,
    sc: G.daily ? diveScore() : null,
    rel: G.relics,
    deck: G.deck.map(c => [c.id, c.up, c.ench]),
  });
  store.set('lowtide.log', l.slice(0, 40));
  prog.foes = (prog.foes || 0) + G.kills;
  keep();
  if (prog.foes >= 150) UI.award('octo');
  if (won) {
    if (G.daily) UI.award('duck');
    else awardWin(G.char, G.depth || 0);
  }
  if (G.daily) {
    const b = store.get('lowtide.best') || {};
    if (b.day !== G.daily.day || b.sc < diveScore()) store.set('lowtide.best', { day: G.daily.day, sc: diveScore() });
  }
};
const pastDives = () => {
  const l = store.get('lowtide.log') || [],
    w = l.filter(x => x.won && !x.day).length,
    n = l.filter(x => !x.day).length;
  overlay(
    'Past dives',
    `<div class="mid">${l.length ? `<p class="lead">${n} dive${n === 1 ? '' : 's'}, ${w} won${l.length > n ? `, and ${l.length - n} daily` : ''}. Tap one to see its deck.</p>${l.map((x, i) => `<button class="opt dive" data-lg="${i}"><i>${heroPic(x.c)}</i><span><b>${x.day ? `Daily: ${x.day}` : CHARS[x.c].n}</b>${x.won ? `<em class="w">Won</em>${x.depth ? ` at Depth ${x.depth}` : ''}` : `${placeOf(x.act, { place: x.pl }).n}, room ${x.floor}. ${x.by === 'Gave up' ? 'Gave up.' : `Lost to ${x.by}.`}`}${x.sc != null ? ` Score ${x.sc}.` : ''}<small>${new Date(x.t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}, ${x.k} foes beaten, ${x.rel.length} relics, ${x.deck.length} cards</small></span></button>`).join('')}` : '<p class="lead">Nothing here yet. Every dive you finish is kept here, with the deck you finished it with.</p>'}</div>`,
  );
};
// Sleeves and outfits: won once, worn whenever you like
const own = new Set(store.get('lowtide.own') || []),
  allWear = () => [
    ...SLEEVES.map(x => [x.id, x, 'sleeve']),
    ...Object.entries(OUTFITS).flatMap(([c, l]) => l.map(x => [x.id ? c + '_' + x.id : '', x, c])),
  ];
UI.award = k => {
  if (!k || own.has(k)) return;
  own.add(k);
  store.set('lowtide.own', [...own]);
  const w = allWear().find(x => x[0] === k);
  if (w) UI.note(`New ${w[2] === 'sleeve' ? 'card sleeve' : 'outfit'}: ${w[1].n}. Put it on in the Wardrobe.`);
};
const awardWin = (c, depth) => {
  UI.award(CHARS[c].sleeve);
  UI.award(outfitKey(c, 2));
  if (depth >= 1) UI.award(outfitKey(c, 3));
  if (depth >= 2) UI.award('charm');
};
const dress = () => {
  Object.assign(WEAR, opt.wear || {});
  for (const k in WEAR) if (WEAR[k] && !own.has(k === 'sleeve' ? WEAR[k] : k + '_' + WEAR[k])) WEAR[k] = '';
  document.documentElement.style.setProperty('--edge', (SLEEVES.find(x => x.id === WEAR.sleeve) || SLEEVES[0]).edge);
};
const wardrobe = () => {
  const y = ov.classList.contains('on') && ov.dataset.w ? ov.querySelector('.bd').scrollTop : 0,
    tile = (k, x, pic, has, on) =>
      `<button class="wr ${on ? 'on' : ''} ${has ? '' : 'shut'}" ${has ? `data-wear="${k}|${x.id}"` : 'disabled'}><span class="wp">${pic}</span><b>${x.n}</b><small>${on ? 'Wearing it' : has ? 'Tap to wear' : x.d}</small></button>`;
  overlay(
    'Wardrobe',
    `<div class="mid"><p class="lead">Win these by playing. They change how things look and nothing else.</p><h2>Card sleeves</h2><div class="wrs">${SLEEVES.map(x => tile('sleeve', x, backPic('', x.id), !x.id || own.has(x.id), WEAR.sleeve === x.id)).join('')}</div>${Object.entries(
      OUTFITS,
    )
      .filter(([c]) => !CHARS[c].lk || UI.open(CHARS[c].lk))
      .map(
        ([c, l]) =>
          `<h2>${CHARS[c].n}</h2><div class="wrs he">${l.map(x => tile(c, x, heroPic(c, x.id), !x.id || own.has(c + '_' + x.id), WEAR[c] === x.id)).join('')}</div>`,
      )
      .join('')}</div>`,
  );
  ov.dataset.w = 1;
  ov.querySelector('.bd').scrollTop = y;
};
// The ladder
const deepest = () => {
  const w = store.get('lowtide.wins') || [];
  return w.length ? Math.min(DEPTHS.length, 1 + Math.max(...w.map(x => x.depth || 0))) : 0;
};
const ladder = () => {
  const m = deepest();
  if (!m) return '';
  const d = (opt.depth = Math.min(opt.depth || 0, m));
  return `<div class="depth"><button class="btn low" data-o="up" aria-label="Shallower" ${d ? '' : 'disabled'}>&minus;</button><div><h3>${d ? `Depth ${d}: ${DEPTHS[d - 1].n}` : 'Depth 0: a normal dive'}</h3>${
    d
      ? `<details><summary>${d * 10}% more salvage. See the rules</summary>${DEPTHS.slice(0, d)
          .map((x, i) => `<p><b>${i + 1}.</b> ${x.d}</p>`)
          .join('')}</details>`
      : '<p>You have beaten her once. You can go deeper.</p>'
  }</div><button class="btn low" data-o="down" aria-label="Deeper" ${d < m ? '' : 'disabled'}>+</button></div>`;
};
UI.note = m => {
  const d = document.createElement('div');
  const ms = m.length > 36 ? 5000 : 2200;
  d.textContent = m;
  d.style.animationDuration = ms + 'ms';
  $('#toast').append(d);
  setTimeout(() => d.remove(), ms);
};

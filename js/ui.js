{
// The store apps (window.LT_APP, set by the app build): the Diver is free and one purchase opens the rest.
// The website and the claude.ai copy have everything. Purchases go through cordova-plugin-purchase, no server.
// ?app on the website previews the free app, with no store behind it
const APP = !!window.LT_APP || /[?&]app\b/.test(location.search),
  FULL_ID = 'low_tide_full';
const full = {
  price: '$6.99',
  has: () => !APP || !!store.get('lowtide.full'),
  open: k => k === 'diver' || full.has(),
  got() {
    if (full.has()) return;
    store.set('lowtide.full', 1);
    UI.note('The full game is open. Thank you.');
    if (typeof show === 'function') show();
  },
  S: () => window.CdvPurchase?.store,
  init() {
    const S = full.S();
    if (!APP || !S) return;
    const P = window.CdvPurchase.Platform,
      plat = window.Capacitor?.getPlatform?.() === 'ios' ? P.APPLE_APPSTORE : P.GOOGLE_PLAY;
    S.register([{ id: FULL_ID, type: window.CdvPurchase.ProductType.NON_CONSUMABLE, platform: plat }]);
    S.when()
      .productUpdated(p => {
        if (p.id !== FULL_ID) return;
        if (p.pricing?.price) full.price = p.pricing.price;
        if (S.owned(FULL_ID)) full.got();
      })
      .approved(t => t.verify())
      .verified(r => r.finish())
      .finished(() => S.owned(FULL_ID) && full.got());
    // shortcut: a refunded purchase stays open on that phone; checking refunds needs a server
    S.initialize([plat]).then(() => S.owned(FULL_ID) && full.got());
  },
  async buy(say) {
    const o = full.S()?.get(FULL_ID)?.getOffer();
    if (!o) return say('The store is not reachable right now. Try again in a moment.');
    const err = await o.order();
    if (err && err.code !== window.CdvPurchase.ErrorCode.PAYMENT_CANCELLED)
      say('The purchase did not go through. You were not charged.');
  },
  async restore(say) {
    const S = full.S();
    if (!S) return say('The store is not reachable right now. Try again in a moment.');
    await S.restorePurchases();
    say(S.owned(FULL_ID) ? 'Restored.' : 'No earlier purchase was found for this store account.');
    if (S.owned(FULL_ID)) full.got();
  },
  pitch: () =>
    `<p>The free game is the Diver. One payment of ${full.price} opens the full game: the Saltwife, the Drowned Captain, the Debtor and the daily dive, with every card and relic they bring. No ads, nothing else to buy.</p><p class="lead" id="fsay" role="status"></p>`,
  foot: () =>
    `<button class="btn low" data-o="restore">Restore purchase</button><button class="btn go" data-o="buy">Unlock for ${full.price}</button>`,
  // handles the two buttons above; true if it did
  act(o) {
    const say = t => {
      const e = $('#fsay');
      if (e) e.textContent = t;
    };
    if (o === 'buy') full.buy(say);
    else if (o === 'restore') full.restore(say);
    else return false;
    return true;
  },
};
if (APP) document.addEventListener('deviceready', full.init, false);
// Drawing, input and flow. Rules live in engine.js, content in data.js, pictures in art.js.
const $ = s => document.querySelector(s),
  main = $('#main'),
  RUN = 'lowtide.run',
  DRUN = 'lowtide.day',
  OPT = 'lowtide.opt';
// Progress is kept in this browser and, when the page can, in the player's Claude account. Phones clear browser storage, so the account copy is the one to trust.
const mem = {},
  disk = {
    get(k) {
      try {
        return JSON.parse(localStorage.getItem(k));
      } catch {
        return null;
      }
    },
    set(k, v) {
      try {
        v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v));
      } catch {}
    },
  };
const stamps = disk.get('lowtide.t') || {};
const store = {
  get(k) {
    return disk.get(k) ?? mem[k] ?? null;
  },
  set(k, v) {
    mem[k] = v;
    disk.set(k, v);
    stamps[k] = Date.now();
    disk.set('lowtide.t', stamps);
    cloud.push(k);
  },
};
const SYNC = ['run', 'day', 'unlock', 'prog', 'own', 'wins', 'log', 'best', 'opt', 'taught'].map(k => 'lowtide.' + k);
const cloud = {
  state: window.claude?.use ? 'wait' : 'off',
  col: null,
  todo: new Set(),
  run: {},
  timer: {},
  last: {},
  push(k) {
    if (!SYNC.includes(k) || cloud.state === 'off') return;
    cloud.todo.add(k);
    if (cloud.state === 'on') {
      clearTimeout(cloud.timer[k]);
      cloud.timer[k] = setTimeout(() => cloud.send(k), 700);
    }
  },
  async send(k) {
    if (cloud.state !== 'on' || cloud.run[k] || !cloud.todo.has(k)) return;
    cloud.todo.delete(k);
    const v = JSON.stringify(store.get(k));
    if (v === cloud.last[k]) return;
    cloud.run[k] = 1;
    try {
      await cloud.col.doc(k.slice(8)).set({ v, t: stamps[k] || Date.now() });
      cloud.last[k] = v;
    } catch (e) {
      if (['unavailable', 'resource_exhausted'].includes(e?.code)) {
        cloud.todo.add(k);
        setTimeout(() => cloud.send(k), 6000);
      } else cloud.state = 'off';
    }
    cloud.run[k] = 0;
    if (cloud.todo.has(k)) cloud.push(k);
  },
  // read what the account holds, join it with what is here, then save whatever changed
  async pull() {
    const q = await cloud.col.get();
    if (q.metadata?.fromCache) return false;
    const there = {};
    q.docs.forEach(d => {
      const x = d.data();
      try {
        there['lowtide.' + d.id] = { v: JSON.parse(x.v), t: x.t || 0, s: x.v };
      } catch {}
    });
    for (const k of SYNC) {
      const r = there[k];
      if (!r) {
        if (store.get(k) != null) cloud.todo.add(k);
        continue;
      }
      cloud.last[k] = r.s;
      const a = store.get(k);
      if (G && (k === 'lowtide.run' || k === 'lowtide.day')) {
        cloud.todo.add(k);
        continue;
      }
      const m = mergeSave(k.slice(8), a, r.v, stamps[k] || 0, r.t);
      if (JSON.stringify(m) !== JSON.stringify(a)) {
        mem[k] = m;
        disk.set(k, m);
        stamps[k] = Math.max(stamps[k] || 0, r.t);
      }
      if (JSON.stringify(m) !== r.s) cloud.todo.add(k);
    }
    disk.set('lowtide.t', stamps);
    cloud.state = 'on';
    adopt();
    for (const k of cloud.todo) cloud.push(k);
    return true;
  },
  async start() {
    if (cloud.state === 'off') return;
    try {
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]),
        id = await user?.id();
      if (!db || !id) throw 0;
      cloud.col = db.collection('data/users/' + id);
      for (let i = 0; i < 8; i++) {
        try {
          if (await cloud.pull()) return;
        } catch (e) {
          if (e?.code !== 'unavailable') throw e;
        }
        await new Promise(r => setTimeout(r, 1200 * (i + 1)));
      }
      throw 0;
    } catch (e) {
      cloud.state = 'off';
      if (holding) {
        holding = false;
        if (!G) show();
      }
    }
  },
};
let holding = false;
document.addEventListener('visibilitychange', () => {
  if (cloud.state !== 'on') return;
  if (document.hidden) for (const k of [...cloud.todo]) cloud.send(k);
  else if (!cloud.todo.size && !Object.values(cloud.run).some(Boolean)) cloud.pull().catch(() => {});
});
const opt = { fast: false, sound: true, music: true, ...store.get(OPT) };
let saved = null,
  sel = null,
  pot = null,
  busy = false,
  drag = null,
  aim = 0;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 120) : opt.fast ? ms * 0.4 : ms));
const kwRe = new RegExp('\\b(' + Object.keys(KEYWORDS).join('|') + ')\\b', 'g');
let savedDay = null;
const dayNow = () => {
  const d = new Date();
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
};
const save = () => {
  if (!G || G.tut) return;
  const x = ['won', 'dead'].includes(G.screen) ? null : JSON.parse(JSON.stringify(G));
  if (G.daily) {
    savedDay = x;
    store.set(DRUN, x);
  } else {
    saved = x;
    store.set(RUN, x);
  }
};
window.claude?.hot?.snapshot?.(() => ({ run: saved }));

AU.set({ sound: opt.sound !== false, music: opt.music !== false });
FX.quiet(matchMedia('(prefers-reduced-motion:reduce)').matches);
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
/* ---------- top bar ---------- */
function bar() {
  const b = $('#bar');
  if (!G) {
    b.innerHTML = '';
    b.style.display = 'none';
    return;
  }
  b.style.display = '';
  b.innerHTML = `<span class="v" aria-label="Health"><i>${motif('heart')}</i>${G.hp}/${G.max}</span><span class="v" aria-label="Pearls"><i>${motif('coin')}</i>${G.gold}</span>
 <span class="pots">${G.potions.map((p, i) => (p ? `<button class="pot ${pot === i ? 'sel' : ''}" data-pot="${i}" ${defTip(POTIONS[p].n, POTIONS[p].d)} aria-label="${POTIONS[p].n}">${vial(p)}</button>` : `<span class="pot" style="opacity:.3">${emptyVial}</span>`)).join('')}</span><span class="gap"></span>
 <button class="ib" data-a="map" aria-label="Map">${motif('compass')}</button><button class="ib" data-a="deck" aria-label="Deck">${motif('book')}<b>${G.deck.length}</b></button><button class="ib" data-a="menu" aria-label="Menu">${svg(L('M10 16H50M10 30H50M10 44H50', K.bone, 6), '0 0 60 60')}</button>
 <div id="rel">${
   G.tut
     ? ''
     : setsFor()
         .filter(k => setCount(k))
         .map(k => {
           const n = Math.min(3, setCount(k)),
             q = SETS[k];
           return `<button class="ric set ${n >= 3 ? 'got' : ''}" ${defTip('Build: ' + q.n, `${n} of 3 cards. ${n >= 3 ? 'Active: ' : 'Bonus at 3: '}${q.d}`)} aria-label="${q.n} ${n} of 3">${motif(q.i)}<b>${n}/3</b></button>`;
         })
         .join('')
 }${G.relics.map(r => `<button class="ric" ${defTip(RELICS[r].n, RELICS[r].d + (r === 'bellr' && G.bellUsed ? ' (Used.)' : ''))} aria-label="${RELICS[r].n}" ${(r === 'bellr' && G.bellUsed) || C?.gone === r ? 'style="opacity:.35"' : ''}>${motif(RELICS[r].i)}${RELICS[r].count ? `<b>${RELICS[r].count()}</b>` : ''}</button>`).join('')}</div>`;
}
/* ---------- overlays ---------- */
const ov = $('#ov');
function overlay(title, body, btns = '<button class="btn alt" data-x="close">Close</button>') {
  ov.innerHTML = `<div class="hd"><h2>${title}</h2><div class="row">${btns}</div></div><div class="bd">${body}</div>`;
  ov.classList.add('on');
}
const closeOv = () => {
  ov.classList.remove('on');
  ov.innerHTML = '';
};
const same = c => [c.id, c.up, c.ench, c.aff, c.q].join();
const group = l => {
  const m = new Map();
  for (const c of l) {
    const k = same(c);
    m.has(k) ? m.get(k).n++ : m.set(k, { c, n: 1 });
  }
  return [...m.values()];
};
const times = n => (n > 1 ? `<b class="x">×${n}</b>` : '');
const showCards = (title, l) => {
  const total = l.length;
  const o = ['basic', 'c', 'u', 'r', 'h', 'quest', 'status', 'curse'];
  l = [...l].sort((a, b) => o.indexOf(CARDS[a.id].r) - o.indexOf(CARDS[b.id].r) || a.id.localeCompare(b.id));
  overlay(
    `${title} (${total})`,
    l.length
      ? `<p class="lead tapme">Tap a card to read what its words mean.</p><div class="grid">${group(l)
          .map(({ c, n }) => `<div class="stack">${card(c, { tag: 'div' })}${times(n)}</div>`)
          .join('')}</div>`
      : '<p class="lead" style="margin:auto">Nothing here yet.</p>',
  );
};
const low1 = s => s[0].toLowerCase() + s.slice(1);
UI.pick = (title, l, n) =>
  new Promise(res => {
    const on = new Set(),
      up = /^Upgrade/.test(title),
      free = /^Choose a card/.test(title),
      back = /^Give him/.test(title);
    let last;
    const draw = () => {
      overlay(
        title,
        `<div class="grid ${l.length < 4 ? 'few' : ''}">${(n === 1 ? group(l) : l.map(c => ({ c, n: 1 })))
          .map(({ c, n: q }) => {
            const h = times(q) + card(c, { cls: on.has(c.uid) ? 'on' : '', attr: 'data-pk' });
            return up
              ? `<div class="ware stack">${h}<span class="aft" data-pk data-uid="${c.uid}">${change(c).replace(/\d+ → \d+/g, '<b>$&</b>')}<br>or ${{ ready: 'Retain', eager: 'Eager', quick: 'draw 1', lasting: 'no Exhaust' }[path2(c.id)] || low1(change2(c))}</span></div>`
              : `<div class="stack">${h}</div>`;
          })
          .join('')}</div>`,
        `${free || back ? `<button class="btn low" data-x="skip">${back ? 'Keep them' : 'Skip'}</button>` : ''}<button class="btn" data-x="ok" ${on.size === n ? '' : 'disabled'}>Confirm${n > 1 ? ` ${on.size}/${n}` : ''}</button>`,
      );
      const k = l.find(c => c.uid === last && on.has(last)),
        d = k ? defList(explain(k)) : '';
      if (d) ov.insertAdjacentHTML('beforeend', `<div class="why">${d}</div>`);
    };
    draw();
    ov.onclick = e => {
      const c = e.target.closest('[data-pk]'),
        b = e.target.closest('[data-x]'),
        x = b && !b.disabled && b.dataset.x;
      if (c) {
        const s = ov.querySelector('.bd').scrollTop,
          u = +c.dataset.uid;
        if (on.has(u)) on.delete(u);
        else {
          if (on.size >= n) on.delete([...on][0]);
          on.add(u);
          last = u;
          AU.sfx('pick');
        }
        draw();
        ov.querySelector('.bd').scrollTop = s;
      }
      if (x === 'ok' || x === 'skip') {
        ov.onclick = ovClick;
        closeOv();
        res(x === 'ok' ? l.filter(c => on.has(c.uid)) : []);
      }
    };
  });
// Pick which of the two upgrades a card gets
UI.fork = c =>
  new Promise(res => {
    let on = 0;
    const o = [
        { ...c, up: 1 },
        { ...c, up: 2 },
      ],
      w = [change(c), change2(c)];
    const draw = () => {
      const l = on ? explain(o[on - 1]) : [];
      overlay(
        `Upgrade ${CARDS[c.id].n}`,
        `<div class="mid"><p class="lead">Two ways to improve it. Pick one.</p><div class="row fork">${o.map((x, i) => `<div class="ware">${card({ ...x, uid: i + 1 }, { cls: on === i + 1 ? 'on' : '', attr: 'data-pk' })}<span class="aft big" data-pk data-uid="${i + 1}">${w[i].replace(/\d+ → \d+/g, '<b>$&</b>')}</span></div>`).join('')}</div>${l.length ? `<div class="defs">${l.map(([a, b]) => `<p><b>${a}</b> ${b}</p>`).join('')}</div>` : ''}</div>`,
        `<button class="btn" data-x="ok" ${on ? '' : 'disabled'}>Upgrade</button>`,
      );
    };
    draw();
    ov.onclick = e => {
      const k = e.target.closest('[data-pk]'),
        b = e.target.closest('[data-x]');
      if (k) {
        on = +k.dataset.uid;
        draw();
      } else if (b && !b.disabled) {
        ov.onclick = ovClick;
        closeOv();
        res(on);
      }
    };
  });
// Fusing: pick a pair you own, see what it becomes
const pairHtml = (f, o = {}) =>
  `<div class="fz ${o.on ? 'on' : ''} ${o.dim ? 'shut' : ''}" ${o.i != null ? `data-fz="${o.i}" role="button" tabindex="0"` : ''}>${[f[0], f[1]].map(id => `<div class="fs ${G && !owns(id) ? 'no' : ''}">${card({ uid: -9, id, up: 0 }, { tag: 'div' })}${G ? `<small>${owns(id) ? 'You have it' : 'Not yet'}</small>` : ''}</div>`).join('<b class="pl">+</b>')}<b class="pl">=</b><div class="fs big">${card({ uid: -9, id: f[2], up: 0 }, { tag: 'div' })}</div></div>`;
UI.fuse = l =>
  new Promise(res => {
    let on = l.length === 1 ? 0 : -1;
    const draw = () => {
      overlay(
        'Fuse two cards',
        (h => h.replace(/ data-tip="[^"]*"/g, ''))(
          `<div class="mid"><p class="lead">Both cards are used up. If either is upgraded, the new one is too.</p>${l.map((f, i) => pairHtml(f, { i, on: on === i })).join('')}${on >= 0 ? defList(explain({ uid: -9, id: l[on][2], up: 0 })) : ''}</div>`,
        ),
        `<button class="btn low" data-x="no">Not now</button><button class="btn" data-x="ok" ${on < 0 ? 'disabled' : ''}>Fuse them</button>`,
      );
    };
    draw();
    ov.onclick = e => {
      const k = e.target.closest('[data-fz]'),
        b = e.target.closest('[data-x]');
      if (k) {
        on = +k.dataset.fz;
        AU.sfx('pick');
        draw();
      } else if (b && !b.disabled) {
        ov.onclick = ovClick;
        const f = b.dataset.x === 'ok' ? l[on] : null;
        if (!f) {
          closeOv();
          return res(null);
        }
        AU.sfx('burst', 0.7);
        const up = G.deck.some(c => c.up && (c.id === f[0] || c.id === f[1])) ? 1 : 0;
        overlay(
          CARDS[f[2]].n,
          `<div class="mid"><div class="made">${card({ uid: -9, id: f[2], up }, { tag: 'div' })}</div>${defList(explain({ uid: -9, id: f[2], up }))}</div>`,
          '<button class="btn" data-x="done">Take it</button>',
        );
        ov.onclick = e => {
          if (e.target.closest('[data-x]')) {
            ov.onclick = ovClick;
            closeOv();
            res(f);
          }
        };
      }
    };
  });
// Builds: the bonus, and how far along you are
const setLine = k => {
  const q = SETS[k],
    n = Math.min(3, setCount(k));
  return `<div class="opt bd3 ${n >= 3 ? 'got' : ''}"><i>${motif(q.i)}</i><span><b>${q.n} <em>${n}/3</em></b>${q.how}<span class="gl"><em>${n >= 3 ? 'Active:' : 'Bonus at 3:'}</em> ${q.d}</span></span></div>`;
};
const builds = () => {
  const ch = G ? G.char : null;
  overlay(
    'Builds and fusions',
    `<div class="mid"><p class="lead">Own 3 different cards from a build and its bonus is on for the rest of the run. Fused cards count as 2. Fuse pairs at air pockets, in shops, and with the Welder.</p>${(ch
      ? [ch]
      : Object.keys(CHARS).filter(k => avail(CHARS[k]))
    )
      .map(
        c =>
          `${ch ? '' : `<h2>${CHARS[c].n}</h2>`}${setsFor(c)
            .map(
              k =>
                `${ch ? setLine(k) : `<div class="opt bd3"><i>${motif(SETS[k].i)}</i><span><b>${SETS[k].n}</b>${SETS[k].how}<span class="gl"><em>Bonus at 3:</em> ${SETS[k].d}</span></span></div>`}<div class="names">${SETS[
                  k
                ].l
                  .split(' ')
                  .filter(id => CARDS[id].r !== 'f' && avail(CARDS[id]))
                  .map(id => `<span class="${G && owns(id) ? 'has' : ''}">${CARDS[id].n}</span>`)
                  .join('')}</div>${FUSE.filter(f => SETOF[f[2]] === k)
                  .map(f => pairHtml(f))
                  .join('')}`,
            )
            .join('')}`,
      )
      .join('')}</div>`,
  );
};
const ovClick = e => {
  const wr = e.target.closest('[data-wear]');
  if (wr) {
    const [k, id] = wr.dataset.wear.split('|');
    opt.wear = { ...WEAR, [k]: id };
    store.set(OPT, opt);
    dress();
    AU.sfx('buff');
    wardrobe();
    if (!G) SCREENS.title();
    else if (C && $('#me .pic')) $('#me .pic').innerHTML = heroPic(G.char);
    if (C) sync();
    return;
  }
  const lg = e.target.closest('[data-lg]');
  if (lg) {
    const x = (store.get('lowtide.log') || [])[+lg.dataset.lg];
    if (x) {
      showCards(
        'That deck',
        x.deck.map(([id, up, ench], i) => ({ uid: -i - 1, id, up, ench })),
      );
      ov.querySelector('.bd').insertAdjacentHTML(
        'afterbegin',
        `<div class="relrow">${x.rel.map(r => (RELICS[r] ? `<span class="ric" ${defTip(RELICS[r].n, RELICS[r].d)}>${motif(RELICS[r].i)}</span>` : '')).join('')}</div>`,
      );
    }
    return;
  }
  const x = e.target.closest('[data-x]')?.dataset.x;
  if (!x) return;
  if (x === 'close') closeOv();
  if (x === 'restore') full.restore(t => UI.note(t));
  if (x === 'privacy') privacy();
  if (x === 'fast') {
    opt.fast = !opt.fast;
    store.set(OPT, opt);
    menu();
  }
  if (x === 'test') {
    const o = $('#tst');
    o.textContent = 'Listen...';
    AU.test().then(m => {
      const q = $('#tst');
      if (q) q.textContent = m;
    });
  }
  if (x === 'sound' || x === 'music') {
    opt[x] = !opt[x];
    store.set(OPT, opt);
    AU.set(opt);
    menu();
  }
  if (x === 'quit')
    overlay(
      'Give up this run?',
      '<p class="lead" style="margin:40px auto">Your dive ends here. You keep the salvage from the rooms you cleared.</p>',
      '<button class="btn low" data-x="close">Keep going</button><button class="btn" data-x="quit2">Give up</button>',
    );
  if (x === 'quit2' && !busy && G.tut) {
    C = null;
    G = null;
    closeOv();
    return show();
  }
  if (x === 'quit2' && !busy) {
    C = null;
    G.screen = 'dead';
    closeOv();
    show();
  }
  if (x === 'codex') codex();
  if (x === 'log') pastDives();
  if (x === 'wear') wardrobe();
  if (x === 'builds') builds();
  if (x === 'learn') {
    closeOv();
    learn();
  }
  if (x === 'locker') locker();
  if (x === 'move') moveSave();
  if (x === 'mvcopy' || x === 'mvload') mvDo(x);
};
ov.onclick = ovClick;
// outside Claude, on a phone, say how to keep it as an app
const HOME =
  !APP &&
  !window.claude &&
  !(navigator.standalone || matchMedia('(display-mode:standalone)').matches) &&
  matchMedia('(pointer:coarse)').matches
    ? 'To keep the game as an app: open the Share or dots menu and pick Add to Home Screen. Do that first, then load your save there.'
    : '';
const menu = () =>
  overlay(
    'Menu',
    `<div class="mid"><button class="opt" data-x="fast"><span><b>Fast fights: ${opt.fast ? 'on' : 'off'}</b>Quicker effects and shorter pauses.</span></button><button class="opt" data-x="sound"><span><b>Sound: ${opt.sound ? 'on' : 'off'}</b>Hits, cards and creatures.</span></button><button class="opt" data-x="music"><span><b>Music: ${opt.music ? 'on' : 'off'}</b>Each place and each boss has its own.</span></button>${G ? '' : '<button class="opt" data-x="learn"><span><b>Guided first fight</b>A few minutes with someone talking you through it.</span></button>'}<button class="opt" data-x="builds"><span><b>Builds and fusions</b>Three ways to play each character, and which cards join together.</span></button><button class="opt" data-x="wear"><span><b>Wardrobe</b>Card sleeves and outfits you have won.</span></button><button class="opt" data-x="log"><span><b>Past dives</b>How each one ended, and the deck you had.</span></button><button class="opt" data-x="locker"><span><b>Salvage locker</b>What you have found, and the feats left to do.</span></button>${G ? '' : '<button class="opt" data-x="move"><span><b>Move your save</b>Carry your progress to another phone or copy of the game.</span></button>'}${APP ? '<button class="opt" data-x="restore"><span><b>Restore purchase</b>Opens the full game again if you bought it on this store account.</span></button>' : ''}<button class="opt" data-x="privacy"><span><b>Privacy</b>What the game keeps, and what it never collects.</span></button><button class="opt" data-x="test"><span><b>Test sound</b><span id="tst">Plays three bells and a thud.</span></span></button>${G ? '<button class="opt" data-x="codex"><span><b>All cards</b>Every card your character can find.</span></button><button class="opt" data-x="quit"><span><b>Give up run</b>Ends the dive. You keep its salvage.</span></button>' : ''}<p class="lead">${cloud.state === 'on' ? 'Your progress is saved to your Claude account.' : cloud.state === 'wait' ? 'Connecting to your Claude account to save progress.' : `Your progress is saved on this device only.${HOME ? ' ' + HOME : ''}`}</p><p class="lead">In a fight, drag a card up to play it, or tap it and then tap a target. On a keyboard: 1 to 0 pick a card, Enter plays it, arrows change target, E ends the turn, Z takes back a card. The Drowned Captain\'s cards may ask you to tap a ghost. The Debtor pays off debt with the Repay button, or R. Tap or hover over an enemy to read its next move and every effect on it. Your run saves itself between rooms.</p></div><dl>${[...Object.entries(KEYWORDS), ...Object.values({ ...AFFLICT, ...ENCHANTS }).map(x => [x.n, x.d])].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`,
  );
const privacy = () =>
  overlay(
    'Privacy',
    `<div class="mid"><p class="lead">Low Tide collects no personal information and never sends anything about you anywhere.</p><p class="lead">Your runs, unlocks and settings stay on this device and are deleted with the game. No accounts, ads, analytics or tracking, and the game does not go online while you play.</p><p class="lead">${APP ? 'The full game is sold through the App Store or Google Play, who handle the payment under their own privacy policies. The game only learns from the store whether it has been bought.' : window.claude ? 'On claude.ai, your progress can also be saved to your Claude account.' : ''}</p></div>`,
  );
// A save code carries everything from one copy of the game to another
const b64 = {
    e: b => {
      let s = '';
      for (const x of b) s += String.fromCharCode(x);
      return btoa(s);
    },
    d: s => Uint8Array.from(atob(s), c => c.charCodeAt(0)),
  },
  squash = async (b, S) =>
    new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new S('deflate'))).arrayBuffer());
const saveCode = async () => {
  const o = {};
  for (const k of SYNC) {
    const v = store.get(k);
    if (v != null) o[k.slice(8)] = v;
  }
  return 'LT1.' + b64.e(await squash(new TextEncoder().encode(JSON.stringify(o)), CompressionStream));
};
const loadCode = async s => {
  s = s.replace(/\s+/g, '');
  if (!s.startsWith('LT1.')) throw 0;
  const o = JSON.parse(new TextDecoder().decode(await squash(b64.d(s.slice(4)), DecompressionStream)), (k, v) =>
    typeof v === 'string' ? v.replace(/[<>&"`]/g, '') : v,
  );
  for (const k of SYNC) {
    const v = o[k.slice(8)];
    if (v != null) store.set(k, mergeSave(k.slice(8), store.get(k), v, 0, 1));
  }
};
let mvc = null;
const moveSave = async () => {
  mvc = null;
  overlay(
    'Move your save',
    `<div class="mid"><p class="lead">Copy a code here, then paste it into the other copy of the game. It brings your run, unlocks and past dives.</p><button class="btn" data-x="mvcopy">Copy my save code</button><p class="lead" id="mvs" role="status"></p><label class="mv"><b>Have a code?</b><textarea id="mvt" rows="3" placeholder="Paste it here" autocapitalize="none" autocorrect="off" spellcheck="false"></textarea></label><button class="btn low" data-x="mvload">Load it</button></div>`,
  );
  mvc = await saveCode().catch(() => null);
};
const mvDo = async x => {
  const o = $('#mvs'),
    q = $('#mvt');
  if (x === 'mvcopy') {
    if (!mvc) return (o.textContent = 'This browser is too old to make a code.');
    try {
      await navigator.clipboard.writeText(mvc);
      o.textContent = 'Copied. Now paste it into the other copy.';
    } catch {
      q.value = mvc;
      q.focus();
      q.select();
      o.textContent = 'Your code is in the box below. Select all of it and copy.';
    }
  } else
    try {
      await loadCode(q.value);
      closeOv();
      adopt();
      show();
      UI.note('Save loaded.');
    } catch {
      o.textContent = 'That code did not work. Copy the whole thing and try again.';
    }
};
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
/* ---------- tooltips ---------- */
const tip = $('#tip');
let tipT,
  tipEl = null,
  hintOff = null;
const placeTip = el => {
  tip.style.left = '0px';
  tip.style.display = 'block';
  const r = el.getBoundingClientRect(),
    w = tip.offsetWidth,
    h = tip.offsetHeight;
  if (el.matches('.card.h')) {
    tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
    tip.style.top = Math.max(8, r.top - h - 34) + 'px';
    return;
  }
  if (el.matches('.unit,.card')) {
    const g = el.matches('.card.h') ? 28 : 10,
      lf = r.left - w - g,
      rt = r.right + g,
      okL = lf >= 8,
      okR = rt + w <= innerWidth - 8,
      x = el.matches('.foe') ? (okL ? lf : okR ? rt : null) : okR ? rt : okL ? lf : null;
    if (x != null) {
      tip.style.left = x + 'px';
      tip.style.top = Math.max(8, Math.min(innerHeight - h - 8, r.top + (el.matches('.unit') ? 40 : 0))) + 'px';
      return;
    }
  }
  tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
  tip.style.top = (r.bottom + h + 10 < innerHeight ? r.bottom + 6 : Math.max(8, r.top - h - 6)) + 'px';
};
const showTip = el => {
  clearTimeout(tipH);
  const same = tipEl === el && tip.querySelector('.all');
  tipEl = el;
  tip.innerHTML = gist(
    esc(el.dataset.tip)
      .split('¦')
      .map(t => {
        const [n, ...d] = t.split('|');
        return [n, d.join('|')];
      }),
  );
  if (same) tip.firstChild.classList.add('all');
  tip.classList.toggle('thru', !touch);
  clearTimeout(tipX);
  if (!touch)
    tipX = setTimeout(() => {
      if (tipEl === el) {
        tip.firstChild?.classList.add('all');
        placeTip(el);
      }
    }, 1000);
  placeTip(el);
};
let tipH,
  tipX,
  held = null; // the ghost whose box a long press opened: letting go is not an order
const hideTip = () => {
    clearTimeout(tipH);
    tipEl = null;
    tip.style.display = 'none';
  },
  hideSoon = () => {
    clearTimeout(tipH);
    tipH = setTimeout(hideTip, 220);
  };
// More opens the full text; a tap on the box itself puts it away
document.addEventListener(
  'click',
  e => {
    const m = e.target.closest?.('.more');
    if (m) {
      e.stopPropagation();
      e.preventDefault();
      clearTimeout(tipT);
      const g = m.closest('.gist');
      m.textContent = g.classList.toggle('all') ? 'Less' : 'More';
      if (tip.contains(m) && tipEl) placeTip(tipEl);
      return;
    }
    if (e.target.closest?.('#tip')) return held ? undefined : hideTip(); // the press that opened it does not shut it
    if (e.target.closest?.('#teach')) $('#teach').hidden = true;
    if (e.target.closest?.('#hint span')) {
      e.stopPropagation();
      hintOff = sel || G.potions[pot];
      hint();
    }
  },
  true,
);
document.addEventListener('pointerover', e => {
  if (e.pointerType === 'touch') return;
  if (e.target.closest?.('#tip')) return clearTimeout(tipH);
  const el = e.target.closest?.('[data-tip]');
  if (el && !drag && !el.matches('.card.sel')) {
    if (el === tipEl) clearTimeout(tipH);
    else showTip(el);
  } else hideSoon();
});
document.addEventListener(
  'pointerdown',
  e => {
    held = null;
    if (e.target.closest?.('#tip')) return clearTimeout(tipT);
    const el = e.target.closest?.('[data-tip]');
    clearTimeout(tipT);
    if (
      !el ||
      el.matches('.card.h,[data-o]') ||
      el.closest('#crew.pick') ||
      ((sel || pot != null) && el.matches('.foe,#me'))
    )
      return hideTip();
    if (e.pointerType === 'touch' && el.matches('.gh') && canOrder()) {
      // A box opening under the finger would catch the tap and the order is lost, so he only explains himself when held
      hideTip();
      tipT = setTimeout(() => {
        held = el;
        showTip(el);
      }, 450);
    } else if (e.pointerType === 'touch') {
      showTip(el);
      tipT = setTimeout(hideTip, 6000);
    } else if (el.matches('.unit,.gh')) showTip(el);
    else hideTip();
  },
  true,
);
for (const t of ['pointerup', 'pointercancel'])
  document.addEventListener(
    t,
    e => {
      if (!held && e.target.closest?.('.gh') && canOrder()) clearTimeout(tipT);
    },
    true,
  );
/* ---------- screens ---------- */
const page = (h, cls = '') => {
  main.innerHTML =
    scene(bgOf()) + `<div class="shade ${cls}"></div>` + `<div class="page ${cls}"><div class="mid">${h}</div></div>`;
};
const defList = l => (l.length ? `<div class="defs">${gist(l)}</div>` : '');
const optBtn = (i, t, s, ic, dis) =>
  `<button class="opt" data-o="${i}" ${dis ? 'disabled' : ''}>${ic ? `<i>${motif(ic)}</i>` : ''}<span><b>${t}</b>${gloss(s)}</span></button>`;
let onFn = null,
  lock = false;
const on = f => {
  onFn = f;
};
// A first fight with someone talking you through it
const learn = () => {
  newRun('diver', 4242);
  G.tut = 1;
  G.deck = ['d_kick', 'd_kick', 'd_brace', 'd_bear', 'd_blow'].map(i => make(i));
  G.map = genMap();
  G.kind = 'fight';
  G.enc = ['crab'];
  G.screen = 'combat';
  show();
};
const STEPS = [
  {
    at: '.foe .it',
    t: 'This is what it will do next: hit you for 7 and put up 5 Block. Enemies always show their next move.',
  },
  { at: '#me .it', t: 'This is what you would lose if you ended your turn now. Block brings it down.' },
  { at: '#en', t: 'Cards cost energy, shown in their corner. You get 3 each turn, and it does not carry over.' },
  { at: '#hand', t: 'Tap <b>Lead Boot</b>, then tap the crab. You can also drag a card up.', ok: () => C.atk > 0 },
  {
    at: '#hand',
    t: 'Now play <b>Brace</b>. Watch the number by your health.',
    ok: () => C.hand.every(c => c.id !== 'd_brace'),
  },
  {
    at: '#hand',
    t: '<b>Bear Down</b> gives Block and Pressure. Pressure stays between turns. Play it.',
    ok: () => C.hand.every(c => c.id !== 'd_bear') || C.turn > 1,
  },
  { at: '#et', t: 'Out of energy. End your turn, and you draw a new hand.', ok: () => C.turn > 1 && C.phase === 'you' },
  {
    at: '#gauge',
    t: 'Play <b>Bear Down</b> to push Pressure past 10. Then any card that says Vent becomes a Burst, and counts double.',
    ok: () => C.press >= 10 || C.turn > 2,
  },
  { at: '#hand', t: 'Now <b>Blowout</b>. The number on the crab is what it will do.', ok: () => false },
];
let step = 0;
const coach = () => {
  const b = $('#coach');
  if (!b || !G?.tut || !C) return;
  while (STEPS[step]?.ok?.() && step < STEPS.length - 1) step++;
  const x = STEPS[step];
  document.querySelectorAll('.spot').forEach(q => q.classList.remove('spot'));
  if (!x || C.over || busy) {
    b.hidden = true;
    return;
  }
  if (x.at !== '#hand') $(x.at)?.classList.add('spot');
  b.classList.toggle('low', ['.foe .it', '#me .it', '#en'].includes(x.at));
  b.hidden = false;
  const h = `<p>${x.t}</p>${x.ok ? '' : '<button class="btn" id="gotit">Got it</button>'}`;
  if (b._h !== h) b.innerHTML = b._h = h;
};
// The title is a picture with one big button. Choosing who dives, and the daily, get a screen each.
let ts = 'title',
  entered = 0;
const LIDS = '<i class="lid" style="left:43.55%;top:70.4%"></i><i class="lid" style="left:46.9%;top:70.7%"></i>';
const stage = (pic, body, foot, cls = '') => {
  main.innerHTML = `<div class="pk ${cls}"><button class="btn low back" data-o="back">Back</button><div class="fig">${pic}</div><div class="say">${body}</div><div class="ft">${foot}</div></div>`;
};
const kitCards = (k, q) => {
  const l = [...new Set(kitDeck(q.deck))];
  showCards(
    q.n,
    l.map(id => ({ id, up: 0, uid: id })),
  );
};
// Inside the submarine: each diver waits at a lit window. Upright you swipe between them, otherwise all four are in a row
const record = k => {
  const w = (store.get('lowtide.wins') || []).filter(x => x.char === k);
  if (!w.length) return '';
  const d = Math.max(...w.map(x => x.depth || 0));
  return `<p class="rec"><i>${motif('crown')}</i>${w.length} win${w.length > 1 ? 's' : ''}${d ? `, deepest at Depth ${d}` : ''}</p>`;
};
const pickWho = () => {
  const ids = Object.keys(CHARS),
    who = () => (CHARS[opt.who] ? opt.who : 'diver'),
    kitOf = k => opt.kits?.[k] || 0;
  main.innerHTML = `<div class="subm"><img class="hull" src="img/hull.webp" alt="" draggable="false"><button class="btn low back" data-o="back">Back</button><div class="wins">${ids
    .map(
      k =>
        `<button class="pw ${avail(CHARS[k]) ? '' : 'shut'}" data-o="w_${k}" aria-label="${avail(CHARS[k]) ? CHARS[k].n : 'Someone else'}"><span class="pane">${img('s_' + k, 'sc')}${heroPic(k)}</span><img class="ring" src="img/porthole.webp" alt="" draggable="false"></button>`,
    )
    .join('')}</div><div class="say"></div><div class="ft"></div></div>`;
  const wins = main.querySelector('.wins'),
    win = k => wins.querySelector(`[data-o=w_${k}]`),
    draw = () => {
      const k = who(),
        c = CHARS[k],
        found = avail(c),
        open = found && full.open(k),
        kit = kitOf(k),
        q = KITS[k][kit];
      for (const x of ids) {
        win(x).classList.toggle('on', x === k);
        win(x).setAttribute('aria-pressed', x === k);
      }
      main.querySelector('.say').innerHTML = open
        ? `<h1>${c.n}</h1>${record(k)}<p class="bio">${c.d}</p><div class="kits">${KITS[k].map((x, i) => `<button class="kit ${i === kit ? 'on' : ''}" data-o="k_${i}" aria-pressed="${i === kit}"><i>${motif(RELICS[x.relic].i)}</i>${x.n}</button>`).join('')}</div><p class="how"><b>${q.d}</b> <em>${RELICS[q.relic].n}.</em> ${RELICS[q.relic].d} <button class="lnk" data-o="cards">See the cards</button></p>${saved ? '<p class="how">Diving ends the run you left. You keep its salvage.</p>' : ''}${ladder()}`
        : found
          ? `<h1>${c.n}</h1><p class="bio">${c.d}</p>${full.pitch()}`
          : `<h1>Someone else</h1><p>${c.lock}</p>${full.has() ? '' : '<p>Part of the full game.</p>'}`;
      main.querySelector('.ft').innerHTML =
        found && !open
          ? full.foot()
          : `<button class="btn go" data-o="dive" ${open ? '' : 'disabled'}>${open ? 'Dive' : 'Locked'}</button>`;
    },
    to = (k, smooth) => {
      const b = win(k);
      wins.scrollTo({
        left: b.offsetLeft - (wins.clientWidth - b.offsetWidth) / 2,
        behavior: smooth ? 'smooth' : 'instant',
      });
    },
    pick = k => {
      if (k === who()) return;
      opt.who = k;
      store.set(OPT, opt);
      AU.sfx('pick');
      draw();
    };
  draw();
  to(who());
  // a swipe ends on a window, and whoever is at it is the one you picked
  let t = 0;
  wins.onscroll = () => {
    if (wins.scrollWidth <= wins.clientWidth + 2) return;
    clearTimeout(t);
    t = setTimeout(() => {
      if (!wins.isConnected) return;
      const mid = wins.scrollLeft + wins.clientWidth / 2,
        far = k => Math.abs(win(k).offsetLeft + win(k).offsetWidth / 2 - mid);
      pick(ids.reduce((a, b) => (far(b) < far(a) ? b : a)));
    }, 110);
  };
  on(o => {
    if (full.act(o)) return;
    const k = who();
    if (o === 'back') {
      ts = 'title';
      return show();
    }
    if (o.startsWith('w_')) {
      pick(o.slice(2));
      return to(o.slice(2), !calm);
    }
    if (o.startsWith('k_')) {
      opt.kits = { ...opt.kits, [k]: +o.slice(2) };
      store.set(OPT, opt);
      AU.sfx('pick');
      return draw();
    }
    if (o === 'cards') return kitCards(k, KITS[k][kitOf(k)]);
    if (o === 'up' || o === 'down') {
      opt.depth = (opt.depth || 0) + (o === 'down' ? 1 : -1);
      store.set(OPT, opt);
      return draw();
    }
    if (o === 'dive') {
      leaveRun();
      newRun(k, (Math.random() * 2 ** 31) | 0, opt.depth || 0, kitOf(k));
      show();
    }
  });
};
const dayCard = () => {
  if (savedDay?.daily?.day !== dayNow()) savedDay = null; // midnight passed while the game was open
  const p = dailyPlan(dayNow()),
    b = store.get('lowtide.best'),
    r = RELICS[p.twist];
  if (!full.has()) {
    stage(
      img('s_' + p.c, 'sc') + heroPic(p.c),
      `<h1>Daily dive</h1><p>A new dive every day, the same for everyone, with a deck built for you.</p>${full.pitch()}`,
      full.foot(),
    );
    return on(o => {
      if (full.act(o)) return;
      ts = 'title';
      show();
    });
  }
  stage(
    img('s_' + p.c, 'sc') + heroPic(p.c),
    `<h1>${p.n}</h1><p>Today's dive is ${CHARS[p.c].n} in ${ACTS[p.act].n}, with a deck built for you. One act, tougher foes, one score.</p><p><em>${r.n}.</em> ${r.d}</p>${b?.day === p.day ? `<p><em>Your best today: ${b.sc}</em></p>` : ''}`,
    `<button class="btn go" data-o="dive">${savedDay ? 'Continue' : 'Dive'}</button>`,
  );
  on(o => {
    if (o === 'back') {
      ts = 'title';
      return show();
    }
    if (savedDay) G = JSON.parse(JSON.stringify(savedDay));
    else newDaily(dayNow());
    show();
  });
};
// Mr. Pockle behind his counter: how he feels about you, and what he has to say
const MOODS = [
  [-3, 'Wants a word with you outside'],
  [-1, 'Is watching your hands'],
  [0, 'Has not decided about you'],
  [2, 'Likes you'],
  [5, 'Calls you his oldest friend'],
];
const keeper = s => {
  const p = pk(),
    l = p.last,
    off = Math.round((1 - shopRate()) * 100);
  if (p.dead)
    return '<div class="keeper"><div><h2>The Bargain Barge</h2><p>Nobody behind the counter. You leave half the money, out of habit.</p></div></div>';
  const say =
    s.say ||
    (l?.how === 'stole'
      ? `"Funny thing," he says. "I used to have a ${l.n}."`
      : l && p.shops
        ? `"How is the ${l.n} treating you?" he says. "No refunds."`
        : p.mood < 0
          ? '"Hands where I can see them," he says. "Both. The other both."'
          : '"It sank with all its stock," says Mr. Pockle. "Everything is only slightly wet."');
  return `<div class="keeper"><i>${img('f_pockle')}</i><div><h2>The Bargain Barge</h2><p>${say}</p><small>${MOODS.find(m => p.mood <= m[0])[1]}${off ? `. Prices ${Math.abs(off)}% ${off > 0 ? 'lower' : 'higher'}` : ''}</small></div></div>`;
};
const SCREENS = {
  title() {
    if (ts === 'pick') return pickWho();
    if (ts === 'day') return dayCard();
    const fresh = !saved && !prog.lvl && !prog.sal && !(store.get('lowtide.log') || []).length,
      tx = (o, n, b) => `<button class="mi b${b}" data-o="${o}">${n}</button>`;
    main.innerHTML = `<div class="tt ${entered ? '' : 'in'}"><div class="sc" aria-hidden="true"><img src="img/title.webp" alt="" draggable="false">${LIDS}</div><div class="flr" aria-hidden="true"></div><h1><img src="img/logo.webp" alt="Low Tide" draggable="false"></h1>
 <nav>${holding ? '<button class="mi go" disabled>Finding your save</button>' : saved ? `<button class="mi go" data-o="cont">Continue<small>${placeOf(saved.act, saved).n}</small></button>${tx('new', 'New dive', 1)}` : `<button class="mi go" data-o="new">Dive</button>${fresh ? tx('learn', 'Learn to play', 1) : ''}`}
 ${holding ? '' : `<div class="sis">${tx('day', 'Daily dive', 2)}${tx('locker', 'Locker', 3)}${tx('menu', 'More', 4)}</div>`}</nav></div>`;
    entered = 1;
    on(o => {
      const f = { menu, locker, log: pastDives, wear: wardrobe, learn }[o];
      if (f) return f();
      if (o === 'new' || o === 'day') {
        ts = o === 'new' ? 'pick' : 'day';
        return show();
      }
      if (o === 'cont') {
        G = JSON.parse(JSON.stringify(saved));
        show();
      }
    });
  },
  bless() {
    const a = placeOf(),
      e = ELDERS[a.elder];
    page(
      `<span class="portrait">${motif(e.i)}</span><h2>${e.n}</h2><p class="lead">${e.say}</p>${G.gifts.map(i => optBtn(i, GIFTS[i].n, GIFTS[i].d, GIFTS[i].i)).join('')}`,
    );
    on(async i => {
      await takeGift(+i);
      show();
    });
  },
  map() {
    trackHunt();
    save();
    drawMap(main, true);
  },
  reward() {
    const r = G.reward;
    let cur = null;
    const loot = [
      r.mend && [
        'mend',
        motif('hammer'),
        'Upgrade',
        'Upgrade a card',
        'Your deck is fixed today, so each fight improves a card instead.',
      ],
      r.gold && [
        'gold',
        motif('coin'),
        `${r.gold}`,
        'Pearls',
        `Spend them in shops. You will have ${G.gold + r.gold}.`,
      ],
      r.potion && ['potion', vial(r.potion), POTIONS[r.potion].n, POTIONS[r.potion].n, POTIONS[r.potion].d],
      ...(r.deal || []).map((k, i) => ['deal' + i, motif(RELICS[k].i), 'Bargain', RELICS[k].n, RELICS[k].d]),
      r.relic && ['relic', motif(RELICS[r.relic].i), RELICS[r.relic].n, RELICS[r.relic].n, RELICS[r.relic].d],
    ].filter(Boolean);
    page(
      `<h2>${G.enc?.[0] === 'ferry' ? 'The far side' : G.kind === 'boss' ? placeOf().n + ' is behind you' : 'Spoils'}</h2>${r.notes.map(n => `<p class="lead">${n}</p>`).join('')}
 ${loot.length ? `<div class="loot">${loot.map(l => `<button class="lt ${l[0].startsWith('deal') ? 'under' : ''}" data-o="${l[0]}"><i>${l[1]}</i><span>${l[2]}</span></button>`).join('')}</div>` : ''}
 ${r.cards ? `<div class="row cards n${r.cards.length}">${r.cards.map(c => card(c, { attr: `data-o="c${c.uid}" ${flagOf(c)}` })).join('')}</div>` : ''}<div class="panel" id="pan"></div>`,
      'one',
    );
    const pan = () => {
      main.querySelectorAll('.lt,.cards .card').forEach(x => x.classList.toggle('on', x.dataset.o === cur));
      const c = r.cards?.find(c => 'c' + c.uid === cur),
        l = loot.find(l => l[0] === cur);
      $('#pan').innerHTML = c
        ? `${defList(explain(c))}<button class="btn" data-o="take">Take ${CARDS[c.id].n}${c.up ? '+' : ''}</button>`
        : l
          ? `<p><b>${l[3]}</b> ${l[4]}</p>${defList(defs(l[4]))}<button class="btn low" data-o="take">Take it</button>`
          : `<p class="soft">${r.cards ? 'Tap a card to read it, then take one. ' : ''}${r.deal?.length ? 'A bargain has a price, so it stays here unless you take it. Take one at most. Everything else in the row comes with you.' : loot.length ? 'Anything you leave in the row above comes with you.' : ''}</p>`;
      if (!c && !l)
        $('#pan').insertAdjacentHTML(
          'beforeend',
          `<button class="btn ${r.cards ? 'low' : ''}" data-o="go">${r.cards ? 'Skip the card' : 'Onward'}</button>`,
        );
    };
    const grab = k => {
      if (k === 'mend') return true;
      if (k === 'gold') {
        G.gold += r.gold;
        r.gold = 0;
      } else if (k === 'relic') {
        gainRelic(r.relic);
        r.relic = null;
      } else if (k.startsWith('deal')) {
        gainRelic(r.deal[+k.slice(4)]);
        r.deal = null;
      } else if (k === 'potion') {
        if (gainPotion(r.potion)) r.potion = null;
        else return false;
      }
      return true;
    };
    const out = async () => {
      if (r.mend) {
        r.mend = 0;
        await upgradePick(1);
      }
      for (const l of loot)
        if (r[l[0]] && l[0] !== 'mend') if (!grab(l[0])) UI.note('Your vial belt is full, so the vial stays behind');
      leaveReward();
    };
    pan();
    on(async o => {
      if (o === 'go') {
        await out();
        return show();
      }
      if (o === 'take') {
        if (cur === 'mend') {
          r.mend = 0;
          await upgradePick(1);
        } else if (cur[0] === 'c') {
          G.deck.push(r.cards.find(c => 'c' + c.uid === cur));
          r.cards = null;
          await out();
        } else if (!grab(cur)) return UI.note('Your vial belt is full. Tap a vial at the top to make room.');
        return show();
      }
      cur = cur === o ? null : o;
      AU.sfx('pick');
      pan();
    });
  },
  // Everything you just picked up, in one place: read it, then take it along
  relics() {
    const l = [...new Set(G.fresh)].filter(r => RELICS[r]);
    let cur = l.length === 1 ? l[0] : null;
    page(
      `<h2>${l.length > 1 ? 'You found these' : 'You found this'}</h2><div class="found n${Math.min(l.length, 4)}">${l.map(r => `<button class="gt ${isFoul(r) ? 'foul' : ''}" data-o="g_${r}"><i>${motif(RELICS[r].i)}</i><span>${RELICS[r].n}</span></button>`).join('')}</div><div class="panel" id="pan"></div><button class="btn go" data-o="take">Collect</button>`,
      'one',
    );
    const pan = () => {
      main.querySelectorAll('.gt').forEach(x => x.classList.toggle('on', x.dataset.o === 'g_' + cur));
      const r = RELICS[cur];
      $('#pan').innerHTML = r
        ? r.bad
          ? `<p>${r.d.split(' Cursed: ')[0]}</p><p class="price2"><b>Cursed</b> ${r.bad}</p>`
          : `<p>${r.d}</p>${defList(defs(r.d))}`
        : '<p class="soft">Tap one to read what it does.</p>';
    };
    pan();
    on(o => {
      if (o === 'take') {
        G.fresh = [];
        AU.sfx('coin');
        return show();
      }
      cur = o.slice(2);
      AU.sfx('pick');
      pan();
    });
  },
  squeeze() {
    const l = SQUEEZE();
    page(
      `<span class="epic">${img('e_squeeze')}</span><h2>A tight squeeze</h2><p class="lead">You fit. Your gear does not. Something has to stay on this side.</p>${l.map((o, i) => optBtn(i, o.t, o.s, o.ic, o.if && !o.if())).join('')}`,
      'ev',
    );
    on(i => {
      l[+i].do();
      AU.sfx('hurt', 0.4);
      G.screen = 'map';
      show();
    });
  },
  event() {
    const e = EVENTS[G.ev.id],
      fn = v => (typeof v === 'function' ? v() : v),
      l = fn(e.o).filter(o => !o.when || o.when());
    page(
      `<span class="epic">${img('e_' + (e.pic || G.ev.id))}</span><h2>${e.n}</h2><p class="lead">${G.ev.res || fn(e.x)}</p>${G.ev.res ? '<button class="btn" data-o="go">Swim on</button>' : l.map((o, i) => optBtn(i, o.t, o.s, o.ic, o.if && !o.if())).join('')}`,
      'ev',
    );
    on(async o => {
      if (o === 'go') G.screen = 'map';
      else G.ev.res = (await l[+o].do()) || null;
      show();
    });
  },
  rest() {
    const n = restHeal(),
      no = has('crown'),
      up = G.deck.some(canUp);
    page(
      `<span class="portrait">${motif('n_rest')}</span><h2>Air pocket</h2><p class="lead">An old diving bell, still full of breath. Somebody left the stove lit. There is time for one thing.</p>${optBtn('heal', 'Sleep', no ? 'The Sleepless Crown will not let you.' : `Heal ${n} HP.`, 'heart', no)}${optBtn('up', 'Mend', 'Upgrade a card.', 'hammer', !up)}${optBtn(
        'fuse',
        'Fuse',
        canFuse()
          ? `Join two cards into one: ${ready()
              .map(f => CARDS[f[2]].n)
              .join(' or ')}.`
          : 'Needs two cards that belong together. See Builds and fusions in the menu.',
        'bomb',
        !canFuse(),
      )}${no && !up ? '<button class="btn" data-o="go">Swim on</button>' : ''}`,
    );
    on(async o => {
      if (o === 'heal') heal(n);
      if (o === 'up') await upgradePick(1);
      if (o === 'fuse' && !(await fusePick())) return;
      G.screen = 'map';
      show();
    });
  },
  chest() {
    const c = G.chest,
      r = RELICS[c.id];
    // the other box: cursed, and nobody makes you
    if (c.open && !G.daily && c.foul === undefined) c.foul = cursed();
    const x = c.open && c.foul,
      xr = x && RELICS[x],
      xc = x && !xr && { uid: -5, id: x, up: 0 };
    const more =
        c.open && !c.more
          ? `<button class="opt" data-o="more"><i>${motif('doub')}</i><span><b>Reach deeper</b>${gloss('Gain 75 pearls and a Bad Omen.')}</span></button>`
          : '',
      box = `${x ? `<div class="box2"><h3>And a second box, chained shut</h3><p>Somebody did not want this one opened. ${xr ? `Inside: <b>${xr.n}</b>.` : 'Inside, a card:'}</p>${xr ? `<div class="xr"><i>${motif(xr.i)}</i><div><p>${xr.d.split(' Cursed: ')[0]}</p><p class="price2"><b>Cursed</b> ${xr.bad}</p></div></div>` : `<div class="row cards n1">${card(xc, { tag: 'div' })}</div>`}<p class="price2">${G.follow ? 'The more you carry, the more there is to follow.' : 'Take it, and something will come looking for it.'}</p><button class="btn low" data-o="foul">Take it anyway</button></div>` : ''}`;
    page(
      c.open
        ? `<span class="portrait" style="width:96px;height:96px">${motif('n_chest')}</span><h2>${r ? 'The chest is empty now' : 'Empty'}</h2>${r ? '' : '<p class="lead">You already own everything worth owning.</p>'}${box}${more}<button class="btn" data-o="go">Swim on</button>`
        : `<span class="portrait" style="width:170px;height:170px">${motif('n_chest')}</span><h2>A sea chest</h2><p class="lead">Still locked, but the hinges gave up years ago.</p><button class="btn" data-o="open">Open it</button>`,
    );
    on(o => {
      if (o === 'foul') {
        takeCursed(c.foul);
        c.foul = null;
        AU.sfx('debuff');
      } else if (o === 'more') {
        c.more = 1;
        G.gold += 75;
        addCard('omen');
      } else if (o === 'open') {
        c.open = true;
        if (c.id) gainRelic(c.id);
        if (has('skkey')) gainRelic(randRelic());
      } else G.screen = 'map';
      show();
    });
  },
  shop() {
    if (G.shop.shut) {
      page(
        `<span class="epic">${img('e_pock')}</span><h2>Caught</h2><p class="lead">He has your wrist before you have the thing. He bites it, once, in a businesslike way, and the hatch comes down. You lose 10 HP.</p><button class="btn" data-o="go">Swim on</button>`,
        'ev',
      );
      return on(() => {
        G.screen = 'map';
        show();
      });
    }
    const s = G.shop,
      pr = p => `<span class="price ${p > G.gold ? 'no' : ''}"><i>${motif('coin')}</i>${p}</span>`;
    let cur = UI.shopAt || null;
    UI.shopAt = null;
    page(
      `${keeper(s)}<div class="row cards shop">${s.cards.map((x, i) => (x.c ? `<div class="ware">${card(x.c, { attr: `data-o="c${i}" ${flagOf(x.c)}` })}${x.sale ? `<span class="half">Half price</span>` : ''}${pr(x.p)}</div>` : '')).join('')}</div>
 <div class="loot five">${s.relics.map((x, i) => `<button class="lt ${x.under ? 'under' : ''}" data-o="r${i}"><i>${motif(RELICS[x.id].i)}</i>${pr(x.p)}</button>`).join('')}${s.pots.map((x, i) => `<button class="lt" data-o="p${i}"><i>${vial(x.id)}</i>${pr(x.p)}</button>`).join('')}<button class="lt" data-o="fz" ${s.fused || !canFuse() ? 'disabled' : ''}><i>${motif('hammer')}</i>${s.fused ? '<span>Done</span>' : canFuse() ? pr(60) : '<span>Fuse</span>'}</button><button class="lt" data-o="rm" ${s.removed ? 'disabled' : ''}><i>${motif('rope')}</i>${s.removed ? '<span>Done</span>' : pr(G.removeCost)}</button></div><div class="panel" id="pan"></div>`,
      'one',
    );
    const at = k => {
      const i = +k.slice(1);
      if (k === 'fz')
        return s.fused || !canFuse()
          ? null
          : {
              n: 'Fuse two cards',
              d: `Join two cards into one: ${ready()
                .map(f => CARDS[f[2]].n)
                .join(' or ')}. Once per visit.`,
              p: 60,
            };
      if (k === 'rm')
        return s.removed
          ? null
          : { n: 'Remove a card', d: 'Cut a card out of your deck for good. Once per visit.', p: G.removeCost };
      if (k[0] === 'c') {
        const x = s.cards[i];
        return x?.c && { c: x.c, n: CARDS[x.c.id].n + (x.c.up ? '+' : ''), p: x.p };
      }
      const x = (k[0] === 'r' ? s.relics : s.pots)[i];
      if (!x) return null;
      const d = (k[0] === 'r' ? RELICS : POTIONS)[x.id];
      return { n: d.n, d: d.d, p: x.p };
    };
    const pan = () => {
      const w = cur && at(cur);
      if (!w) cur = null;
      main.querySelectorAll('.lt,.cards .card').forEach(x => x.classList.toggle('on', x.dataset.o === cur));
      $('#pan').innerHTML =
        (w
          ? `${w.d ? `<p><b>${w.n}</b> ${w.d}</p>${defList(defs(w.d))}` : defList(explain(w.c))}<div class="row"><button class="btn" data-o="buy" ${G.gold < w.p ? 'disabled' : ''}>${G.gold < w.p ? `${w.p - G.gold} pearls short` : cur === 'rm' ? `Remove for ${w.p}` : cur === 'fz' ? `Fuse for ${w.p}` : `Buy for ${w.p}`}</button>${'crp'.includes(cur[0]) && cur !== 'rm' && !pk().dead && !G.daily ? `<button class="btn low" data-o="swipe">Pocket it, ${stealOdds(cur[0])}%</button>` : ''}`
          : `<p class="soft">Tap anything to read about it.</p><div class="row">${!s.hag && !pk().dead && !G.daily && wares(s).length ? `<button class="btn low" data-o="haggle">Haggle, ${haggleOdds()}%</button>` : ''}`) +
        '<button class="btn low" data-o="go">Leave</button></div>';
    };
    pan();
    on(async o => {
      if (o === 'go') {
        G.screen = 'map';
        pk().shops = (pk().shops || 0) + 1;
        return show();
      }
      if (o === 'haggle') {
        const won = haggle();
        s.say = won
          ? '"You are robbing me," he says, and knocks a quarter off everything.'
          : '"How dare you," he says warmly, and puts everything up.';
        AU.sfx(won ? 'coin' : 'debuff');
        return show();
      }
      if (o === 'swipe') {
        if (cur[0] === 'p' && !G.potions.includes(null))
          return UI.note('Your vial belt is full. Tap a vial at the top to make room.');
        const won = swipe(cur[0]),
          i = +cur.slice(1),
          w = at(cur);
        AU.sfx(won ? 'pick' : 'hurt');
        if (won) {
          if (cur[0] === 'c') {
            G.deck.push(s.cards[i].c);
            s.cards[i].c = null;
          } else if (cur[0] === 'r') gainRelic(s.relics.splice(i, 1)[0].id);
          else gainPotion(s.pots.splice(i, 1)[0].id);
          pk().last = { n: w.n, how: 'stole' };
          s.say = `He counts the shelf. He counts it again. He looks at you, and smiles, and writes something down.`;
        }
        return show();
      }
      if (o === 'buy') {
        const w = at(cur),
          i = +cur.slice(1),
          paid = () => {
            G.gold -= w.p;
            AU.sfx('coin');
            pk().last = { n: w.n, how: 'bought' };
            if (!s.nice && !pk().dead) {
              s.nice = 1;
              pk().mood = Math.min(5, pk().mood + 1);
            }
          };
        if (!w || G.gold < w.p) return;
        if (cur === 'fz') {
          if (await fusePick()) {
            paid();
            s.fused = 1;
          }
        } else if (cur === 'rm') {
          const n = G.deck.length;
          await removePick(1);
          if (G.deck.length < n) {
            paid();
            G.removeCost += 25;
            s.removed = 1;
          }
        } else if (cur[0] === 'c') {
          paid();
          G.deck.push(s.cards[i].c);
          s.cards[i].c = null;
        } else if (cur[0] === 'r') {
          paid();
          gainRelic(s.relics[i].id);
          s.relics.splice(i, 1);
        } else {
          if (!G.potions.includes(null)) return UI.note('Your vial belt is full. Tap a vial at the top to make room.');
          paid();
          gainPotion(s.pots[i].id);
          s.pots.splice(i, 1);
        }
        return show();
      }
      cur = cur === o ? null : o;
      AU.sfx('pick');
      pan();
    });
  },
  hold() {
    const h = G.hold,
      nx = HOLD[h.step],
      got = h.got.map(i => HOLD[i].n);
    if (h.bust)
      page(
        `<span class="portrait">${motif('crate')}</span><h2>Something in there moved</h2><p class="lead">You drop everything, lose 9 HP, and swim out much faster than you swam in.</p><button class="btn" data-o="leave">Swim on</button>`,
      );
    else
      page(`<span class="portrait">${motif('crate')}</span><h2>Cargo hold</h2><p class="lead">${h.step ? 'Deeper in, it is darker, and the crates are better.' : 'The hatch is open and it goes a long way back. The good crates are always at the far end.'}</p>${got.length ? `<div class="panel"><p><b>Under your arm</b> ${got.join(', ')}</p></div>` : ''}
 ${nx ? optBtn('push', h.step ? 'Swim further in' : 'Swim in', `Find ${nx.n}. ${nx.safe}% safe. ${100 - nx.safe}%: drop everything and lose 9 HP.`, 'n_event') : '<p class="lead">That was the last crate.</p>'}<button class="btn ${got.length ? '' : 'low'}" data-o="leave">${got.length ? 'Get out with it' : 'Leave it alone'}</button>`);
    on(o => {
      if (o === 'push') {
        holdPush();
        AU.sfx(h.bust ? 'hurt' : 'coin', 0.6);
      } else holdLeave();
      show();
    });
  },
  current() {
    page(
      `<span class="portrait">${motif('wave')}</span><h2>Strong current</h2><p class="lead">It has hold of your boots and it is not asking. You can go where it goes, or hang on and see what it is carrying.</p>${optBtn('ride', 'Let go', 'Your next room can be any room in the row below.', 'compass')}${optBtn('hang', 'Hang on', 'Gain 45 pearls.', 'coin')}`,
    );
    on(o => {
      if (o === 'ride') G.free = 1;
      else G.gold += 45;
      G.screen = 'map';
      show();
    });
  },
  dead() {
    countLoss();
    logRun(false);
    if (G.daily)
      return end(
        'The daily dive got you',
        `${placeOf().n}, room ${G.floor}. Score ${diveScore()}. You can try it again as often as you like. Your best counts.`,
      );
    end('You did not come back up', `${placeOf().n}, room ${G.floor}. The Duchess keeps her gold.`);
  },
  won() {
    logRun(true);
    if (G.daily) return end('Daily dive done', `Score ${diveScore()}. A new one is waiting tomorrow.`);
    const w = store.get('lowtide.wins') || [];
    if (!w.some(x => x.t === G.t0))
      store.set('lowtide.wins', [...w, { t: G.t0, char: G.char, floor: G.floor, depth: G.depth || 0 }]);
    UI.unlock('captain');
    const nu = UI.unlock('debtor');
    const bk = bank(),
      nx = DEPTHS[G.depth || 0];
    page(
      `<span class="won">${heroPic(G.char)}</span><h1 style="text-align:center">She lets go</h1><p class="lead">Every coin she ever kept slides past you and settles. You have won. It is quiet for exactly as long as it takes to notice that the floor is warm.</p>${nu ? '<p class="lead">A man in a dented top hat is clinging to the anchor line. "You wouldn\'t happen to have seen a large eel?" he says. "With a book?" <b>You can now play as the Debtor.</b></p>' : ''}<button class="btn" data-o="down">Look down</button>`,
    );
    on(o => {
      if (o === 'down') {
        AU.hush();
        AU.sfx('final');
        main.innerHTML = `<div id="under">${img('under')}</div><div class="page"><div class="mid" id="last"><h1>She was only the lid</h1><p class="lead">It has been asleep under her for a very long time. It is not asleep now.</p><p class="lead">Your win is saved: ${G.kills} foes, ${G.relics.length} relics.${nx ? ` Depth ${(G.depth || 0) + 1} is open. ${nx.n}: ${nx.d}` : ' There is no deeper rung than this one. Yet.'}</p><div class="row"><button class="btn" data-o="haul">Bring up the salvage</button><button class="btn low" data-o="deck">See the deck</button></div></div></div>`;
        setTimeout(() => AU.music('trench', 'e'), 2600);
        return;
      }
      if (o === 'haul') {
        AU.music('title');
        page(
          `<h2>What you brought up</h2>${bankHtml(bk)}<div class="row"><button class="btn" data-o="again">Dive again</button><button class="btn low" data-o="deck">See the deck</button></div>`,
        );
        return;
      }
      if (o === 'deck') return showCards('Final deck', G.deck);
      G = null;
      show();
    });
  },
  combat() {
    startCombat();
    if (G.tut) {
      C.en[0].i = 0;
      step = 0;
      C.hand.sort((a, b) => a.uid - b.uid);
    }
    fight();
  },
  learned() {
    page(
      '<h2>That is the whole game</h2><p class="lead">Read what they are about to do, spend your energy, and make your deck better after every fight. Everything else explains itself: tap anything you do not know.</p><button class="btn" data-o="real">Start a real dive</button><button class="btn low" data-o="back">Back to the title</button>',
    );
    on(o => {
      G = null;
      if (o === 'real') {
        leaveRun();
        newRun('diver', (Math.random() * 2 ** 31) | 0);
      }
      show();
    });
  },
};
function end(t, s) {
  const m = Math.max(1, Math.round((Date.now() - G.t0) / 60000));
  page(
    `<span class="won">${heroPic(G.char)}</span><h1 style="text-align:center">${t}</h1><p class="lead">${s}</p><p class="lead">${G.kills} foes beaten, ${G.relics.length} relics, ${G.deck.length} cards, ${m} min since the run began.</p>${bankHtml(bank())}<div class="row"><button class="btn" data-o="again">Dive again</button><button class="btn low" data-o="deck">See the deck</button></div>`,
  );
  on(o => {
    if (o === 'deck') return showCards('Final deck', G.deck);
    G = null;
    show();
  });
}
let touch = false;
addEventListener(
  'pointerdown',
  e => {
    touch = e.pointerType === 'touch';
  },
  true,
);
main.addEventListener('click', async e => {
  const b = e.target.closest('[data-o]');
  if (!b || b.disabled || lock || !onFn) return;
  lock = true;
  try {
    await onFn(b.dataset.o);
  } finally {
    lock = false;
  }
});
document.addEventListener(
  'click',
  e => {
    if (e.target.closest?.('.btn,.opt,.ch,.ib,.pile,[data-pk]')) AU.sfx('click');
  },
  true,
);
// which music goes with this screen. A boss waits in silence: entrance() starts its theme
const tuneOf = a => PLACETUNE[a][G.place?.[a] || 0];
const bossTune = () => AU.music(G.enc[0], 'b', [[tuneOf(G.act), 'c']]);
const tune = () => {
  const x = G ? G.screen : 'title';
  if (!G) AU.music('title');
  else if (x === 'dead') AU.music('');
  else if (x !== 'combat')
    AU.music(tuneOf(G.act), 'c', [
      [tuneOf(G.act), 'f'],
      [bossOf(G.act)[0], 'b'],
    ]);
  else if (G.kind === 'boss' && TUNES[G.enc[0]]) AU.hush();
  else AU.music(tuneOf(G.act), G.kind === 'fight' ? 'f' : 'e', [[tuneOf(G.act), 'c']]);
  AU.low(false);
  if (x === 'reward' && !AU.finishing) AU.sfx('win');
  if (x === 'dead') AU.sfx('lose');
};
function show() {
  if (G) ts = 'title';
  hideTip();
  onFn = null;
  sel = pot = null;
  busy = false;
  C = null;
  if (G) save();
  SCREENS[
    !G
      ? 'title'
      : G.fresh?.length && G.screen !== 'combat' && G.screen !== 'dead' && G.screen !== 'won'
        ? 'relics'
        : G.screen
  ]();
  bar();
  tune();
}
/* ---------- map ---------- */
const nIcon = t => motif({ hold: 'crate', current: 'wave', hunt: 'hook', cut: 'cut' }[t] || 'n_' + t),
  names = l =>
    l
      .map(e => FOES[e].n)
      .filter((x, i, a) => a.indexOf(x) === i)
      .join(' and ');
// A boss fight may be more than one creature, so the name comes from the words on its name card
const bossName = a => BOSS[bossOf(a)[0]].n || FOES[bossOf(a)[0]].n;
const wayOf = n =>
  n.dark
    ? 'You cannot see what is in there.'
    : `${WAYS[n.way].n}. ${n.way === 'brute' ? names(n.enc) + ', bigger than usual. Harder than any elite. Beat it for a rare relic and a rare card.' : WAYS[n.way].d}`;
const about = n =>
  n.type === 'cut'
    ? `${wayOf(n)} You come out further down and miss the rooms on the way.`
    : n.type === 'mark'
      ? `${names(n.enc)}. Meaner than an elite, and you can always swim around it. Guards ${RELICS[n.relic]?.n || 'a relic'}${n.relic ? ': ' + RELICS[n.relic].d : '.'}`
      : n.type === 'elite'
        ? (n.enc ? `${names(n.enc)}. Hard to beat.` : 'Hard to beat.') +
          (n.relic ? ` Guards ${RELICS[n.relic].n}: ${RELICS[n.relic].d}` : ' Guards a relic.')
        : {
            fight:
              'Pearls and a card.' +
              (n.rule
                ? ` ${STATUS[n.rule].n}: ${n.rule === 'bones' ? 'every 3 turns, bones hit everyone for 12.' : STATUS[n.rule].d()}`
                : ''),
            event: 'Could be anything.',
            hunt: G.hunt
              ? `${FOES[G.hunt.id].n} is hiding here with your ${G.hunt.relic ? RELICS[G.hunt.relic].n : G.hunt.gold + ' pearls'}. It is cornered, so it cannot run this time.`
              : '',
            shop: 'Cards, relics and vials for pearls. Remove a card.',
            rest: 'Sleep to heal, or upgrade a card.',
            chest: 'A free relic.',
            hold: 'Push your luck. Better loot the further in you go.',
            current: 'Swim to any room in the next row, or grab 45 pearls.',
          }[n.type] || '';
const NODE = {
  fight: 'Fight',
  elite: 'Elite',
  event: 'Something odd',
  shop: 'Shop',
  rest: 'Air pocket',
  chest: 'Chest',
  hold: 'Cargo hold',
  current: 'Strong current',
  hunt: 'The thief',
  mark: 'Marked monster',
  cut: 'Shortcut',
  ferry: 'The Ferryman',
  boss: 'Boss',
};
const SEA = [
    ['#0d3036', '#0b272d', '#0a2025', '#09191e', '#081317'],
    ['#0a2328', '#091c21', '#08161a', '#071115', '#060d10'],
    ['#1c1526', '#17111f', '#120e19', '#0e0b13', '#0a080d'],
    ['#10301f', '#0d281b', '#0b2119', '#091a15', '#081317'],
    ['#14242f', '#111e28', '#0e1920', '#0b1419', '#081014'],
  ],
  SEAL = ['#5fb5a8', '#4a8d88', '#76649a', '#7fb58a', '#8fa9bb'];
function drawMap(root, live) {
  const H = sideways() ? 64 : 78,
    top = sideways() ? 40 : 60,
    two = ferryHere(),
    step = two ? 128 : 0,
    h = top + ROWS * H + 120 + step,
    go = live ? nextNodes() : [],
    isGo = n => go.some(g => g.r === n.r && g.c === n.c),
    was = n => G.path.some(p => p[0] === n.r && p[1] === n.c),
    pal = SEA[bgOf()];
  const X0 = n => 14 + n.c * 18 + (((n.r * 37 + n.c * 61) % 7) - 3),
    Y0 = n => top + n.r * H + (((n.r * 53 + n.c * 29) % 15) - 7),
    a = placeOf();
  let ln = '';
  const line = (p, q, x2, y2, cut) => {
    const w = was(p) && (!q || was(q)) && (q || G.pos?.r >= ROWS);
    ln += `<path d="M${X0(p)} ${Y0(p)}L${x2} ${y2}" stroke="${w ? K.ochre : cut ? K.coral : K.bone}" stroke-width="${w ? 5 : 3}" stroke-dasharray="${w ? 'none' : '3 9'}" fill="none" vector-effect="non-scaling-stroke" opacity="${w ? 1 : 0.95}"/>`;
  };
  for (const row of G.map)
    for (const n of row)
      if (n) {
        if (n.r === ROWS - 1) line(n, null, 50, top + ROWS * H + 30);
        else
          for (const c of n.to) {
            const m = G.map[hop(n)][c];
            line(n, m, X0(m), Y0(m), n.type === 'cut');
          }
      }
  const bands =
    `<path d="M0 0H100V${h}H0Z" fill="${pal[0]}"/>` +
    pal
      .map((f, i) =>
        !i
          ? ''
          : `<path d="M0 ${(i * h) / 5}Q25 ${(i * h) / 5 - 26} 50 ${(i * h) / 5}T100 ${(i * h) / 5 - 6}V${h}H0Z" fill="${f}"/>`,
      )
      .join('');
  const boss = FOES[bossOf(G.act)[0]],
    bn = bossName(G.act),
    b = { r: ROWS + (two ? 1 : 0), c: 2, type: 'boss' },
    fy = { r: ROWS, c: 2, type: 'ferry' },
    dare = live && canDare() ? G.dare || 0 : -1,
    bet = dare >= 0 && betOk(G.bet || 0) ? G.bet || 0 : 0,
    near = live ? followIn() : 0,
    yB = top + ROWS * H + 45 + step;
  if (two)
    ln += `<path d="M50 ${yB - step}V${yB}" stroke="${G.pos?.r > ROWS ? K.ochre : K.bone}" stroke-width="3" stroke-dasharray="3 9" fill="none" vector-effect="non-scaling-stroke"/>`;
  root.innerHTML = `<div id="map" style="background:${pal[4]}"><div class="mh"><h2>${a.n}</h2><p>${G.depth ? `Depth ${G.depth}. ` : ''}${live ? 'Choose where to dive next' : a.sub}</p>${!G.daily && G.act < ACTS.length - 1 ? `<p class="nx">Below this: ${placeOf(G.act + 1).n}, home of ${bossName(G.act + 1)}</p>` : ''}${near ? `<p class="fol"><i>${motif('follow')}</i>${near > 1 ? `Something is following you. ${near - 1} more fight${near > 2 ? 's' : ''} before it catches up.` : 'Something is right behind you. It joins your next ordinary fight.'}</p>` : ''}${dare >= 0 ? `<div class="asks"><button id="dare" class="d${dare}" aria-pressed="${!!dare}"><i>${motif('doub')}</i>${STAKES[dare].n}</button>${bet || BETS.some((_, i) => i && betOk(i)) ? `<button id="bet" class="${bet ? 'd1' : ''}" aria-pressed="${!!bet}"><i>${motif('bet')}</i>${BETS[bet].n}</button>` : ''}</div>${dare ? `<p class="dd">${STAKES[dare].d}</p>` : ''}${bet ? `<p class="dd">Your bet: ${betSize()} pearls that you ${BETS[bet].d} in your next fight. Win it and get ${betSize() * betPay(bet)} back.</p>` : ''}` : ''}</div><div id="mapin" style="height:${h}px"><svg viewBox="0 0 100 ${h}" preserveAspectRatio="none">${bands}${rep(Math.floor(h / 13), i => `<path d="M0 ${i * 13}Q${12 + (i % 5) * 3} ${i * 13 - 9} 28 ${i * 13 + 3}T58 ${i * 13}T100 ${i * 13 - 4}" fill="none" stroke="${SEAL[bgOf()]}" stroke-width="${(2.6 * (1 - (i * 13) / h) ** 1.3 + 0.5).toFixed(2)}" vector-effect="non-scaling-stroke" opacity=".42"/>`)}</svg><div id="nodes"><svg viewBox="0 0 100 ${h}" preserveAspectRatio="none">${ln}</svg>${G.map
    .flat()
    .filter(Boolean)
    .map(
      n =>
        `<button class="nd ${isGo(n) ? 'go' : ''} ${was(n) ? 'was' : ''} ${['hunt', 'mark', 'cut'].includes(n.type) ? n.type : ''} ${(dare > 0 || bet) && DARES.includes(n.type) ? 'dared' : ''}" style="left:${X0(n)}%;top:${Y0(n)}px" ${isGo(n) ? `data-n="${n.r},${n.c}"` : 'tabindex="-1"'} data-i="${n.r},${n.c}" ${touch ? '' : tipAttr(NODE[n.type], about(n))} aria-label="${NODE[n.type]}">${n.type === 'mark' ? foePic(n.enc[0]) : nIcon(n.type)}${n.rule ? `<em class="rl">${motif(STATUS[n.rule].i)}</em>` : ''}${n.type === 'mark' && n.relic && !was(n) ? `<em class="rl">${motif(RELICS[n.relic].i)}</em>` : ''}</button>`,
    )
    .join(
      '',
    )}${two ? `<button class="nd boss gate ${isGo(fy) ? 'go' : ''} ${was(fy) ? 'was' : ''}" style="left:50%;top:${yB - step}px" ${isGo(fy) ? 'data-n="ferry"' : ''} ${tipAttr('The Ferryman', 'Stands between you and the Duchess. Each turn he asks for something, and uses what you give him. Beat him and he rows you across, and you wake with some HP back.')} aria-label="Boss: The Ferryman">${foePic('ferry')}</button>` : ''}<button class="nd boss ${isGo(b) ? 'go' : ''}" style="left:50%;top:${yB}px" ${isGo(b) ? 'data-n="boss"' : ''} ${tipAttr(bn, 'Waits at the bottom of ' + a.n + '.' + (boss.greed ? ` She counts every relic you carry as stolen, and she can be bought off with pearls. You carry ${G.relics.length} relics and ${G.gold} pearls.` : ''))} aria-label="Boss: ${bn}">${foePic(bossOf(G.act)[0])}</button></div></div><div class="leg">${Object.keys(
    NODE,
  )
    .filter(
      k =>
        !['boss', 'ferry', 'mark'].includes(k) &&
        (k !== 'cut' || G.map.flat().some(n => n?.type === 'cut')) &&
        (k !== 'hunt' || G.hunt),
    )
    .map(k => `<span><i>${nIcon(k)}</i>${NODE[k]}</span>`)
    .join('')}</div></div><div id="ninfo" hidden></div>`;
  const m = root.querySelector('#map');
  m.scrollTop = Math.max(0, (G.pos ? Y0(G.pos) : 0) - 120);
  const info = root.querySelector('#ninfo'),
    dive = n => {
      hideTip();
      AU.sfx('click');
      enterNode(n);
      show();
    };
  root.onclick = e => {
    const ask = live && e.target.closest('#dare,#bet');
    if (ask) {
      if (ask.id === 'dare') G.dare = ((G.dare || 0) + 1) % STAKES.length;
      else G.bet = nextBet();
      AU.sfx((ask.id === 'dare' ? G.dare : G.bet) ? 'coin' : 'click');
      const y = m.scrollTop;
      save();
      drawMap(root, live);
      root.querySelector('#map').scrollTop = y;
      return;
    }
    if (e.target.closest('#ndive')) return dive(go.find(g => g.r + ',' + g.c === info.dataset.at));
    const q = e.target.closest('[data-i]');
    if (!q) {
      if (info && !e.target.closest('[data-n]')) info.hidden = true;
      if (!live) return;
    } else {
      const n = G.map.flat().find(n => n && n.r + ',' + n.c === q.dataset.i),
        g = live && isGo(n),
        slow = n.rule || ['elite', 'hold', 'current', 'hunt', 'mark', 'cut'].includes(n.type);
      if (g && (!slow || (info.dataset.at === q.dataset.i && !info.hidden))) return dive(n);
      root.querySelectorAll('.nd.pick').forEach(x => x.classList.remove('pick'));
      q.classList.add('pick');
      AU.sfx('pick');
      info.dataset.at = q.dataset.i;
      info.hidden = false;
      info.innerHTML = `<i>${n.type === 'mark' ? motif(RELICS[n.relic]?.i || 'skull') : nIcon(n.type)}</i><p><b>${NODE[n.type]}</b> ${about(n)}</p>${g ? '<button class="btn" id="ndive">Dive</button>' : ''}`;
      return;
    }
    if (!live) return;
    const n = e.target.closest('[data-n]');
    if (!n) return;
    hideTip();
    AU.sfx('click');
    enterNode(
      n.dataset.n === 'boss' ? b : n.dataset.n === 'ferry' ? fy : go.find(g => g.r + ',' + g.c === n.dataset.n),
    );
    show();
  };
}
/* ---------- combat view ---------- */
const uel = u => (!u ? null : u === 'p' ? $('#me') : u.j ? $(`.gh[data-g="${u.uid}"]`) : $(`.foe[data-f="${u.uid}"]`));
const pop = (u, t, c, sm) => {
  const el = uel(u);
  if (!el) return;
  const s = document.createElement('span');
  s.className = 'fl' + (sm ? ' sm' : '');
  s.textContent = t;
  s.style.color = c;
  if (+t > 19) s.style.fontSize = Math.min(104, 38 + t * 0.62) + 'px';
  s.style.marginLeft = Math.random() * 50 - 25 + 'px';
  s.style.top = (sm ? 46 : 24) + '%';
  el.append(s);
  setTimeout(() => s.remove(), 1000);
};
const cls = (el, c, ms) => {
  if (!el) return;
  el.classList.remove(c);
  void el.offsetWidth;
  el.classList.add(c);
  setTimeout(() => el.classList.remove(c), ms);
};
const quake = p => {
  const c = $('#cb');
  if (!c || calm) return;
  c.style.setProperty('--q', (4 + p * 15).toFixed(1) + 'px');
  cls(c, 'quake', 420);
  if (p > 0.7)
    try {
      navigator.vibrate?.(40);
    } catch {}
};
const at = u => {
  const el = uel(u)?.querySelector('.pic'),
    o = $('#fxc')?.getBoundingClientRect();
  if (!el || !o) return { x: 0, y: 0, w: 80, h: 80 };
  const m = el.firstElementChild || el,
    r = m.getBoundingClientRect(),
    q = m.naturalWidth ? Math.min(r.width / m.naturalWidth, r.height / m.naturalHeight) : 0,
    w = q ? m.naturalWidth * q : r.width,
    h = q ? m.naturalHeight * q : r.height;
  return { x: r.left - o.left + r.width / 2, y: r.bottom - o.top - h * 0.52, w: Math.min(w, h * 1.3), h };
};
// which effect each attack uses; anything not listed is a plain smash
const CARDFX = {
  d_trail: 'punch',
  d_after: 'ring',
  s_crest: 'splash',
  s_seventh: 'splash',
  k_heave: 'punch',
  k_splash: 'splash',
  b_flash: 'slash',
  b_bolt: 'punch',
  x_knife: 'slash',
  d_rivet: 'punch',
  d_hammer: 'punch',
  d_toll: 'ring',
  d_blow: 'steam',
  d_charge: 'blast',
  d_fuse: 'blast',
  d_implode: 'implode',
  d_trophy: 'pierce',
  s_hook: 'slash',
  s_under: 'splash',
  s_gull: 'claw',
  s_rope: 'slash',
  s_stone: 'punch',
  s_wound: 'claw',
  s_spring: 'splash',
  s_mael: 'splash',
  b_card: 'slash',
  b_double: 'blast',
  b_fist: 'punch',
  b_ante: 'pierce',
  b_dice: 'punch',
  b_bill: 'slash',
  b_split: 'smash',
  b_shark: 'bite',
  b_call: 'ring',
  b_coin: 'punch',
  b_bones: 'claw',
  b_allin: 'blast',
  b_dead: 'slash',
  f_rob: 'blast',
  f_frame: 'slash',
  k_cut: 'slash',
  k_plank: 'splash',
  k_broad: 'blast',
  k_hook: 'slash',
  k_pistol: 'pierce',
  k_drag: 'claw',
  k_alone: 'slash',
  k_grape: 'spikes',
  k_all: 'splash',
  k_gun: 'blast',
  k_parrot: 'claw',
  d_bends: 'implode',
  d_torp: 'blast',
  d_hiss: 'smash',
  d_weight: 'smash',
  f_big: 'blast',
  f_rock: 'smash',
  s_lick: 'splash',
  s_bitter: 'claw',
  s_twist: 'splash',
  s_surge: 'zap',
  f_moon: 'splash',
  f_ninth: 'splash',
  k_together: 'slash',
  k_chum: 'splash',
  k_mutiny: 'pierce',
  k_duel: 'slash',
  f_long: 'splash',
  f_one: 'slash',
  s_drink: 'splash',
  d_pin: 'spark',
  d_drill: 'pierce',
  d_geyser: 'splash',
  d_jet: 'smash',
  s_lap: 'splash',
  s_brack: 'splash',
  s_both: 'splash',
  s_count: 'splash',
  s_suitor: 'splash',
  k_chain: 'slash',
  k_keg: 'blast',
  k_scuttle: 'blast',
  b_mark: 'pierce',
  b_forge: 'slash',
};
const FOEFX = {
  brick: 'smash',
  sprat: 'spit',
  barrel: 'blast',
  sponge: 'splash',
  pan: 'smash',
  seam: 'slash',
  mako: 'bite',
  stalk1: 'spark',
  stalk2: 'claw',
  stalk3: 'bite',
  mort: 'claw',
  dot: 'smash',
  gulp: 'bite',
  ferry: 'smash',
  grudge2: 'claw',
  pale: 'bite',
  gloom: 'bite',
  pike: 'bite',
  dragon: 'spit',
  otter: 'smash',
  weed: 'slash',
  stayed: 'slash',
  forest: 'smash',
  stalk: 'slash',
  shark: 'bite',
  hag: 'bite',
  pod: 'claw',
  boneworm: 'spikes',
  whaler: 'slash',
  collect: 'smash',
  crab: 'claw',
  gull: 'spikes',
  jelly: 'zap',
  slug: 'spit',
  urchin: 'spikes',
  warden: 'smash',
  moray: 'bite',
  mender: 'claw',
  hand: 'slash',
  rat: 'bite',
  cannon: 'blast',
  ghoul: 'slash',
  quarter: 'slash',
  octo: 'smash',
  clam: 'bite',
  purser: 'claw',
  port: 'zap',
  star: 'zap',
  naut: 'claw',
  snuff: 'slash',
  siren: 'ring',
  captain: 'slash',
  coat: 'slash',
  angler: 'bite',
  squid: 'claw',
  worm: 'bite',
  eyes: 'zap',
  mimic: 'bite',
  thirst: 'claw',
  hermit: 'claw',
  gent: 'smash',
  hatch: 'bite',
  cutp: 'bite',
  porter: 'smash',
  ray: 'slash',
  pup: 'slash',
  pockle: 'smash',
  nurse: 'spikes',
  lob: 'claw',
  drum: 'smash',
  butler: 'smash',
  maid: 'slash',
  footman: 'smash',
};
const Qe = [];
let running = null,
  swing = new Set(),
  caster = null,
  lastFoe = null,
  lastG = null;
const drain = async () => {
  while (running) await running;
};
UI.beat = async n => {
  await drain();
  await wait(250 * n);
};
UI.fx = (k, u, v) => {
  if (!$('#cb')) return;
  const p = u === 'p',
    hp = p ? G.hp - (k === 'hit' ? v : 0) : u?.hp,
    bl = p ? C.p.block : u?.block;
  Qe.push({ k, u, v, src: UI.src, hp: Math.max(0, hp), bl });
  if (!running)
    running = (async () => {
      await new Promise(r => setTimeout(r));
      while (Qe.length) {
        try {
          await perform(Qe.shift());
        } catch (e) {
          console.error(e);
        }
      }
      running = null;
    })();
};
// repaint one health bar as its hit lands; the ghost shows what was just lost
const paint = (u, hp, bl) => {
  const el = uel(u)?.querySelector('.hw');
  if (!el) return;
  const p = u === 'p';
  el.outerHTML = hpBar(hp, p ? G.max : u.max, bl, p ? 0 : u.st.brine, u);
};
async function react(e) {
  const { u, v } = e,
    me = u === 'p',
    el = uel(u);
  if (!el) return;
  const pw = Math.min(1, v / (me ? Math.max(18, G.max * 0.28) : 42));
  paint(u, e.hp, e.bl);
  if (e.k === 'blocked') {
    AU.sfx('clank');
    FX.clank(at(u));
    pop(u, 'Blocked', '#a9d2c8', 1);
    cls(el, 'nudge', 200);
    return;
  }
  el.style.setProperty('--k', (me ? -1 : 1) * (8 + pw * 34) + 'px');
  pop(u, v, me ? '#ff9a83' : '#fff7e2');
  if (me) AU.sfx('hurt', pw);
  cls(el, 'hitf', 90 + pw * 110);
  if (pw > 0.22) quake(pw);
  jolt(u, pw);
  if (!calm) await wait(28 + pw * 85);
  cls(el, 'recoil', 380);
  if (me && pw > 0.35) cls($('#cb'), 'ouch', 420);
}
async function perform(e) {
  const { k, u, v } = e,
    cb = $('#cb');
  if (!cb) return;
  const el = uel(u),
    rs = opt.fast ? 2 : 1;
  FX.rate(rs);
  if (k === 'play') {
    caster = CARDS[u.id].y === 'A' ? u.id : null;
    swing.clear();
    lastFoe = null;
    AU.sfx('cast');
    await wait(90);
    return;
  }
  if (k === 'act') {
    swing.clear();
    caster = null;
    lastFoe = u;
    const i = el?.querySelector('.int');
    if (i) {
      i.textContent = v.n;
      i.classList.add('now');
    }
    if (v.d) windUp(u);
    await wait(230);
    if (!v.d) {
      cls(el, 'puffup', 420);
      AU.sfx('foeturn');
      await wait(120);
    }
    return;
  }
  if (k === 'hit' || k === 'blocked') {
    const foe = u !== 'p',
      key = foe ? u.uid : 'p';
    let kind = null,
      from = null;
    if (foe && e.src === 'card' && caster) {
      kind = CARDFX[caster] || 'smash';
      from = 'p';
    } else if (foe && e.src === 'crew') {
      kind = 'blast';
      from = lastG;
    } else if (foe && e.src === 'brine') kind = 'brine';
    else if (foe) kind = 'spark';
    else if (lastFoe) {
      kind = FOEFX[lastFoe.id] || 'smash';
      from = lastFoe;
    }
    if (!kind) {
      AU.sfx('spark', 0.2);
      return react(e);
    }
    const again = swing.has(key);
    if (again) {
      swing.clear();
      await wait(55);
    }
    if (from && !swing.size) cls(uel(from), from === 'p' || from.j ? 'atkR' : 'atkL', 420);
    if (from && !swing.size) {
      if (from === 'p') windUp(from);
      await wait(again ? 40 : 105);
      lunge(from);
    }
    // everyone hit by the same swing is struck together
    const group = [e];
    if (foe && kind !== 'brine') {
      while (Qe.length) {
        const n = Qe[0];
        if (n.k === 'die') {
          group.push(Qe.shift());
          continue;
        }
        if (
          (n.k === 'hit' || n.k === 'blocked') &&
          n.u !== 'p' &&
          n.src === e.src &&
          !group.some(g => g.u === n.u && g.k !== 'die') &&
          !swing.has(n.u.uid)
        )
          group.push(Qe.shift());
        else break;
      }
    }
    const hits = group.filter(g => g.k !== 'die');
    hits.forEach(g => swing.add(g.u === 'p' ? 'p' : g.u.uid));
    const top = Math.max(...hits.map(g => g.v)),
      pw = Math.min(1, top / (foe ? 42 : Math.max(18, G.max * 0.28)));
    const f = from ? at(from) : at(u);
    await Promise.all(hits.map((g, i) => FX.strike(kind, f, at(g.u), Math.min(1, g.v / (foe ? 42 : 24)))));
    AU.sfx(kind, pw);
    await Promise.all(hits.map(react));
    for (const g of group) if (g.k === 'die') await perform({ ...g, k: 'dying' });
    return;
  }
  if (k === 'die' || k === 'dying') {
    if (!el) return;
    const last = C.en.every(x => x.hp <= 0) && !Qe.some(q => q.k === 'die');
    paint(u, 0, 0);
    FX.die(at(u));
    AU.sfx(last ? 'final' : 'die');
    if (last && G.kind === 'boss') AU.finish();
    el.classList.add('dying');
    for (const x of alive()) if (x !== u) jolt(x, 0.12);
    if (last && !calm) {
      FX.rate(rs * 0.45);
      cls(cb, 'finale', 900);
      quake(0.9);
      await wait(420);
      FX.rate(rs);
    } else await wait(110);
    return;
  }
  if (k === 'burst') {
    const p = at('p');
    cb.classList.add('hush');
    AU.sfx('charge');
    FX.charge(p, 560);
    cls(uel('p'), 'brace', 620);
    await wait(560);
    cb.classList.remove('hush');
    AU.sfx('burst');
    FX.burst(p);
    quake(1);
    for (const x of alive()) jolt(x, 0.5);
    shout(`Burst ${v} ×2`);
    await wait(190);
    return;
  }
  if (k === 'owe') {
    AU.sfx('coin');
    FX.coins({ x: at('p').x - 150, y: at('p').y - 60 }, at('p'), Math.min(12, (3 + v / 3) | 0));
    pop(u, `Owe +${v}`, '#ffcb55', 1);
    cls($('#gauge'), 'bump', 260);
    await wait(130);
    return;
  }
  if (k === 'repay') {
    AU.sfx('coin');
    pop(u, `Repaid ${v}`, '#a6dd8e', 1);
    cls($('#gauge'), 'bump', 260);
    await wait(110);
    return;
  }
  if (k === 'pin') {
    AU.sfx('coin');
    FX.coins(at('p'), at(u), Math.min(14, (4 + v / 3) | 0));
    pop(u, 'His problem now', '#ffcb55', 1);
    await wait(220);
    return;
  }
  if (k === 'collect') {
    const b = $('#coll');
    if (b) b.dataset.due = 'now';
    cb.classList.add('hush');
    AU.sfx('charge');
    await wait(520);
    cb.classList.remove('hush');
    shout(`Time's up`);
    AU.sfx('debuff');
    FX.coins(at('p'), { x: at('p').x - 150, y: at('p').y - 60 }, 14);
    await wait(260);
    return;
  }
  if (k === 'vent') {
    AU.sfx('vent');
    FX.bubbles(at('p').x, at('p').y, 12);
    pop(u, `Vent ${v}`, '#f3e6cf', 1);
    await wait(90);
    return;
  }
  if (k === 'block') {
    if (u !== 'p' || !el) paint(u, e.hp, e.bl);
    else paint(u, e.hp, e.bl);
    FX.guard(at(u), v);
    pose(u, 0.03, -0.07, 160);
    AU.sfx('block');
    pop(u, '+' + v, '#a9d2c8', 1);
    await wait(110);
    return;
  }
  if (k === 'heal') {
    if (!v) return;
    paint(u, e.hp, e.bl);
    FX.rise(at(u), '#a6dd8e');
    AU.sfx('heal');
    pop(u, '+' + v, '#a6dd8e', 1);
    await wait(120);
    return;
  }
  if (k === 'st') {
    const st = STATUS[v[0]];
    st.bad ? FX.sink(at(u), v[0] === 'brine' ? '#a9c95a' : undefined) : FX.rise(at(u));
    AU.sfx(st.bad ? 'debuff' : 'buff');
    pop(u, `${st.n} +${v[1]}`, st.bad ? '#e3b8d3' : '#f5d48b', 1);
    await wait(Qe[0]?.k === 'st' ? 70 : 130);
    return;
  }
  if (k === 'press') {
    AU.sfx('press', Math.min(1, C.press / 15));
    pop(u, `Pressure +${v}`, '#f5d48b', 1);
    cls($('#gauge'), 'bump', 260);
    await wait(70);
    return;
  }
  if (k === 'tide') {
    AU.sfx('tide');
    FX.tide(C.tide === 'flow' ? 1 : -1);
    await wait(130);
    return;
  }
  if (k === 'aff') {
    const a = AFFLICT[v[0]];
    AU.sfx('debuff');
    FX.sink(at('p'));
    pop(u, `${v[1]} cards ${a.n}`, '#e3b8d3', 1);
    UI.note(`${a.n} cards: ${a.d}`);
    await wait(150);
    return;
  }
  if (k === 'paid') {
    if (v) FX.coins(at('p'), at(u), Math.min(16, (6 + v / 12) | 0));
    for (let i = 0; i < (v ? 3 : 1); i++) {
      AU.sfx('coin');
      await wait(90);
    }
    await wait(170);
    pop(u, v ? `${v} pearls` : 'Paid', '#ffcb55', 1);
    cls(el, 'puffup', 420);
    UI.note(u.id === 'thirst' ? 'She stops to count it' : '"Much obliged," he says');
    await wait(160);
    units();
    return;
  }
  if (k === 'aboard') {
    addGhost(u);
    const g = at(u);
    FX.bubbles(g.x, g.y, 10);
    AU.sfx('tide');
    pop(u, JOBS[u.j].n, '#8fd6cc', 1);
    await wait(190);
    return;
  }
  if (k === 'order') {
    swing.clear();
    caster = null;
    lastFoe = null;
    lastG = u;
    if (u.j !== 'gun') {
      cls(el, 'puffup', 420);
      if (u.j === 'cook') pop(u, 'Draw +1', '#f5d48b', 1);
      await wait(u.j === 'cook' ? 200 : 110);
    }
    return;
  }
  if (k === 'over') {
    if (!el) return;
    const g = at(u);
    el.classList.add('overb');
    AU.sfx('splash', 0.7);
    await wait(210);
    FX.bubbles(g.x, g.y + 40, 22);
    pop('p', `${JOBS[u.j].n} overboard`, '#8fd6cc', 1);
    await wait(130);
    el.remove();
    return;
  }
  if (k === 'spend' || k === 'tipped') {
    AU.sfx(k === 'spend' ? 'vent' : 'coin');
    pop(u, k === 'spend' ? `Spend ${v}` : `${v} pearls`, '#f3e6cf', 1);
    if (k === 'spend') cls($('#gauge'), 'bump', 260);
    await wait(90);
    return;
  }
  if (k === 'flip') {
    AU.sfx('coin');
    shout(v);
    await wait(320);
    return;
  }
  if (k === 'swap') {
    AU.sfx('buff');
    crewView();
    cls(el, 'puffup', 420);
    await wait(90);
    return;
  }
  if (k === 'change' || k === 'spill') {
    const was = at(u);
    AU.sfx(k === 'change' ? 'burst' : 'splash', 0.6);
    FX.bubbles(was.x, was.y, 26);
    quake(0.4);
    units();
    for (const e of k === 'spill' ? v : [u]) cls(uel(e), 'puffup', 420);
    UI.note(u.id === 'hatch' ? 'It hatches' : k === 'spill' ? 'It was three rats in a coat' : 'The teapot breaks');
    await wait(420);
    return;
  }
  if (k === 'arrive') {
    // the lights go, and then there is one more of them
    cb.classList.add('hush');
    AU.sfx('charge');
    await wait(calm ? 120 : 520);
    units();
    cls(uel(u), 'loom', 900);
    cb.classList.remove('hush');
    AU.sfx('burst');
    quake(0.8);
    shout('It found you');
    await wait(calm ? 200 : 620);
    return;
  }
  if (k === 'swallow' || k === 'spit') {
    // the dark closes over you, and when it opens you are somewhere else
    const inn = k === 'swallow',
      sh = document.createElement('div');
    sh.id = 'gulp';
    cb.append(sh);
    AU.sfx('charge');
    lunge(u);
    await wait(calm ? 120 : 430);
    const bg = cb.querySelector('.bg');
    bg.src = `img/bg${inn ? 5 : bgOf()}.webp`;
    cb.classList.toggle('inside', inn);
    wasHp.delete(u.uid);
    units();
    await bg.decode?.().catch(() => 0);
    AU.sfx(inn ? 'splash' : 'burst');
    quake(inn ? 0.5 : 1);
    sh.classList.add('open');
    shout(inn ? 'Swallowed' : 'Out');
    setTimeout(() => sh.remove(), 420);
    await wait(inn ? 520 : 420);
    if (!inn) UI.note('You come out holding 20 pearls that were not yours');
    return;
  }
  if (k === 'rage') {
    cb.classList.add('hush');
    AU.sfx('charge');
    windUp(u);
    await wait(420);
    cb.classList.remove('hush');
    AU.sfx('burst');
    lunge(u);
    quake(1);
    shout(FOES[u.id].rage || BOSS[u.id]?.rage || (u.id === 'pale' ? 'Awake' : 'Enough'));
    units();
    await wait(620);
    return;
  }
  if (k === 'flee') {
    AU.sfx('splash', 0.5);
    el?.classList.add('flee');
    pop(u, 'Got away', '#ffcb55', 1);
    await wait(520);
    return;
  }
  if (k === 'steal') {
    AU.sfx('debuff');
    FX.coins(at('p'), at(u), 4);
    pop(u, 'Stolen', '#ffcb55', 1);
    UI.note(`It takes ${v}. Beat it to get it back.`);
    await wait(420);
    return;
  }
  if (k === 'relight') {
    if (!el) return;
    el.classList.remove('dying', 'dead');
    wasHp.delete(u.uid);
    AU.sfx('buff');
    units();
    FX.rise(at(u));
    pop(u, u.id === 'stalk' ? 'Grows back' : FOES[u.id].again ? 'Back again' : 'Relit', '#ffcb55', 1);
    if (FOES[u.id].again) UI.note('Finish them within a turn of each other, or they come back');
    else if (u.id !== 'stalk') UI.note('The other lamp relights it. Put both out in the same turn.');
    await wait(420);
    return;
  }
  if (k === 'foes') {
    AU.sfx('foeturn');
    return;
  }
  if (k === 'sync' && !Qe.length) {
    units();
    sync();
  }
}
const shout = t => {
  const b = $('#ban');
  if (!b) return;
  b.innerHTML = `<span class="shout">${t}</span>`;
  setTimeout(() => {
    if (b.isConnected && b.querySelector('.shout')) b.innerHTML = '';
  }, 900);
};
const ghostTip = g =>
  tips([
    [
      'Orders',
      C.ordered === C.turn
        ? 'You have given your order this turn. You get another next turn.'
        : 'Once a turn, tap a ghost and he does his job right now, for free. He still does it again at the end of your turn.',
    ],
    [
      `${JOBS[g.j].n}`,
      g.j === 'gun'
        ? `At the end of your turn he hits the enemy with the least HP for ${jobVal(g)}.`
        : g.j === 'bos'
          ? `At the end of your turn he gives you ${jobVal(g)} Block.`
          : g.j === 'look'
            ? 'At the end of your turn he points at the enemy with the most HP. It is Vulnerable on your next turn.'
            : 'At the end of your turn he cooks, and you draw 1 more next turn.',
    ],
    [
      'Overboard',
      'Some cards let you throw a ghost over the side for a bigger effect. Enemies only hit him if you have Cover.',
    ],
  ]);
const ghostNum = g =>
  `<i>${motif({ gun: 'n_fight', bos: 'plate', cook: 'n_rest', look: 'spyglass' }[g.j])}</i>${g.j === 'cook' ? '+1' : g.j === 'look' ? '' : jobVal(g)}`;
const addGhost = g => {
  const w = $('#crew');
  if (!w || uel(g)) return;
  const b = document.createElement('button');
  b.className = 'gh in';
  b.dataset.g = g.uid;
  b.dataset.j = g.j;
  b.dataset.tip = ghostTip(g);
  b.setAttribute('aria-label', JOBS[g.j].n);
  b.innerHTML = `<span class="pic">${img('g_' + g.j)}</span><b class="gn">${ghostNum(g)}</b>`;
  w.append(b);
  setTimeout(() => b.classList.remove('in'), 400);
};
const crewView = () => {
  const w = $('#crew');
  if (!w) return;
  w.classList.toggle('can', canOrder());
  for (const b of [...w.children]) if (!C.crew.some(g => g.uid === b.dataset.g)) b.remove();
  for (const g of C.crew) {
    addGhost(g);
    const b = uel(g);
    b.dataset.tip = ghostTip(g);
    if (b.dataset.j !== g.j) {
      b.dataset.j = g.j;
      b.querySelector('.pic').innerHTML = img('g_' + g.j);
    }
    b.querySelector('.gn').innerHTML = ghostNum(g);
  }
};
// Choosing who goes over the side: tap a ghost, or keep them all
let gres = null;
UI.ghost = async l => {
  await drain();
  if (!$('#crew')) return l[0];
  units();
  $('#crew').classList.add('pick');
  $('#keep').hidden = false;
  hideTip();
  return new Promise(r => {
    gres = g => {
      gres = null;
      $('#crew')?.classList.remove('pick');
      if ($('#keep')) $('#keep').hidden = true;
      r(g);
    };
  });
};
main.addEventListener('click', e => {
  if (!gres) return;
  const b = e.target.closest('.gh');
  if (b) gres(C.crew.find(g => g.uid === b.dataset.g));
  else if (e.target.closest('#keep')) gres(null);
});
const statuses = st =>
  Object.keys(st)
    .filter(k => st[k])
    .map(k => {
      const s = STATUS[k];
      return `<span class="sb"><i>${motif(s.i)}</i>${s.flag ? '' : st[k]}</span>`;
    })
    .join('');
const nowOn = (st, bl) => [
  ...(bl ? [[`Now: Block ${bl}`, KEYWORDS.Block]] : []),
  ...Object.keys(st)
    .filter(k => st[k])
    .map(k => {
      const s = STATUS[k];
      return [`Now: ${s.n}${s.flag ? '' : ' ' + st[k]}`, s.d ? s.d(st[k]) : KEYWORDS[s.n]];
    }),
];
// Everything about one enemy: its next move in full, what each effect means, and what is on it now
function foeTip(e) {
  if (has('blind'))
    return tips([
      [FOES[e.id].n, 'You cannot see what it will do. Watch how it stands: it looms before a big blow.'],
      ...nowOn(e.st, e.block),
    ]);
  const d = FOES[e.id],
    m = foeMove(e),
    say = [],
    more = [],
    eff = (o, who) => {
      for (const k in o || {}) {
        const n = STATUS[k].n;
        say.push(`${who} ${o[k]} ${n}`);
        more.push([n, KEYWORDS[n] || STATUS[k].d((e.st[k] || 0) + o[k])]);
      }
    };
  if (m.d) say.push(`Attacks for ${calcHit(e, null, m.d)}${m.x ? `, ${m.x} times` : ''}`);
  if (m.row)
    say.push(
      `Hits ${alive().find(o => o.id === d.ex) ? FOES[d.ex].n : 'nobody'} for ${m.row + (e.st.str || 0)}. Not you, this time`,
    );
  if (m.wall)
    say.push(
      m.d ? 'Uses up all its Block. Break the Block and the wall does nothing' : 'The wall is down, so nothing happens',
    );
  if (m.boom) say.push('Then there is nothing left of it');
  if (e.st.dazed) say.push('Does nothing this turn');
  if (m.swallow) say.push('Then swallows you. You fight from inside until you cut your way out');
  if (giftNow(e)) say.push(`Plays your card for ${calcHit(e, null, e.st.gifta)} more`);
  if (m.b) say.push(`Gains ${m.b} Block`);
  if (m.h) say.push(`Heals ${m.h} HP`);
  eff(m.self, 'Gains');
  eff(m.all, 'Gives every enemy');
  eff(m.st, 'Gives you');
  if (m.add) {
    const c = { id: m.add[0], up: 0 };
    say.push(`Puts ${m.add[1]} ${CARDS[c.id].n} in your discard pile for this fight`);
    more.push([CARDS[c.id].n, text(c).replace(/<[^>]+>/g, '')], ...explain(c));
  }
  if (m.mend) say.push(`Heals every enemy ${m.mend} HP`);
  if (m.guard) say.push(`Gives every enemy ${m.guard} Block`);
  if (m.filch) say.push(`Takes ${m.filch} of your pearls`);
  if (m.snatch) say.push('Takes one of your relics. Beat it to get the relic back');
  if (m.flee) say.push('Gets away with everything it took');
  else if (!G.cornered && d.m.some(x => x.flee)) {
    const n = d.m.findIndex(x => x.flee) - e.i;
    more.push(['Thief', `Runs off in ${n} turn${n > 1 ? 's' : ''}. Beat it first and you get everything back.`]);
  }
  if (m.grow) say.push(`Grows back up to ${m.grow} Stalks`);
  if (m.steal) say.push('Steals your best card from your draw or discard pile. Beat it to get the card back');
  if (m.aff) {
    const a = AFFLICT[m.aff[0]];
    say.push(`Makes ${m.aff[1]} of your cards ${a.n}`);
    more.push([a.n, a.d]);
  }
  if (!say.length) {
    const l = e.ph ? d.m2 : d.m,
      x = l[(e.i + 1) % l.length];
    say.push('Does nothing this turn', `Next turn: ${x.n}${x.d ? ` for ${calcHit(e, null, x.d)} damage` : ''}`);
  }
  if (m.toll && !e.paid) {
    const z = m.easy;
    more.push([
      'His offer',
      `${TOLL[m.toll].ask()} and he only ${[z.d && `hits for ${calcHit(e, null, z.d)}`, z.b && `gains ${z.b} Block`].filter(Boolean).join(' and ')}. ${TOLL[m.toll].but}`,
    ]);
  } else if (m.worst) more.push(['Her worst attack', `Pay her ${payPrice()} pearls and she skips it.`]);
  if (e.paid && !d.pay) more.push(['Paid', 'He keeps his side of it. This turn.']);
  else if (e.paid) more.push(['Paid', 'She is too busy counting to hurt you.']);
  if (d.m2 && !e.ph && !d.shed && !d.ex && !d.gulp && !d.sleeps)
    more.push(['Second wind', 'Switches to a new set of moves at half HP.']);
  return tips([[`${d.n}: ${m.n}`, say.join('. ') + '.'], ...more, ...nowOn(e.st, e.block)]);
}
// What the Ferryman asks for, and the catch
const TOLL = {
  gold: {
    ask: () => `Pay him ${payPrice()} pearls`,
    but: 'It makes him 1 Strength stronger, and he asks for more next time.',
  },
  hp: { ask: () => `Give him ${payPrice()} HP`, but: 'He heals twice what you lose.' },
  card: {
    ask: () => 'Give him a card',
    but: 'You lose it for this fight, and he plays it next turn. A card that cannot be played does him no good at all.',
  },
};
function intent(e) {
  if (has('blind')) return `<div class="int"><i>${motif('blind')}</i></div>`;
  const m = foeMove(e),
    o = [],
    ic = k => `<i>${motif(k)}</i>`;
  if (m.flee) o.push(ic('ferry') + 'Leaves');
  if (m.d) o.push(`${ic('n_fight')}${calcHit(e, null, m.d)}${m.x ? '×' + m.x : ''}`);
  if (m.row)
    o.push(
      `${ic('n_fight')}${m.row + (e.st.str || 0)}<small>${alive().some(o => o.id === FOES[e.id].ex) ? FOES[FOES[e.id].ex].n : 'nobody'}</small>`,
    );
  if (m.swallow) o.push(ic('tooth'));
  if (giftNow(e)) o.push('+' + calcHit(e, null, e.st.gifta));
  if (m.b) o.push(ic('plate'));
  if (m.self || m.all) o.push(ic('fist'));
  if (m.st) o.push(ic('feather'));
  if (m.add) o.push(ic('worm'));
  if (m.steal || m.snatch) o.push(ic('hook'));
  if (m.filch) o.push(ic('coin'));
  if (m.guard) o.push(ic('plate') + 'All');
  if (m.grow) o.push(ic('kelp'));
  if (m.aff) o.push(ic('knot'));
  if (m.h) o.push(ic('heart'));
  if (m.mend) o.push(ic('heart') + 'All');
  if (!o.length) o.push(ic('n_event'));
  return `<div class="int ${m.worst ? 'worst' : ''}">${o.join('')}</div>`;
}
const wasHp = new Map(),
  hpBar = (hp, max, bl, br, u) => {
    const id = u === 'p' ? 'p' : u?.uid,
      was = wasHp.get(id) ?? hp;
    wasHp.set(id, hp);
    return `<div class="hw" style="--hpx:${(hp / max) * 100}%">${bl ? `<span class="blk">${motif('plate')}<b>${bl}</b></span>` : ''}<div class="hp ${bl ? 'bk' : ''} ${br ? 'br' : ''}" style="--br:${br ? (Math.min(br, hp) / max) * 100 : 0}%">${was > hp ? `<s style="--f:${was / max};--g:${hp / max}"></s>` : ''}<u style="transform:scaleX(${hp / max})"></u><span>${hp}/${max}</span></div></div>`;
  };
// Which picture: a shape changer has a second one
const foeId = e => (FOES[e.id].pic || e.id) + (e.ph && (FOES[e.id].shed || FOES[e.id].gulp) ? '2' : '');
const foeHtml = e =>
  `<button class="unit foe" data-b="${BODYOF[e.id] || 'stand'}" data-f="${e.uid}" data-p="${foeId(e)}" style="--sc:${FOES[e.id].s || 1}" aria-label="${FOES[e.id].n}"><div class="it"></div><div class="pic ${['gull', 'jelly', 'angler', 'squid', 'moray', 'thirst', 'octo', 'port', 'star', 'naut', 'nurse', 'cutp', 'ray'].includes(e.id) ? 'drift' : ''}">${foePic(foeId(e))}</div><div class="inf"></div></button>`;
// Keep the creatures on screen in step with the fight: some climb out of a coat, some turn into something else
const foesView = () => {
  const w = $('#foes');
  if (!w) return;
  const have = [...w.children].map(b => b.dataset.f + b.dataset.p).join(),
    want = C.en.map(e => e.uid + foeId(e)).join();
  if (have === want) return;
  const old = Object.fromEntries([...w.children].map(b => [b.dataset.f + b.dataset.p, b]));
  w.replaceChildren(
    ...C.en.map(e => {
      const b = old[e.uid + foeId(e)];
      if (b) return b;
      const d = document.createElement('div');
      d.innerHTML = foeHtml(e);
      return d.firstElementChild;
    }),
  );
  w.className = 'n' + C.en.length;
};
function fight() {
  aim = 0;
  past.length = 0;
  pv = null;
  Qe.length = 0;
  wasHp.clear();
  els.clear();
  main.innerHTML = `<div id="cb">${scene(bgOf())}<div id="water">${rep(7, i => `<i style="top:${8 + i * 11}%;--t:${3.2 + ((i * 7) % 4)}s;--w:-${i * 1.3}s;--l:${90 + ((i * 53) % 120)}px"></i>`)}</div><div id="gauge"></div><div id="teach" hidden></div><div id="coach" hidden></div><div id="hint"></div><button class="btn" id="pay" hidden></button><button class="btn" id="keep" hidden>Tap a ghost to throw, or keep them</button><div id="field"><div id="crew"></div><div class="unit ${G.char === 'debt' ? 'owes' : ''}" id="me">${G.char === 'debt' ? `<div id="coll" data-due="0" aria-hidden="true">${img('g_coll')}</div>` : ''}<div class="it"></div><div class="pic">${heroPic(G.char)}</div><div class="inf"></div></div><div id="foes" class="n${C.en.length} ${C.en.some(e => FOES[e.id].ex) ? 'pair' : ''}">${C.en.map(foeHtml).join('')}</div></div>
 <div id="deckrow"><div id="hand"></div><div class="side" id="lft"><span id="en"></span><button class="pile" data-a="draw" data-k aria-label="Draw pile"></button></div><div class="side" id="rgt"><button class="btn low" id="un" aria-label="Undo" hidden>Undo</button><button class="btn" id="et">End turn</button><span class="ps"><button class="pile" data-a="exh" aria-label="Exhausted cards"></button><button class="pile" data-a="disc" data-k aria-label="Discard pile"></button></span></div></div><canvas id="fxc"></canvas><svg id="arrow"></svg><div id="ban"></div></div>`;
  FX.init($('#fxc'));
  alivePics();
  $('#cb').classList.add('enter');
  setTimeout(() => $('#cb')?.classList.remove('enter'), 1100);
  AU.sfx('deal');
  sync();
  if (G.stake) $('#cb').classList.add('staked');
  if (C.over) return after(); // relics can end a fight before the first card
  const boss = G.kind === 'boss' && BOSS[G.enc[0]];
  if (boss) entrance(G.enc[0]);
  else
    banner(
      (G.kind === 'fight' ? 'Fight' : FOES[G.enc[0]].n) +
        (G.stake ? `<small>${STAKES[G.stake].n}</small>` : '') +
        (G.wager ? `<small>${BETS.find(b => b.k === G.wager.k).n}</small>` : '') +
        (G.chase ? `<small>Last ${G.chase} turns, or beat it</small>` : ''),
    );
}
const banner = t => {
  const b = $('#ban');
  if (b) {
    b.innerHTML = `<span>${t}</span>`;
    setTimeout(() => {
      if (b.isConnected) b.innerHTML = '';
    }, 1000);
  }
};
const els = new Map(),
  pile = (n, w) => `${n ? backPic('b1') + (n > 1 ? backPic('b2') : '') : ''}<b>${n}<small>${w}</small></b>`;
// Living pictures. Each creature is one still picture, cut into thin rows that slide, so arms trail, kelp leans and
// chests breathe. Two springs on top (lean and squash) carry every wind-up, blow and flinch.
const live = new Map(); // .pic element -> its body
// Row by row: v is 0 at the top and 1 at the bottom, t is seconds. Gives [sideways, width], in body heights.
const IDLE = {
  float: (v, t) => [0.03 * Math.sin(t * 2.1 - v * 5) * v ** 1.4, 1 + 0.018 * Math.sin(t * 2.1 - v * 3)],
  swim: (v, t) => [0.011 * Math.sin(t * 3.2 - v * 6), 1 + 0.022 * Math.sin(t * 3.2)],
  sway: (v, t) => [0.05 * Math.sin(t * 1.3 - (1 - v) * 2.6) * (1 - v) ** 1.5, 1],
  crawl: (v, t) => [0.006 * Math.sin(t * 2.4 + v * 9) * v, 1 + 0.01 * Math.sin(t * 4.1)],
  stand: (v, t) => [
    0.008 * Math.sin(t * 1.1) * (1 - v),
    1 + 0.022 * Math.sin(t * 1.9) * Math.exp(-(((v - 0.42) / 0.14) ** 2)),
  ],
  heavy: (v, t) => [0.004 * Math.sin(t * 0.8) * (1 - v), 1 + 0.02 * Math.sin(t * 1.2) * Math.sin(Math.PI * v)],
  hang: (v, t) => [0.035 * Math.sin(t * 1.5) * v, 1],
};
const PIVOT = { float: 0.45, swim: 0.5, hang: 0.05 }; // where a lean turns around; everyone else stands on the floor
const SOFT = { heavy: 0.55, hang: 0.8, stand: 0.85, crawl: 0.8, float: 1.3, sway: 1.5 };
const spring = (s, k, dt, stiff, damp) => {
  s[k + 'v'] += (-(s[k] - s[k + 't']) * stiff - s[k + 'v'] * damp) * dt;
  s[k] += s[k + 'v'] * dt;
};
const bodyOf = u => live.get(uel(u)?.querySelector('.pic'));
// A blow: pw from 0 to 1, away from whoever struck
const jolt = (u, pw) => {
  const s = bodyOf(u);
  if (!s) return;
  s.leanv += s.dir * (0.6 + pw * 2.6) * s.soft;
  s.sqv -= (0.4 + pw * 1.8) * s.soft;
  s.rip = pw;
  s.ript = 0;
};
// Hold a pose for a moment, then let the springs bring it home
const pose = (u, lean, sq, ms) => {
  const s = bodyOf(u);
  if (!s) return;
  s.hold = [s.dir * lean, sq];
  clearTimeout(s.holdT);
  s.holdT = setTimeout(() => (s.hold = null), opt.fast ? ms * 0.5 : ms);
};
const windUp = u => pose(u, 0.13, -0.09, 340);
const lunge = u => pose(u, -0.17, 0.08, 170);
// How it carries itself: looming before a big blow, sagging when nearly done
function mood2(s) {
  const e = s.u === 'p' ? null : C?.en.find(e => e.uid === s.u);
  s.weak = s.u === 'p' ? (G ? G.hp / G.max < 0.3 : 0) : e ? e.hp > 0 && e.hp / e.max < 0.3 : 0;
  const m = e && e.hp > 0 && C.phase === 'you' ? foeMove(e) : null;
  s.loom = m && (m.worst || (m.d && calcHit(e, null, m.d) * (m.x || 1) >= Math.max(16, G.max * 0.22)));
}
function findBodies() {
  for (const p of live.keys()) if (!p.isConnected) live.delete(p);
  for (const p of document.querySelectorAll('#cb .pic')) {
    const im = p.querySelector('img'),
      un = p.closest('.unit,.gh');
    if (!im?.complete || !im.naturalWidth || !un) continue;
    let s = live.get(p);
    if (!s || s.im !== im) {
      const me = un.id === 'me',
        gh = un.matches('.gh'),
        b = gh ? 'float' : me ? 'stand' : BODYOF[C.en.find(e => e.uid === +un.dataset.f)?.id] || 'stand';
      un.dataset.b = b;
      p.querySelector('canvas')?.remove();
      const cv = document.createElement('canvas');
      cv.setAttribute('aria-hidden', 'true');
      p.append(cv);
      s = {
        im,
        cv,
        b,
        u: me ? 'p' : gh ? un.dataset.g : +un.dataset.f,
        dir: me || gh ? -1 : 1,
        soft: SOFT[b] || 1,
        ph: Math.random() * 9,
        w: 0,
        lean: 0,
        leanv: 0,
        leant: 0,
        sq: 0,
        sqv: 0,
        sqt: 0,
        rip: 0,
        ript: 9,
        fidget: 2 + Math.random() * 6,
      };
      live.set(p, s);
    }
    mood2(s);
    const W = p.clientWidth,
      H = p.clientHeight;
    if (!W || !H || (s.W === W && s.H === H)) continue;
    s.W = W;
    s.H = H;
    const dpr = Math.min(2, devicePixelRatio || 1),
      k = Math.min(W / im.naturalWidth, H / im.naturalHeight) * dpr,
      w = (s.w = Math.max(1, Math.round(im.naturalWidth * k))),
      h = (s.h = Math.max(1, Math.round(im.naturalHeight * k)));
    s.px = Math.round(h * 0.3);
    s.py = Math.round(h * 0.16);
    s.src = document.createElement('canvas');
    s.src.width = w;
    s.src.height = h;
    const x = s.src.getContext('2d');
    x.imageSmoothingQuality = 'high';
    x.drawImage(im, 0, 0, w, h);
    s.cv.width = w + s.px * 2;
    s.cv.height = h + s.py + 4;
    s.cv.style.width = s.cv.width / dpr + 'px';
    s.cv.style.height = s.cv.height / dpr + 'px';
    s.c = s.cv.getContext('2d');
    p.classList.add('live');
  }
}
function drawBody(s, t, dt) {
  const { c, w, h, px, b } = s;
  s.fidget -= dt;
  if (s.fidget < 0) {
    s.fidget = 3 + Math.random() * 7;
    s.leanv += (Math.random() - 0.5) * 0.7 * s.soft;
    s.sqv += Math.random() * 0.45 * s.soft;
  }
  const [hl, hs] = s.hold || [0, 0];
  s.leant = hl + (s.loom ? -0.035 * s.dir : 0) + (s.weak ? 0.03 * s.dir : 0);
  s.sqt = hs + (s.loom ? 0.035 : 0) - (s.weak ? 0.045 : 0);
  spring(s, 'lean', dt, 150, s.hold ? 20 : 8);
  spring(s, 'sq', dt, 190, s.hold ? 20 : 10);
  s.lean = Math.max(-0.3, Math.min(0.3, s.lean));
  s.sq = Math.max(-0.16, Math.min(0.14, s.sq));
  s.ript += dt;
  const piv = PIVOT[b] ?? 1,
    tt = t * (s.weak ? 0.7 : s.loom ? 1.5 : 1) + s.ph,
    rip = s.ript < 0.9 ? s.rip * 0.05 * s.soft * Math.exp(-5 * s.ript) : 0,
    shake = s.weak ? 0.0035 * Math.sin(t * 31 + s.ph) : 0,
    sy = 1 + s.sq,
    fat = 1 - s.sq * 0.6,
    f = IDLE[b],
    st = 3;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, s.cv.width, s.cv.height);
  c.setTransform(1, 0, 0, sy, 0, s.py + h * (1 - sy));
  for (let y = 0; y < h; y += st) {
    const v = y / h,
      [dx, sx] = f(v, tt),
      ww = w * sx * fat,
      lean = s.lean * (piv === 1 ? (1 - v) ** 1.25 : piv - v),
      x = px + w / 2 - ww / 2 + (dx + lean + shake + rip * Math.sin(s.ript * 34 - v * 9)) * h,
      n = Math.min(st + 1, h - y);
    c.drawImage(s.src, 0, y, w, n, x, y, ww, n);
  }
}
let aliveOn = false,
  tick = 0,
  lastT = 0;
function alivePics() {
  if (calm || aliveOn) return;
  aliveOn = true;
  const go = now => {
    if (!$('#cb')) {
      aliveOn = false;
      live.clear();
      return;
    }
    requestAnimationFrame(go);
    if (tick++ % 12 === 0 && C) findBodies();
    const busyBody = [...live.values()].some(s => s.hold || s.ript < 0.9 || Math.abs(s.leanv) > 0.12);
    if (!busyBody && tick % 2) return; // half the frames are plenty while everyone is only breathing
    const dt = Math.min(0.034, (now - lastT) / 1000);
    lastT = now;
    for (const s of live.values()) if (s.w) drawBody(s, now / 1000, dt);
  };
  requestAnimationFrame(go);
}
// A boss gets a proper introduction: the lights drop, a shape walks in, then the name. A tap skips it
async function entrance(id) {
  const cb = $('#cb'),
    b = BOSS[id],
    say = typeof b.say === 'function' ? b.say() : b.say,
    d = document.createElement('div');
  let skip = null;
  const until = ms => Promise.race([wait(ms), new Promise(r => (skip = r)).then(() => 'skip')]);
  d.id = 'intro';
  d.innerHTML = `<div class="nm3"><small>${b.sub}</small><h2>${b.n || FOES[id].n}</h2><p>${say}</p></div>`;
  d.onclick = e => {
    e.stopPropagation();
    d.skipped = 1;
    skip?.();
  };
  busy = true;
  cb.classList.remove('enter');
  cb.classList.add('arrive');
  cb.append(d);
  AU.sfx('charge');
  await until(calm ? 200 : 950);
  if (cb.isConnected) bossTune();
  if (!d.skipped && cb.isConnected) {
    cb.classList.add('seen');
    AU.sfx('burst');
    quake(0.9);
    for (const e of C.en) lunge(e);
    await until(calm ? 1200 : 2300);
  }
  if (!cb.isConnected) return;
  d.classList.add('out');
  cb.classList.remove('arrive', 'seen');
  setTimeout(() => d.remove(), 300);
  busy = false;
  sync();
}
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
// The first time a word turns up in a fight, say what it means
const taught = new Set(store.get('lowtide.taught') || []);
let teachT = 0;
const teach = () => {
  if (G.tut) return;
  const all = [
    ...Object.keys(C.p.st)
      .filter(k => C.p.st[k] > 0)
      .map(k => [k, C.p.st[k]]),
    ...alive().flatMap(e =>
      Object.keys(e.st)
        .filter(k => e.st[k] > 0)
        .map(k => [k, e.st[k]]),
    ),
  ];
  const n = all.find(([k]) => !taught.has(k) && STATUS[k]);
  if (!n || Date.now() < teachT) return;
  const [k, v] = n,
    q = STATUS[k],
    t = $('#teach');
  if (!t) return;
  taught.add(k);
  store.set('lowtide.taught', [...taught]);
  teachT = Date.now() + 6500;
  t.innerHTML = `<i>${motif(q.i)}</i><p><b>${q.n}</b> ${brief(q.n, q.d ? q.d(v) : KEYWORDS[q.n] || '')}</p>`;
  t.hidden = false;
  clearTimeout(teach.t);
  teach.t = setTimeout(() => {
    t.hidden = true;
  }, 6500);
};
const incHtml = () => {
  if (has('blind')) return '';
  const x = incoming();
  return x.raw || x.self
    ? `<div class="int me ${x.net ? '' : 'ok'}" data-tip="${`Coming at you|Enemies attack for ${x.raw - x.fall}.${x.fall ? ` Falling bones hit for ${x.fall}.` : ''}${x.stop ? ` Block stops ${x.stop}.` : ''}${x.self ? ` You lose ${x.self} from your own cards, Pressure or debt.` : ''} You ${x.net ? `will lose ${x.net} HP if you end your turn now.` : 'will not lose any HP.'}`}"><i>${motif(x.net ? 'n_fight' : 'plate')}</i>${x.net ? '−' + x.net : 'Safe'}</div>`
    : '<div class="int me ok"><i>' + motif('plate') + '</i>Safe</div>';
};
function units() {
  if (!C || !$('#cb')) return;
  bar();
  crewView();
  foesView();
  if (aim >= alive().length) aim = 0;
  const tgt = (sel && CARDS[sel.id].t) || (pot != null && POTIONS[G.potions[pot]]?.t);
  $('#me .it').innerHTML = C.phase === 'you' || (busy && C.phase !== 'foe') ? incHtml() : '';
  $('#me .inf').innerHTML =
    hpBar(G.hp, G.max, C.p.block, C.phase === 'foe' || has('blind') ? 0 : incoming().net, 'p') +
    `<div class="sts">${statuses(C.p.st)}</div>`;
  for (const e of C.en) {
    const el = uel(e);
    if (e.hp > 0) {
      el.dataset.tip = foeTip(e);
      el.setAttribute('aria-label', el.dataset.tip.replace(/[|¦]/g, '. '));
    } else delete el.dataset.tip;
    el.classList.toggle('dead', e.hp <= 0);
    el.classList.toggle('aim', !!tgt && alive()[aim] === e);
    el.querySelector('.it').innerHTML = e.hp > 0 ? intent(e) : '';
    el.querySelector('.inf').innerHTML =
      hpBar(e.hp, e.max, e.block, e.st.brine, e) + `<div class="sts">${statuses(e.st)}</div>`;
  }
  const pf = wantsPay(),
    pb = $('#pay');
  pb.hidden = !pf || (C.phase !== 'you' && !busy);
  if (pf) {
    const n = payPrice();
    const q = foeMove(pf),
      tl = TOLL[q.toll];
    pb.innerHTML = `<i>${motif({ hp: 'drop', card: 'book' }[q.toll] || 'coin')}</i>${tl ? tl.ask() : `Pay her ${n} pearls`}`;
    pb.disabled = !canPay() || busy;
    pb.dataset.tip = tl
      ? `His offer|Instead of ${q.n}, he does ${q.easy.n}. ${tl.but}`
      : `Buy her off|She skips ${q.n} this turn. The price doubles each time.`;
  }
  AU.low(G.hp < G.max * 0.3);
  if (pv) paintPv();
  teach();
}
function sync() {
  if (!C || !$('#cb')) return;
  if (!running) units();
  if (aim >= alive().length) aim = 0;
  const on = tips(nowOn(C.p.st, C.p.block));
  if (on) $('#me').dataset.tip = on;
  else delete $('#me').dataset.tip;
  const mx = (G.wager?.k === 'less' ? 2 : 3) + mine().reduce((s, r) => s + (RELICS[r].e || 0), 0);
  $('#en').textContent = `${C.energy}/${mx}`;
  $('#en').setAttribute('aria-label', `${C.energy} energy`);
  $('#en').classList.toggle('z', !C.energy);
  $('[data-a=draw]').innerHTML = pile(C.draw.length, 'Draw');
  $('[data-a=disc]').innerHTML = pile(C.disc.length, 'Used');
  $('[data-a=exh]').innerHTML = C.exh.length + '<small>Gone</small>';
  $('[data-a=exh]').style.display = C.exh.length ? '' : 'none';
  $('#et').disabled = C.phase !== 'you' || busy;
  const pb = $('#pay');
  if (pb && !pb.hidden) pb.disabled = busy || !canPay();
  const ub = $('#un');
  ub.hidden = !past.length;
  ub.disabled = busy;
  const g = $('#gauge'),
    w = $('#water');
  w.style.display = G.char === 'salt' ? '' : 'none';
  GAUGE[G.char](g, w);
  hand();
  hint();
  coach();
  if (!busy && !running) preview();
  if (tipEl) {
    if (!tipEl.isConnected || !tipEl.dataset.tip) hideTip();
    else if (tipEl.matches('.unit')) showTip(tipEl);
  }
}
function hint() {
  const h = $('#hint');
  if (!sel && pot == null) {
    h.innerHTML = '';
    hintOff = null;
    return;
  }
  if (hintOff && hintOff === (sel || G.potions[pot])) {
    h.innerHTML = '';
    return;
  }
  if (pot != null) {
    h.innerHTML = `<span>${POTIONS[G.potions[pot]].t && alive().length > 1 ? 'Tap a target.' : 'Tap the vial again to use it.'} ${POTIONS[G.potions[pot]].d}</span>`;
    return;
  }
  if (sel.aff === 'dark') {
    h.innerHTML = '<span>Too dark to read. Play it and find out.</span>';
    return;
  }
  const d = CARDS[sel.id],
    ex = explain(sel, 1).filter(([k]) => !(k === 'Pressure' && d.vent)),
    dl = ex.length ? gist(ex) : '';
  h.innerHTML = `<span>${canPlay(sel) ? (d.t && alive().length > 1 ? 'Tap a target.' : 'Tap again to play.') : cost(sel) == null ? "This card can't be played." : noPow(sel) ? 'You bet you could do without Powers.' : 'Not enough energy.'} ${dl}</span>`;
}
// The box at the top left of a fight: each diver's own resource. g is the box, w the moving water (Saltwife only).
const GAUGE = {
  diver(g) {
    const l = limit(),
      p = C.press,
      an = v => -110 + Math.min(1.1, v / l) * 220,
      hot = p >= BURST;
    g.classList.toggle('hot', hot && p <= l);
    g.innerHTML =
      svg(
        O(30, 30, 26, hot ? K.ochre : K.bone, 4) +
          rot(an(BURST), 30, 32, L('M30 5V15', K.coral, 6)) +
          rot(an(l), 30, 32, L('M30 6V13', K.ink, 4)) +
          rot(an(p), 30, 32, P('M27 32L30 12L33 32Z', K.ink, 1)) +
          O(30, 32, 4, K.ink, 1),
        '0 0 60 60',
      ) +
      `<span ${tipAttr('Pressure', KEYWORDS.Pressure + ' ' + KEYWORDS.Vent + ' Burst: ' + KEYWORDS.Burst)}><b style="color:${p > l ? '#ff9a83' : 'inherit'}">${p}/${l}</b>${p > l ? `Vent or lose ${p - l} HP` : hot ? 'Burst ready' : `Burst at ${BURST}`}</span>`;
  },
  salt(g, w) {
    w.className = C.slack ? 'slack' : C.tide;
    g.innerHTML =
      motif(C.tide === 'flow' ? 'wave' : 'moon') +
      `<span ${tipAttr('Tide', KEYWORDS.Tide)}><b>${C.slack ? 'Slack' : C.tide === 'ebb' ? 'Ebb' : 'Flow'}</b>${C.slack ? 'Both count' : C.tide === 'ebb' ? 'Pulling out' : 'Rushing in'}</span>`;
  },
  cap(g) {
    g.classList.toggle('hot', canOrder());
    g.innerHTML =
      motif('skull') +
      `<span ${tipAttr('Crew', 'Up to three ghosts work for you at the end of your turn, from left to right. A fourth has no room, so he does his job once and leaves. Orders: once a turn, tap a ghost and he does his job right now, for free, and again at the end of your turn.')}><b>${C.crew.length}/3</b>${canOrder() ? 'Tap a ghost: free' : C.crew.length ? (C.ordered === C.turn ? 'Order given' : 'Ghosts aboard') : 'Nobody aboard'}</span>`;
  },
  debt(g) {
    const o = C.owe,
      n = C.due,
      collector = $('#coll');
    g.classList.toggle('hot', o > 0 && n === 1);
    g.innerHTML =
      motif('doub') +
      `<span ${tipAttr('Debt', KEYWORDS.Borrow + ' Tap Repay to spend 1 energy and pay off ' + RATE + '.')}><b>${o ? 'Owe ' + o : 'All square'}</b>${o ? (n === 1 ? 'Due this turn' : `Due in ${n} turns`) : 'Nobody is coming'}</span>${o ? `<button id="repay" ${canRepay() && !busy ? '' : 'disabled'}>Repay ${Math.min(RATE, o)}<small>1 energy</small></button>` : ''}`;
    if (collector) collector.dataset.due = o ? Math.min(5, n) : 0;
  },
};
const LIFT = 1.28; // how big a picked card gets there
const sideways = () => innerHeight < 501 && innerWidth > innerHeight; // a phone on its side
// On its side the hand fills the space between the counters and End turn, side by side so every card can be read
const fan = n => {
  const H = $('#hand').getBoundingClientRect(),
    a = $('#lft').getBoundingClientRect().right + 8,
    b = $('#rgt').getBoundingClientRect().left - 8,
    cw = parseFloat(getComputedStyle($('#hand')).getPropertyValue('--cw')),
    step = Math.min(cw + 2, (b - a) / Math.max(1, n));
  return { mid: (a + b) / 2 - H.left - H.width / 2, step, w: Math.floor(step - 2) };
};
// Biggest letters that fit: first with a strip of picture above the name, then without it
function fitText(el, w) {
  const nm = el.querySelector('.nm'),
    box = el.querySelector('.tx');
  if (!box) return;
  const key = w + el._h,
    flags = () => {
      for (const k of ['full', 'wrap', 'cut']) el.classList.toggle(k, el._fit[k]);
    };
  if (el._fit?.key === key) return flags();
  el._fit = { key, full: false, wrap: false, cut: false };
  flags();
  const t = box.firstElementChild,
    name = () => {
      for (let f = 15; f > 10; f--) {
        nm.style.setProperty('--nf', f + 'px');
        if (nm.scrollWidth <= nm.clientWidth && nm.scrollHeight <= nm.clientHeight) return true;
      }
    },
    words = sizes =>
      sizes.some(f => {
        box.style.setProperty('--tf', f + 'px');
        return t.scrollHeight <= box.clientHeight + 1 && t.scrollWidth <= box.clientWidth - 2;
      });
  if (!name()) {
    el._fit.wrap = true;
    flags();
    name();
  }
  if (words([15, 14, 13])) return;
  if (w >= 84) {
    // wide enough for the name to sit beside the cost
    el._fit.full = true;
    flags();
    name();
  }
  if (words([14, 13, 12, 11])) return;
  el._fit.cut = true; // a very full hand: show the start, sliding a finger across reads the rest
  flags();
}
// Two rows: where card i of n sits. The picked card stands above the front row, so the others stay in reach
const TWO = 0.62;
const slot = (i, n, W) => {
  const top = Math.ceil(n / 2),
    back = i < top,
    k = back ? top : n - top,
    j = back ? i : i - top,
    step = Math.min(92, (W - 8) / top);
  return { back, x: (j - (k - 1) / 2) * step, step };
};
function spot(el, i, n, s, cw, W) {
  const ch = cw * 1.4,
    q = slot(i, n, W),
    gap = Math.min(ch * TWO * 0.76, 88),
    sc = s ? 1.2 : TWO,
    m = (W - 12 - cw * sc) / 2;
  el.style.setProperty('--x', (s ? Math.max(-m, Math.min(m, q.x)) : q.x) + 'px');
  // cards grow around a point nine tenths down, so undo that to place the top (or, when picked, the bottom) edge
  el.style.setProperty('--y', (s ? gap - 4 - ch * (0.9 + 0.1 * sc) : (q.back ? 0 : gap) - ch * 0.9 * (1 - sc)) + 'px');
  el.style.setProperty('--r', '0deg');
  el.style.setProperty('--s', sc);
}
// Which card of a crowded hand is under this finger, whatever is drawn on top
const cardAt = (x, y) => {
  const H = $('#hand'),
    r = H.getBoundingClientRect(),
    n = C.hand.length,
    cw = parseFloat(getComputedStyle(H).getPropertyValue('--cw'));
  if (sideways()) {
    const { mid, step } = fan(n);
    return y < r.top
      ? null
      : C.hand[Math.max(0, Math.min(n - 1, Math.round((x - r.left - r.width / 2 - mid) / step + (n - 1) / 2)))];
  }
  const gap = Math.min(cw * 1.4 * TWO * 0.76, 88),
    dy = y - r.top - (parseFloat(getComputedStyle(H).getPropertyValue('--ct')) || 72);
  if (dy < -8) return null;
  const top = Math.ceil(n / 2),
    back = dy < gap,
    k = back ? top : n - top,
    { step } = slot(0, n, r.width),
    j = Math.round((x - r.left - r.width / 2) / step + (k - 1) / 2);
  return C.hand[(back ? 0 : top) + Math.max(0, Math.min(k - 1, j))];
};
// A card that cares what came before it, and just got what it wanted
const cued = c => c.aff !== 'dark' && canPlay(c) && !!CARDS[c.id].after && lately(CARDS[c.id].after);
function hand() {
  const H = $('#hand'),
    n = C.hand.length,
    cw = parseFloat(getComputedStyle(H).getPropertyValue('--cw')),
    phone = innerWidth < 641,
    land = sideways(),
    W = H.clientWidth - (phone ? 16 : 320),
    two = phone && n > 6, // a crowded hand on a phone becomes two rows
    step = Math.min(cw * 0.92, n > 1 ? (W - cw) / (n - 1) : 0),
    row = land ? fan(n) : null,
    live = new Set();
  H.classList.toggle('busy', busy);
  H.classList.toggle('two', two);
  if (land) H.style.setProperty('--w', row.w + 'px');
  const t = alive()[aim];
  C.hand.forEach((c, i) => {
    live.add(c.uid);
    let el = els.get(c.uid);
    const isNew = !el;
    if (isNew) {
      el = document.createElement('div');
      els.set(c.uid, el);
      H.append(el);
      el.style.cssText = `--x:${-H.clientWidth / 2}px;--y:60px;--r:-30deg;--s:.3`;
    }
    const s = sel === c,
      tmp = document.createElement('div');
    tmp.innerHTML = card(c, {
      tag: 'div',
      cls: `h ${canPlay(c) ? '' : 'no'} ${s ? 'sel' : ''} ${cued(c) ? 'cue' : ''}`,
      t: s && CARDS[c.id].t ? t : null,
    });
    const f = tmp.firstChild;
    if (f.dataset.tip) el.dataset.tip = f.dataset.tip;
    else delete el.dataset.tip;
    el.className = f.className;
    el.dataset.uid = c.uid;
    el.setAttribute('role', 'button');
    el.tabIndex = 0;
    el.setAttribute('aria-label', f.getAttribute('aria-label'));
    if (el._h !== f.innerHTML) el.innerHTML = el._h = f.innerHTML;
    if (land && !s) fitText(el, row.w);
    el.style.zIndex = i + 1;
    const o = i - (n - 1) / 2,
      set = () => {
        let x = o * step;
        const sc = phone ? 1.42 : 1.26;
        if (s) {
          const m = Math.max(0, (H.clientWidth - 16 - cw * sc) / 2);
          x = Math.max(-m, Math.min(m, x));
        }
        el.style.setProperty('--x', x + 'px');
        el.style.setProperty('--y', s ? '-40px' : Math.abs(o) ** 1.6 * (n > 6 ? 1.4 : 2.4) + 'px');
        el.style.setProperty('--r', s ? '0deg' : o * (n > 6 ? 2 : 2.6) + 'deg');
        el.style.setProperty('--s', s ? sc : 1);
        if (land) {
          // the picked card stands up in full
          el.style.setProperty('--x', row.mid + o * row.step + 'px');
          el.style.setProperty('--y', s ? H.clientHeight - 10 - cw * 1.4 * (0.9 + 0.1 * LIFT) + 'px' : '0px');
          el.style.setProperty('--r', '0deg');
          el.style.setProperty('--s', s ? LIFT : 1);
        }
        if (two) spot(el, i, n, s, cw, H.clientWidth);
      };
    if (isNew) {
      void el.offsetWidth;
      setTimeout(set, i * 35);
    } else set();
  });
  for (const [u, el] of els)
    if (!live.has(u)) {
      els.delete(u);
      if (cast && cast.uid === u) {
        const k = cast.kind;
        cast = null;
        el.classList.add('cast');
        el.style.pointerEvents = 'none';
        el.style.zIndex = 60;
        el.style.setProperty('--x', '0px');
        el.style.setProperty('--y', '-112px');
        el.style.setProperty('--r', '0deg');
        el.style.setProperty('--s', phone ? 1.15 : 1);
        setTimeout(
          () => {
            if (k === 'exhaust') el.classList.add('burn');
            else {
              el.style.setProperty('--x', (k === 'power' ? -H.clientWidth * 0.3 : H.clientWidth / 2) + 'px');
              el.style.setProperty('--y', k === 'power' ? '-260px' : '40px');
              el.style.setProperty('--s', '.12');
              el.style.opacity = 0;
            }
            setTimeout(() => el.remove(), k === 'exhaust' ? 520 : 260);
          },
          calm ? 80 : opt.fast ? 150 : 300,
        );
        continue;
      }
      el.style.setProperty('--x', H.clientWidth / 2 + 'px');
      el.style.setProperty('--y', '60px');
      el.style.setProperty('--s', '.25');
      el.style.opacity = 0;
      el.style.pointerEvents = 'none';
      setTimeout(() => el.remove(), 240);
    }
}
let cast = null;
async function after() {
  const o = C && C.over;
  if (o) busy = true;
  sync();
  if (!o) return;
  await wait(o === 'win' ? 620 : 850);
  if (G.tut) {
    C = null;
    G.screen = o === 'win' ? 'learned' : 'combat';
    return show();
  }
  if (o === 'win') finishCombat();
  else {
    G.fell = names(G.enc);
    G.screen = 'dead';
  }
  show();
}
async function doPlay(c, t) {
  if (busy) return;
  if (!canPlay(c)) {
    UI.note(
      cost(c) == null
        ? "That card can't be played"
        : noPow(c)
          ? 'You bet you could do without Powers'
          : 'Not enough energy',
    );
    sel = null;
    return sync();
  }
  if (CARDS[c.id].t && !t) t = alive()[aim];
  busy = true;
  sel = null;
  cast = { uid: c.uid, kind: kw(c, 'exhaust') ? 'exhaust' : CARDS[c.id].y === 'P' ? 'power' : 'pile' };
  document.querySelectorAll('.foe.aim').forEach(x => x.classList.remove('aim'));
  const b4 = snap(),
    rg = G.rng,
    dl = C.draw.length;
  const p = playCard(c, t);
  sync();
  await p;
  await drain();
  mark(b4, rg, dl);
  sync();
  await wait(40);
  busy = false;
  await after();
}
async function doPot(t) {
  if (busy) return;
  const i = pot;
  pot = null;
  busy = true;
  caster = null;
  const b4 = snap(),
    rg = G.rng,
    dl = C.draw.length;
  await usePotion(i, t);
  await drain();
  mark(b4, rg, dl);
  busy = false;
  await after();
}
async function doRepay() {
  if (busy || !canRepay()) return;
  const b4 = snap(),
    rg = G.rng,
    dl = C.draw.length;
  busy = true;
  sel = null;
  hideTip();
  payDebt();
  sync();
  await drain();
  mark(b4, rg, dl);
  busy = false;
  await after();
}
async function doOrder(g) {
  if (busy || !canOrder()) return;
  const b4 = snap(),
    rg = G.rng,
    dl = C.draw.length;
  busy = true;
  sel = pot = null;
  hideTip();
  giveOrder(g);
  sync();
  await drain();
  mark(b4, rg, dl);
  busy = false;
  await after();
}
async function doPay() {
  past.length = 0;
  if (busy || !C || C.phase !== 'you' || !wantsPay()) return;
  if (!canPay()) return UI.note('You cannot pay that');
  busy = true;
  sel = pot = null;
  hideTip();
  await payFoe();
  sync();
  await drain();
  busy = false;
  sync();
}
async function doEnd() {
  if (busy || !C || C.phase !== 'you') return;
  past.length = 0;
  busy = true;
  sel = pot = null;
  pvN++;
  pv = null;
  const p = endTurn();
  sync();
  await p;
  await drain();
  busy = false;
  if (!C.over) {
    banner('Your turn');
    AU.sfx('turn');
    AU.sfx('deal');
  }
  await after();
}
/* combat input: drag up to play, or tap then tap a target */
main.addEventListener('pointerdown', e => {
  if (!C || busy || e.button || drag) return;
  const h = e.target.closest('.card.h');
  if (!h) return;
  const c = C.hand.find(c => c.uid === +h.dataset.uid);
  if (!c) return;
  drag = { c, h, id: e.pointerId, x: e.clientX, y: e.clientY, mv: false };
  try {
    h.setPointerCapture(e.pointerId);
  } catch {}
});
const foeAt = x => {
  let b = 0,
    d = 1e9;
  alive().forEach((e, i) => {
    const r = uel(e).getBoundingClientRect(),
      q = Math.abs(r.left + r.width / 2 - x);
    if (q < d) {
      d = q;
      b = i;
    }
  });
  return b;
};
main.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id || !C) return;
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  // In a crowded hand, sliding along the cards reads them one by one; pulling up still plays
  if ($('#hand.two') || sideways()) {
    const c = cardAt(e.clientX, e.clientY);
    if (c) {
      if (drag.mv && drag.h.classList.contains('drag')) {
        drag.h.classList.remove('drag');
        $('#arrow').innerHTML = '';
      }
      if (!drag.scrub && Math.hypot(dx, dy) < 9) return;
      drag.scrub = drag.mv = true;
      drag.up = false;
      if (sel !== c) {
        sel = drag.c = c;
        drag.h = els.get(c.uid);
        pot = null;
        sync();
        AU.sfx('pick');
      }
      return;
    }
    if (drag.scrub && !drag.h.classList.contains('drag')) {
      drag.h.classList.add('drag');
      drag.bx = parseFloat(drag.h.style.getPropertyValue('--x')) - dx;
    }
  }
  if (!drag.mv) {
    if (Math.hypot(dx, dy) < 9) return;
    drag.mv = true;
    if (sel !== drag.c) {
      sel = drag.c;
      pot = null;
      sync();
    }
    drag.h.classList.add('drag');
    drag.bx = parseFloat(drag.h.style.getPropertyValue('--x'));
  }
  const row = $('#deckrow').getBoundingClientRect(),
    up = e.clientY < row.top + 20;
  drag.up = up;
  if (CARDS[drag.c.id].t && up && canPlay(drag.c)) {
    const i = foeAt(e.clientX);
    if (i !== aim) {
      aim = i;
      sync();
      drag.h.classList.add('drag');
    }
    const r = main.getBoundingClientRect(),
      x1 = row.width / 2,
      y1 = row.top - r.top + 20,
      x2 = e.clientX - r.left,
      y2 = e.clientY - r.top,
      p = `M${x1} ${y1}Q${x1} ${y2} ${x2} ${y2}`;
    drag.h.style.setProperty('--x', '0px');
    drag.h.style.setProperty('--y', '-10px');
    $('#arrow').innerHTML =
      `<path d="${p}" fill="none" stroke="${K.ink}" stroke-width="15" stroke-linecap="round"/><path d="${p}" fill="none" stroke="${K.coral}" stroke-width="8" stroke-linecap="round" stroke-dasharray="2 16"/><circle cx="${x2}" cy="${y2}" r="13" fill="${K.coral}" stroke="${K.ink}" stroke-width="5"/>`;
  } else {
    $('#arrow').innerHTML = '';
    drag.h.style.setProperty('--x', drag.bx + dx + 'px');
    drag.h.style.setProperty('--y', -40 + dy + 'px');
  }
});
const drop = e => {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag;
  drag = null;
  if ($('#arrow')) $('#arrow').innerHTML = '';
  d.h.classList.remove('drag');
  if (!C) return;
  if (d.mv) {
    if (d.up && e.type === 'pointerup') doPlay(d.c, CARDS[d.c.id].t ? alive()[aim] : null);
    else if (d.scrub && e.type === 'pointerup')
      sync(); // keep the one under the finger
    else {
      sel = null;
      sync();
    }
    return;
  }
  if (e.type !== 'pointerup') return;
  if (sel === d.c) {
    if (canPlay(d.c) && (!CARDS[d.c.id].t || alive().length === 1)) doPlay(d.c, alive()[0]);
    else {
      sel = null;
      sync();
    }
  } else {
    sel = d.c;
    pot = null;
    sync();
    AU.sfx('pick');
  }
};
main.addEventListener('pointerup', drop);
main.addEventListener('pointercancel', drop);
main.addEventListener('click', e => {
  if (!C || busy) return;
  if (e.target.closest('#gotit')) {
    step++;
    return coach();
  }
  if (e.target.closest('#un')) return undo();
  if (e.target.closest('#et')) return doEnd();
  if (e.target.closest('#pay')) return doPay();
  if (e.target.closest('#repay')) return doRepay();
  const gh = !gres && e.target.closest('.gh');
  if (gh && held === gh) return;
  if (gh && canOrder()) return doOrder(C.crew.find(g => g.uid === gh.dataset.g));
  const pl = e.target.closest('.pile')?.dataset.a;
  if (pl)
    return showCards(
      { draw: 'Draw pile, not in order', disc: 'Discard pile', exh: 'Exhausted' }[pl],
      { draw: C.draw, disc: C.disc, exh: C.exh }[pl],
    );
  if (e.target.closest('.card.h')) return;
  const f = e.target.closest('.foe');
  if (f) {
    const en = C.en.find(e => e.uid === +f.dataset.f);
    if (en.hp <= 0) return;
    aim = alive().indexOf(en);
    if (sel) return doPlay(sel, en);
    if (pot != null) return doPot(en);
    return sync();
  }
  if (sel && e.target.closest('#field')) {
    if (!CARDS[sel.id].t) return doPlay(sel);
    sel = null;
    sync();
  }
});
$('#bar').addEventListener('click', e => {
  const a = e.target.closest('[data-a]')?.dataset.a,
    p = e.target.closest('[data-pot]');
  if (a === 'deck') showCards('Your deck', G.deck);
  if (a === 'menu') menu();
  if (a === 'map') {
    overlay('Map', '');
    const b = ov.querySelector('.bd');
    b.style.padding = 0;
    drawMap(b, false);
  }
  if (p) {
    const i = +p.dataset.pot,
      id = G.potions[i];
    if (C) {
      if (busy) return;
      if (pot === i) {
        if (!POTIONS[id].t || alive().length === 1) doPot(alive()[0]);
        else {
          pot = null;
          sync();
        }
      } else {
        pot = i;
        sel = null;
        sync();
      }
    } else if (!lock) {
      overlay(
        POTIONS[id].n,
        `<div class="mid"><span class="portrait">${vial(id)}</span><p class="lead">${gloss(POTIONS[id].d)}</p></div>`,
        `<button class="btn low" data-v="toss">Discard</button>${POTIONS[id].any ? '<button class="btn" data-v="drink">Drink</button>' : ''}<button class="btn alt" data-x="close">Keep</button>`,
      );
      ov.querySelectorAll('[data-v]').forEach(
        b =>
          (b.onclick = async () => {
            if (b.dataset.v === 'drink') await usePotion(i);
            else G.potions[i] = null;
            closeOv();
            save();
            bar();
          }),
      );
    }
  }
});
addEventListener('keydown', e => {
  if (gres && !ov.classList.contains('on')) {
    if (e.key === 'Escape') gres(null);
    else if (C.crew[+e.key - 1]) gres(C.crew[+e.key - 1]);
    return;
  }
  if (ov.classList.contains('on')) {
    if (e.key === 'Escape' && ov.querySelector('[data-x=close]')) closeOv();
    return;
  }
  if (!C || busy || drag || e.metaKey || e.ctrlKey) return;
  const k = e.key;
  if (/^\d$/.test(k)) {
    const c = C.hand[(+k + 9) % 10];
    if (c) {
      sel = sel === c ? null : c;
      pot = null;
      sync();
    }
  } else if (k === 'e' || k === 'E') doEnd();
  else if (k === 'z' || k === 'Z' || k === 'u') undo();
  else if ((k === 'p' || k === 'P') && wantsPay()) doPay();
  else if ((k === 'r' || k === 'R') && canRepay()) doRepay();
  else if (k === 'Escape') {
    sel = pot = null;
    sync();
  } else if (k === 'ArrowLeft' || k === 'ArrowRight') {
    aim = (aim + (k === 'ArrowRight' ? 1 : alive().length - 1)) % alive().length;
    sync();
  } else if (k === 'Enter' || k === ' ') {
    const f = document.activeElement?.closest?.('.card.h');
    if (sel) {
      e.preventDefault();
      doPlay(sel);
    } else if (f) {
      e.preventDefault();
      sel = C.hand.find(c => c.uid === +f.dataset.uid);
      sync();
    }
  }
});
let rz;
addEventListener('resize', () => {
  clearTimeout(rz);
  rz = setTimeout(() => {
    if (C) {
      FX.size();
      sync();
    }
  }, 80);
});
const warm = () => {
  for (const n of [
    'icons',
    ...Object.values(FRAME).map(f => 'frame_' + f),
    'gem_u',
    'gem_r',
    ...Object.keys(CARDS)
      .filter(k => !G || !CARDS[k].c || CARDS[k].c === G.char)
      .map(k => 'c_' + k),
    'g_gun',
    'g_bos',
    'g_cook',
    'g_coll',
  ])
    new Image().src = `img/${n}.webp`;
};
const awardQuiet = w => {
  const n = UI.note;
  UI.note = () => {};
  awardWin(w.char, w.depth || 0);
  UI.award('crab');
  UI.award(outfitKey(w.char, 1));
  UI.note = n;
};
const wake = () => {
  saved = store.get(RUN);
  if (saved?.v !== 1) saved = null;
  savedDay = store.get(DRUN);
  if (savedDay?.daily?.day !== dayNow()) savedDay = null;
};
// Take in what the account knew that this browser did not
const adopt = () => {
  Object.assign(prog, store.get('lowtide.prog') || {});
  for (const x of store.get('lowtide.own') || []) own.add(x);
  for (const x of store.get('lowtide.taught') || []) taught.add(x);
  Object.assign(opt, store.get(OPT) || {});
  AU.set?.(opt);
  if (!G) wake();
  for (const w of store.get('lowtide.wins') || []) awardQuiet(w);
  dress();
  holding = false;
  if (!G && !ov.classList.contains('on')) show();
};
function start(d) {
  setTimeout(warm, 900);
  if (cloud.state === 'wait' && !store.get(RUN) && !store.get('lowtide.prog')) {
    holding = true;
    setTimeout(() => {
      if (holding) {
        holding = false;
        if (!G) show();
      }
    }, 7000);
  }
  setTimeout(() => cloud.start(), 0);
  saved = d?.run || store.get(RUN);
  if (saved?.v !== 1) saved = null;
  savedDay = store.get(DRUN);
  if (savedDay?.daily?.day !== dayNow()) savedDay = null;
  for (const w of store.get('lowtide.wins') || []) {
    awardQuiet(w);
  }
  dress();
  show();
}
if (window.claude?.hot?.ready) window.claude.hot.ready(start);
else start(window.claude?.hot?.data);
}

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

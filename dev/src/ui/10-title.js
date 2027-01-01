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
const pickWho = () => {
  const k = CHARS[opt.who] ? opt.who : 'diver',
    c = CHARS[k],
    found = avail(c),
    open = found && full.open(k),
    kit = opt.kits?.[k] || 0,
    q = KITS[k][kit];
  stage(
    img('s_' + k, 'sc') + heroPic(k),
    open
      ? `<h1>${c.n}</h1><p class="bio">${c.d}</p><div class="kits">${KITS[k].map((x, i) => `<button class="kit ${i === kit ? 'on' : ''}" data-o="k_${i}" aria-pressed="${i === kit}"><i>${motif(RELICS[x.relic].i)}</i>${x.n}</button>`).join('')}</div><p class="how"><b>${q.d}</b> <em>${RELICS[q.relic].n}.</em> ${RELICS[q.relic].d} <button class="lnk" data-o="cards">See the cards</button></p>${saved ? '<p class="how">Diving ends the run you left. You keep its salvage.</p>' : ''}${ladder()}`
      : found
        ? `<h1>${c.n}</h1><p class="bio">${c.d}</p>${full.pitch()}`
        : `<h1>Someone else</h1><p>${c.lock}</p>${full.has() ? '' : '<p>Part of the full game.</p>'}`,
    `<div class="whos">${Object.entries(CHARS)
      .map(
        ([q, x]) =>
          `<button class="wh ${q === k ? 'on' : ''} ${avail(x) ? '' : 'shut'}" data-o="w_${q}" aria-label="${avail(x) ? x.n : 'Someone else'}" aria-pressed="${q === k}">${heroPic(q)}</button>`,
      )
      .join(
        '',
      )}</div>${found && !open ? full.foot() : `<button class="btn go" data-o="dive" ${open ? '' : 'disabled'}>${open ? 'Dive' : 'Locked'}</button>`}`,
    found ? '' : 'shut',
  );
  on(o => {
    if (full.act(o)) return;
    if (o === 'back') {
      ts = 'title';
      return show();
    }
    if (o.startsWith('w_')) {
      opt.who = o.slice(2);
      store.set(OPT, opt);
      AU.sfx('pick');
      return pickWho();
    }
    if (o.startsWith('k_')) {
      opt.kits = { ...opt.kits, [k]: +o.slice(2) };
      store.set(OPT, opt);
      AU.sfx('pick');
      return pickWho();
    }
    if (o === 'cards') return kitCards(k, q);
    if (o === 'up' || o === 'down') {
      opt.depth = (opt.depth || 0) + (o === 'down' ? 1 : -1);
      store.set(OPT, opt);
      return pickWho();
    }
    if (o === 'dive') {
      leaveRun();
      newRun(k, (Math.random() * 2 ** 31) | 0, opt.depth || 0, kit);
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

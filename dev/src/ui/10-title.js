// The title is a picture with one big button. Choosing who dives, and the daily, get a screen each.
let ts = 'title',
  entered = 0;
const LIDS = '<i class="lid" style="left:43.55%;top:70.4%"></i><i class="lid" style="left:46.9%;top:70.7%"></i>';
const stage = (pic, body, foot, cls = '') => {
  main.innerHTML = `<div class="pk ${cls}"><button class="btn low back" data-o="back">Back</button><div class="fig">${pic}</div><div class="say">${body}</div><div class="ft">${foot}</div></div>`;
};
const pickWho = () => {
  const k = CHARS[opt.who] ? opt.who : 'diver',
    c = CHARS[k],
    open = avail(c);
  stage(
    heroPic(k),
    open
      ? `<h1>${c.n}</h1><p>${c.d}</p><p><em>${c.mech}</em>, ${c.hp} HP</p>${ladder()}`
      : `<h1>Someone else</h1><p>${c.lock}</p>`,
    `<div class="whos">${Object.entries(CHARS)
      .map(
        ([q, x]) =>
          `<button class="wh ${q === k ? 'on' : ''} ${avail(x) ? '' : 'shut'}" data-o="w_${q}" aria-label="${avail(x) ? x.n : 'Someone else'}" aria-pressed="${q === k}">${heroPic(q)}</button>`,
      )
      .join(
        '',
      )}</div><button class="btn go" data-o="dive" ${open ? '' : 'disabled'}>${open ? 'Dive' : 'Locked'}</button>`,
    open ? '' : 'shut',
  );
  on(o => {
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
    if (o === 'up' || o === 'down') {
      opt.depth = (opt.depth || 0) + (o === 'down' ? 1 : -1);
      store.set(OPT, opt);
      return pickWho();
    }
    if (o === 'dive') {
      newRun(k, (Math.random() * 2 ** 31) | 0, opt.depth || 0);
      show();
    }
  });
};
const dayCard = () => {
  const p = dailyPlan(dayNow()),
    b = store.get('lowtide.best'),
    r = RELICS[p.twist];
  stage(
    heroPic(p.c),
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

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

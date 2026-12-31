const ghostTip = g =>
  tips([
    [
      `${JOBS[g.j].n}`,
      g.j === 'gun'
        ? `At the end of your turn he hits the enemy with the least HP for ${jobVal(g)}.`
        : g.j === 'bos'
          ? `At the end of your turn he gives you ${jobVal(g)} Block.`
          : 'At the end of your turn he cooks, and you draw 1 more next turn.',
    ],
    [
      'Overboard',
      'Some cards let you throw a ghost over the side for a bigger effect. Enemies only hit him if you have Cover.',
    ],
  ]);
const ghostNum = g =>
  `<i>${motif({ gun: 'n_fight', bos: 'plate', cook: 'n_rest' }[g.j])}</i>${g.j === 'cook' ? '+1' : jobVal(g)}`;
const addGhost = g => {
  const w = $('#crew');
  if (!w || uel(g)) return;
  const b = document.createElement('button');
  b.className = 'gh in';
  b.dataset.g = g.uid;
  b.dataset.tip = ghostTip(g);
  b.setAttribute('aria-label', JOBS[g.j].n);
  b.innerHTML = `<span class="pic">${img('g_' + g.j)}</span><b class="gn">${ghostNum(g)}</b>`;
  w.append(b);
  setTimeout(() => b.classList.remove('in'), 400);
};
const crewView = () => {
  const w = $('#crew');
  if (!w) return;
  for (const b of [...w.children]) if (!C.crew.some(g => g.uid === b.dataset.g)) b.remove();
  for (const g of C.crew) {
    addGhost(g);
    const b = uel(g);
    b.dataset.tip = ghostTip(g);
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
  if (m.worst) more.push(['Her worst attack', `Pay her ${payPrice()} pearls and she skips it.`]);
  if (e.paid) more.push(['Paid', 'She is too busy counting to hurt you.']);
  if (d.m2 && !e.ph) more.push(['Second wind', 'Switches to a new set of moves at half HP.']);
  return tips([[`${d.n}: ${m.n}`, say.join('. ') + '.'], ...more, ...nowOn(e.st, e.block)]);
}
function intent(e) {
  const m = foeMove(e),
    o = [],
    ic = k => `<i>${motif(k)}</i>`;
  if (m.d) o.push(`${ic('n_fight')}${calcHit(e, null, m.d)}${m.x ? '×' + m.x : ''}`);
  if (m.b) o.push(ic('plate'));
  if (m.self || m.all) o.push(ic('fist'));
  if (m.st) o.push(ic('feather'));
  if (m.add) o.push(ic('worm'));
  if (m.steal) o.push(ic('hook'));
  if (m.grow) o.push(ic('kelp'));
  if (m.aff) o.push(ic('knot'));
  if (m.h) o.push(ic('heart'));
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
function fight() {
  aim = 0;
  past.length = 0;
  pv = null;
  Qe.length = 0;
  wasHp.clear();
  els.clear();
  main.innerHTML = `<div id="cb">${scene(bgOf())}<div id="water">${rep(7, i => `<i style="top:${8 + i * 11}%;--t:${3.2 + ((i * 7) % 4)}s;--w:-${i * 1.3}s;--l:${90 + ((i * 53) % 120)}px"></i>`)}</div><div id="gauge"></div><div id="teach" hidden></div><div id="coach" hidden></div><div id="hint"></div><button class="btn" id="pay" hidden></button><button class="btn" id="keep" hidden>Tap a ghost to throw, or keep them</button><div id="field"><div id="crew"></div><div class="unit ${G.char === 'debt' ? 'owes' : ''}" id="me">${G.char === 'debt' ? `<div id="coll" data-due="0" aria-hidden="true">${img('g_coll')}</div>` : ''}<div class="it"></div><div class="pic">${heroPic(G.char)}</div><div class="inf"></div></div><div id="foes" class="n${C.en.length}">${C.en.map(e => `<button class="unit foe" data-f="${e.uid}" style="--sc:${FOES[e.id].s || 1}" aria-label="${FOES[e.id].n}"><div class="it"></div><div class="pic ${['gull', 'jelly', 'angler', 'squid', 'moray', 'thirst', 'octo', 'port', 'star', 'naut'].includes(e.id) ? 'drift' : ''}">${foePic(e.id)}</div><div class="inf"></div></button>`).join('')}</div></div>
 <div id="deckrow"><div id="hand"></div><div class="side" id="lft"><span id="en"></span><button class="pile" data-a="draw" data-k aria-label="Draw pile"></button></div><div class="side" id="rgt"><button class="btn low" id="un" aria-label="Undo" hidden>Undo</button><button class="btn" id="et">End turn</button><span class="ps"><button class="pile" data-a="exh" aria-label="Exhausted cards"></button><button class="pile" data-a="disc" data-k aria-label="Discard pile"></button></span></div></div><canvas id="fxc"></canvas><svg id="arrow"></svg><div id="ban"></div></div>`;
  FX.init($('#fxc'));
  AU.sfx('deal');
  sync();
  banner(G.kind === 'fight' ? 'Fight' : FOES[G.enc[0]].n);
  if (FOES[G.enc[0]].greed) setTimeout(() => UI.note(`"${G.relics.length} of my things," she says. "I counted."`), 900);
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

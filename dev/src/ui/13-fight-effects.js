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

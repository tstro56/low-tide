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

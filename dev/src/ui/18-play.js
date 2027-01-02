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

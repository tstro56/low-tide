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

const LIFT = 1.28; // how big a picked card gets there
const sideways = () => innerHeight < 501 && innerWidth > innerHeight; // a phone on its side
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
    const step = Math.min(cw * 0.92, n > 1 ? (r.width - 290 - cw) / (n - 1) : 1);
    return y < r.top
      ? null
      : C.hand[Math.max(0, Math.min(n - 1, Math.round((x - r.left - r.width / 2) / step + (n - 1) / 2)))];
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
function hand() {
  const H = $('#hand'),
    n = C.hand.length,
    cw = parseFloat(getComputedStyle(H).getPropertyValue('--cw')),
    phone = innerWidth < 641,
    land = sideways(),
    W = H.clientWidth - (phone ? 16 : land ? 290 : 320),
    two = phone && n > 6, // a crowded hand on a phone becomes two rows
    step = Math.min(cw * 0.92, n > 1 ? (W - cw) / (n - 1) : 0),
    live = new Set();
  H.classList.toggle('busy', busy);
  H.classList.toggle('two', two);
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
      cls: `h ${canPlay(c) ? '' : 'no'} ${s ? 'sel' : ''}`,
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
          // the hand peeks in from below; the picked card stands up in full
          el.style.setProperty('--x', o * step + 'px');
          el.style.setProperty('--y', s ? 102 - cw * 1.4 * (0.9 + 0.1 * LIFT) + 'px' : Math.abs(o) ** 1.4 * 0.8 + 'px');
          el.style.setProperty('--r', s ? '0deg' : o * 0.8 + 'deg');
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

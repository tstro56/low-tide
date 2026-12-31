function hand() {
  const H = $('#hand'),
    n = C.hand.length,
    cw = parseFloat(getComputedStyle(H).getPropertyValue('--cw')),
    phone = innerWidth < 641,
    W = H.clientWidth - (phone ? 16 : 320),
    step = Math.min(cw * 0.92, n > 1 ? (W - cw) / (n - 1) : 0),
    live = new Set();
  H.classList.toggle('busy', busy);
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

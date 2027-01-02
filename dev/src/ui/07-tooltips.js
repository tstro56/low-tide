/* ---------- tooltips ---------- */
const tip = $('#tip');
let tipT,
  tipEl = null,
  hintOff = null;
const placeTip = el => {
  tip.style.left = '0px';
  tip.style.display = 'block';
  const r = el.getBoundingClientRect(),
    w = tip.offsetWidth,
    h = tip.offsetHeight;
  if (el.matches('.card.h')) {
    tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
    tip.style.top = Math.max(8, r.top - h - 34) + 'px';
    return;
  }
  if (el.matches('.unit,.card')) {
    const g = el.matches('.card.h') ? 28 : 10,
      lf = r.left - w - g,
      rt = r.right + g,
      okL = lf >= 8,
      okR = rt + w <= innerWidth - 8,
      x = el.matches('.foe') ? (okL ? lf : okR ? rt : null) : okR ? rt : okL ? lf : null;
    if (x != null) {
      tip.style.left = x + 'px';
      tip.style.top = Math.max(8, Math.min(innerHeight - h - 8, r.top + (el.matches('.unit') ? 40 : 0))) + 'px';
      return;
    }
  }
  tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
  tip.style.top = (r.bottom + h + 10 < innerHeight ? r.bottom + 6 : Math.max(8, r.top - h - 6)) + 'px';
};
const showTip = el => {
  clearTimeout(tipH);
  const same = tipEl === el && tip.querySelector('.all');
  tipEl = el;
  tip.innerHTML = gist(
    esc(el.dataset.tip)
      .split('¦')
      .map(t => {
        const [n, ...d] = t.split('|');
        return [n, d.join('|')];
      }),
  );
  if (same) tip.firstChild.classList.add('all');
  tip.classList.toggle('thru', !touch);
  clearTimeout(tipX);
  if (!touch)
    tipX = setTimeout(() => {
      if (tipEl === el) {
        tip.firstChild?.classList.add('all');
        placeTip(el);
      }
    }, 1000);
  placeTip(el);
};
let tipH,
  tipX,
  held = null; // the ghost whose box a long press opened: letting go is not an order
const hideTip = () => {
    clearTimeout(tipH);
    tipEl = null;
    tip.style.display = 'none';
  },
  hideSoon = () => {
    clearTimeout(tipH);
    tipH = setTimeout(hideTip, 220);
  };
// More opens the full text; a tap on the box itself puts it away
document.addEventListener(
  'click',
  e => {
    const m = e.target.closest?.('.more');
    if (m) {
      e.stopPropagation();
      e.preventDefault();
      clearTimeout(tipT);
      const g = m.closest('.gist');
      m.textContent = g.classList.toggle('all') ? 'Less' : 'More';
      if (tip.contains(m) && tipEl) placeTip(tipEl);
      return;
    }
    if (e.target.closest?.('#tip')) return held ? undefined : hideTip(); // the press that opened it does not shut it
    if (e.target.closest?.('#teach')) $('#teach').hidden = true;
    if (e.target.closest?.('#hint span')) {
      e.stopPropagation();
      hintOff = sel || G.potions[pot];
      hint();
    }
  },
  true,
);
document.addEventListener('pointerover', e => {
  if (e.pointerType === 'touch') return;
  if (e.target.closest?.('#tip')) return clearTimeout(tipH);
  const el = e.target.closest?.('[data-tip]');
  if (el && !drag && !el.matches('.card.sel')) {
    if (el === tipEl) clearTimeout(tipH);
    else showTip(el);
  } else hideSoon();
});
document.addEventListener(
  'pointerdown',
  e => {
    held = null;
    if (e.target.closest?.('#tip')) return clearTimeout(tipT);
    const el = e.target.closest?.('[data-tip]');
    clearTimeout(tipT);
    if (
      !el ||
      el.matches('.card.h,[data-o]') ||
      el.closest('#crew.pick') ||
      ((sel || pot != null) && el.matches('.foe,#me'))
    )
      return hideTip();
    if (e.pointerType === 'touch' && el.matches('.gh') && canOrder()) {
      // A box opening under the finger would catch the tap and the order is lost, so he only explains himself when held
      hideTip();
      tipT = setTimeout(() => {
        held = el;
        showTip(el);
      }, 450);
    } else if (e.pointerType === 'touch') {
      showTip(el);
      tipT = setTimeout(hideTip, 6000);
    } else if (el.matches('.unit,.gh')) showTip(el);
    else hideTip();
  },
  true,
);
for (const t of ['pointerup', 'pointercancel'])
  document.addEventListener(
    t,
    e => {
      if (!held && e.target.closest?.('.gh') && canOrder()) clearTimeout(tipT);
    },
    true,
  );

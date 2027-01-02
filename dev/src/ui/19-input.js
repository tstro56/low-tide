/* combat input: drag up to play, or tap then tap a target */
main.addEventListener('pointerdown', e => {
  if (!C || busy || e.button || drag) return;
  const h = e.target.closest('.card.h');
  if (!h) return;
  const c = C.hand.find(c => c.uid === +h.dataset.uid);
  if (!c) return;
  drag = { c, h, id: e.pointerId, x: e.clientX, y: e.clientY, mv: false };
  try {
    h.setPointerCapture(e.pointerId);
  } catch {}
});
const foeAt = x => {
  let b = 0,
    d = 1e9;
  alive().forEach((e, i) => {
    const r = uel(e).getBoundingClientRect(),
      q = Math.abs(r.left + r.width / 2 - x);
    if (q < d) {
      d = q;
      b = i;
    }
  });
  return b;
};
main.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id || !C) return;
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  // In a crowded hand, sliding along the cards reads them one by one; pulling up still plays
  if ($('#hand.two') || sideways()) {
    const c = cardAt(e.clientX, e.clientY);
    if (c) {
      if (drag.mv && drag.h.classList.contains('drag')) {
        drag.h.classList.remove('drag');
        $('#arrow').innerHTML = '';
      }
      if (!drag.scrub && Math.hypot(dx, dy) < 9) return;
      drag.scrub = drag.mv = true;
      drag.up = false;
      if (sel !== c) {
        sel = drag.c = c;
        drag.h = els.get(c.uid);
        pot = null;
        sync();
        AU.sfx('pick');
      }
      return;
    }
    if (drag.scrub && !drag.h.classList.contains('drag')) {
      drag.h.classList.add('drag');
      drag.bx = parseFloat(drag.h.style.getPropertyValue('--x')) - dx;
    }
  }
  if (!drag.mv) {
    if (Math.hypot(dx, dy) < 9) return;
    drag.mv = true;
    if (sel !== drag.c) {
      sel = drag.c;
      pot = null;
      sync();
    }
    drag.h.classList.add('drag');
    drag.bx = parseFloat(drag.h.style.getPropertyValue('--x'));
  }
  const row = $('#deckrow').getBoundingClientRect(),
    up = e.clientY < row.top + 20;
  drag.up = up;
  if (CARDS[drag.c.id].t && up && canPlay(drag.c)) {
    const i = foeAt(e.clientX);
    if (i !== aim) {
      aim = i;
      sync();
      drag.h.classList.add('drag');
    }
    const r = main.getBoundingClientRect(),
      x1 = row.width / 2,
      y1 = row.top - r.top + 20,
      x2 = e.clientX - r.left,
      y2 = e.clientY - r.top,
      p = `M${x1} ${y1}Q${x1} ${y2} ${x2} ${y2}`;
    drag.h.style.setProperty('--x', '0px');
    drag.h.style.setProperty('--y', '-10px');
    $('#arrow').innerHTML =
      `<path d="${p}" fill="none" stroke="${K.ink}" stroke-width="15" stroke-linecap="round"/><path d="${p}" fill="none" stroke="${K.coral}" stroke-width="8" stroke-linecap="round" stroke-dasharray="2 16"/><circle cx="${x2}" cy="${y2}" r="13" fill="${K.coral}" stroke="${K.ink}" stroke-width="5"/>`;
  } else {
    $('#arrow').innerHTML = '';
    drag.h.style.setProperty('--x', drag.bx + dx + 'px');
    drag.h.style.setProperty('--y', -40 + dy + 'px');
  }
});
const drop = e => {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag;
  drag = null;
  if ($('#arrow')) $('#arrow').innerHTML = '';
  d.h.classList.remove('drag');
  if (!C) return;
  if (d.mv) {
    if (d.up && e.type === 'pointerup') doPlay(d.c, CARDS[d.c.id].t ? alive()[aim] : null);
    else if (d.scrub && e.type === 'pointerup')
      sync(); // keep the one under the finger
    else {
      sel = null;
      sync();
    }
    return;
  }
  if (e.type !== 'pointerup') return;
  if (sel === d.c) {
    if (canPlay(d.c) && (!CARDS[d.c.id].t || alive().length === 1)) doPlay(d.c, alive()[0]);
    else {
      sel = null;
      sync();
    }
  } else {
    sel = d.c;
    pot = null;
    sync();
    AU.sfx('pick');
  }
};
main.addEventListener('pointerup', drop);
main.addEventListener('pointercancel', drop);
main.addEventListener('click', e => {
  if (!C || busy) return;
  if (e.target.closest('#gotit')) {
    step++;
    return coach();
  }
  if (e.target.closest('#un')) return undo();
  if (e.target.closest('#et')) return doEnd();
  if (e.target.closest('#pay')) return doPay();
  if (e.target.closest('#repay')) return doRepay();
  const gh = !gres && e.target.closest('.gh');
  if (gh && held === gh) return;
  if (gh && canOrder()) return doOrder(C.crew.find(g => g.uid === gh.dataset.g));
  const pl = e.target.closest('.pile')?.dataset.a;
  if (pl)
    return showCards(
      { draw: 'Draw pile, not in order', disc: 'Discard pile', exh: 'Exhausted' }[pl],
      { draw: C.draw, disc: C.disc, exh: C.exh }[pl],
    );
  if (e.target.closest('.card.h')) return;
  const f = e.target.closest('.foe');
  if (f) {
    const en = C.en.find(e => e.uid === +f.dataset.f);
    if (en.hp <= 0) return;
    aim = alive().indexOf(en);
    if (sel) return doPlay(sel, en);
    if (pot != null) return doPot(en);
    return sync();
  }
  if (sel && e.target.closest('#field')) {
    if (!CARDS[sel.id].t) return doPlay(sel);
    sel = null;
    sync();
  }
});
$('#bar').addEventListener('click', e => {
  const a = e.target.closest('[data-a]')?.dataset.a,
    p = e.target.closest('[data-pot]');
  if (a === 'deck') showCards('Your deck', G.deck);
  if (a === 'menu') menu();
  if (a === 'map') {
    overlay('Map', '');
    const b = ov.querySelector('.bd');
    b.style.padding = 0;
    drawMap(b, false);
  }
  if (p) {
    const i = +p.dataset.pot,
      id = G.potions[i];
    if (C) {
      if (busy) return;
      if (pot === i) {
        if (!POTIONS[id].t || alive().length === 1) doPot(alive()[0]);
        else {
          pot = null;
          sync();
        }
      } else {
        pot = i;
        sel = null;
        sync();
      }
    } else if (!lock) {
      overlay(
        POTIONS[id].n,
        `<div class="mid"><span class="portrait">${vial(id)}</span><p class="lead">${gloss(POTIONS[id].d)}</p></div>`,
        `<button class="btn low" data-v="toss">Discard</button>${POTIONS[id].any ? '<button class="btn" data-v="drink">Drink</button>' : ''}<button class="btn alt" data-x="close">Keep</button>`,
      );
      ov.querySelectorAll('[data-v]').forEach(
        b =>
          (b.onclick = async () => {
            if (b.dataset.v === 'drink') await usePotion(i);
            else G.potions[i] = null;
            closeOv();
            save();
            bar();
          }),
      );
    }
  }
});
addEventListener('keydown', e => {
  if (gres && !ov.classList.contains('on')) {
    if (e.key === 'Escape') gres(null);
    else if (C.crew[+e.key - 1]) gres(C.crew[+e.key - 1]);
    return;
  }
  if (ov.classList.contains('on')) {
    if (e.key === 'Escape' && ov.querySelector('[data-x=close]')) closeOv();
    return;
  }
  if (!C || busy || drag || e.metaKey || e.ctrlKey) return;
  const k = e.key;
  if (/^\d$/.test(k)) {
    const c = C.hand[(+k + 9) % 10];
    if (c) {
      sel = sel === c ? null : c;
      pot = null;
      sync();
    }
  } else if (k === 'e' || k === 'E') doEnd();
  else if (k === 'z' || k === 'Z' || k === 'u') undo();
  else if ((k === 'p' || k === 'P') && wantsPay()) doPay();
  else if ((k === 'r' || k === 'R') && canRepay()) doRepay();
  else if (k === 'Escape') {
    sel = pot = null;
    sync();
  } else if (k === 'ArrowLeft' || k === 'ArrowRight') {
    aim = (aim + (k === 'ArrowRight' ? 1 : alive().length - 1)) % alive().length;
    sync();
  } else if (k === 'Enter' || k === ' ') {
    const f = document.activeElement?.closest?.('.card.h');
    if (sel) {
      e.preventDefault();
      doPlay(sel);
    } else if (f) {
      e.preventDefault();
      sel = C.hand.find(c => c.uid === +f.dataset.uid);
      sync();
    }
  }
});
let rz;
addEventListener('resize', () => {
  clearTimeout(rz);
  rz = setTimeout(() => {
    if (C) {
      FX.size();
      sync();
    }
  }, 80);
});

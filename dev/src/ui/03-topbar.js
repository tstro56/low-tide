/* ---------- top bar ---------- */
function bar() {
  const b = $('#bar');
  if (!G) {
    b.innerHTML = '';
    b.style.display = 'none';
    return;
  }
  b.style.display = '';
  b.innerHTML = `<span class="v" aria-label="Health"><i>${motif('heart')}</i>${G.hp}/${G.max}</span><span class="v" aria-label="Pearls"><i>${motif('coin')}</i>${G.gold}</span>
 <span class="pots">${G.potions.map((p, i) => (p ? `<button class="pot ${pot === i ? 'sel' : ''}" data-pot="${i}" ${defTip(POTIONS[p].n, POTIONS[p].d)} aria-label="${POTIONS[p].n}">${vial(p)}</button>` : `<span class="pot" style="opacity:.3">${emptyVial}</span>`)).join('')}</span><span class="gap"></span>
 <button class="ib" data-a="map" aria-label="Map">${motif('compass')}</button><button class="ib" data-a="deck" aria-label="Deck">${motif('book')}<b>${G.deck.length}</b></button><button class="ib" data-a="menu" aria-label="Menu">${svg(L('M10 16H50M10 30H50M10 44H50', K.bone, 6), '0 0 60 60')}</button>
 <div id="rel">${
   G.tut
     ? ''
     : setsFor()
         .filter(k => setCount(k))
         .map(k => {
           const n = Math.min(3, setCount(k)),
             q = SETS[k];
           return `<button class="ric set ${n >= 3 ? 'got' : ''}" ${defTip('Build: ' + q.n, `${n} of 3 cards. ${n >= 3 ? 'Active: ' : 'Bonus at 3: '}${q.d}`)} aria-label="${q.n} ${n} of 3">${motif(q.i)}<b>${n}/3</b></button>`;
         })
         .join('')
 }${G.relics.map(r => `<button class="ric" ${defTip(RELICS[r].n, RELICS[r].d + (r === 'bellr' && G.bellUsed ? ' (Used.)' : ''))} aria-label="${RELICS[r].n}" ${(r === 'bellr' && G.bellUsed) || C?.gone === r ? 'style="opacity:.35"' : ''}>${motif(RELICS[r].i)}${RELICS[r].count ? `<b>${RELICS[r].count()}</b>` : ''}</button>`).join('')}</div>`;
}

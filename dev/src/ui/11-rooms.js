// Mr. Pockle behind his counter: how he feels about you, and what he has to say
const MOODS = [
  [-3, 'Wants a word with you outside'],
  [-1, 'Is watching your hands'],
  [0, 'Has not decided about you'],
  [2, 'Likes you'],
  [5, 'Calls you his oldest friend'],
];
const keeper = s => {
  const p = pk(),
    l = p.last,
    off = Math.round((1 - shopRate()) * 100);
  if (p.dead)
    return '<div class="keeper"><div><h2>The Bargain Barge</h2><p>Nobody behind the counter. You leave half the money, out of habit.</p></div></div>';
  const say =
    s.say ||
    (l?.how === 'stole'
      ? `"Funny thing," he says. "I used to have a ${l.n}."`
      : l && p.shops
        ? `"How is the ${l.n} treating you?" he says. "No refunds."`
        : p.mood < 0
          ? '"Hands where I can see them," he says. "Both. The other both."'
          : '"It sank with all its stock," says Mr. Pockle. "Everything is only slightly wet."');
  return `<div class="keeper"><i>${img('f_pockle')}</i><div><h2>The Bargain Barge</h2><p>${say}</p><small>${MOODS.find(m => p.mood <= m[0])[1]}${off ? `. Prices ${Math.abs(off)}% ${off > 0 ? 'lower' : 'higher'}` : ''}</small></div></div>`;
};
const SCREENS = {
  title() {
    if (ts === 'pick') return pickWho();
    if (ts === 'day') return dayCard();
    const fresh = !saved && !prog.lvl && !prog.sal && !(store.get('lowtide.log') || []).length,
      tx = (o, n, b) => `<button class="mi b${b}" data-o="${o}">${n}</button>`;
    main.innerHTML = `<div class="tt ${entered ? '' : 'in'}"><div class="sc" aria-hidden="true"><img src="img/title.webp" alt="" draggable="false">${LIDS}</div><div class="flr" aria-hidden="true"></div><h1><img src="img/logo.webp" alt="Low Tide" draggable="false"></h1>
 <nav>${holding ? '<button class="mi go" disabled>Finding your save</button>' : saved ? `<button class="mi go" data-o="cont">Continue<small>${placeOf(saved.act, saved).n}</small></button>${tx('new', 'New dive', 1)}` : `<button class="mi go" data-o="new">Dive</button>${fresh ? tx('learn', 'Learn to play', 1) : ''}`}
 ${holding ? '' : `<div class="sis">${tx('day', 'Daily dive', 2)}${tx('locker', 'Locker', 3)}${tx('menu', 'More', 4)}</div>`}</nav></div>`;
    entered = 1;
    on(o => {
      const f = { menu, locker, log: pastDives, wear: wardrobe, learn }[o];
      if (f) return f();
      if (o === 'new' || o === 'day') {
        ts = o === 'new' ? 'pick' : 'day';
        return show();
      }
      if (o === 'cont') {
        G = JSON.parse(JSON.stringify(saved));
        show();
      }
    });
  },
  bless() {
    const a = placeOf(),
      e = ELDERS[a.elder];
    page(
      `<span class="portrait">${motif(e.i)}</span><h2>${e.n}</h2><p class="lead">${e.say}</p>${G.gifts.map(i => optBtn(i, GIFTS[i].n, GIFTS[i].d, GIFTS[i].i)).join('')}`,
    );
    on(async i => {
      await takeGift(+i);
      show();
    });
  },
  map() {
    trackHunt();
    save();
    drawMap(main, true);
  },
  reward() {
    const r = G.reward;
    let cur = null;
    const loot = [
      r.mend && [
        'mend',
        motif('hammer'),
        'Upgrade',
        'Upgrade a card',
        'Your deck is fixed today, so each fight improves a card instead.',
      ],
      r.gold && [
        'gold',
        motif('coin'),
        `${r.gold}`,
        'Pearls',
        `Spend them in shops. You will have ${G.gold + r.gold}.`,
      ],
      r.potion && ['potion', vial(r.potion), POTIONS[r.potion].n, POTIONS[r.potion].n, POTIONS[r.potion].d],
      ...(r.deal || []).map((k, i) => ['deal' + i, motif(RELICS[k].i), 'Bargain', RELICS[k].n, RELICS[k].d]),
      r.relic && ['relic', motif(RELICS[r.relic].i), RELICS[r.relic].n, RELICS[r.relic].n, RELICS[r.relic].d],
    ].filter(Boolean);
    page(
      `<h2>${G.enc?.[0] === 'ferry' ? 'The far side' : G.kind === 'boss' ? placeOf().n + ' is behind you' : 'Spoils'}</h2>${r.notes.map(n => `<p class="lead">${n}</p>`).join('')}
 ${loot.length ? `<div class="loot">${loot.map(l => `<button class="lt ${l[0].startsWith('deal') ? 'under' : ''}" data-o="${l[0]}"><i>${l[1]}</i><span>${l[2]}</span></button>`).join('')}</div>` : ''}
 ${r.cards ? `<div class="row cards n${r.cards.length}">${r.cards.map(c => card(c, { attr: `data-o="c${c.uid}" ${flagOf(c)}` })).join('')}</div>` : ''}<div class="panel" id="pan"></div>`,
      'one',
    );
    const pan = () => {
      main.querySelectorAll('.lt,.cards .card').forEach(x => x.classList.toggle('on', x.dataset.o === cur));
      const c = r.cards?.find(c => 'c' + c.uid === cur),
        l = loot.find(l => l[0] === cur);
      $('#pan').innerHTML = c
        ? `${defList(explain(c))}<button class="btn" data-o="take">Take ${CARDS[c.id].n}${c.up ? '+' : ''}</button>`
        : l
          ? `<p><b>${l[3]}</b> ${l[4]}</p>${defList(defs(l[4]))}<button class="btn low" data-o="take">Take it</button>`
          : `<p class="soft">${r.cards ? 'Tap a card to read it, then take one. ' : ''}${r.deal?.length ? 'A bargain has a price, so it stays here unless you take it. Take one at most. Everything else in the row comes with you.' : loot.length ? 'Anything you leave in the row above comes with you.' : ''}</p>`;
      if (!c && !l)
        $('#pan').insertAdjacentHTML(
          'beforeend',
          `<button class="btn ${r.cards ? 'low' : ''}" data-o="go">${r.cards ? 'Skip the card' : 'Onward'}</button>`,
        );
    };
    const grab = k => {
      if (k === 'mend') return true;
      if (k === 'gold') {
        G.gold += r.gold;
        r.gold = 0;
      } else if (k === 'relic') {
        gainRelic(r.relic);
        r.relic = null;
      } else if (k.startsWith('deal')) {
        gainRelic(r.deal[+k.slice(4)]);
        r.deal = null;
      } else if (k === 'potion') {
        if (gainPotion(r.potion)) r.potion = null;
        else return false;
      }
      return true;
    };
    const out = async () => {
      if (r.mend) {
        r.mend = 0;
        await upgradePick(1);
      }
      for (const l of loot)
        if (r[l[0]] && l[0] !== 'mend') if (!grab(l[0])) UI.note('Your vial belt is full, so the vial stays behind');
      leaveReward();
    };
    pan();
    on(async o => {
      if (o === 'go') {
        await out();
        return show();
      }
      if (o === 'take') {
        if (cur === 'mend') {
          r.mend = 0;
          await upgradePick(1);
        } else if (cur[0] === 'c') {
          G.deck.push(r.cards.find(c => 'c' + c.uid === cur));
          r.cards = null;
          await out();
        } else if (!grab(cur)) return UI.note('Your vial belt is full. Tap a vial at the top to make room.');
        return show();
      }
      cur = cur === o ? null : o;
      AU.sfx('pick');
      pan();
    });
  },
  // Everything you just picked up, in one place: read it, then take it along
  relics() {
    const l = [...new Set(G.fresh)].filter(r => RELICS[r]);
    let cur = l.length === 1 ? l[0] : null;
    page(
      `<h2>${l.length > 1 ? 'You found these' : 'You found this'}</h2><div class="found n${Math.min(l.length, 4)}">${l.map(r => `<button class="gt ${isFoul(r) ? 'foul' : ''}" data-o="g_${r}"><i>${motif(RELICS[r].i)}</i><span>${RELICS[r].n}</span></button>`).join('')}</div><div class="panel" id="pan"></div><button class="btn go" data-o="take">Collect</button>`,
      'one',
    );
    const pan = () => {
      main.querySelectorAll('.gt').forEach(x => x.classList.toggle('on', x.dataset.o === 'g_' + cur));
      const r = RELICS[cur];
      $('#pan').innerHTML = r
        ? r.bad
          ? `<p>${r.d.split(' Cursed: ')[0]}</p><p class="price2"><b>Cursed</b> ${r.bad}</p>`
          : `<p>${r.d}</p>${defList(defs(r.d))}`
        : '<p class="soft">Tap one to read what it does.</p>';
    };
    pan();
    on(o => {
      if (o === 'take') {
        G.fresh = [];
        AU.sfx('coin');
        return show();
      }
      cur = o.slice(2);
      AU.sfx('pick');
      pan();
    });
  },
  squeeze() {
    const l = SQUEEZE();
    page(
      `<span class="epic">${img('e_squeeze')}</span><h2>A tight squeeze</h2><p class="lead">You fit. Your gear does not. Something has to stay on this side.</p>${l.map((o, i) => optBtn(i, o.t, o.s, o.ic, o.if && !o.if())).join('')}`,
      'ev',
    );
    on(i => {
      l[+i].do();
      AU.sfx('hurt', 0.4);
      G.screen = 'map';
      show();
    });
  },
  event() {
    const e = EVENTS[G.ev.id],
      fn = v => (typeof v === 'function' ? v() : v),
      l = fn(e.o).filter(o => !o.when || o.when());
    page(
      `<span class="epic">${img('e_' + (e.pic || G.ev.id))}</span><h2>${e.n}</h2><p class="lead">${G.ev.res || fn(e.x)}</p>${G.ev.res ? '<button class="btn" data-o="go">Swim on</button>' : l.map((o, i) => optBtn(i, o.t, o.s, o.ic, o.if && !o.if())).join('')}`,
      'ev',
    );
    on(async o => {
      if (o === 'go') G.screen = 'map';
      else G.ev.res = (await l[+o].do()) || null;
      show();
    });
  },
  rest() {
    const n = restHeal(),
      no = has('crown'),
      up = G.deck.some(canUp);
    page(
      `<span class="portrait">${motif('n_rest')}</span><h2>Air pocket</h2><p class="lead">An old diving bell, still full of breath. Somebody left the stove lit. There is time for one thing.</p>${optBtn('heal', 'Sleep', no ? 'The Sleepless Crown will not let you.' : `Heal ${n} HP.`, 'heart', no)}${optBtn('up', 'Mend', 'Upgrade a card.', 'hammer', !up)}${optBtn(
        'fuse',
        'Fuse',
        canFuse()
          ? `Join two cards into one: ${ready()
              .map(f => CARDS[f[2]].n)
              .join(' or ')}.`
          : 'Needs two cards that belong together. See Builds and fusions in the menu.',
        'bomb',
        !canFuse(),
      )}${no && !up ? '<button class="btn" data-o="go">Swim on</button>' : ''}`,
    );
    on(async o => {
      if (o === 'heal') heal(n);
      if (o === 'up') await upgradePick(1);
      if (o === 'fuse' && !(await fusePick())) return;
      G.screen = 'map';
      show();
    });
  },
  chest() {
    const c = G.chest,
      r = RELICS[c.id];
    // the other box: cursed, and nobody makes you
    if (c.open && !G.daily && c.foul === undefined) c.foul = cursed();
    const x = c.open && c.foul,
      xr = x && RELICS[x],
      xc = x && !xr && { uid: -5, id: x, up: 0 };
    const more =
        c.open && !c.more
          ? `<button class="opt" data-o="more"><i>${motif('doub')}</i><span><b>Reach deeper</b>${gloss('Gain 75 pearls and a Bad Omen.')}</span></button>`
          : '',
      box = `${x ? `<div class="box2"><h3>And a second box, chained shut</h3><p>Somebody did not want this one opened. ${xr ? `Inside: <b>${xr.n}</b>.` : 'Inside, a card:'}</p>${xr ? `<div class="xr"><i>${motif(xr.i)}</i><div><p>${xr.d.split(' Cursed: ')[0]}</p><p class="price2"><b>Cursed</b> ${xr.bad}</p></div></div>` : `<div class="row cards n1">${card(xc, { tag: 'div' })}</div>`}<p class="price2">${G.follow ? 'The more you carry, the more there is to follow.' : 'Take it, and something will come looking for it.'}</p><button class="btn low" data-o="foul">Take it anyway</button></div>` : ''}`;
    page(
      c.open
        ? `<span class="portrait" style="width:96px;height:96px">${motif('n_chest')}</span><h2>${r ? 'The chest is empty now' : 'Empty'}</h2>${r ? '' : '<p class="lead">You already own everything worth owning.</p>'}${box}${more}<button class="btn" data-o="go">Swim on</button>`
        : `<span class="portrait" style="width:170px;height:170px">${motif('n_chest')}</span><h2>A sea chest</h2><p class="lead">Still locked, but the hinges gave up years ago.</p><button class="btn" data-o="open">Open it</button>`,
    );
    on(o => {
      if (o === 'foul') {
        takeCursed(c.foul);
        c.foul = null;
        AU.sfx('debuff');
      } else if (o === 'more') {
        c.more = 1;
        G.gold += 75;
        addCard('omen');
      } else if (o === 'open') {
        c.open = true;
        if (c.id) gainRelic(c.id);
        if (has('skkey')) gainRelic(randRelic());
      } else G.screen = 'map';
      show();
    });
  },
  shop() {
    if (G.shop.shut) {
      page(
        `<span class="epic">${img('e_pock')}</span><h2>Caught</h2><p class="lead">He has your wrist before you have the thing. He bites it, once, in a businesslike way, and the hatch comes down. You lose 10 HP.</p><button class="btn" data-o="go">Swim on</button>`,
        'ev',
      );
      return on(() => {
        G.screen = 'map';
        show();
      });
    }
    const s = G.shop,
      pr = p => `<span class="price ${p > G.gold ? 'no' : ''}"><i>${motif('coin')}</i>${p}</span>`;
    let cur = UI.shopAt || null;
    UI.shopAt = null;
    page(
      `${keeper(s)}<div class="row cards shop">${s.cards.map((x, i) => (x.c ? `<div class="ware">${card(x.c, { attr: `data-o="c${i}" ${flagOf(x.c)}` })}${x.sale ? `<span class="half">Half price</span>` : ''}${pr(x.p)}</div>` : '')).join('')}</div>
 <div class="loot five">${s.relics.map((x, i) => `<button class="lt ${x.under ? 'under' : ''}" data-o="r${i}"><i>${motif(RELICS[x.id].i)}</i>${pr(x.p)}</button>`).join('')}${s.pots.map((x, i) => `<button class="lt" data-o="p${i}"><i>${vial(x.id)}</i>${pr(x.p)}</button>`).join('')}<button class="lt" data-o="fz" ${s.fused || !canFuse() ? 'disabled' : ''}><i>${motif('hammer')}</i>${s.fused ? '<span>Done</span>' : canFuse() ? pr(60) : '<span>Fuse</span>'}</button><button class="lt" data-o="rm" ${s.removed ? 'disabled' : ''}><i>${motif('rope')}</i>${s.removed ? '<span>Done</span>' : pr(G.removeCost)}</button></div><div class="panel" id="pan"></div>`,
      'one',
    );
    const at = k => {
      const i = +k.slice(1);
      if (k === 'fz')
        return s.fused || !canFuse()
          ? null
          : {
              n: 'Fuse two cards',
              d: `Join two cards into one: ${ready()
                .map(f => CARDS[f[2]].n)
                .join(' or ')}. Once per visit.`,
              p: 60,
            };
      if (k === 'rm')
        return s.removed
          ? null
          : { n: 'Remove a card', d: 'Cut a card out of your deck for good. Once per visit.', p: G.removeCost };
      if (k[0] === 'c') {
        const x = s.cards[i];
        return x?.c && { c: x.c, n: CARDS[x.c.id].n + (x.c.up ? '+' : ''), p: x.p };
      }
      const x = (k[0] === 'r' ? s.relics : s.pots)[i];
      if (!x) return null;
      const d = (k[0] === 'r' ? RELICS : POTIONS)[x.id];
      return { n: d.n, d: d.d, p: x.p };
    };
    const pan = () => {
      const w = cur && at(cur);
      if (!w) cur = null;
      main.querySelectorAll('.lt,.cards .card').forEach(x => x.classList.toggle('on', x.dataset.o === cur));
      $('#pan').innerHTML =
        (w
          ? `${w.d ? `<p><b>${w.n}</b> ${w.d}</p>${defList(defs(w.d))}` : defList(explain(w.c))}<div class="row"><button class="btn" data-o="buy" ${G.gold < w.p ? 'disabled' : ''}>${G.gold < w.p ? `${w.p - G.gold} pearls short` : cur === 'rm' ? `Remove for ${w.p}` : cur === 'fz' ? `Fuse for ${w.p}` : `Buy for ${w.p}`}</button>${'crp'.includes(cur[0]) && cur !== 'rm' && !pk().dead && !G.daily ? `<button class="btn low" data-o="swipe">Pocket it, ${stealOdds(cur[0])}%</button>` : ''}`
          : `<p class="soft">Tap anything to read about it.</p><div class="row">${!s.hag && !pk().dead && !G.daily && wares(s).length ? `<button class="btn low" data-o="haggle">Haggle, ${haggleOdds()}%</button>` : ''}`) +
        '<button class="btn low" data-o="go">Leave</button></div>';
    };
    pan();
    on(async o => {
      if (o === 'go') {
        G.screen = 'map';
        pk().shops = (pk().shops || 0) + 1;
        return show();
      }
      if (o === 'haggle') {
        const won = haggle();
        s.say = won
          ? '"You are robbing me," he says, and knocks a quarter off everything.'
          : '"How dare you," he says warmly, and puts everything up.';
        AU.sfx(won ? 'coin' : 'debuff');
        return show();
      }
      if (o === 'swipe') {
        if (cur[0] === 'p' && !G.potions.includes(null))
          return UI.note('Your vial belt is full. Tap a vial at the top to make room.');
        const won = swipe(cur[0]),
          i = +cur.slice(1),
          w = at(cur);
        AU.sfx(won ? 'pick' : 'hurt');
        if (won) {
          if (cur[0] === 'c') {
            G.deck.push(s.cards[i].c);
            s.cards[i].c = null;
          } else if (cur[0] === 'r') gainRelic(s.relics.splice(i, 1)[0].id);
          else gainPotion(s.pots.splice(i, 1)[0].id);
          pk().last = { n: w.n, how: 'stole' };
          s.say = `He counts the shelf. He counts it again. He looks at you, and smiles, and writes something down.`;
        }
        return show();
      }
      if (o === 'buy') {
        const w = at(cur),
          i = +cur.slice(1),
          paid = () => {
            G.gold -= w.p;
            AU.sfx('coin');
            pk().last = { n: w.n, how: 'bought' };
            if (!s.nice && !pk().dead) {
              s.nice = 1;
              pk().mood = Math.min(5, pk().mood + 1);
            }
          };
        if (!w || G.gold < w.p) return;
        if (cur === 'fz') {
          if (await fusePick()) {
            paid();
            s.fused = 1;
          }
        } else if (cur === 'rm') {
          const n = G.deck.length;
          await removePick(1);
          if (G.deck.length < n) {
            paid();
            G.removeCost += 25;
            s.removed = 1;
          }
        } else if (cur[0] === 'c') {
          paid();
          G.deck.push(s.cards[i].c);
          s.cards[i].c = null;
        } else if (cur[0] === 'r') {
          paid();
          gainRelic(s.relics[i].id);
          s.relics.splice(i, 1);
        } else {
          if (!G.potions.includes(null)) return UI.note('Your vial belt is full. Tap a vial at the top to make room.');
          paid();
          gainPotion(s.pots[i].id);
          s.pots.splice(i, 1);
        }
        return show();
      }
      cur = cur === o ? null : o;
      AU.sfx('pick');
      pan();
    });
  },
  hold() {
    const h = G.hold,
      nx = HOLD[h.step],
      got = h.got.map(i => HOLD[i].n);
    if (h.bust)
      page(
        `<span class="portrait">${motif('crate')}</span><h2>Something in there moved</h2><p class="lead">You drop everything, lose 9 HP, and swim out much faster than you swam in.</p><button class="btn" data-o="leave">Swim on</button>`,
      );
    else
      page(`<span class="portrait">${motif('crate')}</span><h2>Cargo hold</h2><p class="lead">${h.step ? 'Deeper in, it is darker, and the crates are better.' : 'The hatch is open and it goes a long way back. The good crates are always at the far end.'}</p>${got.length ? `<div class="panel"><p><b>Under your arm</b> ${got.join(', ')}</p></div>` : ''}
 ${nx ? optBtn('push', h.step ? 'Swim further in' : 'Swim in', `Find ${nx.n}. ${nx.safe}% safe. ${100 - nx.safe}%: drop everything and lose 9 HP.`, 'n_event') : '<p class="lead">That was the last crate.</p>'}<button class="btn ${got.length ? '' : 'low'}" data-o="leave">${got.length ? 'Get out with it' : 'Leave it alone'}</button>`);
    on(o => {
      if (o === 'push') {
        holdPush();
        AU.sfx(h.bust ? 'hurt' : 'coin', 0.6);
      } else holdLeave();
      show();
    });
  },
  current() {
    page(
      `<span class="portrait">${motif('wave')}</span><h2>Strong current</h2><p class="lead">It has hold of your boots and it is not asking. You can go where it goes, or hang on and see what it is carrying.</p>${optBtn('ride', 'Let go', 'Your next room can be any room in the row below.', 'compass')}${optBtn('hang', 'Hang on', 'Gain 45 pearls.', 'coin')}`,
    );
    on(o => {
      if (o === 'ride') G.free = 1;
      else G.gold += 45;
      G.screen = 'map';
      show();
    });
  },
  dead() {
    countLoss();
    logRun(false);
    if (G.daily)
      return end(
        'The daily dive got you',
        `${placeOf().n}, room ${G.floor}. Score ${diveScore()}. You can try it again as often as you like. Your best counts.`,
      );
    end('You did not come back up', `${placeOf().n}, room ${G.floor}. The Duchess keeps her gold.`);
  },
  won() {
    logRun(true);
    if (G.daily) return end('Daily dive done', `Score ${diveScore()}. A new one is waiting tomorrow.`);
    const w = store.get('lowtide.wins') || [];
    if (!w.some(x => x.t === G.t0))
      store.set('lowtide.wins', [...w, { t: G.t0, char: G.char, floor: G.floor, depth: G.depth || 0 }]);
    UI.unlock('captain');
    const nu = UI.unlock('debtor');
    const bk = bank(),
      nx = DEPTHS[G.depth || 0];
    page(
      `<span class="won">${heroPic(G.char)}</span><h1 style="text-align:center">She lets go</h1><p class="lead">Every coin she ever kept slides past you and settles. You have won. It is quiet for exactly as long as it takes to notice that the floor is warm.</p>${nu ? '<p class="lead">A man in a dented top hat is clinging to the anchor line. "You wouldn\'t happen to have seen a large eel?" he says. "With a book?" <b>You can now play as the Debtor.</b></p>' : ''}<button class="btn" data-o="down">Look down</button>`,
    );
    on(o => {
      if (o === 'down') {
        AU.hush();
        AU.sfx('final');
        main.innerHTML = `<div id="under">${img('under')}</div><div class="page"><div class="mid" id="last"><h1>She was only the lid</h1><p class="lead">It has been asleep under her for a very long time. It is not asleep now.</p><p class="lead">Your win is saved: ${G.kills} foes, ${G.relics.length} relics.${nx ? ` Depth ${(G.depth || 0) + 1} is open. ${nx.n}: ${nx.d}` : ' There is no deeper rung than this one. Yet.'}</p><div class="row"><button class="btn" data-o="haul">Bring up the salvage</button><button class="btn low" data-o="deck">See the deck</button></div></div></div>`;
        setTimeout(() => AU.music('trench', 'e'), 2600);
        return;
      }
      if (o === 'haul') {
        AU.music('title');
        page(
          `<h2>What you brought up</h2>${bankHtml(bk)}<div class="row"><button class="btn" data-o="again">Dive again</button><button class="btn low" data-o="deck">See the deck</button></div>`,
        );
        return;
      }
      if (o === 'deck') return showCards('Final deck', G.deck);
      G = null;
      show();
    });
  },
  combat() {
    startCombat();
    if (G.tut) {
      C.en[0].i = 0;
      step = 0;
      C.hand.sort((a, b) => a.uid - b.uid);
    }
    fight();
  },
  learned() {
    page(
      '<h2>That is the whole game</h2><p class="lead">Read what they are about to do, spend your energy, and make your deck better after every fight. Everything else explains itself: tap anything you do not know.</p><button class="btn" data-o="real">Start a real dive</button><button class="btn low" data-o="back">Back to the title</button>',
    );
    on(o => {
      G = null;
      if (o === 'real') {
        leaveRun();
        newRun('diver', (Math.random() * 2 ** 31) | 0);
      }
      show();
    });
  },
};
function end(t, s) {
  const m = Math.max(1, Math.round((Date.now() - G.t0) / 60000));
  page(
    `<span class="won">${heroPic(G.char)}</span><h1 style="text-align:center">${t}</h1><p class="lead">${s}</p><p class="lead">${G.kills} foes beaten, ${G.relics.length} relics, ${G.deck.length} cards, ${m} min since the run began.</p>${bankHtml(bank())}<div class="row"><button class="btn" data-o="again">Dive again</button><button class="btn low" data-o="deck">See the deck</button></div>`,
  );
  on(o => {
    if (o === 'deck') return showCards('Final deck', G.deck);
    G = null;
    show();
  });
}
let touch = false;
addEventListener(
  'pointerdown',
  e => {
    touch = e.pointerType === 'touch';
  },
  true,
);
main.addEventListener('click', async e => {
  const b = e.target.closest('[data-o]');
  if (!b || b.disabled || lock || !onFn) return;
  lock = true;
  try {
    await onFn(b.dataset.o);
  } finally {
    lock = false;
  }
});
document.addEventListener(
  'click',
  e => {
    if (e.target.closest?.('.btn,.opt,.ch,.ib,.pile,[data-pk]')) AU.sfx('click');
  },
  true,
);
// which music goes with this screen. A boss waits in silence: entrance() starts its theme
const tuneOf = a => PLACETUNE[a][G.place?.[a] || 0];
const bossTune = () => AU.music(G.enc[0], 'b', [[tuneOf(G.act), 'c']]);
const tune = () => {
  const x = G ? G.screen : 'title';
  if (!G) AU.music('title');
  else if (x === 'dead') AU.music('');
  else if (x !== 'combat')
    AU.music(tuneOf(G.act), 'c', [
      [tuneOf(G.act), 'f'],
      [bossOf(G.act)[0], 'b'],
    ]);
  else if (G.kind === 'boss' && TUNES[G.enc[0]]) AU.hush();
  else AU.music(tuneOf(G.act), G.kind === 'fight' ? 'f' : 'e', [[tuneOf(G.act), 'c']]);
  AU.low(false);
  if (x === 'reward' && !AU.finishing) AU.sfx('win');
  if (x === 'dead') AU.sfx('lose');
};
function show() {
  if (G) ts = 'title';
  hideTip();
  onFn = null;
  sel = pot = null;
  busy = false;
  C = null;
  if (G) save();
  SCREENS[
    !G
      ? 'title'
      : G.fresh?.length && G.screen !== 'combat' && G.screen !== 'dead' && G.screen !== 'won'
        ? 'relics'
        : G.screen
  ]();
  bar();
  tune();
}

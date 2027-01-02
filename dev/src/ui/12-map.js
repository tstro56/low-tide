/* ---------- map ---------- */
const nIcon = t => motif({ hold: 'crate', current: 'wave', hunt: 'hook', cut: 'cut' }[t] || 'n_' + t),
  names = l =>
    l
      .map(e => FOES[e].n)
      .filter((x, i, a) => a.indexOf(x) === i)
      .join(' and ');
// A boss fight may be more than one creature, so the name comes from the words on its name card
const bossName = a => BOSS[bossOf(a)[0]].n || FOES[bossOf(a)[0]].n;
const wayOf = n =>
  n.dark
    ? 'You cannot see what is in there.'
    : `${WAYS[n.way].n}. ${n.way === 'brute' ? names(n.enc) + ', bigger than usual. Harder than any elite. Beat it for a rare relic and a rare card.' : WAYS[n.way].d}`;
const about = n =>
  n.type === 'cut'
    ? `${wayOf(n)} You come out further down and miss the rooms on the way.`
    : n.type === 'mark'
      ? `${names(n.enc)}. Meaner than an elite, and you can always swim around it. Guards ${RELICS[n.relic]?.n || 'a relic'}${n.relic ? ': ' + RELICS[n.relic].d : '.'}`
      : n.type === 'elite'
        ? (n.enc ? `${names(n.enc)}. Hard to beat.` : 'Hard to beat.') +
          (n.relic ? ` Guards ${RELICS[n.relic].n}: ${RELICS[n.relic].d}` : ' Guards a relic.')
        : {
            fight:
              'Pearls and a card.' +
              (n.rule
                ? ` ${STATUS[n.rule].n}: ${n.rule === 'bones' ? 'every 3 turns, bones hit everyone for 12.' : STATUS[n.rule].d()}`
                : ''),
            event: 'Could be anything.',
            hunt: G.hunt
              ? `${FOES[G.hunt.id].n} is hiding here with your ${G.hunt.relic ? RELICS[G.hunt.relic].n : G.hunt.gold + ' pearls'}. It is cornered, so it cannot run this time.`
              : '',
            shop: 'Cards, relics and vials for pearls. Remove a card.',
            rest: 'Sleep to heal, or upgrade a card.',
            chest: 'A free relic.',
            hold: 'Push your luck. Better loot the further in you go.',
            current: 'Swim to any room in the next row, or grab 45 pearls.',
          }[n.type] || '';
const NODE = {
  fight: 'Fight',
  elite: 'Elite',
  event: 'Something odd',
  shop: 'Shop',
  rest: 'Air pocket',
  chest: 'Chest',
  hold: 'Cargo hold',
  current: 'Strong current',
  hunt: 'The thief',
  mark: 'Marked monster',
  cut: 'Shortcut',
  ferry: 'The Ferryman',
  boss: 'Boss',
};
const SEA = [
    ['#0d3036', '#0b272d', '#0a2025', '#09191e', '#081317'],
    ['#0a2328', '#091c21', '#08161a', '#071115', '#060d10'],
    ['#1c1526', '#17111f', '#120e19', '#0e0b13', '#0a080d'],
    ['#10301f', '#0d281b', '#0b2119', '#091a15', '#081317'],
    ['#14242f', '#111e28', '#0e1920', '#0b1419', '#081014'],
  ],
  SEAL = ['#5fb5a8', '#4a8d88', '#76649a', '#7fb58a', '#8fa9bb'];
function drawMap(root, live) {
  const H = sideways() ? 64 : 78,
    top = sideways() ? 40 : 60,
    two = ferryHere(),
    step = two ? 128 : 0,
    h = top + ROWS * H + 120 + step,
    go = live ? nextNodes() : [],
    isGo = n => go.some(g => g.r === n.r && g.c === n.c),
    was = n => G.path.some(p => p[0] === n.r && p[1] === n.c),
    pal = SEA[bgOf()];
  const X0 = n => 14 + n.c * 18 + (((n.r * 37 + n.c * 61) % 7) - 3),
    Y0 = n => top + n.r * H + (((n.r * 53 + n.c * 29) % 15) - 7),
    a = placeOf();
  let ln = '';
  const line = (p, q, x2, y2, cut) => {
    const w = was(p) && (!q || was(q)) && (q || G.pos?.r >= ROWS);
    ln += `<path d="M${X0(p)} ${Y0(p)}L${x2} ${y2}" stroke="${w ? K.ochre : cut ? K.coral : K.bone}" stroke-width="${w ? 5 : 3}" stroke-dasharray="${w ? 'none' : '3 9'}" fill="none" vector-effect="non-scaling-stroke" opacity="${w ? 1 : 0.95}"/>`;
  };
  for (const row of G.map)
    for (const n of row)
      if (n) {
        if (n.r === ROWS - 1) line(n, null, 50, top + ROWS * H + 30);
        else
          for (const c of n.to) {
            const m = G.map[hop(n)][c];
            line(n, m, X0(m), Y0(m), n.type === 'cut');
          }
      }
  const bands =
    `<path d="M0 0H100V${h}H0Z" fill="${pal[0]}"/>` +
    pal
      .map((f, i) =>
        !i
          ? ''
          : `<path d="M0 ${(i * h) / 5}Q25 ${(i * h) / 5 - 26} 50 ${(i * h) / 5}T100 ${(i * h) / 5 - 6}V${h}H0Z" fill="${f}"/>`,
      )
      .join('');
  const boss = FOES[bossOf(G.act)[0]],
    bn = bossName(G.act),
    b = { r: ROWS + (two ? 1 : 0), c: 2, type: 'boss' },
    fy = { r: ROWS, c: 2, type: 'ferry' },
    dare = live && canDare() ? G.dare || 0 : -1,
    bet = dare >= 0 && betOk(G.bet || 0) ? G.bet || 0 : 0,
    near = live ? followIn() : 0,
    yB = top + ROWS * H + 45 + step;
  if (two)
    ln += `<path d="M50 ${yB - step}V${yB}" stroke="${G.pos?.r > ROWS ? K.ochre : K.bone}" stroke-width="3" stroke-dasharray="3 9" fill="none" vector-effect="non-scaling-stroke"/>`;
  root.innerHTML = `<div id="map" style="background:${pal[4]}"><div class="mh"><h2>${a.n}</h2><p>${G.depth ? `Depth ${G.depth}. ` : ''}${live ? 'Choose where to dive next' : a.sub}</p>${!G.daily && G.act < ACTS.length - 1 ? `<p class="nx">Below this: ${placeOf(G.act + 1).n}, home of ${bossName(G.act + 1)}</p>` : ''}${near ? `<p class="fol"><i>${motif('follow')}</i>${near > 1 ? `Something is following you. ${near - 1} more fight${near > 2 ? 's' : ''} before it catches up.` : 'Something is right behind you. It joins your next ordinary fight.'}</p>` : ''}${dare >= 0 ? `<div class="asks"><button id="dare" class="d${dare}" aria-pressed="${!!dare}"><i>${motif('doub')}</i>${STAKES[dare].n}</button>${bet || BETS.some((_, i) => i && betOk(i)) ? `<button id="bet" class="${bet ? 'd1' : ''}" aria-pressed="${!!bet}"><i>${motif('bet')}</i>${BETS[bet].n}</button>` : ''}</div>${dare ? `<p class="dd">${STAKES[dare].d}</p>` : ''}${bet ? `<p class="dd">Your bet: ${betSize()} pearls that you ${BETS[bet].d} in your next fight. Win it and get ${betSize() * betPay(bet)} back.</p>` : ''}` : ''}</div><div id="mapin" style="height:${h}px"><svg viewBox="0 0 100 ${h}" preserveAspectRatio="none">${bands}${rep(Math.floor(h / 13), i => `<path d="M0 ${i * 13}Q${12 + (i % 5) * 3} ${i * 13 - 9} 28 ${i * 13 + 3}T58 ${i * 13}T100 ${i * 13 - 4}" fill="none" stroke="${SEAL[bgOf()]}" stroke-width="${(2.6 * (1 - (i * 13) / h) ** 1.3 + 0.5).toFixed(2)}" vector-effect="non-scaling-stroke" opacity=".42"/>`)}</svg><div id="nodes"><svg viewBox="0 0 100 ${h}" preserveAspectRatio="none">${ln}</svg>${G.map
    .flat()
    .filter(Boolean)
    .map(
      n =>
        `<button class="nd ${isGo(n) ? 'go' : ''} ${was(n) ? 'was' : ''} ${['hunt', 'mark', 'cut'].includes(n.type) ? n.type : ''} ${(dare > 0 || bet) && DARES.includes(n.type) ? 'dared' : ''}" style="left:${X0(n)}%;top:${Y0(n)}px" ${isGo(n) ? `data-n="${n.r},${n.c}"` : 'tabindex="-1"'} data-i="${n.r},${n.c}" ${touch ? '' : tipAttr(NODE[n.type], about(n))} aria-label="${NODE[n.type]}">${n.type === 'mark' ? foePic(n.enc[0]) : nIcon(n.type)}${n.rule ? `<em class="rl">${motif(STATUS[n.rule].i)}</em>` : ''}${n.type === 'mark' && n.relic && !was(n) ? `<em class="rl">${motif(RELICS[n.relic].i)}</em>` : ''}</button>`,
    )
    .join(
      '',
    )}${two ? `<button class="nd boss gate ${isGo(fy) ? 'go' : ''} ${was(fy) ? 'was' : ''}" style="left:50%;top:${yB - step}px" ${isGo(fy) ? 'data-n="ferry"' : ''} ${tipAttr('The Ferryman', 'Stands between you and the Duchess. Each turn he asks for something, and uses what you give him. Beat him and he rows you across, and you wake with some HP back.')} aria-label="Boss: The Ferryman">${foePic('ferry')}</button>` : ''}<button class="nd boss ${isGo(b) ? 'go' : ''}" style="left:50%;top:${yB}px" ${isGo(b) ? 'data-n="boss"' : ''} ${tipAttr(bn, 'Waits at the bottom of ' + a.n + '.' + (boss.greed ? ` She counts every relic you carry as stolen, and she can be bought off with pearls. You carry ${G.relics.length} relics and ${G.gold} pearls.` : ''))} aria-label="Boss: ${bn}">${foePic(bossOf(G.act)[0])}</button></div></div><div class="leg">${Object.keys(
    NODE,
  )
    .filter(
      k =>
        !['boss', 'ferry', 'mark'].includes(k) &&
        (k !== 'cut' || G.map.flat().some(n => n?.type === 'cut')) &&
        (k !== 'hunt' || G.hunt),
    )
    .map(k => `<span><i>${nIcon(k)}</i>${NODE[k]}</span>`)
    .join('')}</div></div><div id="ninfo" hidden></div>`;
  const m = root.querySelector('#map');
  m.scrollTop = Math.max(0, (G.pos ? Y0(G.pos) : 0) - 120);
  const info = root.querySelector('#ninfo'),
    dive = n => {
      hideTip();
      AU.sfx('click');
      enterNode(n);
      show();
    };
  root.onclick = e => {
    const ask = live && e.target.closest('#dare,#bet');
    if (ask) {
      if (ask.id === 'dare') G.dare = ((G.dare || 0) + 1) % STAKES.length;
      else G.bet = nextBet();
      AU.sfx((ask.id === 'dare' ? G.dare : G.bet) ? 'coin' : 'click');
      const y = m.scrollTop;
      save();
      drawMap(root, live);
      root.querySelector('#map').scrollTop = y;
      return;
    }
    if (e.target.closest('#ndive')) return dive(go.find(g => g.r + ',' + g.c === info.dataset.at));
    const q = e.target.closest('[data-i]');
    if (!q) {
      if (info && !e.target.closest('[data-n]')) info.hidden = true;
      if (!live) return;
    } else {
      const n = G.map.flat().find(n => n && n.r + ',' + n.c === q.dataset.i),
        g = live && isGo(n),
        slow = n.rule || ['elite', 'hold', 'current', 'hunt', 'mark', 'cut'].includes(n.type);
      if (g && (!slow || (info.dataset.at === q.dataset.i && !info.hidden))) return dive(n);
      root.querySelectorAll('.nd.pick').forEach(x => x.classList.remove('pick'));
      q.classList.add('pick');
      AU.sfx('pick');
      info.dataset.at = q.dataset.i;
      info.hidden = false;
      info.innerHTML = `<i>${n.type === 'mark' ? motif(RELICS[n.relic]?.i || 'skull') : nIcon(n.type)}</i><p><b>${NODE[n.type]}</b> ${about(n)}</p>${g ? '<button class="btn" id="ndive">Dive</button>' : ''}`;
      return;
    }
    if (!live) return;
    const n = e.target.closest('[data-n]');
    if (!n) return;
    hideTip();
    AU.sfx('click');
    enterNode(
      n.dataset.n === 'boss' ? b : n.dataset.n === 'ferry' ? fy : go.find(g => g.r + ',' + g.c === n.dataset.n),
    );
    show();
  };
}

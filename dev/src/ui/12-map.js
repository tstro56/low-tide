/* ---------- map ---------- */
const nIcon = t => motif({ hold: 'crate', current: 'wave', hunt: 'hook' }[t] || 'n_' + t),
  names = l =>
    l
      .map(e => FOES[e].n)
      .filter((x, i, a) => a.indexOf(x) === i)
      .join(' and ');
const about = n =>
  n.type === 'elite'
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
    h = top + ROWS * H + 120,
    go = live ? nextNodes() : [],
    isGo = n => go.some(g => g.r === n.r && g.c === n.c),
    was = n => G.path.some(p => p[0] === n.r && p[1] === n.c),
    pal = SEA[bgOf()];
  const X0 = n => 14 + n.c * 18 + (((n.r * 37 + n.c * 61) % 7) - 3),
    Y0 = n => top + n.r * H + (((n.r * 53 + n.c * 29) % 15) - 7),
    a = placeOf();
  let ln = '';
  const line = (p, q, x2, y2) => {
    const w = was(p) && (!q || was(q)) && (q || G.pos?.r === ROWS);
    ln += `<path d="M${X0(p)} ${Y0(p)}L${x2} ${y2}" stroke="${w ? K.ochre : K.bone}" stroke-width="${w ? 5 : 3}" stroke-dasharray="${w ? 'none' : '3 9'}" fill="none" vector-effect="non-scaling-stroke" opacity="${w ? 1 : 0.95}"/>`;
  };
  for (const row of G.map)
    for (const n of row)
      if (n) {
        if (n.r === ROWS - 1) line(n, null, 50, top + ROWS * H + 30);
        else
          for (const c of n.to) {
            const m = G.map[n.r + 1][c];
            line(n, m, X0(m), Y0(m));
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
    b = { r: ROWS, c: 2, type: 'boss' };
  root.innerHTML = `<div id="map" style="background:${pal[4]}"><div class="mh"><h2>${a.n}</h2><p>${G.depth ? `Depth ${G.depth}. ` : ''}${live ? 'Choose where to dive next' : a.sub}</p>${!G.daily && G.act < ACTS.length - 1 ? `<p class="nx">Below this: ${placeOf(G.act + 1).n}, home of ${FOES[bossOf(G.act + 1)[0]].n}</p>` : ''}</div><div id="mapin" style="height:${h}px"><svg viewBox="0 0 100 ${h}" preserveAspectRatio="none">${bands}${rep(Math.floor(h / 13), i => `<path d="M0 ${i * 13}Q${12 + (i % 5) * 3} ${i * 13 - 9} 28 ${i * 13 + 3}T58 ${i * 13}T100 ${i * 13 - 4}" fill="none" stroke="${SEAL[bgOf()]}" stroke-width="${(2.6 * (1 - (i * 13) / h) ** 1.3 + 0.5).toFixed(2)}" vector-effect="non-scaling-stroke" opacity=".42"/>`)}</svg><div id="nodes"><svg viewBox="0 0 100 ${h}" preserveAspectRatio="none">${ln}</svg>${G.map
    .flat()
    .filter(Boolean)
    .map(
      n =>
        `<button class="nd ${isGo(n) ? 'go' : ''} ${was(n) ? 'was' : ''} ${n.type === 'hunt' ? 'hunt' : ''}" style="left:${X0(n)}%;top:${Y0(n)}px" ${isGo(n) ? `data-n="${n.r},${n.c}"` : 'tabindex="-1"'} data-i="${n.r},${n.c}" ${touch ? '' : tipAttr(NODE[n.type], about(n))} aria-label="${NODE[n.type]}">${nIcon(n.type)}${n.rule ? `<em class="rl">${motif(STATUS[n.rule].i)}</em>` : ''}</button>`,
    )
    .join(
      '',
    )}<button class="nd boss ${isGo(b) ? 'go' : ''}" style="left:50%;top:${top + ROWS * H + 45}px" ${isGo(b) ? 'data-n="boss"' : ''} ${tipAttr(boss.n, 'Waits at the bottom of ' + a.n + '.' + (boss.greed ? ` She counts every relic you carry as stolen, and she can be bought off with pearls. You carry ${G.relics.length} relics and ${G.gold} pearls.` : ''))} aria-label="Boss: ${boss.n}">${foePic(bossOf(G.act)[0])}</button></div></div><div class="leg">${Object.keys(
    NODE,
  )
    .filter(k => k !== 'boss' && (k !== 'hunt' || G.hunt))
    .map(k => `<span><i>${nIcon(k)}</i>${NODE[k]}</span>`)
    .join('')}</div></div><div id="ninfo" hidden></div>`;
  const m = root.querySelector('#map');
  m.scrollTop = Math.max(0, (G.pos ? Y0(G.pos) : 0) - 120);
  const info = $('#ninfo'),
    dive = n => {
      hideTip();
      AU.sfx('click');
      enterNode(n);
      show();
    };
  root.onclick = e => {
    if (e.target.closest('#ndive')) return dive(go.find(g => g.r + ',' + g.c === info.dataset.at));
    const q = e.target.closest('[data-i]');
    if (!q) {
      if (info && !e.target.closest('[data-n]')) info.hidden = true;
      if (!live) return;
    } else {
      const n = G.map.flat().find(n => n && n.r + ',' + n.c === q.dataset.i),
        g = live && isGo(n),
        slow = n.rule || ['elite', 'hold', 'current', 'hunt'].includes(n.type);
      if (g && (!slow || (info.dataset.at === q.dataset.i && !info.hidden))) return dive(n);
      root.querySelectorAll('.nd.pick').forEach(x => x.classList.remove('pick'));
      q.classList.add('pick');
      AU.sfx('pick');
      info.dataset.at = q.dataset.i;
      info.hidden = false;
      info.innerHTML = `<i>${nIcon(n.type)}</i><p><b>${NODE[n.type]}</b> ${about(n)}</p>${g ? '<button class="btn" id="ndive">Dive</button>' : ''}`;
      return;
    }
    if (!live) return;
    const n = e.target.closest('[data-n]');
    if (!n) return;
    hideTip();
    AU.sfx('click');
    enterNode(n.dataset.n === 'boss' ? b : go.find(g => g.r + ',' + g.c === n.dataset.n));
    show();
  };
}

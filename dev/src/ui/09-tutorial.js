// A first fight with someone talking you through it
const learn = () => {
  newRun('diver', 4242);
  G.tut = 1;
  G.deck = ['d_kick', 'd_kick', 'd_brace', 'd_bear', 'd_blow'].map(i => make(i));
  G.map = genMap();
  G.kind = 'fight';
  G.enc = ['crab'];
  G.screen = 'combat';
  show();
};
const STEPS = [
  {
    at: '.foe .it',
    t: 'This is what it will do next: hit you for 7 and put up 5 Block. Enemies always show their next move.',
  },
  { at: '#me .it', t: 'This is what you would lose if you ended your turn now. Block brings it down.' },
  { at: '#en', t: 'Cards cost energy, shown in their corner. You get 3 each turn, and it does not carry over.' },
  { at: '#hand', t: 'Tap <b>Lead Boot</b>, then tap the crab. You can also drag a card up.', ok: () => C.atk > 0 },
  {
    at: '#hand',
    t: 'Now play <b>Brace</b>. Watch the number by your health.',
    ok: () => C.hand.every(c => c.id !== 'd_brace'),
  },
  {
    at: '#hand',
    t: '<b>Bear Down</b> gives Block and Pressure. Pressure stays between turns. Play it.',
    ok: () => C.hand.every(c => c.id !== 'd_bear') || C.turn > 1,
  },
  { at: '#et', t: 'Out of energy. End your turn, and you draw a new hand.', ok: () => C.turn > 1 && C.phase === 'you' },
  {
    at: '#gauge',
    t: 'Play <b>Bear Down</b> to push Pressure past 10. Then any card that says Vent becomes a Burst, and counts double.',
    ok: () => C.press >= 10 || C.turn > 2,
  },
  { at: '#hand', t: 'Now <b>Blowout</b>. The number on the crab is what it will do.', ok: () => false },
];
let step = 0;
const coach = () => {
  const b = $('#coach');
  if (!b || !G?.tut || !C) return;
  while (STEPS[step]?.ok?.() && step < STEPS.length - 1) step++;
  const x = STEPS[step];
  document.querySelectorAll('.spot').forEach(q => q.classList.remove('spot'));
  if (!x || C.over || busy) {
    b.hidden = true;
    return;
  }
  if (x.at !== '#hand') $(x.at)?.classList.add('spot');
  b.classList.toggle('low', ['.foe .it', '#me .it', '#en'].includes(x.at));
  b.hidden = false;
  const h = `<p>${x.t}</p>${x.ok ? '' : '<button class="btn" id="gotit">Got it</button>'}`;
  if (b._h !== h) b.innerHTML = b._h = h;
};

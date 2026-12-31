const warm = () => {
  for (const n of [
    'icons',
    ...Object.values(FRAME).map(f => 'frame_' + f),
    'gem_u',
    'gem_r',
    ...Object.keys(CARDS)
      .filter(k => !G || !CARDS[k].c || CARDS[k].c === G.char)
      .map(k => 'c_' + k),
    'g_gun',
    'g_bos',
    'g_cook',
    'g_coll',
  ])
    new Image().src = `img/${n}.webp`;
};
const awardQuiet = w => {
  const n = UI.note;
  UI.note = () => {};
  awardWin(w.char, w.depth || 0);
  UI.award('crab');
  UI.award(outfitKey(w.char, 1));
  UI.note = n;
};
const wake = () => {
  saved = store.get(RUN);
  if (saved?.v !== 1) saved = null;
  savedDay = store.get(DRUN);
  if (savedDay?.daily?.day !== dayNow()) savedDay = null;
};
// Take in what the account knew that this browser did not
const adopt = () => {
  Object.assign(prog, store.get('lowtide.prog') || {});
  for (const x of store.get('lowtide.own') || []) own.add(x);
  for (const x of store.get('lowtide.taught') || []) taught.add(x);
  Object.assign(opt, store.get(OPT) || {});
  AU.set?.(opt);
  if (!G) wake();
  for (const w of store.get('lowtide.wins') || []) awardQuiet(w);
  dress();
  holding = false;
  if (!G && !ov.classList.contains('on')) show();
};
function start(d) {
  setTimeout(warm, 900);
  if (cloud.state === 'wait' && !store.get(RUN) && !store.get('lowtide.prog')) {
    holding = true;
    setTimeout(() => {
      if (holding) {
        holding = false;
        if (!G) show();
      }
    }, 7000);
  }
  setTimeout(() => cloud.start(), 0);
  saved = d?.run || store.get(RUN);
  if (saved?.v !== 1) saved = null;
  savedDay = store.get(DRUN);
  if (savedDay?.daily?.day !== dayNow()) savedDay = null;
  for (const w of store.get('lowtide.wins') || []) {
    awardQuiet(w);
  }
  dress();
  show();
}
if (window.claude?.hot?.ready) window.claude.hot.ready(start);
else start(window.claude?.hot?.data);

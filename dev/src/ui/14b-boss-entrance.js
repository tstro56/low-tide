// A boss gets a proper introduction: the lights drop, a shape walks in, then the name. A tap skips it
async function entrance(id) {
  const cb = $('#cb'),
    b = BOSS[id],
    say = typeof b.say === 'function' ? b.say() : b.say,
    d = document.createElement('div');
  let skip = null;
  const until = ms => Promise.race([wait(ms), new Promise(r => (skip = r)).then(() => 'skip')]);
  d.id = 'intro';
  d.innerHTML = `<div class="nm3"><small>${b.sub}</small><h2>${b.n || FOES[id].n}</h2><p>${say}</p></div>`;
  d.onclick = e => {
    e.stopPropagation();
    d.skipped = 1;
    skip?.();
  };
  busy = true;
  cb.classList.remove('enter');
  cb.classList.add('arrive');
  cb.append(d);
  AU.sfx('charge');
  await until(calm ? 200 : 950);
  if (cb.isConnected) bossTune();
  if (!d.skipped && cb.isConnected) {
    cb.classList.add('seen');
    AU.sfx('burst');
    quake(0.9);
    for (const e of C.en) lunge(e);
    await until(calm ? 1200 : 2300);
  }
  if (!cb.isConnected) return;
  d.classList.add('out');
  cb.classList.remove('arrive', 'seen');
  setTimeout(() => d.remove(), 300);
  busy = false;
  sync();
}

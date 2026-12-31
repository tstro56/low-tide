// Drawing, input and flow. Rules live in engine.js, content in data.js, pictures in art.js.
const $ = s => document.querySelector(s),
  main = $('#main'),
  RUN = 'lowtide.run',
  DRUN = 'lowtide.day',
  OPT = 'lowtide.opt';
// Progress is kept in this browser and, when the page can, in the player's Claude account. Phones clear browser storage, so the account copy is the one to trust.
const mem = {},
  disk = {
    get(k) {
      try {
        return JSON.parse(localStorage.getItem(k));
      } catch {
        return null;
      }
    },
    set(k, v) {
      try {
        v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v));
      } catch {}
    },
  };
const stamps = disk.get('lowtide.t') || {};
const store = {
  get(k) {
    return disk.get(k) ?? mem[k] ?? null;
  },
  set(k, v) {
    mem[k] = v;
    disk.set(k, v);
    stamps[k] = Date.now();
    disk.set('lowtide.t', stamps);
    cloud.push(k);
  },
};
const SYNC = ['run', 'day', 'unlock', 'prog', 'own', 'wins', 'log', 'best', 'opt', 'taught'].map(k => 'lowtide.' + k);
const cloud = {
  state: window.claude?.use ? 'wait' : 'off',
  col: null,
  todo: new Set(),
  run: {},
  timer: {},
  last: {},
  push(k) {
    if (!SYNC.includes(k) || cloud.state === 'off') return;
    cloud.todo.add(k);
    if (cloud.state === 'on') {
      clearTimeout(cloud.timer[k]);
      cloud.timer[k] = setTimeout(() => cloud.send(k), 700);
    }
  },
  async send(k) {
    if (cloud.state !== 'on' || cloud.run[k] || !cloud.todo.has(k)) return;
    cloud.todo.delete(k);
    const v = JSON.stringify(store.get(k));
    if (v === cloud.last[k]) return;
    cloud.run[k] = 1;
    try {
      await cloud.col.doc(k.slice(8)).set({ v, t: stamps[k] || Date.now() });
      cloud.last[k] = v;
    } catch (e) {
      if (['unavailable', 'resource_exhausted'].includes(e?.code)) {
        cloud.todo.add(k);
        setTimeout(() => cloud.send(k), 6000);
      } else cloud.state = 'off';
    }
    cloud.run[k] = 0;
    if (cloud.todo.has(k)) cloud.push(k);
  },
  // read what the account holds, join it with what is here, then save whatever changed
  async pull() {
    const q = await cloud.col.get();
    if (q.metadata?.fromCache) return false;
    const there = {};
    q.docs.forEach(d => {
      const x = d.data();
      try {
        there['lowtide.' + d.id] = { v: JSON.parse(x.v), t: x.t || 0, s: x.v };
      } catch {}
    });
    for (const k of SYNC) {
      const r = there[k];
      if (!r) {
        if (store.get(k) != null) cloud.todo.add(k);
        continue;
      }
      cloud.last[k] = r.s;
      const a = store.get(k);
      if (G && (k === 'lowtide.run' || k === 'lowtide.day')) {
        cloud.todo.add(k);
        continue;
      }
      const m = mergeSave(k.slice(8), a, r.v, stamps[k] || 0, r.t);
      if (JSON.stringify(m) !== JSON.stringify(a)) {
        mem[k] = m;
        disk.set(k, m);
        stamps[k] = Math.max(stamps[k] || 0, r.t);
      }
      if (JSON.stringify(m) !== r.s) cloud.todo.add(k);
    }
    disk.set('lowtide.t', stamps);
    cloud.state = 'on';
    adopt();
    for (const k of cloud.todo) cloud.push(k);
    return true;
  },
  async start() {
    if (cloud.state === 'off') return;
    try {
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]),
        id = await user?.id();
      if (!db || !id) throw 0;
      cloud.col = db.collection('data/users/' + id);
      for (let i = 0; i < 8; i++) {
        try {
          if (await cloud.pull()) return;
        } catch (e) {
          if (e?.code !== 'unavailable') throw e;
        }
        await new Promise(r => setTimeout(r, 1200 * (i + 1)));
      }
      throw 0;
    } catch (e) {
      cloud.state = 'off';
      if (holding) {
        holding = false;
        if (!G) show();
      }
    }
  },
};
let holding = false;
document.addEventListener('visibilitychange', () => {
  if (cloud.state !== 'on') return;
  if (document.hidden) for (const k of [...cloud.todo]) cloud.send(k);
  else if (!cloud.todo.size && !Object.values(cloud.run).some(Boolean)) cloud.pull().catch(() => {});
});
const opt = { fast: false, sound: true, music: true, ...store.get(OPT) };
let saved = null,
  sel = null,
  pot = null,
  busy = false,
  drag = null,
  aim = 0;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 120) : opt.fast ? ms * 0.4 : ms));
const kwRe = new RegExp('\\b(' + Object.keys(KEYWORDS).join('|') + ')\\b', 'g');
let savedDay = null;
const dayNow = () => {
  const d = new Date();
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
};
const save = () => {
  if (!G || G.tut) return;
  const x = ['won', 'dead'].includes(G.screen) ? null : JSON.parse(JSON.stringify(G));
  if (G.daily) {
    savedDay = x;
    store.set(DRUN, x);
  } else {
    saved = x;
    store.set(RUN, x);
  }
};
window.claude?.hot?.snapshot?.(() => ({ run: saved }));

AU.set({ sound: opt.sound !== false, music: opt.music !== false });
FX.quiet(matchMedia('(prefers-reduced-motion:reduce)').matches);

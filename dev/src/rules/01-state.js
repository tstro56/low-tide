// Rules only: no drawing in here. UI hooks are filled in by ui.js (or by the test bot).
let G = null,
  C = null;
const UI = {
  pick: async (t, l, n) => l.slice(0, n),
  beat: async () => {},
  fx() {},
  note() {},
  open: () => false,
  feat() {},
  award() {},
  ghost: async l => l[0],
  fork: async () => 1,
  fuse: async l => l[0],
};
// Locked things stay out of every reward until found. A daily dive never holds any, so it is the same for everyone
const avail = o => !o.lk || (!G?.daily && UI.open(o.lk));
const rnd = () => {
  let t = (G.rng = (G.rng + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), 1 | t);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)),
  one = a => a[Math.floor(rnd() * a.length)];
const shuffle = a => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const TOUGH = [1.06, 1.23, 1.37]; // enemy HP by act, outside daily dives
const mine = () => (C?.gone ? G.relics.filter(r => r !== C.gone) : G.relics); // a stolen relic does nothing until you get it back
const has = r => mine().includes(r);
const taken = r => G.relics.includes(r) || G.hunt?.relic === r; // yours, even if a thief has it right now

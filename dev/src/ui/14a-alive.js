// Living pictures. Each creature is one still picture, cut into thin rows that slide, so arms trail, kelp leans and
// chests breathe. Two springs on top (lean and squash) carry every wind-up, blow and flinch.
const live = new Map(); // .pic element -> its body
// Row by row: v is 0 at the top and 1 at the bottom, t is seconds. Gives [sideways, width], in body heights.
const IDLE = {
  float: (v, t) => [0.03 * Math.sin(t * 2.1 - v * 5) * v ** 1.4, 1 + 0.018 * Math.sin(t * 2.1 - v * 3)],
  swim: (v, t) => [0.011 * Math.sin(t * 3.2 - v * 6), 1 + 0.022 * Math.sin(t * 3.2)],
  sway: (v, t) => [0.05 * Math.sin(t * 1.3 - (1 - v) * 2.6) * (1 - v) ** 1.5, 1],
  crawl: (v, t) => [0.006 * Math.sin(t * 2.4 + v * 9) * v, 1 + 0.01 * Math.sin(t * 4.1)],
  stand: (v, t) => [
    0.008 * Math.sin(t * 1.1) * (1 - v),
    1 + 0.022 * Math.sin(t * 1.9) * Math.exp(-(((v - 0.42) / 0.14) ** 2)),
  ],
  heavy: (v, t) => [0.004 * Math.sin(t * 0.8) * (1 - v), 1 + 0.02 * Math.sin(t * 1.2) * Math.sin(Math.PI * v)],
  hang: (v, t) => [0.035 * Math.sin(t * 1.5) * v, 1],
};
const PIVOT = { float: 0.45, swim: 0.5, hang: 0.05 }; // where a lean turns around; everyone else stands on the floor
const SOFT = { heavy: 0.55, hang: 0.8, stand: 0.85, crawl: 0.8, float: 1.3, sway: 1.5 };
const spring = (s, k, dt, stiff, damp) => {
  s[k + 'v'] += (-(s[k] - s[k + 't']) * stiff - s[k + 'v'] * damp) * dt;
  s[k] += s[k + 'v'] * dt;
};
const bodyOf = u => live.get(uel(u)?.querySelector('.pic'));
// A blow: pw from 0 to 1, away from whoever struck
const jolt = (u, pw) => {
  const s = bodyOf(u);
  if (!s) return;
  s.leanv += s.dir * (0.6 + pw * 2.6) * s.soft;
  s.sqv -= (0.4 + pw * 1.8) * s.soft;
  s.rip = pw;
  s.ript = 0;
};
// Hold a pose for a moment, then let the springs bring it home
const pose = (u, lean, sq, ms) => {
  const s = bodyOf(u);
  if (!s) return;
  s.hold = [s.dir * lean, sq];
  clearTimeout(s.holdT);
  s.holdT = setTimeout(() => (s.hold = null), opt.fast ? ms * 0.5 : ms);
};
const windUp = u => pose(u, 0.13, -0.09, 340);
const lunge = u => pose(u, -0.17, 0.08, 170);
// How it carries itself: looming before a big blow, sagging when nearly done
function mood2(s) {
  const e = s.u === 'p' ? null : C?.en.find(e => e.uid === s.u);
  s.weak = s.u === 'p' ? (G ? G.hp / G.max < 0.3 : 0) : e ? e.hp > 0 && e.hp / e.max < 0.3 : 0;
  const m = e && e.hp > 0 && C.phase === 'you' ? foeMove(e) : null;
  s.loom = m && (m.worst || (m.d && calcHit(e, null, m.d) * (m.x || 1) >= Math.max(16, G.max * 0.22)));
}
function findBodies() {
  for (const p of live.keys()) if (!p.isConnected) live.delete(p);
  for (const p of document.querySelectorAll('#cb .pic')) {
    const im = p.querySelector('img'),
      un = p.closest('.unit,.gh');
    if (!im?.complete || !im.naturalWidth || !un) continue;
    let s = live.get(p);
    if (!s || s.im !== im) {
      const me = un.id === 'me',
        gh = un.matches('.gh'),
        b = gh ? 'float' : me ? 'stand' : BODYOF[C.en.find(e => e.uid === +un.dataset.f)?.id] || 'stand';
      un.dataset.b = b;
      p.querySelector('canvas')?.remove();
      const cv = document.createElement('canvas');
      cv.setAttribute('aria-hidden', 'true');
      p.append(cv);
      s = {
        im,
        cv,
        b,
        u: me ? 'p' : gh ? un.dataset.g : +un.dataset.f,
        dir: me || gh ? -1 : 1,
        soft: SOFT[b] || 1,
        ph: Math.random() * 9,
        w: 0,
        lean: 0,
        leanv: 0,
        leant: 0,
        sq: 0,
        sqv: 0,
        sqt: 0,
        rip: 0,
        ript: 9,
        fidget: 2 + Math.random() * 6,
      };
      live.set(p, s);
    }
    mood2(s);
    const W = p.clientWidth,
      H = p.clientHeight;
    if (!W || !H || (s.W === W && s.H === H)) continue;
    s.W = W;
    s.H = H;
    const dpr = Math.min(2, devicePixelRatio || 1),
      k = Math.min(W / im.naturalWidth, H / im.naturalHeight) * dpr,
      w = (s.w = Math.max(1, Math.round(im.naturalWidth * k))),
      h = (s.h = Math.max(1, Math.round(im.naturalHeight * k)));
    s.px = Math.round(h * 0.3);
    s.py = Math.round(h * 0.16);
    s.src = document.createElement('canvas');
    s.src.width = w;
    s.src.height = h;
    const x = s.src.getContext('2d');
    x.imageSmoothingQuality = 'high';
    x.drawImage(im, 0, 0, w, h);
    s.cv.width = w + s.px * 2;
    s.cv.height = h + s.py + 4;
    s.cv.style.width = s.cv.width / dpr + 'px';
    s.cv.style.height = s.cv.height / dpr + 'px';
    s.c = s.cv.getContext('2d');
    p.classList.add('live');
  }
}
function drawBody(s, t, dt) {
  const { c, w, h, px, b } = s;
  s.fidget -= dt;
  if (s.fidget < 0) {
    s.fidget = 3 + Math.random() * 7;
    s.leanv += (Math.random() - 0.5) * 0.7 * s.soft;
    s.sqv += Math.random() * 0.45 * s.soft;
  }
  const [hl, hs] = s.hold || [0, 0];
  s.leant = hl + (s.loom ? -0.035 * s.dir : 0) + (s.weak ? 0.03 * s.dir : 0);
  s.sqt = hs + (s.loom ? 0.035 : 0) - (s.weak ? 0.045 : 0);
  spring(s, 'lean', dt, 150, s.hold ? 20 : 8);
  spring(s, 'sq', dt, 190, s.hold ? 20 : 10);
  s.lean = Math.max(-0.3, Math.min(0.3, s.lean));
  s.sq = Math.max(-0.16, Math.min(0.14, s.sq));
  s.ript += dt;
  const piv = PIVOT[b] ?? 1,
    tt = t * (s.weak ? 0.7 : s.loom ? 1.5 : 1) + s.ph,
    rip = s.ript < 0.9 ? s.rip * 0.05 * s.soft * Math.exp(-5 * s.ript) : 0,
    shake = s.weak ? 0.0035 * Math.sin(t * 31 + s.ph) : 0,
    sy = 1 + s.sq,
    fat = 1 - s.sq * 0.6,
    f = IDLE[b],
    st = 3;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, s.cv.width, s.cv.height);
  c.setTransform(1, 0, 0, sy, 0, s.py + h * (1 - sy));
  for (let y = 0; y < h; y += st) {
    const v = y / h,
      [dx, sx] = f(v, tt),
      ww = w * sx * fat,
      lean = s.lean * (piv === 1 ? (1 - v) ** 1.25 : piv - v),
      x = px + w / 2 - ww / 2 + (dx + lean + shake + rip * Math.sin(s.ript * 34 - v * 9)) * h,
      n = Math.min(st + 1, h - y);
    c.drawImage(s.src, 0, y, w, n, x, y, ww, n);
  }
}
let aliveOn = false,
  tick = 0,
  lastT = 0;
function alivePics() {
  if (calm || aliveOn) return;
  aliveOn = true;
  const go = now => {
    if (!$('#cb')) {
      aliveOn = false;
      live.clear();
      return;
    }
    requestAnimationFrame(go);
    if (tick++ % 12 === 0 && C) findBodies();
    const busyBody = [...live.values()].some(s => s.hold || s.ript < 0.9 || Math.abs(s.leanv) > 0.12);
    if (!busyBody && tick % 2) return; // half the frames are plenty while everyone is only breathing
    const dt = Math.min(0.034, (now - lastT) / 1000);
    lastT = now;
    for (const s of live.values()) if (s.w) drawBody(s, now / 1000, dt);
  };
  requestAnimationFrame(go);
}

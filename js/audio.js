// All sound is made here with Web Audio: no files. AU.sfx(name, power), AU.music(mode, act), AU.build(ctx) for offline checks.
const AU = (() => {
  let B = null,
    want = { mode: 'off', act: 0 },
    set = { sound: true, music: true },
    low = false,
    timer = 0;
  const mtof = m => 440 * 2 ** ((m - 69) / 12);
  function build(c) {
    const out = c.createDynamicsCompressor();
    out.threshold.value = -14;
    out.ratio.value = 5;
    out.attack.value = 0.003;
    out.release.value = 0.18;
    const lim = c.createGain();
    lim.gain.value = 0.74;
    out.connect(lim).connect(c.destination);
    const s = c.createGain(),
      m = c.createGain(),
      wet = c.createGain(),
      conv = c.createConvolver();
    s.gain.value = 1.7;
    m.gain.value = 0;
    const s2 = c.createGain(),
      s3 = c.createGain();
    s2.gain.value = 2.1;
    s3.gain.value = 5.5;
    s2.connect(s);
    s3.connect(s);
    let bus = s;
    wet.gain.value = 0.3;
    // a short, dark room: like hearing things through water
    const L = (c.sampleRate * 2.2) | 0,
      ir = c.createBuffer(2, L, c.sampleRate);
    for (let k = 0; k < 2; k++) {
      const d = ir.getChannelData(k);
      let lp = 0;
      for (let i = 0; i < L; i++) {
        const t = i / L;
        lp += (Math.random() * 2 - 1 - lp) * (0.42 - 0.34 * t);
        d[i] = lp * (1 - t) ** 3.2;
      }
    }
    conv.buffer = ir;
    s.connect(out);
    m.connect(out);
    s.connect(wet);
    m.connect(wet);
    wet.connect(conv).connect(out);
    const nb = c.createBuffer(1, (c.sampleRate * 2) | 0, c.sampleRate),
      nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const env = (g, t, v, a, d) => {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v, t + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    };
    const o = (t, d, type, f0, f1, v, a = 0.003, to = bus) => {
      const x = c.createOscillator(),
        g = c.createGain();
      x.type = type;
      x.frequency.setValueAtTime(f0, t);
      x.frequency.exponentialRampToValueAtTime(Math.max(18, f1), t + a + d);
      env(g, t, v, a, d);
      x.connect(g).connect(to);
      x.start(t);
      x.stop(t + a + d + 0.03);
      return x;
    };
    const n = (t, d, type, f0, f1, q, v, a = 0.002, to = bus) => {
      const x = c.createBufferSource(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      x.buffer = nb;
      x.loop = true;
      f.type = type;
      f.Q.value = q;
      f.frequency.setValueAtTime(f0, t);
      f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + a + d);
      env(g, t, v, a, d);
      x.connect(f).connect(g).connect(to);
      x.start(t, Math.random() * 1.5);
      x.stop(t + a + d + 0.03);
    };
    const bell = (t, f, d, v, to = bus) =>
      [
        [1, 1, 1],
        [2.01, 0.5, 0.7],
        [2.76, 0.42, 0.55],
        [4.07, 0.24, 0.4],
        [5.43, 0.18, 0.28],
        [8.1, 0.08, 0.16],
      ].forEach(([r, g, l]) => o(t, d * l, 'sine', f * r, f * r * 0.998, v * g, 0.002, to));
    const clank = (t, f, v) =>
      [1, 1.47, 2.09, 2.56, 3.7].forEach((r, i) =>
        o(t, 0.2 - i * 0.025, 'triangle', f * r, f * r * 0.985, v / (1 + i * 0.6), 0.001),
      );
    return {
      use(k) {
        bus = k === 3 ? s3 : k === 2 ? s2 : s;
      },
      c,
      s,
      m,
      wet,
      env,
      o,
      n,
      bell,
      clank,
    };
  }
  const LOUD = {
      card: 3,
      pick: 3,
      deal: 3,
      cast: 3,
      click: 3,
      press: 3,
      clank: 2,
      block: 2,
      brine: 2,
      buff: 2,
      debuff: 2,
      coin: 2,
      turn: 2,
      zap: 2,
      spit: 2,
      heal: 2,
    },
    DUCK = { burst: 1, final: 1, implode: 1, blast: 1 };
  const J = (a, b) => a + Math.random() * (b - a);
  const S = {
    // b: builders, t: start time, p: power 0..1
    card: (b, t) => {
      b.n(t, 0.05, 'bandpass', J(2200, 2900), 5200, 1.4, 0.16);
      b.n(t + 0.03, 0.03, 'highpass', 5000, 7000, 0.7, 0.05);
    },
    pick: (b, t) => {
      b.n(t, 0.035, 'bandpass', 1500, 2600, 2, 0.11);
      b.o(t, 0.05, 'triangle', 420, 560, 0.03);
    },
    deal: (b, t) => {
      for (let i = 0; i < 4; i++) b.n(t + i * 0.055, 0.04, 'bandpass', J(1900, 2600), 4600, 1.6, 0.09);
    },
    cast: (b, t) => {
      b.n(t, 0.16, 'bandpass', 500, 2600, 0.9, 0.1, 0.04);
    },
    smash: (b, t, p) => {
      b.o(t, 0.2 + p * 0.22, 'sine', 150 - p * 30, 38, 0.55 + p * 0.35, 0.002);
      b.n(t, 0.07 + p * 0.05, 'lowpass', 2600, 300, 0.8, 0.5 + p * 0.3);
      b.n(t + 0.01, 0.22 + p * 0.3, 'lowpass', 620, 90, 0.7, 0.22 + p * 0.25);
      if (p > 0.3) b.n(t + 0.05, 0.35, 'bandpass', 900, 200, 0.6, 0.12 * p);
    },
    punch: (b, t, p) => {
      b.o(t, 0.12, 'sine', 190, 55, 0.5 + p * 0.3, 0.001);
      b.n(t, 0.05, 'lowpass', 1900, 350, 0.9, 0.42);
    },
    slash: (b, t, p) => {
      b.n(t, 0.13, 'bandpass', 5200, 1100, 1.6, 0.3 + p * 0.2, 0.004);
      b.n(t + 0.05, 0.1, 'bandpass', 2400, 700, 1, 0.2 + p * 0.2);
      b.o(t + 0.05, 0.1, 'sine', 140, 50, 0.25 + p * 0.3, 0.002);
    },
    claw: (b, t, p) => {
      for (let i = 0; i < 3; i++) b.n(t + i * 0.032, 0.09, 'bandpass', J(3600, 5200), 900, 2, 0.24 + p * 0.14);
      b.o(t + 0.06, 0.13, 'sine', 130, 46, 0.3 + p * 0.3, 0.002);
    },
    pierce: (b, t, p) => {
      b.n(t, 0.06, 'highpass', 3200, 1200, 0.8, 0.22);
      b.o(t, 0.16, 'sine', 210, 44, 0.5 + p * 0.35, 0.001);
      b.clank(t + 0.01, 620, 0.07);
      b.n(t + 0.02, 0.3, 'bandpass', 700, 180, 1.2, 0.16 + p * 0.2);
    },
    blast: (b, t, p) => {
      b.o(t, 0.55 + p * 0.4, 'sine', 120, 24, 0.8, 0.002);
      b.n(t, 0.1, 'lowpass', 5200, 700, 0.6, 0.6);
      b.n(t + 0.02, 0.7 + p * 0.5, 'lowpass', 900, 60, 0.6, 0.42 + p * 0.2);
      b.n(t + 0.12, 0.5, 'bandpass', 300, 110, 0.8, 0.2);
    },
    implode: (b, t, p) => {
      S.blast(b, t, Math.min(1, p + 0.3));
      b.o(t, 0.9, 'sine', 70, 20, 0.6, 0.002);
    },
    steam: (b, t, p) => {
      b.n(t, 0.45 + p * 0.35, 'highpass', 1800, 3800, 0.5, 0.22 + p * 0.14, 0.01);
      S.smash(b, t + 0.02, p * 0.8);
    },
    splash: (b, t, p) => {
      b.n(t, 0.42, 'lowpass', 2600, 260, 0.7, 0.42 + p * 0.2, 0.02);
      b.n(t + 0.05, 0.5, 'bandpass', 900, 380, 0.7, 0.2, 0.05);
      b.o(t, 0.22, 'sine', 120, 42, 0.35 + p * 0.3, 0.004);
      for (let i = 0; i < 4; i++) b.o(t + 0.1 + i * J(0.03, 0.07), 0.05, 'sine', J(500, 900), J(1100, 1700), 0.05);
    },
    ring: (b, t, p) => {
      b.bell(t, 233, 2.1, 0.26);
      b.o(t, 0.3, 'sine', 116, 58, 0.35 + p * 0.2, 0.003);
    },
    bite: (b, t, p) => {
      b.clank(t, 210, 0.1);
      b.n(t, 0.045, 'bandpass', 1500, 800, 2.5, 0.5);
      b.n(t + 0.045, 0.1, 'bandpass', 760, 260, 1.8, 0.42 + p * 0.2);
      b.o(t, 0.16, 'sine', 160, 45, 0.45 + p * 0.35, 0.001);
    },
    spikes: (b, t, p) => {
      for (let i = 0; i < 4; i++) b.n(t + i * 0.022, 0.05, 'bandpass', J(2600, 4200), 1500, 4, 0.2);
      b.o(t + 0.03, 0.1, 'sine', 180, 60, 0.35 + p * 0.2, 0.002);
    },
    zap: (b, t, p) => {
      for (let i = 0; i < 4; i++) {
        b.o(t + i * 0.045, 0.05, 'sawtooth', J(700, 1500), J(90, 240), 0.1);
        b.n(t + i * 0.045, 0.04, 'highpass', 2600, 5200, 0.8, 0.14);
      }
      b.o(t, 0.2, 'square', 62, 50, 0.08 + p * 0.05);
    },
    spit: (b, t, p) => {
      b.n(t, 0.13, 'lowpass', 1300, 220, 3, 0.45);
      b.o(t, 0.12, 'sine', 300, 70, 0.3, 0.003);
    },
    brine: (b, t) => {
      b.n(t, 0.28, 'highpass', 4200, 2400, 0.6, 0.1, 0.01);
      for (let i = 0; i < 5; i++) b.o(t + J(0, 0.2), 0.05, 'sine', J(300, 620), J(700, 1200), 0.055);
    },
    spark: (b, t, p) => {
      b.clank(t, 900, 0.07);
      b.o(t, 0.12, 'sine', 170, 55, 0.3 + p * 0.2, 0.002);
    },
    clank: (b, t) => {
      b.clank(t, J(300, 350), 0.17);
      b.n(t, 0.03, 'highpass', 2600, 4200, 0.8, 0.22);
      b.o(t, 0.09, 'sine', 110, 60, 0.25, 0.001);
    },
    block: (b, t) => {
      b.clank(t, 196, 0.1);
      b.o(t, 0.16, 'triangle', 110, 165, 0.16, 0.01);
      b.n(t, 0.09, 'bandpass', 700, 1400, 1.4, 0.1, 0.01);
    },
    hurt: (b, t, p) => {
      b.o(t, 0.26 + p * 0.2, 'sine', 96, 34, 0.6 + p * 0.3, 0.002);
      b.o(t, 0.12, 'triangle', 220, 96, 0.12);
    },
    die: (b, t) => {
      b.o(t, 0.75, 'sawtooth', 170, 30, 0.14, 0.01);
      b.n(t, 0.7, 'lowpass', 1500, 80, 0.8, 0.32, 0.01);
      for (let i = 0; i < 9; i++) b.o(t + 0.12 + i * J(0.04, 0.08), 0.06, 'sine', J(240, 520), J(620, 1300), 0.05);
    },
    final: (b, t) => {
      b.o(t, 1.5, 'sine', 92, 22, 0.8, 0.002);
      b.n(t, 1.2, 'lowpass', 1600, 60, 0.5, 0.35);
      b.bell(t + 0.02, 98, 3.4, 0.26);
    },
    press: (b, t, p) => {
      b.n(t, 0.1, 'highpass', 2600, 3600, 0.8, 0.07, 0.01);
      b.o(t, 0.09, 'triangle', 180 + p * 260, 230 + p * 320, 0.1, 0.006);
    },
    vent: (b, t) => {
      b.n(t, 0.45, 'highpass', 1500, 4200, 0.6, 0.22, 0.01);
      b.o(t, 0.3, 'sawtooth', 420, 90, 0.05);
    },
    charge: (b, t) => {
      b.o(t, 0.62, 'sawtooth', 60, 340, 0.1, 0.5);
      b.o(t, 0.62, 'sine', 45, 180, 0.32, 0.5);
      b.n(t, 0.6, 'bandpass', 300, 3200, 1.4, 0.22, 0.55);
    },
    burst: (b, t) => {
      b.o(t, 1.1, 'sine', 150, 20, 0.95, 0.002);
      b.n(t, 0.14, 'lowpass', 7000, 900, 0.6, 0.7);
      b.n(t + 0.02, 1.1, 'highpass', 900, 2600, 0.5, 0.24);
      b.bell(t, 73, 2.6, 0.2);
    },
    tide: (b, t) => {
      b.n(t, 0.8, 'lowpass', 260, 1100, 0.7, 0.26, 0.35);
      b.o(t, 0.7, 'sine', 88, 132, 0.16, 0.25);
    },
    heal: (b, t) =>
      [0, 3, 7, 12].forEach((k, i) => b.o(t + i * 0.06, 0.4, 'sine', mtof(62 + k), mtof(62 + k), 0.09, 0.01)),
    buff: (b, t) =>
      [0, 7, 12].forEach((k, i) => b.o(t + i * 0.045, 0.22, 'triangle', mtof(50 + k), mtof(50 + k), 0.1, 0.008)),
    debuff: (b, t) =>
      [0, -1, -6].forEach((k, i) => b.o(t + i * 0.055, 0.24, 'triangle', mtof(57 + k), mtof(56 + k), 0.09, 0.008)),
    coin: (b, t) => {
      b.bell(t, 1180, 0.35, 0.06);
      b.bell(t + 0.07, 1570, 0.5, 0.07);
    },
    click: (b, t) => {
      b.n(t, 0.03, 'bandpass', 1100, 700, 2, 0.14);
      b.o(t, 0.05, 'sine', 210, 150, 0.1);
    },
    turn: (b, t) => {
      b.bell(t, 294, 0.9, 0.07);
    },
    foeturn: (b, t) => {
      b.o(t, 0.5, 'sine', 65, 49, 0.32, 0.03);
      b.n(t, 0.4, 'lowpass', 300, 120, 0.8, 0.14, 0.05);
    },
    win: (b, t) => [0, 5, 7, 12, 14].forEach((k, i) => b.bell(t + i * 0.11, mtof(62 + k), 1.4, 0.075)),
    lose: (b, t) => {
      [0, -1, -5, -12].forEach((k, i) =>
        b.o(t + i * 0.34, 1.3, 'triangle', mtof(50 + k), mtof(50 + k) * 0.99, 0.16, 0.03),
      );
      b.bell(t, 55, 4, 0.24);
    },
  };
  /* ---------- music: slow tide out of a fight, drums inside one ---------- */
  const MODE = { calm: { bpm: 62, v: 0.44 }, fight: { bpm: 92, v: 0.46 }, boss: { bpm: 106, v: 0.52 } },
    SC = [
      [0, 2, 3, 5, 7, 9, 10],
      [0, 2, 3, 5, 7, 8, 10],
      [0, 1, 3, 5, 7, 8, 10],
    ],
    ROOT = [38, 36, 33],
    PROG = [
      [0, 5, 3, 0],
      [0, 5, 6, 4],
      [0, 1, 0, 6],
    ],
    MOT = [
      [0, null, 2, null, 4, null, null, 3, null, 2, null, null, null, null, null, null],
      [4, null, null, 5, null, 4, null, 2, null, null, 0, null, null, null, null, null],
      [7, null, null, null, 6, null, 4, null, null, null, 5, null, 4, null, null, null],
    ];
  function step(b, t, k, mode, act, lowhp) {
    // one sixteenth
    const M = MODE[mode],
      d = 60 / M.bpm / 4,
      sc = SC[act],
      bar = k >> 4,
      i = k & 15,
      deg = PROG[act][bar & 3],
      nt = (g, o = 0) => ROOT[act] + o * 12 + sc[((g % 7) + 7) % 7] + 12 * Math.floor(g / 7),
      m = b.m;
    if (!i) {
      const L = 16 * d * 1.05;
      for (const [g, o, v, w] of [
        [deg, 0, 0.13, 'sawtooth'],
        [deg + 4, 0, 0.075, 'sawtooth'],
        [deg + 2, 1, 0.05, 'triangle'],
        [deg, 1, 0.05, 'triangle'],
      ]) {
        const x = b.c.createOscillator(),
          y = b.c.createOscillator(),
          f = b.c.createBiquadFilter(),
          e = b.c.createGain(),
          q = mtof(nt(g, o));
        x.type = y.type = w;
        x.frequency.value = q;
        y.frequency.value = q * 1.006;
        f.type = 'lowpass';
        f.frequency.setValueAtTime(170, t);
        f.frequency.linearRampToValueAtTime(mode === 'calm' ? 400 : 560, t + L * 0.5);
        f.frequency.linearRampToValueAtTime(180, t + L);
        e.gain.setValueAtTime(0.0001, t);
        e.gain.linearRampToValueAtTime(v, t + L * 0.3);
        e.gain.linearRampToValueAtTime(0.0001, t + L * 1.12);
        x.connect(f);
        y.connect(f);
        f.connect(e).connect(m);
        x.start(t);
        y.start(t);
        x.stop(t + L * 1.15);
        y.stop(t + L * 1.15);
      }
    }
    const pl = (g, o, v, l = 0.9) => {
      const f = mtof(nt(g, o));
      b.o(t, l, 'triangle', f, f, v, 0.004, m);
      b.o(t, l * 0.4, 'sine', f * 2, f * 2, v * 0.35, 0.002, m);
    };
    const mo = MOT[((bar >> 1) + act) % 3][i];
    if (mode === 'calm') {
      if (bar & 1 && mo != null) pl(deg + mo, 2, 0.085, 1.6);
      if (!(bar & 1) && (i === 6 || i === 12) && (bar * 7 + i) % 5 < 3)
        pl(deg + [4, 2, 7][(bar + i) % 3], 2, 0.05, 1.8);
      if (i === 0 && bar % 4 === 2) b.n(t, 3.2, 'lowpass', 240, 700, 0.6, 0.05, 1.6, m);
      return;
    }
    const boss = mode === 'boss';
    if (i % 2 === 0) {
      const f = mtof(nt(deg, 0) - (i % 8 === 6 ? 0 : 0));
      b.o(t, d * 1.5, 'sawtooth', f, f, (i % 4 ? 0.05 : 0.085) * (boss ? 1.25 : 1), 0.004, m);
      b.o(t, d * 1.7, 'sine', f, f, i % 4 ? 0.1 : 0.17, 0.004, m);
    }
    const K = boss
      ? [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0]
      : [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1];
    if (K[i]) {
      b.o(t, 0.26, 'sine', 118, 40, i ? 0.3 : 0.44, 0.002, m);
      b.n(t, 0.05, 'lowpass', 900, 200, 0.8, 0.12, 0.001, m);
    }
    if (i === 4 || i === 12) {
      b.n(t, 0.13, 'bandpass', 420, 230, 1.3, 0.22, 0.001, m);
      b.o(t, 0.12, 'sine', 190, 96, 0.16, 0.001, m);
    }
    if (i % 2) b.n(t, 0.03, 'highpass', 6200, 7800, 0.7, i % 4 === 3 ? 0.035 : 0.018, 0.001, m);
    if ((bar & 3) >= (boss ? 0 : 2) && mo != null) pl(deg + mo, boss ? 1 : 2, boss ? 0.12 : 0.08, 0.5);
    if (boss && (i === 0 || i === 3 || i === 6) && bar % 2 === 0) {
      const f = mtof(nt(deg + (i === 6 ? 4 : 0), 0));
      for (const q of [1, 1.005, 1.5]) {
        const x = b.c.createOscillator(),
          z = b.c.createBiquadFilter(),
          e = b.c.createGain();
        x.type = 'sawtooth';
        x.frequency.value = f * q;
        z.type = 'lowpass';
        z.frequency.setValueAtTime(900, t);
        z.frequency.exponentialRampToValueAtTime(200, t + 0.3);
        b.env(e, t, 0.08, 0.01, 0.32);
        x.connect(z).connect(e).connect(m);
        x.start(t);
        x.stop(t + 0.4);
      }
    }
    if (boss && i === 0 && bar % 4 === 0) b.bell(t, mtof(nt(0, 1)), 3, 0.08, m);
    if (lowhp && (i === 0 || i === 3)) b.o(t, 0.17, 'sine', 62, 40, i ? 0.34 : 0.48, 0.004, m);
  }
  let k = 0,
    next = 0,
    cur = 'off';
  function pump() {
    if (!B || B.c.state !== 'running') return;
    const t = B.c.currentTime,
      g = B.m.gain,
      on = set.music && want.mode !== 'off';
    if (cur !== want.mode) {
      cur = want.mode;
      k = 0;
      next = t + 0.12;
      g.cancelScheduledValues(t);
      g.setTargetAtTime(on ? MODE[cur].v : 0, t, 0.35);
    }
    if (!on) return;
    if (next < t) next = t + 0.05;
    while (next < t + 0.35) {
      step(B, next, k, cur, want.act, low);
      next += 60 / MODE[cur].bpm / 4;
      k++;
    }
  }
  // iPhones mute web audio when the ring switch is on silent, unless the page asks to be treated like a music app
  let hush = null,
    err = '';
  function claim() {
    const on = set.sound || set.music;
    try {
      if (navigator.audioSession) {
        navigator.audioSession.type = on ? 'playback' : 'auto';
        return;
      }
    } catch {}
    if (
      !on ||
      (!/iP(hone|ad|od)|Macintosh.*Mobile/.test(navigator.userAgent) &&
        !(navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform)))
    )
      return;
    try {
      if (!hush) {
        const n = 4000,
          v = new DataView(new ArrayBuffer(44 + n)),
          w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
        w(0, 'RIFF');
        v.setUint32(4, 36 + n, true);
        w(8, 'WAVEfmt ');
        v.setUint32(16, 16, true);
        v.setUint16(20, 1, true);
        v.setUint16(22, 1, true);
        v.setUint32(24, 8000, true);
        v.setUint32(28, 8000, true);
        v.setUint16(32, 1, true);
        v.setUint16(34, 8, true);
        w(36, 'data');
        v.setUint32(40, n, true);
        for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
        hush = new Audio(URL.createObjectURL(new Blob([v], { type: 'audio/wav' })));
        hush.loop = true;
        hush.playsInline = true;
      }
      if (hush.paused) hush.play().catch(() => {});
    } catch {}
  }
  function start() {
    claim();
    if (B && B.c.state === 'closed') B = null;
    if (B) {
      if (B.c.state !== 'running')
        B.c.resume().catch(e => {
          err = String(e);
        });
      return;
    }
    try {
      const A = window.AudioContext || window.webkitAudioContext;
      B = build(new A());
      B.c.resume?.().catch?.(e => {
        err = String(e);
      });
      clearInterval(timer);
      timer = setInterval(pump, 90);
    } catch (e) {
      err = String(e);
      console.error(e);
      B = null;
    }
  }
  if (typeof document !== 'undefined') {
    for (const e of ['touchend', 'click', 'pointerup', 'keydown', 'mousedown'])
      window.addEventListener(e, () => start(), { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => {
      if (!B) return;
      document.hidden ? B.c.suspend() : B.c.resume().catch(() => {});
      if (hush) document.hidden ? hush.pause() : hush.play().catch(() => {});
    });
  }
  const last = {};
  return {
    build,
    S,
    step,
    MODE,
    LOUD,
    sfx(name, p = 0.4) {
      if (!set.sound || !B || B.c.state !== 'running' || !S[name]) return;
      const t = B.c.currentTime;
      if (t - (last[name] || 0) < 0.028) return;
      last[name] = t;
      try {
        B.use(LOUD[name]);
        S[name](B, t + 0.004, p);
        B.use(1);
        if (DUCK[name] && MODE[cur] && set.music) {
          B.m.gain.setTargetAtTime(MODE[cur].v * 0.25, t, 0.03);
          B.m.gain.setTargetAtTime(MODE[cur].v, t + 0.55, 0.35);
        }
      } catch {}
    },
    music(mode, act = 0) {
      want = { mode, act };
    },
    low(v) {
      low = v;
    },
    set(o) {
      const m = set.music;
      set = { sound: o.sound, music: o.music };
      if (m !== o.music) cur = '?';
      if (B) claim();
    },
    // plays an obvious sound and reports what the browser says about it
    async test() {
      start();
      if (!B) return 'This browser refused to start sound. ' + err;
      await Promise.race([B.c.resume(), new Promise(r => setTimeout(r, 700))]).catch(() => {});
      if (B.c.state !== 'running') return `Sound is blocked here (${B.c.state}). ${err}`;
      const t = B.c.currentTime + 0.05,
        a = B.c.createAnalyser(),
        d = new Float32Array(2048);
      B.s.connect(a);
      B.use(1);
      [62, 69, 74].forEach((n, i) => B.bell(t + i * 0.22, mtof(n), 1.2, 0.3));
      S.smash(B, t + 0.75, 0.8);
      let pk = 0;
      for (let i = 0; i < 14; i++) {
        await new Promise(r => setTimeout(r, 80));
        a.getFloatTimeDomainData(d);
        for (const x of d) pk = Math.max(pk, Math.abs(x));
      }
      B.s.disconnect(a);
      return pk > 0.02
        ? 'Sound is playing. If you hear nothing, turn the volume up and check the silent switch or a Bluetooth device.'
        : 'The game made no sound. Tell Claude you saw this message.';
    },
    get state() {
      return B ? B.c.state : 'none';
    },
    get graph() {
      return B;
    },
  };
})();

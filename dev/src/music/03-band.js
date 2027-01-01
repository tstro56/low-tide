// The band: reads TUNES, plays recorded notes from snd/. AU in audio.js owns one. band(builder) where builder comes from AU.build.
const band = b => {
  const c = b.c,
    SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 },
    KIND = { '': [0, 4, 7], m: [0, 3, 7], p: [0, 7, 12] },
    // a attack, r release, v evens out loudness, pan left to right, cents how far out of tune this player may wander
    HOW = {
      fid: { a: 0.05, r: 0.16, v: 1, pan: 0.28, cents: 11 },
      har: { a: 0.03, r: 0.12, v: 1, pan: -0.3, cents: 9 },
      org: { a: 0.06, r: 0.2, v: 1, pan: -0.1, cents: 7 },
      pip: { a: 0.05, r: 0.4, v: 1, pan: 0, cents: 3 },
      rec: { a: 0.05, r: 0.16, v: 1, pan: -0.15, cents: 7 },
      cel: { a: 0.18, r: 0.5, v: 1, pan: 0.2, cents: 4 },
      spi: { a: 0.002, r: 0.1, v: 0.6, pan: 0.15, cents: 3 },
      bas: { a: 0.15, r: 0.5, v: 1.15, pan: 0, cents: 3 },
      piz: { a: 0.002, r: 0.2, v: 0.75, pan: 0.05, cents: 3 },
      tre: { a: 0.35, r: 0.7, v: 1, pan: 0.35, cents: 5 },
      tub: { a: 0.02, r: 0.12, v: 1, pan: -0.1, cents: 3 },
      tbn: { a: 0.02, r: 0.14, v: 1, pan: -0.25, cents: 4 },
      hrn: { a: 0.04, r: 0.2, v: 1, pan: 0.2, cents: 4 },
      str: { a: 0.002, r: 0.3, v: 0.6, pan: -0.35, cents: 8 },
      hrp: { a: 0.002, r: 0.8, v: 0.6, pan: -0.2, cents: 4 },
      bel: { a: 0.002, r: 1.6, v: 0.8, pan: 0.1, cents: 0 },
      gls: { a: 0.6, r: 1.2, v: 1, pan: -0.3, cents: 6 },
      bal: { a: 0.001, r: 0.3, v: 0.7, pan: 0.3, cents: 0 },
      tim: { a: 0.001, r: 0.6, v: 0.8, pan: 0, cents: 0 },
      hit: { a: 0, r: 0.4, v: 0.9, pan: 0, cents: 0 },
    },
    TUTTI = ['tub', 'tbn', 'hrn', 'tim', 'bel', 'hit'];
  const midi = s => {
    const m = /^([A-G])([#b]?)(\d)$/.exec(s);
    return SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1);
  };
  const chord = s => {
    const m = /^([A-G])([#b]?)(.?)$/.exec(s);
    return { r: (SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12, k: KIND[m[3]] };
  };
  // the nth note of a chord, counting up from its lowest root at or above o
  const tone = (ch, n, o) => {
    const k = ch.k.length,
      root = o + ((((ch.r - o) % 12) + 12) % 12);
    return root + ch.k[(n - 1) % k] + 12 * Math.floor((n - 1) / k);
  };

  // a tune for one mood, as plain events per bar: {i, v, at, len, m pitch, to slide target, h drum letter}
  const made = {};
  function score(id, mood) {
    const key = id + mood;
    if (made[key]) return made[key];
    const T = TUNES[id],
      ch = T.ch.split(' ').map(chord),
      parts = T.parts
        .filter(p => p.in.includes(mood))
        .map(p => {
          const bars = ch.map(() => []),
            lv = T.lv?.[mood] || 1,
            put = (k, e) => bars[k].push({ i: p.i, ...e, v: (e.v || p.v) * lv });
          if (p.n)
            p.n.split('|').forEach((s, k) => {
              let at = 0;
              for (const w of s.trim().split(/\s+/)) {
                const [x, l = 1] = w.split('/'),
                  [a, z] = x.split('~');
                if (x !== '_') put(k, { at, len: +l, m: midi(a) + (p.t || 0), to: z && midi(z) + (p.t || 0) });
                at += +l;
              }
            });
          else {
            const pat = (p.p || p.d).split('|');
            ch.forEach((h, k) => {
              const s = pat[k % pat.length];
              for (let at = 0; at < s.length; at++) {
                const x = s[at];
                if (x === '.' || x === '-') continue;
                if (p.d) {
                  put(k, { at, len: 1, h: x });
                  continue;
                }
                let len = 1;
                while (s[at + len] === '-') len++;
                for (const n of x === 'x' ? [1, 2, 3] : [+x])
                  put(k, { at, len, m: tone(h, n, p.o), v: x === 'x' ? p.v * 0.7 : p.v });
              }
            });
          }
          return { w: p.w || '1', bars };
        });
    return (made[key] = {
      T,
      parts,
      bars: ch.length,
      need: [...new Set(T.parts.filter(p => p.in.includes(mood)).map(p => p.i))],
    });
  }

  /* ---- recordings ---- */
  const bufs = {},
    waits = {};
  const load = i =>
    (waits[i] ??= fetch(`snd/${i}.mp3`)
      .then(r => (r.ok ? r.arrayBuffer() : Promise.reject(Error(r.status))))
      .then(a => new Promise((yes, no) => c.decodeAudioData(a, yes, no)))
      .then(u => {
        // the click at the start says where time zero is, whatever this browser did with the silence in front
        const d = u.getChannelData(0),
          n = Math.min(d.length, u.sampleRate * 0.19) | 0;
        let top = 0,
          k = 0;
        for (let j = 0; j < n; j++) top = Math.max(top, Math.abs(d[j]));
        while (k < n && Math.abs(d[k]) < top * 0.5) k++;
        bufs[i] = { u, z: k / u.sampleRate };
      })
      .catch(() => {
        // offline or refused: try again the next time it is wanted
        setTimeout(() => delete waits[i], 4000);
      }));
  const keep = list => {
    for (const i in bufs)
      if (!list.includes(i)) {
        delete bufs[i];
        delete waits[i];
      }
  };

  /* ---- one note ---- */
  // one place on the stage per instrument, shared by all its notes
  const seat = (out, i) => {
    const l = (out.seats ??= {});
    if (!l[i]) {
      l[i] = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
      if (l[i].pan) l[i].pan.value = HOW[i].pan;
      l[i].connect(out);
    }
    return l[i];
  };
  const jig = k => (Math.random() * 2 - 1) * k;
  function note(out, t, sec, e) {
    const f = bufs[e.i],
      H = HOW[e.i];
    if (!f) return;
    let N = null;
    if (e.h) N = NOTES.hit.find(x => x[0] === e.h);
    else for (const x of NOTES[e.i]) if (!N || Math.abs(x[0] - e.m) < Math.abs(N[0] - e.m)) N = x;
    if (!N) return;
    const s = c.createBufferSource(),
      g = c.createGain(),
      rate = e.h ? 1 + jig(0.015) : 2 ** ((e.m - N[0] + jig(H.cents) / 100) / 12),
      v = e.v * H.v * (1 + jig(0.09)),
      from = f.z + N[1];
    s.buffer = f.u;
    s.playbackRate.setValueAtTime(rate, t);
    if (e.to) {
      s.playbackRate.setValueAtTime(rate, t + sec * 0.25);
      s.playbackRate.exponentialRampToValueAtTime(2 ** ((e.to - N[0]) / 12), t + sec * 0.85);
    }
    const loops = N[3] != null;
    if (loops) {
      s.loop = true;
      s.loopStart = from + N[3];
      s.loopEnd = from + N[2];
    }
    // plucked and struck things ring on past their written length; held ones stop with a short release
    const hold = loops ? Math.max(H.a + 0.02, sec * 0.94) : Math.min(N[2] / rate, Math.max(sec, 0.25)),
      end = loops ? hold + H.r : Math.min(N[2] / rate, hold + H.r);
    g.gain.setValueAtTime(H.a > 0.01 ? 0.0001 : v, t);
    if (H.a > 0.01) g.gain.linearRampToValueAtTime(v, t + H.a);
    if (end > hold) {
      g.gain.setValueAtTime(v, t + hold);
      g.gain.linearRampToValueAtTime(0, t + end);
    }
    s.connect(g);
    g.connect(seat(out, e.i));
    s.start(t, from);
    s.stop(t + end + 0.02);
  }

  /* ---- playing ---- */
  let now = null; // {id, mood, out, S, bar, t, go}
  const visits = {};
  const fade = (x, sec) => {
    const t = c.currentTime;
    x.out.gain.cancelScheduledValues(t);
    x.out.gain.setTargetAtTime(0, t, sec / 3);
    setTimeout(() => x.out.disconnect(), sec * 1000 + 400);
  };
  // everyone at once on the home chord: how a boss arrives, and how a boss fight ends
  function slam(out, t, id, last) {
    const ch = chord(TUNES[id].key),
      L = last ? 2.6 : 1.1;
    for (const [i, n, o, v] of [
      ['tub', 1, 31, 0.6],
      ['tbn', 1, 43, 0.42],
      ['tbn', 3, 43, 0.36],
      ['hrn', 1, 48, 0.36],
      ['hrn', 2, 48, 0.32],
      ['tim', 1, 41, 0.9],
      ['bel', 1, 60, 0.3],
    ])
      note(out, t, L, { i, m: tone(ch, n, o), v });
    for (const [h, v] of [['K', 0.9], ['C', 0.5], ...(last ? [['G', 0.5]] : [['T', 0.6]])])
      note(out, t, L, { i: 'hit', h, v });
  }
  const startGain = v => {
    const g = c.createGain();
    g.gain.value = v;
    g.connect(b.m);
    return g;
  };
  function play(id, mood) {
    if (now && now.id === id && now.mood === mood) return;
    if (now) fade(now, mood === 'b' ? 0.15 : 1.2);
    const S = score(id, mood),
      n = (visits[id + mood] = (visits[id + mood] ?? -1) + 1);
    now = { id, mood, S, out: startGain(1), bar: 0, pass: n, t: 0, go: false, since: c.currentTime };
    // a fight does not always open on the same bars
    if (mood === 'f' || mood === 'e') now.bar = (n % 2) * (S.bars >> 1);
    for (const i of mood === 'b' ? [...S.need, ...TUTTI] : S.need) load(i);
  }
  function stop(sec = 0.4) {
    if (now) fade(now, sec);
    now = null;
  }
  // the closing hit: three quick drum strokes, then everyone, then nothing
  function finish() {
    if (!now) return 0;
    const id = now.id,
      o = startGain(1),
      t = c.currentTime + 0.05;
    stop(0.1);
    const m = tone(chord(TUNES[id].key), 1, 41);
    for (let k = 0; k < 3; k++) note(o, t + k * 0.11, 0.1, { i: 'tim', m, v: 0.35 + k * 0.15 });
    slam(o, t + 0.36, id, true);
    setTimeout(() => o.disconnect(), 8000);
    return 4.2;
  }
  function bar(x, low) {
    const { S, mood } = x,
      d = 60 / S.T.bpm[mood],
      L = S.T.bar;
    for (const p of S.parts) {
      if (p.w[x.pass % p.w.length] === '0') continue;
      for (const e of p.bars[x.bar])
        note(x.out, Math.max(c.currentTime, x.t + e.at * d + Math.random() * 0.009), e.len * d, e);
    }
    if (low && mood !== 'c')
      for (const [at, v] of [
        [0, 0.8],
        [0.28, 0.5],
      ])
        note(x.out, x.t + at, 0.3, { i: 'hit', h: 'k', v });
    x.t += L * d;
    if (++x.bar === S.bars) {
      x.bar = 0;
      x.pass++;
    }
  }
  function pump(low) {
    const x = now,
      t = c.currentTime;
    if (!x) return;
    if (!x.go) {
      const need = x.mood === 'b' ? [...x.S.need, ...TUTTI] : x.S.need;
      for (const i of need) if (!bufs[i]) load(i);
      if (!need.every(i => bufs[i]) && t - x.since < 6) return;
      if (!need.some(i => bufs[i])) return;
      x.go = true;
      x.t = t + (x.mood === 'b' ? 0.02 : 0.1);
      if (x.mood === 'b') {
        slam(x.out, x.t, x.id);
        x.t += 0.9;
      }
      keep([...need, ...(x.next || []), ...TUTTI]);
    }
    if (x.t < t - 0.2) x.t = t + 0.05; // the phone was asleep
    while (x.t < t + 0.45) bar(x, low);
  }
  // fetch what is coming before it is needed, so a boss never starts late
  function ahead(list) {
    const need = [...new Set(list.flatMap(([id, m]) => score(id, m).need).concat(TUTTI))];
    if (now) now.next = need;
    need.forEach(load);
  }
  return {
    play,
    stop,
    finish,
    pump,
    ahead,
    score,
    load,
    bar,
    slam,
    startGain,
    HOW,
    TUTTI,
    bufs,
    get now() {
      return now;
    },
  };
};

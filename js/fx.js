// Attack effects, drawn on a canvas over the fight as light scratched out of black.
// FX.strike(kind, from, to, power) returns a promise that resolves at the moment of impact.
const FX = (() => {
  let cv,
    cx,
    W = 0,
    H = 0,
    list = [],
    raf = 0,
    rate = 1,
    quiet = false;
  const INK = '#081317',
    BONE = '#ece4ce',
    CORAL = '#e2694a',
    GOLD = '#ffcb55',
    TEAL = '#8fd6cc',
    GREEN = '#a9c95a',
    PLUM = '#c08ab8';
  const R = (a, b) => a + Math.random() * (b - a),
    out = p => 1 - (1 - p) ** 3,
    inn = p => p * p * p,
    sleep = ms => new Promise(r => setTimeout(r, ms / rate));
  function init(c) {
    cv = c;
    cx = c.getContext('2d');
    list = [];
    size();
  }
  function size() {
    if (!cv) return;
    const d = Math.min(2, devicePixelRatio || 1),
      b = cv.getBoundingClientRect();
    W = b.width;
    H = b.height;
    cv.width = W * d;
    cv.height = H * d;
    cx.setTransform(d, 0, 0, d, 0, 0);
    cx.lineJoin = 'round';
    cx.lineCap = 'round';
  }
  function add(ms, draw, delay = 0) {
    if (!cv) return;
    const n = performance.now();
    list.push({ s: n + delay / rate, d: ms / rate, draw });
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick(n) {
    if (!cv?.isConnected) {
      raf = 0;
      list = [];
      return;
    }
    cx.clearRect(0, 0, W, H);
    list = list.filter(e => n < e.s + e.d);
    for (const e of list) {
      const p = (n - e.s) / e.d;
      if (p >= 0) {
        cx.globalAlpha = 1;
        e.draw(Math.min(1, p));
      }
    }
    raf = list.length ? requestAnimationFrame(tick) : 0;
    if (!raf) cx.clearRect(0, 0, W, H);
  }
  // shapes: every mark is a bright cut with a black edge
  function poly(pts, c, w = 4) {
    cx.beginPath();
    pts.forEach((p, i) => (i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])));
    cx.closePath();
    if (w) {
      cx.strokeStyle = INK;
      cx.lineWidth = w;
      cx.stroke();
    }
    cx.fillStyle = c;
    cx.fill();
  }
  const spike = (x, y, a, r0, r1, w, c, o = 4) => {
    const s = Math.sin(a),
      k = Math.cos(a),
      m = r0 + (r1 - r0) * 0.35;
    poly(
      [
        [x + k * r0, y + s * r0],
        [x + k * m - s * w, y + s * m + k * w],
        [x + k * r1, y + s * r1],
        [x + k * m + s * w, y + s * m - k * w],
      ],
      c,
      o,
    );
  };
  function cut(x0, y0, x1, y1, bend, w, c, a, b) {
    // crescent stroke, visible from a to b along its length
    const n = 16,
      L = [],
      Q = [],
      nx = -(y1 - y0),
      ny = x1 - x0,
      l = Math.hypot(nx, ny) || 1;
    for (let i = 0; i <= n; i++) {
      const t = a + ((b - a) * i) / n,
        z = Math.sin(Math.PI * t),
        q = Math.sin((Math.PI * i) / n) * w,
        px = x0 + (x1 - x0) * t + (nx / l) * bend * z,
        py = y0 + (y1 - y0) * t + (ny / l) * bend * z;
      L.push([px + (nx / l) * q, py + (ny / l) * q]);
      Q.unshift([px - (nx / l) * q, py - (ny / l) * q]);
    }
    poly([...L, ...Q], c, 5);
  }
  const puff = (x, y, r, c) => {
    cx.beginPath();
    cx.arc(x, y, Math.max(0, r), 0, 7);
    cx.strokeStyle = INK;
    cx.lineWidth = 4;
    cx.stroke();
    cx.fillStyle = c;
    cx.fill();
    cx.strokeStyle = INK;
    cx.lineWidth = 1.6;
    for (let i = 1; i < 4; i++) {
      cx.beginPath();
      cx.arc(x, y, Math.max(0, r * (1 - i * 0.24)), 0.3, 1.9);
      cx.stroke();
    }
  };
  function ring(x, y, r, w, c) {
    if (w <= 0.2) return;
    cx.beginPath();
    const n = 64;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * 6.2832,
        q = r + Math.sin(a * 7 + r * 0.05) * r * 0.007;
      cx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    cx.strokeStyle = INK;
    cx.lineWidth = w + 5;
    cx.stroke();
    cx.strokeStyle = c;
    cx.lineWidth = w;
    cx.stroke();
  }
  // building blocks
  function shards(x, y, n, c, sp = 1, up = 0) {
    if (quiet) n = Math.ceil(n / 4);
    for (let i = 0; i < n; i++) {
      const a = R(0, 6.28),
        v = R(80, 330) * sp,
        s = R(4, 13),
        vx = Math.cos(a) * v,
        vy = Math.sin(a) * v - up,
        q = R(-9, 9),
        k = Array.isArray(c) ? c[i % c.length] : c;
      add(R(380, 760), p => {
        const e = out(p),
          X = x + vx * e * 0.6,
          Y = y + vy * e * 0.6 + 150 * p * p,
          r = q * p,
          z = s * (1 - p * 0.8);
        poly(
          [
            [X + Math.cos(r) * z * 1.5, Y + Math.sin(r) * z * 1.5],
            [X + Math.cos(r + 2.2) * z, Y + Math.sin(r + 2.2) * z],
            [X + Math.cos(r + 4.2) * z, Y + Math.sin(r + 4.2) * z],
          ],
          k,
          3,
        );
      });
    }
  }
  function bubbles(x, y, n, w = 50) {
    if (quiet) return;
    for (let i = 0; i < n; i++) {
      const a = x + R(-w, w),
        b = y + R(-w * 0.5, w * 0.5),
        r = R(3, 11),
        v = R(90, 230),
        f = R(0, 6);
      add(
        R(700, 1500),
        p => {
          cx.globalAlpha = 1 - p * p;
          cx.beginPath();
          cx.arc(a + Math.sin(p * 7 + f) * 9, b - v * p, r * (0.6 + 0.4 * p), 0, 7);
          cx.strokeStyle = INK;
          cx.lineWidth = 4;
          cx.stroke();
          cx.strokeStyle = BONE;
          cx.lineWidth = 1.8;
          cx.stroke();
        },
        R(0, 160),
      );
    }
  }
  function impact(x, y, p0, c = BONE) {
    const n = quiet ? 6 : Math.round(8 + p0 * 16),
      big = 46 + p0 * 135,
      A = Array.from({ length: n }, (_, i) => [(i / n) * 6.283 + R(-0.15, 0.15), R(0.55, 1.1), R(4, 9 + p0 * 9)]);
    add(230 + p0 * 170, p => {
      const e = out(p),
        z = (1 - p) ** 1.4;
      for (const [a, l, w] of A) spike(x, y, a, big * l * e * 0.55, big * l * (0.45 + e * 0.75), w * z, c);
    });
    if (!quiet) {
      add(90 + p0 * 50, p => {
        const r = (24 + p0 * 52) * (1 - p * 0.4),
          q = [];
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * 6.283 + 0.2,
            k = i % 2 ? r * 0.42 : r * 1.25;
          q.push([x + Math.cos(a) * k, y + Math.sin(a) * k]);
        }
        poly(q, '#fffdf2', 6);
      });
      add(300 + p0 * 160, p => ring(x, y, big * 0.35 + big * out(p), (1 - p) * (3 + p0 * 8), c), 30);
    }
    shards(x, y, Math.round(4 + p0 * 16), [c, BONE], 0.7 + p0 * 0.8, 70);
  }
  const kinds = {
    async smash(f, t, p, c = BONE) {
      const x = t.x,
        y = t.y;
      add(130, q => {
        const e = inn(q);
        cut(x - t.w * 0.5, y - t.h * 0.9, x, y, -26, 9 + p * 12, c, Math.max(0, e - 0.6), e);
      });
      await sleep(115);
      impact(x, y, p, c);
    },
    async punch(f, t, p) {
      const x = t.x + R(-t.w * 0.2, t.w * 0.2),
        y = t.y + R(-t.h * 0.18, t.h * 0.18);
      add(80, q => {
        for (let i = -1; i < 2; i++) spike(x - 150 + q * 130, y + i * 13, 0, 0, 60, 5, BONE);
      });
      await sleep(70);
      impact(x, y, p * 0.75);
    },
    async slash(f, t, p, c = BONE, n = 1) {
      const d = R(0, 1) < 0.5 ? 1 : -1,
        w = t.w * 0.75 + 40,
        h = t.h * 0.4 + 30;
      for (let i = 0; i < n; i++)
        add(
          260,
          q => {
            const e = out(Math.min(1, q * 1.9)),
              b = q < 0.5 ? 0 : (q - 0.5) * 2;
            cut(
              t.x + w * 0.6 + i * 20,
              t.y - h * d + i * 24 - 24,
              t.x - w * 0.6 + i * 20,
              t.y + h * d + i * 24 - 24,
              34 * d,
              (6 + p * 11) * (1 - b * 0.7),
              c,
              b,
              Math.max(b + 0.01, e),
            );
          },
          i * 26,
        );
      await sleep(85);
      shards(t.x, t.y, 5 + p * 12, [c, CORAL], 0.8 + p * 0.6);
    },
    claw: (f, t, p) => kinds.slash(f, t, p, BONE, 3),
    async pierce(f, t, p) {
      const a = Math.atan2(t.y - f.y, t.x - f.x),
        D = Math.hypot(t.x - f.x, t.y - f.y);
      add(170, q => {
        const d = D * inn(q) * 1.02,
          x = f.x + Math.cos(a) * d,
          y = f.y + Math.sin(a) * d,
          s = Math.sin(a),
          k = Math.cos(a);
        for (let i = -1; i < 2; i++) spike(x, y + i * 12, a + Math.PI, 40, 150 + i * 20, 3, TEAL, 3);
        poly(
          [
            [x - k * 95 - s * 4, y - s * 95 + k * 4],
            [x - s * 4, y + k * 4],
            [x + s * 4, y - k * 4],
            [x - k * 95 + s * 4, y - s * 95 - k * 4],
          ],
          BONE,
          5,
        );
        poly(
          [
            [x + k * 46, y + s * 46],
            [x - k * 14 - s * 18, y - s * 14 + k * 18],
            [x, y],
            [x - k * 14 + s * 18, y - s * 14 - k * 18],
          ],
          BONE,
          5,
        );
      });
      await sleep(165);
      impact(t.x, t.y, p);
      add(280, q => spike(t.x, t.y, a, 20, (120 + p * 200) * out(q), 9 * (1 - q), BONE));
    },
    async blast(f, t, p) {
      add(190, q => {
        const x = f.x + (t.x - f.x) * q,
          y = f.y + (t.y - f.y) * q - Math.sin(q * 3.14) * 90;
        puff(x, y, 15, '#b9c6c4');
        spike(x, y - 14, -1.2 + q * 9, 2, 26, 5, GOLD);
      });
      await sleep(190);
      kinds.boom(t, p);
    },
    boom(t, p) {
      impact(t.x, t.y, Math.min(1, p + 0.35), GOLD);
      if (quiet) return;
      for (let i = 0; i < 11 + p * 10; i++) {
        const a = R(0, 6.28),
          d = R(30, 90 + p * 90),
          r = R(14, 32 + p * 16);
        add(
          R(420, 760),
          q =>
            puff(
              t.x + Math.cos(a) * d * out(q),
              t.y + Math.sin(a) * d * out(q) - 40 * q,
              r * Math.sin(Math.min(1, q * 1.25 + 0.18) * 3.14),
              i % 3 ? BONE : CORAL,
            ),
          R(0, 70),
        );
      }
      bubbles(t.x, t.y, 14, 80);
    },
    async implode(f, t, p) {
      const A = Array.from({ length: quiet ? 8 : 26 }, (_, i) => [(i / 26) * 6.283 + R(-0.1, 0.1), R(0.7, 1.2)]),
        B = 190 + p * 130;
      add(330, q => {
        const e = inn(q);
        for (const [a, l] of A)
          spike(
            t.x,
            t.y,
            a + Math.PI * 0,
            B * l * (1 - e) + 14,
            B * l * (1 - e) + 14 + B * 0.6 * (1 - q * 0.6),
            7,
            CORAL,
          );
        cx.beginPath();
        cx.arc(t.x, t.y, 46 * (1 - e * 0.75), 0, 7);
        cx.fillStyle = INK;
        cx.fill();
        cx.strokeStyle = BONE;
        cx.lineWidth = 3;
        cx.stroke();
      });
      await sleep(340);
      kinds.boom(t, Math.min(1, p + 0.2));
    },
    async steam(f, t, p) {
      const n = quiet ? 8 : 20 + p * 16;
      for (let i = 0; i < n; i++) {
        const sx = R(-1, 1),
          dl = i * 9,
          r = R(12, 24 + p * 16);
        add(
          300,
          q => {
            const e = out(q);
            puff(
              f.x + (t.x - f.x) * e,
              f.y + (t.y - f.y) * e + sx * (18 + 90 * e) * 0.6,
              r * (0.35 + e * 0.9) * (1 - inn(q) * 0.7),
              i % 5 ? BONE : GOLD,
            );
          },
          dl,
        );
      }
      await sleep(210);
      impact(t.x, t.y, p, BONE);
    },
    async splash(f, t, p) {
      for (let k = 0; k < 2; k++)
        add(
          300,
          q => {
            const e = out(q);
            cut(
              t.x + t.w * 0.9,
              t.y + t.h * (0.4 - k * 0.25),
              t.x - t.w * 0.9,
              t.y + t.h * (0.2 - k * 0.25),
              -70 - p * 50,
              (15 + p * 14) * (1 - q * 0.8),
              k ? BONE : TEAL,
              Math.max(0, e * 1.5 - 0.6),
              Math.min(1, e * 1.3),
            );
          },
          k * 55,
        );
      await sleep(130);
      shards(t.x, t.y, 12 + p * 18, [TEAL, BONE], 1, 190);
      bubbles(t.x, t.y, 8, t.w * 0.5);
    },
    async ring(f, t, p, c = GOLD) {
      for (let i = 0; i < 4; i++)
        add(
          430,
          q =>
            ring(
              f.x,
              f.y - 20,
              30 + Math.hypot(t.x - f.x, t.y - f.y) * 1.15 * out(q),
              (1 - q) * (5 + p * 7),
              i % 2 ? BONE : c,
            ),
          i * 65,
        );
      await sleep(190);
      impact(t.x, t.y, p * 0.7, c);
    },
    async bite(f, t, p) {
      const w = Math.max(80, t.w * 0.72),
        h = t.h * 0.45 + 40,
        n = 6;
      add(230, q => {
        const e = q < 0.42 ? inn(q / 0.42) : 1,
          z = q < 0.6 ? 1 : 1 - (q - 0.6) / 0.4,
          o = h * (1 - e) + 2;
        for (const s of [-1, 1]) {
          for (let i = 0; i < n; i++) {
            const x = t.x - w / 2 + (w * (i + (s > 0 ? 0.5 : 0) + 0.25)) / n,
              l = (30 + p * 26) * (1 - Math.abs((i - 2.4) / n) * 0.5) * z;
            poly(
              [
                [x - (w / n) * 0.42, t.y + s * (o + l)],
                [x + (w / n) * 0.42, t.y + s * (o + l)],
                [x, t.y + s * (o - l * 0.35)],
              ],
              BONE,
              5,
            );
          }
          cut(
            t.x - w * 0.62,
            t.y + s * (o + 30 + p * 20),
            t.x + w * 0.62,
            t.y + s * (o + 30 + p * 20),
            s * 24,
            7 * z,
            CORAL,
            0,
            1,
          );
        }
      });
      await sleep(100);
      impact(t.x, t.y, p * 0.8, CORAL);
    },
    async spikes(f, t, p) {
      for (let i = 0; i < 7; i++) {
        const a = R(-1, 1) * 50;
        add(
          150,
          q => {
            const e = inn(q),
              x = f.x + (t.x - f.x) * e,
              y = f.y + (t.y - f.y) * e + a * (1 - Math.abs(q - 0.5));
            spike(x, y, Math.atan2(t.y - f.y, t.x - f.x), -34, 26, 5, i % 2 ? BONE : GOLD);
          },
          i * 16,
        );
      }
      await sleep(150);
      impact(t.x, t.y, p * 0.65);
    },
    async zap(f, t, p) {
      const Z = () =>
        Array.from({ length: 9 }, (_, i) => [
          f.x + ((t.x - f.x) * i) / 8 + (i % 8 ? R(-16, 16) : 0),
          f.y + ((t.y - f.y) * i) / 8 + (i % 8 ? R(-30, 30) : 0),
        ]);
      for (let k = 0; k < 4; k++) {
        const z = Z();
        add(
          75,
          () => {
            for (const [w, c] of [
              [13, INK],
              [6, PLUM],
              [2.5, '#fffdf2'],
            ]) {
              cx.beginPath();
              z.forEach((q, i) => (i ? cx.lineTo(...q) : cx.moveTo(...q)));
              cx.strokeStyle = c;
              cx.lineWidth = w;
              cx.stroke();
            }
          },
          k * 60,
        );
      }
      await sleep(90);
      impact(t.x, t.y, p * 0.8, PLUM);
    },
    async spit(f, t, p) {
      for (let i = 0; i < 6; i++)
        add(
          210,
          q =>
            puff(
              f.x + (t.x - f.x) * q - i * 9,
              f.y + (t.y - f.y) * q - Math.sin(q * 3.14) * 70,
              16 - i * 2,
              i % 2 ? GREEN : '#7f9a4a',
            ),
          i * 14,
        );
      await sleep(210);
      shards(t.x, t.y, 10 + p * 10, [GREEN, BONE], 0.8, 60);
      impact(t.x, t.y, p * 0.5, GREEN);
    },
    async brine(f, t) {
      for (let i = 0; i < (quiet ? 4 : 13); i++) {
        const x = t.x + R(-t.w * 0.35, t.w * 0.35),
          y = t.y - t.h * 0.4 + R(0, t.h * 0.5);
        add(
          R(320, 560),
          q => {
            const s = 7 * (1 - q * 0.6),
              Y = y + 110 * q * q;
            poly(
              [
                [x, Y - s * 2],
                [x + s, Y],
                [x, Y + s * 1.1],
                [x - s, Y],
              ],
              i % 3 ? GREEN : BONE,
              3,
            );
          },
          R(0, 130),
        );
      }
      await sleep(110);
    },
    async spark(f, t, p) {
      await sleep(20);
      impact(t.x, t.y, p * 0.45, GOLD);
    },
  };
  return {
    init,
    size,
    shards,
    bubbles,
    impact,
    quiet(q) {
      quiet = q;
    },
    rate(r) {
      rate = r;
    },
    busy: () => list.length,
    async strike(k, f, t, p) {
      if (!cv) return;
      await (kinds[k] || kinds.smash)(f, t, p);
    },
    charge(f, ms) {
      if (quiet) return;
      const A = Array.from({ length: 34 }, () => [R(0, 6.283), R(0.6, 1.25), R(0, 0.45)]);
      add(ms, q => {
        for (const [a, l, d] of A) {
          const k = (q * 2.2 + d) % 1,
            r = 260 * l * (1 - inn(k));
          spike(f.x, f.y, a, r, r + 70 * (1 - k * 0.7), 4.5, k > 0.5 ? GOLD : BONE, 3);
        }
        ring(f.x, f.y, 64 + Math.sin(q * 40) * 4 * q, 3 + q * 9, GOLD);
      });
    },
    burst(f) {
      impact(f.x, f.y, 1, GOLD);
      bubbles(f.x, f.y, 22, 90);
      for (let i = 0; i < 3; i++)
        add(520, q => ring(f.x, f.y, 40 + 620 * out(q), (1 - q) * 15, i % 2 ? BONE : GOLD), i * 70);
    },
    guard(t, n) {
      const w = t.w * 0.62 + 18,
        h = t.h * 0.62 + 12;
      add(330, q => {
        const e = out(Math.min(1, q * 2)),
          z = 1 - Math.max(0, q - 0.45) / 0.55;
        cx.globalAlpha = z;
        for (const s of [-1, 1])
          cut(
            t.x + s * w * 0.95,
            t.y - h * 0.75,
            t.x + s * w * 0.62,
            t.y + h * 0.85,
            -s * 30,
            (5 + Math.min(9, n * 0.4)) * z,
            s > 0 ? TEAL : BONE,
            0,
            e,
          );
      });
    },
    clank(t) {
      for (let i = 0; i < 7; i++)
        add(200, q =>
          spike(
            t.x + t.w * 0.3,
            t.y,
            R(-0.02, 0.02) + i * 0.7 - 2,
            16 + 40 * out(q),
            30 + 75 * out(q),
            4 * (1 - q),
            TEAL,
            3,
          ),
        );
      shards(t.x + t.w * 0.3, t.y, 4, TEAL, 0.6);
    },
    rise(t, c = GOLD) {
      for (let i = 0; i < (quiet ? 3 : 11); i++) {
        const x = t.x + R(-t.w * 0.5, t.w * 0.5),
          l = R(28, 70);
        add(
          R(380, 620),
          q => spike(x, t.y + t.h * 0.5 - t.h * out(q), -1.571, 0, l * (1 - q), 4 * (1 - q), c, 3),
          R(0, 150),
        );
      }
    },
    sink(t, c = PLUM) {
      for (let i = 0; i < (quiet ? 3 : 9); i++) {
        const x = t.x + R(-t.w * 0.45, t.w * 0.45),
          l = R(24, 54);
        add(
          R(380, 620),
          q => spike(x, t.y - t.h * 0.5 + t.h * 0.8 * out(q), 1.571, 0, l * (1 - q), 4 * (1 - q), c, 3),
          R(0, 130),
        );
      }
    },
    coins(f, t, n) {
      for (let i = 0; i < n; i++) {
        const a = R(-26, 26),
          h = R(70, 150),
          q0 = R(0, 6);
        add(
          420,
          q => {
            const x = f.x + (t.x - f.x) * q + a * (1 - q),
              y = f.y + (t.y - f.y) * q - Math.sin(q * 3.14) * h,
              w = Math.abs(Math.cos(q0 + q * 14)) * 10 + 2;
            cx.beginPath();
            cx.ellipse(x, y, w, 11, 0, 0, 7);
            cx.strokeStyle = INK;
            cx.lineWidth = 5;
            cx.stroke();
            cx.fillStyle = GOLD;
            cx.fill();
            cx.beginPath();
            cx.ellipse(x, y, w * 0.6, 7, 0, 0, 7);
            cx.strokeStyle = '#8a5a12';
            cx.lineWidth = 1.5;
            cx.stroke();
          },
          i * 26,
        );
      }
    },
    die(t) {
      shards(t.x, t.y, 26, [BONE, CORAL, '#6f8f8c'], 1.1, 90);
      bubbles(t.x, t.y, 20, t.w * 0.45);
    },
    tide(dir) {
      for (let i = 0; i < 9; i++) {
        const y = H * (0.12 + i * 0.065),
          l = R(0.25, 0.6) * W;
        add(
          R(460, 700),
          q => {
            const e = out(q) * 1.7 - 0.5,
              x = dir > 0 ? W * e : W * (1 - e);
            cut(x - l / 2, y, x + l / 2, y, R(-1, 1), 5 * (1 - q), i % 2 ? TEAL : BONE, 0, 1);
          },
          i * 28,
        );
      }
    },
  };
})();

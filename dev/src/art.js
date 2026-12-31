// Pictures. Everything lives in img/: c_ card art, f_ foes, h_ heroes, v_ vials, bg backdrops, frame_ card frames, icons (one sheet).
const K = {
  ink: '#081317',
  petrol: '#10282d',
  bone: '#ece4ce',
  coral: '#e2694a',
  teal: '#5fa8a0',
  ochre: '#f2bd62',
  plum: '#b98ab0',
  pale: '#b9c4bd',
  sea: '#8fd6cc',
};
const P = (d, f = 'none', w = 4) => `<path d="${d}" fill="${f}" stroke="${K.ink}" stroke-width="${w}"/>`,
  O = (x, y, r, f = 'none', w = 4, ry = r) =>
    `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${f}" stroke="${K.ink}" stroke-width="${w}"/>`,
  L = (d, c = K.ink, w = 4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`,
  rot = (a, x, y, s) => `<g transform="rotate(${a} ${x} ${y})">${s}</g>`,
  rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const svg = (s, vb = '0 0 200 200', c = '') =>
  `<svg class="${c}" viewBox="${vb}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${s}</svg>`;
const ICONS = [
  'fist',
  'boot',
  'plate',
  'gauge',
  'steam',
  'anchor',
  'wrench',
  'bell',
  'valve',
  'crate',
  'helmet',
  'bomb',
  'lungs',
  'rope',
  'hook',
  'hammer',
  'tooth',
  'bottle',
  'press',
  'heart',
  'harpoon',
  'knot',
  'jar',
  'moon',
  'wave',
  'gull',
  'shell',
  'stone',
  'drop',
  'glass',
  'kelp',
  'skull',
  'book',
  'whirl',
  'doub',
  'crown',
  'worm',
  'eye',
  'feather',
  'urchin',
  'fish',
  'coin',
  'cat',
  'lamp',
  'ray',
  'ferry',
  'bigeye',
  'n_fight',
  'n_event',
  'n_chest',
  'n_shop',
  'n_rest',
  'n_elite',
  'n_boss',
  'compass',
  'spyglass',
  'duck',
  'spoon',
  'net',
  'saw',
  'rivet',
  'bubble',
  'pocket',
  'gherkin',
  'ribbon',
  'boat',
  'door',
];
const motif = k => {
  let i = ICONS.indexOf(k);
  if (i < 0) i = ICONS.indexOf({ n_elite: 'skull', n_boss: 'bigeye' }[k] || 'eye');
  return `<svg viewBox="${(i % 10) * 160 + 2} ${((i / 10) | 0) * 160 + 2} 156 156" aria-hidden="true"><image href="img/icons.webp" width="1600" height="${Math.ceil(ICONS.length / 10) * 160}"/></svg>`;
};
const img = (n, c = '') => `<img src="img/${n}.webp" alt="" draggable="false" class="${c}">`;
const foePic = id => img('f_' + id),
  WEAR = { sleeve: '', diver: '', salt: '', cap: '', debt: '' },
  heroPic = (id, o = WEAR[id]) => img('h_' + id + (o ? '_' + o : '')),
  backPic = (c = '', o = WEAR.sleeve) => img('back' + (o ? '_' + o : ''), c);
const FRAME = { A: 'a', S: 'k', P: 'p', X: 's', Q: 'q' };
const bubbles = n =>
  `<div class="bubs" aria-hidden="true">${rep(n, i => `<i style="left:${(i * 37 + 11) % 97}%;--z:${5 + ((i * 7) % 13)}px;--t:${7 + ((i * 5) % 9)}s;--w:-${(i * 3.7) % 14}s"></i>`)}</div>`;
const scene = a => img('bg' + a, 'bg') + bubbles(9);

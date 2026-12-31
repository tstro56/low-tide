/* ---------- screens ---------- */
const page = (h, cls = '') => {
  main.innerHTML =
    scene(bgOf()) + `<div class="shade ${cls}"></div>` + `<div class="page ${cls}"><div class="mid">${h}</div></div>`;
};
const defList = l => (l.length ? `<div class="defs">${gist(l)}</div>` : '');
const optBtn = (i, t, s, ic, dis) =>
  `<button class="opt" data-o="${i}" ${dis ? 'disabled' : ''}>${ic ? `<i>${motif(ic)}</i>` : ''}<span><b>${t}</b>${gloss(s)}</span></button>`;
let onFn = null,
  lock = false;
const on = f => {
  onFn = f;
};

// Does everything the game mentions exist? Missing pictures, typos in ids, cards in no build, words with no explanation.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { bundles, join, ROOT } from '../build.mjs';

export function content() {
  const b = bundles(),
    bad = [],
    need = (ok, msg) => ok || bad.push(msg);
  const g = vm.runInNewContext(
    `${b['data.js']}\n${b['art.js']}\n${b['engine.js']}\n;({BODYOF,BOSS,KEYWORDS,SHORT,STATUS,CARDS,CHARS,RELICS,POTIONS,FOES,ACTS,ALT,GIFTS,EVENTS,DAILY,TWISTS,SLEEVES,OUTFITS,SETS,SETOF,FUSE,FEATS,LEVELS,ICONS,JOBS,KITS,kitDeck,ENCHANTS,AFFLICT,PATH2,PATHS,WEAR,outfitKey})`,
    { document: {}, matchMedia: () => ({}) },
  );
  const img = n => fs.existsSync(path.join(ROOT, 'img', n + '.webp')),
    icon = (i, who) => need(g.ICONS.includes(i) || ['n_elite', 'n_boss'].includes(i), `${who}: no icon called ${i}`),
    locks = k => k == null || typeof k === 'number' || g.FEATS[k] || Object.values(g.CHARS).some(c => c.lk === k);

  for (const [id, c] of Object.entries(g.CARDS)) {
    need(img('c_' + id), `card ${id}: no picture c_${id}.webp`);
    need(locks(c.lk), `card ${id}: nothing opens lk ${c.lk}`);
    for (const m of c.x.matchAll(/\{(\w+)\}/g))
      need(c.v[m[1]] != null, `card ${id}: text uses {${m[1]}} but v has no ${m[1]}`);
    for (const k of Object.keys(c.u || {}))
      need(['cost', 'k'].includes(k) || c.v[k] != null, `card ${id}: upgrade changes ${k}, which v does not have`);
    if (g.CHARS[c.c]) {
      need(/basic|^[curf]$/.test(c.r), `card ${id}: odd rarity ${c.r}`);
      need(c.u && c.do, `card ${id}: no upgrade or no effect`);
      if (c.t) need(/\bt\b/.test(String(c.do).split('=>')[0]), `card ${id}: needs a target but its effect ignores it`);
    }
  }
  for (const id of Object.keys(g.PATH2)) need(g.CARDS[id], `PATH2: no card ${id}`);
  for (const [c, x] of Object.entries(g.CHARS)) {
    for (const id of x.deck) need(g.CARDS[id]?.c === c, `${c}: starting card ${id}`);
    need(g.KITS[c]?.length === 3 && img('s_' + c), `${c}: needs 3 starting kits and a scene s_${c}`);
    for (const k of g.KITS[c] || []) {
      const l = g.kitDeck(k.deck);
      for (const s in g.SETS)
        need(
          new Set(l.filter(id => g.SETOF[id] === s)).size < 3,
          `kit ${k.n}: starts with the build ${g.SETS[s].n} finished`,
        );
      for (const f of g.FUSE)
        need(!(l.includes(f[0]) && l.includes(f[1])), `kit ${k.n}: starts with both halves of ${f[2]}`);
      need(l.length === 10, `kit ${k.n}: ${l.length} cards, not 10`);
      for (const id of l) need(g.CARDS[id]?.c === c, `kit ${k.n}: ${id} is not one of ${c}'s cards`);
      need(g.RELICS[k.relic]?.r === 's', `kit ${k.n}: starting relic ${k.relic}`);
    }
    need(g.RELICS[x.relic]?.r === 's', `${c}: starting relic ${x.relic}`);
    need(img('h_' + c), `${c}: no picture`);
    need(!x.lk || x.lock, `${c}: locked but no hint`);
    need(c in g.WEAR, `${c}: missing from WEAR in art.js`);
    need(g.OUTFITS[c]?.length === 4, `${c}: needs 3 outfits to win`);
    for (const i of [1, 2, 3]) need(img('h_' + g.outfitKey(c, i)), `${c}: no picture for outfit ${i}`);
    need(
      g.SLEEVES.some(s => s.id === x.sleeve),
      `${c}: no sleeve ${x.sleeve}`,
    );
    need(Object.values(g.SETS).filter(s => s.c === c).length === 3, `${c}: needs 3 builds`);
    need(g.FUSE.filter(f => g.CARDS[f[2]]?.c === c).length === 3, `${c}: needs 3 fusions`);
    need(g.DAILY.filter(d => d.c === c).length === 3, `${c}: needs 3 daily decks`);
    need(b['ui.js'].includes(`  ${c}(g`), `${c}: no box in ui/16-gauges.js`);
  }
  for (const s of g.SLEEVES) need(img('back' + (s.id ? '_' + s.id : '')), `sleeve ${s.id}: no picture`);
  for (const [k, s] of Object.entries(g.SETS)) {
    icon(s.i, `build ${k}`);
    for (const id of s.l.split(' ')) need(g.CARDS[id]?.c === s.c, `build ${k}: ${id} is not one of ${s.c}'s cards`);
  }
  for (const f of g.FUSE) {
    need(
      f.every(id => g.CARDS[id]),
      `fusion ${f}`,
    );
    need(g.CARDS[f[2]]?.r === 'f', `fusion ${f}: result is not rarity f`);
  }
  for (const d of g.DAILY)
    for (const x of d.d.split(' ')) need(g.CARDS[x.split('*')[0]]?.c === d.c, `daily ${d.n}: ${x} is not ${d.c}'s`);
  for (const t of g.TWISTS) need(g.RELICS[t], `twist ${t}`);
  for (const e in g.FOES)
    if (g.FOES[e].boss && !g.FOES[e].side) need(g.BOSS[e], `boss ${e}: no words for its entrance (16b-boss-words)`);
  for (const e in g.FOES) need(g.BODYOF[e], `foe ${e}: not in BODY (16a-bodies), so it does not know how to move`);
  for (const [k, r] of Object.entries(g.RELICS)) {
    icon(r.i, `relic ${k}`);
    need(locks(r.lk), `relic ${k}: nothing opens lk ${r.lk}`);
  }
  for (const [k, p] of Object.entries(g.POTIONS)) need(img('v_' + k) && locks(p.lk), `vial ${k}: picture or lock`);
  for (const [k, s] of Object.entries(g.STATUS)) {
    icon(s.i, `status ${k}`);
    need(s.d || g.KEYWORDS[s.n], `status ${k}: nothing explains it`);
  }
  for (const [k, e] of Object.entries(g.ENCHANTS)) icon(e.i, `enchant ${k}`);
  for (const k of Object.keys(g.KEYWORDS)) need(g.SHORT[k], `word ${k}: no short line`);
  const foes = new Set();
  for (const a of [...g.ACTS, ...g.ALT.filter(Boolean)])
    for (const e of [...a.easy, ...a.hard, ...a.elite, a.boss].flat()) foes.add(e);
  for (const e of foes) need(g.FOES[e], `an act uses foe ${e}, which does not exist`);
  for (const [e, f] of Object.entries(g.FOES)) {
    need(img('f_' + (f.pic || e)) && (!(f.shed || f.gulp) || img(`f_${e}2`)), `foe ${e}: no picture`);
    for (const o of [...(f.spill || []), ...(f.hatch ? [f.hatch] : [])]) need(g.FOES[o], `foe ${e}: turns into ${o}`);
    for (const s of Object.keys(f.st || {})) need(g.STATUS[s], `foe ${e}: status ${s}`);
    for (const m of [...f.m, ...(f.m2 || [])]) {
      for (const o of ['st', 'self', 'all'])
        for (const s of Object.keys(m[o] || {})) need(g.STATUS[s], `foe ${e}: status ${s}`);
      if (m.add) need(g.CARDS[m.add[0]], `foe ${e}: adds card ${m.add[0]}`);
      if (m.aff) need(g.AFFLICT[m.aff[0]], `foe ${e}: affliction ${m.aff[0]}`);
    }
  }
  // which attack effect a card or foe uses
  for (const [name, table] of [
    ['CARDFX', 'CARDS'],
    ['FOEFX', 'FOES'],
  ]) {
    const src = b['ui.js'].match(new RegExp(`const ${name} = (\\{[^}]*\\})`))[1];
    for (const id of Object.keys(vm.runInNewContext(`(${src})`))) need(g[table][id], `${name}: no ${id}`);
  }
  for (const [k, e] of Object.entries(g.EVENTS))
    need(img('e_' + (e.pic || k)), `? room ${k}: no picture e_${e.pic || k}`);
  // pictures nothing uses (outfit pictures are named diver_outfit)
  const used =
    Object.values(b).join('\n') +
    Object.keys(g.FOES)
      .map(e => (g.FOES[e].shed || g.FOES[e].gulp ? e + '2' : ''))
      .join() +
    Object.keys(g.OUTFITS)
      .flatMap(c => g.OUTFITS[c].map((_, i) => g.outfitKey(c, i)))
      .join() +
    fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  for (const f of fs.readdirSync(path.join(ROOT, 'img'))) {
    const n = f.replace('.webp', ''),
      id = n.replace(/^(c|f|h|v|g|s|e|bg|gem|frame|back)_/, '');
    need(used.includes(id) || /^bg\d$/.test(n), `picture ${f}: nothing uses it`);
  }
  // music: every bar adds up, every note and drum has a recording, every place and boss has a piece
  const m = vm.runInNewContext(`${join('src/music')}\n;({TUNES,NOTES,PLACETUNE})`, {});
  for (const k of [...m.PLACETUNE.flat(), ...Object.keys(g.BOSS), 'title']) need(m.TUNES[k], `music: nothing for ${k}`);
  for (const k of Object.keys(m.NOTES))
    need(fs.existsSync(path.join(ROOT, 'snd', k + '.mp3')), `music: no snd/${k}.mp3`);
  for (const [k, t] of Object.entries(m.TUNES)) {
    const bars = t.ch.split(' ').length;
    for (const md of Object.keys(t.bpm))
      need(
        t.parts.some(p => p.in.includes(md)),
        `music ${k}: silent in mood ${md}`,
      );
    for (const p of t.parts) {
      const l = (p.n || p.p || p.d).split('|');
      need(m.NOTES[p.i], `music ${k}: no instrument ${p.i}`);
      if (p.n) need(l.length === bars, `music ${k} ${p.i}: ${l.length} bars of tune over ${bars} chords`);
      for (const x of l) {
        const n = p.n
          ? x
              .trim()
              .split(/\s+/)
              .reduce((a, w) => a + +(w.split('/')[1] || 1), 0)
          : x.length;
        need(n === t.bar, `music ${k} ${p.i}: a bar lasts ${n}, not ${t.bar}: ${x}`);
        if (p.d)
          for (const c of x.replace(/\./g, ''))
            need(
              m.NOTES.hit.some(h => h[0] === c),
              `music ${k}: no drum ${c}`,
            );
      }
    }
  }
  return [
    bad,
    `${Object.keys(g.CARDS).length} cards, ${Object.keys(g.FOES).length} foes, ${Object.keys(g.CHARS).length} divers, ${Object.keys(m.TUNES).length} pieces of music`,
  ];
}

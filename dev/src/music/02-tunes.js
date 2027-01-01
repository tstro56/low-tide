// Every piece of music. Lengths are in eighth notes. How to read and write one: MUSIC in MAP.md
//   lv how loud the finished mix is in each mood (music/listen.py measures it), key the home chord, bar how many eighths in a bar, bpm eighths a minute for calm c, fight f, elite e, boss b
//   ch one chord a bar. A part: i instrument, v loudness, in which moods it plays in, w which times through (1 plays, 0 rests)
//   n a melody: D5/2 is D5 for two eighths, _ a rest, A3~E3/8 a slide. p a pattern over the chords: 1 2 3 are the chord's notes going up
//   from o, x all three at once, - holds. d drum hits, letters from HITS in music/samples.py
const TUNES = (() => {
  // The Duchess's tune. Scraps of it drift through every place above her; only she plays all of it.
  const hers =
    'G4/2 C5/3 D5 Eb5/2|D5/3 C5 G4/4|G4/2 Ab4/3 G4 F4/2|Eb4/3 F4 G4/4|G4/2 C5/3 D5 Eb5/2|F5/3 Eb5 D5/4|Eb5/2 D5/2 C5/2 B4/2|C5/8|Eb5/3 F5 G5/4|F5/3 Eb5 D5/4|C5/3 D5 Eb5/2 C5/2|B4/4 G4/4|G4/2 C5/3 D5 Eb5/2|D5/3 C5 Ab4/4|G4/2 F4/2 Eb4/2 D4/2|C4/8';
  // Captain Fathom's march. His empty coat plays it backwards.
  const march =
      'G3/3 G3 Bb3/2 D4/2|C4/3 Bb3 A3/2 F3/2|G3/3 A3 Bb3/2 C4/2|D4/8|Eb4/3 D4 C4/2 Bb3/2|D4/3 C4 Bb3/2 A3/2|G3/2 Bb3/2 A3/2 F#3/2|G3/8|D4/2 D4/2 Eb4/4|C4/2 C4/2 D4/4|Bb3/2 Bb3/2 C4/2 Bb3/2|A3/8|G3/3 G3 Bb3/2 D4/2|F4/3 Eb4 D4/2 C4/2|Bb3/2 G3/2 A3/2 F#3/2|G3/8',
    marchCh = 'Gm F Gm D Cm Gm D Gm Eb F Gm D Gm Bb D Gm';
  const back = s => s.split('|').reverse().map(b => b.split(' ').reverse().join(' ')).join('|');
  const jig =
    'D5/2 A4 F4/2 A4|D5/2 E5 F5/2 E5|D5/2 C5 A4/2 G4|A4/6|D5/2 A4 F4/2 A4|C5/2 D5 C5/2 A4|G4/2 A4 G4/2 E4|D4/6|F5/2 E5 F5/2 G5|A5/2 F5 D5/3|G5/2 F5 E5/2 D5|C5/2 E5 C5/3|D5/2 A4 F4/2 A4|D5/2 E5 F5/2 D5|C5/2 A4 G4/2 E4|D4/6';
  const reed =
    'E5/4 D5 C5 B4/2|B4/2 G4/6|A4/4 C5/2 A4/2|E4/8|F4/2 A4/2 D5/3 C5|C5/2 A4/6|B4/3 A4 G4/2 B4/2|A4/8|C5/4 A4/2 F4/2|G4/2 E5/6|D5/3 C5 A4/2 F4/2|E4/2 G#4/2 B4/4';
  const haul =
    'D4/2 G4/2 G4 A4 Bb4/2|A4 G4 F4/2 D4/4|D4/2 G4/2 Bb4 C5 D5/2|C5/2 A4/2 F4/4|D5/3 C5 Bb4/2 G4/2|C5/3 Bb4 A4/2 F4/2|G4/2 Bb4/2 A4 G4 F#4/2|G4/8|Eb5/3 D5 Bb4/4|F5/3 D5 C5/4|D5/2 C5 Bb4 A4/2 G4/2|F#4/4 D4/4|D4/2 G4/2 G4 A4 Bb4/2|C5 Bb4 A4/2 D5/4|Bb4/2 G4/2 A4 G4 F#4/2|G4/8';
  const bones =
    'E5/2 F5 E5 B4/2 C5/2|A4/2 C5/2 F4/4|E5/2 F5 E5 D5/2 B4/2|A4/2 F4/2 D4/4|B4/2 C5 B4 G4/2 E4/2|A4 C5 F5/2 E5/4|D5/2 B4/2 G4/2 F4/2|E4/8';
  const weave =
    'D5 E5 F5 E5 D5 A4|Bb4/3 A4/3|D5 E5 F5 G5 F5 E5|F5/2 D5 A4/3|Bb4 D5 F5 E5 D5 Bb4|A4 C#5 E5 D5 C#5 A4|D5/2 F5 E5/2 C#5|D5/6|A5/3 F5/3|G5/2 E5 Bb4/3|F5/3 D5/3|E5/2 C#5 A4/3|Bb4 D5 F5 E5 D5 Bb4|G4 Bb4 D5 C#5 Bb4 G4|A4/2 D5 C#5/2 E5|D5/6';
  const spine = 'E3/2 F3 G3/4|F3/2 E3 D3/4|E3/2 F3 A3/4|G3/2 F3 E3/4|B3/3 A3/4|G3/2 A3 F3/4|G3/2 F3 D3/4|E3/7';
  return {
    title: {
      lv: { c: 0.84 }, key: 'Dm', bar: 8, bpm: { c: 148 }, ch: 'Dm Dm Gm Dm Dm C Bb A',
      parts: [
        { i: 'hrp', v: 0.5, in: 'c', o: 50, p: '1.3.4.3.|1.3.5.4.' },
        { i: 'bas', v: 0.4, in: 'c', o: 38, p: '1-------' },
        { i: 'har', v: 0.34, in: 'c', w: '10', n: 'A4/2 D5/3 E5 F5/2|E5/3 D5 A4/4|A4/2 Bb4/3 A4 G4/2|F4/3 G4 A4/4|_/8|_/8|_/8|_/8' },
        { i: 'fid', v: 0.2, in: 'c', w: '01', n: 'A4/2 D5/3 E5 F5/2|E5/3 D5 A4/4|A4/2 Bb4/3 A4 G4/2|F4/3 G4 A4/4|_/8|_/8|_/8|_/8' },
        { i: 'org', v: 0.1, in: 'c', o: 57, p: 'x-------' },
        { i: 'hit', v: 0.1, in: 'c', d: '........|........|........|........|....R...|........|........|........' },
      ],
    },
    // ---- places ----
    shallows: {
      lv: { c: 1.05, f: 0.83, e: 0.79 }, key: 'Dm', bar: 6, bpm: { c: 176, f: 306, e: 322 }, ch: 'Dm Dm C Am Dm F C Dm F Dm G C Dm Bb C Dm',
      parts: [
        { i: 'har', v: 0.3, in: 'c', w: '1000', n: jig },
        { i: 'fid', v: 0.2, in: 'c', w: '0010', n: jig },
        { i: 'hrp', v: 0.26, in: 'c', w: '0101', n: '_/6|_/6|_/6|_/6|A4/2 D5/3 E5|F5/6|_/6|_/6|_/6|_/6|_/6|_/6|_/6|_/6|_/6|_/6' },
        { i: 'str', v: 0.4, in: 'cfe', o: 50, p: '1.32.3|1.34.3' },
        { i: 'piz', v: 0.5, in: 'cfe', o: 38, p: '1..3..' },
        { i: 'org', v: 0.1, in: 'c', o: 57, p: 'x-----' },
        { i: 'hit', v: 0.24, in: 'c', w: '0110', d: 'F..h..|F..h.f' },
        { i: 'fid', v: 0.44, in: 'fe', w: '1101', n: jig },
        { i: 'har', v: 0.39, in: 'fe', w: '0110', n: jig },
        { i: 'har', v: 0.13, in: 'fe', w: '1001', o: 57, p: '..x..x' },
        { i: 'hit', v: 0.32, in: 'fe', d: 'F.hF.h|F.hFhf' },
        { i: 'hit', v: 0.34, in: 'fe', d: 'K..t..|K..t.t' },
        { i: 'tub', v: 0.34, in: 'e', o: 34, p: '1-.1-.|1-.3-.' },
        { i: 'hrn', v: 0.24, in: 'e', o: 45, p: 'x-----' },
        { i: 'hit', v: 0.4, in: 'e', d: 'S.sS.s|S.sSss' },
      ],
    },
    kelp: {
      lv: { c: 0.74, f: 0.92, e: 0.83 }, key: 'Am', bar: 8, bpm: { c: 126, f: 258, e: 272 }, ch: 'Am Em F Am Dm Am Em Am F C Dm E',
      parts: [
        { i: 'hrp', v: 0.5, in: 'c', o: 45, p: '1.2.3.5.|1.3.4.3.' },
        { i: 'rec', v: 0.3, in: 'c', w: '100', n: reed },
        { i: 'rec', v: 0.26, in: 'c', w: '001', n: '_/8|_/8|E4/2 A4/3 B4 C5/2|B4/3 A4 E4/4|_/8|_/8|_/8|_/8|_/8|_/8|_/8|_/8' },
        { i: 'cel', v: 0.24, in: 'c', o: 45, p: '1-------' },
        { i: 'gls', v: 0.06, in: 'c', w: '010', o: 76, p: '1-------|3-------' },
        { i: 'bas', v: 0.3, in: 'cfe', o: 33, p: '1-------' },
        { i: 'hit', v: 0.2, in: 'c', w: '011', d: 'l.......|.....L..' },
        { i: 'rec', v: 0.55, in: 'fe', w: '101', n: reed },
        { i: 'fid', v: 0.36, in: 'fe', w: '011', n: reed },
        { i: 'spi', v: 0.44, in: 'fe', o: 45, p: '1.21.21.|1.31.32.' },
        { i: 'hit', v: 0.5, in: 'fe', d: 'T..l..T.|T..l.lL.' },
        { i: 'hit', v: 0.4, in: 'fe', d: 'K.......|K.....k.' },
        { i: 'hrn', v: 0.3, in: 'e', o: 45, p: '1-----3-' },
        { i: 'tim', v: 0.5, in: 'e', o: 45, p: '1..1..1.' },
        { i: 'hit', v: 0.4, in: 'e', d: '...F..F.|...F.FFh' },
      ],
    },
    wreck: {
      lv: { c: 0.82, f: 1.1, e: 0.97 }, key: 'Gm', bar: 8, bpm: { c: 150, f: 268, e: 284 }, ch: 'Gm Dm Gm F Gm F D Gm Eb Bb Gm D Gm Dm D Gm',
      parts: [
        { i: 'har', v: 0.26, in: 'c', w: '100', n: haul },
        { i: 'org', v: 0.2, in: 'c', w: '001', n: haul },
        { i: 'hrn', v: 0.2, in: 'c', w: '010', n: '_/8|_/8|_/8|_/8|D3/2 G3/3 A3 Bb3/2|A3/3 G3 D3/4|D3/3 Eb3 D3/2 C3/2|Bb2/3 C3 D3/4|_/8|_/8|_/8|_/8|_/8|_/8|_/8|_/8' },
        { i: 'bas', v: 0.42, in: 'c', o: 31, p: '1-------' },
        { i: 'org', v: 0.1, in: 'c', o: 55, p: 'x-------' },
        { i: 'hrp', v: 0.3, in: 'c', o: 43, p: '1...3...|1...4.3.' },
        { i: 'hit', v: 0.16, in: 'c', d: '....a...|........|K.......|......R.' },
        { i: 'tbn', v: 0.42, in: 'fe', w: '101', t: -12, n: haul },
        { i: 'fid', v: 0.39, in: 'fe', w: '011', n: haul },
        { i: 'har', v: 0.15, in: 'fe', o: 55, p: '..x...x.' },
        { i: 'piz', v: 0.55, in: 'fe', o: 31, p: '1...3...|1...3.1.' },
        { i: 'hit', v: 0.55, in: 'fe', d: 'K..cK.c.|K..cK.cc' },
        { i: 'hit', v: 0.24, in: 'fe', d: '....A...|..a.A...' },
        { i: 'tub', v: 0.4, in: 'e', o: 31, p: '1-.11-3-' },
        { i: 'hit', v: 0.4, in: 'e', d: 'S.s.S.ss' },
        { i: 'tim', v: 0.4, in: 'e', o: 43, p: '1.......|1.....33' },
      ],
    },
    bones: {
      lv: { c: 0.97, f: 1.17, e: 0.98 }, key: 'Ep', bar: 8, bpm: { c: 112, f: 252, e: 266 }, ch: 'Ep F Ep Dm Ep F G Ep',
      parts: [
        { i: 'bal', v: 0.5, in: 'c', w: '1101', n: 'E5/3 F5/5|_/8|B4/3 C5/5|_/4 A4/4|E5/3 F5/5|_/8|D5/2 B4/6|_/8' },
        { i: 'cel', v: 0.34, in: 'c', w: '1011', n: '_/8|C4~A3/8|_/8|_/8|_/8|E3~B3/5 B3~F3/3|_/8|_/8' }, // whales
        { i: 'bas', v: 0.4, in: 'c', o: 28, p: '1-------' },
        { i: 'gls', v: 0.06, in: 'c', w: '0110', o: 76, p: '1-------' },
        { i: 'bel', v: 0.12, in: 'c', w: '0010', n: 'B3/2 E4/3 F4 G4/2|F4/3 E4 C4/4|B3/2 C4/3 B3 G3/2|A3/3 G3 A3/4|_/8|_/8|_/8|_/8' },
        { i: 'hit', v: 0.24, in: 'c', d: 'k.......|........|......l.|........' },
        { i: 'bal', v: 0.72, in: 'fe', w: '1101', n: bones },
        { i: 'fid', v: 0.34, in: 'fe', w: '0110', t: -12, n: bones },
        { i: 'bal', v: 0.3, in: 'fe', o: 64, p: '1.31.3.3' },
        { i: 'spi', v: 0.4, in: 'fe', o: 40, p: '1..1..1.' },
        { i: 'cel', v: 0.22, in: 'fe', w: '0101', o: 52, p: '1-------' },
        { i: 'hit', v: 0.55, in: 'fe', d: 'K..L..K.|K..L.lK.' },
        { i: 'hit', v: 0.26, in: 'fe', d: '..h...h.|..h..hhf' },
        { i: 'tub', v: 0.4, in: 'e', o: 28, p: '1--1--1-' },
        { i: 'tim', v: 0.45, in: 'e', o: 40, p: '1..1....' },
        { i: 'hit', v: 0.4, in: 'e', d: 'T.T..TT.' },
      ],
    },
    trench: {
      lv: { c: 0.99, f: 0.91, e: 0.88 }, key: 'Cp', bar: 7, bpm: { c: 92, f: 254, e: 268 }, ch: 'Cp Db Cp Gp Cp Ab Db Cp',
      parts: [
        { i: 'bas', v: 0.42, in: 'c', o: 36, p: '1------' },
        { i: 'gls', v: 0.075, in: 'c', w: '1011', o: 75, p: '1------|3------' },
        { i: 'tre', v: 0.09, in: 'c', w: '0101', o: 72, p: '..1----|.......' },
        { i: 'cel', v: 0.16, in: 'c', w: '1100', n: '_/7|_/7|G3~Gb3/7|_/7|_/7|_/7|Ab2~G2/7|_/7' },
        { i: 'bel', v: 0.17, in: 'c', w: '0010', n: 'G4/3 C5/4|D5/3 Eb5/4|D5/3 C5/4|G4/7|Ab4/3 G4/4|F4/3 Eb4/4|F4/3 G4/4|_/7' },
        { i: 'hit', v: 0.2, in: 'c', d: 'k......|.......|.......|....B..|.......|.......|g......|.......' },
        { i: 'spi', v: 0.5, in: 'fe', o: 36, p: '1.11.1.|1.11.13' },
        { i: 'hrn', v: 0.44, in: 'fe', w: '1101', n: 'C3/3 Db3/4|Ab3/3 F3/4|Gb3/3 Eb3/2 Db3/2|C3/7|C3/3 Gb3/4|Ab3/3 Eb3/4|F3/3 Db3/4|C3/7' },
        { i: 'tre', v: 0.17, in: 'fe', o: 72, p: '1------|3------' },
        { i: 'tim', v: 0.5, in: 'fe', o: 41, p: '1..1...|1..1.11' },
        { i: 'bel', v: 0.2, in: 'fe', w: '0010', n: 'G4/3 C5/4|D5/3 Eb5/4|D5/3 C5/4|G4/7|Ab4/3 G4/4|F4/3 Eb4/4|F4/3 G4/4|_/7' },
        { i: 'hit', v: 0.5, in: 'fe', d: 'K..k.k.|K..k.kk' },
        { i: 'tub', v: 0.42, in: 'e', o: 36, p: '1--1---' },
        { i: 'hit', v: 0.4, in: 'e', d: '..T..TT' },
        { i: 'pip', v: 0.16, in: 'e', o: 48, p: '1------' },
      ],
    },
    // ---- bosses, by the boss's id ----
    mender: {
      lv: { b: 0.86 }, key: 'Dm', bar: 6, bpm: { b: 344 }, ch: 'Dm Gm Dm Dm Bb A A Dm Dm Gm Bb A Bb Gm A Dm',
      parts: [
        { i: 'fid', v: 0.52, in: 'b', w: '1101', n: weave },
        { i: 'tbn', v: 0.39, in: 'b', w: '0110', t: -12, n: weave },
        { i: 'spi', v: 0.5, in: 'b', o: 50, p: '121312' },
        { i: 'tub', v: 0.45, in: 'b', o: 34, p: '1-.1-.' },
        { i: 'hrn', v: 0.26, in: 'b', o: 50, p: 'x-----' },
        { i: 'hit', v: 0.6, in: 'b', d: 'K.fK.f|K.fKff' },
        { i: 'hit', v: 0.4, in: 'b', d: 'F.tF.t|F.tFht' },
        { i: 'tim', v: 0.5, in: 'b', o: 45, p: '1.....|1..3.3' },
      ],
    },
    forest: {
      lv: { b: 0.95 }, key: 'Am', bar: 10, bpm: { b: 290 }, ch: 'Am Em Am F Dm Am E Am',
      parts: [
        { i: 'hrn', v: 0.55, in: 'b', n: 'A2/6 C3/4|B2/6 G2/4|A2/3 C3/3 E3/4|F3/6 E3/4|D3/6 F3/4|E3/3 C3/3 A2/4|F3/3 E3/3 B2/4|A2/10' },
        { i: 'tbn', v: 0.31, in: 'b', w: '0101', n: 'A2/6 C3/4|B2/6 G2/4|A2/3 C3/3 E3/4|F3/6 E3/4|D3/6 F3/4|E3/3 C3/3 A2/4|F3/3 E3/3 B2/4|A2/10' },
        { i: 'rec', v: 0.55, in: 'b', w: '0110', n: '_/4 E5 D5 C5/4|_/4 D5 C5 B4/4|_/4 E5 D5 C5/4|C5/3 A4/3 F4/4|_/4 A4 C5 D5/4|_/4 C5 B4 A4/4|G#4/3 B4/3 D5/4|C5/10' },
        { i: 'tre', v: 0.15, in: 'b', w: '0011', o: 69, p: '1---------' },
        { i: 'spi', v: 0.5, in: 'b', o: 45, p: '1.11.11.3.' },
        { i: 'tub', v: 0.42, in: 'b', o: 33, p: '1--1--1-1-' },
        { i: 'hit', v: 0.65, in: 'b', d: 'K..T..K.T.|K..T..K.TT' },
        { i: 'hit', v: 0.4, in: 'b', d: '.ll.ll.l.L' },
        { i: 'tim', v: 0.5, in: 'b', o: 45, p: '1.....1...' },
      ],
    },
    captain: {
      lv: { b: 1.07 }, key: 'Gm', bar: 8, bpm: { b: 304 }, ch: marchCh,
      parts: [
        { i: 'tbn', v: 0.55, in: 'b', w: '1011', n: march },
        { i: 'hrn', v: 0.44, in: 'b', w: '0110', n: march },
        { i: 'fid', v: 0.39, in: 'b', w: '0101', t: 12, n: march },
        { i: 'har', v: 0.16, in: 'b', o: 55, p: '..x...x.' },
        { i: 'tub', v: 0.5, in: 'b', o: 31, p: '1-..3-..' },
        { i: 'spi', v: 0.36, in: 'b', o: 43, p: '1.1.1.12' },
        { i: 'hit', v: 0.5, in: 'b', d: 'S.ssS.s.|S.ssSsss' },
        { i: 'hit', v: 0.6, in: 'b', d: 'K...K...|K...K.k.' },
        { i: 'bel', v: 0.31, in: 'b', n: 'D5/2 D5/6|_/8|_/8|_/8|_/8|_/8|_/8|_/8|D5/2 D5/6|_/8|_/8|_/8|_/8|_/8|_/8|_/8' },
      ],
    },
    coat: {
      lv: { b: 1.11 }, key: 'Gm', bar: 8, bpm: { b: 280 }, ch: marchCh.split(' ').reverse().join(' '),
      parts: [
        { i: 'hrn', v: 0.52, in: 'b', w: '1011', n: back(march) },
        { i: 'har', v: 0.44, in: 'b', w: '0110', t: 12, n: back(march) },
        { i: 'fid', v: 0.31, in: 'b', w: '0101', t: 12, n: back(march) },
        { i: 'tre', v: 0.13, in: 'b', o: 67, p: '1-------|3-------' },
        { i: 'tub', v: 0.44, in: 'b', o: 31, p: '..3-..1-' },
        { i: 'spi', v: 0.4, in: 'b', o: 43, p: '21.1.1.1' },
        { i: 'hit', v: 0.42, in: 'b', d: '.s.Sss.S|ssSs.S.S' },
        { i: 'hit', v: 0.6, in: 'b', d: 'K..k...K' },
        { i: 'tim', v: 0.45, in: 'b', o: 43, p: '1.......|......31' },
      ],
    },
    // Mortimer and Dot: two voices that never let each other finish, until the last two bars, where they forget to fight
    mort: {
      lv: { b: 0.9 }, key: 'Am', bar: 8, bpm: { b: 300 }, ch: 'Am Am Dm E Am F E Am Dm Am E Am Dm F E Am',
      parts: [
        { i: 'tbn', v: 0.5, in: 'b', n: 'A3 A3 C4/2 B3 A3 E3/2|_/8|D4 D4 F4/2 E4 D4 A3/2|_/8|A3 C4 E4/2 D4 C4 A3/2|_/8|E4/2 D4 C4 B3/2 G#3/2|_/8|D4 D4 F4/2 _/4|C4 C4 E4/2 _/4|B3 B3 D4/2 _/4|A3/2 C4/2 _/4|D4/2 F4/2 E4/2 D4/2|C4/2 A3/2 F3/4|G#3/3 B3 E3/4|A3/8' },
        { i: 'fid', v: 0.46, in: 'b', n: '_/8|E5 E5 C5/2 D5 E5 A4/2|_/8|G#4 B4 E5/2 D5 B4 G#4/2|_/8|F5 E5 C5/2 A4 C5 F4/2|_/8|C5 B4 A4/2 E5/2 A4/2|_/4 A5 A5 F5/2|_/4 G5 E5 C5/2|_/4 F5 D5 B4/2|_/4 E5 C5 A4/2|F5/2 A5/2 G5/2 F5/2|E5/2 C5/2 A4/4|B4/3 D5 G#4/4|A4/8' },
        { i: 'spi', v: 0.48, in: 'b', o: 45, p: '1..1.12.|1..1.13.' },
        { i: 'piz', v: 0.5, in: 'b', o: 33, p: '1..1..3.' },
        { i: 'tub', v: 0.4, in: 'b', o: 33, p: '1..3..1.' },
        { i: 'hrn', v: 0.24, in: 'b', w: '0011', o: 45, p: 'x-------' },
        { i: 'hit', v: 0.58, in: 'b', d: 'K..K..K.|K..K.kK.' },
        { i: 'hit', v: 0.4, in: 'b', d: '..s.S..s|..s.S.ss' },
        { i: 'tim', v: 0.5, in: 'b', w: '0101', o: 45, p: '1.....33' },
      ],
    },
    // Old Open-Wide: one enormous slow breath, and something knocking in the dark
    gulp: {
      lv: { b: 1 }, key: 'Cm', bar: 8, bpm: { b: 232 }, ch: 'Cm Cm Ab Ab Fm Fm G G',
      parts: [
        { i: 'tub', v: 0.62, in: 'b', n: 'C2/6 Db2/2|C2/8|Ab2/6 G2/2|Ab2/8|F2/6 Gb2/2|F2/8|G2/6 Ab2/2|G2/8' },
        { i: 'tbn', v: 0.5, in: 'b', w: '0111', n: 'C3/3 Eb3 D3/2 Db3/2|C3/8|Eb3/3 Ab3 G3/2 Gb3/2|Eb3/8|F3/3 Ab3 G3/2 Gb3/2|F3/8|B2/3 D3 F3/2 Ab3/2|G3/8' },
        { i: 'cel', v: 0.4, in: 'b', w: '1011', n: 'G3~Ab3/8|G3~F#3/8|C4~Db4/8|C4~B3/8|Ab3~A3/8|Ab3~G3/8|D4~Eb4/8|D4~B3/8' },
        { i: 'spi', v: 0.46, in: 'b', w: '0111', o: 36, p: '1.1.2.1.|1.1.3.2.' },
        { i: 'tre', v: 0.12, in: 'b', w: '0011', o: 72, p: '1-------|2-------' },
        { i: 'pip', v: 0.24, in: 'b', o: 24, p: '1-------' },
        { i: 'hit', v: 0.7, in: 'b', d: 'K.....K.|K.......' },
        { i: 'hit', v: 0.45, in: 'b', w: '0101', d: '..T..T..|..T.TTL.' },
        { i: 'tim', v: 0.55, in: 'b', o: 43, p: '1.......|1...1.11' },
      ],
    },
    // The Ferryman: a rowing song, six strokes at a time, with a bell for everybody he has taken over
    ferry: {
      lv: { b: 0.94 }, key: 'Dm', bar: 6, bpm: { b: 258 }, ch: 'Dm Dm Gm Dm Bb Gm A A Dm C Bb A Gm Dm A Dm',
      parts: [
        { i: 'hrn', v: 0.56, in: 'b', w: '1101', n: 'D3/3 A3/3|F3/2 E3 D3/3|G3/3 Bb3/3|A3/6|Bb3/2 A3 G3/3|Bb3/2 A3 G3/3|A3/2 G3 E3/3|C#3/6|D4/3 A3/3|C4/2 Bb3 G3/3|Bb3/3 F3/3|A3/2 G3 E3/3|G3/2 A3 Bb3/3|A3/2 F3 D3/3|E3/2 F3 C#3/3|D3/6' },
        { i: 'tbn', v: 0.42, in: 'b', w: '0110', t: 12, n: 'D3/3 A3/3|F3/2 E3 D3/3|G3/3 Bb3/3|A3/6|Bb3/2 A3 G3/3|Bb3/2 A3 G3/3|A3/2 G3 E3/3|C#3/6|D4/3 A3/3|C4/2 Bb3 G3/3|Bb3/3 F3/3|A3/2 G3 E3/3|G3/2 A3 Bb3/3|A3/2 F3 D3/3|E3/2 F3 C#3/3|D3/6' },
        { i: 'bel', v: 0.24, in: 'b', o: 62, p: '1-----|......|......|......' },
        { i: 'cel', v: 0.42, in: 'b', o: 38, p: '1--3--' },
        { i: 'spi', v: 0.46, in: 'b', w: '0111', o: 38, p: '1.11.3|1.11.2' },
        { i: 'tub', v: 0.5, in: 'b', o: 26, p: '1--...' },
        { i: 'hit', v: 0.68, in: 'b', d: 'K..k..|K..k.k' },
        { i: 'hit', v: 0.42, in: 'b', d: '...T..|...T.L' },
        { i: 'tim', v: 0.56, in: 'b', o: 38, p: '1..3..|1..1.3' },
      ],
    },
    collect: {
      lv: { b: 0.97 }, key: 'Em', bar: 7, bpm: { b: 306 }, ch: 'Em Dm F Em Em F G Em',
      parts: [
        { i: 'tbn', v: 0.55, in: 'b', w: '1101', n: spine },
        { i: 'bal', v: 0.78, in: 'b', w: '0111', t: 24, n: spine },
        { i: 'bal', v: 0.34, in: 'b', o: 64, p: '1.31.3.|1.31.23' },
        { i: 'hrn', v: 0.28, in: 'b', w: '0011', o: 48, p: 'x--x---' },
        { i: 'tub', v: 0.5, in: 'b', o: 28, p: '1-.1-3-' },
        { i: 'spi', v: 0.42, in: 'b', o: 40, p: '1.11.1.' },
        { i: 'hit', v: 0.6, in: 'b', d: 'K..K.L.|K..K.Ll' },
        { i: 'hit', v: 0.36, in: 'b', d: 'l.ll.l.|l.ll.TT' },
        { i: 'tim', v: 0.5, in: 'b', o: 40, p: '1......|1..1.1.' },
      ],
    },
    thirst: {
      lv: { b: 0.9 }, key: 'Cm', bar: 8, bpm: { b: 262 }, ch: 'Cm Cm Fm Cm Cm Bb G Cm Eb Bb Ab G Cm Ab G Cm',
      parts: [
        { i: 'hrn', v: 0.52, in: 'b', w: '101', t: -12, n: hers },
        { i: 'tbn', v: 0.44, in: 'b', w: '011', t: -12, n: hers },
        { i: 'fid', v: 0.47, in: 'b', w: '011', n: hers },
        { i: 'bel', v: 0.21, in: 'b', w: '010', n: hers },
        { i: 'pip', v: 0.24, in: 'b', o: 48, p: 'x-------' },
        { i: 'pip', v: 0.26, in: 'b', o: 24, p: '1-------' },
        { i: 'tre', v: 0.13, in: 'b', w: '101', o: 72, p: '1-------|3-------' },
        { i: 'spi', v: 0.5, in: 'b', o: 36, p: '1.1.121.|1.1.131.' },
        { i: 'tub', v: 0.44, in: 'b', o: 36, p: '1---1-3-' },
        { i: 'tim', v: 0.6, in: 'b', o: 43, p: '1...1...|1...1.33' },
        { i: 'hit', v: 0.65, in: 'b', d: 'K...K...|K...K.k.' },
        { i: 'hit', v: 0.34, in: 'b', d: 'C.......|........|........|........' },
        { i: 'hit', v: 0.4, in: 'b', d: '..T...T.|..T..TTT' },
      ],
    },
  };
})();
// The music of each place: act, then which version of the act
const PLACETUNE = [['shallows', 'kelp'], ['wreck', 'bones'], ['trench']];

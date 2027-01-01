// Made by dev/music/samples.py. Instrument: [pitch, where it starts in snd/<id>.mp3, seconds, where its loop starts]
const NOTES={
fid:[[54.96,0.15,2.55,1.071],[59.86,2.84,2.55,1.071],[64.04,5.53,2.55,1.071],[67.04,8.22,2.55,1.071],[69.14,10.91,2.55,1.071],[71.96,13.6,2.55,1.071],[76.26,16.29,2.55,1.071],[78.98,18.98,2.55,1.071],[80.94,21.67,2.55,1.071]],
har:[[55.02,0.15,2.15,0.903],[60.02,2.44,2.15,0.903],[63.98,4.73,2.15,0.903],[67.0,7.02,2.15,0.903],[72.0,9.31,2.15,0.903],[76.0,11.6,2.15,0.903],[79.0,13.89,2.15,0.903],[84.0,16.18,2.15,0.903]],
org:[[39.98,0.15,2.35,0.987],[43.98,2.64,2.35,0.987],[47.98,5.13,2.35,0.987],[52.0,7.62,2.35,0.987],[56.0,10.11,2.35,0.987],[59.98,12.6,2.35,0.987],[64.0,15.09,2.35,0.987],[68.0,17.58,2.35,0.987],[71.98,20.07,2.35,0.987]],
pip:[[24.02,0.15,2.75,1.155],[30.04,3.04,2.75,1.155],[36.04,5.93,2.75,1.155],[42.1,8.82,2.75,1.155],[47.98,11.71,2.75,1.155],[54.0,14.6,2.75,1.155],[60.0,17.49,2.75,1.155]],
rec:[[53.02,0.15,2.55,1.071],[57.02,2.84,2.55,1.071],[60.02,5.53,2.55,1.071],[64.0,8.22,2.55,1.071],[66.96,10.91,2.55,1.071],[71.02,13.6,2.55,1.071],[74.06,16.29,2.55,1.071]],
cel:[[35.96,0.15,3.15,1.323],[40.0,3.44,3.15,1.323],[42.96,6.73,3.15,1.323],[47.02,10.02,3.15,1.323],[50.06,13.31,3.15,1.323],[53.0,16.6,3.15,1.323],[57.02,19.89,3.15,1.323],[60.0,23.18,3.15,1.323],[63.92,26.47,3.15,1.323],[67.0,29.76,3.15,1.323]],
spi:[[36.08,0.15,0.7],[40.04,0.94,0.7],[43.0,1.73,0.7],[47.14,2.52,0.7],[50.04,3.31,0.7],[53.04,4.1,0.7],[57.0,4.89,0.7],[60.22,5.68,0.7],[64.0,6.47,0.7],[67.16,7.26,0.7]],
bas:[[30.96,0.15,3.35,1.407],[36.0,3.64,3.35,1.407],[40.0,7.13,3.35,1.407],[45.0,10.62,3.35,1.407],[52.0,14.11,3.35,1.407]],
piz:[[28.1,0.15,1.3],[30.92,1.54,0.96109],[36.18,2.59109,1.3],[39.92,3.98109,1.3],[45.16,5.37109,1.3],[52.02,6.76109,1.3]],
tre:[[56.96,0.15,2.75,1.155],[62.02,3.04,2.75,1.155],[68.96,5.93,2.75,1.155],[76.02,8.82,2.75,1.155],[83.0,11.71,2.75,1.155]],
tub:[[33.96,0.15,1.75,0.735],[39.0,2.04,1.75,0.735],[46.0,3.93,1.75,0.735],[49.94,5.82,1.75,0.735],[52.94,7.71,1.75,0.735]],
tbn:[[41.0,0.15,1.85,0.777],[46.0,2.14,1.85,0.777],[50.0,4.13,1.85,0.777],[53.0,6.12,1.85,0.777],[60.0,8.11,1.85,0.777],[65.0,10.1,1.85,0.777]],
hrn:[[35.96,0.15,2.15,0.903],[42.96,2.44,2.15,0.903],[46.0,4.73,2.15,0.903],[50.0,7.02,2.15,0.903],[52.96,9.31,2.15,0.903],[56.96,11.6,2.15,0.903],[59.98,13.89,2.15,0.903]],
str:[[50.02,0.15,1.5],[54.96,1.74,1.5],[59.0,3.33,1.5],[64.0,4.92,1.5],[68.98,6.51,1.5],[73.98,8.1,1.5],[78.0,9.69,1.5]],
hrp:[[36.08,0.15,2.4],[42.04,2.64,2.4],[48.02,5.13,2.4],[54.0,7.62,2.4],[60.0,10.11,2.4],[66.1,12.6,2.4],[72.0,15.09,2.4],[78.0,17.58,2.4]],
bel:[[60.04,0.15,4.5],[62.02,4.74,4.5],[66.04,9.33,4.5],[70.1,13.92,4.5],[72.06,18.51,4.5]],
gls:[[75.3,0.15,3.55,1.491],[77.86,3.84,3.55,1.491],[82.54,7.53,3.55,1.491],[86.06,11.22,3.55,1.491]],
bal:[[61.16,0.15,0.8],[65.12,1.04,0.8],[71.88,1.93,0.8],[77.02,2.82,0.8],[83.98,3.71,0.8]],
tim:[[41.5,0.15,1.8],[46.84,2.04,1.8],[49.49,3.93,1.8],[52.43,5.82,1.8],[54.55,7.71,1.8]],
hit:[["K",0.15,1.6],["k",1.84,1.2],["F",3.13,0.9],["f",4.12,0.4],["h",4.61,0.6],["t",5.3,0.4],["c",5.79,0.5],["s",6.38,0.5],["S",6.97,0.7],["T",7.76,1.0],["L",8.85,0.7],["l",9.64,0.6],["A",10.33,1.3],["a",11.72,0.9],["R",12.71,1.4],["C",14.2,2.8],["W",17.09,3.0],["G",20.18,5.0],["g",25.27,4.5],["B",29.86,3.5]]};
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
// AU: all sound. Effects are made here with Web Audio, no files. Music is the band in src/music, playing recorded notes from snd/.
// AU.sfx(name, power), AU.music(id, mood), AU.build(ctx) for offline checks.
const AU = (() => {
  let B = null,
    want = { id: '', mood: 'c' },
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
  /* ---------- music: the band in src/music plays it ---------- */
  const LEVEL = 0.62;
  let M = null,
    until = 0, // after a boss's closing hit, silence until then
    cur = '';
  function pump() {
    if (!B || B.c.state !== 'running') return;
    const t = B.c.currentTime,
      on = set.music && want.id;
    if (cur !== !!set.music + '') {
      cur = !!set.music + '';
      B.m.gain.cancelScheduledValues(t);
      B.m.gain.setTargetAtTime(set.music ? LEVEL : 0, t, 0.15);
    }
    if (t < until) return;
    if (!on) {
      M.stop(want.cut || 0.4);
      return;
    }
    M.play(want.id, want.mood);
    if (want.next) {
      M.ahead(want.next);
      want.next = null;
    }
    M.pump(low);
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
      M = band(B);
      cur = '';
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
        if (DUCK[name] && set.music) {
          B.m.gain.setTargetAtTime(LEVEL * 0.3, t, 0.03);
          B.m.gain.setTargetAtTime(LEVEL, t + 0.55, 0.35);
        }
      } catch {}
    },
    // id from TUNES and a mood: c calm, f fight, e elite, b boss. next: [[id, mood]] worth fetching now. music('') is silence
    music(id, mood = 'c', next = null) {
      want = { id, mood, next };
    },
    // silence at once, for a boss about to walk in
    hush() {
      want = { id: '', mood: 'c', cut: 0.12 };
      if (M) M.stop(0.12);
    },
    // the closing hit of a boss fight
    finish() {
      if (!M || !set.music || B.c.state !== 'running') return;
      until = B.c.currentTime + M.finish();
      want = { id: '', mood: 'c' };
    },
    get finishing() {
      return !!B && B.c.currentTime < until;
    },
    low(v) {
      low = v;
    },
    set(o) {
      set = { sound: o.sound, music: o.music };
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
    get band() {
      return M;
    },
  };
})();

"""Makes ../../snd/*.mp3 and ../src/music/01-notes.js: one file per instrument, a few recorded notes each.
Every recording is public domain (CC0): github.com/sgossner/VSCO-2-CE and github.com/sgossner/VCSL.
  python3 samples.py          all of them      python3 samples.py fid har     just these
Originals are kept in raw/ (not in the repository). Needs numpy, scipy and ffmpeg."""
import json, pathlib, re, subprocess, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly

HERE = pathlib.Path(__file__).parent; RAW = HERE / 'raw'; OUT = HERE / '../../snd'; R = 32000
S, M, E, F = 'Idiophones/Struck Idiophones/', 'Membranophones/Struck Membranophones/', 'Aerophones/Edge-blown Aerophones/', 'Aerophones/Free Aerophones/'
N = {n: i for i, n in enumerate('C C# D D# E F F# G G# A A# B'.split())}
# id: (library, name with {} for the note, the recorded notes, seconds, loops)
TONES = {
 'fid': ('VSCO-2-CE', 'Strings/Solo Violin/Arco Vib/LLVln_ArcoVib_{}_f.wav', 'G3 C4 E4 G4 A4 C5 E5 G5 A5', 2.6, 1),
 'har': ('VCSL', F + 'Harmonica-Hohner-Super64/Sustains/Normal/Hohner-Super64_Normal _{}.wav', 'G2 C3 E3 G3 C4 E4 G4 C5', 2.2, 1),
 'org': ('VCSL', E + "Renaissance Organ/8'/RenOrgan_8foot_Room_{}_rr1.wav", 'E1 G#1 C2 E2 G#2 C3 E3 G#3 C4', 2.4, 1),
 'pip': ('VCSL', E + 'Pipe Organ/Loud/Rode_Man3Open_{}.wav', 'C1 F#1 C2 F#2 C3 F#3 C4', 2.8, 1),
 'rec': ('VCSL', E + 'Baroque Bass Recorder/SusVib/BassRecorder_SusVib_{}_rr1_Main.wav', 'F2 A2 C3 E3 G3 B3 D4', 2.6, 1),
 'cel': ('VSCO-2-CE', 'Strings/Cello Section/susvib/susvib_{}_v1_1.wav', 'C1 E1 G1 B1 D2 F2 A2 C3 E3 G3', 3.2, 1),
 'spi': ('VSCO-2-CE', 'Strings/Cello Section/spic/spic_{}_v2_RR1.wav', 'C1 E1 G1 B1 D2 F2 A2 C3 E3 G3', .7, 0),
 'bas': ('VSCO-2-CE', 'Strings/Solo Contrabass/SusVib/BKCtbss_SusVib_{}_v1_rr1.wav', 'G0 C1 E1 A1 E2', 3.4, 1),
 'piz': ('VSCO-2-CE', 'Strings/Solo Contrabass/Pizz/BKCtbss_Pizz_{}_v1_rr1.wav', 'E0 G0 C1 E1 A1 E2', 1.3, 0),
 'tre': ('VSCO-2-CE', 'Strings/Violin Section/Trem/VlnEns_Trem_{}_v1.wav', 'A2 D3 A3 E4 B4', 2.8, 1),
 'tub': ('VSCO-2-CE', 'Brass/Tuba/sus/Tuba3_sus_{}_v2_rr1_Mid.wav', 'A#0 D#1 A#1 D2 F2', 1.8, 1),
 'tbn': ('VSCO-2-CE', 'Brass/Tenor Trombone/sus/tenortbn_sus_{}_v3_1.wav', 'F1 A#1 D2 F2 C3 F3', 1.9, 1),
 'hrn': ('VSCO-2-CE', 'Brass/F Horn/sus/MOHorn_sus_{}_v3_1.wav', 'C1 G1 A#1 D2 F2 A2 C3', 2.2, 1),
 'str': ('VCSL', 'Chordophones/Composite Chordophones/Strumstick/Finger/Strumstick_Finger_Str{}_vl2_rr1.wav', '1_Main_D2 1_Main_G2 2_Main_B2 3_Main_E3 3_Main_A3 3_Main_D4 3_Main_F#4', 1.5, 0),
 'hrp': ('VCSL', 'Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_{}_v2_RR1.wav', 'C1 F#1 C2 F#2 C3 F#3 C4 F#4', 2.4, 0),
 'bel': ('VCSL', S + 'Tubular Bells 1/chimes_{}_rr1.wav', 'A#3_ff C3_f D3_ff F#3_fff C4_p', 4.5, 0),
 'gls': ('VCSL', 'Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow/{}_Main.wav', 'glass1_D#4_Slow_1 glass2_F#4_Slow_1 glass3_A#4_Slow_1 glass4_D5_Slow_2', 3.6, 1),
 'bal': ('VCSL', S + 'Balafon/Hard Mallet/EthnicXylo_hardM_{}_vl2_rr1_Mid.wav', 'C#3 F3 C4 F4 C5', .8, 0),
 'tim': ('VCSL', M + 'Timpani 1/Hit/Timpani{}_Sum.wav', '1_Hit_v3_rr3 3_Hit_v3_rr1 4_Hit_v3_rr1 2_Hit_v3_rr1 5_Hit_v3_rr1', 1.8, 0),
}
# hits: letter in the score -> recording, seconds
HITS = {
 'K': (M + 'Bass Drum 1/BDrumNew_hit_v5_rr1_Sum.wav', 1.6), 'k': (M + 'Bass Drum 1/BDrumNew_hit_v2_rr1_Sum.wav', 1.2),
 'F': (M + 'Frame Drum/HDrumL_Hit_v3_rr1_Sum.wav', .9), 'f': (M + 'Frame Drum/HDrumL_HitMuted_v2_rr1_Sum.wav', .4), 'h': (M + 'Frame Drum/HDrumS_Hit_v2_rr1_Sum.wav', .6),
 't': (S + 'Tambourine 1/Tamb1_Hit_v1_rr1_Mid.wav', .4), 'c': (S + 'Claps/Clap_rr1.wav', .5),
 's': (M + 'Snare Drum, Rope Tension/Low/RopeSnare_low_sn_Main_vl1_rr1.wav', .5), 'S': (M + 'Snare Drum, Rope Tension/Low/RopeSnare_low_sn_Main_vl3_rr1.wav', .7),
 'T': (M + 'Tom 1/Mallet/TomH_HitM_v3_rr1_Mid.wav', 1), 'L': (S + 'Slit Drum/LogDrumLo_MedM_v2_rr1_Sum.wav', .7), 'l': (S + 'Slit Drum/LogDrumHi_MedM_v2_rr1_Sum.wav', .6),
 'A': (S + 'Anvil/Anvil_Hit1_v3_rr1_Mid.wav', 1.3), 'a': (S + 'Anvil/Anvil_Hit2_v1_rr1_Mid.wav', .9), 'R': (S + 'Ratchet/Ratchet1_Slow_rr1_Mid.wav', 1.4),
 'C': (S + 'Clash Cymbals 1/cymbal_crash1_ff2.wav', 2.8), 'W': (S + 'Suspended Cymbal 1/susCymb1_cresc_2s.wav', 3), 'G': (S + 'Gong 1/gong_f.wav', 5), 'g': (S + 'Gong 1/gong_p.wav', 4.5),
 'B': (S + 'Suspended Cymbal 1/susCymb1_bow_13.wav', 3.5),
}

def fetch(lib, name):
    f = RAW / lib / name
    if not f.exists():
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_bytes(urllib.request.urlopen(f'https://raw.githubusercontent.com/sgossner/{lib}/master/{urllib.parse.quote(name)}', timeout=90).read())
    return f

def read(f):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True)
    x = np.frombuffer(p.stdout, np.float32).astype(float); x -= x.mean()
    a = np.abs(x); i = int(np.argmax(a > a.max() * .03)); return x[max(0, i - 120):]

def pitch(x, near):
    """The true pitch near the written one, as a midi number with cents, so a note can be played in tune or a little out of it."""
    n = 1 << 17; a = int(.15 * R); w = x[a:a + int(1.2 * R)]; w = w * np.hanning(len(w)); s = np.abs(np.fft.rfft(w, n)); hz = R / n
    best = (-1, 0)
    for m in np.arange(near - 1.2, near + 1.21, .02):
        f = 440 * 2 ** ((m - 69) / 12)
        if f < 28 or f > 4000: continue
        e = 0
        for h in range(1, 9):
            j = int(f * h / hz + .5)
            if j + 1 < len(s): e += np.log1p(200 * s[j] / s.max()) / h ** .35
            j = int(f * (h - .5) / hz + .5); e -= .62 * np.log1p(200 * s[j:j + 1].max() / s.max()) / h ** .35 if j < len(s) else 0
        if e > best[0]: best = (e, m)
    return round(float(best[1]), 2)

def peak(x):
    """A kettledrum's note. Its second tone, a fifth up, is often the louder one, so look below the loudest for a partner."""
    n = 1 << 17; w = x[int(.1 * R):int(1.1 * R)]; s = np.abs(np.fft.rfft(w * np.hanning(len(w)), n)); at = lambda lo, hi: (lambda a, b: a + int(np.argmax(s[a:b])))(int(lo * n / R), int(hi * n / R))
    j = at(65, 320); f = j * R / n; k = at(f / 1.53, f / 1.44)
    if s[k] > s[j] * .25: f = k * R / n
    return round(float(69 + 12 * np.log2(f / 440)), 2)

def rms(x): return float(np.sqrt(np.mean(x ** 2)) + 1e-9)

def shape(x, sec, loop):
    L = int(sec * R); x = x[:L].copy()
    if loop and len(x) >= int(1.2 * R):
        L = len(x) - int(.05 * R); x = x[:L]; c = int(.35 * R); a = max(c + 200, int(.42 * L))
        u = np.linspace(0, np.pi / 2, c); x[L - c:] = x[L - c:] * np.cos(u) + x[a - c:a] * np.sin(u); lp = (a / R, L / R)
    else: n = min(len(x), int(.25 * R), len(x) // 2); x[-n:] *= np.linspace(1, 0, n) ** 2; lp = None
    x[:60] *= np.linspace(0, 1, 60)
    return x, lp

def pack(name, notes):
    """A click at the very start marks time zero, because browsers disagree about the silence mp3 adds."""
    gap = np.zeros(int(.09 * R)); mark = np.zeros(int(.2 * R)); mark[int(.05 * R):int(.05 * R) + 24] = .95
    out, at, t = [mark], [], len(mark)
    for m, x, lp in notes:
        # a looped note runs on a little past its loop, so the seam is never at the edge
        tail = x[int(lp[0] * R):int(lp[0] * R) + 1600] if lp else x[:0]
        at.append([m, round(t / R - .05, 5), round(len(x) / R, 5)] + ([round(lp[0], 5)] if lp else [])); out += [x, tail, gap]; t += len(x) + len(tail) + len(gap)
    y = np.concatenate(out); OUT.mkdir(exist_ok=True); w = RAW / f'{name}.wav'; wavfile.write(w, R, (np.clip(y, -1, 1) * 32767).astype(np.int16))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(w), '-ac', '1', '-b:a', '64k', '-map_metadata', '-1', str(OUT / f'{name}.mp3')], check=True)
    return at

def tone(k):
    lib, pat, ns, sec, loop = TONES[k]; notes = []
    for n in ns.split():
        x = read(fetch(lib, pat.format(n))); m = re.search(r'([A-G]#?)(\d)', n)
        near = N[m[1]] + 12 * (int(m[2]) + (1 if k in ('pip', 'fid') else 2)) if m else 0  # these libraries write most notes an octave low
        x, lp = shape(x, sec, loop); p = pitch(x, near) if near else peak(x); g = .16 / rms(x[:int(.8 * R)]) if loop else .8 / np.abs(x).max()
        notes.append((p, x * min(g, .93 / np.abs(x).max()), lp)); print(k, n, 'name', near, 'real', p, 'sec', round(len(x) / R, 2), 'loop' if lp else '')
    return pack(k, sorted(notes, key=lambda q: q[0]))

def main(only):
    f = HERE / 'notes.json'; idx = json.loads(f.read_text()) if f.exists() else {}
    jobs = [(t[0], t[1].format(n)) for k, t in TONES.items() if not only or k in only for n in t[2].split()] + [('VCSL', h[0]) for h in HITS.values()]
    with ThreadPoolExecutor(12) as p: list(p.map(lambda j: fetch(*j), jobs))
    for k in TONES:
        if not only or k in only: idx[k] = tone(k)
    if not only or 'hit' in only:
        idx['hit'] = pack('hit', [(c, (lambda x: x * .85 / np.abs(x).max())(shape(read(fetch('VCSL', f)), s, 0)[0]), None) for c, (f, s) in HITS.items()])
    f.write_text(json.dumps(idx)); js = HERE / '../src/music/01-notes.js'; js.parent.mkdir(exist_ok=True)
    js.write_text('// Made by dev/music/samples.py. Instrument: [pitch, where it starts in snd/<id>.mp3, seconds, where its loop starts]\nconst NOTES={\n' + ',\n'.join(f'{k}:' + json.dumps(v, separators=(',', ':')) for k, v in idx.items()) + '};\n')

if __name__ == '__main__': main(sys.argv[1:])

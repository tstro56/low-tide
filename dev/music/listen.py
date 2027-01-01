"""Plays the music without speakers and measures it: loudness, loudest point, and how well the notes fit the chords.
  python3 music/listen.py                 every piece        python3 music/listen.py thirst:b wreck:f   just these
Sound files go to shots/music/ so a person can listen."""
import asyncio, base64, pathlib, re, subprocess, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / 'test'))
from lt import *
import numpy as np
OUT = SHOTS / 'music'
ONE = """async ([id,mood,sec])=>{const c=new OfflineAudioContext(2,44100*sec,44100),b=AU.build(c),M=band(b);b.m.gain.value=.62;
 const S=M.score(id,mood),x={id,mood,S,out:M.startGain(1),bar:0,pass:0,t:.1};await Promise.all([...S.need,...M.TUTTI].map(M.load));
 const miss=S.need.filter(i=>!M.bufs[i]);if(mood==='b'){M.slam(x.out,x.t,id);x.t+=.9}
 while(x.t<sec-4)M.bar(x,false);if(mood==='b'){const o=M.startGain(1);M.slam(o,x.t,id,true)}
 const r=await c.startRendering(),L=r.getChannelData(0),R=r.getChannelData(1),o=new Int16Array(L.length*2);for(let i=0;i<L.length;i++){o[2*i]=Math.max(-1,Math.min(1,L[i]))*32767;o[2*i+1]=Math.max(-1,Math.min(1,R[i]))*32767}
 const u=new Uint8Array(o.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return{miss,pcm:btoa(s),loop:S.bars*S.T.bar*60/S.T.bpm[mood]}}"""
async def main(only):
    OUT.mkdir(parents=True, exist_ok=True)
    with Server() as s:
        async with async_playwright() as p:
            b = await p.chromium.launch(); g = await Game.open(b, s.url)
            every = await g.js("Object.entries(TUNES).flatMap(([k,t])=>Object.keys(t.bpm).map(m=>k+':'+m))")
            for w in only or every:
                k, m = w.split(':'); r = await g.p.evaluate(ONE, [k, m, 60]); f = OUT / f'{k}-{m}.wav'
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', '44100', '-ac', '2', '-i', '-', str(f)], input=base64.b64decode(r['pcm']), check=True)
                e = subprocess.run(['ffmpeg', '-i', str(f), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
                q = lambda x: re.findall(x + r':\s+(-?[\d.]+)', e)[-1]
                print(f"{w:13} loop {r['loop']:5.1f}s  loudness {q('I')} LUFS  range {q('LRA')}  peak {q('Peak')} dB", 'MISSING ' + ' '.join(r['miss']) if r['miss'] else '')
            print('problems:', g.errs or 'none'); await b.close()
asyncio.run(main(sys.argv[1:]))

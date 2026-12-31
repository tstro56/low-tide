# Where things are. Raw renders live in art/raw (not in git); anything missing there is rendered when it is first needed.
import os, subprocess, sys
ART = os.path.dirname(os.path.abspath(__file__)); RAW = ART + '/raw/'; IMG = os.path.abspath(ART + '/../../img') + '/'; ROOT = os.path.abspath(ART + '/../..') + '/'
os.makedirs(RAW, exist_ok=True)
def need(s):
    if not all(os.path.exists(f'{RAW}g{s}_{m}.png') for m in range(4)): print('rendering scene', s); subprocess.run([sys.executable, ART + '/render.py', '1', str(s)], check=True)

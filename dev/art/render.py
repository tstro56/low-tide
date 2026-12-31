# Renders scenes of render.html to raw/: python3 render.py <scale> <scene,scene> [passes]
# scale 0.4 is quick for trying a shape out, 1 is final. Passes: 0 shape, 1 light and material, 2 shine and depth, 3 line directions.
import sys, base64
from playwright.sync_api import sync_playwright
from paths import ART, RAW
k = float(sys.argv[1]); want = [int(x) for x in sys.argv[2].split(',')]; modes = [int(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else range(4)
SIZE = {0: (900, 1200), 1: (1200, 1000), 2: (1600, 1000), 10: (900, 1260), 11: (900, 1260), 50: (1000, 1000), 51: (1000, 1000), 52: (1000, 1000), 53: (1000, 1000), 54: (1000, 1000), 55: (1000, 1000), 56: (1000, 1000), 57: (1000, 1000), 58: (800, 1066), 59: (1100, 1150), 60: (1600, 1000), 61: (1600, 1000), 62: (1600, 1000), 63: (1600, 1000), 64: (1600, 1000), 70: (1000, 1100), 150: (1000, 1100), 151: (1000, 1100), 152: (1000, 1100), 153: (1000, 1100), 160: (420, 420), 161: (420, 420), 162: (420, 420), 163: (420, 420), 164: (420, 420), 165: (420, 420), 166: (420, 420), 167: (420, 420), 168: (420, 420), 169: (420, 420), 170: (420, 420), 171: (420, 420), 180: (900, 1150), 181: (800, 1066), 182: (900, 1150), 183: (1000, 1100), 190: (1000, 1000), 191: (1000, 1000), 192: (1000, 1000), 193: (1000, 1000), 194: (1000, 1000), 195: (1000, 1000), 196: (1000, 1000), 270: (1000, 1000), 271: (1000, 1000), 272: (1000, 1000), 273: (1000, 1000), 274: (1000, 1000), 275: (1100, 1100), 276: (1000, 1150), 277: (1000, 1000), 278: (1000, 1000), 279: (1000, 1000), 280: (1000, 1000), 281: (1000, 1150), 282: (1100, 1200), 290: (1700, 1400), 291: (1200, 1600), 292: (1200, 1600), 300: (1000, 1200), 301: (1000, 1250), 302: (420, 420)}  # everything else is a card picture, 900 by 760
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page(); pg.set_default_timeout(600000)
    pg.goto('file://' + ART + '/render.html')
    for s in want:
        for m in modes:
            w, h = [int(x * k) for x in SIZE.get(s, (900, 760))]
            d = pg.evaluate(f'render({s},{m},{w},{h})'); open(f'{RAW}g{s}_{m}.png', 'wb').write(base64.b64decode(d.split(',')[1]))
    b.close()

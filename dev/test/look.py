"""Pictures of the game, phone next to desktop, in dev/shots/look.png.
  python3 test/look.py title
  python3 test/look.py pick:debt
  python3 test/look.py fight:debt:b_tab,b_double,b_coat:crab,gull ["C.owe=20;C.due=2;sync()"]
  python3 test/look.py "js:newRun('salt',5);G.map=genMap();G.screen='map'"
Several at once: put each in quotes, separated by spaces. A last piece starting with then: runs in all of them."""
import asyncio, os, sys
from PIL import Image
from lt import *

LANDSCAPE = os.environ.get('LAND')  # LAND=1: a phone on its side, big and small

async def main(wants, then):
    SHOTS.mkdir(exist_ok=True); H = 390 if LANDSCAPE else 760; tiles = []
    async with async_playwright() as pw:
        with Server() as s:
            b = await pw.chromium.launch()
            for w in wants:
                for size in ((LAND, LAND2) if LANDSCAPE else (PHONE, DESK)):
                    g = await Game.open(b, s.url, size, 1.5 if size is not DESK else 1); kind, _, rest = w.partition(':')
                    if kind == 'pick':
                        await g.js("localStorage.setItem('lowtide.wins','[{\"t\":1,\"char\":\"salt\",\"depth\":0}]')"); await g.p.reload(); await g.p.wait_for_timeout(400); await g.tap('[data-o=new]'); await g.tap(f'[data-o=w_{rest}]')
                    elif kind == 'fight':
                        who, deck, foes = rest.split(':'); await g.fight(who, deck.split(','), foes.split(','))
                    elif kind == 'js': await g.screen(rest, 700)
                    if LANDSCAPE and size is LAND: await g.js("()=>{document.documentElement.style.cssText='--sl:59px;--sr:59px'}"); await g.js('()=>dispatchEvent(new Event("resize"))')
                    if then: await g.js('()=>{' + then + '}'); await g.p.wait_for_timeout(900)
                    f = SHOTS / 'tile.png'; await g.p.wait_for_timeout(500); await g.p.screenshot(path=f); i = Image.open(f).convert('RGB'); tiles.append(i.resize((round(i.width * H / i.height), H)))
                    if g.errs: print(w, g.errs)
                    await g.ctx.close()
    row = [tiles[i:i + 2] for i in range(0, len(tiles), 2)]; W = max(sum(t.width for t in r) + 10 for r in row); o = Image.new('RGB', (W, (H + 10) * len(row)))
    for y, r in enumerate(row):
        x = 0
        for t in r: o.paste(t, (x, y * (H + 10))); x += t.width + 10
    o.save(SHOTS / 'look.png'); print(SHOTS / 'look.png')

a = sys.argv[1:]; t = [x[5:] for x in a if x.startswith('then:')]
if a: asyncio.run(main([x for x in a if not x.startswith('then:')], t[0] if t else ''))
else: print(__doc__)

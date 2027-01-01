"""Motion as a strip of pictures: python3 test/frames.py <who> <foes> "<js to run>" [count] [ms between]  ->  shots/frames.png"""
import asyncio, io, sys
from PIL import Image
from lt import *
async def main(who, foes, js, n=8, gap=70):
    SHOTS.mkdir(exist_ok=True); T = []
    async with async_playwright() as pw:
        with Server() as s:
            b = await pw.chromium.launch(); g = await Game.open(b, s.url, DESK); await g.fight(who, ['d_kick'] * 5, foes.split(',')); await g.js('()=>{' + js + '}')
            for _ in range(n): T.append(Image.open(io.BytesIO(await g.p.screenshot(type='jpeg', clip=dict(x=0, y=80, width=1280, height=420)))).resize((640, 210))); await g.p.wait_for_timeout(gap)
            print(g.errs)
    o = Image.new('RGB', (1280, 210 * ((n + 1) // 2)))
    for i, t in enumerate(T): o.paste(t, (i % 2 * 640, i // 2 * 210))
    o.save(SHOTS / 'frames.png')
a = sys.argv[1:]
asyncio.run(main(*a[:3], *map(int, a[3:])))

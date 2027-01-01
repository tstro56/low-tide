# Opens the built game in a real browser. Shared by browser.py (checks) and look.py (pictures).
import asyncio, functools, http.server, pathlib, tempfile, threading
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
SHOTS = ROOT / 'dev' / 'shots'
PHONE, SMALL, BIG, DESK = (395, 736), (375, 600), (430, 860), (1280, 800)
LAND, LAND2 = (852, 393), (667, 375)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def copyfile(self, a, b):
        try: super().copyfile(a, b)
        except (BrokenPipeError, ConnectionResetError): pass  # the page closed first


class Server:
    """Serves the site at /low-tide/, like GitHub does, on a free port."""
    def __enter__(self):
        self.dir = tempfile.TemporaryDirectory(); (pathlib.Path(self.dir.name) / 'low-tide').symlink_to(ROOT)
        self.s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=self.dir.name))
        threading.Thread(target=self.s.serve_forever, daemon=True).start()
        self.url = f'http://localhost:{self.s.server_port}/low-tide/'; return self
    def stop(self): self.s.shutdown(); self.s.server_close()
    def __exit__(self, *a):
        try: self.stop()
        except Exception: pass


class Game:
    """One player on one screen. g.errs collects page errors, missing files and requests to other sites."""
    @classmethod
    async def open(cls, b, url, size=PHONE, scale=1, init=None, workers='block', go=True):
        g = cls(); g.touch = size[0] < 700; g.url = url; g.errs = []
        g.ctx = await b.new_context(viewport={'width': size[0], 'height': size[1]}, has_touch=g.touch, is_mobile=g.touch, device_scale_factor=scale, service_workers=workers, permissions=['clipboard-read', 'clipboard-write'])
        g.p = p = await g.ctx.new_page(); p.set_default_timeout(25000)
        p.on('pageerror', lambda e: g.errs.append('error: ' + str(e)))
        p.on('response', lambda r: g.errs.append(f'{r.status} {r.url}') if r.status >= 400 else None)
        p.on('request', lambda r: g.errs.append('outside: ' + r.url) if not r.url.startswith(('http://localhost', 'data:', 'blob:')) else None)
        if init: await p.add_init_script(init)
        if go: await p.goto(url); await p.wait_for_timeout(350)
        return g
    async def tap(self, sel, ms=200):
        await (self.p.tap if self.touch else self.p.click)(sel); await self.p.wait_for_timeout(ms)
    async def js(self, code): return await self.p.evaluate(code)
    async def screen(self, code, ms=300):
        """Set the run up with code (G is ready), then show it through the game's own Continue button."""
        await self.js("()=>{localStorage.setItem('lowtide.taught',JSON.stringify(Object.keys(STATUS)));" + code + ";localStorage.setItem('lowtide.run',JSON.stringify(G))}")
        await self.p.reload(); await self.p.wait_for_timeout(300); await self.tap('[data-o=cont]', ms)
    async def fight(self, who, deck, foes, act=0, kind='fight', extra=''):
        await self.screen(f"newRun('{who}',9);G.act={act};G.map=genMap();G.kind='{kind}';G.enc={foes};G.deck={deck}.map(i=>make(i));G.screen='combat';{extra}", 1700)
    async def ready(self): await self.p.wait_for_function("!C||C.over||C.phase==='you'&&!document.querySelector('#et').disabled", timeout=20000)
    async def play(self, card):
        k = await self.js(f"C.hand.findIndex(c=>c.id==='{card}')+1"); assert k, f'{card} is not in the hand'
        await self.p.keyboard.press(str(k % 10)); await self.p.wait_for_timeout(120); await self.p.keyboard.press('Enter'); await self.p.wait_for_timeout(150); await self.ready(); await self.p.wait_for_timeout(120)
    async def end(self): await self.p.keyboard.press('e'); await self.p.wait_for_timeout(400); await self.ready(); await self.p.wait_for_timeout(150)

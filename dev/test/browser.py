"""Plays the built game in a real browser. Prints ok or FAIL for each check. Run one part with: python3 test/browser.py fits"""
import asyncio, json, sys, traceback
from lt import *

def check(name, got, want=True):
    print(f'ok {name}' if got == want else f'FAIL {name}: got {json.dumps(got)[:300]}, wanted {json.dumps(want)[:120]}', flush=True)

ALL_OPEN = "localStorage.lowtide_seed||(localStorage.lowtide_seed=1,localStorage.setItem('lowtide.unlock','[\"captain\",\"debtor\"]'))"

async def answer(g):
    """Whatever a panel asks, choose the first cards it accepts and confirm."""
    p = g.p
    for u in [await c.get_attribute('data-uid') for c in (await p.query_selector_all('#ov [data-pk]'))[:4]]:
        if await p.query_selector('#ov [data-x=ok]:not([disabled])'): break
        await p.click(f'#ov [data-uid="{u}"]')
    k = await p.query_selector('#ov [data-x=ok]:not([disabled])') or await p.query_selector('#ov [data-x], #ov [data-fk], #ov [data-fz]')
    if k: await k.click()
    await p.wait_for_timeout(60)

async def trouble(b, url):
    """v0.18: the relic screen, the second box, shortcuts, bets, what follows you, and the windows of the submarine."""
    for size in (SMALL, DESK, LAND):
        g = await Game.open(b, url, size); S = f' at {size[0]}px'; p = g.p
        fits = "document.documentElement.scrollWidth<=innerWidth"
        await g.screen("newRun('diver',5);G.map=genMap();G.chest={id:'lamp',open:false};G.screen='chest'"); await g.tap('[data-o=open]', 300)
        check('a new relic gets its own screen' + S, await g.js("[!!document.querySelector('.gt'),document.querySelector('#pan').textContent.includes(RELICS.lamp.d)," + fits + "]"), [True, True, True])
        await g.tap('[data-o=take]', 300); await g.js("()=>{G.chest.foul='xring';show()}"); await g.tap('[data-o=foul]', 300)
        check('a cursed one says what it costs' + S, await g.js("document.querySelector('#pan .price2').textContent.includes('Leech')"), True); await g.tap('[data-o=take]', 300); check('back to the chest' + S, await g.js("[G.relics.includes('xring'),!!document.querySelector('.box2')]"), [True, False])
        await g.screen("newRun('diver',5);G.map=genMap();G.screen='squeeze'"); await g.tap('.opt >> nth=0', 300); check('through the squeeze' + S, await g.js("[G.screen,G.hp<G.max]"), ['map', True])
        await g.screen("newRun('diver',5);G.map=genMap();G.screen='map'"); await g.tap('#bet'); check('a bet says what it costs' + S, await g.js("[G.bet,document.querySelector('.dd').textContent.includes('30 pearls')]"), [1, True])
        await g.fight('diver', ['d_brace'] * 6, ['crab'], extra="G.relics.push('xcup');G.follow={v:0,n:3};G.map=genMap();G.deck.forEach(c=>c.up=1);"); await p.wait_for_timeout(600); await g.end(); await p.wait_for_timeout(1500)
        check('it finds you' + S, await g.js("[C.en.map(e=>e.id).join(),document.querySelectorAll('#foes .foe').length]"), ['crab,stalk1', 2])
        check('no errors with trouble' + S, g.errs, []); await g.ctx.close()
    g = await Game.open(b, url, PHONE, init=ALL_OPEN); await g.tap('[data-o=new]', 400)
    await g.js("()=>{const w=document.querySelector('.wins');w.scrollTo({left:w.scrollWidth})}"); await g.p.wait_for_timeout(700)
    check('a swipe picks whoever is at the window', await g.js("[opt_who(),document.querySelector('.say h1').textContent]".replace('opt_who()', "JSON.parse(localStorage['lowtide.opt']).who")), ['debt', 'The Debtor']); await g.ctx.close()
async def rooms(b, url, who, size, count=3):
    """Every kind of screen on the way through a few rooms, by tapping what a player would tap."""
    g = await Game.open(b, url, size, init=ALL_OPEN); p = g.p; n = 0
    await g.tap('[data-o=new]'); await g.tap(f'[data-o=w_{who}]'); await g.tap('[data-o=dive]')
    for _ in range(900):
        s = await g.js("G?G.screen:'title'")
        if await g.js("document.documentElement.scrollWidth>innerWidth"): g.errs.append(f'sideways scroll on {s}'); break
        if await g.js("document.querySelector('#ov').classList.contains('on')"):
            await answer(g); continue
        if await p.query_selector('.gt'): await p.click('[data-o=take]'); await p.wait_for_timeout(120); continue
        if s == 'map':
            n += 1
            if n > count: break
            await g.js('G.hp=G.max'); await p.click('.nd.go', force=True); await p.wait_for_timeout(60)
            if await p.query_selector('#ndive'): await p.click('#ndive')
        elif s == 'combat':
            await p.wait_for_timeout(90)
            if await p.query_selector('#crew.pick'): await g.p.click('#keep', force=True); await p.wait_for_timeout(200); continue
            st = await g.js("C&&{over:C.over,off:document.querySelector('#et')?.disabled,k:C.hand.findIndex(canPlay)+1,t:C.turn}")
            if not st or st['over'] or st['off']: continue
            if st['t'] > 2: await g.js('C&&C.en.forEach(e=>e.hp=Math.min(e.hp,4))')
            if st['k']: await p.keyboard.press(str(st['k'] % 10)); await p.wait_for_timeout(60); await p.keyboard.press('Enter'); await p.wait_for_timeout(120)
            else: await p.click('#et'); await p.wait_for_timeout(250)
        elif s in ('dead', 'won'): break
        else:
            q = {'reward': ['[data-o=take]', '.cards [data-o^=c]', '[data-o=go]'], 'squeeze': ['.opt:not([disabled])'], 'hold': ['[data-o=push]' if n % 2 else '[data-o=leave]', '[data-o=leave]'], 'event': ['[data-o=go]'], 'shop': ['[data-o=go]'], 'current': ['[data-o=ride]'], 'rest': ['[data-o=up]:not([disabled])', '[data-o=heal]:not([disabled])', '[data-o=go]']}.get(s, []) + ['[data-o]:not([disabled])']
            for x in q:
                e = await p.query_selector(x)
                if e: await e.click(); break
            await p.wait_for_timeout(80)
    check(f'{who} plays {count} rooms at {size[0]}px', [n > count, g.errs[:4]], [True, []]); await g.ctx.close()

async def fits(b, url):
    """No card's words or name may spill out of the card, and one tap must choose a card."""
    for size in (PHONE, SMALL, BIG):
        g = await Game.open(b, url, size); await g.js("()=>{newRun('cap',5);G.map=genMap();G.kind='fight';G.enc=['crab'];startCombat();C.press=7}")
        over = await g.js("""()=>{const o=[],d=document.createElement('div');d.style.cssText='position:fixed;--cw:118px;width:118px;visibility:hidden';document.body.append(d);
          for(const id in CARDS)for(const up of[0,1,2]){let h;try{h=card({uid:-3,id,up},{tag:'div'})}catch{continue}d.innerHTML=h;const t=d.querySelector('.card > .tx'),n=d.querySelector('.nm');if(t.scrollWidth>t.clientWidth+1||t.scrollHeight>t.clientHeight+2)o.push(id+up);if(n.scrollWidth>n.clientWidth+1)o.push('name of '+id)}d.remove();return[...new Set(o)]}""") if await g.js("typeof card==='function'") else await words(g)
        check(f'card words fit at {size[0]}px', over, [])
        for i in range(3):
            await g.js("()=>{window.got=null;UI.pick('Choose a card',['k_full','k_gun','k_ship'].map(i=>make(i)),1).then(x=>window.got=x.map(c=>c.id))}")
            await g.tap(f'#ov .card >> nth={i}'); await g.tap('#ov [data-x=ok]'); check(f'one tap chooses card {i + 1} at {size[0]}px', await g.js('window.got'), [['k_full', 'k_gun', 'k_ship'][i]])
        await g.ctx.close()

async def words(g):
    # the drawing code keeps its names private, so ask it for the cards through the deck view
    return await g.js("""async()=>{const o=[];for(const c of Object.keys(CHARS)){G.char=c;for(const up of[0,1,2]){const ids=Object.keys(CARDS).filter(k=>CARDS[k].c===c||!CHARS[CARDS[k].c]);UI.pick('x',ids.map(id=>make(id,up)),2);
      for(const el of document.querySelectorAll('#ov .card')){const t=el.querySelector('.tx'),n=el.querySelector('.nm');if(t.scrollWidth>t.clientWidth+1||t.scrollHeight>t.clientHeight+2||n.scrollWidth>n.clientWidth+1||/NaN|undefined|null/.test(t.textContent))o.push(n.textContent)}}}return[...new Set(o)]}""")

ACCOUNT = """(()=>{const K='ACCT',all=()=>JSON.parse(sessionStorage.getItem(K)||'{}'),mode='%s';window.__writes=0;let first=true;
 const mk=(id,d)=>({id,exists:!!d,data:()=>Object.freeze({...d})});
 const col={get:async()=>{await new Promise(r=>setTimeout(r,250));if(mode==='cachefirst'&&first){first=false;return{docs:[],metadata:{fromCache:true}}}return{docs:Object.entries(all()).map(([i,d])=>mk(i,d)),metadata:{fromCache:false}}},
  doc:id=>({set:async d=>{window.__writes++;const a=all();a[id]=JSON.parse(JSON.stringify(d));sessionStorage.setItem(K,JSON.stringify(a))}})};
 window.claude={use:async n=>mode==='none'?null:n==='db'?{collection:p=>{if(p.split('/').length%%2!==1)throw new TypeError(p);return col}}:n==='user'?{id:async()=>'u_test'}:null};
 if(!sessionStorage.seeded){sessionStorage.seeded=1;const a=%s,l=%s;if(a)sessionStorage.setItem(K,JSON.stringify(a));for(const k in l||{})localStorage.setItem(k,JSON.stringify(l[k]))}})()"""

async def saving(b, url):
    """Progress in the player's Claude account: a wiped phone gets it back, and two copies join without losing anything."""
    async def page(mode='ok', acct=None, local=None, ms=900):
        g = await Game.open(b, url, init=ACCOUNT % (mode, json.dumps(acct), json.dumps(local))); await g.p.wait_for_timeout(ms); return g
    acct = "JSON.parse(sessionStorage.getItem('ACCT')||'{}')"; shut = "document.querySelector('[data-o=w_cap]').classList.contains('shut')"; first = "document.querySelector('nav').innerText.split('\\n')[0]"
    g = await page(acct={'unlock': {'v': '["captain"]', 't': 5}}); await g.tap('[data-o=new]'); check('a wiped phone gets the Captain back', await g.js(shut), False)
    await g.tap('[data-o=w_cap]'); await g.tap('[data-o=dive]'); await g.tap('.opt >> nth=0', 1500)
    for _ in range(12):
        if await g.js("G.screen==='map'"): break
        if await g.js("document.querySelector('#ov').classList.contains('on')"): await answer(g)
        else: await g.p.wait_for_timeout(150)
    await g.p.wait_for_timeout(1500)
    await g.js('localStorage.clear()'); await g.p.reload(); await g.p.wait_for_timeout(1300); check('a wiped phone gets the run back', await g.js(first), 'Continue')
    prog = {'sal': 30, 'lvl': 4, 'feats': ['a'], 'losses': 2}
    g = await page(local={'lowtide.prog': prog, 'lowtide.unlock': ['captain']}, ms=2200); a = await g.js(acct); check('progress on the phone is copied to the account', [json.loads(a['prog']['v']), a['unlock']['v']], [prog, '["captain"]'])
    g = await page(acct={'prog': {'v': '{"sal":5,"lvl":6,"feats":["b"],"losses":1}', 't': 1}, 'own': {'v': '["x"]', 't': 1}}, local={'lowtide.prog': prog, 'lowtide.own': ['y']}, ms=2200); a = await g.js(acct); v = json.loads(a['prog']['v']); check('two copies join', [v['lvl'], sorted(v['feats']), sorted(json.loads(a['own']['v']))], [6, ['a', 'b'], ['x', 'y']])
    g = await page('cachefirst', acct={'unlock': {'v': '["captain"]', 't': 5}}, local={'lowtide.unlock': ['z']}, ms=600); w = await g.js('__writes'); await g.p.wait_for_timeout(2600); a = await g.js(acct); check('nothing is written before the real answer', [w, sorted(json.loads(a['unlock']['v']))], [0, ['captain', 'z']])
    g = await page('none'); check('works with no account', [await g.js(first), g.errs], ['Dive', []])
    g = await page('none', local={'lowtide.log': [{'t': 9, 'c': 'debt', 'act': 0, 'floor': 3, 'won': False, 'k': 1, 'rel': [], 'deck': []}]}); await g.tap('[data-o=new]'); check('having dived as someone keeps them open', await g.js("[...document.querySelectorAll('.pw')].map(x=>x.classList.contains('shut'))"), [False, False, True, False])

async def moving(b, url):
    a = await Game.open(b, url); await a.js("""()=>{newRun('cap',5);G.map=genMap();G.screen='map';G.deck.push(make('k_ship'));localStorage.setItem('lowtide.run',JSON.stringify(G));localStorage.setItem('lowtide.unlock','["captain"]')}"""); await a.p.reload(); await a.p.wait_for_timeout(300)
    await a.tap('[data-o=menu]'); await a.tap('[data-x=move]', 400); await a.tap('[data-x=mvcopy]'); code = await a.js('navigator.clipboard.readText()')
    q = await Game.open(b, url); await q.tap('[data-o=menu]'); await q.tap('[data-x=move]'); await q.p.fill('#mvt', 'LT1.nope'); await q.tap('[data-x=mvload]'); check('a bad save code is refused', 'did not work' in await q.p.inner_text('#mvs'))
    await q.p.fill('#mvt', code[:60] + '\n' + code[60:]); await q.tap('[data-x=mvload]', 500); await q.tap('[data-o=cont]', 400); check('a save code moves the run', [await q.js("[G.char,G.screen,G.deck.length,UI.open('captain')]"), q.errs], [['cap', 'map', 11, True], []])

async def fights(b, url):
    g = await Game.open(b, url); D = '[C.owe,C.due,C.energy]'
    await g.fight('debt', ['b_tab', 'b_double', 'b_coat', 'b_notme', 'b_card'], ['crab', 'crab'], extra='G.hp=G.max=300')
    await g.play('b_tab'); await g.play('b_double'); check('borrowing', await g.js(D), [15, 5, 4]); await g.tap('#repay', 700); check('repay button', await g.js(D), [8, 5, 3]); await g.tap('#un', 300); check('undo', await g.js(D), [15, 5, 4])
    await g.js("()=>{C.due=1;C.p.block=99}"); await g.end(); check('the Collector takes it through Block', await g.js('[G.hp,C.owe]'), [285, 0])
    await g.fight('diver', ['d_bear', 'd_blow', 'd_kick', 'd_brace', 'd_kick'], ['crab']); await g.play('d_bear'); check('Pressure shows', await g.js("document.querySelector('#gauge b').textContent.startsWith(C.press+'/')"))
    await g.fight('salt', ['s_turn', 's_hook', 's_shawl', 's_rub', 's_hook'], ['gull', 'jelly']); t = await g.js('C.tide'); await g.play('s_turn'); check('the tide turns', await g.js('C.tide') != t)
    await g.fight('cap', ['k_muster', 'k_pipe', 'k_plank', 'k_coat', 'k_cut'], ['crab']); await g.play('k_muster'); check('a ghost comes aboard', await g.js("document.querySelectorAll('#crew .gh').length"), 1)
    await g.p.locator('.foe .pic').tap(); await g.p.wait_for_timeout(300); check('tapping a foe explains it', await g.js("getComputedStyle(document.querySelector('#tip')).display"), 'block'); await g.p.tap('#tip p'); await g.p.wait_for_timeout(250); check('tapping the box closes it', await g.js("getComputedStyle(document.querySelector('#tip')).display"), 'none')
    pics = "[...document.querySelectorAll('.foe:not(.flee)')].map(b=>b.dataset.p)"
    await g.fight('diver', ['d_kick'] * 5, ['hermit']); await g.js('()=>{C.en[0].hp=Math.ceil(C.en[0].max/2)+2}'); await g.play('d_kick'); check('the teapot breaks on screen', await g.js(pics), ['hermit2'])
    await g.fight('diver', ['d_kick'] * 5, ['gent']); await g.js('()=>{C.en[0].hp=3}'); await g.play('d_kick'); check('three rats on screen', await g.js(pics), ['rat'] * 3); await g.play('d_kick'); check('and you can hit them', await g.js('C.en.filter(e=>e.hp<e.max).length'), 1)
    await g.tap('#un', 400); await g.tap('#un', 400) if await g.p.query_selector('#un:not([disabled])') else None; check('undo matches the screen', await g.js(pics + ".join()===C.en.map(e=>e.id).join()"))
    await g.fight('diver', ['d_kick'] * 5, ['pearl', 'eyes']); await g.js('()=>{C.en[0].st.egg=1;C.p.block=99}'); await g.end(); check('it hatches on screen', await g.js(pics), ['hatch', 'eyes'])
    await g.fight('diver', ['d_kick'] * 5, ['ray', 'eyes'], extra="G.relics.push('shark');"); await g.js('()=>{C.en[0].i=3;C.p.block=99}'); await g.end(); check('the thief leaves', await g.js('[C.en[0].hp,C.over||0]'), [0, 0])
    check('no errors in fights', g.errs, []); await g.ctx.close()

async def seen(g):  # the room's picture has arrived
    try: await g.p.wait_for_function("document.querySelector('.epic img')?.naturalWidth>0", timeout=15000)
    except Exception: pass

async def pockle(b, url):
    for size in (SMALL, DESK):
        g = await Game.open(b, url, size); S = f' at {size[0]}px'
        shop = "newRun('diver',5);G.map=genMap();G.pos={r:0,c:+Object.keys(G.map[0]).find(c=>G.map[0][c])};G.gold=300;pk().mood=%s;%senterNode({type:'shop',r:0,c:G.pos.c})"
        await g.screen(shop % (2, "G.relics.push('scales');")); was = await g.js('G.shop.relics[0].p'); await g.tap('[data-o=haggle]')
        check('haggling brings prices down' + S, await g.js(f"[G.shop.relics[0].p<{was},!document.querySelector('[data-o=haggle]')]"), [True, True])
        n = await g.js('G.relics.length'); await g.js('()=>{window.stealOdds=()=>100}'); await g.screen(shop % (0, '')); await g.js('()=>{Math.random=()=>.01}')
        for _ in range(12): # steal until he notices
            if await g.js('G.shop.shut'): break
            if await g.js('!!G.fresh?.length'): await g.tap('[data-o=take]', 300); continue
            k = await g.js("G.shop.relics.length?'r0':'c'+G.shop.cards.findIndex(x=>x.c)"); await g.tap(f'[data-o={k}]'); await g.tap('[data-o=swipe]', 300)
        await seen(g); check('he catches a thief in the end' + S, await g.js("[G.shop.shut,pk().mood<0,!!document.querySelector('.epic img').naturalWidth]"), [1, True, True]); await g.tap('[data-o=go]'); check('then the map' + S, await g.js('G.screen'), 'map')
        for i in await g.js('Object.keys(EVENTS)'):
            await g.screen(f"newRun('salt',5);G.act={2 if i == 'pock3' else 1};G.map=genMap();G.gold=300;G.ev={{id:'{i}',res:null,n:0,pick:['skkey','scales']}};G.screen='event'", 250)
            await seen(g)
            if not await g.js("[...document.querySelectorAll('.opt')].length>1&&document.querySelector('.epic img').naturalWidth>0&&document.documentElement.scrollWidth<=innerWidth"): check(f'the {i} room{S}', False, True)
        await g.screen("newRun('diver',5);G.map=genMap();G.pos={r:0,c:+Object.keys(G.map[0]).find(c=>G.map[0][c])};G.hunt={id:'octo',relic:'watchb',gold:0,at:null};G.screen='map'", 500)
        check('the thief is on the map' + S, await g.js("document.querySelectorAll('.nd.hunt').length"), 1)
        await g.js("()=>{const[r,c]=G.hunt.at;G.pos={r,c};enterNode(G.map[r][c]);show()}"); await g.p.wait_for_timeout(1700); check('it is cornered' + S, await g.js('[C.en[0].id,!!G.cornered]'), ['octo', True])
        check('no errors with Mr. Pockle' + S, g.errs, []); await g.ctx.close()

async def hands(b, url):
    D = ['d_kick', 'd_brace', 'd_bear', 'd_blow', 'd_jet', 'd_lungs', 'd_hammer', 'd_steam', 'd_fuse', 'd_geyser']
    for size in (SMALL, PHONE, LAND, LAND2):
        g = await Game.open(b, url, size); S = f' at {size[0]}x{size[1]}'; M = g.p.mouse
        await g.fight('diver', D, ['crab', 'octo']); await g.js('()=>{C.hand=G.deck.slice(0,10);sync()}'); await g.p.wait_for_timeout(500)
        if size[0] > size[1]:
            await g.js('()=>{C.hand=G.deck.slice(0,7);sync()}'); await g.p.wait_for_timeout(600)
            check('seven cards show all their words' + S, await g.js("[...document.querySelectorAll('.card.h')].filter(e=>{const t=e.querySelector('.tx span').getBoundingClientRect(),n=e.querySelector('.nm').getBoundingClientRect(),c=e.getBoundingClientRect();return e.classList.contains('cut')||t.top<n.bottom-2||t.bottom>innerHeight||t.left<c.left||t.right>c.right+1}).length"), 0)
            await g.js('()=>{C.hand=G.deck.slice(0,10);sync()}'); await g.p.wait_for_timeout(500)
        l, top, w = await g.js("(()=>{const r=document.querySelector('#hand').getBoundingClientRect();return[r.left,r.top,r.width]})()"); seen = set()
        rows = [(top + 50, 80, w - 125)] if size[0] > size[1] else [(top + 100, 30, w - 30), (top + 215, 30, w - 30)]
        await M.move(w / 2, rows[0][0]); await M.down()
        for y, x0, x1 in rows:
            for k in range(25): await M.move(x0 + (x1 - x0) * k / 24, y); await g.p.wait_for_timeout(25); seen.add(await g.js("document.querySelector('.card.sel')?.dataset.uid"))
        await M.up(); check('a finger can read all ten cards' + S, len(seen - {None}), 10)
        check('creatures are big and nothing hangs off the screen' + S, await g.js("[[...document.querySelectorAll('.foe .pic')].every(p=>p.clientHeight>=(innerWidth>innerHeight?105:60)),['#et','#en','#gauge'].every(q=>{const r=document.querySelector(q).getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight})]"), [True, True])
        check('creatures move' + S, await g.js("document.querySelectorAll('.pic.live canvas').length"), 3); check('no errors with a full hand' + S, g.errs, []); await g.ctx.close()

async def orders(b, url):
    """Every ghost takes an order on the first tap, wherever his text box would have opened, and a long press reads him instead."""
    for size in (SMALL, PHONE, LAND2, DESK):
        g = await Game.open(b, url, size); S = f' at {size[0]}x{size[1]}'; n = []
        await g.fight('cap', ['k_cut', 'k_coat', 'k_cut', 'k_cut', 'k_cut'], ['crab', 'octo']); await g.js("()=>{for(const j of ['gun','bos','look'])X.aboard(j);sync()}"); await g.p.wait_for_timeout(900)
        for i in range(3):
            await g.js('()=>{C.ordered=0;sync()}'); await g.tap(f'.gh >> nth={i}', 900); n.append(await g.js('C.ordered===C.turn'))
        check('each ghost takes an order' + S, n, [True] * 3)
        if g.touch:
            await g.js('()=>{C.ordered=0;sync()}'); q = await (await g.p.query_selector('.gh')).bounding_box(); pt = [{'x': q['x'] + q['width'] / 2, 'y': q['y'] + q['height'] / 2}]
            s = await g.ctx.new_cdp_session(g.p); await s.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': pt}); await g.p.wait_for_timeout(650); await s.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); await g.p.wait_for_timeout(300)
            check('holding one reads him' + S, await g.js("[document.querySelector('#tip').style.display,C.ordered]"), ['block', 0])
        check('no errors with orders' + S, g.errs, []); await g.ctx.close()

async def bosses(b, url):
    for size in (PHONE, LAND):
        g = await Game.open(b, url, size); S = f' at {size[0]}px'
        for who in ('mender', 'forest,stalk,stalk,stalk', 'captain', 'coat', 'collect', 'mort,dot', 'gulp', 'ferry', 'thirst'):
            await g.js("()=>{newRun('cap',9);G.act=1;G.map=genMap();G.kind='boss';G.enc='" + who + "'.split(',');G.deck=['k_cut','k_coat','k_cut'].map(i=>make(i));G.screen='combat';show()}"); await g.p.wait_for_timeout(350)
            n = await g.js("document.querySelector('#intro h2')?.textContent"); await g.tap('#intro', 200); await g.ready()
            if not n or await g.js("!!document.querySelector('.arrive')"): check(f'{who} arrives{S}', n, 'a name, then the fight')
        await g.js("()=>{X.aboard('gun');sync()}"); await g.p.wait_for_timeout(700); h = await g.js('C.en[0].hp'); await g.tap('.gh', 900); await g.ready()
        check('a ghost takes an order' + S, [await g.js('C.ordered===C.turn'), await g.js('C.en[0].hp') < h], [True, True])
        r = await g.js("(()=>{const a=document.querySelector('.gh').getBoundingClientRect(),b=document.querySelector('#gauge').getBoundingClientRect();return Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top))*(a.left<b.right?1:0)})()")
        check('the crew is not hidden' + S, r < 14, True)
        await g.js("()=>{C.en[0].hp=C.en[0].max/2-1;C.p.block=99}"); await g.end(); check('no errors with bosses' + S, [await g.js('C.en[0].ph'), g.errs], [1, []]); await g.ctx.close()

async def menus(b, url):
    for size in (SMALL, DESK):
        g = await Game.open(b, url, size, init=ALL_OPEN)
        for o in ('locker', 'menu'): await g.tap(f'[data-o={o}]'); await g.tap('#ov [data-x=close]')
        for x in ('builds', 'wear', 'log', 'move'): await g.tap('[data-o=menu]'); await g.tap(f'#ov [data-x={x}]'); await g.tap('#ov [data-x=close]')
        await g.tap('[data-o=day]'); await g.tap('[data-o=back]'); await g.tap('[data-o=learn]', 1800); await g.tap('#gotit'); check(f'menus and the guided fight at {size[0]}px', [await g.js('G.tut'), g.errs], [1, []]); await g.ctx.close()

async def music(b, url):
    """The right piece plays in each place, a boss arrives out of silence, and its fight ends on a closing hit."""
    g = await Game.open(b, url, PHONE); NOW = "(n=>n&&n.go?n.id+':'+n.mood:'')(AU.band?.now)"
    async def heard(want, ms=9000):
        for _ in range(ms // 100):
            if await g.js(NOW) == want: return want
            await g.p.wait_for_timeout(100)
        return await g.js(NOW)
    await g.tap('[data-o=menu]'); await g.tap('#ov [data-x=close]'); got = [await heard('title:c')]
    for a, v, w in ((0, 0, 'shallows'), (0, 1, 'kelp'), (1, 0, 'wreck'), (1, 1, 'bones'), (2, 0, 'trench')):
        for kind, m in (('', 'c'), ('fight', 'f'), ('elite', 'e')):
            await g.js("()=>{newRun('diver',9);G.act=%d;G.place=[%d,%d,0];G.map=genMap();G.screen='map';if('%s'){G.kind='%s';G.enc=['crab'];G.screen='combat'}show()}" % (a, v, v, kind, kind)); got.append(await heard(f'{w}:{m}'))
    check('each place has its music', got, ['title:c'] + [f'{w}:{m}' for w in ('shallows', 'kelp', 'wreck', 'bones', 'trench') for m in 'cfe'])
    await g.js("()=>{newRun('diver',9);G.act=2;G.map=genMap();G.kind='boss';G.enc=['thirst'];G.screen='combat';show()}"); await g.p.wait_for_timeout(250)
    quiet = await g.js(NOW); on = await heard('thirst:b'); await g.p.wait_for_function("!document.querySelector('#intro')"); await g.ready()
    await g.js("()=>{C.en[0].hp=1;C.en[0].ph=1;C.en[0].block=0;C.hand=[make('d_kick')];C.energy=3;sync()}"); await g.p.keyboard.press('1'); await g.p.wait_for_timeout(120); await g.p.keyboard.press('Enter')
    for _ in range(60):
        end = await g.js("[AU.finishing,AU.band.now===null]")
        if end[0]: break
        await g.p.wait_for_timeout(50)
    check('a boss: silence, its theme, a closing hit', [quiet, on, end, await heard('trench:c'), g.errs], ['', 'thirst:b', [True, True], 'trench:c', []])
    await g.js("()=>{G=null;show()}"); await heard('title:c'); await g.tap('[data-o=menu]'); await g.tap('#ov [data-x=music]'); await g.p.wait_for_timeout(700)
    check('music can be turned off', await g.js("AU.graph.m.gain.value<.01"), True); await g.ctx.close()

async def offline(b, _):
    with Server() as s:
        g = await Game.open(b, s.url, workers='allow'); await g.js('navigator.serviceWorker.ready')
        for _ in range(150):
            if await g.js("caches.keys().then(async k=>k[0]?(await(await caches.open(k[0])).keys()).length:0)") >= (ROOT / 'sw.js').read_text().count('","') + 1: break
            await g.p.wait_for_timeout(300)
        s.stop(); g.errs.clear(); await g.p.reload(); await g.p.wait_for_timeout(700); await g.tap('[data-o=new]'); await g.tap('[data-o=dive]', 500)
        for _ in range(50):
            if await g.js('[...document.images].every(i=>i.naturalWidth)'): break
            await g.p.wait_for_timeout(100)
        check('plays with no connection', [await g.js('G.screen'), await g.js('[...document.images].every(i=>i.naturalWidth)'), g.errs], ['bless', True, []]); await g.ctx.close()

async def fixed(b, url):
    """Found in the big bug check of Jan 1 2027."""
    g = await Game.open(b, url, DESK); p = g.p
    await g.fight('diver', ['d_kick'] * 5, ['crab', 'crab', 'crab']); hp = await g.js('C.en.map(e=>e.hp)')
    x = await g.js("(()=>{const r=document.querySelectorAll('.card.h')[2].getBoundingClientRect(),f=document.querySelectorAll('.foe')[2].getBoundingClientRect();return[r.x+r.width/2,r.y+40,f.x+f.width/2,f.y+f.height/2]})()")
    await p.mouse.move(x[0], x[1]); await p.mouse.down(); await p.mouse.move(x[2], x[3]); await p.mouse.up(); await p.wait_for_timeout(1200)
    check('a quick flick hits the foe it was thrown at', await g.js('C.en.map(e=>e.hp)'), [hp[0], hp[1], hp[2] - 6])
    await g.js("()=>{const r=document.createElement('button');r.style.cssText='position:absolute;top:120%';document.querySelector('#cb').append(r);r.focus()}"); check('the fight never scrolls', await g.js("document.querySelector('#cb').scrollTop+document.querySelector('#main').scrollTop"), 0)
    await g.screen("newRun('diver',9);G.screen='map'"); await g.tap('[data-a=map]'); await p.click('#ov .nd >> nth=3', force=True); check('the map from the top bar says what a room is', await g.js("document.querySelector('#ov #ninfo').hidden"), False)
    await g.screen("newRun('diver',9);G.screen='map';G.floor=6"); await p.reload(); await p.wait_for_timeout(400); await g.tap('[data-o=new]'); await g.tap('[data-o=dive]', 400)
    check('a dive you leave still pays', await g.js("[JSON.parse(localStorage['lowtide.prog']).sal,JSON.parse(localStorage['lowtide.log'])[0].floor,G.floor,G.screen]"), [48, 6, 0, 'bless'])
    await g.fight('diver', ['d_kick'] * 5, ['gull'], extra="G.relics.push('barn','friend');G.grow={barn:15};"); await p.wait_for_timeout(2500); check('a fight won before the first card ends', await g.js('G.screen'), 'reward')
    await g.fight('diver', ['d_kick'] * 5, ['crab'], extra="G.relics.push('leaky');G.hp=2;"); await p.wait_for_timeout(2500); check('and one lost that way', [await g.js('G.screen'), g.errs], ['dead', []]); await g.ctx.close()
    g = await Game.open(b, url, SMALL); await g.tap('[data-o=new]'); check('four windows in the submarine', await g.js("Math.round(document.querySelectorAll('.pw').length)"), 4); await g.ctx.close()

async def main(only):
    async with async_playwright() as pw:
        with Server() as s:
            b = await pw.chromium.launch(); U = s.url
            parts = {'fixed': lambda: fixed(b, U), 'rooms': lambda: asyncio.gather(rooms(b, U, 'diver', DESK), rooms(b, U, 'salt', PHONE), rooms(b, U, 'cap', PHONE), rooms(b, U, 'debt', SMALL)), 'fits': lambda: fits(b, U), 'pockle': lambda: pockle(b, U), 'hands': lambda: hands(b, U), 'trouble': lambda: trouble(b, U), 'orders': lambda: orders(b, U), 'bosses': lambda: bosses(b, U), 'saving': lambda: saving(b, U), 'moving': lambda: moving(b, U), 'fights': lambda: fights(b, U), 'menus': lambda: menus(b, U), 'music': lambda: music(b, U), 'offline': lambda: offline(b, U)}
            async def run(k):
                try: await parts[k]()
                except Exception as e: print(f'FAIL {k} stopped: {str(e).splitlines()[0]} at {traceback.extract_tb(e.__traceback__)[1].lineno}', flush=True)
            await run('rooms') if not only or 'rooms' in only else None
            todo = [k for k in parts if k != 'rooms' and (not only or k in only)]
            for i in range(0, len(todo), 4): await asyncio.gather(*[run(k) for k in todo[i:i + 4]])

asyncio.run(main(sys.argv[1:]))

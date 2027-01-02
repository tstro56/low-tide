"""Restless players on real screens: random taps, drags, keys, undo, menus and reloads, in every act. Reports errors, odd words,
sideways scroll, buttons out of reach and screens with no way on.  python3 test/monkey.py [minutes] [seed]"""
import asyncio, collections, random, sys, time
from lt import *

LOOK = """()=>{const o=[],w=innerWidth,h=innerHeight,on=document.querySelector('#ov').classList.contains('on'),s=G?G.screen:'title';
 if(document.documentElement.scrollWidth>w)o.push('sideways scroll');
 const t=document.body.innerText;const m=t.match(/.{0,30}(undefined|NaN|\\[object|\\bnull\\b|Infinity).{0,30}/);if(m)o.push('odd words: '+m[0]);
 for(const i of document.images)if(i.complete&&!i.naturalWidth&&i.getAttribute('src'))o.push('broken picture '+i.getAttribute('src'));
 if(s==='combat'&&!on&&C&&!C.over&&!document.querySelector('.quake'))for(const q of['#et','#repay','#pay','#un','#keep']){const e=document.querySelector(q);if(!e||e.hidden||!e.offsetWidth)continue;const r=e.getBoundingClientRect();if(r.left<-1||r.right>w+1||r.top<-1||r.bottom>h+1)o.push(q+' is off the screen, scrolled: '+[...document.querySelectorAll('*')].filter(e=>e.scrollTop||e.scrollLeft).map(e=>e.tagName+'#'+e.id+' '+e.scrollTop+','+e.scrollLeft)+' at '+[r.left,r.top,r.right,r.bottom].map(Math.round)+' intro '+!!document.querySelector('#intro')+' cb '+document.querySelector('#cb').className);}
 return{o,s,on,key:JSON.stringify([s,on,G&&[G.floor,G.hp,G.gold,G.deck.length,G.relics.length,G.ev,G.act],C&&[C.turn,C.energy,C.hand.length,C.phase,C.over,C.en.map(e=>e.hp)],document.querySelector('#ov h2')?.textContent])}}"""

covered = collections.Counter()

async def one(b, url, size, seed, until, bad):
    R = random.Random(seed); who = R.choice(['diver', 'salt', 'cap', 'debt'])
    init = "if(!localStorage.seeded){localStorage.seeded=1;localStorage.setItem('lowtide.unlock','[\"captain\",\"debtor\"]');localStorage.setItem('lowtide.wins','[{\"t\":1,\"char\":\"diver\",\"depth\":4}]');localStorage.setItem('lowtide.prog','{\"sal\":0,\"lvl\":11,\"feats\":'+JSON.stringify(Object.keys({hit:1,clean:1,light:1,paid:1,pickle:1,crew:1,hoard:1,omen:1,lose:1,small:1}))+'}');localStorage.setItem('lowtide.opt','{\"fast\":true,\"music\":false}')}"
    g = await Game.open(b, url, size, init=init); p = g.p; tag = f'{size[0]}x{size[1]} seed {seed} {who}'; seen = set(); same = 0; last = ''; was = []; trail = collections.deque(maxlen=7)
    act = R.randrange(3)
    await g.screen(f"newRun('{who}',{seed},{R.randrange(6)},{seed%3});for(let i=1;i<={act};i++)startAct(i);for(let i=0;i<{act*5};i++){{const r=randRelic();if(r)gainRelic(r);G.deck.push(make(one(pool()),R=rnd()<.5?1:0))}};G.gold=300;{{const l=G.map.flat().filter(Boolean),n=l[Math.floor(rnd()*l.length)];if({int(R.random()<.7)}){{G.pos={{r:n.r,c:n.c}};G.path=[[n.r,n.c]];G.floor=n.r+1;G.screen='map'}}}}".replace('R=rnd', 'rnd'))
    def tell(k, d=''):
        bad[k].append(f'{tag} | {d} | ' + ' > '.join(trail))
    async def hit(e):
        """Tap the middle of it, the way a finger would. Nodes on the map never hold still, so no waiting for that."""
        try: x = await e.evaluate("""e=>{if(!e.closest('#cb,#bar'))e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,t=document.elementFromPoint(x,y);return[x,y,!!t&&(e.contains(t)||t.contains(e)),t?t.tagName+'#'+t.id+'.'+(t.className.baseVal??t.className):'nothing',e.dataset.o||e.dataset.n||e.dataset.x||e.id||e.className]}""")
        except Exception: return False
        if not x[2]: covered[f'{x[4]} under {x[3]}'[:110]] += 1
        await (p.touchscreen.tap(x[0], x[1]) if g.touch else p.mouse.click(x[0], x[1])); return x[2]
    while time.time() < until:
        try: v = await g.js(LOOK)
        except Exception: await p.wait_for_timeout(200); continue
        seen.add(v['s'])
        for o in v['o']:  # twice in a row, so a shake or a slide does not count
            if o in was or o.startswith('#') and any(x.startswith(o[:4]) for x in was): tell(o, v['s'])
        was = v['o']
        for e in g.errs: tell(e[:140], v['s'])
        g.errs.clear()
        same = same + 1 if v['key'] == last else 0; last = v['key']
        if same == 60: tell('no way on', v['key'][:200]); await p.screenshot(path=f'/tmp/stuck{seed}.png')
        if same > 60: break
        r = R.random(); s = v['s']
        if r < .012: trail.append('reload'); await p.reload(); await p.wait_for_timeout(250); continue
        if s in ('title', 'dead', 'won') and same > 25: pass
        if s == 'combat' and not v['on']:
            if r < .25: await g.js('()=>{if(G.hp<G.max*.4)G.hp=G.max}')
            if r < .05: await g.js('()=>{if(C&&!C.over&&C.phase==="you")C.en.forEach(e=>{if(e.hp>12)e.hp=Math.ceil(e.hp*.45)})}'); continue
            k = R.random()
            if k < .35:
                b4 = await g.js("(()=>{const q=[...document.querySelectorAll('.card.h:not(.no)')],f=[...document.querySelectorAll('.foe:not(.dead)')];if(!q.length||!f.length)return 0;const a=q[Math.random()*q.length|0].getBoundingClientRect(),b=f[Math.random()*f.length|0].getBoundingClientRect();return[a.x+a.width/2,a.y+a.height*.4,b.x+b.width/2,b.y+b.height/2]})()")
                if b4:
                    trail.append('drag'); m = p.mouse; await m.move(b4[0], b4[1]); await m.down(); await m.move(b4[2], b4[3], steps=R.choice([1, 1, 3, 8])); await m.up()
            elif k < .6: d = str(R.randrange(10)); trail.append('key ' + d + ' enter'); await p.keyboard.press(d); await p.keyboard.press(R.choice(['Enter', 'Enter', 'ArrowRight'])); await p.keyboard.press('Enter')
            elif k < .72: trail.append('end'); await p.keyboard.press('e')
            else:
                l = await p.query_selector_all('#un:not([hidden]):not([disabled]),#pay:not([hidden]):not([disabled]),#repay:not([disabled]),#keep:not([hidden]),.gh,.foe:not(.dead),.pot[data-pot],.pile,#bar .ib,#me,.ric,.card.h,#et:not([disabled])')
                if l: e = R.choice(l); trail.append((await g.js('1')) and (await e.evaluate("e=>e.id||e.className||e.dataset.a") or '?')[:24]); await hit(e)
            await p.wait_for_timeout(R.choice([0, 20, 120])); continue
        root = '#ov' if v['on'] else '#main'
        l = await p.query_selector_all(f'{root} button:not([disabled]), {root} [data-pk], {root} [data-fz]' + ('' if v['on'] or r > .08 else ', #bar button'))
        l = [e for e in l if await e.is_visible()]
        if s == 'map' and not v['on'] and r < .8: l = await p.query_selector_all('.nd.go, #ndive, #dare, #bet') or l
        if v['on'] and r < .3: l = await p.query_selector_all('#ov [data-x=ok]:not([disabled]),#ov [data-x=close],#ov [data-x=skip],#ov [data-x=done],#ov [data-x=no]') or l
        if not l: await p.wait_for_timeout(120); continue
        e = R.choice(l)
        try: name = await e.evaluate("e=>(e.dataset.o||e.dataset.x||e.dataset.n||e.dataset.a||e.id||e.className)+''")
        except Exception: continue
        if name in ('quit2', 'move', 'mvload', 'test') and R.random() < .8: continue
        trail.append(s + ':' + name[:20]); ok = await hit(e)
        if not ok and name not in ('nd',) and R.random() < .3: trail.append('(missed)')
        await p.wait_for_timeout(R.choice([10, 60]))
    await g.ctx.close(); return seen

async def main():
    mins = float(sys.argv[1]) if len(sys.argv) > 1 else 2; s0 = int(sys.argv[2]) if len(sys.argv) > 2 else 1; bad = collections.defaultdict(list); seen = set(); end = time.time() + mins * 60
    with Server() as s:
        async with async_playwright() as pw:
            b = await pw.chromium.launch()
            async def chain(size, k):
                while time.time() < end - 5:
                    try: seen.update(await one(b, s.url, size, k, min(end, time.time() + 75), bad))
                    except Exception as x: bad['harness: ' + str(x)[:160]].append(str(k))
                    k += 100
            await asyncio.gather(*[chain(z, s0 + i) for i, z in enumerate([PHONE, SMALL, LAND, LAND2, DESK, BIG])])
            await b.close()
    for k, l in sorted(bad.items(), key=lambda x: -len(x[1])): print('BAD', k, f'x{len(l)}', l[0][:600])
    print('tapped but covered:', covered.most_common(14))
    print('screens seen:', ' '.join(sorted(seen)), '|', f'{len(bad)} kinds of trouble' if bad else 'nothing wrong')
asyncio.run(main())

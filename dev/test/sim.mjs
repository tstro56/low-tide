// A simple bot plays whole runs, to compare how strong the divers are. It plays worse than a person.
//   CH=debt N=100 OPEN=1 npm run -s sim     CH: who (or daily), N: runs, OPEN=1: everything unlocked
//   KIT=0, 1 or 2: one starting kit (otherwise all three in turn)
//   DEPTH=2 harder dives, PLACE=110 the other places, BUILD=allin follow one build, EXP='code' try a change first
import { inGame } from './game.mjs';

inGame(String.raw`
eval(process.env.EXP||'');const clone=o=>JSON.parse(JSON.stringify(o));
function score(){let s=0;if(C.over==='win')return 1e5+G.hp;if(C.over==='lose')return -1e5;
 let inc=0;for(const e of alive()){s-=e.hp+6+(e.st.stitch&&e.took?e.took:0)+(FOES[e.id].spill?3*(Math.round(e.max*.24)+6)+40:0);s+=Math.min(e.hp,(e.st.brine||0)*3);const m=foeMove(e);if(m.d)inc+=ps('cover')&&C.crew.length?0:calcHit(e,null,m.d)*(m.x||1);s+=(e.st.vuln||0)*2+(e.st.weak||0)*1.5-(e.st.str||0)*3}
 const bl=C.p.block+C.crew.filter(g=>g.j==='bos').reduce((a,g)=>a+jobVal(g),0);if(C.owe){const o=C.owe,near=o>=G.hp?60:0;s-=(o+near)*({5:.30,4:.42,3:.6,2:.85,1:1.25}[Math.min(5,C.due)]||.3)}s+=C.crew.length*(+process.env.GV||9);s-=Math.max(0,inc-bl)*1.6;s+=Math.min(bl,inc)*.1;s+=G.hp*1.2;{const p=Math.min(C.press,limit());s+=G.char==='diver'?(p>=10?p*3.2:p*2.6)-(C.press-p)*2:0}
 for(const k in C.p.st)if(!STATUS[k].bad&&k!=='cover')s+=(STATUS[k].flag?14:C.p.st[k]*(k==='rated'?.5:k==='songs'||k==='relief'||k==='haul'?9:k==='wake'?.8:3));s+=C.hand.length*.6+C.energy*.8;return s}
async function bot(){let n=0;while(!C.over&&C.turn<60){
 if(canOrder()){const o=j=>C.crew.find(g=>g.j===j);giveOrder(o('look')||o('cook')||o('gun')||o('bos'));continue}
 if(n++>3000)throw Error('loop');
 let best=score(),bm=null;
 for(const c of C.hand.filter(canPlay))for(const t of CARDS[c.id].t?alive():[null]){const g=clone(G),k=clone(C),i=C.hand.indexOf(c),ti=t?t.uid:-1;const sg=G,sc=C;G=g;C=k;await playCard(C.hand[i],ti<0?null:C.en.find(e=>e.uid===ti));const s=score();G=sg;C=sc;if(s>best+.01){best=s;bm=[c,t]}}
 if(canRepay()){const g=clone(G),k=clone(C),sg=G,sc=C;G=g;C=k;payDebt();const s=score();G=sg;C=sc;if(s>best+.01){best=s;bm='pay'}}
 if(bm==='pay')payDebt();else if(bm)await playCard(...bm);else{if(G.kind!=='fight')for(let i=0;i<G.potions.length;i++)if(G.potions[i]&&C.phase==='you'&&!C.over)await usePotion(i);if(!C.over){if(wantsPay()&&process.env.PAY!=='0'&&(!tollOf()||incoming().net>=(tollOf()==='hp'?10:4)))await payFoe();await endTurn()}}}
 if(!C.over)C.over='lose'}
UI.pick=async(t,l,n)=>{l=[...l];if(/Remove|Exhaust|Transform/.test(t))l.sort((a,b)=>rk(a)-rk(b));else l.sort((a,b)=>rk(b)-rk(a));return l.slice(0,n)};
const rk=c=>({curse:0,status:0,basic:1,c:2,u:3,r:4})[CARDS[c.id].r]+(c.up?.5:0);
const B=process.env.BUILD||'',rk2=c=>rk(c)+(B?(SETOF[c.id]===B?6:0)+(SETOF[c.id]===B&&!owns(c.id)?2:0):0),FZ={n:0};const D={n:0,r:0,g:0,p:0,w:0};UI.fork=async()=>process.env.FORK==='1'?1:1+(rnd()<.5);UI.open=()=>process.env.OPEN==='1';UI.ghost=async l=>l.length>1||C.en.some(e=>e.hp>0&&e.hp<30)?[...l].sort((a,b)=>'cook,gun,bos'.indexOf(a.j)-'cook,gun,bos'.indexOf(b.j))[0]:null;async function run(ch,seed){if(ch==='daily')newDaily((seed-1000)/77);else{newRun(ch,seed,+process.env.DEPTH||0,process.env.KIT!=null?+process.env.KIT:seed%3);if(process.env.PLACE){G.place=[...process.env.PLACE].map(Number);startAct(0)}}for(;;){const s=G.screen;
 if(s==='bless')await takeGift(G.gifts[0]);
 else if(s==='map'){trackHunt();const l=nextNodes();const w={hunt:6,rest:G.hp<G.max*.6?5:2,event:3,chest:3,shop:2,fight:2,elite:G.hp>G.max*.7?3:0,cut:2.5,boss:1,ferry:1,mark:G.hp>G.max*.75?3:0,hold:G.hp>G.max*.5?3:0,current:2};l.sort((a,b)=>w[b.type]-w[a.type]);{const q=l[0];if(q.type==='cut'&&q.way!=='squeeze'&&G.hp<G.max*.7&&l[1])l.shift()}if(process.env.BET&&G.hp>G.max*.6&&betOk(+process.env.BET))G.bet=+process.env.BET;if(process.env.DARE&&DARES.includes(l[0].type)&&l[0].type!=='boss'&&l[0].type!=='ferry')G.dare=G.hp>G.max*.6?+process.env.DARE:0;enterNode(l[0])}
 else if(s==='combat'){startCombat();await bot();if(G.enc[0]==='thirst'){D.n++;D.r+=G.relics.length;D.g+=G.gold;D.p+=C.pays||0;D.w+=C.over==='win'}if(C.over==='lose')return{act:G.act,sal:salvage(),r:G.pos.r,by:G.enc.join('+'),deck:G.deck.length};finishCombat()}
 else if(s==='reward'){const r=G.reward;G.gold+=r.gold;if(r.relic)gainRelic(r.relic);if(r.deal?.length)gainRelic(r.deal[0]);if(r.potion)gainPotion(r.potion);if(r.mend)await upgradePick(1);if(r.cards&&G.deck.length<24)G.deck.push([...r.cards].sort((a,b)=>rk2(b)-rk2(a))[0]);leaveReward()}
 else if(s==='event'){const e=EVENTS[G.ev.id],o=(typeof e.o==='function'?e.o():e.o).filter(o=>(!o.when||o.when())&&(!o.if||o.if()));await one(o).do();if(G.screen==='event')G.screen='map'}
 else if(s==='chest'){gainRelic(G.chest.id);if(process.env.FOUL)takeCursed(cursed());G.screen='map'}
 else if(s==='squeeze'){const l=SQUEEZE().filter(o=>!o.if||o.if());await l[0].do();G.screen='map'}
 else if(s==='shop'){const fz=ready().filter(f=>!B||SETOF[f[2]]===B);if(fz.length&&G.gold>=60){fuse(fz[0]);G.gold-=60;FZ.n++}for(const x of G.shop.cards)if(B&&x.c&&SETOF[x.c.id]===B&&G.gold>=x.p){G.gold-=x.p;G.deck.push(x.c)}for(const x of G.shop.relics)if(G.gold>=x.p){G.gold-=x.p;gainRelic(x.id)}G.screen='map'}
 else if(s==='rest'){const fz=ready().filter(f=>!B||SETOF[f[2]]===B);if(fz.length&&G.hp>G.max*.45){fuse(fz[0]);FZ.n++;G.screen='map';continue}if(G.hp<G.max*.6&&!has('crown'))heal(restHeal());else await upgradePick(1);G.screen='map'}
 else if(s==='hold'){while(G.hold&&!G.hold.bust&&G.hold.step<2)holdPush();holdLeave()}
 else if(s==='current'){G.free=1;G.screen='map'}
 else if(s==='won')return{act:3,sal:salvage(),hp:G.hp,rel:G.relics.length,gold:G.gold}
 else throw Error(s)}}
(async()=>{for(const ch of(process.env.CH||'diver,salt,cap,debt').split(',')){const N=+process.env.N||150,a=[0,0,0,0],by={},T={};let S=0;for(let i=0;i<N;i++){const r=await run(ch,1000+i*77);if(ch==='daily'){const p=dailyPlan(i),q=T[p.n]=T[p.n]||[0,0],z=T[p.twist]=T[p.twist]||[0,0],y=T['act'+(p.act+1)]=T['act'+(p.act+1)]||[0,0];for(const v of[q,z,y]){v[0]++;v[1]+=r.act===3}}a[r.act]++;S+=r.sal;if(r.by)by['A'+(r.act+1)+' '+r.by]=(by['A'+(r.act+1)+' '+r.by]||0)+1}
 console.log(ch,'died act1/2/3, won:',a.map(x=>Math.round(x/N*100)+'%').join(' '),'| salvage per run',S/N|0,'| fused',(FZ.n/N).toFixed(2));FZ.n=0;if(ch==='daily')console.log(Object.entries(T).map(([k,v])=>k+' '+v[1]+'/'+v[0]).join('  '));console.log('Duchess: fought',D.n,'beaten',D.w,'avg relics',(D.r/D.n).toFixed(1),'pearls left',(D.g/D.n|0),'payments',(D.p/D.n).toFixed(1));Object.keys(D).forEach(k=>D[k]=0);console.log(Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,9).map(x=>x.join(':')).join('  '))}})().catch(e=>console.error(e))`);

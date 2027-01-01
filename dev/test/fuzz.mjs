// A reckless player: random cards, random choices, every room, everything unlocked. Looks for crashes, lost or doubled cards,
// numbers that make no sense, and a wrong warning above your health.
//   N=300 CH=cap SEED=1 npm run -s fuzz
import { inGame } from './game.mjs';

await inGame(String.raw`
const env=process.env,N=+env.N||200,S0=+env.SEED||1,bad=new Map(),seen={};
const say=(k,d)=>{const b=bad.get(k)||{n:0,d};b.n++;bad.set(k,b)};
let q=1;const R=()=>{q=(q*48271)%2147483647;return q/2147483647},any=l=>l[Math.floor(R()*l.length)],num=x=>Number.isInteger(x);
UI.arrived=0;UI.open=()=>env.LOCK!=='1';UI.fork=async()=>1+(R()<.5);UI.ghost=async l=>R()<.7?any(l):null;UI.fuse=async l=>R()<.8?any(l):null;
UI.pick=async(t,l,n)=>{if(!l.length)say('empty pick',t);l=[...l].sort(()=>R()-.5);return /^Choose a card|^Give him/.test(t)&&R()<.15?[]:l.slice(0,n)};
let at='',gone=new Set();
function sane(){
 const w=at;if(!num(G.hp)||G.hp<0||G.hp>G.max)say('HP',[w,G.hp,G.max]);if(!num(G.gold)||G.gold<0)say('pearls',[w,G.gold]);
 if(G.relics.some(r=>!RELICS[r]))say('unknown relic',[w,G.relics]);const du=G.relics.filter((r,i)=>G.relics.indexOf(r)!==i);if(du.length)say('doubled relic '+du,[w,G.seed]);
 if(new Set(G.deck.map(c=>c.uid)).size!==G.deck.length)say('doubled card in deck',w);
 if(C){if(!num(C.energy)||C.energy<0)say('energy',[w,C.energy]);if(!num(C.press)||C.press<0)say('pressure',[w,C.press]);if(!num(C.p.block)||C.p.block<0)say('block',[w,C.p.block]);
  if(!C.over&&(C.owe>0)!==(C.due>0))say('debt and due date disagree',[w,C.owe,C.due]);if(C.hand.length>10)say('hand over 10',[w,C.hand.length]);if(C.crew.length>3)say('crew over 3',w);
  for(const k in C.p.st)if(!num(C.p.st[k])||C.p.st[k]<0&&!['str','dex'].includes(k))say('your '+k,[w,C.p.st[k]]);
  for(const e of C.en){if(!num(e.hp)||e.hp<0||e.hp>e.max)say('foe HP',[w,e.id,e.hp,e.max]);if(!num(e.block)||e.block<0)say('foe block',[w,e.id,e.block]);for(const k in e.st)if(!num(e.st[k])||e.st[k]<0)say('foe '+k,[w,e.id,e.st[k]]);if(e.hp>0&&!foeMove(e))say('foe has no move',[w,e.id,e.i,e.ph])}
  const all=[...C.hand,...C.draw,...C.disc,...C.exh,...C.en.flatMap(e=>e.loot||[])],ids=all.map(c=>c.uid);if(new Set(ids).size!==ids.length)say('doubled card in fight',w);
  if(!C.over)for(const c of G.deck)if(!ids.includes(c.uid)&&!gone.has(c.uid))say('card went missing',[w,c.id,C.en.map(e=>e.id)])}
 if(JSON.stringify(JSON.parse(JSON.stringify(G)))!==JSON.stringify(G))say('save changes the run',w)}
async function fight(){gone=new Set();startCombat();at='start of '+G.enc;sane();let n=0;
 while(!C.over&&C.turn<50&&n++<2500){
  const pl=C.hand.filter(canPlay),x=R();
  if(canOrder()&&R()<.5){at='order';giveOrder(any(C.crew))}
  else if(canRepay()&&x<.15){at='repay';payDebt()}
  else if(wantsPay()&&canPay()&&x<.3){at='pay '+wantsPay().id;const h=C.hand.map(c=>c.uid);await payFoe();h.filter(u=>!C.hand.some(c=>c.uid===u)).forEach(u=>gone.add(u))}
  else if(x<.34&&G.potions.some(Boolean)){const i=G.potions.findIndex(Boolean);at='vial '+G.potions[i];await usePotion(i,any(alive()))}
  else if(pl.length&&x<.93){const c=any(pl);at='card '+c.id+(c.up?'+'+c.up:'');if(CARDS[c.id].y==='P')gone.add(c.uid);await playCard(c,any(alive()))}
  else{at='end of turn against '+C.en.filter(e=>e.hp>0).map(e=>e.id+':'+foeMove(e).n);const h=G.hp,w=incoming().net,t=JSON.stringify({en:C.en,p:C.p,rel:G.relics,crew:C.crew,hand:C.hand.map(c=>c.id),press:C.press,owe:[C.owe,C.due]}),sn=C.en.map(e=>[e.id,e.ph,e.hp>0].join()).join(';'),bell=G.bellUsed,mx=G.max;
   const old=startTurn;let hp=null;startTurn=()=>{hp=G.hp;const r=old();return r};await endTurn();startTurn=old;
   if(hp!=null&&bell===G.bellUsed&&!has('bubble')&&!C.p.st.friend&&C.en.map(e=>[e.id,e.ph,e.hp>0].join()).join(';')===sn&&!has('cat')&&!inSet('clean')&&h-hp>w)say('warning said too little',[at,'said',w,'lost',h-hp,t])}
  sane()}
 if(!C.over){C.over=R()<.5?'win':'lose'}seen['fight '+G.enc]=(seen['fight '+G.enc]||0)+1;
 if(C.over==='lose'){G.hp=G.max;C.over='win'}// keep going: the point is to see every room
 for(const e of C.en)if(FOES[e.id].part)seen['fight '+e.id]=1;at='spoils';finishCombat();sane()}
async function dive(ch,seed){q=seed*7919%2147483646+1;if(ch==='daily')newDaily(seed);else newRun(ch,seed*77,seed%6,seed%3);let n=0;
 while(!['won','dead'].includes(G.screen)){if(n++>400){say('run never ends',[ch,seed,G.screen]);return}
  const s=G.screen;at=s;if(R()<.2){G=JSON.parse(JSON.stringify(G));C=null}
  if(s==='bless')await takeGift(any(G.gifts));
  else if(s==='map'){trackHunt();const l=nextNodes();if(!l.length||l.some(n=>!n)){say('nowhere to go',[ch,seed,G.pos]);return}if(R()<.3&&canDare())G.bet=Math.floor(R()*4);if(R()<.3&&canDare())G.dare=Math.floor(R()*3);enterNode(any(l))}
  else if(s==='combat')await fight();
  else if(s==='reward'){const r=G.reward;if(r.mend)await upgradePick(1);G.gold+=r.gold;if(r.relic)gainRelic(r.relic);if(r.deal?.length&&R()<.6)gainRelic(any(r.deal));if(r.potion)gainPotion(r.potion);if(r.cards&&R()<.6){G.deck.push(any(r.cards));r.cards=null}leaveReward()}
  else if(s==='event'){const id=G.ev.id,e=EVENTS[id],l=(typeof e.o==='function'?e.o():e.o).filter(o=>!o.when||o.when()).filter(o=>!o.if||o.if());if(!l.length){say('no choice in '+id,1);G.screen='map';continue}const o=any(l);at='event '+id+': '+o.t;seen[at]=(seen[at]||0)+1;const r=await o.do();if(/undefined|null|NaN/.test(r||''))say('odd words',[at,r]);if(r&&G.screen==='event')G.screen='map'}
  else if(s==='chest'){gainRelic(G.chest.id);if(has('skkey'))gainRelic(randRelic());if(!G.daily&&R()<.7)takeCursed(cursed());G.screen='map'}
  else if(s==='squeeze'){any(SQUEEZE().filter(o=>!o.if||o.if())).do();G.screen='map'}
  else if(s==='shop'){const p=G.shop;if(R()<.5&&wares(p).length)haggle();for(const x of wares(p)){if(!num(x.p)||x.p<1)say('price',[x.p]);if(R()<.25&&!p.shut){if(swipe('c')){if(x.c)G.deck.push(x.c);else if(RELICS[x.id])gainRelic(x.id)}}else if(G.gold>=x.p&&!p.shut){G.gold-=x.p;if(x.c)G.deck.push(x.c);else if(RELICS[x.id])gainRelic(x.id);else gainPotion(x.id)}}if(ready().length&&R()<.7)await fusePick();G.screen='map'}
  else if(s==='rest'){if(R()<.3&&ready().length)await fusePick();else if(R()<.5)await upgradePick(1);else heal(restHeal());G.screen='map'}
  else if(s==='hold'){while(G.hold&&!G.hold.bust&&G.hold.step<HOLD.length&&R()<.7)holdPush();holdLeave()}
  else if(s==='current'){G.free=1;G.screen='map'}
  else{say('unknown screen',s);return}
  sane()}}
for(const ch of(env.CH||'diver,salt,cap,debt,daily').split(','))for(let i=0;i<N;i++)try{await dive(ch,S0+i)}catch(e){say('CRASH '+e.message,[ch,S0+i,at,(e.stack||'').split('\n').slice(1,4).join(' | ')])}
for(const[k,b]of[...bad].sort((a,b)=>b[1].n-a[1].n))console.log('BAD',k,'x'+b.n,JSON.stringify(b.d).slice(0,+env.LONG||420));
if(env.SEEN)console.log(JSON.stringify(seen,null,1));
const ev=Object.keys(EVENTS).filter(e=>!Object.keys(seen).some(k=>k.startsWith('event '+e+':'))),fo=Object.keys(FOES).filter(f=>!Object.keys(seen).some(k=>k.slice(6).split(',').includes(f)));
console.log(bad.size?bad.size+' kinds of trouble':'nothing wrong','| never met:',[...ev,...fo].join(' ')||'nothing');
process.exitCode=bad.size?1:0;
`);

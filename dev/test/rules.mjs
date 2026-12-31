// Plays cards and fights by the rules alone, and compares the numbers with what the text promises.
// P(who, extra cards, foes) starts a fight against foes with 400 HP and 9 energy. use(card, upgraded) plays it on the first foe.
// H() damage done to each foe, B() your Block, D() what the Debtor owes and when. t(name, got, wanted) records a check.
import { inGame } from './game.mjs';

const setup = String.raw`
const P=(ch,ids=[],en=['crab','crab'])=>{newRun(ch,5);G.relics=[];G.map=genMap();G.kind='fight';G.enc=en;G.act=0;G.deck=ids.map(i=>make(i));for(let i=0;i<9;i++)G.deck.push(make(CHARS[ch].deck[0]));startCombat();C.en.forEach(e=>{e.hp=e.max=400;e.st={};e.block=0});C.energy=9;C.p.st={};C.p.block=0;C.crew=[];C.press=0};
const use=async(id,up=0)=>{const c=make(id,up);C.hand=[c,...C.hand.slice(0,4)];await playCard(c,C.en[0])};
const H=()=>C.en.map(e=>400-e.hp),B=()=>C.p.block,D=()=>[C.owe,C.due],bad=[];let n=0;
const t=(name,got,want)=>{n++;const a=JSON.stringify(got),b=JSON.stringify(want);if(a!==b)bad.push(name+': '+a+', wanted '+b)};`;

const builds = String.raw`
P('diver');await use('d_wind');t('wind',C.press,6);
P('diver');C.press=5;await use('d_torp');t('torp',[H()[0],C.press],[20,0]);
P('diver');C.press=10;await use('d_torp');t('torp burst',H()[0],50);
P('diver');C.press=6;await use('d_hold');await use('d_torp');t('hold triple',H()[0],70);
P('diver');C.press=4;await use('d_puff');t('puff',[B(),C.press],[3,0]);
P('diver');C.vents=3;await use('d_hiss');t('hiss',H()[0],15);
P('diver');await use('d_kettle');C.press=3;await use('d_puff');t('kettle',C.p.st.str,1);
P('diver');C.press=7;await use('d_weight');t('weight',[H()[0],C.press],[11,7]);
P('diver');C.press=7;await use('d_sit');t('sit',B(),14);
P('diver');C.press=4;await use('f_big');t('big one',H(),[24,24]);
P('diver');C.press=4;await use('f_safety');t('safety',[B(),C.press],[13,4]);
P('diver');C.press=6;await use('f_rock');t('rock',[H()[0],B(),C.press],[15,13,6]);
P('diver',['d_depth','d_implode','d_wind']);C.press=10;await use('d_torp');t('burst set keeps',C.press,3);
P('diver',['d_steam','d_hull','d_puff']);C.press=2;await use('d_puff');t('leak set',H(),[6,6]);
P('diver',['f_rock','d_sit']);t('fused counts 2',[setCount('deep'),C.sets],[3,['deep']]);
P('salt');await use('s_lick');t('lick',[H()[0],C.en[0].st.brine],[5,4]);
P('salt');C.en[0].st.brine=7;await use('s_bitter');t('bitter',[H()[0],C.en[0].st.brine],[21,0]);
P('salt');C.tide='ebb';await use('s_twist');t('twist',C.tide,'flow');
P('salt');C.tide='ebb';await use('s_eddy');t('eddy',C.tide,'ebb');
P('salt');C.tide='ebb';await use('s_surge');t('surge ebb',H(),[18,18]);
P('salt');C.tide='flow';await use('s_surge');t('surge flow',H(),[9,9]);
P('salt');C.tide='flow';await use('s_haven');t('haven',[B(),C.p.st.harbor],[9,1]);
P('salt');C.tide='flow';await use('s_storm');await use('f_ninth');t('storm+ninth',[H()[0],B()],[18,18]);
P('salt');await use('s_daugh');await use('f_moon');t('moon',[C.p.st.str,H()[0]],[2,9]);
P('salt');C.tide='ebb';await use('f_barrel');t('barrel',C.en.map(e=>e.st.brine),[12,12]);
P('salt',['s_pickle','s_spray','s_lick']);await use('s_lick');t('brine set',C.en[0].st.brine,5);
P('salt',['s_moon','s_rip','s_twist']);C.tide='ebb';await use('s_eddy');t('turn set',H(),[6,6]);
P('salt',['s_under','s_break','s_surge']);C.tide='ebb';await use('s_lick');t('side set',H()[0],8);
P('cap');X.aboard('gun');X.aboard('bos');await use('k_together');t('together',H()[0],15);
P('cap');X.aboard('gun');X.aboard('bos');await use('k_mates');t('mates',C.p.st.rank,2);
P('cap');X.aboard('gun');await use('k_chum');t('chum',[H(),C.crew.length],[[13,13],0]);
P('cap');await use('k_chum');t('chum none',H(),[5,5]);
P('cap');X.aboard('gun');await use('k_mutiny');t('mutiny',[C.en[0].st.vuln,C.en[0].st.weak,H()[0]],[2,2,19]);
P('cap');await use('k_duel');t('duel',[H()[0],B()],[8,6]);
P('cap');X.aboard('gun');await use('k_duel');t('duel crew',B(),0);
P('cap');await use('f_one');t('one man',[H()[0],B()],[26,10]);
P('cap');X.aboard('gun');await use('f_long');t('long plank',[H()[0],B()],[22,20]);
P('cap');await use('f_party');t('party',[C.crew.length,B()>=4],[2,true]);
P('cap',['k_broad','k_rail','k_medal']);X.aboard('gun');const j1=jobVal(C.crew[0]);X.aboard('gun');X.aboard('gun');t('crew set',jobVal(C.crew[0])-j1,2);
P('cap');await use('k_climb');X.aboard('gun');await X.over();await endTurn();t('climb',C.crew.map(g=>g.j),['gun']);
P('cap');await use('k_dread');C.crew=[];await endTurn();t('dread',C.p.st.str,1);
P('diver');G.deck=[make('d_weight',1),make('d_breath')];const f=ready()[0];fuse(f);t('fuse',G.deck.map(c=>[c.id,c.up]),[['f_rock',1]]);`;

const places = String.raw`
const F=(ch,en,rule)=>{P(ch,[],en);C.p.st=rule?{[rule]:rule==='bones'?3:1}:{}};
F('diver',['forest','stalk','stalk','stalk']);C.en[0].st={rooted:1};await use('d_torp');t('rooted halves',H()[0],5);
F('diver',['forest','stalk','stalk','stalk']);C.en[0].st={rooted:1};for(const k of[1,2,3])hurtFoe(C.en[k],999);await use('d_torp');t('clear stalks, full',H()[0],10);
F('diver',['forest','stalk','stalk','stalk']);C.draw[0].aff='tang';C.disc=[make('d_torp')];C.disc[0].aff='tang';t('tangled costs more',cost(C.disc[0]),3);hurtFoe(C.en[1],999);t('stalk frees cards',[C.draw[0].aff,C.disc[0].aff],[null,null]);
F('diver',['forest','stalk','stalk','stalk']);hurtFoe(C.en[1],999);hurtFoe(C.en[2],999);C.en[0].i=2;C.p.block=99;await endTurn();t('grows back two',[C.en[1].hp>0,C.en[2].hp>0,C.en[1].hp===C.en[1].max],[true,true,true]);
F('diver',['forest','stalk','stalk','stalk']);hurtFoe(C.en[0],999);check();t('forest down wins',C.over,'win');
F('diver',['collect']);C.en[0].st={bone:3};C.en[0].block=12;await use('d_torp');t('block holds',[C.en[0].st.bone,C.en[0].block],[3,2]);await use('d_torp');t('pieces fall',[C.en[0].st.bone,H()[0]],[1,8]);
F('diver',['collect']);C.en[0].st={bone:3};C.en[0].i=1;C.p.block=99;await endTurn();t('collect adds bone and block',[C.en[0].st.bone,C.en[0].block],[5,20]);
F('diver',['collect']);C.en[0].st={bone:3};C.en[0].i=0;const h0=G.hp;const say=incoming().net;C.hand=[];await endTurn();t('incoming matches',h0-G.hp,say);
F('diver',['pike','weed'],'thick');await use('d_torp');t('first attack half',H()[0],5);await use('d_torp');t('second full',H()[0],15);
F('diver',['pike','weed'],'thick');C.en[0].i=1;C.en[1].i=1;C.hand=[];{const h=G.hp,s=incoming().net;await endTurn();t('first attacker half',[h-G.hp,s],[15,15])}
F('diver',['pod','boneworm'],'bones');C.en[0].i=0;C.en[1].i=0;C.p.st.bones=1;C.p.block=5;C.hand=[];{const h=G.hp,s=incoming().net;await endTurn();t('bones hit all',[h-G.hp,s,H()[0],C.p.st.bones],[7,7,12,3])}
{UI.open=k=>false;let w=0;for(let i=0;i<60;i++){newRun('diver',i*991+7);w+=G.place[1]}t('no graveyard before the Captain is met',w,0);UI.open=()=>true;let a=0,b=0;for(let i=0;i<200;i++){newRun('diver',i*991+7);a+=G.place[0];b+=G.place[1]}t('both places turn up',[a>60&&a<140,b>60&&b<140],[true,true]);}
{newDaily(5);t('daily keeps its act',placeOf().n,ACTS[G.act].n);delete G.place;t('old saves load',[placeOf().n,bossOf(0)[0]],[ACTS[G.act].n,'mender'])}`;

const debtor = String.raw`
P('debt');await use('b_tab');t('tab',[C.energy,...D()],[11,7,5]);await use('b_double');t('double',[H()[0],...D()],[15,15,5]);
payDebt();t('button',[C.energy,...D()],[9,8,5]);payDebt();payDebt();t('button clears',[C.energy,...D(),payDebt()],[7,0,0,false]);
P('debt');await use('b_fist');t('fist',H()[0],8);await use('b_ante');await use('b_fist');t('fist owing',H()[0],8+9+13);
P('debt');await use('b_ante');for(let k=0;k<4;k++){C.p.block=999;await endTurn()}t('counts down',D(),[4,1]);const hp=G.hp;t('warns',incoming().self,4);C.p.block=999;await endTurn();t('collected through block',[hp-G.hp,...D()],[4,0,0]);
P('debt');await use('b_ante');await use('b_slip');t('slip',D(),[4,6]);await use('b_run');t('run',D(),[4,9]);
P('debt');await use('b_allin');t('allin',[H()[0],C.owe],[42,22]);await use('b_shark');t('shark',H()[0],42+32);await use('b_notme');t('pin',[H()[0],C.owe],[74+15,7]);await use('b_sign');t('sign',[H()[0],...D()],[96,0,0]);await use('b_sign');t('nothing to pin',H()[0],96);
P('debt');await use('b_allin');await use('b_call');t('call',[H(),C.owe],[[56,14],12]);await use('b_change');t('change',C.owe,5);await use('f_square');t('square',[C.owe,C.p.block],[0,10]);
P('debt');await use('b_crook');await use('b_high');await use('b_ante');t('powers',[H(),C.p.block],[[14,5],4]);
P('debt');await use('b_interest');C.p.block=999;await endTurn();t('credit',[C.energy,C.owe],[4,3]);
P('debt');await use('b_house');await use('b_allin');C.due=1;const h2=G.hp;C.en.forEach(e=>e.hp=22);C.en[1].hp=10;C.p.block=999;await endTurn();t('house wins first',[C.over,G.hp],['win',h2]);
P('debt');await use('b_split');t('split',H(),[10,10]);await use('f_rob');t('rob',H(),[34,34]);await use('f_frame');t('frame',[H()[0],C.owe],[34+10+17,0]);await use('b_bill');t('bill, nothing owed',H()[0],66);
P('debt');await use('b_dead');t('dead',[H()[0],C.owe],[24,12]);await use('b_coat');t('coat',C.p.block,12);await use('b_bones');t('bones',[H()[0],C.en[0].st.vuln],[33,2]);
P('debt',['b_split','b_high','b_round']);C.owe=20;C.due=5;await use('b_card');t('all in set',H()[0],10);
P('debt',['b_notme','b_run','b_dice']);C.owe=20;C.due=5;await use('b_notme');t('blame set',H()[0],22);
P('debt',['b_pawn','b_call','b_ace']);C.owe=5;C.due=5;payDebt();t('clean set',C.p.block,8);
P('debt');G.relics=['iou'];G.hp=40;await use('b_ante');C.en.forEach(e=>e.hp=0);C.over='win';finishCombat();t('iou',G.hp,43);
const g0=G.gold;P('debt');const g1=G.gold;await use('b_teeth');t('tooth',[G.gold-g1,C.owe],[14,10]);`;

// Every card can be played, both upgrades too, without an error or a number that is not a number
const everyCard = String.raw`
for(const id in CARDS){const d=CARDS[id];if(!CHARS[d.c])continue;for(const up of[0,1,2]){try{P(d.c);C.owe=9;C.due=5;C.press=6;C.crew=[{uid:'g1',j:'gun'}];await use(id,up);n++;if(![C.p.block,C.energy,C.press,C.owe,...C.en.map(e=>e.hp)].every(Number.isFinite))bad.push(id+up+': made something that is not a number')}catch(e){bad.push(id+up+': '+e.message)}}}`;

export async function rules() {
  const out = [[], 0];
  for (const [name, code] of Object.entries({ builds, places, debtor, everyCard })) {
    const r = await inGame(`${setup}${code}\nreturn {bad,n}`);
    out[0].push(...r.bad.map(b => `${name}: ${b}`));
    out[1] += r.n;
  }
  return [out[0], `${out[1]} checks`];
}

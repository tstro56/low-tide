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
P('debt');G.relics=['iou'];G.hp=40;await use('b_ante');C.en.forEach(e=>e.hp=0);C.over='win';finishCombat();t('iou',G.hp,52);
const g0=G.gold;P('debt');const g1=G.gold;await use('b_teeth');t('tooth',[G.gold-g1,C.owe],[14,10]);`;

const more = String.raw`
UI.open=()=>false;
P('diver');C.press=5;await use('d_pin');t('pinhole',[H()[0],C.press],[9,0]);
P('diver');C.press=5;await use('d_jet');t('jet spends',[H()[0],C.press,C.vents||0],[14,2,0]);await use('d_jet');t('jet too poor',[H()[0],C.press],[21,2]);
P('diver');C.press=3;await use('d_bubble');t('bubble',B(),14);await use('d_tap');t('tap needs 3',C.press,0);
P('diver');await use('d_tether');C.p.block=99;await endTurn();t('tether',[C.press,ps('tether')],[5,0]);
P('diver');C.press=9;await use('d_drill');t('drill',[H()[0],C.press],[20,9]);
P('diver');await use('d_shard');C.press=18;const dh=G.hp;C.p.block=99;await endTurn();t('shard',[H()[0],G.hp<=dh-3],[12,true]);
P('diver');C.p.block=20;await use('d_heavy');t('heavy',H()[0],22);
P('diver');C.press=12;G.hp=40;await use('d_slow');t('come up',[G.hp,C.press,B()],[50,0,6]);
P('diver');await use('d_regul');C.press=3;await use('d_jet');t('regulator',[B(),H()[0]+H()[1]],[4,18]);
P('diver');C.press=10;await use('d_geyser');t('geyser',H()[0]+H()[1],60);
P('diver');await use('d_pump');C.press=4;await use('d_puff');t('pump',C.press,4);await use('d_puff');t('pump once a turn',C.press,0);
P('diver');C.vents=2;C.spent=1;t('dead weight',cost(make('d_dead')),1);
P('salt');C.tides=2;await use('s_lap');t('lap',H()[0],9);
P('salt');C.en[0].st.brine=5;await use('s_brack');t('brackish',[H()[0],B()>=5],[7,true]);await use('s_open');t('open jar',C.en[0].st.brine,2);
P('salt');C.tide='flow';await use('s_both');t('come and go',[H()[0],B()],[0,8]);
P('salt');await use('s_pot');C.p.block=99;await endTurn();t('crab pot',C.en[0].st.brine,5);
P('salt');{const c=make('s_gather');C.hand=[c];C.p.block=99;await endTurn();await playCard(C.hand.find(x=>x.id==='s_gather'));t('gather grows',B(),10)}
P('salt');{const w=C.tide;await use('s_neap');C.p.block=99;await endTurn();t('neap',[C.tide===w,ps('neap')],[true,0]);C.p.block=99;await endTurn();t('neap once',C.tide!==w,true)}
P('salt');C.en[0].st.brine=9;await use('s_crust');t('crust',B()>=13,true);
P('salt');C.tideN=6;await use('s_count');t('count',H()[0],17);
P('salt');await use('s_spite');C.en[1].hp=0;C.en[0].i=0;C.hand=[];await endTurn();t('spite',C.en[0].st.brine,3);
P('salt');await use('s_flood');C.tide='ebb';C.p.block=99;await endTurn();t('flood',H()[0],8);
P('salt');C.en[0].st.brine=7;await use('s_boil');t('boil dry',[H()[0],C.en[0].st.brine],[7,7]);
P('salt');C.en[0].hp=60;C.en[0].st.brine=24;await use('s_pull');t('drowns',C.en[0].hp,0);
P('cap');await use('k_look');C.p.block=99;C.hand=[];await endTurn();t('lookout',Math.max(...C.en.map(e=>e.st.vuln||0)),1);
P('cap');X.aboard('gun');await use('k_point');t('point',H()[0]+H()[1],10);
P('cap');X.aboard('bos');X.aboard('cook');await use('k_arms');t('to arms',[C.crew.map(g=>g.j),ps('rank')],[['gun','gun'],1]);
P('cap');X.aboard('gun');X.aboard('gun');await use('k_bells');t('eight bells',[C.crew.length,H()[0]+H()[1],C.lost],[0,8,2]);
P('cap');await use('k_recruit');hurtFoe(C.en[1],999);t('recruit',C.crew.length,1);
P('cap');C.lost=3;await use('k_haunt');C.p.block=99;C.en.forEach(e=>e.i=1);await endTurn();t('haunt',H()[0]+H()[1],6);
P('cap');await use('k_table');t('table free',cost(make('k_cut')),0);await use('k_cut');t('table',[H()[0],cost(make('k_cut'))],[12,1]);
P('cap');await use('k_mate');X.aboard('gun');X.aboard('gun');await X.crewAct();t('mate',H()[0]+H()[1],16);
P('debt');X.borrow(5);await use('b_wire');t('wire early',H()[0],9);C.due=2;await use('b_wire');t('wire',H()[0],27);
P('debt');await use('b_loaded');await use('b_coin');t('loaded coin',H()[0],24);await use('b_dice');t('loaded dice',H()[0],41);await use('b_streak');t('streak',H()[0],83);
P('debt');G.gold=5;{const n=C.hand.length;await use('b_tip');t('cannot tip',G.gold,5)}
P('debt');G.gold=30;await use('b_hush');t('hush',[G.gold,C.en[0].st.weak],[18,2]);
P('debt');X.borrow(9);await use('b_partner');payDebt();t('partner',H()[0]+H()[1],7);
P('debt');{const c=make('b_ride');C.hand=[c];await playCard(c,C.en[0]);C.disc=[];C.hand=[c];await playCard(c,C.en[0]);t('let it ride',H()[0],14+26)}
P('debt');X.borrow(40);await use('b_broke');t('bankrupt',D(),[0,0]);
P('debt');await use('b_friend');X.borrow(4);C.due=1;G.hp=30;C.p.block=99;await endTurn();t('old friend',[ps('str'),G.hp],[4,30]);
G=null;C=null;for(const ch in KITS)for(let k=0;k<3;k++){newRun(ch,9,0,k);t('kit '+KITS[ch][k].n,[G.deck.length,G.relics],[10,[KITS[ch][k].relic]]);G.map=genMap();G.kind='fight';G.enc=['crab','crab'];startCombat();C.p.block=99;await endTurn();n++}
P('diver',[],['crab']);C.en[0].i=1;G.relics=['bolts'];C.press=17;C.p.block=99;{const h=G.hp;C.hand=[];await endTurn();t('bolts limit',G.hp,h)}await use('d_kick');t('bolts hit',H()[0],8);`;

const creatures = String.raw`
P('diver',[],['hermit']);C.en[0].max=C.en[0].hp=40;C.en[0].i=0;hurtFoe(C.en[0],20);t('teapot breaks',[C.en[0].ph,C.en[0].st.vuln,C.en[0].st.pot2||0,foeMove(C.en[0]).n],[1,9,0,'Where Is My Pot']);
P('diver',[],['gent']);hurtFoe(C.en[0],999);t('three rats',[C.en.map(e=>e.id),check()],[['rat','rat','rat'],null]);t('own ids',new Set(C.en.map(e=>e.uid)).size,3);for(const e of alive())hurtFoe(e,999);t('then you win',check(),'win');
P('diver',[],['pearl']);C.en[0].st={egg:3};for(let k=0;k<3;k++){C.p.block=99;await endTurn()}t('hatches',[C.en[0].id,C.en[0].hp===C.en[0].max],['hatch',true]);
P('diver',[],['cutp']);C.en[0].i=0;G.gold=100;C.p.block=99;await endTurn();t('dips',[G.gold,C.en[0].st.purse],[88,12]);hurtFoe(C.en[0],999);t('gives it back',G.gold,100);
P('diver',[],['cutp']);C.en[0].i=3;C.en[0].st.purse=20;G.gold=50;await endTurn();t('gets away',[C.over,G.gold],['win',50]);
P('diver',[],['porter']);C.en[0].st={purse:75,leaky:1};C.p.block=99;await endTurn();t('drops some',C.en[0].st.purse,60);
P('diver',[],['ray']);G.relics=['gauge0','levi','shark'];C.en[0].i=0;C.p.block=99;await endTurn();t('takes a relic',[C.gone,has('shark'),G.relics.length],['shark',false,3]);hurtFoe(C.en[0],999);t('and back',has('shark'),true);
P('diver',[],['ray']);G.relics=['gauge0','shark'];C.en[0].i=0;C.p.block=99;await endTurn();C.en[0].i=3;C.p.block=99;await endTurn();t('gone for good',[C.over,G.relics],['win',['gauge0']]);
P('diver',[],['nurse','crab']);C.en[1].hp=C.en[1].max-20;C.en[0].i=0;{const h=C.en[1].hp;C.p.block=99;C.hand=[];await endTurn();t('bandage',C.en[1].hp,h+7)}
P('diver',[],['crab','lob']);C.en[1].st={guardf:1};C.en[1].i=0;C.en[0].i=1;await use('d_torp');t('bodyguard',H()[0],5);C.p.block=99;await endTurn();t('block for friends',[C.en[0].block,C.en[1].block],[6,6]);hurtFoe(C.en[1],999);C.en[0].block=0;await use('d_torp');t('guard gone',H()[0],15);
for(const id in FOES)for(const s of[1,2]){P('debt',[],[id]);for(let k=0;k<9&&!C.over;k++){C.p.block=999;G.hp=G.max;await endTurn();n++}}`;

const pockle = String.raw`
UI.open=()=>true;const run=(a=0)=>{C=null;newRun('diver',5);for(let i=0;i<a;i++)startAct(i+1);G.screen='map'};
const room=(id,i)=>{G.ev={id,res:null,n:0,pick:counter().slice(0,2)};G.screen='event';const e=EVENTS[id],l=(typeof e.o==='function'?e.o():e.o).filter(o=>!o.when||o.when());return l[i].do()};
run();t('neutral prices',shopRate(),1);pk().mood=3;t('liked',+shopRate().toFixed(2),.79);pk().mood=-2;t('disliked',+shopRate().toFixed(2),1.2);
run();room('pock1',1);t('robbed him',[G.gold,pk().mood,pk().stole],[165,-2,1]);run(1);pk().mood=-2;G.gold=100;room('pock2',0);t('squared up',[G.gold,pk().mood],[20,1]);
run(1);room('pock2',0);t('parcel',G.deck.some(c=>c.id==='q_parcel'),true);{const r=G.relics.length;enterNode({r:0,c:0,type:'shop'});t('parcel delivered',[G.deck.some(c=>c.id==='q_parcel'),G.relics.length-r,!!G.shop.say,pk().mood],[false,1,true,2])}
run();pk().mood=3;enterNode({r:0,c:0,type:'shop'});t('under the counter',G.shop.relics.filter(x=>RELICS[x.id].r==='p').length,1);
run();G.relics.push('scales');enterNode({r:0,c:0,type:'shop'});{const p=G.shop.pots[0].p;t('scales always haggle',[haggle(),G.shop.pots[0].p],[true,Math.round(p*.75)])}
run(2);pk().mood=-3;room('pock3',0);t('fight him',[G.screen,G.enc,G.kind],['combat',['pockle'],'elite']);startCombat();for(const e of C.en)hurtFoe(e,9999);check();{const g=G.gold;t('his purse',g>=210,true)}finishCombat();t('he is done',[pk().dead,RELICS[G.reward.relic].r],[1,'p']);G.gold=0;
run(2);pk().mood=2;room('pock3',2);startCombat&&(G.enc=['thirst'],G.kind='boss',startCombat());t('a word with her',payPrice(),15);
run();for(let i=0;i<5;i++)room('bell',0),G.ev.n=i+1;run();G.ev={id:'bell',n:0};EVENTS.bell.o()[0].do();t('bell stays',[G.ev.n,G.gold,G.hp],[1,125,G.max-3]);
{let met=0;for(let s=1;s<60;s++){C=null;newRun('salt',s);for(let k=0;k<2;k++){enterNode({r:0,c:0,type:'event'});if(G.ev.id==='pock1')met++}}t('meets you by the second ? room',met,59)}
run();addCard('q_egg');for(let i=0;i<4;i++){G.kind='fight';G.enc=['crab'];startCombat();finishCombat()}t('egg hatches',has('friend'),true);
run(2);G.relics.push('shark');G.kind='fight';G.enc=['ray'];startCombat();C.en[0].i=0;C.gone='shark';C.en[0].st.swag=1;C.en[0].i=3;C.p.block=99;await endTurn();t('it got away',[G.hunt.relic,G.relics.includes('shark')],['shark',false]);finishCombat();leaveReward();
G.pos={...G.map[0].find(Boolean)};trackHunt();const at=[...G.hunt.at];t('goes to ground',[G.map[at[0]][at[1]].type,below().has(G.map[at[0]][at[1]])],['hunt',true]);trackHunt();t('stays put',G.hunt.at,at);
enterNode(G.map[at[0]][at[1]]);startCombat();t('cornered',[C.en[0].st.swag,C.gone,has('shark')],[1,'shark',false]);C.en[0].i=3;t('cannot run',foeMove(C.en[0]).n,'Swipe');hurtFoe(C.en[0],9999);check();finishCombat();t('relic back',[has('shark'),G.hunt],[true,null]);
run(2);G.hunt={id:'ray',relic:'shark',gold:0,at:null};G.pos={r:8,c:0};trackHunt();t('last chance',[G.relics.includes('shark'),G.hunt],[true,null]);
run(2);G.pos={...G.map[0].find(Boolean)};G.hunt={id:'octo',relic:'shark',gold:0,at:null};trackHunt();const den=[...G.hunt.at];C={gone:'duck'};G.relics.push('duck');getAway({id:'ray',st:{swag:1}});t('a second thief',[G.map[den[0]][den[1]].type,has('shark'),has('duck'),G.hunt.relic],['fight',true,false,'duck']);C=null;G.hunt=null;G.map[den[0]][den[1]].type='hunt';enterNode(G.map[den[0]][den[1]]);t('an empty den is a fight',G.enc.length>0,true);
run(2);G.grow=undefined;G.kind='fight';for(const r of Object.keys(RELICS).filter(r=>'b'.includes(RELICS[r].r))){t('a bargain is never random '+r,Array.from({length:60},randRelic).includes(r),false)}
P('diver',['d_kick'],['crab']);G.relics=['glassh'];await use('d_kick');t('glass harpoon',H()[0],Math.floor(6*1.4));t('and it cuts both ways',calcHit(C.en[0],null,8),10);G.relics=['cement'];C.hand=[];C.en[0].i=1;await endTurn();t('cement shoes',[C.p.block,C.hand.length<=4],[8,true]);
run(2);G.relics=['snob'];t('the monocle',rollCards('fight',3).map(c=>CARDS[c.id].r),['r']);G.relics=['barn','tally','stubb','dough'];G.kind='elite';G.enc=['crab'];G.act=0;startCombat();t('tally starts at 4',C.p.block,4);C.en.forEach(e=>e.hp=0);C.over='win';finishCombat();leaveReward();t('they grow',[grown('barn'),grown('tally'),grown('stubb')],[1,1,1]);
run(2);G.relics=['vow'];G.kind='boss';G.act=0;G.enc=['moray'];startCombat();C.en.forEach(e=>e.hp=0);C.over='win';finishCombat();t('two bargains after a boss',[G.reward.deal.length,G.reward.gold,G.reward.deal.every(r=>RELICS[r].r==='b')],[2,0,true]);
P('cap',['k_cut'],['crab']);X.aboard('gun');X.aboard('cook');{const h=H()[0],d=C.hand.length;C.draw=[make('k_cut'),make('k_cut')];t('an order is free',[canOrder(),giveOrder(C.crew[0]),H()[0]-h,C.energy],[true,true,jobVal(C.crew[0]),9]);t('one a turn',[canOrder(),giveOrder(C.crew[1])],[false,false]);C.turn++;giveOrder(C.crew[1]);t('the cook draws now',[C.hand.length-d,C.fed],[1,0])}
P('diver',['d_kick','d_kick','d_kick','d_kick','d_kick','d_brace'],['captain']);C.energy=9;C.en[0].st={parry:2};await use('d_kick');t('en garde',[H()[0],C.en[0].st.parry],[3,1]);await use('d_kick');t('guard down',[C.en[0].st.parry,C.en[0].st.vuln],[0,2]);
P('diver',['d_kick','d_kick','d_brace','d_kick','d_kick'],['mender']);C.energy=9;C.p.st.dance=1;{const h=G.hp;await use('d_kick');await use('d_brace');await use('d_kick');t('dancing in step',G.hp,h);await use('d_kick');t('out of step',G.hp,h-4);C.p.st.dance=0;C.p.st.netted=1;await use('d_kick');t('the net',G.hp,h-7)}
P('diver',['d_kick'],['coat']);C.en[0].i=C.en[0].st.x=FOES.coat.m.findIndex(m=>m.echo);t('your own trick waits',foeMove(C.en[0]).d,6);C.big=17;t('and learns',foeMove(C.en[0]).d,17);C.big=99;t('but not too much',foeMove(C.en[0]).d,30);
P('diver',[],['collect']);C.en[0].st={bone:1};C.p.st.brittle=1;C.p.block=99;hurtMe(5);t('blocked bones',C.en[0].st.bone,1);C.p.block=0;hurtMe(5);t('hold still',C.en[0].st.bone,2);
P('diver',['seed'],['forest','stalk']);C.en[1].hp=0;C.en[0].i=0;G.hp=80;C.hand=[make('seed')];await endTurn();t('a seed regrows a stalk',C.en[1].hp>0,true);
for(const id in EVENTS)for(const m of[-2,0,2])for(const g of[0,300]){for(let i=0;i<8;i++){run(id==='pock3'?2:1);G.gold=g;pk().mood=m;G.deck.push(make('omen'));G.ev={id,res:null,n:0,pick:counter().slice(0,2)};G.screen='event';const e=EVENTS[id],l=(typeof e.o==='function'?e.o():e.o).filter(o=>(!o.when||o.when())&&(!o.if||o.if()));if(!l.length)bad.push(id+' has no way out at mood '+m+' with '+g+' pearls');if(i>=l.length)break;await l[i].do();if(!(G.hp>0&&G.gold>=0))bad.push(id+' option '+i+' breaks HP or pearls');n++}}`;

const foils = String.raw`
const foe=(id)=>C.en.find(e=>e.id===id);
P('diver',[],['mort','dot']);C.en.forEach(e=>e.st={spat:1});{const h=G.hp;C.p.block=0;await endTurn();t('he throws it at her, she hits you',[400-foe('dot').hp,h-G.hp,foe('mort').hp],[7,13,400]);}
await endTurn();t('then they swap',[400-foe('mort').hp,400-foe('dot').hp],[8,7]);
hurtFoe(foe('dot'),9999);t('grief first',[foe('mort').ph,foeMove(foe('mort')).n,foe('mort').st.grief],[1,'Sits Down',1]);C.p.block=99;await endTurn();t('then fury',[foeMove(foe('mort')).n,foe('mort').st.grief],['Nobody to Shout At',0]);
P('diver',[],['mort','dot']);C.en.forEach(e=>e.st={});foe('mort').hp=5;foe('mort').i=1;foe('dot').i=1;await endTurn();t('an ex can be the one who does it',[foe('mort').hp,foeMove(foe('dot')).n],[0,'Puts Down the Pan']);
P('diver',[],['mort','dot']);C.en.forEach(e=>e.st={});foe('dot').hp=5;foe('mort').i=0;C.p.block=99;await endTurn();t('grief is not skipped',foeMove(foe('mort')).n,'Sits Down');
P('diver',[],['gulp']);C.en[0].i=3;C.p.block=99;await endTurn();t('swallowed',[C.en[0].ph,C.en[0].st.belly,C.p.st.acid,foeMove(C.en[0]).n],[1,44,5,'Churn']);
{await use('d_kick');t('soft in here',[H()[0],C.en[0].st.belly],[9,35]);const h=G.hp;C.p.block=99;t('acid is counted',incoming().self,5);C.hand=[];await endTurn();t('acid',[h-G.hp,C.p.st.acid],[5,7]);const g=G.gold;hurtFoe(C.en[0],60);t('cut out',[C.en[0].ph,C.en[0].st.vuln,C.p.st.acid,G.gold-g,foeMove(C.en[0]).n],[0,2,0,20,'Gape']);}
P('diver',[],['ferry']);C.en[0].hp=300;G.gold=100;t('he asks for pearls',[tollOf(),payPrice(),canPay()],['gold',30,true]);await payFoe();t('paid',[G.gold,foeMove(C.en[0]).n,C.en[0].st.str],[70,'Much Obliged',1]);
C.p.block=99;await endTurn();UI.pick=async(t,l)=>[l[0]];C.hand=[make('d_kick')];t('he asks for a card',tollOf(),'card');await payFoe();t('he has your card',[C.hand.length,C.en[0].st.gifta,C.en[0].paid],[0,8,1]);C.p.block=99;await endTurn();C.p.block=0;const due=incoming().raw;t('he will play it',due,calcHit(C.en[0],null,20)+calcHit(C.en[0],null,8));t('he asks for blood',[tollOf(),payPrice()],['hp',6]);{const h=G.hp,e=C.en[0].hp;await payFoe();t('blood paid',[h-G.hp,C.en[0].hp-e],[6,12])}C.p.block=99;await endTurn();t('played once',C.en[0].st.gifta,0);
P('diver',[],['ferry']);C.p.block=0;{const h=G.hp;await endTurn();t('refusing costs',h-G.hp,26)}G.hp=5;C.en[0].i=2;t('he cannot ask for your last',canPay(),false);
P('diver',[],['grudge2']);C.en[0].st={keeps:1};C.en[0].i=0;await use('d_kick');await use('d_kick');t('on the tab',calcHit(C.en[0],null,5),7);C.p.block=99;await endTurn();t('tab paid',C.en[0].st.count,0);
P('diver',[],['pale']);C.en[0].st={asleep:3};C.en[0].i=0;hurtFoe(C.en[0],31);t('woken early',[C.en[0].ph,C.en[0].st.vuln,C.en[0].st.asleep],[1,2,0]);
P('diver',[],['pale']);C.en[0].st={asleep:1};C.en[0].i=0;await endTurn();t('wakes by itself',[C.en[0].ph,C.en[0].st.str,C.en[0].st.vuln||0,foeMove(C.en[0]).n],[1,2,0,'Who Woke Me']);
P('diver',[],['gloom']);C.en[0].st={eats:1};C.p.block=99;await use('d_brace');await use('d_kick');await endTurn();t('eats the last card',C.exh.map(c=>c.id),['d_kick']);
// the map: one marked monster, always avoidable, and the Ferryman before the Duchess
{let none=0;for(let i=0;i<400;i++){newRun('diver',i+1);G.act=i%3;G.map=genMap();const m=G.map.flat().filter(n=>n?.type==='mark');if(!m.length)none++;if(m.length>1)bad.push('two marked monsters');for(const n of m){if(!n.relic||!n.enc)bad.push('a marked monster guards nothing');if(G.map[n.r-1].some(p=>p&&p.type!=='cut'&&p.to.includes(n.c)&&p.to.length<2))bad.push('a marked monster cannot be avoided')}}n++;if(none>40)bad.push('no marked monster on '+none+' of 400 maps')}
newRun('diver',3);G.act=2;G.map=genMap();G.pos={r:8,c:0};t('the Ferryman waits',nextNodes()[0].type,'ferry');enterNode(nextNodes()[0]);startCombat();C.en[0].hp=0;C.over='win';G.hp=10;finishCombat();t('he lets you sleep',G.hp>10,true);leaveReward();t('then the Duchess',[G.screen,nextNodes()[0].type],['map','boss']);enterNode(nextNodes()[0]);t('it is her',G.enc,['thirst']);
newRun('diver',3);G.foil=undefined;G.act=2;G.map=genMap();G.pos={r:8,c:0};t('an old save goes straight to her',[nextNodes()[0].type,bossOf(0)[0]],['boss','mender']);
newRun('diver',3);UI.open=()=>false;{let g=0;for(let i=0;i<60;i++){newRun('diver',i+1);if(G.foil[1])g++}t('Fathom first',g,0)}
newRun('diver',5);G.act=1;G.map=genMap();G.dare=2;G.pos=null;const nd=nextNodes()[0];enterNode(nd);t('stakes',[G.stake,G.dare],[2,0]);G.enc=['hand'];startCombat();t('doubled',C.en[0].st.str,4);C.en[0].hp=0;C.over='win';G.relics=[];finishCombat();t('worth it',[G.reward.gold>=42,G.reward.cards.every(c=>c.up),G.reward.cards.some(c=>CARDS[c.id].r==='r'),!!G.reward.potion],[true,true,true,true]);`;

// Every card can be played, both upgrades too, without an error or a number that is not a number
// Found in the big bug check of Jan 1 2027
const fixed = String.raw`
const ends=async()=>{const h=G.hp,w=incoming().net,was=JSON.stringify([C,G]);incoming();t('looking changes nothing',JSON.stringify([C,G])===was,true);let at=null;const o=startTurn;startTurn=()=>{at=G.hp;return o()};await endTurn();startTurn=o;return[h-at,w]};
P('salt');C.p.st.flood=8;C.tide='flow';C.hand=[];C.en.forEach(e=>e.i=1);{const[a,b]=await ends();t('warning counts Let It In',a,b)}
P('diver',[],['moray','moray']);C.hand=[];C.en[0].i=1;C.en[1].i=0;{const[a,b]=await ends();t('warning counts a friend\'s Strength',a,b)}
P('diver',[],['port','star']);C.hand=[];C.en[0].i=1;C.en[1].i=1;{const[a,b]=await ends();t('warning counts Vulnerable from the first one',a,b)}
P('diver',[],['collect']);C.en[0].st={bone:1};C.en[0].i=3;C.p.st.brittle=2;C.hand=[];{const[a,b]=await ends();t('warning counts Hold Still',a,b)}
P('diver');G.relics=['net','coat'];C.hand=[make('silt')];C.en.forEach(e=>e.i=1);{const[a,b]=await ends();t('warning knows the coat comes after the net',a,b)}
P('cap');C.p.st.mate=1;C.p.st.twice=1;X.aboard('bos');C.hand=[];C.en.forEach(e=>e.i=1);{const[a,b]=await ends();t('warning counts every Bosun turn',a,b)}
P('cap');X.aboard('cook');C.p.st.cover=3;C.hand=[];C.en.forEach(e=>e.i=1);{const[a,b]=await ends();t('cover needs a ghost',a,b)}
P('diver',[],['gent']);C.en[0].st={coats:1,brine:999};C.p.block=99;await endTurn();t('rats are ready after Brine opens the coat',C.en.map(e=>e.fresh),[0,0,0]);
P('diver',[],['pearl']);G.stake=2;C.en[0].st={egg:1};C.p.block=99;await endTurn();t('what hatches keeps the stakes',[C.en[0].st.str,C.en[0].hp>=Math.floor(104*1.06*1.45)],[2,true]);G.stake=0;
P('diver',['q_bottle']);G.relics=Object.keys(RELICS).filter(r=>'curf'.includes(RELICS[r].r)&&r!=='whale');G.deck.find(c=>c.id==='q_bottle').q=2;G.kind='elite';G.guard='whale';C.en.forEach(e=>e.hp=0);C.over='win';finishCombat();t('a quest and an elite never give the same relic',[G.relics.filter(r=>r==='whale').length,G.reward.relic],[1,null]);
newRun('diver',5);G.relics=Object.keys(RELICS).filter(r=>'curf'.includes(RELICS[r].r)&&r!=='whale');G.hunt={id:'ray',relic:'whale',gold:0,at:null};t('a stolen relic is not handed out again',randRelic(),null);
{const see=d=>{newDaily(d);return JSON.stringify([G.map,G.relics,G.deck,G.rng])};let same=0;for(let d=0;d<40;d++){UI.open=()=>true;const a=see(d);UI.open=()=>false;same+=a===see(d)}t('the daily is the same for everyone',same,40)}`;

// v0.18: enemies you beat in different ways, cards that care what came before, cursed loot, shortcuts, bets
const trouble = String.raw`
const Z=(en,ch='diver')=>{newRun(ch,5);G.relics=[];G.map=genMap();G.kind='fight';G.enc=en;G.act=0;startCombat();C.hand=[];C.p.block=999};
const hit=(e,n)=>{UI.src='card';hurtFoe(e,n);UI.src=''};
Z(['brick']);let e=C.en[0];await endTurn();await endTurn();t('mortar keeps',e.block,14);hit(e,10);C.p.block=999;await endTurn();t('third course',e.block,13);t('the wall is what is left',foeMove(e).d,13);C.hand=[];C.p.block=0;const wh=G.hp,ws=incoming().net;await endTurn();t('wall lands',[wh-G.hp,ws,C.en[0].block],[13,13,0]);
Z(['sprat','sprat']);hit(C.en[0],99);await endTurn();t('still down',C.en[0].hp,0);C.p.block=999;await endTurn();t('back after two',C.en[0].hp,Math.ceil(C.en[0].max/2));hit(C.en[0],99);hit(C.en[1],99);check();t('together wins',C.over,'win');
Z(['eyes','snuff']);t('one polyp alone stays down',C.en[0].st.knit,0);
Z(['barrel','hand']);const hh=C.en[1].hp;hit(C.en[0],99);t('goes off among them',hh-C.en[1].hp,20);
Z(['barrel','hand']);C.p.block=999;for(let i=0;i<3;i++){C.p.block=999;await endTurn()}t('bang',[C.en[0].hp,C.en[1].hp>0,999-C.p.block>=0],[0,true,true]);
Z(['sponge']);e=C.en[0];for(let i=0;i<3;i++)hit(e,30);t('soaks',e.max-e.hp,24);hit(e,10);t('wrung out',e.max-e.hp,34);C.p.block=999;await endTurn();t('full again',e.st.soak,3);
Z(['pan','pan']);C.en[0].hp=30;C.en[1].hp=40;hit(C.en[0],10);hit(C.en[1],15);t('only the heavier',C.en.map(e=>e.hp),[30,25]);
Z(['seam']);e=C.en[0];hit(e,20);await endTurn();t('sewn up',e.hp,e.max);hit(e,24);C.p.block=999;await endTurn();t('torn',e.max-e.hp,24);
Z(['crab']);e=C.en[0];e.block=3;await endTurn();t('tight',e.st.str,2);hit(e,0);
Z(['slug']);e=C.en[0];hit(e,10);hit(e,10);hit(e,5);t('slippery',e.max-e.hp,18);
Z(['gull','gull','gull']);hit(C.en[0],C.en[0].hp+6);t('pops',C.en.slice(1).map(e=>e.max-e.hp),[6,6]);
Z(['pike']);e=C.en[0];e.i=1;e.block=5;hit(e,6);t('caught out',foeMove(e).n,'Caught Out');C.p.block=0;const ph=G.hp;await endTurn();t('loses the move',[ph-G.hp,e.i,e.st.dazed],[0,2,0]);
Z(['cannon']);e=C.en[0];C.p.block=999;await endTurn();C.p.block=999;await endTurn();t('lit',e.st.lit,16);hit(e,e.block+16);t('out',e.st.dazed,1);
Z(['hand']);e=C.en[0];hit(e,e.hp+2);t('gets up',e.hp,Math.ceil(e.max/3));hit(e,e.hp);t('once',e.hp,0);Z(['hand']);e=C.en[0];hit(e,e.hp+6);t('stays down',e.hp,0);
Z(['figure']);e=C.en[0];C.cur=null;t('first',calcHit('p',e,5),5);hit(e,5);hit(e,5);t('splits',calcHit('p',e,5),9);
Z(['worm']);e=C.en[0];e.st.str=6;hit(e,22);t('steam',e.st.str,0);
Z(['pod']);e=C.en[0];e.block=4;hit(e,40);t('plated',[e.block,e.max-e.hp],[0,0]);
Z(['squid']);e=C.en[0];e.i=1;hit(e,25);t('arms',foeMove(e).x,2);
// order
P('diver');C.press=5;await use('d_blow');await use('d_snap');t('snap',[B(),C.press],[7,5]);
P('diver');await use('d_snap');t('snap alone',[B(),C.press],[7,0]);
P('diver');await use('d_brace');await use('d_trail');const a1=H()[0];await use('d_bear');await use('d_trail');t('trail',[a1,H()[0]-a1],[7,11]);
P('diver');C.press=3;await use('d_blow');const en1=C.energy;await use('d_kettle2');t('kettle whistle',C.energy-en1,1);
P('diver');C.press=10;await use('d_blow');const a2=H()[1];await use('d_after');t('aftershock',H()[1]-a2,26);
P('salt');await use('s_twist');const se=C.energy;await use('s_crest');t('crest',C.energy-se,0);
P('salt');await use('s_lick');const sb=C.en[0].st.brine;await use('s_rime');t('rime',C.en[0].st.brine,(sb+6)*2);
P('salt');C.tide='ebb';await use('s_twist');await use('s_seventh');t('seventh',C.en[1].st.brine,5);
P('cap');await use('k_look');await use('k_ho');t('all hands',B(),18);
P('cap',[],['crab']);{const h=H()[0];await use('k_muster');t('muster comes aboard shooting',[H()[0]-h,C.crew.length,B()],[4,1,5]);X.aboard('bos');X.aboard('cook');const k=H()[0];await use('k_muster');t('no room: he fires once and leaves',[H()[0]-k,C.crew.length],[4,3])}
P('cap');X.aboard('gun');await use('k_mutiny');const ks=H()[1];await use('k_splash');t('splash',H()[1]-ks,14);
P('cap');X.aboard('gun');await use('k_mutiny');await use('k_rise');t('rise',C.crew.map(g=>g.j),['gun']);
P('debt');await use('b_ante');const ba=H()[0];await use('b_flash');t('flash',H()[0]-ba,14);
P('debt');await use('b_ante');await use('b_sober');t('sober',[B(),C.owe],[7,0]);
P('debt');C.owe=20;C.due=3;payDebt();const be=C.energy;await use('b_receipt');t('receipt',C.energy-be,1);
P('debt');await use('b_ante');await use('b_bolt');t('bolt',[B(),C.due],[12,6]);
P('debt');await use('b_ante');await endTurn();t('a new turn forgets',lately('borrow'),false);
// cursed
P('diver',['x_letter']);{const c=[...C.hand,...C.draw].find(c=>c.id==='x_letter');C.draw=C.draw.filter(x=>x!==c);C.hand=[c];const h=G.hp;await playCard(c);t('letter costs more',h-G.hp,1);t('and remembers',vals(G.deck.find(c=>c.id==='x_letter')).h,2)}
for(const r in RELICS)if(RELICS[r].r==='h'){newRun('diver',5);G.relics=[r];G.hp=3;G.gold=0;for(let i=0;i<9;i++){G.kind='fight';G.enc=['crab'];startCombat();t(r+' never kills you at the door',G.hp>0,true);C.en[0].hp=0;C.over='win';finishCombat();G.hp=3}}
newRun('diver',5);G.relics=[];takeCursed('xcrown');const win=()=>{C.en.forEach(e=>e.hp=0);C.over='win';finishCombat()};const nxt=()=>{G.kind='fight';G.enc=['crab'];startCombat()};
nxt();await endTurn();t('not yet',C.en.length,1);win();nxt();win();nxt();win();t('right behind you',followIn(),1);nxt();C.p.block=999;await endTurn();t('joins',C.en.map(e=>e.id),['crab','stalk1']);hurtFoe(C.en[1],999);t('driven off',G.follow.v,1);win();t('stays away a while',followIn(),4);
nxt();win();nxt();win();nxt();win();nxt();C.p.block=999;await endTurn();t('a bigger part',C.en[1].id,'stalk2');hurtFoe(C.en[0],999);check();t('leaves with the others',C.over,'win');finishCombat();t('but not for long',followIn(),3);
G.relics=[];t('nothing cursed, nothing follows',followIn(),0);
// shortcuts
{let got=0;for(let i=0;i<300;i++){newRun('diver',i+1);G.act=i%3;G.map=genMap();const l=G.map.flat().filter(n=>n?.type==='cut');if(G.act===2){if(l.length)bad.push('a shortcut in Act 3');continue}got+=l.length;for(const c of l){if(!c.to.length||c.to.some(x=>!G.map[hop(c)]?.[x]))bad.push('a shortcut to nowhere');if(!G.map[c.r-1].some(p=>p&&p.to.includes(c.c)))bad.push('a shortcut nobody can reach');G.pos={r:c.r,c:c.c};if(nextNodes()[0].r!==c.r+3)bad.push('a shortcut that is not short')}}n++;if(got<160)bad.push('only '+got+' shortcuts on 200 maps')}
newRun('diver',5);enterCut({way:'chase'});startCombat();for(let i=0;i<4;i++){C.p.block=999;C.hand=[];await endTurn()}t('got away',[C.over,C.fled],['win',1]);finishCombat();t('no relic for running',[G.reward.relic,G.elites],[undefined,0]);
newRun('diver',5);enterCut({way:'brute',enc:['warden']});startCombat();win();t('the big one pays',[!!G.reward.relic,CARDS[G.reward.cards[0].id].r],[true,'r']);
newRun('diver',5);enterCut({way:'squeeze'});t('squeeze',[G.screen,SQUEEZE().some(o=>!o.if||o.if())],['squeeze',true]);
// bets
const bet=i=>{newRun('diver',5);G.relics=[];G.gold=100;G.bet=i;G.pos=null;enterNode(nextNodes()[0]);startCombat()};
bet(1);t('stake paid',[G.gold,G.wager.k],[70,'clean']);win();t('clean pays',G.reward.notes.some(n=>n.includes('60')),true);
bet(1);hurtMe(1,true);win();t('blood loses',G.reward.notes.some(n=>n.includes('lost')),true);
bet(2);t('one hand tied',C.energy,2);bet(3);t('no easy money',G.wager,null);`;

const everyCard = String.raw`
for(const id in CARDS){const d=CARDS[id];if(!CHARS[d.c])continue;for(const up of[0,1,2]){try{P(d.c);C.owe=9;C.due=5;C.press=6;C.crew=[{uid:'g1',j:'gun'}];await use(id,up);n++;if(![C.p.block,C.energy,C.press,C.owe,...C.en.map(e=>e.hp)].every(Number.isFinite))bad.push(id+up+': made something that is not a number')}catch(e){bad.push(id+up+': '+e.message)}}}`;

export async function rules() {
  const out = [[], 0];
  for (const [name, code] of Object.entries({
    builds,
    places,
    debtor,
    more,
    creatures,
    pockle,
    foils,
    fixed,
    trouble,
    everyCard,
  })) {
    const r = await inGame(`${setup}${code}\nreturn {bad,n}`);
    out[0].push(...r.bad.map(b => `${name}: ${b}`));
    out[1] += r.n;
  }
  return [out[0], `${out[1]} checks`];
}

// All game content lives here. Change numbers, names and text freely; engine.js reads it.
// Card: n name, y type (A attack, S skill, P power, X status, Q quest), cost, r rarity, t needs a target,
//       v values, u upgraded values (cost and k can change too), k keywords, i motif in art.js, do effect.
const KEYWORDS={
 Block:'Soaks up damage before your HP does. Whatever is left falls off at the start of your next turn.',
 Eager:'Always in your opening hand.',
 Pressure:'The Diver\'s resource. Vent cards spend all of it. End a turn above your limit (15) and you lose HP equal to the excess.',
 Vent:'Spend all your Pressure for a bigger effect. At 10 or more it is a Burst, and every point counts double.',
 Burst:'Vent 10 or more Pressure at once and every point counts double.',
 Spend:'Pay this much Pressure for the extra effect. It is not a Vent, and it only happens if you have enough.',
 Tide:'Switches between Ebb and Flow at the start of each turn, and whenever a card turns it.',
 Ebb:'This bonus works while the current pulls away from shore.',Flow:'This bonus works while the current runs toward shore.',
 Brine:'Loses this much HP at the start of its turn, then Brine drops by 1. Ignores Block.',
 Strength:'Every hit deals this much more damage. Lasts all fight.',Dexterity:'Every card that gives Block gives this much more. Lasts all fight.',
 Vulnerable:'Takes 50% more damage from attacks. The number is how many turns it lasts.',Weak:'Attacks deal 25% less damage. The number is how many turns it lasts.',Frail:'Cards give 25% less Block. The number is how many turns it lasts.',
 Exhaust:'Gone until the end of combat once played.',Retain:'Stays in your hand at end of turn.',Ethereal:'Exhausts if still in your hand at end of turn.',
 Thorns:'Deals this much damage back on every hit.',
 Gunner:'A ghost. At the end of your turn he hits the enemy with the least HP for 4.',
 Bosun:'A ghost. At the end of your turn he gives you 3 Block.',
 Cook:'A ghost. At the end of your turn he puts something on, and you draw 1 more next turn.',
 Lookout:'A ghost. At the end of your turn he points at the enemy with the most HP, and it is Vulnerable on your next turn.',
 Overboard:'You may send one of your ghosts over the side for the bigger effect. You pick which one. He is gone for this fight, and so is his work.',
 Rank:'Your Gunners hit for this much more and your Bosuns Block this much more.',
 Cover:'The next attack that would hit you takes a ghost instead.',
 Borrow:'You owe this much more. Everything you owe is due 5 turns after you first borrow. Then the Collector takes it out of you as damage, and Block does not help. Win the fight and the debt is gone.',
 Repay:'You owe this much less. You can also tap Repay by the ledger: 1 energy pays off 7.',
 Pin:'Move this much of your debt onto an enemy, and the Collector makes them pay it now. Ignores Block. You can only pin what you owe.'};
// One short line for each word. The full text above is behind the More button.
const SHORT={Eager:'Always in your first hand.',Pressure:'Vent cards spend it. Going over your limit hurts.',Vent:'Spends all your Pressure.',Burst:'At 10 or more Pressure, it counts double.',Spend:'Pay this much Pressure, if you have it, for more.',Tide:'Switches between Ebb and Flow each turn.',Ebb:'Works while the tide goes out.',Flow:'Works while the tide comes in.',
 Block:'Stops damage until your next turn.',Brine:'Loses this much HP each turn, then it drops by 1.',Strength:'Hits deal this much more.',Dexterity:'Cards give this much more Block.',Vulnerable:'Takes 50% more damage.',Weak:'Deals 25% less damage.',Frail:'Gets 25% less Block.',
 Exhaust:'Gone for the rest of the fight.',Retain:'Stays in your hand.',Ethereal:'Gone if you don\'t play it.',Thorns:'Hits you back.',Gunner:'Hits the weakest enemy for 4 each turn.',Bosun:'Gives you 3 Block each turn.',Cook:'You draw 1 more each turn.',Lookout:'Makes the biggest enemy Vulnerable.',Overboard:'Give up a ghost for the bigger effect.',Rank:'Gunners and Bosuns do this much more.',Cover:'A ghost takes the next hit.',Borrow:'Pay it back within 5 turns or it hits you.',Repay:'You owe this much less.',Pin:'An enemy pays this much of your debt.'};
// The Drowned Captain's crew. Up to three aboard; a fourth has no room, so he does his job once and leaves.
const JOBS={gun:{n:'Gunner',v:4,i:'bomb'},bos:{n:'Bosun',v:3,i:'plate'},cook:{n:'Cook',v:1,i:'jar'},look:{n:'Lookout',v:2,i:'spyglass'}};
const STATUS={
 str:{n:'Strength',i:'fist'},dex:{n:'Dexterity',i:'plate'},vuln:{n:'Vulnerable',i:'eye',bad:1},weak:{n:'Weak',i:'feather',bad:1},frail:{n:'Frail',i:'glass',bad:1},
 brine:{n:'Brine',i:'drop',bad:1},thorns:{n:'Thorns',i:'urchin'},
 grudge:{n:'Grudge',i:'crown',d:n=>`She counts all ${n} of your relics as stolen. Every 3 give her 1 Strength, and each one gives her 3 HP.`},
 air:{n:'Air Left',i:'bottle',bad:1,d:n=>`${n} more turn${n>1?'s':''} of good air. After that you lose 3 HP at the start of every turn.`},
 noair:{n:'Out of Air',i:'lungs',bad:1,flag:1,d:()=>'Lose 3 HP at the start of every turn. Finish this.',turn:()=>X.lose(3)},
 shell:{n:'Shell',i:'shell',flag:1,d:()=>'Hits of less than 10 bounce off. One hit of 10 or more cracks it for good. Brine soaks through.'},
 wary:{n:'Wary',i:'eye',flag:1,d:()=>'After you play an Attack it shuts, and Attacks do nothing until you play a Skill or a Power.'},
 closed:{n:'Shut',i:'plate',flag:1,d:()=>'Attack cards do nothing. Play a Skill or a Power to open it.'},
 bond:{n:'Never Alone',i:'lamp',flag:1,d:()=>'If only one lamp goes out, the other relights it at the end of your turn. Put both out in the same turn.'},
 thick:{n:'Thick Kelp',i:'kelp',flag:1,d:()=>'Your first Attack each turn does half damage. So does the first creature that attacks you.'},
 bones:{n:'Falling Bones',i:'skull',d:n=>`${n>1?`In ${n} turns`:'At the end of this turn'}, bones fall and hit everyone for 12. That includes you and them. Block helps.`},
 rooted:{n:'Behind the Stalks',i:'kelp',flag:1,d:()=>'Your hits do half damage while any Stalk stands.'},
 bone:{n:'Bone Armor',i:'plate',d:n=>`Gains ${n*4} Block each turn and hits ${n} harder. Break through all its Block and 2 pieces fall off.`},
 loot:{n:'Stolen',i:'hook',d:n=>`Holding ${n} of your cards. Beat it to get ${n>1?'them':'it'} back.`},
 purse:{n:'Pearls',i:'coin',d:n=>`Holding ${n} pearls. Beat it before it gets away and they are yours.`},
 leaky:{n:'Dropping Things',i:'coin',flag:1,d:()=>'Drops 15 pearls every turn. Be quick.'},
 swag:{n:'Has Your Relic',i:'hook',flag:1,d:()=>'The relic does nothing while it is gone. Beat the thief before it leaves, or it is gone for good.'},
 guardf:{n:'Bodyguard',i:'plate',flag:1,d:()=>'While this one stands, your hits on the others do half damage.'},
 egg:{n:'Hatching',i:'shell',d:n=>`${n>1?`Hatches in ${n} turns`:'Hatches at the end of this turn'} into something much worse. Break it first.`},
 pot2:{n:'Teapot',i:'jar',flag:1,d:()=>'At half HP the teapot breaks. Without it, it is Vulnerable and very upset.'},
 coats:{n:'Suspiciously Tall',i:'rope',flag:1,d:()=>'Beat him and you find out who was in the coat.'},
 // what the bosses do to you
 parry:{n:'En Garde',i:'hook',d:n=>`The next ${n} hit${n>1?'s do':' does'} half damage. Get through them all and he is Vulnerable for 2 turns. Use up your small hits first.`},
 netted:{n:'Netted',i:'net',bad:1,flag:1,d:()=>'This turn, every card after your 4th costs you 3 HP.'},
 brittle:{n:'Hold Still',i:'skull',bad:1,flag:1,d:()=>'Until his next turn is over, every hit that gets through your Block gives him another piece of Bone Armor.'},
 dance:{n:'Her Dance',i:'crown',bad:1,flag:1,d:()=>'This turn, take turns: an Attack, then anything else, then an Attack. Play two of a kind in a row and lose 4 HP.'},
 spat:{n:'Not Speaking',i:'knot',flag:1,d:()=>'These two throw things at each other as often as at you. When one goes down, the other sits out a turn in grief, then gets furious.'},
 grief:{n:'Grieving',i:'heart',flag:1,d:()=>'Does nothing this turn but sit there. Next turn: furious.'},
 belly:{n:'Belly',i:'heart',d:n=>`You are inside it. Your hits do 50% more in here. Deal ${n} more damage and you cut your way out, and it is Vulnerable for 2 turns.`},
 acid:{n:'Stomach Acid',i:'drop',bad:1,d:n=>`At the end of your turn, lose ${n} HP. Block does not help. 2 more every turn you stay in here.`},
 gifta:{n:'Has Your Card',i:'n_fight',d:n=>`On his next turn he plays the Attack you gave him, for ${n} more damage.`},
 giftb:{n:'Has Your Card',i:'plate',d:n=>`On his next turn he plays the card you gave him and gains ${n} Block.`},
 keeps:{n:'Keeps Count',i:'tally',flag:1,d:()=>'Every card you play makes its next attack hit 1 harder.'},
 count:{n:'On the Tab',i:'tally',d:n=>`Its next attack hits ${n} harder. Then it starts counting again.`},
 asleep:{n:'Asleep',i:'moon',d:n=>`Wakes in ${n} turn${n>1?'s':''}, stronger every turn it sleeps. Deal it 30 damage and it wakes early, Vulnerable for 2 turns.`},
 eats:{n:'Still Hungry',i:'tooth',flag:1,d:()=>'It eats the last card you play each turn. That card is gone for the rest of the fight, so finish on one you can spare.'},
 // how you have to beat them
 mortar:{n:'Mortar',i:'crate',flag:1,d:()=>'Its Block never falls off, and it keeps adding more. Then it pushes the wall over on you: the more Block left, the harder it lands. Be quick.'},
 knit:{n:'Close Harmony',i:'knot',flag:1,d:()=>'Any of them that goes down is back 2 turns later with half its HP, as long as another one still stands. Finish them together.'},
 keg:{n:'Lit Fuse',i:'bomb',flag:1,d:()=>'Goes off on you when the fuse runs out. Beat it first and it goes off among them: 20 damage to ALL the other enemies.'},
 soak:{n:'Soaks It Up',i:'drop',d:n=>`No hit does more than 8 to it. ${n} more hit${n>1?'s':''} this turn and it is wrung out, and takes full damage until your next turn.`},
 even:{n:'Kept Even',i:'anchor',flag:1,d:()=>'Only the one with more HP can be hurt. If they are level, either can.'},
 stitch:{n:'Stitches',i:'ribbon',d:n=>`Deal it ${n} more damage this turn, or it sews up everything you did to it this turn.`},
 tight:{n:'Tight-Fisted',i:'fist',flag:1,d:()=>'If it still has Block when its turn comes, it gains 2 Strength. Break the Block.'},
 slip:{n:'Slippery',i:'worm',flag:1,d:()=>'The next hit on it does half damage. Then one does full, then half again. Waste a small hit first.'},
 pop:{n:'Full of Air',i:'bubble',flag:1,d:()=>'Beat it with damage to spare and it pops: the rest of that hit goes to ALL the other enemies.'},
 lurk:{n:'In Ambush',i:'kelp',flag:1,d:()=>'Break all of its Block and it loses its next move.'},
 lit:{n:'Fuse Burning',i:'bomb',d:n=>`Deal it ${n} more damage before it fires and the fuse goes out.`},
 dazed:{n:'Caught Out',i:'whirl',flag:1,d:()=>'Does nothing this turn.'},
 getup:{n:'Not Dead Enough',i:'skull',d:n=>`Gets back up once with a third of its HP, unless the blow that beats it has ${n} or more damage to spare.`},
 split:{n:'Rotten Wood',i:'crate',flag:1,d:()=>'Each hit on it does 2 more than the one before, until your turn ends.'},
 hose:{n:'Full of Steam',i:'steam',d:n=>`Deal it ${n} more damage this turn and it loses all its Strength.`},
 plated:{n:'Curled Up',i:'shell',flag:1,d:()=>'While it has Block, no hit gets past it, however big. Break the Block with something small first.'},
 arms:{n:'Eight Arms',i:'whirl',flag:1,d:()=>'Every 12 damage you do to it in a turn takes one hit off Eight Arms.'},
 hunts:{n:'It Followed You',i:'eye',flag:1,d:()=>'It came for your cursed loot. Drive it off for pearls, and it comes back stronger. Beat the others and it sinks away by itself, but not for long.'},
 chase:{n:'Just Get Away',i:'boot',d:n=>`Last ${n} more turn${n>1?'s':''} and you are out. Beat it before that and you get the relic too.`},
 // player powers
 tether:{n:'Tether',i:'rope',d:n=>`Next turn, gain ${n} Pressure.`,turn:n=>{C.p.st.tether=0;X.press(n)}},
 shard:{n:'Cracked Glass',i:'glass',d:n=>`End your turn over your Pressure limit to deal ${n} times the excess to ALL enemies.`},
 regul:{n:'Regulator',i:'valve',d:n=>`Whenever you Spend Pressure, gain ${n} Block and deal ${n} damage to a random enemy.`,spent:n=>{X.rawBlock(n);if(alive().length)X.raw(one(alive()),n)}},
 pump:{n:'Perpetual Pump',i:'valve',d:n=>`The first time you Vent each turn, gain ${n} Pressure back.`,vent:n=>{if(C.pumpT!==C.turn){C.pumpT=C.turn;X.press(n)}}},
 pot:{n:'Crab Pot',i:'net',d:n=>`Next turn, apply ${n} Brine to ALL enemies.`,turn:n=>{C.p.st.pot=0;X.all('brine',n)}},
 neap:{n:'Neap Tide',i:'moon',flag:1,d:()=>'The Tide stays as it is at the start of your next turn.'},
 spite:{n:'Spite',i:'urchin',d:n=>`Whenever an enemy hits you, apply ${n} Brine to it.`},
 flood:{n:'Let It In',i:'door',d:n=>`At the end of your turn: Ebb, deal ${n} damage to ALL enemies. Flow, gain ${n} Block.`,end:n=>{if(X.ebb())X.rawAll(n);if(X.flow())X.rawBlock(n)}},
 recruit:{n:'Join or Drown',i:'rope',d:n=>`Whenever an enemy dies, a random ghost comes aboard and you draw ${n}.`,kill:n=>{X.aboard(one(['gun','bos','cook','look']));X.draw(n)}},
 haunt:{n:'Haunting',i:'skull',d:n=>`At the start of each turn, every ghost lost this fight, up to 6, hits a random enemy for ${n}.`,turn:n=>{for(let i=0;i<Math.min(6,C.lost)&&alive().length;i++)X.raw(one(alive()),n)}},
 mate:{n:'First Mate',i:'crown',flag:1,d:()=>'The ghost who has been aboard longest acts three times.'},
 table:{n:'Table for One',i:'spoon',flag:1,d:()=>'With no ghosts aboard, your first Attack each turn costs 0 and deals 6 more.'},
 loaded:{n:'Weighted Dice',i:'crate',flag:1,d:()=>'Your coins always land heads, and your dice always roll their best.'},
 partner:{n:'Silent Partner',i:'skull',flag:1,d:()=>'Whenever you Repay, deal that much damage to a random enemy.',repaid:(n,a)=>{if(alive().length)X.raw(one(alive()),a)}},
 kings:{n:'Kings and Fools',i:'crown',d:n=>`At the start of each turn, flip a coin. Heads: 1 energy and draw 1. Tails: Borrow ${n}.`,turn:n=>{if(X.flip()){X.energy(1);X.draw(1)}else X.borrow(n)}},
 friend:{n:'Old Friend',i:'fish',d:n=>`Whenever the Collector takes his money, gain ${n} Strength and heal ${n} HP.`,collected:n=>{X.me('str',n);heal(n)}},
 rank:{n:'Rank',i:'crown'},cover:{n:'Cover',i:'crate'},
 wake:{n:'The Wake',i:'wave',d:n=>`Whenever a ghost goes overboard, deal ${n} damage to ALL enemies.`,over:n=>X.rawAll(n)},
 crook:{n:'Crooked Table',i:'crate',d:n=>`Whenever you Borrow, gain ${n} Block.`,borrow:n=>X.rawBlock(n)},
 high:{n:'High Roller',i:'doub',d:n=>`Whenever you Borrow, deal ${n} damage to ALL enemies.`,borrow:n=>X.rawAll(n)},
 credit:{n:'Good Credit',i:'coin',d:n=>`At the start of each turn, gain ${n} energy and Borrow ${n*3}.`,turn:n=>{X.energy(n);X.borrow(n*3)}},
 house:{n:'The House Wins',i:'crown',flag:1,d:()=>'When the debt comes due, ALL enemies take it first. If that finishes them, you walk away.'},
 gang:{n:'Press Gang',i:'rope',flag:1,d:()=>'At the start of each turn, a random ghost comes aboard if there is room.',turn:()=>{if(C.crew.length<3)X.aboard(one(['gun','bos','cook']))}},
 haul:{n:'The Long Haul',i:'compass',d:n=>`Gain ${n} Rank at the start of each turn.`,turn:n=>X.me('rank',n)},
 twice:{n:'The Ship Herself',i:'anchor',flag:1,d:()=>'Your ghosts act twice.'},
 lungs:{n:'Deep Lungs',i:'lungs',d:n=>`Gain ${n} Pressure at the start of each turn.`,turn:n=>X.press(n)},
 hull2:{n:'Double Hull',i:'plate',d:n=>`Gain ${n} Block whenever you Vent.`,vent:n=>X.rawBlock(n)},
 rated:{n:'Rated For It',i:'gauge',d:n=>`Your Pressure limit is ${n} higher.`},
 relief:{n:'Relief Valve',i:'valve',d:n=>`Whenever you Vent, gain ${n} energy and draw ${n}.`,vent:n=>{X.energy(n);X.draw(n)}},
 boiler:{n:'Boiler Heart',i:'heart',d:n=>`Whenever you gain Pressure, deal ${n} damage to ALL enemies.`,pressed:n=>X.rawAll(n)},
 iron:{n:'Iron Lung',i:'helmet',flag:1,d:()=>'Your Block no longer falls off.'},
 moon:{n:'Moonpull',i:'moon',d:n=>`Gain ${n} Block whenever the tide turns.`,tide:n=>X.rawBlock(n)},
 rip:{n:'Riptide',i:'wave',d:n=>`Apply ${n} Brine to ALL enemies whenever the tide turns.`,tide:n=>X.all('brine',n)},
 songs:{n:'Old Songs',i:'book',d:n=>`Draw ${n} more each turn.`},
 triple:{n:'Hold the Valve',i:'valve',flag:1,d:()=>'Your next Burst counts triple instead of double.'},
 kettle:{n:'Boiling Over',i:'steam',d:n=>`Whenever you Vent, gain ${n} Strength.`,vent:n=>X.me('str',n)},
 stone:{n:'Stone Lungs',i:'lungs',d:n=>`At the start of your turn, gain ${n} Strength if you have 10 or more Pressure.`,turn:n=>{if(C.press>=10)X.me('str',n)}},
 cure:{n:'Curing Shed',i:'jar',d:n=>`At the start of your turn, apply ${n} Brine to ALL enemies.`,turn:n=>X.all('brine',n)},
 daugh:{n:'Daughter of the Moon',i:'moon',d:n=>`Whenever the tide turns, gain ${n} Strength.`,tide:n=>X.me('str',n)},
 storm:{n:'Eye of the Storm',i:'eye',flag:1,d:()=>'Ebb and Flow both count, always.'},
 harbor:{n:'Safe Harbour',i:'lamp',flag:1,d:()=>'Your Block does not fall off at the start of your next turn.'},
 shanty:{n:'Work Song',i:'bell',flag:1,d:()=>'Whenever a ghost comes aboard, he does his job right away.'},
 climb:{n:'Climb Back Up',i:'rope',flag:1,d:()=>'At the start of your turn, the last ghost you threw overboard climbs back.',turn:()=>{if(C.back&&C.crew.length<3){const j=C.back;C.back=null;X.aboard(j)}}},
 dread:{n:'Dread Captain',i:'skull',d:n=>`At the start of your turn, gain ${n} Strength if there are no ghosts aboard.`,turn:n=>{if(!C.crew.length)X.me('str',n)}},
 choir:{n:'Drowned Choir',i:'skull',flag:1,d:()=>'Brine on enemies no longer fades.'}};
const CARDS={};
Object.assign(CARDS,{
/* ---------- The Diver: build Pressure, then Vent it ---------- */
d_kick:{c:'diver',n:'Lead Boot',y:'A',cost:1,r:'basic',t:1,v:{d:6},u:{d:9},i:'boot',x:'Deal {d} damage.',do:(x,v,t)=>x.hit(t,v.d)},
d_brace:{c:'diver',n:'Brace',y:'S',cost:1,r:'basic',v:{b:5},u:{b:8},i:'plate',x:'Gain {b} Block.',do:(x,v)=>x.block(v.b)},
d_bear:{c:'diver',n:'Bear Down',y:'S',cost:1,r:'basic',v:{b:4,p:4},u:{b:6,p:5},i:'gauge',x:'Gain {b} Block and {p} Pressure.',do:(x,v)=>{x.block(v.b);x.press(v.p)}},
d_blow:{c:'diver',n:'Blowout',y:'A',cost:1,r:'basic',t:1,vent:1,v:{d:5,m:2},u:{d:9,m:2},i:'steam',x:'Vent. Deal {d} damage, plus {m} per Pressure.',do:(x,v,t)=>x.hit(t,v.d+v.m*x.vent())},
d_anchor:{c:'diver',n:'Anchor Swing',y:'A',cost:2,r:'c',t:1,v:{d:12,s:2},u:{d:16,s:3},i:'anchor',x:'Deal {d} damage. Apply {s} Vulnerable.',do:(x,v,t)=>{x.hit(t,v.d);x.st(t,'vuln',v.s)}},
d_wrench:{c:'diver',n:'Pipe Wrench',y:'A',cost:1,r:'c',t:1,v:{d:8,p:2},u:{d:10,p:4},i:'wrench',x:'Deal {d} damage. Gain {p} Pressure.',do:(x,v,t)=>{x.hit(t,v.d);x.press(v.p)}},
d_rivet:{c:'diver',n:'Riveted Fist',y:'A',cost:1,r:'c',t:1,v:{d:5},u:{d:7},i:'fist',x:'Deal {d} damage twice.',do:(x,v,t)=>x.hit(t,v.d,2)},
d_toll:{c:'diver',n:'Bell Toll',y:'A',cost:1,r:'c',v:{d:8},u:{d:11},i:'bell',x:'Deal {d} damage to ALL enemies.',do:(x,v)=>x.hitAll(v.d)},
d_quick:{c:'diver',n:'Quick Valve',y:'S',cost:0,r:'c',v:{p:2,n:1},u:{p:4,n:1},i:'valve',x:'Gain {p} Pressure. Draw {n}.',do:(x,v)=>{x.press(v.p);x.draw(v.n)}},
d_shore:{c:'diver',n:'Shore Up',y:'S',cost:1,r:'c',v:{b:8},u:{b:12},i:'crate',x:'Gain {b} Block.',do:(x,v)=>x.block(v.b)},
d_shoulder:{c:'diver',n:'Brass Shoulder',y:'A',cost:1,r:'c',t:1,v:{d:6,b:5},u:{d:8,b:8},i:'helmet',x:'Deal {d} damage. Gain {b} Block.',do:(x,v,t)=>{x.hit(t,v.d);x.block(v.b)}},
d_steam:{c:'diver',n:'Steam Curtain',y:'S',cost:1,r:'c',vent:1,v:{b:7,m:1},u:{b:11,m:1},i:'steam',x:'Vent. Gain {b} Block, plus {m} per Pressure.',do:(x,v)=>x.block(v.b+v.m*x.vent())},
d_charge:{c:'diver',n:'Depth Charge',y:'A',cost:2,r:'u',vent:1,v:{d:8,m:2},u:{d:12,m:3},i:'bomb',x:'Vent. Deal {d} damage to ALL enemies, plus {m} per Pressure.',do:(x,v)=>x.hitAll(v.d+v.m*x.vent())},
d_lungs:{c:'diver',n:'Deep Lungs',y:'P',cost:1,r:'u',v:{n:2},u:{n:3},i:'lungs',x:'At the start of each turn, gain {n} Pressure.',do:(x,v)=>x.me('lungs',v.n)},
d_hull:{c:'diver',n:'Double Hull',y:'P',cost:1,r:'u',v:{n:6},u:{n:9},i:'plate',x:'Whenever you Vent, gain {n} Block.',do:(x,v)=>x.me('hull2',v.n)},
d_rated:{c:'diver',n:'Rated For It',y:'P',cost:1,r:'u',v:{n:8,p:4},u:{n:12,p:8},i:'gauge',x:'Raise your Pressure limit by {n}. Gain {p} Pressure.',do:(x,v)=>{x.me('rated',v.n);x.press(v.p)}},
d_cut:{c:'diver',n:'Cut the Line',y:'S',cost:0,r:'u',v:{p:4},u:{p:6},i:'rope',x:'Exhaust a card in your hand. Gain {p} Pressure.',do:async(x,v)=>{await x.exhaustPick();x.press(v.p)}},
d_salvage:{c:'diver',n:'Salvage',y:'S',cost:1,r:'u',k:'exhaust',v:{},u:{cost:0},i:'hook',x:'Return a card from your discard pile to your hand.',do:x=>x.recover()},
d_hammer:{c:'diver',n:'Hammer Blows',y:'A',cost:1,r:'u',t:1,v:{d:3,n:3},u:{d:3,n:4},i:'hammer',x:'Deal {d} damage {n} times.',do:(x,v,t)=>x.hit(t,v.d,v.n)},
d_grit:{c:'diver',n:'Grit',y:'P',cost:1,r:'u',v:{n:2},u:{n:3},i:'tooth',x:'Gain {n} Strength.',do:(x,v)=>x.me('str',v.n)},
d_air:{c:'diver',n:'Emergency Air',y:'S',cost:0,r:'u',k:'exhaust',v:{e:2,h:3},u:{e:3,h:3},i:'bottle',x:'Lose {h} HP. Gain {e} energy.',do:(x,v)=>{x.lose(v.h);x.energy(v.e)}},
d_crush:{c:'diver',n:'Slow Crush',y:'A',cost:2,r:'u',t:1,v:{d:15},u:{d:20},i:'press',x:'Deal {d} damage. Costs 0 while you have 10 or more Pressure.',costf:(C,n)=>C.press>=10?0:n,do:(x,v,t)=>x.hit(t,v.d)},
d_bulk:{c:'diver',n:'Bulkhead',y:'S',cost:2,r:'u',v:{b:14,p:3},u:{b:19,p:4},i:'crate',x:'Gain {b} Block and {p} Pressure.',do:(x,v)=>{x.block(v.b);x.press(v.p)}},
d_breath:{c:'diver',n:'Hold Your Breath',y:'S',cost:1,r:'u',v:{b:5},u:{b:9},i:'lungs',x:'Gain {b} Block, plus 1 per Pressure. Keep the Pressure.',do:(x,v)=>x.block(v.b+C.press)},
d_fuse:{c:'diver',n:'Slow Fuse',y:'A',cost:1,r:'c',t:1,v:{d:7,n:2},u:{d:10,n:3},i:'bomb',x:'Deal {d} damage. If you have 10 or more Pressure, draw {n}.',do:(x,v,t)=>{x.hit(t,v.d);if(C.press>=10)x.draw(v.n)}},
d_implode:{c:'diver',n:'Implosion',y:'A',cost:3,r:'r',t:1,vent:1,k:'exhaust',v:{d:12,m:4},u:{d:16,m:5},i:'bomb',x:'Vent. Deal {d} damage, plus {m} per Pressure.',do:(x,v,t)=>x.hit(t,v.d+v.m*x.vent())},
d_iron:{c:'diver',n:'Iron Lung',y:'P',cost:3,r:'r',v:{},u:{cost:2},i:'helmet',x:'Your Block no longer falls off at the start of your turn.',do:x=>x.me('iron',1)},
d_boiler:{c:'diver',n:'Boiler Heart',y:'P',cost:2,r:'r',v:{n:4},u:{n:6},i:'heart',x:'Whenever you gain Pressure, deal {n} damage to ALL enemies.',do:(x,v)=>x.me('boiler',v.n)},
d_relief:{c:'diver',n:'Relief Valve',y:'P',cost:2,r:'r',v:{n:1},u:{cost:1},i:'valve',x:'Whenever you Vent, gain {n} energy and draw {n}.',do:(x,v)=>x.me('relief',v.n)},
d_depth:{c:'diver',n:'Crush Depth',y:'S',cost:1,r:'r',k:'exhaust',v:{},u:{cost:0},i:'gauge',x:'Double your Pressure.',do:x=>x.press(C.press)},
d_trophy:{c:'diver',n:'Trophy Harpoon',y:'A',cost:2,r:'r',t:1,k:'exhaust',v:{d:14,h:3},u:{d:20,h:4},i:'harpoon',x:'Deal {d} damage. If this kills, gain {h} max HP for good.',do:(x,v,t)=>{x.hit(t,v.d);if(t.hp<=0)x.maxhp(v.h)}},
});
Object.assign(CARDS,{
/* ---------- The Saltwife: ride the tide, pickle everything ---------- */
s_hook:{c:'salt',n:'Boat Hook',y:'A',cost:1,r:'basic',t:1,v:{d:6},u:{d:9},i:'hook',x:'Deal {d} damage.',do:(x,v,t)=>x.hit(t,v.d)},
s_shawl:{c:'salt',n:'Wet Wool',y:'S',cost:1,r:'basic',v:{b:5},u:{b:8},i:'knot',x:'Gain {b} Block.',do:(x,v)=>x.block(v.b)},
s_rub:{c:'salt',n:'Salt Rub',y:'S',cost:1,r:'basic',t:1,v:{s:5},u:{s:7},i:'jar',x:'Apply {s} Brine.',do:(x,v,t)=>x.st(t,'brine',v.s)},
s_turn:{c:'salt',n:'Turn the Tide',y:'S',cost:0,r:'basic',v:{n:1},u:{n:2},i:'moon',x:'The Tide turns. Draw {n}.',do:(x,v)=>{x.turnTide();x.draw(v.n)}},
s_under:{c:'salt',n:'Undertow',y:'A',cost:1,r:'c',t:1,v:{d:6},u:{d:8},i:'wave',x:'Deal {d} damage. Ebb: hit twice.',do:(x,v,t)=>x.hit(t,v.d,x.ebb()?2:1)},
s_break:{c:'salt',n:'Breakwater',y:'S',cost:1,r:'c',v:{b:7,f:5},u:{b:9,f:7},i:'crate',x:'Gain {b} Block. Flow: {f} more.',do:(x,v)=>x.block(v.b+(x.flow()?v.f:0))},
s_gull:{c:'salt',n:'Gull Swarm',y:'A',cost:1,r:'c',v:{d:3,n:4},u:{d:3,n:5},i:'gull',x:'Deal {d} damage to a random enemy {n} times.',do:(x,v)=>x.hitRand(v.d,v.n)},
s_pickle:{c:'salt',n:'Pickle',y:'S',cost:1,r:'c',t:1,v:{s:5,m:3},u:{s:6,m:5},i:'jar',x:'Apply {s} Brine. Ebb: {m} more.',do:(x,v,t)=>x.st(t,'brine',v.s+(x.ebb()?v.m:0))},
s_rope:{c:'salt',n:'Wet Rope',y:'A',cost:1,r:'c',t:1,v:{d:7,s:1},u:{d:10,s:1},i:'rope',x:'Deal {d} damage. Apply {s} Weak. Flow: apply 1 more.',do:(x,v,t)=>{x.hit(t,v.d);x.st(t,'weak',v.s+(x.flow()?1:0))}},
s_pool:{c:'salt',n:'Tidepool',y:'S',cost:1,r:'c',v:{n:2,f:5},u:{n:3,f:5},i:'shell',x:'Draw {n}. Flow: gain {f} Block.',do:(x,v)=>{x.draw(v.n);if(x.flow())x.block(v.f)}},
s_stone:{c:'salt',n:'Skipping Stone',y:'A',cost:0,r:'c',t:1,v:{d:4},u:{d:7},i:'stone',x:'Deal {d} damage. Ebb: draw 1.',do:(x,v,t)=>{x.hit(t,v.d);if(x.ebb())x.draw(1)}},
s_spray:{c:'salt',n:'Sea Spray',y:'S',cost:1,r:'c',v:{s:4},u:{s:6},i:'drop',x:'Apply {s} Brine to ALL enemies.',do:(x,v)=>x.all('brine',v.s)},
s_drift:{c:'salt',n:'Driftwood Wall',y:'S',cost:2,r:'c',k:'retain',v:{b:14},u:{b:19},i:'crate',x:'Gain {b} Block.',do:(x,v)=>x.block(v.b)},
s_moon:{c:'salt',n:'Moonpull',y:'P',cost:1,r:'u',v:{n:4},u:{n:6},i:'moon',x:'Whenever the Tide turns, gain {n} Block.',do:(x,v)=>x.me('moon',v.n)},
s_rip:{c:'salt',n:'Riptide',y:'P',cost:1,r:'u',v:{n:2},u:{n:3},i:'wave',x:'Whenever the Tide turns, apply {n} Brine to ALL enemies.',do:(x,v)=>x.me('rip',v.n)},
s_slack:{c:'salt',n:'Slack Water',y:'S',cost:1,r:'u',k:'exhaust',v:{n:1},u:{n:1,k:''},i:'glass',x:'This turn, Ebb and Flow both count. Draw {n}.',do:(x,v)=>{x.slack();x.draw(v.n)}},
s_wound:{c:'salt',n:'Salt in the Wound',y:'A',cost:1,r:'u',t:1,v:{d:4},u:{d:9},i:'tooth',x:'Deal {d} damage, plus the enemy\'s Brine.',do:(x,v,t)=>x.hit(t,v.d+(t.st.brine||0))},
s_keep:{c:'salt',n:'Preserve',y:'S',cost:0,r:'u',v:{n:1},u:{n:2},i:'jar',x:'Draw {n}. A card in your hand costs 0 this turn.',do:async(x,v)=>{x.draw(v.n);await x.freePick()}},
s_kelp:{c:'salt',n:'Kelp Snare',y:'S',cost:1,r:'u',t:1,v:{s:2},u:{s:3},i:'kelp',x:'Apply {s} Weak and {s} Vulnerable.',do:(x,v,t)=>{x.st(t,'weak',v.s);x.st(t,'vuln',v.s)}},
s_ward:{c:'salt',n:'Salt Ward',y:'P',cost:1,r:'u',v:{n:2},u:{n:3},i:'knot',x:'Gain {n} Dexterity.',do:(x,v)=>x.me('dex',v.n)},
s_glass:{c:'salt',n:'Storm Glass',y:'S',cost:1,r:'u',v:{e:2,n:3},u:{cost:0},i:'bottle',x:'Ebb: gain {e} energy. Flow: draw {n}.',do:(x,v)=>{const e=x.ebb(),f=x.flow();if(e)x.energy(v.e);if(f)x.draw(v.n)}},
s_spring:{c:'salt',n:'Spring Tide',y:'A',cost:2,r:'u',v:{d:12},u:{d:16},i:'wave',x:'Deal {d} damage to ALL enemies. The Tide turns.',do:(x,v)=>{x.hitAll(v.d);x.turnTide()}},
s_great:{c:'salt',n:'The Great Salt',y:'S',cost:2,r:'r',t:1,k:'exhaust',v:{m:2},u:{m:3},i:'skull',x:'Multiply an enemy\'s Brine by {m}.',do:(x,v,t)=>x.st(t,'brine',(t.st.brine||0)*(v.m-1))},
s_songs:{c:'salt',n:'Old Songs',y:'P',cost:2,r:'r',v:{n:1},u:{cost:1},i:'book',x:'Draw {n} more each turn.',do:(x,v)=>x.me('songs',v.n)},
s_choir:{c:'salt',n:'Drowned Choir',y:'P',cost:3,r:'r',v:{},u:{cost:2},i:'skull',x:'Brine on enemies no longer fades.',do:x=>x.me('choir',1)},
s_mael:{c:'salt',n:'Maelstrom',y:'A',cost:3,r:'r',v:{d:8,n:3},u:{d:10,n:3},i:'whirl',x:'Deal {d} damage to ALL enemies {n} times.',do:(x,v)=>{for(let i=0;i<v.n;i++)x.hitAll(v.d)}},
s_king:{c:'salt',n:'King Tide',y:'S',cost:1,r:'r',k:'exhaust',v:{e:3,n:1},u:{e:3,n:3},i:'crown',x:'The Tide turns. Gain {e} energy. Draw {n}.',do:(x,v)=>{x.turnTide();x.energy(v.e);x.draw(v.n)}},
});
Object.assign(CARDS,{
/* ---------- The Drowned Captain: a crew that works, and a side to throw them over ---------- */
k_cut:{c:'cap',n:'Rusted Sabre',y:'A',cost:1,r:'basic',t:1,v:{d:6},u:{d:9},i:'hook',x:'Deal {d} damage.',do:(x,v,t)=>x.hit(t,v.d)},
k_coat:{c:'cap',n:'Heavy Coat',y:'S',cost:1,r:'basic',v:{b:5},u:{b:8},i:'plate',x:'Gain {b} Block.',do:(x,v)=>x.block(v.b)},
k_muster:{c:'cap',n:'Muster',y:'S',cost:1,r:'basic',v:{b:5},u:{b:8},i:'bomb',x:'A Gunner comes aboard and fires. Gain {b} Block.',do:(x,v)=>{const n=C.crew.length;x.aboard('gun');if(C.crew.length>n)x.work(C.crew[n]);x.block(v.b)}},
k_plank:{c:'cap',n:'Walk the Plank',y:'A',cost:1,r:'basic',t:1,v:{d:8,m:12},u:{d:10,m:16},i:'crate',x:'Deal {d} damage. Overboard: {m} more.',do:async(x,v,t)=>{const g=await x.over();x.hit(t,v.d+(g?v.m:0))}},
k_powder:{c:'cap',n:'Powder Monkey',y:'S',cost:1,r:'c',v:{n:1},u:{n:2},i:'bomb',x:'A Gunner comes aboard. Draw {n}.',do:(x,v)=>{x.aboard('gun');x.draw(v.n)}},
k_pipe:{c:'cap',n:'Bosun\'s Pipe',y:'S',cost:1,r:'c',v:{b:5},u:{b:9},i:'harpoon',x:'A Bosun comes aboard. Gain {b} Block.',do:(x,v)=>{x.aboard('bos');x.block(v.b)}},
k_biscuit:{c:'cap',n:'Ship\'s Biscuit',y:'S',cost:1,r:'c',v:{n:1},u:{cost:0},i:'coin',x:'A Cook comes aboard. Draw {n}.',do:(x,v)=>{x.aboard('cook');x.draw(v.n)}},
k_broad:{c:'cap',n:'Broadside',y:'A',cost:1,r:'c',v:{d:5,m:2},u:{d:7,m:3},i:'bomb',x:'Deal {d} damage to ALL enemies, plus {m} per ghost.',do:(x,v)=>x.hitAll(v.d+v.m*C.crew.length)},
k_hook:{c:'cap',n:'Boarding Hook',y:'A',cost:1,r:'c',t:1,v:{d:7,s:1},u:{d:9,s:2},i:'hook',x:'Deal {d} damage. Apply {s} Vulnerable.',do:(x,v,t)=>{x.hit(t,v.d);x.st(t,'vuln',v.s)}},
k_rail:{c:'cap',n:'Man the Rail',y:'S',cost:1,r:'c',v:{b:6,m:2},u:{b:8,m:3},i:'crate',x:'Gain {b} Block, plus {m} per ghost.',do:(x,v)=>x.block(v.b+v.m*C.crew.length)},
k_behind:{c:'cap',n:'Get in Front',y:'S',cost:0,r:'c',v:{b:3,n:1},u:{b:6,n:1},i:'skull',x:'Gain {b} Block and {n} Cover.',do:(x,v)=>{x.block(v.b);x.me('cover',v.n)}},
k_pistol:{c:'cap',n:'Wet Powder',y:'A',cost:0,r:'c',t:1,v:{d:4},u:{d:6},i:'harpoon',x:'Deal {d} damage. With a Gunner aboard, hit twice.',do:(x,v,t)=>x.hit(t,v.d,C.crew.some(g=>g.j==='gun')?2:1)},
k_grog:{c:'cap',n:'Grog Ration',y:'S',cost:0,r:'c',k:'exhaust',v:{n:2},u:{n:3},i:'bottle',x:'Draw {n}.',do:(x,v)=>x.draw(v.n)},
k_fire:{c:'cap',n:'Fire at Will',y:'S',cost:1,r:'u',v:{},u:{cost:0},i:'bomb',x:'Your ghosts act now.',do:x=>x.crewAct()},
k_drag:{c:'cap',n:'Drag Them Down',y:'A',cost:2,r:'u',t:1,v:{d:12},u:{d:16},i:'fist',x:'Deal {d} damage. Overboard: hit twice.',do:async(x,v,t)=>{const g=await x.over();x.hit(t,v.d,g?2:1)}},
k_feed:{c:'cap',n:'Feed the Deep',y:'S',cost:0,r:'u',v:{e:2,n:1},u:{e:2,n:3},i:'tooth',x:'Draw {n}. Overboard: gain {e} energy.',do:async(x,v)=>{const g=await x.over();if(g)x.energy(v.e);x.draw(v.n)}},
k_burial:{c:'cap',n:'Burial at Sea',y:'S',cost:1,r:'u',v:{b:5,m:11},u:{b:7,m:15},i:'crate',x:'Gain {b} Block. Overboard: {m} more.',do:async(x,v)=>{const g=await x.over();x.block(v.b+(g?v.m:0))}},
k_medal:{c:'cap',n:'Promotion',y:'P',cost:1,r:'u',v:{n:2},u:{n:3},i:'crown',x:'Gain {n} Rank.',do:(x,v)=>x.me('rank',v.n)},
k_wake:{c:'cap',n:'The Wake',y:'P',cost:1,r:'u',v:{n:9},u:{n:13},i:'wave',x:'Whenever a ghost goes overboard, deal {n} damage to ALL enemies.',do:(x,v)=>x.me('wake',v.n)},
k_alone:{c:'cap',n:'Last Man Standing',y:'A',cost:1,r:'u',t:1,v:{d:10},u:{d:14},i:'skull',x:'Deal {d} damage. With no ghosts aboard, deal double.',do:(x,v,t)=>x.hit(t,v.d*(C.crew.length?1:2))},
k_gang:{c:'cap',n:'Press Gang',y:'P',cost:2,r:'u',v:{},u:{cost:1},i:'rope',x:'At the start of each turn, a random ghost comes aboard if there is room.',do:x=>x.me('gang',1)},
k_grape:{c:'cap',n:'Grapeshot',y:'A',cost:1,r:'u',v:{d:4,n:3},u:{d:5,n:3},i:'stone',x:'Deal {d} damage to a random enemy {n} times, and once more per ghost.',do:(x,v)=>x.hitRand(v.d,v.n+C.crew.length)},
k_watch:{c:'cap',n:'Old Grudge',y:'P',cost:1,r:'u',v:{n:2},u:{n:3},i:'glass',x:'Gain {n} Strength.',do:(x,v)=>x.me('str',v.n)},
k_calm:{c:'cap',n:'Dead Calm',y:'S',cost:1,r:'u',v:{b:6,s:1},u:{b:8,s:2},i:'bottle',x:'Gain {b} Block. Apply {s} Weak to ALL enemies.',do:(x,v)=>{x.block(v.b);x.all('weak',v.s)}},
k_shift:{c:'cap',n:'Change of Watch',y:'S',cost:1,r:'u',v:{n:1},u:{n:3},i:'glass',x:'Draw {n}. Overboard: gain a Gunner and a Bosun.',do:async(x,v)=>{const g=await x.over();if(g){x.aboard('gun');x.aboard('bos')}x.draw(v.n)}},
k_all:{c:'cap',n:'All Hands Down',y:'A',cost:2,r:'r',k:'exhaust',v:{d:16},u:{d:22},i:'whirl',x:'Every ghost goes overboard. Deal {d} damage to ALL enemies for each.',do:(x,v)=>{for(const g of[...C.crew]){x.drop(g);x.hitAll(v.d)}}},
k_ship:{c:'cap',n:'The Ship Herself',y:'P',cost:3,r:'r',v:{},u:{cost:2},i:'anchor',x:'Your ghosts act twice.',do:x=>x.me('twice',1)},
k_full:{c:'cap',n:'Full Complement',y:'S',cost:2,r:'r',k:'exhaust',v:{},u:{cost:1},i:'skull',x:'A Gunner, a Bosun and a Cook come aboard.',do:x=>['gun','bos','cook'].forEach(j=>x.aboard(j))},
k_names:{c:'cap',n:'Read the Names',y:'S',cost:0,r:'r',k:'exhaust',v:{n:1},u:{n:2},i:'book',x:'Draw {n}, plus 1 and gain 1 energy for each ghost lost this fight, up to 4.',do:(x,v)=>{const l=Math.min(4,C.lost);x.energy(l);x.draw(v.n+l)}},
k_gun:{c:'cap',n:'Fathom\'s Last Gun',y:'A',cost:3,r:'r',t:1,v:{d:26,m:7},u:{d:32,m:9},i:'bomb',x:'Deal {d} damage, plus {m} for each ghost lost this fight.',do:(x,v,t)=>x.hit(t,v.d+v.m*C.lost)},
});
Object.assign(CARDS,{
/* ---------- Found with salvage (lk: the salvage level that opens it) ---------- */
d_ballast:{c:'diver',n:'Ballast',lk:2,y:'S',cost:1,r:'u',k:'retain',v:{b:6,p:5},u:{b:9,p:6},i:'stone',x:'Gain {b} Block and {p} Pressure.',do:(x,v)=>{x.block(v.b);x.press(v.p)}},
s_letter:{c:'salt',n:'Letter From Him',lk:2,y:'S',cost:1,r:'u',v:{n:2,s:3},u:{n:3,s:4},i:'book',x:'Draw {n}. Ebb: apply {s} Brine to ALL enemies. Flow: gain 6 Block.',do:(x,v)=>{const e=x.ebb(),f=x.flow();if(e)x.all('brine',v.s);if(f)x.block(6);x.draw(v.n)}},
k_parrot:{c:'cap',n:'Dead Parrot',lk:2,y:'A',cost:0,r:'u',t:1,v:{d:3,m:2},u:{d:5,m:3},i:'feather',x:'Deal {d} damage, plus {m} per ghost.',do:(x,v,t)=>x.hit(t,v.d+v.m*C.crew.length)},
d_second:{c:'diver',n:'Second Wind',lk:5,y:'S',cost:1,r:'u',v:{b:7,e:2},u:{b:10,e:2},i:'lungs',x:'Gain {b} Block. If you Vented this turn, gain {e} energy.',do:(x,v)=>{x.block(v.b);if(C.vented)x.energy(v.e)}},
s_net:{c:'salt',n:'Mended Net',lk:5,y:'S',cost:1,r:'u',v:{b:5,m:4},u:{b:7,m:6},i:'knot',x:'Gain {b} Block, plus {m} for each enemy with Brine.',do:(x,v)=>x.block(v.b+v.m*alive().filter(e=>e.st.brine).length)},
k_fog:{c:'cap',n:'Fog Bank',lk:5,y:'S',cost:1,r:'u',v:{b:7},u:{b:11},i:'feather',x:'Gain {b} Block and 1 Cover. A Cook comes aboard.',do:(x,v)=>{x.block(v.b);x.me('cover',1);x.aboard('cook')}},
d_bends:{c:'diver',n:'The Bends',lk:9,y:'A',cost:2,r:'r',t:1,v:{m:3,h:4},u:{m:4,h:4},i:'helmet',x:'Lose {h} HP. Deal {m} damage per Pressure. Keep the Pressure.',do:(x,v,t)=>{x.lose(v.h);x.hit(t,v.m*C.press)}},
s_drink:{c:'salt',n:'Drink the Sea',lk:9,y:'A',cost:2,r:'r',v:{m:1},u:{cost:1},i:'whirl',x:'Every enemy takes damage equal to its Brine, twice.',do:x=>{for(const e of alive())x.hit(e,e.st.brine||0,2)}},
k_haul:{c:'cap',n:'The Long Haul',lk:9,y:'P',cost:3,r:'r',v:{n:1},u:{n:1,cost:2},i:'compass',x:'Gain {n} Rank at the start of each turn.',do:(x,v)=>x.me('haul',v.n)},
});
Object.assign(CARDS,{
/* ---------- Cards that fill out each character's three builds ---------- */
d_wind:{c:'diver',n:'Wind Up',y:'S',cost:1,r:'c',v:{p:6},u:{p:9},i:'valve',x:'Gain {p} Pressure.',do:(x,v)=>x.press(v.p)},
d_torp:{c:'diver',n:'Torpedo',y:'A',cost:2,r:'c',t:1,vent:1,v:{d:10,m:2},u:{d:14,m:3},i:'bomb',x:'Vent. Deal {d} damage, plus {m} per Pressure.',do:(x,v,t)=>x.hit(t,v.d+v.m*x.vent())},
d_hold:{c:'diver',n:'Hold the Valve',y:'S',cost:1,r:'u',k:'exhaust',v:{p:4},u:{p:8},i:'valve',x:'Gain {p} Pressure. Your next Burst counts triple.',do:(x,v)=>{x.press(v.p);x.me('triple',1)}},
d_puff:{c:'diver',n:'Burp the Suit',y:'S',cost:0,r:'c',vent:1,v:{b:3,n:1},u:{b:6,n:1},i:'steam',x:'Vent. Gain {b} Block. Draw {n}.',do:(x,v)=>{x.vent();x.block(v.b);x.draw(v.n)}},
d_hiss:{c:'diver',n:'Hissing Fist',y:'A',cost:1,r:'u',t:1,v:{d:6,m:3},u:{d:8,m:4},i:'fist',x:'Deal {d} damage, plus {m} for each time you have Vented this fight.',do:(x,v,t)=>x.hit(t,v.d+v.m*(C.vents||0))},
d_kettle:{c:'diver',n:'Boiling Over',y:'P',cost:2,r:'r',v:{n:1},u:{cost:1},i:'steam',x:'Whenever you Vent, gain {n} Strength.',do:(x,v)=>x.me('kettle',v.n)},
d_weight:{c:'diver',n:'Crushing Weight',y:'A',cost:1,r:'c',t:1,v:{d:4,m:1},u:{d:8,m:1},i:'press',x:'Deal {d} damage, plus {m} per Pressure. Keep the Pressure.',do:(x,v,t)=>x.hit(t,v.d+v.m*C.press)},
d_stone:{c:'diver',n:'Stone Lungs',y:'P',cost:1,r:'u',v:{n:1},u:{cost:0},i:'lungs',x:'At the start of each turn, gain {n} Strength if you have 10 or more Pressure.',do:(x,v)=>x.me('stone',v.n)},
d_sit:{c:'diver',n:'Sit on the Bottom',y:'S',cost:2,r:'r',v:{m:2},u:{m:3},i:'plate',x:'Gain {m} Block per Pressure. Keep the Pressure.',do:(x,v)=>x.block(v.m*C.press)},
s_lick:{c:'salt',n:'Salt Lick',y:'A',cost:1,r:'c',t:1,v:{d:5,s:4},u:{d:7,s:6},i:'drop',x:'Deal {d} damage. Apply {s} Brine.',do:(x,v,t)=>{x.hit(t,v.d);x.st(t,'brine',v.s)}},
s_cure:{c:'salt',n:'Curing Shed',y:'P',cost:2,r:'u',v:{n:3},u:{n:4},i:'jar',x:'At the start of each turn, apply {n} Brine to ALL enemies.',do:(x,v)=>x.me('cure',v.n)},
s_bitter:{c:'salt',n:'The Bitter End',y:'A',cost:1,r:'r',t:1,v:{m:3},u:{m:4},i:'rope',x:'Remove an enemy\'s Brine. Deal {m} damage for each one.',do:(x,v,t)=>{const n=t.st.brine||0;t.st.brine=0;x.hit(t,n*v.m)}},
s_twist:{c:'salt',n:'Cross Current',y:'A',cost:1,r:'c',t:1,v:{d:6},u:{d:9},i:'fish',x:'Deal {d} damage. The Tide turns.',do:(x,v,t)=>{x.hit(t,v.d);x.turnTide()}},
s_eddy:{c:'salt',n:'Eddy',y:'S',cost:1,r:'c',v:{b:6},u:{b:10},i:'whirl',x:'Gain {b} Block. The Tide turns twice.',do:(x,v)=>{x.block(v.b);x.turnTide();x.turnTide()}},
s_daugh:{c:'salt',n:'Daughter of the Moon',y:'P',cost:3,r:'r',v:{n:1},u:{cost:2},i:'moon',x:'Whenever the Tide turns, gain {n} Strength.',do:(x,v)=>x.me('daugh',v.n)},
s_surge:{c:'salt',n:'Storm Surge',y:'A',cost:2,r:'u',v:{d:9},u:{d:12},i:'wave',x:'Deal {d} damage to ALL enemies. Ebb: again.',do:(x,v)=>{const e=x.ebb();x.hitAll(v.d);if(e)x.hitAll(v.d)}},
s_haven:{c:'salt',n:'Safe Harbour',y:'S',cost:1,r:'u',v:{b:9},u:{b:13},i:'lamp',x:'Gain {b} Block. Flow: your Block does not fall off next turn.',do:(x,v)=>{x.block(v.b);if(x.flow())x.me('harbor',1)}},
s_storm:{c:'salt',n:'Eye of the Storm',y:'P',cost:3,r:'r',v:{},u:{cost:2},i:'eye',x:'From now on, Ebb and Flow both count.',do:x=>x.me('storm',1)},
k_shanty:{c:'cap',n:'Work Song',y:'P',cost:1,r:'u',v:{},u:{cost:0},i:'bell',x:'Whenever a ghost comes aboard, he does his job right away.',do:x=>x.me('shanty',1)},
k_together:{c:'cap',n:'All Together',y:'A',cost:1,r:'c',t:1,v:{d:5},u:{d:7},i:'hook',x:'Deal {d} damage once, and once more per ghost.',do:(x,v,t)=>x.hit(t,v.d,1+C.crew.length)},
k_mates:{c:'cap',n:'Old Shipmates',y:'S',cost:1,r:'r',k:'exhaust',v:{n:1},u:{cost:0},i:'crown',x:'Gain {n} Rank for each ghost aboard.',do:(x,v)=>x.me('rank',C.crew.length*v.n)},
k_chum:{c:'cap',n:'Chum the Water',y:'A',cost:1,r:'c',v:{d:5,m:8},u:{d:7,m:11},i:'tooth',x:'Deal {d} damage to ALL enemies. Overboard: {m} more.',do:async(x,v)=>{const g=await x.over();x.hitAll(v.d+(g?v.m:0))}},
k_climb:{c:'cap',n:'Climb Back Up',y:'P',cost:2,r:'r',v:{},u:{cost:1},i:'rope',x:'At the start of each turn, the last ghost you threw overboard climbs back.',do:x=>x.me('climb',1)},
k_mutiny:{c:'cap',n:'Mutiny',y:'A',cost:2,r:'u',t:1,v:{d:13,s:2},u:{d:17,s:3},i:'fist',x:'Deal {d} damage. Overboard: first apply {s} Vulnerable and {s} Weak.',do:async(x,v,t)=>{const g=await x.over();if(g){x.st(t,'vuln',v.s);x.st(t,'weak',v.s)}x.hit(t,v.d)}},
k_duel:{c:'cap',n:'Duel',y:'A',cost:1,r:'c',t:1,v:{d:8,b:6},u:{d:11,b:8},i:'hook',x:'Deal {d} damage. With no ghosts aboard, gain {b} Block.',do:(x,v,t)=>{x.hit(t,v.d);if(!C.crew.length)x.block(v.b)}},
k_dread:{c:'cap',n:'Dread Captain',y:'P',cost:1,r:'u',v:{n:1},u:{n:2},i:'skull',x:'At the start of each turn, gain {n} Strength if there are no ghosts aboard.',do:(x,v)=>x.me('dread',v.n)},
k_ninety:{c:'cap',n:'Ninety Years',y:'S',cost:1,r:'u',v:{b:8,n:2},u:{b:11,n:2},i:'glass',x:'Gain {b} Block. With no ghosts aboard, draw {n}.',do:(x,v)=>{x.block(v.b);if(!C.crew.length)x.draw(v.n)}},
});
Object.assign(CARDS,{
/* ---------- Fused cards (r:'f'): only made by joining two cards, see FUSE ---------- */
f_big:{c:'diver',n:'The Big One',y:'A',cost:2,r:'f',vent:1,v:{d:12,m:3},u:{d:16,m:4},i:'bomb',x:'Vent. Deal {d} damage to ALL enemies, plus {m} per Pressure.',do:(x,v)=>x.hitAll(v.d+v.m*x.vent())},
f_safety:{c:'diver',n:'Safety Valve',y:'S',cost:0,r:'f',vent:1,v:{b:9,p:4,n:1},u:{b:13,p:5,n:1},i:'valve',x:'Vent. Gain {b} Block, plus 1 per Pressure. Then gain {p} Pressure and draw {n}.',do:(x,v)=>{x.block(v.b+x.vent());x.press(v.p);x.draw(v.n)}},
f_rock:{c:'diver',n:'Rock Bottom',y:'A',cost:1,r:'f',t:1,v:{d:9,b:7},u:{d:14,b:11},i:'bell',x:'Deal {d} damage and gain {b} Block, each plus 1 per Pressure. Keep the Pressure.',do:(x,v,t)=>{x.hit(t,v.d+C.press);x.block(v.b+C.press)}},
f_barrel:{c:'salt',n:'Brine Barrel',y:'S',cost:1,r:'f',v:{s:8,m:4},u:{s:11,m:6},i:'jar',x:'Apply {s} Brine to ALL enemies. Ebb: {m} more.',do:(x,v)=>x.all('brine',v.s+(x.ebb()?v.m:0))},
f_moon:{c:'salt',n:'Full Moon',y:'A',cost:1,r:'f',v:{d:8,n:1},u:{d:12,n:2},i:'moon',x:'The Tide turns. Deal {d} damage to ALL enemies. The Tide turns again. Draw {n}.',do:(x,v)=>{x.turnTide();x.hitAll(v.d);x.turnTide();x.draw(v.n)}},
f_ninth:{c:'salt',n:'The Ninth Wave',y:'A',cost:1,r:'f',t:1,v:{d:9,b:9},u:{d:12,b:12},i:'wave',x:'Deal {d} damage and gain {b} Block. Ebb: hit twice. Flow: Block twice.',do:(x,v,t)=>{const e=x.ebb(),f=x.flow();x.hit(t,v.d,e?2:1);x.block(v.b);if(f)x.block(v.b)}},
f_party:{c:'cap',n:'Boarding Party',y:'S',cost:1,r:'f',v:{b:4},u:{b:8},i:'skull',x:'A Gunner and a Bosun come aboard. Gain {b} Block. Your ghosts act now.',do:async(x,v)=>{x.aboard('gun');x.aboard('bos');x.block(v.b);await x.crewAct()}},
f_long:{c:'cap',n:'The Long Plank',y:'A',cost:1,r:'f',t:1,v:{d:8,b:6,m:14},u:{d:10,b:8,m:19},i:'crate',x:'Deal {d} damage and gain {b} Block. Overboard: {m} more of each.',do:async(x,v,t)=>{const g=await x.over(),m=g?v.m:0;x.hit(t,v.d+m);x.block(v.b+m)}},
f_one:{c:'cap',n:'One Man Crew',y:'A',cost:1,r:'f',t:1,v:{d:13,b:10},u:{d:18,b:14},i:'compass',x:'Deal {d} damage. With no ghosts aboard, deal double and gain {b} Block.',do:(x,v,t)=>{const a=!C.crew.length;x.hit(t,v.d*(a?2:1));if(a)x.block(v.b)}},
});
Object.assign(CARDS,{
/* ---------- The Debtor: borrow now, and be somewhere else when it comes due ---------- */
b_card:{c:'debt',n:'Marked Card',y:'A',cost:1,r:'basic',t:1,v:{d:6},u:{d:9},i:'fist',x:'Deal {d} damage.',do:(x,v,t)=>x.hit(t,v.d)},
b_bluff:{c:'debt',n:'Straight Face',y:'S',cost:1,r:'basic',v:{b:5},u:{b:8},i:'plate',x:'Gain {b} Block.',do:(x,v)=>x.block(v.b)},
b_tab:{c:'debt',n:'On the Tab',y:'S',cost:0,r:'basic',v:{e:2,o:7},u:{e:2,o:4},i:'coin',x:'Gain {e} energy. Borrow {o}.',do:(x,v)=>{x.energy(v.e);x.borrow(v.o)}},
b_double:{c:'debt',n:'Double or Nothing',y:'A',cost:1,r:'basic',t:1,v:{d:15,o:8},u:{d:20,o:8},i:'coin',x:'Deal {d} damage. Borrow {o}.',do:(x,v,t)=>{x.hit(t,v.d);x.borrow(v.o)}},
b_fist:{c:'debt',n:'Loaded Knuckles',y:'A',cost:1,r:'c',t:1,v:{d:8,m:5},u:{d:10,m:7},i:'fist',x:'Deal {d} damage. If you owe anything, deal {m} more.',do:(x,v,t)=>x.hit(t,v.d+(C.owe?v.m:0))},
b_ante:{c:'debt',n:'Ante Up',y:'A',cost:0,r:'c',t:1,v:{d:9,o:4},u:{d:13,o:4},i:'coin',x:'Deal {d} damage. Borrow {o}.',do:(x,v,t)=>{x.hit(t,v.d);x.borrow(v.o)}},
b_coat:{c:'debt',n:'Borrowed Coat',y:'S',cost:1,r:'c',v:{b:12,o:6},u:{b:16,o:6},i:'plate',x:'Gain {b} Block. Borrow {o}.',do:(x,v)=>{x.block(v.b);x.borrow(v.o)}},
b_slip:{c:'debt',n:'Give Him the Slip',y:'S',cost:1,r:'c',v:{b:7,w:1},u:{b:10,w:1},i:'boot',x:'Gain {b} Block. The debt is due {w} turn later.',do:(x,v)=>{x.block(v.b);x.stall(v.w)}},
b_change:{c:'debt',n:'Loose Change',y:'S',cost:1,r:'c',v:{p:7,n:2},u:{p:11,n:2},i:'pocket',x:'Repay {p}. Draw {n}.',do:(x,v)=>{x.repay(v.p);x.draw(v.n)}},
b_dice:{c:'debt',n:'Bad Dice',y:'A',cost:1,r:'c',t:1,v:{lo:5,hi:17},u:{lo:9,hi:20},i:'crate',x:'Roll the dice. Deal {lo} to {hi} damage.',do:(x,v,t)=>x.hit(t,ps('loaded')?v.hi:ri(v.lo,v.hi))},
b_bill:{c:'debt',n:'Send Them the Bill',y:'A',cost:1,r:'c',t:1,v:{d:5,p:7},u:{d:7,p:10},i:'book',x:'Deal {d} damage. Pin {p}.',do:(x,v,t)=>{x.hit(t,v.d);x.pin(t,v.p)}},
b_pawn:{c:'debt',n:'Pawn It',y:'S',cost:0,r:'c',v:{p:12},u:{p:18},i:'pocket',x:'Exhaust a card in your hand. Repay {p}.',do:async(x,v)=>{await x.exhaustPick();x.repay(v.p)}},
b_split:{c:'debt',n:'Flip the Table',y:'A',cost:1,r:'c',v:{d:10,o:5},u:{d:14,o:5},i:'crate',x:'Deal {d} damage to ALL enemies. Borrow {o}.',do:(x,v)=>{x.hitAll(v.d);x.borrow(v.o)}},
b_shark:{c:'debt',n:'Loan Shark',y:'A',cost:2,r:'u',t:1,v:{d:10},u:{d:18},i:'tooth',x:'Deal {d} damage, plus what you owe.',do:(x,v,t)=>x.hit(t,v.d+C.owe)},
b_ace:{c:'debt',n:'Ace Up the Sleeve',y:'S',cost:0,r:'u',k:'retain exhaust',v:{e:1,n:2},u:{e:2,n:2},i:'feather',x:'Gain {e} energy. Draw {n}.',do:(x,v)=>{x.energy(v.e);x.draw(v.n)}},
b_round:{c:'debt',n:'This Round\'s on Me',y:'S',cost:0,r:'u',v:{n:3,o:7},u:{n:4,o:7},i:'bottle',x:'Draw {n}. Borrow {o}.',do:(x,v)=>{x.draw(v.n);x.borrow(v.o)}},
b_notme:{c:'debt',n:'It Was Him',y:'S',cost:1,r:'u',t:1,v:{p:15},u:{p:22},i:'eye',x:'Pin {p}.',do:(x,v,t)=>x.pin(t,v.p)},
b_crook:{c:'debt',n:'Crooked Table',y:'P',cost:1,r:'u',v:{n:4},u:{n:6},i:'crate',x:'Whenever you Borrow, gain {n} Block.',do:(x,v)=>x.me('crook',v.n)},
b_smoke:{c:'debt',n:'Smoke Break',y:'S',cost:1,r:'u',v:{b:8,s:1},u:{b:11,s:2},i:'feather',x:'Gain {b} Block. Apply {s} Weak to ALL enemies.',do:(x,v)=>{x.block(v.b);x.all('weak',v.s)}},
b_high:{c:'debt',n:'High Roller',y:'P',cost:1,r:'u',v:{n:5},u:{n:7},i:'doub',x:'Whenever you Borrow, deal {n} damage to ALL enemies.',do:(x,v)=>x.me('high',v.n)},
b_interest:{c:'debt',n:'Good Credit',y:'P',cost:2,r:'u',v:{},u:{cost:1},i:'coin',x:'At the start of each turn, gain 1 energy and Borrow 3.',do:x=>x.me('credit',1)},
b_call:{c:'debt',n:'Call It In',y:'A',cost:1,r:'u',v:{p:10,m:4},u:{p:15,m:5},i:'bell',x:'Repay up to {p}. Deal that much damage, plus {m}, to ALL enemies.',do:(x,v)=>{const n=x.repay(v.p);x.hitAll(n+v.m)}},
b_teeth:{c:'debt',n:'Gold Tooth',y:'S',cost:0,r:'u',k:'exhaust',v:{g:14,o:10},u:{g:20,o:8},i:'tooth',x:'Gain {g} pearls. Borrow {o}.',do:(x,v)=>{G.gold+=v.g;UI.note(`${v.g} pearls`);x.borrow(v.o)}},
b_coin:{c:'debt',n:'Heads I Win',y:'A',cost:1,r:'u',t:1,v:{d:24,m:8,o:6},u:{d:32,m:12,o:6},i:'doub',x:'Flip a coin. Heads: deal {d} damage. Tails: deal {m} and Borrow {o}.',do:(x,v,t)=>{const h=x.flip();x.hit(t,h?v.d:v.m);if(!h)x.borrow(v.o)}},
b_bones:{c:'debt',n:'Cold Hands',y:'A',cost:1,r:'u',t:1,v:{d:9,s:2},u:{d:12,s:3},i:'skull',x:'Deal {d} damage. Apply {s} Vulnerable.',do:(x,v,t)=>{x.hit(t,v.d);x.st(t,'vuln',v.s)}},
b_allin:{c:'debt',n:'All In',y:'A',cost:2,r:'r',k:'exhaust',t:1,v:{d:42,o:22},u:{d:56,o:22},i:'doub',x:'Deal {d} damage. Borrow {o}.',do:(x,v,t)=>{x.hit(t,v.d);x.borrow(v.o)}},
b_run:{c:'debt',n:'Skip Town',y:'S',cost:1,r:'r',k:'exhaust',v:{b:12,w:3},u:{b:18,w:3},i:'ferry',x:'Gain {b} Block. The debt is due {w} turns later.',do:(x,v)=>{x.block(v.b);x.stall(v.w)}},
b_house:{c:'debt',n:'The House Wins',y:'P',cost:2,r:'r',v:{},u:{cost:1},i:'crown',x:'When the debt comes due, ALL enemies take it first.',do:x=>x.me('house',1)},
b_sign:{c:'debt',n:'Sign Here',y:'S',cost:2,r:'r',k:'exhaust',t:1,v:{},u:{cost:1},i:'book',x:'Pin everything you owe.',do:(x,v,t)=>x.pin(t,C.owe)},
b_luck:{c:'debt',n:'One Last Hand',y:'S',cost:0,r:'r',k:'exhaust',v:{n:5,o:12},u:{n:6,o:8},i:'feather',x:'Draw {n}. Borrow {o}.',do:(x,v)=>{x.draw(v.n);x.borrow(v.o)}},
b_dead:{c:'debt',n:'Dead Man\'s Hand',y:'A',cost:1,r:'r',t:1,v:{d:6,n:4,o:12},u:{d:8,n:4,o:12},i:'skull',x:'Deal {d} damage {n} times. Borrow {o}.',do:(x,v,t)=>{x.hit(t,v.d,v.n);x.borrow(v.o)}},
f_rob:{c:'debt',n:'Rob the Bank',y:'A',cost:1,r:'f',v:{d:24,o:12},u:{d:32,o:12},i:'door',x:'Deal {d} damage to ALL enemies. Borrow {o}.',do:(x,v)=>{x.hitAll(v.d);x.borrow(v.o)}},
f_frame:{c:'debt',n:'Framed',y:'A',cost:1,r:'f',t:1,v:{d:10,p:20},u:{d:14,p:28},i:'eye',x:'Deal {d} damage. Pin {p}.',do:(x,v,t)=>{x.hit(t,v.d);x.pin(t,v.p)}},
f_square:{c:'debt',n:'All Square',y:'S',cost:1,r:'f',v:{p:20,b:10,n:2},u:{p:30,b:14,n:2},i:'pocket',x:'Repay {p}. Gain {b} Block. Draw {n}.',do:(x,v)=>{x.repay(v.p);x.block(v.b);x.draw(v.n)}},
});
Object.assign(CARDS,{
/* ---------- Clogs, curses, quests ---------- */
silt:{n:'Silt',y:'X',cost:null,r:'status',v:{},u:{},k:'ethereal',i:'stone',x:'Unplayable.'},
seed:{n:'Forest Seed',y:'X',cost:1,r:'status',v:{},u:{},k:'exhaust',i:'kelp',x:'If this is in your hand at end of turn, a Stalk grows back. If all stand, the Forest heals 10.',do(){}},
 leech:{n:'Leech',y:'X',cost:1,r:'status',v:{},u:{},k:'exhaust',i:'worm',x:'Lose 2 HP if this is in your hand at end of turn.',do(){}},
gold:{n:'Cursed Gold',y:'X',cost:1,r:'status',v:{g:6},u:{},k:'exhaust',i:'doub',x:'Gain {g} pearls. Lose 2 HP if this is in your hand at end of turn.',do:(x,v)=>{G.gold+=v.g}},
omen:{n:'Bad Omen',y:'X',cost:null,r:'curse',v:{},u:{},i:'eye',x:'Unplayable. A curse in your deck.'},
q_bottle:{n:'Sealed Bottle',y:'Q',cost:null,r:'quest',v:{},u:{},i:'bottle',quest:{on:'win',n:3,done:()=>{const r=randRelic();gainRelic(r);G.gold+=60;return`The Sealed Bottle opens: ${r?RELICS[r].n+' and ':''}60 pearls.`}},x:'Quest: win 3 fights with this in your deck. Then it opens: a relic and 60 pearls.'},
q_locket:{n:'Widow\'s Locket',y:'Q',cost:null,r:'quest',v:{},u:{},i:'heart',quest:{on:'elite',n:1,done:()=>{const id=one(pool('r'));addCard(id);gainMax(10);return`The Widow's Locket opens: ${CARDS[id].n} and 10 max HP.`}},x:'Quest: beat an elite with this in your deck. Then it opens: a rare card and 10 max HP.'}
});
Object.assign(CARDS,{
/* ---------- More ways to use the same trick. The Diver: spend a little Pressure at a time, or go over the limit on purpose ---------- */
d_pin:{c:'diver',n:'Pinhole',y:'A',cost:0,r:'basic',t:1,vent:1,v:{d:4,m:1},u:{d:7,m:1},i:'steam',x:'Vent. Deal {d} damage, plus {m} per Pressure.',do:(x,v,t)=>x.hit(t,v.d+v.m*x.vent())},
d_jet:{c:'diver',n:'Jet Kick',y:'A',cost:1,r:'c',t:1,v:{d:7,s:3},u:{d:10,s:3},i:'boot',x:'Deal {d} damage. Spend {s}: hit again.',do:(x,v,t)=>x.hit(t,v.d,x.spend(v.s)?2:1)},
d_bubble:{c:'diver',n:'Bubble Screen',y:'S',cost:1,r:'c',v:{b:7,s:3,m:7},u:{b:9,s:3,m:9},i:'bubble',x:'Gain {b} Block. Spend {s}: {m} more.',do:(x,v)=>x.block(v.b+(x.spend(v.s)?v.m:0))},
d_tap:{c:'diver',n:'Tap the Tank',y:'S',cost:0,r:'c',v:{s:3,n:2},u:{s:3,n:3},i:'bottle',x:'Spend {s}: draw {n}.',do:(x,v)=>{if(x.spend(v.s))x.draw(v.n)}},
d_knock:{c:'diver',n:'Knock on the Hull',y:'A',cost:1,r:'c',v:{d:5,p:3},u:{d:8,p:4},i:'hammer',x:'Deal {d} damage to ALL enemies. Gain {p} Pressure.',do:(x,v)=>{x.hitAll(v.d);x.press(v.p)}},
d_tether:{c:'diver',n:'Tether',y:'S',cost:1,r:'c',v:{b:7,p:5},u:{b:10,p:7},i:'rope',x:'Gain {b} Block. Next turn, gain {p} Pressure.',do:(x,v)=>{x.block(v.b);x.me('tether',v.p)}},
d_drill:{c:'diver',n:'Pneumatic Drill',y:'A',cost:2,r:'u',t:1,v:{d:5,s:3},u:{d:7,s:3},i:'wrench',x:'Deal {d} damage, and again for each {s} Pressure you have. Keep the Pressure.',do:(x,v,t)=>x.hit(t,v.d,1+Math.floor(C.press/v.s))},
d_over:{c:'diver',n:'Overfill',y:'S',cost:0,r:'u',v:{p:8,h:2},u:{p:12,h:2},i:'gauge',x:'Gain {p} Pressure. Lose {h} HP.',do:(x,v)=>{x.press(v.p);x.lose(v.h)}},
d_shard:{c:'diver',n:'Cracked Glass',y:'P',cost:1,r:'u',v:{n:4},u:{n:6},i:'glass',x:'End your turn over your Pressure limit to deal {n} times the excess to ALL enemies.',do:(x,v)=>x.me('shard',v.n)},
d_heavy:{c:'diver',n:'Two Hundred Pounds',y:'A',cost:1,r:'u',t:1,v:{d:2},u:{d:7},i:'helmet',x:'Deal {d} damage, plus your Block.',do:(x,v,t)=>x.hit(t,v.d+C.p.block)},
d_slow:{c:'diver',n:'Come Up Slowly',y:'S',cost:1,r:'u',vent:1,k:'exhaust',v:{b:6,h:10},u:{b:10,h:14},i:'ferry',x:'Vent. Gain {b} Block. Heal 1 HP per Pressure, up to {h}.',do:(x,v)=>{const p=C.press;x.vent();x.block(v.b);heal(Math.min(v.h,p))}},
d_regul:{c:'diver',n:'Regulator',y:'P',cost:1,r:'u',v:{n:4},u:{n:6},i:'valve',x:'Whenever you Spend Pressure, gain {n} Block and hit a random enemy for {n}.',do:(x,v)=>x.me('regul',v.n)},
d_squeeze:{c:'diver',n:'Can\'t Breathe',y:'A',cost:1,r:'u',t:1,v:{d:8,s:2},u:{d:11,s:3},i:'press',x:'Deal {d} damage. With 10 or more Pressure, apply {s} Weak and {s} Vulnerable.',do:(x,v,t)=>{x.hit(t,v.d);if(C.press>=10){x.st(t,'weak',v.s);x.st(t,'vuln',v.s)}}},
d_geyser:{c:'diver',n:'Geyser',y:'A',cost:2,r:'r',vent:1,v:{d:3},u:{d:4},i:'steam',x:'Vent. For each Pressure, deal {d} damage to a random enemy.',do:(x,v)=>x.hitRand(v.d,x.vent())},
d_pump:{c:'diver',n:'Perpetual Pump',y:'P',cost:2,r:'r',v:{n:4},u:{n:6},i:'valve',x:'The first time you Vent each turn, gain {n} Pressure back.',do:(x,v)=>x.me('pump',v.n)},
d_dead:{c:'diver',n:'Dead Weight',y:'A',cost:4,r:'r',t:1,v:{d:32},u:{d:42},i:'anchor',x:'Deal {d} damage. Costs 1 less for each time you have Vented or Spent Pressure this fight.',costf:(C,n)=>n-(C.vents||0)-(C.spent||0),do:(x,v,t)=>x.hit(t,v.d)},
/* ---------- The Saltwife: count the tides, live off the Brine ---------- */
s_lap:{c:'salt',n:'Lapping Waves',y:'A',cost:1,r:'c',t:1,v:{d:3},u:{d:5},i:'wave',x:'Deal {d} damage, and again for each time the Tide turned this turn.',do:(x,v,t)=>x.hit(t,v.d,1+(C.tides||0))},
s_brack:{c:'salt',n:'Brackish',y:'A',cost:1,r:'c',t:1,v:{d:7,b:5},u:{d:9,b:8},i:'drop',x:'Deal {d} damage. If it has Brine, gain {b} Block.',do:(x,v,t)=>{const s=t.st.brine;x.hit(t,v.d);if(s)x.block(v.b)}},
s_open:{c:'salt',n:'Open a Jar',y:'S',cost:0,r:'c',t:1,v:{r:3,n:2},u:{r:3,n:3},i:'jar',x:'Take {r} Brine from an enemy to draw {n}.',do:(x,v,t)=>{if((t.st.brine||0)>=v.r){t.st.brine-=v.r;x.draw(v.n)}}},
s_both:{c:'salt',n:'Come and Go',y:'A',cost:1,r:'c',v:{d:7,b:8},u:{d:10,b:11},i:'wave',x:'Ebb: deal {d} damage to ALL enemies. Flow: gain {b} Block.',do:(x,v)=>{const e=x.ebb(),f=x.flow();if(e)x.hitAll(v.d);if(f)x.block(v.b)}},
s_pot:{c:'salt',n:'Crab Pot',y:'S',cost:1,r:'c',v:{b:6,s:5},u:{b:8,s:7},i:'net',x:'Gain {b} Block. Next turn, apply {s} Brine to ALL enemies.',do:(x,v)=>{x.block(v.b);x.me('pot',v.s)}},
s_gather:{c:'salt',n:'Gather Shells',y:'S',cost:1,r:'c',k:'retain',grow:'b',held:4,v:{b:6},u:{b:10},i:'shell',x:'Gain {b} Block. Each turn you hold on to this, it gains 4 more.',do:(x,v)=>x.block(v.b)},
s_neap:{c:'salt',n:'Neap Tide',y:'S',cost:1,r:'c',v:{b:8},u:{b:12},i:'moon',x:'Gain {b} Block. The Tide stays as it is next turn.',do:(x,v)=>{x.block(v.b);C.p.st.neap=1}},
s_lure:{c:'salt',n:'False Light',y:'S',cost:1,r:'u',v:{s:1},u:{s:2},i:'lamp',x:'Apply {s} Weak to ALL enemies. Ebb: and {s} Vulnerable.',do:(x,v)=>{x.all('weak',v.s);if(x.ebb())x.all('vuln',v.s+1)}},
s_crust:{c:'salt',n:'Salt Crust',y:'S',cost:1,r:'u',t:1,v:{b:4},u:{b:9},i:'shell',x:'Gain {b} Block, plus the enemy\'s Brine.',do:(x,v,t)=>x.block(v.b+(t.st.brine||0))},
s_count:{c:'salt',n:'Count the Waves',y:'A',cost:1,r:'u',t:1,v:{d:5,m:2},u:{d:7,m:3},i:'glass',x:'Deal {d} damage, plus {m} for each time the Tide turned this fight.',do:(x,v,t)=>x.hit(t,v.d+v.m*(C.tideN||0))},
s_spite:{c:'salt',n:'Spite',y:'P',cost:1,r:'u',v:{n:3},u:{n:4},i:'urchin',x:'Whenever an enemy hits you, apply {n} Brine to it.',do:(x,v)=>x.me('spite',v.n)},
s_suitor:{c:'salt',n:'Drowned Suitors',y:'A',cost:2,r:'u',v:{d:7,s:5},u:{d:10,s:7},i:'ribbon',x:'Deal {d} damage and apply {s} Brine to ALL enemies.',do:(x,v)=>{x.hitAll(v.d);x.all('brine',v.s)}},
s_flood:{c:'salt',n:'Let It In',y:'P',cost:2,r:'r',v:{n:8},u:{n:11},i:'door',x:'At the end of your turn: Ebb, deal {n} damage to ALL enemies. Flow, gain {n} Block.',do:(x,v)=>x.me('flood',v.n)},
s_boil:{c:'salt',n:'Boil Dry',y:'S',cost:1,r:'r',k:'exhaust',v:{},u:{cost:0},i:'spoon',x:'Brine hurts ALL enemies right now, without going down.',do:x=>{for(const e of alive())if(e.st.brine)hurtFoe(e,e.st.brine,true)}},
s_pull:{c:'salt',n:'Pull Them Under',y:'A',cost:2,r:'r',t:1,v:{d:12},u:{d:18},i:'fist',x:'Deal {d} damage. If its Brine is at least half of its HP, it drowns.',do:(x,v,t)=>{x.hit(t,v.d);if(t.hp>0&&(t.st.brine||0)*2>=t.hp){UI.note('Down it goes');hurtFoe(t,t.hp,true)}}},
/* ---------- The Captain: a lookout, a crew that takes orders, and the ones already lost ---------- */
k_look:{c:'cap',n:'Crow\'s Nest',y:'S',cost:1,r:'c',v:{b:6},u:{b:10},i:'spyglass',x:'A Lookout comes aboard. Gain {b} Block.',do:(x,v)=>{x.aboard('look');x.block(v.b)}},
k_point:{c:'cap',n:'Point and Shout',y:'A',cost:1,r:'c',t:1,v:{d:6},u:{d:10},i:'fist',x:'Deal {d} damage. Your Gunners act now.',do:(x,v,t)=>{x.hit(t,v.d);for(const g of[...C.crew])if(g.j==='gun')x.work(g)}},
k_chain:{c:'cap',n:'Rattle the Chains',y:'A',cost:1,r:'c',t:1,v:{d:6,m:3},u:{d:8,m:4},i:'anchor',x:'Deal {d} damage, plus {m} for each ghost lost this fight.',do:(x,v,t)=>x.hit(t,v.d+v.m*C.lost)},
k_swab:{c:'cap',n:'Swab the Deck',y:'S',cost:1,r:'c',v:{b:6,n:1},u:{b:9,n:1},i:'ribbon',x:'Gain {b} Block. Draw {n}, or 1 more with 3 ghosts aboard.',do:(x,v)=>{x.block(v.b);x.draw(v.n+(C.crew.length>=3?1:0))}},
k_mail:{c:'cap',n:'Letters Home',y:'S',cost:1,r:'c',v:{b:7,n:1},u:{b:10,n:2},i:'book',x:'Gain {b} Block. Next turn, draw {n} more.',do:(x,v)=>{x.block(v.b);C.fed+=v.n}},
k_quiet:{c:'cap',n:'Quiet Ship',y:'S',cost:1,r:'c',v:{b:7},u:{b:11},i:'lamp',x:'Gain {b} Block. With no ghosts aboard, gain 1 energy next turn.',do:(x,v)=>{x.block(v.b);if(!C.crew.length)C.bonusE=(C.bonusE||0)+1}},
k_wall:{c:'cap',n:'Human Shield',y:'S',cost:1,r:'u',v:{n:2,m:4},u:{n:3,m:4},i:'plate',x:'Gain {n} Cover, and {m} Block per ghost.',do:(x,v)=>{x.me('cover',v.n);x.block(v.m*C.crew.length)}},
k_arms:{c:'cap',n:'To Arms',y:'S',cost:1,r:'u',v:{n:1},u:{n:2},i:'harpoon',x:'Every ghost aboard becomes a Gunner. Gain {n} Rank.',do:(x,v)=>{for(const g of C.crew){g.j='gun';UI.fx('swap',g)}x.me('rank',v.n)}},
k_bells:{c:'cap',n:'Eight Bells',y:'S',cost:1,r:'u',k:'exhaust',v:{e:1},u:{cost:0},i:'bell',x:'Every ghost acts, then goes overboard. Gain {e} energy for each.',do:async(x,v)=>{await x.crewAct();for(const g of[...C.crew]){if(C.over||!alive().length)break;x.drop(g);x.energy(v.e)}}},
k_keg:{c:'cap',n:'Powder Keg',y:'A',cost:2,r:'u',v:{d:8},u:{d:11},i:'bomb',x:'Deal {d} damage to ALL enemies. With a Gunner aboard, again.',do:(x,v)=>{x.hitAll(v.d);if(C.crew.some(g=>g.j==='gun'))x.hitAll(v.d)}},
k_recruit:{c:'cap',n:'Join or Drown',y:'P',cost:1,r:'u',v:{n:1},u:{n:2},i:'rope',x:'Whenever an enemy dies, a random ghost comes aboard and you draw {n}.',do:(x,v)=>x.me('recruit',v.n)},
k_haunt:{c:'cap',n:'Haunting',y:'P',cost:1,r:'u',v:{n:2},u:{n:3},i:'skull',x:'At the start of each turn, every ghost lost this fight, up to 6, hits a random enemy for {n}.',do:(x,v)=>x.me('haunt',v.n)},
k_mate:{c:'cap',n:'First Mate',y:'P',cost:2,r:'r',v:{},u:{cost:1},i:'crown',x:'The ghost who has been aboard longest acts three times.',do:x=>x.me('mate',1)},
k_table:{c:'cap',n:'Table for One',y:'P',cost:2,r:'r',v:{},u:{cost:1},i:'spoon',x:'With no ghosts aboard, your first Attack each turn costs 0 and deals 6 more.',do:x=>x.me('table',1)},
k_scuttle:{c:'cap',n:'Scuttle',y:'A',cost:1,r:'r',k:'exhaust',v:{d:26,h:5},u:{d:36,h:5},i:'boat',x:'Lose {h} HP. Deal {d} damage to ALL enemies.',do:(x,v)=>{x.lose(v.h);x.hitAll(v.d)}},
/* ---------- The Debtor: watch the clock, load the dice, tip the staff ---------- */
b_wire:{c:'debt',n:'Down to the Wire',y:'A',cost:1,r:'c',t:1,v:{d:9},u:{d:12},i:'glass',x:'Deal {d} damage. If the debt is due in 2 turns or less, hit twice.',do:(x,v,t)=>x.hit(t,v.d,C.owe&&C.due<=2?2:1)},
b_tip:{c:'debt',n:'Big Tipper',y:'S',cost:0,r:'c',v:{g:6,n:2},u:{g:6,n:3},i:'coin',x:'Pay {g} pearls to draw {n}.',do:(x,v)=>{if(x.pay(v.g))x.draw(v.n)}},
b_sting:{c:'debt',n:'The Sting',y:'A',cost:1,r:'c',v:{d:6,s:1,o:4},u:{d:9,s:1,o:4},i:'urchin',x:'Deal {d} damage and apply {s} Weak to ALL enemies. Borrow {o}.',do:(x,v)=>{x.hitAll(v.d);x.all('weak',v.s);x.borrow(v.o)}},
b_side:{c:'debt',n:'Side Bet',y:'S',cost:1,r:'c',v:{b:7,m:7,n:2},u:{b:10,m:8,n:2},i:'doub',x:'Gain {b} Block. Flip a coin. Heads: draw {n}. Tails: {m} more Block.',do:(x,v)=>{const h=x.flip();x.block(v.b+(h?0:v.m));if(h)x.draw(v.n)}},
b_forge:{c:'debt',n:'Forged Signature',y:'A',cost:1,r:'c',t:1,v:{d:4,p:4,n:1},u:{d:6,p:7,n:1},i:'feather',x:'Deal {d} damage. Pin {p}. Draw {n}.',do:(x,v,t)=>{x.hit(t,v.d);x.pin(t,v.p);x.draw(v.n)}},
b_exit:{c:'debt',n:'Fire Exit',y:'S',cost:1,r:'c',v:{b:8,n:2},u:{b:11,n:2},i:'door',x:'Gain {b} Block. If you owe nothing, draw {n}.',do:(x,v)=>{x.block(v.b);if(!C.owe)x.draw(v.n)}},
b_mark:{c:'debt',n:'Easy Mark',y:'A',cost:0,r:'c',t:1,v:{d:4,s:1,o:2},u:{d:6,s:2,o:2},i:'eye',x:'Deal {d} damage. Apply {s} Vulnerable. Borrow {o}.',do:(x,v,t)=>{x.hit(t,v.d);x.st(t,'vuln',v.s);x.borrow(v.o)}},
b_streak:{c:'debt',n:'Lucky Streak',y:'A',cost:1,r:'u',t:1,v:{d:7,n:5},u:{d:9,n:5},i:'tooth',x:'Deal {d} damage. Flip a coin. Heads: go again, up to {n} times.',do:(x,v,t)=>{x.hit(t,v.d);for(let i=0;i<v.n&&t.hp>0&&x.flip();i++)x.hit(t,v.d)}},
b_loaded:{c:'debt',n:'Weighted Dice',y:'P',cost:1,r:'u',v:{},u:{cost:0},i:'crate',x:'Your coins always land heads, and your dice always roll their best.',do:x=>x.me('loaded',1)},
b_paper:{c:'debt',n:'Paper Shield',y:'S',cost:1,r:'u',v:{b:5},u:{b:10},i:'book',x:'Gain {b} Block, plus half of what you owe.',do:(x,v)=>x.block(v.b+Math.floor(C.owe/2))},
b_hush:{c:'debt',n:'Hush Money',y:'S',cost:0,r:'u',t:1,v:{g:12,s:2},u:{g:12,s:3},i:'pocket',x:'Pay {g} pearls to apply {s} Weak and {s} Vulnerable.',do:(x,v,t)=>{if(x.pay(v.g)){x.st(t,'weak',v.s);x.st(t,'vuln',v.s)}}},
b_rush:{c:'debt',n:'Hurry It Along',y:'S',cost:0,r:'u',v:{e:2,n:1},u:{e:2,n:2},i:'glass',x:'If the debt is not due yet, make it due 1 turn sooner: gain {e} energy and draw {n}.',do:(x,v)=>{if(C.owe&&C.due>1){C.due--;x.energy(v.e);x.draw(v.n)}}},
b_partner:{c:'debt',n:'Silent Partner',y:'P',cost:1,r:'u',v:{},u:{cost:0},i:'skull',x:'Whenever you Repay, deal that much damage to a random enemy.',do:x=>x.me('partner',1)},
b_empty:{c:'debt',n:'Deep Pockets',y:'A',cost:1,r:'u',t:1,v:{d:6,m:20},u:{d:8,m:12},i:'pocket',x:'Deal {d} damage, plus 1 for every {m} pearls you hold.',do:(x,v,t)=>x.hit(t,v.d+Math.floor(G.gold/v.m))},
b_ride:{c:'debt',n:'Let It Ride',y:'A',cost:2,r:'r',t:1,grow:'d',v:{d:14,m:12},u:{d:18,m:16},i:'whirl',x:'Deal {d} damage. Each time you play this, it deals {m} more for the rest of the fight.',do:(x,v,t)=>{const c=C.cur;x.hit(t,v.d);c.g=(c.g||0)+v.m}},
b_broke:{c:'debt',n:'Declare Bankruptcy',y:'S',cost:3,r:'r',k:'exhaust',v:{},u:{cost:2},i:'bell',x:'You owe nothing. Nobody can prove otherwise.',do:x=>{x.repay(C.owe)}},
b_kings:{c:'debt',n:'Kings and Fools',y:'P',cost:1,r:'r',v:{o:4},u:{o:2},i:'crown',x:'At the start of each turn, flip a coin. Heads: 1 energy and draw 1. Tails: Borrow {o}.',do:(x,v)=>x.me('kings',v.o)},
b_friend:{c:'debt',n:'Old Friend',y:'P',cost:1,r:'r',v:{n:4},u:{n:6},i:'fish',x:'Whenever the Collector takes his money, gain {n} Strength and heal {n} HP.',do:(x,v)=>x.me('friend',v.n)},
});
Object.assign(CARDS,{
/* ---------- Cards that care what the card before them did. after: what it looks for (did() in 07-actions), and the card lights up in hand ---------- */
d_snap:{c:'diver',n:'Snap Shut',y:'S',cost:1,r:'c',after:'vent',v:{b:7,p:5},u:{b:10,p:6},i:'door',x:'Gain {b} Block. Right after a Vent: gain {p} Pressure.',do:(x,v)=>{x.block(v.b);if(lately('vent'))x.press(v.p)}},
d_trail:{c:'diver',n:'Follow the Bubbles',y:'A',cost:1,r:'c',after:'press',t:1,v:{d:7,m:4,n:1},u:{d:9,m:6,n:1},i:'boot',x:'Deal {d} damage. Right after a card that gave Pressure: {m} more, and draw {n}.',do:(x,v,t)=>{const a=lately('press');x.hit(t,v.d+(a?v.m:0));if(a)x.draw(v.n)}},
d_kettle2:{c:'diver',n:'Kettle Whistle',y:'S',cost:0,r:'u',after:'vent',v:{p:3,e:1},u:{p:5,e:1},i:'steam',x:'Gain {p} Pressure. Right after a Vent: gain {e} energy.',do:(x,v)=>{x.press(v.p);if(lately('vent'))x.energy(v.e)}},
d_after:{c:'diver',n:'Aftershock',y:'A',cost:2,r:'r',after:'burst',v:{d:13},u:{d:17},i:'bell',x:'Deal {d} damage to ALL enemies. Right after a Burst: twice.',do:(x,v)=>{const a=lately('burst');x.hitAll(v.d);if(a)x.hitAll(v.d)}},
s_crest:{c:'salt',n:'Crest',y:'A',cost:1,r:'c',after:'tide',t:1,v:{d:8,e:1},u:{d:12,e:1},i:'wave',x:'Deal {d} damage. Right after a card that turned the Tide: gain {e} energy.',do:(x,v,t)=>{x.hit(t,v.d);if(lately('tide'))x.energy(v.e)}},
s_wrack:{c:'salt',n:'Wrack Line',y:'S',cost:1,r:'c',after:'brine',v:{b:7,n:1},u:{b:9,n:2},i:'kelp',x:'Gain {b} Block. Right after a card that gave Brine: draw {n}.',do:(x,v)=>{x.block(v.b);if(lately('brine'))x.draw(v.n)}},
s_seventh:{c:'salt',n:'The Seventh Wave',y:'A',cost:2,r:'u',after:'tide',v:{d:10,s:5},u:{d:13,s:7},i:'wave',x:'Deal {d} damage to ALL enemies. Right after a card that turned the Tide: apply {s} Brine to them too.',do:(x,v)=>{const a=lately('tide');x.hitAll(v.d);if(a)x.all('brine',v.s)}},
s_rime:{c:'salt',n:'Rime',y:'S',cost:1,r:'r',k:'exhaust',after:'brine',t:1,v:{s:6},u:{s:9},i:'jar',x:'Apply {s} Brine. Right after a card that gave Brine: then double it.',do:(x,v,t)=>{const a=lately('brine');x.st(t,'brine',v.s);if(a)x.st(t,'brine',t.st.brine)}},
k_heave:{c:'cap',n:'Heave',y:'A',cost:1,r:'c',after:'aboard',t:1,v:{d:8},u:{d:11},i:'rope',x:'Deal {d} damage. Right after a ghost came aboard: he does his job now.',do:(x,v,t)=>{const a=lately('aboard');x.hit(t,v.d);const g=C.crew.at(-1);if(a&&g)x.work(g,true)}},
k_ho:{c:'cap',n:'All Hands',y:'S',cost:1,r:'c',after:'aboard',v:{b:7,m:5},u:{b:9,m:7},i:'harpoon',x:'Gain {b} Block. Right after a ghost came aboard: {m} more.',do:(x,v)=>x.block(v.b+(lately('aboard')?v.m:0))},
k_splash:{c:'cap',n:'Big Splash',y:'A',cost:1,r:'u',after:'over',v:{d:6,m:8},u:{d:8,m:11},i:'drop',x:'Deal {d} damage to ALL enemies. Right after a ghost went overboard: {m} more.',do:(x,v)=>x.hitAll(v.d+(lately('over')?v.m:0))},
k_rise:{c:'cap',n:'Not Done With You',y:'S',cost:1,r:'r',k:'exhaust',after:'over',v:{n:2,e:2},u:{n:3,e:2},i:'skull',x:'Draw {n}. Right after a ghost went overboard: he climbs back, and you gain {e} energy.',do:(x,v)=>{const a=lately('over');x.draw(v.n);if(a){if(C.back){const j=C.back;C.back=null;x.aboard(j)}x.energy(v.e)}}},
b_flash:{c:'debt',n:'Flash the Cash',y:'A',cost:1,r:'c',after:'borrow',t:1,v:{d:8,m:6},u:{d:10,m:9},i:'coin',x:'Deal {d} damage. Right after you Borrow: {m} more.',do:(x,v,t)=>x.hit(t,v.d+(lately('borrow')?v.m:0))},
b_sober:{c:'debt',n:'Sober Second Thought',y:'S',cost:1,r:'c',after:'borrow',v:{b:7,p:6},u:{b:10,p:8},i:'bottle',x:'Gain {b} Block. Right after you Borrow: Repay {p}.',do:(x,v)=>{const a=lately('borrow');x.block(v.b);if(a)x.repay(v.p)}},
b_receipt:{c:'debt',n:'Keep the Receipt',y:'S',cost:0,r:'u',after:'repay',v:{n:1,e:1},u:{n:2,e:1},i:'book',x:'Draw {n}. Right after you Repay: gain {e} energy.',do:(x,v)=>{const a=lately('repay');x.draw(v.n);if(a)x.energy(v.e)}},
b_bolt:{c:'debt',n:'Take It and Run',y:'A',cost:1,r:'r',after:'borrow',t:1,v:{d:14,b:12,w:1},u:{d:19,b:15,w:1},i:'boot',x:'Deal {d} damage. Right after you Borrow: gain {b} Block, and the debt is due {w} turn later.',do:(x,v,t)=>{const a=lately('borrow');x.hit(t,v.d);if(a){x.block(v.b);x.stall(v.w)}}},
/* ---------- Cursed: for any diver, always optional. rot: which number gets worse for the rest of the run, every: after how many plays ---------- */
x_letter:{n:'Her Last Letter',y:'S',cost:0,r:'h',k:'exhaust',rot:'h',v:{e:2,n:2,h:1},u:{n:3},i:'book',x:'Gain {e} energy. Draw {n}. Lose {h} HP, and 1 more each time you play this, for the rest of the run.',do:(x,v)=>{x.rot();x.lose(v.h);if(!C.over){x.energy(v.e);x.draw(v.n)}}},
x_knife:{n:'The Knife That Hums',y:'A',cost:1,r:'h',rot:'l',every:3,t:1,v:{d:24,l:1},u:{d:32},i:'tooth',x:'Deal {d} damage. Put {l} Leech in your discard pile, and 1 more after every 3rd play.',do:(x,v,t)=>{x.rot();x.hit(t,v.d);for(let i=0;i<v.l;i++)C.disc.push(make('leech'))}},
x_bell:{n:'Bell with No Tongue',y:'S',cost:1,r:'h',k:'exhaust',rot:'s',every:3,v:{w:3,s:1},u:{w:4},i:'bell',x:'Apply {w} Weak and {w} Vulnerable to ALL enemies. They gain {s} Strength, 1 more after every 3rd play.',do:(x,v)=>{x.rot();x.all('weak',v.w);x.all('vuln',v.w);x.all('str',v.s)}},
});
// Every card has two upgrades. The first is its u values; the second is one of these.
const PATHS={light:'Costs 1 less.',quick:'Also draws 1.',ready:'Retain: stays in your hand at end of turn.',eager:'Eager: always in your opening hand.',lasting:'No longer Exhausts.'};
const PATH2={d_salvage:'lasting',d_air:'lasting',d_depth:'lasting',d_implode:'light',k_full:'light',d_iron:'eager',k_all:'light',d_crush:'ready',d_hold:'lasting',d_puff:'ready',k_mates:'ready',f_safety:'ready',f_moon:'ready',f_rock:'quick',s_king:'ready',s_great:'ready',s_slack:'ready',s_drink:'ready',s_drift:'light',k_names:'ready',k_grog:'ready',k_fire:'ready',d_trophy:'light',k_feed:'ready',k_plank:'ready',d_blow:'ready',d_steam:'ready',d_slow:'light',k_scuttle:'lasting',s_gather:'quick',s_boil:'ready',b_broke:'ready',d_dead:'ready'};
const path2=id=>{const d=CARDS[id];if(PATH2[id])return PATH2[id];if(d.y==='P')return d.cost>1&&d.u.cost==null?'light':'eager';if(d.cost>1&&d.u.cost==null)return'light';return d.y==='A'&&d.cost===1?'quick':'ready'};
// lk: what opens them, lock: the hint while they are shut, sleeve: the card sleeve for winning with them.
// Their looks are won in the order OUTFITS lists them. Adding someone: see MAP.md.
const CHARS={
 diver:{n:'The Diver',sleeve:'helmet',hp:84,relic:'gauge0',deck:['d_kick','d_kick','d_kick','d_kick','d_brace','d_brace','d_brace','d_brace','d_bear','d_blow'],
  d:'Owes money in four ports. The Duchess went down with enough gold to fix that. Hoards Pressure, then spends it on one enormous hit.',mech:'Pressure and Burst'},
 salt:{n:'The Saltwife',sleeve:'moon',hp:72,relic:'penny',deck:['s_hook','s_hook','s_hook','s_hook','s_shawl','s_shawl','s_shawl','s_shawl','s_rub','s_turn'],
  d:'Married the sea. Now he is keeping a Duchess at the bottom, and she would like a word. Plays the turning tide and lets Brine do the killing.',mech:'Tide and Brine'},
 cap:{n:'The Drowned Captain',lk:'captain',lock:'Beat Captain Fathom, the boss of the Wreckyard, to find out who.',sleeve:'skull',hp:60,relic:'call',deck:['k_cut','k_cut','k_cut','k_cut','k_coat','k_coat','k_coat','k_coat','k_muster','k_plank'],
  d:'Guarded the Duchess\'s door for ninety years. He would like his ship back. Commands a ghost crew that fights beside him, right up until he needs something to throw. Once a turn, tap a ghost to give an order.',mech:'Ghosts and Overboard'},
 debt:{n:'The Debtor',lk:'debtor',lock:'Beat the Duchess with anyone to find out who.',sleeve:'dice',hp:71,relic:'iou',deck:['b_card','b_card','b_card','b_card','b_bluff','b_bluff','b_bluff','b_bluff','b_tab','b_double'],
  d:'Lost his boat, his good name and one of his hands, in that order. He would like to bet the other one. Hits far too hard on borrowed money, and has five turns to win, pay up, or blame somebody else.',mech:'Debt and the Collector'}};
const ENCHANTS={ // permanent changes to one card
 barbed:{n:'Barbed',i:'urchin',on:'A',d:'+4 damage on every hit.'},
 blood:{n:'Bloodknot',i:'knot',on:'A',d:'+50% damage. Lose 2 HP when played.'},
 tarred:{n:'Tarred',i:'drop',on:'S',d:'+4 Block. Retain.',need:c=>CARDS[c.id].v.b!=null},
 swift:{n:'Swift',i:'feather',on:'AS',d:'Draw 1 the first time you play it each combat.'},
 buoyant:{n:'Buoyant',i:'bottle',on:'AS',d:'Costs 1 less. Exhaust.',need:c=>CARDS[c.id].cost>0}};
const AFFLICT={ // enemies put these on your cards for one combat
 barn:{n:'Barnacled',i:'shell',d:'Costs 1 more until you play it.'},
 mis:{n:'Miscounted',i:'coin',d:'Costs a random amount, from 0 to 3, until you play it.'},
 dark:{n:'In the Dark',i:'eye',d:'You can\'t see what it is until you play it, or until the Snuffer is gone.'},
 tang:{n:'Tangled',i:'kelp',d:'Costs 1 more. Beat any Stalk or Tangleweed and all your cards come free.'},
 stung:{n:'Stung',i:'drop',d:'Lose 2 HP when you play it.'}};
const RELICS={
 gauge0:{n:'Cracked Gauge',r:'s',i:'gauge',d:'Start each combat with 9 Pressure.',start:()=>X.press(9)},
 penny:{n:'Moon Penny',r:'s',i:'moon',d:'Start each combat by applying 3 Brine to ALL enemies.',start:()=>X.all('brine',3)},
 call:{n:'Dead Man\'s Whistle',r:'s',i:'harpoon',d:'Whenever a ghost goes overboard, gain 4 Block.',over:()=>X.rawBlock(4)},
 iou:{n:'Unsigned IOU',r:'s',i:'book',d:'Win a fight to heal 5 HP, or 12 HP if you still owe money.',win:()=>heal(C.owe?12:5)},
 flask:{n:'Warm Flask',r:'c',i:'bottle',d:'Heal 4 HP after each combat.',win:()=>heal(4)},
 plate:{n:'Barnacle Plate',r:'c',i:'plate',d:'Start each combat with 8 Block.',start:()=>X.rawBlock(8)},
 hookear:{n:'Fishhook Earring',r:'c',i:'hook',d:'Start each combat with 1 Strength.',start:()=>X.me('str',1)},
 whet:{n:'Whetstone',r:'c',i:'stone',d:'Your first attack each combat deals 8 more damage.'},
 whistle:{n:'Tin Whistle',r:'c',i:'harpoon',d:'Draw 2 more on your first turn.'},
 float:{n:'Lucky Float',r:'c',i:'shell',d:'Gain 10 max HP.',get:()=>gainMax(10)},
 eel:{n:'Smoked Eel',r:'c',i:'fish',d:'Resting heals 12 more HP.'},
 purse:{n:'Wet Purse',r:'c',i:'coin',d:'Fights pay 25% more pearls.'},
 shark:{n:'Shark Tooth',r:'u',i:'tooth',d:'Enemies start combat with 1 Vulnerable.',start:()=>X.all('vuln',1)},
 coat:{n:'Oilskin Coat',r:'u',i:'knot',d:'End your turn with no Block and you gain 6.',end:()=>{if(!C.p.block)X.rawBlock(6)}},
 cat:{n:'Ship\'s Cat',r:'u',i:'cat',d:'The first time you lose HP each combat, draw 2.',hurt:()=>{if(!C.cat){C.cat=1;X.draw(2)}}},
 lamp:{n:'Harbour Lamp',r:'u',i:'lamp',d:'Gain 1 extra energy on your first turn.',start:()=>{C.bonusE=1}},
 cleat:{n:'Rusted Cleat',r:'u',i:'anchor',d:'Every 10th card you play gives 1 energy.',played:()=>{G.cleat=((G.cleat||0)+1)%10;if(!G.cleat)X.energy(1)},count:()=>G.cleat||0},
 whale:{n:'Whale Ear',r:'u',i:'shell',d:'Gain 4 Block whenever a card Exhausts.',exhaust:()=>X.rawBlock(4)},
 clock:{n:'Tidal Clock',r:'r',i:'glass',d:'Every 3rd turn, deal 12 damage to ALL enemies.',turn:()=>{if(C.turn%3===0)X.rawAll(12)}},
 bellr:{n:'Dead Man\'s Bell',r:'r',i:'bell',d:'The first time you would die, heal to 40% instead. Works once.'},
 idol:{n:'Laughing Idol',r:'r',i:'skull',d:'Every 3rd attack in a turn gives 1 Strength.',played:c=>{if(CARDS[c.id].y==='A'&&C.atk%3===0)X.me('str',1)}},
 // Found with salvage
 spy:{n:'Cracked Spyglass',lk:1,r:'c',i:'spyglass',d:'Card rewards offer 1 more card.'},
 duck:{n:'Rubber Duck',lk:1,r:'c',i:'duck',d:'Heal 6 HP whenever you enter a shop or find something odd.',enter:t=>{if(t==='shop'||t==='event')heal(6)}},
 spoon:{n:'Grog Spoon',lk:3,r:'c',i:'spoon',d:'Whenever you use a vial in a fight, gain 8 Block and draw 1.',vial:()=>{X.rawBlock(8);X.draw(1)}},
 boot2:{n:'The Other Boot',lk:4,r:'u',i:'boot',d:'Every 3rd turn, gain 1 energy.',turn:()=>{if(C.turn%3===0)X.energy(1)}},
 net:{n:'Drift Net',lk:6,r:'u',i:'net',d:'At the end of your turn, gain 2 Block for each card left in your hand.',end:()=>{if(C.hand.length)X.rawBlock(2*C.hand.length)}},
 mapw:{n:'Wrong Map',lk:7,r:'c',i:'compass',d:'Gain 25 pearls whenever you find something odd.',enter:t=>{if(t==='event')G.gold+=25}},
 saw:{n:'Sawfish Bill',lk:8,r:'u',i:'saw',d:'Whenever you play a Power, deal 9 damage to ALL enemies.',played:c=>{if(CARDS[c.id].y==='P')X.rawAll(9)}},
 heart2:{n:'Second Heart',lk:11,r:'r',i:'heart',d:'While you are at half HP or less, gain 5 Block at the start of each turn.',turn:()=>{if(G.hp<=G.max/2)X.rawBlock(5)}},
 // Won with feats: the strange ones
 lastr:{n:'The Last Rivet',lk:'hit',r:'r',i:'rivet',d:'The first attack you play each combat deals double damage.'},
 bubble:{n:'Unpopped Bubble',lk:'clean',r:'r',i:'bubble',d:'The first time you would lose HP each combat, you don\'t.'},
 pocket:{n:'Empty Pocket',lk:'light',r:'u',i:'pocket',d:'With 6 relics or fewer, start each combat with 2 Strength and 2 Dexterity.',start:()=>{if(G.relics.length<=6){X.me('str',2);X.me('dex',2)}}},
 tip:{n:'Tip Jar',lk:'paid',r:'r',i:'jar',d:'At the start of each turn, pay 3 pearls and gain 1 energy.',turn:()=>{if(G.gold>=3){G.gold-=3;X.energy(1)}}},
 gherkin:{n:'The Last Gherkin',lk:'pickle',r:'u',i:'gherkin',d:'Enemies start combat with 2 Brine. When one dies, its Brine spreads to ALL the others.',start:()=>X.all('brine',2),kill:e=>{if(e.st.brine)X.all('brine',e.st.brine)}},
 logbook:{n:'Wet Logbook',lk:'crew',r:'u',i:'book',d:'Start each combat with a Cook aboard, whoever you are.',start:()=>X.aboard('cook')},
 pteeth:{n:'Pearl Teeth',lk:'hoard',r:'r',i:'tooth',d:'Every hit deals 1 more damage for each 100 pearls you hold.'},
 kitten:{n:'Unlucky Kitten',lk:'omen',r:'u',i:'cat',d:'Whenever you draw a card that can\'t be played, draw another.'},
 ribbon:{n:'Soggy Ribbon',lk:'lose',r:'c',i:'ribbon',d:'For taking part. Gain 2 max HP after each combat.',win:()=>gainMax(2)},
 bath:{n:'Bath Boat',lk:'small',r:'u',i:'boat',d:'With 15 cards or fewer in your deck, draw 1 more each turn.'},
 // Elders only
 levi:{n:'Leviathan Tooth',r:'x',i:'tooth',d:'Gain 1 energy each turn. Enemies start with 1 Strength.',e:1,start:()=>X.all('str',1)},
 crown:{n:'Sleepless Crown',r:'x',i:'crown',d:'Gain 1 energy each turn. You can no longer sleep in air pockets.',e:1},
 hollow:{n:'Hollow Shell',r:'x',i:'shell',d:'Draw 1 more each turn.'},
 bigjar:{n:'Belt of Jars',r:'x',i:'jar',d:'Two more vial slots, filled.',get:()=>{G.potions.push(randPotion(),randPotion())}}};
// Choose how you start. Each diver has three kits: the first is the one they have always had. deck: ten cards, x*3 means three of them.
const kitDeck=s=>s.split(' ').flatMap(x=>{const[i,n]=x.split('*');return Array(+n||1).fill(i)});
const KITS={
 diver:[{n:'The Old Suit',d:'Save up Pressure for one enormous hit.',relic:'gauge0',deck:CHARS.diver.deck.join(' ')},
  {n:'The Leaky Suit',d:'Vent a little every turn, and never stop.',relic:'hose',deck:'d_kick*3 d_brace*4 d_pin*2 d_puff'},
  {n:'The Iron Suit',d:'Hold it all in. The Pressure makes you hit harder.',relic:'bolts',deck:'d_kick*4 d_brace*3 d_bear d_wind d_weight'}],
 salt:[{n:'Salt and Jars',d:'Cover them in Brine and wait.',relic:'penny',deck:CHARS.salt.deck.join(' ')},
  {n:'The Moon\'s Almanac',d:'Turn the tide again and again.',relic:'almanac',deck:'s_hook*4 s_shawl*4 s_eddy s_lap'},
  {n:'The Wrecker\'s Lamp',d:'Hit as the water leaves. Hide as it returns.',relic:'lampw',deck:'s_hook*5 s_shawl*4 s_both'}],
 cap:[{n:'One for the Plank',d:'Bring them aboard to throw them off again.',relic:'call',deck:CHARS.cap.deck.join(' ')},
  {n:'Full Watch',d:'Start with a crew, and keep them.',relic:'rolls',deck:'k_cut*5 k_coat*4 k_look'},
  {n:'The Empty Ship',d:'No crew. Only you, and you are furious.',relic:'chair',deck:'k_cut*3 k_coat*3 k_duel*2 k_quiet*2'}],
 debt:[{n:'The High Roller',d:'Borrow big and win before it is due.',relic:'iou',deck:CHARS.debt.deck.join(' ')},
  {n:'The Con Man',d:'Run up a debt and make them pay it.',relic:'badge',deck:'b_card*4 b_bluff*3 b_bill*2 b_ante'},
  {n:'The Honest Man',d:'Borrow, pay it back, feel wonderful.',relic:'piggy',deck:'b_card*3 b_bluff*3 b_coat b_change b_double b_tab'}]};
Object.assign(RELICS,{
 hose:{n:'Leaky Hose',r:'s',i:'valve',d:'Gain 1 Pressure at the start of each turn. The first time you Vent each turn, draw 1 and gain 1 Block.',turn:()=>X.press(1),vent:()=>{if(C.hoseT!==C.turn){C.hoseT=C.turn;X.rawBlock(1);X.draw(1)}}},
 bolts:{n:'Sealed Bolts',r:'s',i:'rivet',d:'Start each combat with 4 Pressure. Your Pressure limit is 5 higher. While you have 10 or more Pressure, your hits deal 2 more.',start:()=>X.press(4)},
 almanac:{n:'Tide Almanac',r:'s',i:'book',d:'Every 4th time the Tide turns in a fight, gain 1 energy.',tide:()=>{if(C.tideN%4===0)X.energy(1)}},
 lampw:{n:'Wrecker\'s Lamp',r:'s',i:'lamp',d:'Ebb: your first Attack each turn deals 2 more. Flow: start your turn with 2 Block.',turn:()=>{if(X.flow())X.rawBlock(2)}},
 rolls:{n:'Crew List',r:'s',i:'ribbon',d:'Start each combat with a Bosun aboard.',start:()=>X.aboard('bos')},
 chair:{n:'Empty Chair',r:'s',i:'door',d:'Start each combat with 2 Strength. With no ghosts aboard, your hits deal 3 more and you gain 6 Block at the start of each turn.',start:()=>X.me('str',2),turn:()=>{if(!C.crew.length)X.rawBlock(6)}},
 badge:{n:'Somebody Else\'s Badge',r:'s',i:'eye',d:'Start each combat owing 4. Whenever you Pin debt, apply 1 Weak.',start:()=>X.borrow(4),pinned:t=>X.st(t,'weak',1)},
 piggy:{n:'Cracked Piggy Bank',r:'s',i:'coin',d:'Whenever you Repay, gain 5 Block.',repaid:()=>X.rawBlock(5)}});
Object.assign(RELICS,{ // r:'b' is offered only after a boss: great power with a price, and you may say no
 blind:{n:'Bosun\'s Blindfold',r:'b',i:'blind',d:'Gain 1 energy each turn. You can no longer see what enemies are about to do.',e:1},
 glassh:{n:'Glass Harpoon',r:'b',i:'glassh',d:'Your attacks deal 40% more damage. Enemies hit you for 25% more.'},
 cement:{n:'Cement Shoes',r:'b',i:'cement',d:'Gain 8 Block at the start of each turn. Draw 1 fewer card each turn.',turn:()=>X.rawBlock(8)},
 leaky:{n:'Leaky Lifeboat',r:'b',i:'leaky',d:'Gain 1 energy each turn. Lose 2 HP at the start of each turn.',e:1,turn:()=>hurtMe(2,true)},
 snob:{n:'Snob\'s Monocle',r:'b',i:'snob',d:'Card rewards are always rare, but you are only shown one.'},
 vow:{n:'Vow of Poverty',r:'b',i:'bowl',d:'Gain 1 energy each turn. Fights no longer pay pearls.',e:1},
 // These start small and grow for the rest of the run. G.grow holds how far each has come
 barn:{n:'Hungry Barnacle',r:'u',i:'barn',d:'Start each combat by dealing 1 damage to ALL enemies for each fight won since you found it, up to 15.',start:()=>{if(grown('barn'))X.rawAll(grown('barn'))},win:()=>growR('barn',15),count:()=>grown('barn')},
 tally:{n:'Tally Stick',r:'u',i:'tally',d:'Start each combat with 4 Block, and 4 more for each elite or boss beaten since you found it.',start:()=>X.rawBlock(4+4*grown('tally')),win:()=>{if(G.kind!=='fight')growR('tally')},count:()=>grown('tally')},
 dough:{n:'Sourdough Starter',r:'c',i:'dough',d:'Heal 1 HP after each fight, and 2 more for each air pocket you have taken it to. It likes the stove.',win:()=>heal(1+2*grown('dough')),enter:t=>{if(t==='rest')growR('dough')},count:()=>1+2*grown('dough')},
 stubb:{n:'Stubborn Pearl',r:'r',i:'stubb',d:'Each time you leave a card reward behind, it grows. Every 2nd time adds 1 Strength at the start of each combat.',start:()=>{const n=Math.floor(grown('stubb')/2);if(n)X.me('str',n)},count:()=>grown('stubb')}});
Object.assign(RELICS,{ // r:'h' is cursed: always optional, great now, worse every fight you win with it. bad: the price, said as plainly as the gift
 xcrown:{n:'Coral Crown',r:'h',i:'xcrown',d:'Gain 1 energy each turn.',bad:'Lose 1 HP at the start of each fight, and 1 more for every 3 fights won.',e:1,start:()=>{const n=Math.min(G.hp-1,1+Math.floor(grown('xcrown')/3));if(n>0)X.lose(n)},win:()=>growR('xcrown',20),count:()=>1+Math.floor(grown('xcrown')/3)},
 xmirror:{n:'Her Hand Mirror',r:'h',i:'xmirror',d:'Your Attacks deal 4 more damage.',bad:'After every 4 fights won, enemies start with 1 more Strength.',start:()=>{const n=Math.floor(grown('xmirror')/4);if(n)X.all('str',n)},win:()=>growR('xmirror',24),count:()=>Math.floor(grown('xmirror')/4)},
 xcup:{n:'The Cup That Fills Itself',r:'h',i:'xcup',d:'Heal 9 HP after each fight.',bad:'Each fight won also costs you 1 max HP, and 1 more for every 4 fights.',win:()=>{const n=1+Math.floor(grown('xcup')/4);growR('xcup',16);G.max=Math.max(10,G.max-n);G.hp=Math.min(G.hp,G.max);heal(9)},count:()=>1+Math.floor(grown('xcup')/4)},
 xring:{n:'Somebody\'s Ring',r:'h',i:'xring',d:'Draw 1 more each turn.',bad:'Each fight starts with a Leech in your draw pile, and 1 more for every 3 fights won.',start:()=>{for(let i=0;i<=Math.floor(grown('xring')/3);i++)C.draw.splice(ri(0,C.draw.length),0,make('leech'))},win:()=>growR('xring',12),count:()=>1+Math.floor(grown('xring')/3)},
 xchain:{n:'Borrowed Anchor',r:'h',i:'xchain',d:'Gain 12 Block on each of your first 2 turns.',bad:'Each fight costs you 5 pearls, and 3 more for every fight won. If you cannot pay, lose 5 HP.',turn:()=>{if(C.turn<3)X.rawBlock(12)},start:()=>{const n=5+3*grown('xchain');if(G.gold>=n)G.gold-=n;else{const h=Math.min(5,G.hp-1);if(h>0)X.lose(h)}},win:()=>growR('xchain',20),count:()=>5+3*grown('xchain')}});
for(const r of Object.values(RELICS))if(r.bad)r.d+=` Cursed: ${r.bad[0].toLowerCase()+r.bad.slice(1)}`;
const POTIONS={
 fire:{n:'Lamp Oil',i:'lamp',col:'#f0583a',t:1,d:'Deal 20 damage.',do:(x,t)=>x.raw(t,20)},
 wall:{n:'Liquid Hull',i:'plate',col:'#6fa9a3',d:'Gain 14 Block.',do:x=>x.rawBlock(14)},
 zip:{n:'Eel Tonic',i:'worm',col:'#dca23a',d:'Gain 2 energy.',do:x=>x.energy(2)},
 brawn:{n:'Whale Fat',i:'fist',col:'#c98a5b',d:'Gain 2 Strength.',do:x=>x.me('str',2)},
 ink:{n:'Squid Ink',i:'drop',col:'#7a4a6b',d:'Draw 3 cards.',do:x=>x.draw(3)},
 fog:{n:'Bottled Fog',i:'feather',col:'#b9c4bd',d:'Apply 2 Weak to ALL enemies.',do:x=>x.all('weak',2)},
 brinej:{n:'Pickling Brine',i:'jar',col:'#8fb04e',t:1,d:'Apply 7 Brine.',do:(x,t)=>x.st(t,'brine',7)},
 broth:{n:'Hot Broth',i:'bottle',col:'#e8c08a',any:1,d:'Heal 15 HP. Works outside combat.',do:()=>heal(15)},
 polish:{n:'Brass Polish',lk:3,i:'bottle',col:'#efb964',d:'Upgrade every card in your hand for this fight.',do:()=>C.hand.forEach(c=>{if(canUp(c))c.up=1})},
 luck:{n:'Bottled Luck',lk:7,i:'bottle',col:'#e2694a',d:'Put a random rare card in your hand. It costs 0 this turn.',do:()=>{if(C.hand.length<10)C.hand.push({...make(one(pool('r'))),free:1})}}};

// Enemy move: d damage, x hits, b block, st debuffs on you, self buffs, all buffs for every enemy, add clog cards, aff afflict your cards, h heal
const FOES={
 crab:{n:'Pinchpenny',hp:[38,42],st:{tight:1},m:[{n:'Snip',d:7,b:5},{n:'Big Claw',d:11},{n:'Shell Up',b:6,self:{str:2}}]},
 gull:{n:'Cross Puffer',hp:[15,18],s:.7,st:{pop:1},m:[{n:'Nip',d:5},{n:'Spines',d:3,x:2},{n:'Sulk',d:3,st:{weak:1}}]},
 jelly:{n:'Lantern Jelly',hp:[28,32],s:.85,m:[{n:'Sting',d:4,aff:['stung',2]},{n:'Smother',d:9}]},
 slug:{n:'Silt Slug',hp:[36,40],st:{slip:1},m:[{n:'Spit Silt',d:4,add:['silt',2]},{n:'Flop',d:10},{n:'Ooze',d:6,b:6}]},
 urchin:{n:'Sulking Urchin',hp:[22,26],s:.72,st:{thorns:2},m:[{n:'Roll',d:6},{n:'Bristle',b:6,self:{str:1}}]},
 octo:{n:'Light-Fingered Octopus',hp:[34,38],s:.95,m:[{n:'Slap',d:7},{n:'Rummage',d:4,steal:1},{n:'Squirt',d:5,st:{frail:1}}]},
 clam:{n:'Stubborn Clam',hp:[24,28],s:.85,st:{shell:1},m:[{n:'Snap',d:10},{n:'Sit There',b:6},{n:'Spit',d:4,x:2}]},
 warden:{n:'Bell Warden',hp:[86,92],elite:1,s:1.25,m:[{n:'Toll',st:{frail:2,vuln:2}},{n:'Ram',d:16},{n:'Clapper',d:7,x:2},{n:'Withdraw',b:12,self:{str:2}}]},
 moray:{n:'Twin Moray',hp:[42,46],elite:1,m:[{n:'Lunge',d:12},{n:'Coil',b:8,all:{str:1}},{n:'Gnash',d:5,x:2}]},
 mender:{n:'The Net-Mender',hp:[136,136],boss:1,s:1.5,m:[{n:'Cast Net',d:6,aff:['barn',3]},{n:'Two Hooks',d:8,x:2},{n:'Knot',b:14,self:{str:2}},{n:'Over You Go',d:10,st:{netted:1}}]},
 // The Kelp Forest (the other Act 1)
 pike:{n:'Kelp Pike',hp:[38,42],s:1.05,st:{lurk:1},m:[{n:'Lurk',b:10},{n:'Strike',d:14},{n:'Snap',d:8}]},
 dragon:{n:'Weedy Dragon',hp:[27,31],s:.88,m:[{n:'Sway',d:5,b:5},{n:'Shimmer',d:3,aff:['mis',2]},{n:'Dart',d:8}]},
 otter:{n:'Otter with a Rock',hp:[34,38],s:.95,m:[{n:'Crack It Open',d:4,x:2},{n:'The Rock',d:11},{n:'Float',b:6,h:6}]},
 weed:{n:'Tangleweed',hp:[24,28],s:.8,vine:1,m:[{n:'Tangle',d:3,aff:['tang',2]},{n:'Squeeze',d:8}]},
 stayed:{n:'The One Who Stayed',hp:[86,92],elite:1,s:1.25,m:[{n:'Hold Breath',b:10,self:{str:2}},{n:'Harpoon',d:15},{n:'Take Root',b:8,aff:['tang',3]},{n:'Let Go',d:7,x:2}]},
 forest:{n:'The Forest Itself',hp:[86,86],boss:1,heart:1,s:1.45,st:{rooted:1},m:[{n:'Sway',d:4,x:2},{n:'Choke',d:4,aff:['tang',3]},{n:'Grow Back',b:6,grow:2},{n:'Drop Seeds',b:8,add:['seed',2]},{n:'Lean on You',d:12}],
  m2:[{n:'Overgrow',grow:3,self:{str:1}},{n:'Thrash',d:3,x:4},{n:'Shut Out the Light',d:15}]},
 stalk:{n:'Stalk',hp:[10,12],s:.72,vine:1,m:[{n:'Lash',d:3},{n:'Reach',d:2,aff:['tang',1]}]},
 // The Whale Graveyard (the other Act 2)
 shark:{n:'Sleeper Shark',hp:[74,80],s:1.15,m:[{n:'Drift'},{n:'Yawn',st:{vuln:2},b:6},{n:'Wake Up',d:24}]},
 hag:{n:'Hagfish Knot',hp:[50,56],m:[{n:'Slime',d:6,add:['silt',2]},{n:'Tie Itself Up',b:10,self:{str:1}},{n:'Rasp',d:13}]},
 pod:{n:'Giant Isopod',hp:[44,48],s:.95,st:{plated:1},m:[{n:'Curl Up',b:14},{n:'Scuttle',d:7,x:2},{n:'Nibble',d:10,st:{frail:1}}]},
 boneworm:{n:'Bone Worms',hp:[25,29],s:.74,m:[{n:'Burrow',b:6,self:{str:1}},{n:'Bore',d:7}]},
 whaler:{n:'The Last Whaler',hp:[128,136],elite:1,s:1.25,m:[{n:'Harpoon',d:13,aff:['barn',2]},{n:'Boil the Pot',b:12,self:{str:2}},{n:'Flense',d:6,x:3},{n:'Haul In',d:19}]},
 collect:{n:'The Bone Collector',hp:[180,180],boss:1,s:1.55,st:{bone:3},m:[{n:'Bone Club',d:13},{n:'Collect',self:{bone:2}},{n:'Hold Still',d:6,st:{brittle:2}},{n:'Rattle',d:4,x:3},{n:'Sort Through You',d:8,aff:['barn',3]}],
  m2:[{n:'Take the Big Ones',self:{bone:3}},{n:'Rib Cage',d:12,st:{frail:2}},{n:'Falling Skeleton',d:4,x:4},{n:'Skull Throw',d:20}]},
 hand:{n:'Drowned Deckhand',hp:[42,47],st:{getup:6},m:[{n:'Cutlass',d:12},{n:'Guard',d:8,b:8},{n:'Cough',d:4,st:{frail:2}}]},
 figure:{n:'Figurehead',hp:[64,70],st:{split:1},m:[{n:'Splinters',d:5,x:3},{n:'Stare',b:10,st:{vuln:2}},{n:'Headlong',d:15}]},
 rat:{n:'Bilge Rat',hp:[21,25],s:.7,m:[{n:'Gnaw',d:7},{n:'Leeches',d:4,add:['leech',1]}]},
 cannon:{n:'Ghost Cannon',hp:[44,48],s:.9,m:[{n:'Load',b:10},{n:'Light the Fuse',self:{lit:16}},{n:'Fire',d:22}]},
 ghoul:{n:'Rope Ghoul',hp:[56,62],m:[{n:'Bind',d:7,aff:['barn',2]},{n:'Lash',d:14},{n:'Whip',d:5,x:2,st:{weak:1}}]},
 purser:{n:'The Purser',hp:[52,58],m:[{n:'Audit',b:6,aff:['mis',4]},{n:'Abacus',d:6,x:2},{n:'Late Fee',d:14}]},
 port:{n:'Port Lamp',hp:[30,32],s:.78,twin:1,st:{bond:1},m:[{n:'Signal',d:8},{n:'Flare',d:5,st:{vuln:1}}]},
 star:{n:'Starboard Lamp',hp:[30,32],s:.78,twin:1,st:{bond:1},m:[{n:'Dazzle',d:4,st:{weak:1}},{n:'Signal',d:8}]},
 quarter:{n:'The Quartermaster',hp:[130,138],elite:1,s:1.25,m:[{n:'Inspection',b:12,self:{str:3}},{n:'Short Rations',d:10,add:['silt',3]},{n:'Both Barrels',d:9,x:2},{n:'Flogging',d:20}]},
 siren:{n:'Hoarse Siren',hp:[118,126],elite:1,s:1.2,m:[{n:'Croak',st:{vuln:2,weak:2}},{n:'Wrong Note',d:9,aff:['stung',4]},{n:'Chorus',d:6,x:3},{n:'Breathe',b:14,h:10}]},
 captain:{n:'Captain Fathom',hp:[170,170],boss:1,s:1.5,m:[{n:'En Garde',b:6,self:{parry:4}},{n:'Sabre',d:9,x:2},{n:'Keelhaul',d:16,st:{frail:2}},{n:'Bribe',d:10,add:['gold',2]}],
  m2:[{n:'Abandon Ship',b:16,self:{str:2},st:{vuln:2}},{n:'Broadside',d:4,x:4},{n:'Go Down With Me',d:22}]},
 // Waits in Act 2 when you ARE Captain Fathom
 coat:{n:'Your Empty Coat',hp:[170,170],boss:1,s:1.5,m:[{n:'Salute',b:12,self:{str:1}},{n:'Your Own Sabre',d:9,x:2},{n:'Your Own Trick',d:6,echo:1},{n:'Turn Out Your Pockets',d:10,add:['gold',2]}],
  m2:[{n:'Come Unstitched',b:16,self:{str:2},st:{vuln:2}},{n:'Buttons',d:4,x:4},{n:'Put Me Back On',d:22}]},
 // The second boss of each act. ex: who it was married to, row: what it throws at them. swallow: you are inside it until you cut through its belly.
 // toll: what the Ferryman asks for this turn, easy: what he does if he gets it
 mort:{n:'Mortimer',hp:[94,94],boss:1,ex:'dot',s:1.2,rage:'Dot?',st:{spat:1},m:[{n:'That Was My Lamp',row:7,b:6},{n:'Big Claw',d:15},{n:'You Never Liked It',row:8},{n:'Pipe Smoke',d:10,st:{weak:1}}],
  m2:[{n:'Sits Down',b:8},{n:'Nobody to Shout At',d:10,x:2},{n:'Throws the Lamp',d:22,self:{str:2}},{n:'Howl',d:6,x:3,self:{str:3}}]},
 dot:{n:'Dot',hp:[94,94],boss:1,side:1,ex:'mort',s:1.2,rage:'Mortimer?',st:{spat:1},m:[{n:'Good Hot Pan',d:13},{n:'Sixty Years',row:8},{n:'Over Her Glasses',d:9,st:{vuln:1}},{n:'Keep the Lamp',row:7,b:6}],
  m2:[{n:'Puts Down the Pan',b:8},{n:'Picks It Up Again',d:20},{n:'Scrambled',d:7,x:3},{n:'Who Will Do the Crossword',d:14,self:{str:3}}]},
 gulp:{n:'Old Open-Wide',hp:[240,240],boss:1,gulp:1,s:1.5,m:[{n:'Gape',b:10,st:{vuln:1}},{n:'Snap',d:21},{n:'Breathe In',d:6,b:10},{n:'Swallow You',d:13,swallow:1}],
  m2:[{n:'Churn',d:8,x:2},{n:'Squeeze',d:20},{n:'Hiccup',d:13,aff:['stung',2]}]},
 ferry:{n:'The Ferryman',hp:[215,215],boss:1,s:1.5,m:[{n:'Exact Change',d:26,worst:1,toll:'gold',easy:{n:'Much Obliged',d:13}},{n:'Mind the Oar',d:10,x:3,worst:1,toll:'card',easy:{n:'Steady',d:10,b:10}},{n:'Rock the Boat',d:20,st:{weak:1,frail:1},worst:1,toll:'hp',easy:{n:'Smooth Water',d:12}}],
  m2:[{n:'No Return Tickets',d:34,worst:1,toll:'gold',easy:{n:'Much Obliged',d:17}},{n:'Deep Water',d:12,x:3,worst:1,toll:'card',easy:{n:'Steady',d:14,b:10}},{n:'Capsize',d:28,st:{vuln:1},worst:1,toll:'hp',easy:{n:'Smooth Water',d:15}}]},
 // How you beat them is the point. wall: hits for the Block it has built, and spends it. again: back after this many turns while another of its kind stands. blast: what it does to its friends when it dies. boom: blows itself up
 brick:{n:'The Bricklayer',hp:[40,44],s:1.05,first:1,st:{mortar:1},m:[{n:'First Course',b:8},{n:'Trowel',d:6,b:6},{n:'Second Course',d:3,b:9},{n:'Over It Goes',wall:30}]},
 sprat:{n:'Close-Harmony Sprat',hp:[14,16],s:.78,again:2,st:{knit:1},m:[{n:'High Note',d:4},{n:'Low Note',d:6},{n:'Hum',d:2,b:5}]},
 barrel:{n:'Powder Barrel',hp:[24,27],s:.85,first:1,blast:20,st:{keg:1},m:[{n:'Fizz',b:4},{n:'Fizz Louder',b:4},{n:'Bang',d:26,boom:1}]},
 sponge:{n:'Old Sponge',hp:[62,68],s:1.1,st:{soak:3},m:[{n:'Lean',d:11},{n:'Drip on You',d:6,st:{frail:1}},{n:'Soak',b:8,h:8}]},
 pan:{n:'Matched Weight',hp:[46,46],s:.95,st:{even:1},m:[{n:'Tip',d:14},{n:'Settle',d:6,b:8},{n:'Judge You',d:7,x:2}]},
 seam:{n:'The Seamstress',hp:[104,110],s:1.25,st:{stitch:24},m:[{n:'Needle',d:17},{n:'Sew You In',d:9,aff:['barn',2]},{n:'Pull Tight',d:6,x:3}]},
 // Waits in a shortcut. You only have to last
 mako:{n:'Something Fast',hp:[92,98],elite:1,s:1.25,m:[{n:'Circle',d:9,st:{vuln:1}},{n:'Pass',d:6,x:2},{n:'Bite',d:17},{n:'Bite Harder',d:20}]},
 // What Follows: joins a fight when you carry cursed loot, a bigger part of it each time you drive it off
 stalk1:{n:'What Follows',hp:[26,28],s:1,part:1,st:{hunts:1},m:[{n:'Looks at You',d:5,st:{vuln:1}},{n:'Keeps Looking',d:9}]},
 stalk2:{n:'What Follows',hp:[38,42],s:1.15,part:1,st:{hunts:1},m:[{n:'Feels for You',d:5,x:2},{n:'Takes Hold',d:10,aff:['barn',2]}]},
 stalk3:{n:'What Follows',hp:[52,56],s:1.3,part:1,st:{hunts:1},m:[{n:'Opens',d:8,st:{weak:1,frail:1}},{n:'Closes',d:19}]},
 // Marked monsters: one on every map, always avoidable, guarding a relic you can see
 grudge2:{n:'Old Grudge',hp:[80,86],elite:1,mark:1,s:1.3,st:{keeps:1},m:[{n:'Settle Up',d:5},{n:'Count It Again',b:12},{n:'With Interest',d:6}]},
 pale:{n:'The Pale Sleeper',hp:[150,158],elite:1,mark:1,sleeps:1,s:1.35,st:{asleep:3},m:[{n:'Snore',b:10,self:{str:2}}],m2:[{n:'Who Woke Me',d:17},{n:'Tail',d:8,x:2},{n:'Roll Over',d:12,b:12}]},
 gloom:{n:'Lights Out',hp:[212,222],elite:1,mark:1,s:1.3,st:{eats:1},m:[{n:'Lure',st:{vuln:2},b:12},{n:'Snap',d:23},{n:'Put Out the Light',d:10,aff:['dark',4]},{n:'Thrash',d:8,x:3}]},
 // They change shape. shed: switches to m2 (and to picture f_<id>2) the moment it drops to half HP. spill: who climbs out when it dies. hatch: what it becomes when its egg runs out.
 hermit:{n:'Crab in a Teapot',hp:[37,41],s:.95,shed:{vuln:9},st:{pot2:1},m:[{n:'Lid Down',b:9},{n:'Clatter',d:7,b:4},{n:'Spout',d:10}],m2:[{n:'Where Is My Pot',d:6,x:2},{n:'Indecent',d:12}]},
 gent:{n:'The Tall Gentleman',hp:[46,50],s:1.2,spill:['rat','rat','rat'],st:{coats:1},m:[{n:'Good Evening',d:6,x:2},{n:'Squeak',b:8,self:{str:1}},{n:'Umbrella',d:14}]},
 pearl:{n:'Enormous Pearl',hp:[82,86],s:1.1,hatch:'hatch',st:{egg:3},m:[{n:'Gleam',b:12},{n:'Knock from Inside',b:10},{n:'Crack',b:6}]},
 hatch:{n:'What Was Inside',hp:[104,110],s:1.25,m:[{n:'Uncurl',d:14},{n:'Everything at Once',d:8,x:3},{n:'First Meal',d:26}]},
 // They're after something. filch: pearls taken. snatch: takes a relic. flee: gets away with it.
 cutp:{n:'Cutpurse Eel',hp:[33,37],s:.9,m:[{n:'Dip',d:5,filch:12},{n:'Dip Again',d:7,filch:15},{n:'Count It',b:8},{n:'Slip Away',flee:1}]},
 porter:{n:'The Porter',hp:[60,66],s:1.1,leaks:15,st:{purse:75,leaky:1},m:[{n:'Mind Your Backs',d:12},{n:'Put It Down a Minute',b:10,self:{str:1}},{n:'Trunk',d:16}]},
 ray:{n:'Magpie Ray',hp:[80,86],s:1.15,m:[{n:'Ooh, Shiny',d:9,snatch:1},{n:'Admire It',d:11,b:10},{n:'Swipe',d:18},{n:'Fly Away',flee:1}]},
 pup:{n:'Magpie Pup',pic:'ray',hp:[46,52],s:.85,m:[{n:'Ooh, Shiny',d:5,snatch:1},{n:'Admire It',d:6,b:6},{n:'Swipe',d:11},{n:'Fly Away',flee:1}]},
 // They work as a team. mend: heals all of them. guard: Block for all of them.
 pockle:{n:'Mr. Pockle',hp:[165,175],s:1.25,elite:1,st:{purse:120},m:[{n:'Opening Offer',d:10,x:2},{n:'Hidden Fee',d:8,filch:25,st:{weak:2}},{n:'Returns Policy',b:20,self:{str:2}},{n:'Everything Must Go',d:6,x:5},{n:'Final Price',d:27}]},
 nurse:{n:'Nurse Fish',hp:[23,27],s:.78,m:[{n:'Bandage',mend:7},{n:'Needle',d:5},{n:'Bandage',mend:7}]},
 lob:{n:'Old Lobster',hp:[27,31],s:.95,st:{guardf:1},m:[{n:'Behind Me',guard:6},{n:'Crush',d:9}]},
 drum:{n:'Drummer Boy',hp:[28,32],s:.98,m:[{n:'Faster',all:{str:1}},{n:'Sticks',d:4,x:2},{n:'Faster',all:{str:1}}]},
 butler:{n:'Her Butler',hp:[44,48],s:1.05,st:{guardf:1},m:[{n:'Allow Me',guard:9},{n:'Silver Tray',d:13}]},
 maid:{n:'Her Maid',hp:[32,36],s:.9,m:[{n:'Tidy Up',mend:12},{n:'Feather Duster',d:7,st:{weak:1}}]},
 footman:{n:'Her Footman',hp:[46,50],s:1,m:[{n:'Show You Out',d:17},{n:'Door in the Face',d:8,x:2}]},
 angler:{n:'Angler',hp:[74,80],s:1.05,m:[{n:'Lure',st:{vuln:2},b:8},{n:'Snap',d:22},{n:'Thrash',d:9,x:2}]},
 squid:{n:'Glass Squid',hp:[66,72],st:{arms:1},m:[{n:'Ink',d:8,aff:['stung',3]},{n:'Eight Arms',d:5,x:4},{n:'Beak',d:16}]},
 worm:{n:'Vent Worm',hp:[88,94],s:1.05,st:{hose:22},m:[{n:'Feed',b:12,self:{str:3}},{n:'Scald',d:13,b:8},{n:'Swallow',d:19}]},
 eyes:{n:'Watching Polyp',hp:[32,36],s:.72,again:2,st:{knit:1},m:[{n:'Glare',d:9},{n:'Whisper',b:6,all:{str:1}},{n:'Blink',d:6,st:{frail:1}}]},
 naut:{n:'Wary Nautilus',hp:[76,82],wary:1,st:{wary:1},m:[{n:'Squeeze',d:15},{n:'Jet',d:7,x:2},{n:'Tuck In',b:10,self:{str:2}}]},
 snuff:{n:'The Snuffer',hp:[70,76],s:1.1,m:[{n:'Snuff',d:6,aff:['dark',4]},{n:'Cold Hands',d:17},{n:'Drip',d:6,x:3}]},
 saint:{n:'The Crushed Saint',hp:[180,190],elite:1,s:1.3,m:[{n:'Weigh Down',d:10,aff:['barn',4]},{n:'Penance',d:8,x:3},{n:'Absolve',b:18,h:12,self:{str:2}},{n:'Fall',d:28}]},
 mimic:{n:'Hungry Chest',hp:[165,175],elite:1,s:1.1,m:[{n:'Creak',b:20,self:{str:4}},{n:'Chomp',d:21},{n:'Spit Coins',d:9,x:2,add:['gold',2]}]},
 thirst:{n:'The Duchess',hp:[250,250],boss:1,greed:1,s:1.6,pay:{n:'Count the Coins',b:10},m:[{n:'Good Evening',d:12,add:['gold',2]},{n:'Look at Me',st:{weak:2,frail:2},b:14,self:{str:1}},{n:'Her Many Hands',d:5,x:4},{n:'May I Have This Dance',b:10,st:{dance:1}},{n:'Join the Collection',d:34,worst:1}],
  m2:[{n:'Thief!',b:20,self:{str:2},add:['gold',3]},{n:'Mine, Mine',d:12,x:2,h:8},{n:'Weigh Him Down',st:{vuln:2},aff:['barn',4],b:10},{n:'Drag Him Under',d:40,worst:1}]}};
// How each creature's body moves. ui/14a-alive.js bends the pictures, 08-motion.css has the entrances, lunges and deaths
const BODY={
 float:'stalk1 stalk3 seam jelly octo squid siren angler naut hag gloom snuff ghoul figure',
 swim:'sprat mako gull moray cutp nurse shark pike dragon ray pup gulp pale',
 sway:'stalk2 sponge weed forest stalk boneworm worm eyes stayed mender',
 crawl:'brick crab lob pod hermit slug urchin rat hand hatch mort dot grudge2',
 stand:'otter whaler purser quarter captain coat gent porter pockle drum butler maid footman ferry',
 heavy:'collect thirst saint warden mimic clam pearl',
 hang:'barrel pan port star cannon'};
const BODYOF=Object.fromEntries(Object.entries(BODY).flatMap(([b,l])=>l.split(' ').map(k=>[k,b])));
// What each boss's name card says. sub: under the name. say: the first line (may be a function). rage: shouted at half health
const BOSS={
 mender:{sub:'Mends nets. Fills them, too.',say:'"Hold still, pet. This won\'t take a stitch."'},
 forest:{sub:'Every stalk is a finger',say:'It leans down to see what you are.',rage:'Lights out'},
 collect:{sub:'He has room for one more',say:'"Oh, lovely," he says. "A full set."',rage:'The big ones, then'},
 mort:{n:'Mortimer and Dot',sub:'Married sixty years. Divorced for one.',say:'"You can have him," says Dot. "I have had him. He does not improve."'},
 gulp:{sub:'Bigger on the inside',say:'There is a small light at the back of its throat. It is waving.'},
 ferry:{sub:'The only way across',say:'He holds out a hand. "Everybody pays," he says. "Some of them even arrive."',rage:'Halfway across'},
 captain:{sub:'Ninety years on the same watch',say:'"State your business. No? Good. I was bored."',rage:'Abandon ship!'},
 coat:{sub:'It kept your shape',say:'It salutes. You feel your own arm go up.',rage:'Unstitched'},
 thirst:{sub:'Everything down here is hers',say:()=>`"${G.relics.length} of my things," she says. "I counted."`,rage:'Thief!'}};
const ACTS=[
 {n:'The Shallows',sub:'Warm water, bright coral, bad tempers',elder:0,easy:[['crab'],['gull','gull'],['slug'],['jelly','gull'],['octo'],['hermit'],['cutp'],['brick'],['sprat','sprat']],hard:[['sprat','sprat','sprat'],['brick','gull'],['octo','gull'],['clam','jelly'],['clam','octo'],['gull','gull','gull'],['crab','urchin'],['jelly','slug'],['urchin','urchin','gull'],['jelly','jelly'],['nurse','crab'],['gull','lob','gull'],['nurse','lob'],['hermit','gull'],['cutp','urchin']],elite:[['warden'],['moray','moray']],boss:['mender']},
 {n:'The Wreckyard',sub:'Everyone else who came for the gold',elder:1,easy:[['hand'],['rat','rat'],['figure'],['cannon','rat'],['port','star'],['gent'],['porter'],['pup'],['sponge']],hard:[['barrel','hand'],['barrel','rat','rat'],['sponge','rat'],['purser','rat'],['purser','cannon'],['port','star','rat'],['hand','cannon'],['rat','rat','rat'],['ghoul','rat'],['figure','rat'],['ghoul','cannon'],['drum','hand'],['drum','rat','rat'],['porter','rat'],['porter','cannon'],['drum','figure']],elite:[['quarter'],['siren']],boss:['captain']},
 {n:'The Trench',sub:'Where the light gives up and the Duchess lies',elder:2,easy:[['angler'],['eyes','eyes'],['squid'],['worm'],['naut'],['pearl'],['ray'],['seam'],['pan','pan']],hard:[['seam','eyes'],['pan','pan','maid'],['snuff','eyes'],['naut','eyes'],['snuff','squid'],['eyes','eyes','eyes'],['angler','eyes'],['squid','worm'],['squid','eyes'],['worm','eyes'],['pearl','eyes'],['ray','eyes'],['footman','butler'],['maid','footman'],['maid','footman','butler']],elite:[['saint'],['mimic']],boss:['thirst']}];

// Another version of an act: its own look, creatures and boss. Which one you get is rolled at the start of the run and shown on the map.
// Some fights there also carry the place's rule (a status that is on you from the start).
const ALT=[
 {n:'The Kelp Forest',sub:'Tall, green, and very quiet',elder:0,bg:3,rule:'thick',easy:[['pike'],['otter'],['weed','gull'],['dragon','gull'],['slug'],['hermit'],['cutp'],['brick'],['sprat','sprat']],hard:[['sprat','sprat','sprat'],['brick','weed'],['pike','weed'],['otter','dragon'],['weed','weed'],['pike','gull'],['dragon','dragon'],['otter','weed'],['jelly','weed'],['pike','dragon'],['nurse','pike'],['weed','lob'],['nurse','otter'],['cutp','weed']],elite:[['stayed'],['moray','moray']],boss:['forest','stalk','stalk','stalk']},
 {n:'The Whale Graveyard',sub:'Something enormous died here, and everyone came',elder:1,bg:4,rule:'bones',easy:[['hag'],['boneworm','boneworm'],['pod'],['rat','boneworm'],['shark'],['gent'],['porter'],['pup'],['sponge']],hard:[['barrel','hag'],['barrel','boneworm','boneworm'],['sponge','boneworm'],['shark','boneworm'],['hag','pod'],['pod','boneworm'],['hag','rat'],['boneworm','boneworm','boneworm'],['pod','rat'],['ghoul','boneworm'],['shark','rat'],['drum','pod'],['porter','boneworm'],['drum','boneworm','boneworm']],elite:[['whaler'],['siren']],boss:['collect']}];

// Elders greet you at the top of each act and offer three gifts (the StS 2 "Ancients" slot)
const ELDERS=[
 {n:'Old Mother Ray',i:'ray',say:'Down for the Duchess, are you? They all are. Here, take something. Everyone who came before you did.'},
 {n:'The Ferryman, Sunk',i:'ferry',say:'Lovely boat. Terrible at floating. I still have the lost property, though. Go on. Nobody is coming back for it.'},
 {n:'A Very Large Eye',i:'bigeye',say:'SHE HAS SO MUCH GOLD. SHE HAS NEVER ONCE SHARED IT. SHE COUNTS EVERY RELIC YOU CARRY, AND SHE THINKS THEY ARE HERS. KEEP SOME PEARLS BACK. SHE CAN BE BOUGHT.'}];
const GIFTS=[ // a: which acts can offer it
 {n:'Lighter Pack',i:'rope',a:[0,1,2],d:'Remove 2 cards.',do:()=>removePick(2)},
 {n:'Sharp Tools',i:'wrench',a:[0,1,2],d:'Upgrade 3 random cards.',do:()=>upgradeRandom(3)},
 {n:'A Rare Catch',i:'fish',a:[0,1],d:'Choose 1 of 3 rare cards.',do:()=>addPick('r')},
 {n:'Lost Payroll',i:'coin',a:[0,1],d:'Gain 160 pearls.',do:()=>{G.gold+=160}},
 {n:'Curiosity',i:'crate',a:[0,1,2],d:'Gain 2 random relics and a Bad Omen.',do:()=>{gainRelic(randRelic());gainRelic(randRelic());addCard('omen')}},
 {n:'Thicker Skin',i:'heart',a:[0,1,2],d:'Gain 14 max HP.',do:()=>gainMax(14)},
 {n:'Barbed Gift',i:'urchin',a:[0,1,2],d:'Enchant 2 attacks with Barbed.',do:()=>enchantPick('barbed',2)},
 {n:'Tar Bucket',i:'drop',a:[1,2],d:'Enchant 2 Block skills with Tarred.',do:()=>enchantPick('tarred',2)},
 {n:'Corked',i:'bottle',a:[0,1,2],d:'Enchant a card with Buoyant.',do:()=>enchantPick('buoyant',1)},
 {n:'Leviathan Tooth',i:'tooth',a:[1,2],d:RELICS.levi.d,relic:'levi'},
 {n:'Sleepless Crown',i:'crown',a:[1,2],d:RELICS.crown.d,relic:'crown'},
 {n:'Hollow Shell',i:'shell',a:[1,2],d:RELICS.hollow.d,relic:'hollow'},
 {n:'Belt of Jars',i:'jar',a:[0,1],d:RELICS.bigjar.d,relic:'bigjar'}];
const EVENTS={
 welder:{n:'The Welder',i:'hammer',x:'A blue light, hissing, where no light should work. She lifts her mask. Under it is another mask. "Two into one," she says. "No charge. I just like the noise."',o:[
  {t:'Give her a pair',s:'Fuse two cards into one, free.',if:()=>canFuse(),do:async()=>await fusePick()?'She hands it over still glowing. It does not cool down.':'"Suit yourself." The light goes out, and so does she.'},
  {t:'Ask what she is short of',s:'Choose a card that fuses with something you own.',if:()=>halves().length>0,do:async()=>{const l=shuffle(halves()).slice(0,3).map(id=>make(id));for(const c of await UI.pick('Choose a card',l,1))G.deck.push(c);return'"Find me again when you have both," she says. "Or do not. I will be welding something."'}},
  {t:'Watch the light',s:'Upgrade a random card. Lose 4 HP.',do:()=>{upgradeRandom(1);loseOut(4);return'You were told not to look directly at it. You looked directly at it.'}}]},
 bottle:{n:'A Bottle, Still Corked',i:'bottle',x:'It sits upright in the sand as if someone set it there. There is a letter inside, and something behind the letter that moves.',o:[
  {t:'Take it, unopened',s:'Gain the Quest card Sealed Bottle.',do:()=>{addCard('q_bottle');return'You wedge it in your pack. It is heavier than it looks, and warm.'}},
  {t:'Break it open now',s:'Gain 45 pearls. Lose 6 HP.',do:()=>{G.gold+=45;loseOut(6);return'The letter was a bill. The thing behind it bit you and left.'}}]},
 widow:{n:'The Widow in the Crow\'s Nest',i:'heart',x:'The mast still stands, forty feet under. She still keeps watch at the top of it. "If you\'re going down to the Duchess," she says, "you might run into whoever took this from him."',o:[
  {t:'Carry her locket',s:'Gain the Quest card Widow\'s Locket.',do:()=>{addCard('q_locket');return'She does not say thank you. She says "both of them, if there are two."'}},
  {t:'Sit with her a while',s:'Heal 15 HP.',do:()=>{heal(15);return'You share her thermos, somehow, and watch the light move on the surface.'}}]},
 smith:{n:'Vent Forge',i:'hammer',x:'A crack in the seabed breathes orange. Somebody has set an anvil beside it, and a very polite sign: ONE PER CUSTOMER.',o:[
  {t:'Work the metal',s:'Upgrade a card.',do:async()=>{await upgradePick(1);return'It takes the heat well. So do you, mostly.'}},
  {t:'Fold in your own blood',s:'Enchant an attack with Bloodknot.',do:async()=>{await enchantPick('blood',1);return'The edge comes out red and stays that way.'}},
  {t:'Lean closer',s:'Upgrade 2 random cards. Lose 9 HP.',do:()=>{upgradeRandom(2);loseOut(9);return'Your eyebrows are a fair price.'}}]},
 mouth:{n:'A Mouth in the Mud',i:'whirl',x:'It is about the size of a well and has good teeth. "I\'ll take what you don\'t want," it says. "I am not choosy."',o:[
  {t:'Feed it a card',s:'Remove a card.',do:async()=>{await removePick(1);return'It chews for a long time. "Needed salt," it says.'}},
  {t:'Feed it two',s:'Remove 2 cards. Lose 6 max HP.',do:async()=>{await removePick(2);G.max-=6;G.hp=Math.min(G.hp,G.max);return'It was not careful about where the cards ended and your hand began.'}},
  {t:'Walk around it',s:'Nothing happens.',do:()=>'"Rude," says the mouth.'}]},
 cards:{n:'Three Skeletons Playing Cards',i:'skull',x:'They have been at this hand since before the ship went down. One of them deals you in without looking up.',o:[
  {t:'Play for pearls',s:'50%: gain 90 pearls. 50%: gain a Bad Omen.',do:()=>{if(rnd()<.5){G.gold+=90;return'You win with a pair of fours. Nobody has ever been so happy for you.'}addCard('omen');return'You lose. One of them hands you a card that was not in the deck.'}},
  {t:'Swap a card',s:'Transform a card into a random one.',do:async()=>{await transformPick(1);return'"Interesting," says the dealer, who has no eyes.'}},
  {t:'Fold',s:'Leave with a vial.',do:()=>gainPotion(randPotion())?'They let you take a drink for the road.':'They offer you a drink, but your belt is full.'}]},
 gulls:{n:'The Herring Parliament',i:'fish',x:'Thousands of them, in rows, all turning at once. They stop when you arrive. One swims forward offering a scale, which must hurt, as it is attached.',o:[
  {t:'Accept the scale',s:'Enchant a card with Swift.',do:async()=>{await enchantPick('swift',1);return'The vote was 212 to 9. You will remember the nine.'}},
  {t:'Bribe the chair',s:'Pay 60 pearls. Gain a relic.',if:()=>G.gold>=60,do:()=>{G.gold-=60;const r=randRelic();gainRelic(r);return`Motion carried. You are awarded: ${r?RELICS[r].n:'nothing. You own it all already'}.`}}]},
 shrine:{n:'Shrine to a Smaller God',i:'fish',x:'Knee high, made of cans. A god of lost keys, maybe, or of wet socks. It looks delighted to have a visitor.',o:[
  {t:'Leave an offering',s:'Lose 8 HP. Gain a relic.',do:()=>{loseOut(8);const r=randRelic();gainRelic(r);return`Something small and grateful presses a gift on you: ${r?RELICS[r].n:'nothing. You own it all already'}.`}},
  {t:'Sleep beside it',s:'Heal 25% of your max HP.',do:()=>{heal(Math.floor(G.max*.25));return'You dream of finding everything you ever lost. Most of it was socks.'}}]},
 wreck:{n:'A Ship You Recognise',i:'anchor',x:'You served on her, or nearly did. The cabin door is wedged, but the galley hatch is open and the water around it tastes, impossibly, of soup.',o:[
  {t:'Force the cabin',s:'Choose 1 of 3 cards. Lose 5 HP.',do:async()=>{loseOut(5);await addPick('u');return'The captain\'s log ends mid-sentence. You take what is useful.'}},
  {t:'Go for the soup',s:'Gain 6 max HP.',do:()=>{gainMax(6);return'It is very good soup. You decide not to think about it.'}}]},
 // Found with salvage
 lost:{n:'Lost Property',lk:4,i:'crate',x:'A counter, a bell, and a shelf of things people dropped off ships. The attendant is a crab in a small hat. "Describe it," says the crab.',o:[
  {t:'Describe something you own',s:'Trade your newest relic for 2 random ones.',if:()=>G.relics.length>1,do:()=>{G.relics.pop();const a=randRelic();gainRelic(a);const b=randRelic();gainRelic(b);return'"Funny," says the crab, "someone handed in two." You leave before it can ask anything else.'}},
  {t:'Describe something you don\'t',s:'60%: gain a relic. 40%: gain a Bad Omen.',do:()=>{if(rnd()<.6){const r=randRelic();gainRelic(r);return`"That does sound like yours," says the crab. It was not. You now own: ${r?RELICS[r].n:'nothing. You own it all already'}.`}addCard('omen');return'"Describe the scratch on the back," says the crab. You cannot. It writes your name down.'}},
  {t:'Hand something in',s:'Remove a card.',do:async()=>{await removePick(1);return'The crab tickets it, shelves it, and forgets you completely.'}}]},
 door:{n:'A Door, Standing Up',lk:10,i:'door',x:'No wall. No ship. Just a door on the seabed, painted green, with light under it. Somebody on the other side is humming.',o:[
  {t:'Knock',s:'Choose 1 of 3 rare cards. Lose 10 HP.',do:async()=>{loseOut(10);await addPick('r');return'The humming stops. The door opens exactly wide enough for one arm, which hands you something and then hits you.'}},
  {t:'Go through',s:'Transform 2 cards. Gain 8 max HP.',do:async()=>{await transformPick(2);gainMax(8);return'You come out the same side you went in. Your pack has been tidied by someone with opinions.'}},
  {t:'Take the door',s:'Gain 110 pearls and a Bad Omen.',do:()=>{G.gold+=110;addCard('omen');return'It comes up easily. The humming follows you for the rest of the day.'}}]}};
// More ? rooms. x and o may be functions when a room changes. when: hide a choice. if: show it, but greyed out. do returns what happened, or nothing to stay in the room.
// solo: never drawn at random (see 05a-pockle.js for when Mr. Pockle turns up). pic: use another room's picture.
const RING=[3,5,8,12,17];
Object.assign(EVENTS,{
 scale:{n:'The Weighing',i:'glass',x:'A brass scale as tall as you are, standing on nothing. One pan is empty. The other is also empty, but lower.',o:[
  {t:'Weigh a card',s:'Sell a card: 20 pearls for a basic one, 35 common, 60 uncommon, 120 rare.',do:async()=>{const c=(await pickDeck('Remove a card: the scale pays you for it',c=>SELL[CARDS[c.id].r],1))[0];if(!c)return;G.deck.splice(G.deck.indexOf(c),1);const p=SELL[CARDS[c.id].r];G.gold+=p;return`The pan drops, and ${p} pearls roll out of the base. It was worth exactly that, apparently.`}},
  {t:'Weigh yourself',s:'Lose 8 max HP. Choose 1 of 3 rare cards.',do:async()=>{G.max-=8;G.hp=Math.min(G.hp,G.max);await addPick('r');return'You come out lighter. You do not ask what it kept.'}},
  {t:'Put your thumb on it',s:'50%: gain 110 pearls. 50%: lose 60.',do:()=>{if(rnd()<.5){G.gold+=110;return'It notices. It lets you have this one.'}G.gold=Math.max(0,G.gold-60);return'It notices. It puts ITS thumb on.'}}]},
 twin:{n:'Somebody in Your Suit',i:'helmet',x:'Same dents. Same patch on the knee. They lift a hand at the same moment you do, and you both wait for the other one to put it down.',o:[
  {t:'Compare packs',s:'Copy a card in your deck.',do:async()=>{const c=(await pickDeck('Choose a card to copy',c=>CARDS[c.id].y!=='Q'&&CARDS[c.id].y!=='X',1))[0];if(!c)return;const n=make(c.id,c.up);if(c.ench)n.ench=c.ench;G.deck.push(n);return`They have a ${CARDS[c.id].n} too. They hand it over, and look relieved.`}},
  {t:'Swap a few things',s:'Transform 2 cards. The new ones are upgraded.',do:async()=>{const k=new Set(G.deck);await transformPick(2);for(const c of G.deck)if(!k.has(c)&&canUp(c))c.up=1;return'Everything of theirs is in better condition than yours. You decide not to think about why.'}},
  {t:'Shake hands',s:'Heal 18 HP.',do:()=>{heal(18);return'The glove is warm. Yours has not been warm in years. You both go the way you came.'}}]},
 bell:{n:'The Bell That Counts',i:'bell',x:()=>G.ev.n?`It has rung ${G.ev.n} time${G.ev.n>1?'s':''}. Your teeth ache. There are more pearls on the sand than there were.`:'A ship\'s bell, upright in the sand, with a rope that wants pulling. Each ring shakes something valuable loose. Each ring is louder.',o:()=>[
  ...(G.ev.n||0)<5?[{t:G.ev.n?'Ring it again':'Ring it',s:`Lose ${RING[G.ev.n||0]} HP. Gain ${G.ev.n===4?'a relic':'35 pearls'}.`,do:()=>{const n=G.ev.n||0;G.ev.n=n+1;loseOut(RING[n]);if(n<4){G.gold+=35;return}const r=randRelic();gainRelic(r);return`The fifth ring cracks it down the middle. Inside, wrapped in oilcloth: ${r?RELICS[r].n:'nothing at all'}.`}}]:[],
  {t:G.ev.n?'Let go of the rope':'Leave it alone',s:G.ev.n?'Leave with what you have.':'Nothing happens.',do:()=>G.ev.n?'Behind you, it rings once more on its own. Nobody is touching it.':'You feel it being disappointed in you for quite some distance.'}]},
 library:{n:'The Drowned Library',i:'book',x:'The shelves held. The books did not, mostly. A long pale eel in spectacles looks up from the returns desk and puts one fin to her lips.',o:[
  {t:'Borrow a book',s:'Choose 1 of 5 cards.',do:async()=>{const l=shuffle(pool()).slice(0,5).map(id=>make(id));for(const c of await UI.pick('Choose a card',l,1))G.deck.push(c);return'Due back in two weeks. She stamps it, and then, after thinking about it, your hand.'}},
  {t:'Read where you stand',s:'Upgrade a card. Heal 6 HP.',do:async()=>{await upgradePick(1);heal(6);return'It is the quietest hour you have had in a year. Somebody has underlined all the good parts.'}},
  {t:'Take the expensive ones',s:'Gain 95 pearls. Lose 9 HP.',do:()=>{G.gold+=95;loseOut(9);return'She does not shout. She throws the encyclopedia, A to F.'}}]},
 ship:{n:'The Ship Going the Other Way',i:'boat',x:'Lights in every window, and music. She passes right over you, keel first, sailing along the underside of the water. Someone has left a ladder down.',o:[
  {t:'Climb aboard',s:'Heal 12 HP. Your next room can be any room in the row below.',do:()=>{heal(12);G.free=1;return'They give you soup and a dance and put you off wherever you point. Nobody will tell you what year it is.'}},
  {t:'Cut the ladder and keep what falls',s:'Fight an elite. It guards a relic.',do:()=>ambush(one(placeOf().elite))},
  {t:'Stand very still',s:'Gain 5 max HP.',do:()=>{gainMax(5);return'She takes an hour to go by. By the end of it your heart is beating in time with the band.'}}]},
 egg:{n:'Something Left You an Egg',i:'shell',x:'It is the size of a football and it is sitting in your footprint. There is no nest and no mother. It is warm, and when you look away it is closer.',o:[
  {t:'Carry it',s:'Gain the Quest card Warm Egg.',do:()=>{addCard('q_egg');return'You button it into your coat. It settles. You have been chosen for something.'}},
  {t:'Eat it',s:'Gain 9 max HP. Gain a Bad Omen.',do:()=>{gainMax(9);addCard('omen');return'Delicious. You will think about it every day for the rest of your life.'}}]},
 race:{n:'Seahorse Racing',i:'ribbon',x:'Three lanes marked out in cutlery. The favourite is called Thunder. The old one is called Gerald. Gerald is asleep.',o:[
  {t:'Bet on Thunder',s:'Pay 40 pearls. 60%: win 85.',if:()=>G.gold>=40,do:()=>{G.gold-=40;if(rnd()<.6){G.gold+=85;return'Thunder by a length. The crowd, which is one crab, goes wild.'}return'Thunder stops halfway to eat the track.'}},
  {t:'Bet on Gerald',s:'Pay 40 pearls. 25%: win 220.',if:()=>G.gold>=40,do:()=>{G.gold-=40;if(rnd()<.25){G.gold+=220;return'Nobody can explain it. Gerald wakes up, wins, and goes back to sleep.'}return'Gerald finishes on Thursday.'}},
  {t:'Have a word with Thunder',s:'Lose 7 HP. Pay 40 pearls. 65%: Gerald wins you 130.',if:()=>G.gold>=40,do:()=>{loseOut(7);G.gold-=40;if(rnd()<.65){G.gold+=130;return'Thunder kicks you twice, then thinks about what you said, and pulls up lame at the last fork. Nobody suspects a thing.'}return'Thunder kicks you twice and wins out of spite.'}},
  {t:'Just watch',s:'Heal 5 HP.',do:()=>{heal(5);return'You share a bag of something salty with the crab. Gerald snores. It is a lovely afternoon.'}}]},
 confess:{n:'A Confession Box',i:'door',x:'Carved oak, standing open. On the far side of the grille, something with a great many legs arranges itself comfortably. "Whenever you are ready," it says.',o:[
  {t:'Confess all of it',s:'Remove every Bad Omen from your deck. Heal 10 HP.',if:()=>G.deck.some(c=>c.id==='omen'),do:()=>{G.deck=G.deck.filter(c=>c.id!=='omen');heal(10);return'"Oh dear," it says, several times, delighted. You do feel better.'}},
  {t:'Confess something small',s:'Pay 35 pearls. Remove a card.',if:()=>G.gold>=35,do:async()=>{const n=G.deck.length;await removePick(1);if(G.deck.length===n)return;G.gold-=35;return'"Is that all?" it says. It sounds a little let down. The plate comes round anyway.'}},
  {t:'Sit on the other side',s:'Choose 1 of 3 rare cards. Gain a Bad Omen.',do:async()=>{await addPick('r');addCard('omen');return'You listen for an hour. You learn something useful, and something you would give a great deal not to know.'}}]},
 /* ---------- Mr. Pockle, once in every act. He remembers. ---------- */
 pock1:{n:'Mr. Pockle, Pinned',i:'coin',solo:1,x:'An anchor has come down on the tails of his waistcoat. He does not mention it. "Pockle," he says. "Of the Bargain Barge. You look like somebody who buys things."',o:[
  {t:'Lift the anchor',s:'Lose 6 HP. He will remember it.',do:()=>{loseOut(6);mood(2);return'"I was resting," he says, and straightens every one of his watches. "But I do not forget. Nobody can say Pockle forgets."'}},
  {t:'Go through his pockets',s:'Gain 75 pearls. He will remember that too.',do:()=>{G.gold+=75;pk().stole++;mood(-2);return'He watches you do it with great interest, the way you would watch a man write down his own address.'}},
  {t:'Buy the box he is sitting on',s:'Pay 45 pearls. 65%: a relic. 35%: a brick.',if:()=>G.gold>=45,do:()=>{G.gold-=45;mood(1);if(rnd()<.65){const r=randRelic();gainRelic(r);return`Inside: ${r?RELICS[r].n:'dust'}. "I had no idea," says Mr. Pockle, and for once that is true.`}gainRelic('brick');return'It is a brick. "It is a very GOOD brick," says Mr. Pockle.'}}]},
 pock2:{n:'Mr. Pockle Again',i:'coin',solo:1,pic:'pock',x:()=>pk().mood<0?'He is not alone this time. Something large is standing behind him with its sleeves rolled. "We were just talking about you," says Mr. Pockle. "Weren\'t we, Dennis."':pk().mood>0?'"There you are!" He looks over both shoulders, and then over yours. "I have a small job. I have a small favor. I am a man of many small things."':'"Do I know you?" says Mr. Pockle, who plainly does. He has a parcel under one fin and would rather he did not.',o:[
  {t:'Carry his parcel',s:'Gain the Quest card Pockle\'s Parcel.',when:()=>pk().mood>=0,do:()=>{addCard('q_parcel');return'"Any of my shops will do. Do not shake it. Do not let it hear you talking about it."'}},
  {t:'Open it in front of him',s:'Gain a relic from under his counter. He will never forgive it.',when:()=>pk().mood>=0&&counter().length>0,do:()=>{const r=one(counter());gainRelic(r);mood(-4);return`${RELICS[r].n}. He goes very quiet. He takes out a small book and writes in it for a long time.`}},
  {t:'Ask for the favor',s:'His next shop is half price.',when:()=>pk().mood>0,do:()=>{pk().half=1;return'"For you? Half. Half! I shall have to sell one of the children." He does not have any children.'}},
  {t:'Pay what you owe him',s:'Pay 80 pearls. He calls it even.',when:()=>pk().mood<0,if:()=>G.gold>=80,do:()=>{G.gold-=80;pk().mood=1;return'He counts it twice, bites one, and puts an arm around you. "Water under the boat," he says.'}},
  {t:'Meet Dennis',s:'Fight his hired help. They guard a relic.',when:()=>pk().mood<0,do:()=>ambush(['porter','rat'])},
  {t:'Let them search you',s:'Lose 14 HP. He calms down a little.',when:()=>pk().mood<0,do:()=>{loseOut(14);mood(1);return'Dennis is thorough. Dennis is, in his way, a professional.'}}]},
 pock3:{n:'Mr. Pockle, Closing Down',i:'coin',solo:1,pic:'pock',x:()=>pk().mood<0?'The barge is shuttered. He is waiting outside it with his waistcoat folded neatly on a crate. "I have been so looking forward to this," he says.':pk().mood>0?'"Everything must go," he says. "Me included. Nobody does business with her and retires." He looks at you for a while. "You have been a good customer. I have had four."':'"Everything must go," says Mr. Pockle, packing. He does not look up. "You buying, or are you just wet?"',o:()=>[
  ...(pk().mood>0?(G.ev.pick||[]):[]).map(r=>({t:'Take '+RELICS[r].n,s:RELICS[r].d,ic:RELICS[r].i,do:()=>{gainRelic(r);return'"Under the counter," he says. "Where I keep the things I like." He shakes your hand, and then checks that he still has all his rings.'}})),
  ...(pk().mood===0?(G.ev.pick||[]).slice(0,1):[]).map(r=>({t:'Buy '+RELICS[r].n,s:`Pay 90 pearls. ${RELICS[r].d}`,ic:RELICS[r].i,if:()=>G.gold>=90,do:()=>{G.gold-=90;gainRelic(r);return'"No returns," he says. "Especially not now."'}})),
  {t:'Ask him to talk to the Duchess',s:`${pk().mood>0?'':'Pay 40 pearls. '}When you pay her, her price starts at 15 pearls, not 40.`,when:()=>pk().mood>=0,if:()=>pk().mood>0||G.gold>=40,do:()=>{if(pk().mood<1)G.gold-=40;pk().word=1;return'"She owes me for a chandelier," he says. "I will put in a word. Do not mention the chandelier."'}},
  {t:pk().mood<0?'Roll your sleeves up':'Rob him, for old times\' sake',s:'Fight Mr. Pockle. He carries 120 pearls and the best of his stock.',do:()=>{G.guard=counter()[0]||null;return ambush(['pockle'],G.guard)}},
  {t:'Pay him to forget you',s:'Pay 110 pearls.',when:()=>pk().mood<0,if:()=>G.gold>=110,do:()=>{G.gold-=110;pk().mood=0;return'"Forget who?" says Mr. Pockle, and puts his waistcoat back on.'}},
  {t:'Swim for it',s:'Lose 15 HP.',when:()=>pk().mood<0,do:()=>{loseOut(15);return'He is faster than he looks. He has always been faster than he looks.'}}]}});
const SELL={basic:20,c:35,u:60,r:120,f:120};
Object.assign(RELICS,{ // r:'p' is only ever found under Mr. Pockle's counter, r:'q' is earned
 scales:{n:'Crooked Scales',r:'p',i:'scales',d:'Shops charge you a quarter less, and haggling always works.'},
 gtooth:{n:'Somebody\'s Gold Tooth',r:'p',i:'tooth',d:'After each fight, heal 1 HP for every 25 pearls you hold, up to 9.',win:()=>heal(Math.min(9,Math.floor(G.gold/25)))},
 watchb:{n:'Watch That Runs Backward',r:'p',i:'watch',d:'At the start of your 3rd turn, gain 2 energy and draw 2.',turn:()=>{if(C.turn===3){X.energy(2);X.draw(2)}}},
 skkey:{n:'Skeleton Key',r:'p',i:'key',d:'Chests hold a second relic.'},
 brick:{n:'An Excellent Brick',r:'q',i:'stone',d:'Start each combat with 2 Block. Mr. Pockle guarantees it.',start:()=>X.rawBlock(2)},
 friend:{n:'Small Friend',r:'q',i:'fish',d:'At the start of each turn, it bites a random enemy for 4.',turn:()=>{if(alive().length)X.raw(one(alive()),4)}}});
Object.assign(CARDS,{
 q_egg:{n:'Warm Egg',y:'Q',cost:null,r:'quest',v:{},u:{},i:'shell',quest:{on:'win',n:4,done:()=>{gainRelic('friend');return'The Warm Egg hatches. It has decided that you are its mother. You gain Small Friend.'}},x:'Quest: win 4 fights with this in your deck. Then it hatches.'},
 q_parcel:{n:'Pockle\'s Parcel',y:'Q',cost:null,r:'quest',v:{},u:{},i:'crate',quest:{on:'shop',n:1,done:()=>{const r=randRelic();gainRelic(r);G.gold+=70;mood(2);return`"You did not shake it," he says, moved. He gives you 70 pearls${r?` and ${RELICS[r].n}`:''}.`}},x:'Quest: bring this to any shop. Mr. Pockle pays 70 pearls and a relic.'}});
/* ---------- the daily dive: a prebuilt deck, one act, one twist, one score ---------- */
const DAILY=[
 {c:'diver',n:'Pressure Cooker',d:'d_kick*2 d_brace*3 d_bear*2 d_quick*2 d_blow*2 d_charge d_lungs d_depth d_implode'},
 {c:'diver',n:'A Thousand Knocks',d:'d_rivet*3 d_hammer*3 d_grit*2 d_brace*2 d_shoulder*3 d_shore d_quick'},
 {c:'diver',n:'Tin Can',d:'d_shore*2 d_brace*2 d_steam*2 d_hull d_iron d_breath*2 d_bear*2 d_blow*2 d_boiler'},
 {c:'salt',n:'Pickle Barrel',d:'s_pickle*4 s_spray*2 s_break*2 s_shawl*2 s_great s_choir s_wound s_rip s_moon'},
 {c:'salt',n:'Spin the Moon',d:'s_turn*3 s_moon*2 s_rip*2 s_spring s_under*2 s_break*2 s_glass s_king s_stone'},
 {c:'salt',n:'Bird Problem',d:'s_gull*4 s_ward s_shawl*3 s_kelp s_mael s_rope*2 s_pool*2 s_keep'},
 {c:'cap',n:'Overbooked',d:'k_muster*2 k_pipe*2 k_biscuit k_all k_plank*2 k_burial k_wake k_feed k_coat*3 k_shift'},
 {c:'cap',n:'Last One Aboard',d:'k_alone*3 k_pistol*2 k_watch*2 k_coat*4 k_drag k_hook*2 k_calm k_gun'},
 {c:'cap',n:'Gun Deck',d:'k_muster*3 k_powder*2 k_medal*2 k_fire*2 k_ship k_broad*2 k_rail*2 k_coat*2'},
 {c:'debt',n:'Maxed Out',d:'b_tab*2 b_double*2 b_ante*2 b_split b_shark*2 b_high b_coat*3 b_allin b_change'},
 {c:'debt',n:'Wasn\'t Me',d:'b_notme*2 b_bill*3 b_ante*2 b_round b_slip*2 b_sign b_bones b_coat*3'},
 {c:'debt',n:'Exact Change',d:'b_change*2 b_pawn b_call*2 b_coat*3 b_double*2 b_crook b_ace b_smoke b_card*2'}];
// Twists sit in the relic row like any relic, so they explain themselves there
const TWISTS=['t_loud','t_first','t_brine','t_spines','t_crew','t_big','t_hand','t_glass'];
Object.assign(RELICS,{
 t_loud:{n:'Twist: Loud Water',r:'t',i:'bell',d:'Every hit deals 50% more damage. Theirs too.'},
 t_first:{n:'Twist: Free Sample',r:'t',i:'feather',d:'The first card you play each turn costs 0.'},
 t_brine:{n:'Twist: Bad Batch',r:'t',i:'jar',d:'Everyone else starts each fight with 9 Brine.',start:()=>X.all('brine',9)},
 t_spines:{n:'Twist: Prickly Morning',r:'t',i:'urchin',d:'Every enemy starts with 2 Thorns. You start each fight with 3 Strength.',start:()=>{X.all('thorns',2);X.me('str',3)}},
 t_crew:{n:'Twist: Borrowed Crew',r:'t',i:'skull',d:'Start each fight with a Gunner and a Cook aboard, whoever you are.',start:()=>{X.aboard('gun');X.aboard('cook')}},
 t_big:{n:'Twist: Big Fish',r:'t',i:'fish',d:'Enemies have 35% more HP. You get 1 more energy each turn.',e:1},
 t_hand:{n:'Twist: Butterfingers',r:'t',i:'fist',d:'Draw 3 more cards each turn. Every card you play costs you 1 HP.',played:()=>X.lose(1)},
 t_glass:{n:'Twist: Thin Glass',r:'t',i:'glass',d:'You start each fight with 2 Vulnerable and 2 Strength.',start:()=>{X.me('vuln',2);X.me('str',2)}}});
/* ---------- things to wear: sleeves and outfits change looks, never rules ---------- */
const SLEEVES=[{id:'',n:'Anchor',edge:'#a99f86'},
 {id:'crab',n:'Pinchpenny',d:'Beat the boss of the Shallows.',edge:'#e2694a'},{id:'helmet',n:'Bolted Down',d:'Win as the Diver.',edge:'#f0a04e'},{id:'moon',n:'High Water',d:'Win as the Saltwife.',edge:'#a987bd'},{id:'skull',n:'Below Decks',d:'Win as the Drowned Captain.',edge:'#5fa8a0'},
 {id:'dice',n:'Loaded',d:'Win as the Debtor.',edge:'#8fae6a'},
 {id:'duck',n:'Bath Time',d:'Beat a daily dive.',edge:'#5fb5d0'},{id:'crown',n:'Not One Pearl',d:'Beat the Duchess without ever paying her.',edge:'#b9577a'},{id:'octo',n:'Sticky Fingers',d:'Beat 150 foes in all.',edge:'#c98f30'},{id:'charm',n:'Warded',d:'Win at Depth 2 or deeper.',edge:'#8fd6cc'}];
const OUTFITS={
 diver:[{id:'',n:'Brass and Canvas'},{id:'iron',n:'Black Iron',d:'Beat the Wreckyard boss as the Diver.'},{id:'bowl',n:'Goldfish Bowl',d:'Win as the Diver.'},{id:'reef',n:'Reef Suit',d:'Win as the Diver at Depth 1 or deeper.'}],
 salt:[{id:'',n:'Sea Witch'},{id:'storm',n:'Storm Warning',d:'Beat the Wreckyard boss as the Saltwife.'},{id:'bride',n:'The Bride She Was',d:'Win as the Saltwife.'},{id:'ember',n:'Vent Witch',d:'Win as the Saltwife at Depth 1 or deeper.'}],
 cap:[{id:'',n:'Captain Fathom'},{id:'navy',n:'Dress Blues',d:'Beat the Wreckyard boss as the Captain.'},{id:'shore',n:'Shore Leave',d:'Win as the Captain.'},{id:'ghost',n:'Properly Dead',d:'Win as the Captain at Depth 1 or deeper.'}],
 debt:[{id:'',n:'Down on His Luck'},{id:'velvet',n:'Lucky Streak',d:'Beat the Wreckyard boss as the Debtor.'},{id:'gold',n:'Paid in Full',d:'Win as the Debtor.'},{id:'mourn',n:'Dressed for It',d:'Win as the Debtor at Depth 1 or deeper.'}]};
// The key an outfit is saved under. i: 1 for beating the second boss, 2 for winning, 3 for winning at Depth 1 or deeper
const outfitKey=(c,i)=>c+'_'+OUTFITS[c][i].id;
/* ---------- builds: three ways to play each character's one trick ---------- */
// Own 3 different cards of a build and its bonus is on for the rest of the run. A fused card counts as 2.
const SETS={
 burst:{c:'diver',n:'The Big One',i:'bomb',how:'Save up Pressure for one enormous Burst.',d:'After a Burst, you keep 3 Pressure.',l:'d_depth d_implode d_charge d_lungs d_ballast d_rated d_wind d_torp d_hold f_big d_over d_shard d_tether d_geyser d_after'},
 leak:{c:'diver',n:'Slow Leak',i:'steam',how:'Vent small, Vent often.',d:'Whenever you Vent, deal 6 damage to ALL enemies.',vent:()=>X.rawAll(6),l:'d_steam d_hull d_relief d_second d_quick d_puff d_hiss d_kettle f_safety d_pin d_jet d_bubble d_tap d_regul d_pump d_dead d_snap d_kettle2'},
 deep:{c:'diver',n:'Sealed Tight',i:'helmet',how:'Never Vent. Get stronger by holding it in.',d:'End your turn with 10 or more Pressure to gain 7 Block.',end:()=>{if(C.press>=10)X.rawBlock(7)},l:'d_breath d_crush d_bends d_boiler d_bulk d_iron d_fuse d_weight d_stone d_sit f_rock d_drill d_heavy d_squeeze d_knock d_trail'},
 brine:{c:'salt',n:'Pickled',i:'jar',how:'Bury them in Brine and wait.',d:'Whenever you apply Brine, apply 1 more.',l:'s_pickle s_spray s_wound s_great s_choir s_net s_drink s_lick s_cure s_bitter f_barrel s_brack s_open s_pot s_crust s_spite s_suitor s_boil s_pull s_wrack s_rime'},
 turn:{c:'salt',n:'Restless Tide',i:'moon',how:'Turn the tide as often as you can.',d:'Whenever the tide turns, deal 3 damage to ALL enemies.',tide:()=>X.rawAll(3),l:'s_moon s_rip s_spring s_king s_twist s_eddy s_daugh f_moon s_lap s_count s_crest s_seventh'},
 side:{c:'salt',n:'High and Low',i:'wave',how:'Hit on the Ebb, hold on the Flow.',d:'Ebb: your hits deal 3 more. Flow: your cards give 3 more Block.',l:'s_under s_stone s_break s_rope s_pool s_glass s_letter s_slack s_surge s_haven s_storm f_ninth s_both s_neap s_lure s_flood'},
 crew:{c:'cap',n:'Full Crew',i:'skull',how:'Keep three ghosts aboard and make them better.',d:'With 3 ghosts aboard, they have 2 more Rank.',l:'k_broad k_rail k_medal k_gang k_ship k_full k_fire k_haul k_grape k_parrot k_shanty k_together k_mates f_party k_look k_point k_swab k_wall k_arms k_keg k_mate k_heave k_ho'},
 over:{c:'cap',n:'Man Overboard',i:'rope',how:'Bring them aboard to throw them off again.',d:'Start each fight with a Bosun aboard. Whenever a ghost goes overboard, draw 1.',start:()=>X.aboard('bos'),over:()=>X.draw(1),l:'k_drag k_feed k_burial k_wake k_shift k_all k_names k_gun k_chum k_climb k_mutiny f_long k_chain k_bells k_recruit k_haunt k_splash k_rise'},
 alone:{c:'cap',n:'Nobody Else Aboard',i:'compass',how:'Send them all away and do it yourself.',d:'Start your turn with no ghosts aboard to gain 1 energy.',turn:()=>{if(!C.crew.length)X.energy(1)},l:'k_alone k_watch k_calm k_duel k_dread k_ninety k_pistol k_hook f_one k_quiet k_table k_scuttle'},
 allin:{c:'debt',n:'All In',i:'doub',how:'Owe a fortune and hit with it.',d:'While you owe 20 or more, your hits deal 4 more.',l:'b_ante b_split b_shark b_high b_interest b_allin b_dead b_round b_coin b_luck f_rob b_wire b_sting b_mark b_streak b_paper b_ride b_kings b_flash b_bolt'},
 blame:{c:'debt',n:'Wasn\'t Me',i:'eye',how:'Make somebody else pay for it.',d:'Debt you Pin hits 50% harder.',l:'b_bill b_notme b_sign b_house b_slip b_run b_dice b_bones f_frame b_forge b_hush b_loaded'},
 clean:{c:'debt',n:'Good for It',i:'pocket',how:'Borrow a little, pay it all back, do it again.',d:'Whenever you pay off everything, gain 8 Block and draw 1.',cleared:()=>{X.rawBlock(8);X.draw(1)},l:'b_change b_pawn b_call b_coat b_crook b_teeth b_ace b_smoke b_fist f_square b_exit b_side b_partner b_broke b_rush b_tip b_sober b_receipt'}};
const SETOF={};for(const k in SETS)for(const id of SETS[k].l.split(' '))SETOF[id]=k;
// Two cards that belong together make one that does the idea properly
const FUSE=[['d_blow','d_torp','f_big'],['d_steam','d_quick','f_safety'],['d_weight','d_breath','f_rock'],
 ['s_pickle','s_spray','f_barrel'],['s_turn','s_twist','f_moon'],['s_under','s_break','f_ninth'],
 ['k_muster','k_pipe','f_party'],['k_plank','k_burial','f_long'],['k_alone','k_duel','f_one'],
 ['b_double','b_ante','f_rob'],['b_bill','b_notme','f_frame'],['b_change','b_pawn','f_square']];
/* ---------- joining two copies of a save: nothing earned is ever lost ---------- */
function mergeSave(k,a,b,ta,tb){const newer=tb>ta?b:a;if(k==='run'||k==='day')return newer??null;if(a==null)return b;if(b==null)return a;
 if(k==='unlock'||k==='own'||k==='taught')return[...new Set([...a,...b])];
 if(k==='wins'||k==='log'){const m=new Map();for(const x of[...a,...b])m.set(x.t,x);const l=[...m.values()].sort((x,y)=>y.t-x.t);return k==='log'?l.slice(0,40):l.reverse()}
 if(k==='prog'){const hi=(b.lvl||0)>(a.lvl||0)||((b.lvl||0)===(a.lvl||0)&&(b.sal||0)>(a.sal||0))?b:a;return{...a,...b,lvl:hi.lvl||0,sal:hi.sal||0,feats:[...new Set([...(a.feats||[]),...(b.feats||[])])],losses:Math.max(a.losses||0,b.losses||0),foes:Math.max(a.foes||0,b.foes||0)}}
 if(k==='best')return a.day===b.day?(b.sc>a.sc?b:a):b.day>a.day?b:a;
 return newer}
/* ---------- what lasts between runs ---------- */
// Salvage fills a bar after every run. lk on a card, relic, vial or event is the level (or feat) that opens it.
const LEVELS=[100,130,170,210,260,310,360,420,480,550,620];
const FEATS={
 hit:{n:'One Enormous Hit',d:'Deal 100 damage with a single hit.'},
 clean:{n:'Not a Scratch',d:'Beat an elite without losing any HP.'},
 light:{n:'Travel Light',d:'Beat the Duchess with 8 relics or fewer.'},
 paid:{n:'Her Favourite Customer',d:'Pay the Duchess 3 times in one fight.'},
 pickle:{n:'Fully Pickled',d:'Get 40 Brine on one enemy.'},
 crew:{n:'High Turnover',d:'Lose 6 ghosts in one fight.'},
 hoard:{n:'It\'s Not Hoarding',d:'Hold 400 pearls at once.'},
 omen:{n:'Bad Feeling About This',d:'Gain 3 Bad Omens in one run.'},
 lose:{n:'Keep Practising',d:'Lose 3 runs.'},
 small:{n:'Small Boat',d:'Win with 15 cards or fewer.'}};
// The ladder: win at one depth to open the next. Every rule above it still applies.
const DEPTHS=[
 {n:'Thin Air',d:'Your air lasts 10 turns a fight. After that you lose 3 HP at the start of every turn.'},
 {n:'High Pressure',d:'Elites have 20% more HP and start with 1 Strength.'},
 {n:'Cold Water',d:'Air pockets heal less, and beating a boss no longer heals you all the way.'},
 {n:'Barnacles',d:'Two of your cards start every fight Barnacled.'},
 {n:'It Knows You Are Here',d:'Bosses have 10% more HP and start with 1 Strength.'}];

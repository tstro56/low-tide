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
 hose:{n:'Leaky Hose',r:'s',i:'valve',d:'Gain 1 Pressure at the start of each turn. The first time you Vent each turn, draw 1 and gain 2 Block.',turn:()=>X.press(1),vent:()=>{if(C.hoseT!==C.turn){C.hoseT=C.turn;X.rawBlock(2);X.draw(1)}}},
 bolts:{n:'Sealed Bolts',r:'s',i:'rivet',d:'Start each combat with 2 Pressure. Your Pressure limit is 5 higher. While you have 10 or more Pressure, your hits deal 2 more.',start:()=>X.press(2)},
 almanac:{n:'Tide Almanac',r:'s',i:'book',d:'Every 8th time the Tide turns in a fight, gain 1 energy.',tide:()=>{if(C.tideN%8===0)X.energy(1)}},
 lampw:{n:'Wrecker\'s Lamp',r:'s',i:'lamp',d:'Ebb: your first Attack each turn deals 3 more. Flow: start your turn with 3 Block.',turn:()=>{if(X.flow())X.rawBlock(3)}},
 rolls:{n:'Crew List',r:'s',i:'ribbon',d:'Start each combat with a Bosun aboard.',start:()=>X.aboard('bos')},
 chair:{n:'Empty Chair',r:'s',i:'door',d:'Start each combat with 2 Strength. With no ghosts aboard, your hits deal 3 more and you gain 6 Block at the start of each turn.',start:()=>X.me('str',2),turn:()=>{if(!C.crew.length)X.rawBlock(6)}},
 badge:{n:'Somebody Else\'s Badge',r:'s',i:'eye',d:'Start each combat owing 4. Whenever you Pin debt, apply 1 Weak.',start:()=>X.borrow(4),pinned:t=>X.st(t,'weak',1)},
 piggy:{n:'Cracked Piggy Bank',r:'s',i:'coin',d:'Whenever you Repay, gain 6 Block.',repaid:()=>X.rawBlock(6)}});

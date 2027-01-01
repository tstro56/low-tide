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

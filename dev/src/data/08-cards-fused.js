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

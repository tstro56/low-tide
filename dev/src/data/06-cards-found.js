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

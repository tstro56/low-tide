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

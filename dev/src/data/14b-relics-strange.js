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

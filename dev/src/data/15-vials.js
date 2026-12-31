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

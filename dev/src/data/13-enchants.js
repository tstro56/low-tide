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

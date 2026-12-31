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

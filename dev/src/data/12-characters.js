// lk: what opens them, lock: the hint while they are shut, sleeve: the card sleeve for winning with them.
// Their looks are won in the order OUTFITS lists them. Adding someone: see MAP.md.
const CHARS={
 diver:{n:'The Diver',sleeve:'helmet',hp:84,relic:'gauge0',deck:['d_kick','d_kick','d_kick','d_kick','d_brace','d_brace','d_brace','d_brace','d_bear','d_blow'],
  d:'Owes money in four ports. The Duchess went down with enough gold to fix that. Hoards Pressure, then spends it on one enormous hit.',mech:'Pressure and Burst'},
 salt:{n:'The Saltwife',sleeve:'moon',hp:72,relic:'penny',deck:['s_hook','s_hook','s_hook','s_hook','s_shawl','s_shawl','s_shawl','s_shawl','s_rub','s_turn'],
  d:'Married the sea. Now he is keeping a Duchess at the bottom, and she would like a word. Plays the turning tide and lets Brine do the killing.',mech:'Tide and Brine'},
 cap:{n:'The Drowned Captain',lk:'captain',lock:'Beat Captain Fathom, the boss of the Wreckyard, to find out who.',sleeve:'skull',hp:66,relic:'call',deck:['k_cut','k_cut','k_cut','k_cut','k_coat','k_coat','k_coat','k_coat','k_muster','k_plank'],
  d:'Guarded the Duchess\'s door for ninety years. He would like his ship back. Commands a ghost crew that fights beside him, right up until he needs something to throw. Once a turn, tap a ghost to give an order.',mech:'Ghosts and Overboard'},
 debt:{n:'The Debtor',lk:'debtor',lock:'Beat the Duchess with anyone to find out who.',sleeve:'dice',hp:71,relic:'iou',deck:['b_card','b_card','b_card','b_card','b_bluff','b_bluff','b_bluff','b_bluff','b_tab','b_double'],
  d:'Lost his boat, his good name and one of his hands, in that order. He would like to bet the other one. Hits far too hard on borrowed money, and has five turns to win, pay up, or blame somebody else.',mech:'Debt and the Collector'}};

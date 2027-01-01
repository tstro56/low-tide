// All game content lives here. Change numbers, names and text freely; engine.js reads it.
// Card: n name, y type (A attack, S skill, P power, X status, Q quest), cost, r rarity, t needs a target,
//       v values, u upgraded values (cost and k can change too), k keywords, i motif in art.js, do effect.
const KEYWORDS={
 Block:'Soaks up damage before your HP does. Whatever is left falls off at the start of your next turn.',
 Eager:'Always in your opening hand.',
 Pressure:'The Diver\'s resource. Vent cards spend all of it. End a turn above your limit (15) and you lose HP equal to the excess.',
 Vent:'Spend all your Pressure for a bigger effect. At 10 or more it is a Burst, and every point counts double.',
 Burst:'Vent 10 or more Pressure at once and every point counts double.',
 Spend:'Pay this much Pressure for the extra effect. It is not a Vent, and it only happens if you have enough.',
 Tide:'Switches between Ebb and Flow at the start of each turn, and whenever a card turns it.',
 Ebb:'This bonus works while the current pulls away from shore.',Flow:'This bonus works while the current runs toward shore.',
 Brine:'Loses this much HP at the start of its turn, then Brine drops by 1. Ignores Block.',
 Strength:'Every hit deals this much more damage. Lasts all fight.',Dexterity:'Every card that gives Block gives this much more. Lasts all fight.',
 Vulnerable:'Takes 50% more damage from attacks. The number is how many turns it lasts.',Weak:'Attacks deal 25% less damage. The number is how many turns it lasts.',Frail:'Cards give 25% less Block. The number is how many turns it lasts.',
 Exhaust:'Gone until the end of combat once played.',Retain:'Stays in your hand at end of turn.',Ethereal:'Exhausts if still in your hand at end of turn.',
 Thorns:'Deals this much damage back on every hit.',
 Gunner:'A ghost. At the end of your turn he hits the enemy with the least HP for 4.',
 Bosun:'A ghost. At the end of your turn he gives you 3 Block.',
 Cook:'A ghost. At the end of your turn he puts something on, and you draw 1 more next turn.',
 Lookout:'A ghost. At the end of your turn he points at the enemy with the most HP, and it is Vulnerable on your next turn.',
 Overboard:'You may send one of your ghosts over the side for the bigger effect. You pick which one. He is gone for this fight, and so is his work.',
 Rank:'Your Gunners hit for this much more and your Bosuns Block this much more.',
 Cover:'The next attack that would hit you takes a ghost instead.',
 Borrow:'You owe this much more. Everything you owe is due 5 turns after you first borrow. Then the Collector takes it out of you as damage, and Block does not help. Win the fight and the debt is gone.',
 Repay:'You owe this much less. You can also tap Repay by the ledger: 1 energy pays off 7.',
 Pin:'Move this much of your debt onto an enemy, and the Collector makes them pay it now. Ignores Block. You can only pin what you owe.'};
// One short line for each word. The full text above is behind the More button.
const SHORT={Eager:'Always in your first hand.',Pressure:'Vent cards spend it. Going over your limit hurts.',Vent:'Spends all your Pressure.',Burst:'At 10 or more Pressure, it counts double.',Spend:'Pay this much Pressure, if you have it, for more.',Tide:'Switches between Ebb and Flow each turn.',Ebb:'Works while the tide goes out.',Flow:'Works while the tide comes in.',
 Block:'Stops damage until your next turn.',Brine:'Loses this much HP each turn, then it drops by 1.',Strength:'Hits deal this much more.',Dexterity:'Cards give this much more Block.',Vulnerable:'Takes 50% more damage.',Weak:'Deals 25% less damage.',Frail:'Gets 25% less Block.',
 Exhaust:'Gone for the rest of the fight.',Retain:'Stays in your hand.',Ethereal:'Gone if you don\'t play it.',Thorns:'Hits you back.',Gunner:'Hits the weakest enemy for 4 each turn.',Bosun:'Gives you 3 Block each turn.',Cook:'You draw 1 more each turn.',Lookout:'Makes the biggest enemy Vulnerable.',Overboard:'Give up a ghost for the bigger effect.',Rank:'Gunners and Bosuns do this much more.',Cover:'A ghost takes the next hit.',Borrow:'Pay it back within 5 turns or it hits you.',Repay:'You owe this much less.',Pin:'An enemy pays this much of your debt.'};

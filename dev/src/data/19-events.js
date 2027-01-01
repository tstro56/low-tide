const EVENTS={
 welder:{n:'The Welder',i:'hammer',x:'A blue light, hissing, where no light should work. She lifts her mask. Under it is another mask. "Two into one," she says. "No charge. I just like the noise."',o:[
  {t:'Give her a pair',s:'Fuse two cards into one, free.',if:()=>canFuse(),do:async()=>await fusePick()?'She hands it over still glowing. It does not cool down.':'"Suit yourself." The light goes out, and so does she.'},
  {t:'Ask what she is short of',s:'Choose a card that fuses with something you own.',if:()=>halves().length>0,do:async()=>{const l=shuffle(halves()).slice(0,3).map(id=>make(id));for(const c of await UI.pick('Choose a card',l,1))G.deck.push(c);return'"Find me again when you have both," she says. "Or do not. I will be welding something."'}},
  {t:'Watch the light',s:'Upgrade a random card. Lose 4 HP.',do:()=>{upgradeRandom(1);loseOut(4);return'You were told not to look directly at it. You looked directly at it.'}}]},
 bottle:{n:'A Bottle, Still Corked',i:'bottle',x:'It sits upright in the sand as if someone set it there. There is a letter inside, and something behind the letter that moves.',o:[
  {t:'Take it, unopened',s:'Gain the Quest card Sealed Bottle.',do:()=>{addCard('q_bottle');return'You wedge it in your pack. It is heavier than it looks, and warm.'}},
  {t:'Break it open now',s:'Gain 45 pearls. Lose 6 HP.',do:()=>{G.gold+=45;loseOut(6);return'The letter was a bill. The thing behind it bit you and left.'}}]},
 widow:{n:'The Widow in the Crow\'s Nest',i:'heart',x:'The mast still stands, forty feet under. She still keeps watch at the top of it. "If you\'re going down to the Duchess," she says, "you might run into whoever took this from him."',o:[
  {t:'Carry her locket',s:'Gain the Quest card Widow\'s Locket.',do:()=>{addCard('q_locket');return'She does not say thank you. She says "both of them, if there are two."'}},
  {t:'Sit with her a while',s:'Heal 15 HP.',do:()=>{heal(15);return'You share her thermos, somehow, and watch the light move on the surface.'}}]},
 smith:{n:'Vent Forge',i:'hammer',x:'A crack in the seabed breathes orange. Somebody has set an anvil beside it, and a very polite sign: ONE PER CUSTOMER.',o:[
  {t:'Work the metal',s:'Upgrade a card.',do:async()=>{await upgradePick(1);return'It takes the heat well. So do you, mostly.'}},
  {t:'Fold in your own blood',s:'Enchant an attack with Bloodknot.',do:async()=>{await enchantPick('blood',1);return'The edge comes out red and stays that way.'}},
  {t:'Lean closer',s:'Upgrade 2 random cards. Lose 9 HP.',do:()=>{upgradeRandom(2);loseOut(9);return'Your eyebrows are a fair price.'}}]},
 mouth:{n:'A Mouth in the Mud',i:'whirl',x:'It is about the size of a well and has good teeth. "I\'ll take what you don\'t want," it says. "I am not choosy."',o:[
  {t:'Feed it a card',s:'Remove a card.',do:async()=>{await removePick(1);return'It chews for a long time. "Needed salt," it says.'}},
  {t:'Feed it two',s:'Remove 2 cards. Lose 6 max HP.',do:async()=>{await removePick(2);G.max-=6;G.hp=Math.min(G.hp,G.max);return'It was not careful about where the cards ended and your hand began.'}},
  {t:'Walk around it',s:'Nothing happens.',do:()=>'"Rude," says the mouth.'}]},
 cards:{n:'Three Skeletons Playing Cards',i:'skull',x:'They have been at this hand since before the ship went down. One of them deals you in without looking up.',o:[
  {t:'Play for pearls',s:'50%: gain 90 pearls. 50%: gain a Bad Omen.',do:()=>{if(rnd()<.5){G.gold+=90;return'You win with a pair of fours. Nobody has ever been so happy for you.'}addCard('omen');return'You lose. One of them hands you a card that was not in the deck.'}},
  {t:'Swap a card',s:'Transform a card into a random one.',do:async()=>{await transformPick(1);return'"Interesting," says the dealer, who has no eyes.'}},
  {t:'Fold',s:'Leave with a vial.',do:()=>gainPotion(randPotion())?'They let you take a drink for the road.':'They offer you a drink, but your belt is full.'}]},
 gulls:{n:'The Herring Parliament',i:'fish',x:'Thousands of them, in rows, all turning at once. They stop when you arrive. One swims forward offering a scale, which must hurt, as it is attached.',o:[
  {t:'Accept the scale',s:'Enchant a card with Swift.',do:async()=>{await enchantPick('swift',1);return'The vote was 212 to 9. You will remember the nine.'}},
  {t:'Bribe the chair',s:'Pay 60 pearls. Gain a relic.',if:()=>G.gold>=60,do:()=>{G.gold-=60;const r=randRelic();gainRelic(r);return`Motion carried. You are awarded: ${r?RELICS[r].n:'nothing. You own it all already'}.`}}]},
 shrine:{n:'Shrine to a Smaller God',i:'fish',x:'Knee high, made of cans. A god of lost keys, maybe, or of wet socks. It looks delighted to have a visitor.',o:[
  {t:'Leave an offering',s:'Lose 8 HP. Gain a relic.',do:()=>{loseOut(8);const r=randRelic();gainRelic(r);return`Something small and grateful presses a gift on you: ${r?RELICS[r].n:'nothing. You own it all already'}.`}},
  {t:'Sleep beside it',s:'Heal 25% of your max HP.',do:()=>{heal(Math.floor(G.max*.25));return'You dream of finding everything you ever lost. Most of it was socks.'}}]},
 wreck:{n:'A Ship You Recognise',i:'anchor',x:'You served on her, or nearly did. The cabin door is wedged, but the galley hatch is open and the water around it tastes, impossibly, of soup.',o:[
  {t:'Force the cabin',s:'Choose 1 of 3 cards. Lose 5 HP.',do:async()=>{loseOut(5);await addPick('u');return'The captain\'s log ends mid-sentence. You take what is useful.'}},
  {t:'Go for the soup',s:'Gain 6 max HP.',do:()=>{gainMax(6);return'It is very good soup. You decide not to think about it.'}}]},
 // Found with salvage
 lost:{n:'Lost Property',lk:4,i:'crate',x:'A counter, a bell, and a shelf of things people dropped off ships. The attendant is a crab in a small hat. "Describe it," says the crab.',o:[
  {t:'Describe something you own',s:'Trade your newest relic for 2 random ones.',if:()=>G.relics.length>1,do:()=>{G.relics.pop();const a=randRelic();gainRelic(a);const b=randRelic();gainRelic(b);return'"Funny," says the crab, "someone handed in two." You leave before it can ask anything else.'}},
  {t:'Describe something you don\'t',s:'60%: gain a relic. 40%: gain a Bad Omen.',do:()=>{if(rnd()<.6){const r=randRelic();gainRelic(r);return`"That does sound like yours," says the crab. It was not. You now own: ${r?RELICS[r].n:'nothing. You own it all already'}.`}addCard('omen');return'"Describe the scratch on the back," says the crab. You cannot. It writes your name down.'}},
  {t:'Hand something in',s:'Remove a card.',do:async()=>{await removePick(1);return'The crab tickets it, shelves it, and forgets you completely.'}}]},
 door:{n:'A Door, Standing Up',lk:10,i:'door',x:'No wall. No ship. Just a door on the seabed, painted green, with light under it. Somebody on the other side is humming.',o:[
  {t:'Knock',s:'Choose 1 of 3 rare cards. Lose 10 HP.',do:async()=>{loseOut(10);await addPick('r');return'The humming stops. The door opens exactly wide enough for one arm, which hands you something and then hits you.'}},
  {t:'Go through',s:'Transform 2 cards. Gain 8 max HP.',do:async()=>{await transformPick(2);gainMax(8);return'You come out the same side you went in. Your pack has been tidied by someone with opinions.'}},
  {t:'Take the door',s:'Gain 110 pearls and a Bad Omen.',do:()=>{G.gold+=110;addCard('omen');return'It comes up easily. The humming follows you for the rest of the day.'}}]}};

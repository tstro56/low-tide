/* ---------- builds: three ways to play each character's one trick ---------- */
// Own 3 different cards of a build and its bonus is on for the rest of the run. A fused card counts as 2.
const SETS={
 burst:{c:'diver',n:'The Big One',i:'bomb',how:'Save up Pressure for one enormous Burst.',d:'After a Burst, you keep 3 Pressure.',l:'d_depth d_implode d_charge d_lungs d_ballast d_rated d_wind d_torp d_hold f_big d_over d_shard d_tether d_geyser'},
 leak:{c:'diver',n:'Slow Leak',i:'steam',how:'Vent small, Vent often.',d:'Whenever you Vent, deal 6 damage to ALL enemies.',vent:()=>X.rawAll(6),l:'d_steam d_hull d_relief d_second d_quick d_puff d_hiss d_kettle f_safety d_pin d_jet d_bubble d_tap d_regul d_pump d_dead'},
 deep:{c:'diver',n:'Sealed Tight',i:'helmet',how:'Never Vent. Get stronger by holding it in.',d:'End your turn with 10 or more Pressure to gain 7 Block.',end:()=>{if(C.press>=10)X.rawBlock(7)},l:'d_breath d_crush d_bends d_boiler d_bulk d_iron d_fuse d_weight d_stone d_sit f_rock d_drill d_heavy d_squeeze d_knock'},
 brine:{c:'salt',n:'Pickled',i:'jar',how:'Bury them in Brine and wait.',d:'Whenever you apply Brine, apply 1 more.',l:'s_pickle s_spray s_wound s_great s_choir s_net s_drink s_lick s_cure s_bitter f_barrel s_brack s_open s_pot s_crust s_spite s_suitor s_boil s_pull'},
 turn:{c:'salt',n:'Restless Tide',i:'moon',how:'Turn the tide as often as you can.',d:'Whenever the tide turns, deal 3 damage to ALL enemies.',tide:()=>X.rawAll(3),l:'s_moon s_rip s_spring s_king s_twist s_eddy s_daugh f_moon s_lap s_count'},
 side:{c:'salt',n:'High and Low',i:'wave',how:'Hit on the Ebb, hold on the Flow.',d:'Ebb: your hits deal 3 more. Flow: your cards give 3 more Block.',l:'s_under s_stone s_break s_rope s_pool s_glass s_letter s_slack s_surge s_haven s_storm f_ninth s_both s_neap s_lure s_flood'},
 crew:{c:'cap',n:'Full Crew',i:'skull',how:'Keep three ghosts aboard and make them better.',d:'With 3 ghosts aboard, they have 2 more Rank.',l:'k_broad k_rail k_medal k_gang k_ship k_full k_fire k_haul k_grape k_parrot k_shanty k_together k_mates f_party k_look k_point k_swab k_wall k_arms k_keg k_mate'},
 over:{c:'cap',n:'Man Overboard',i:'rope',how:'Bring them aboard to throw them off again.',d:'Start each fight with a Bosun aboard. Whenever a ghost goes overboard, draw 1.',start:()=>X.aboard('bos'),over:()=>X.draw(1),l:'k_drag k_feed k_burial k_wake k_shift k_all k_names k_gun k_chum k_climb k_mutiny f_long k_chain k_bells k_recruit k_haunt'},
 alone:{c:'cap',n:'Nobody Else Aboard',i:'compass',how:'Send them all away and do it yourself.',d:'Start your turn with no ghosts aboard to gain 1 energy.',turn:()=>{if(!C.crew.length)X.energy(1)},l:'k_alone k_watch k_calm k_duel k_dread k_ninety k_pistol k_hook f_one k_quiet k_table k_scuttle'},
 allin:{c:'debt',n:'All In',i:'doub',how:'Owe a fortune and hit with it.',d:'While you owe 20 or more, your hits deal 4 more.',l:'b_ante b_split b_shark b_high b_interest b_allin b_dead b_round b_coin b_luck f_rob b_wire b_sting b_mark b_streak b_paper b_ride b_kings'},
 blame:{c:'debt',n:'Wasn\'t Me',i:'eye',how:'Make somebody else pay for it.',d:'Debt you Pin hits 50% harder.',l:'b_bill b_notme b_sign b_house b_slip b_run b_dice b_bones f_frame b_forge b_hush b_loaded'},
 clean:{c:'debt',n:'Good for It',i:'pocket',how:'Borrow a little, pay it all back, do it again.',d:'Whenever you pay off everything, gain 8 Block and draw 1.',cleared:()=>{X.rawBlock(8);X.draw(1)},l:'b_change b_pawn b_call b_coat b_crook b_teeth b_ace b_smoke b_fist f_square b_exit b_side b_partner b_broke b_rush b_tip'}};
const SETOF={};for(const k in SETS)for(const id of SETS[k].l.split(' '))SETOF[id]=k;
// Two cards that belong together make one that does the idea properly
const FUSE=[['d_blow','d_torp','f_big'],['d_steam','d_quick','f_safety'],['d_weight','d_breath','f_rock'],
 ['s_pickle','s_spray','f_barrel'],['s_turn','s_twist','f_moon'],['s_under','s_break','f_ninth'],
 ['k_muster','k_pipe','f_party'],['k_plank','k_burial','f_long'],['k_alone','k_duel','f_one'],
 ['b_double','b_ante','f_rob'],['b_bill','b_notme','f_frame'],['b_change','b_pawn','f_square']];

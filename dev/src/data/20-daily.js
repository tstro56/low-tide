/* ---------- the daily dive: a prebuilt deck, one act, one twist, one score ---------- */
const DAILY=[
 {c:'diver',n:'Pressure Cooker',d:'d_kick*2 d_brace*3 d_bear*2 d_quick*2 d_blow*2 d_charge d_lungs d_depth d_implode'},
 {c:'diver',n:'A Thousand Knocks',d:'d_rivet*3 d_hammer*3 d_grit*2 d_brace*2 d_shoulder*3 d_shore d_quick'},
 {c:'diver',n:'Tin Can',d:'d_shore*2 d_brace*2 d_steam*2 d_hull d_iron d_breath*2 d_bear*2 d_blow*2 d_boiler'},
 {c:'salt',n:'Pickle Barrel',d:'s_pickle*4 s_spray*2 s_break*2 s_shawl*2 s_great s_choir s_wound s_rip s_moon'},
 {c:'salt',n:'Spin the Moon',d:'s_turn*3 s_moon*2 s_rip*2 s_spring s_under*2 s_break*2 s_glass s_king s_stone'},
 {c:'salt',n:'Bird Problem',d:'s_gull*4 s_ward s_shawl*3 s_kelp s_mael s_rope*2 s_pool*2 s_keep'},
 {c:'cap',n:'Overbooked',d:'k_muster*2 k_pipe*2 k_biscuit k_all k_plank*2 k_burial k_wake k_feed k_coat*3 k_shift'},
 {c:'cap',n:'Last One Aboard',d:'k_alone*3 k_pistol*2 k_watch*2 k_coat*4 k_drag k_hook*2 k_calm k_gun'},
 {c:'cap',n:'Gun Deck',d:'k_muster*3 k_powder*2 k_medal*2 k_fire*2 k_ship k_broad*2 k_rail*2 k_coat*2'},
 {c:'debt',n:'Maxed Out',d:'b_tab*2 b_double*2 b_ante*2 b_split b_shark*2 b_high b_coat*3 b_allin b_change'},
 {c:'debt',n:'Wasn\'t Me',d:'b_notme*2 b_bill*3 b_ante*2 b_round b_slip*2 b_sign b_bones b_coat*3'},
 {c:'debt',n:'Exact Change',d:'b_change*2 b_pawn b_call*2 b_coat*3 b_double*2 b_crook b_ace b_smoke b_card*2'}];
// Twists sit in the relic row like any relic, so they explain themselves there
const TWISTS=['t_loud','t_first','t_brine','t_spines','t_crew','t_big','t_hand','t_glass'];
Object.assign(RELICS,{
 t_loud:{n:'Twist: Loud Water',r:'t',i:'bell',d:'Every hit deals 50% more damage. Theirs too.'},
 t_first:{n:'Twist: Free Sample',r:'t',i:'feather',d:'The first card you play each turn costs 0.'},
 t_brine:{n:'Twist: Bad Batch',r:'t',i:'jar',d:'Everyone else starts each fight with 9 Brine.',start:()=>X.all('brine',9)},
 t_spines:{n:'Twist: Prickly Morning',r:'t',i:'urchin',d:'Every enemy starts with 2 Thorns. You start each fight with 3 Strength.',start:()=>{X.all('thorns',2);X.me('str',3)}},
 t_crew:{n:'Twist: Borrowed Crew',r:'t',i:'skull',d:'Start each fight with a Gunner and a Cook aboard, whoever you are.',start:()=>{X.aboard('gun');X.aboard('cook')}},
 t_big:{n:'Twist: Big Fish',r:'t',i:'fish',d:'Enemies have 35% more HP. You get 1 more energy each turn.',e:1},
 t_hand:{n:'Twist: Butterfingers',r:'t',i:'fist',d:'Draw 3 more cards each turn. Every card you play costs you 1 HP.',played:()=>X.lose(1)},
 t_glass:{n:'Twist: Thin Glass',r:'t',i:'glass',d:'You start each fight with 2 Vulnerable and 2 Strength.',start:()=>{X.me('vuln',2);X.me('str',2)}}});

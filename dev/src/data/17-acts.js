const ACTS=[
 {n:'The Shallows',sub:'Warm water, bright coral, bad tempers',elder:0,easy:[['crab'],['gull','gull'],['slug'],['jelly','gull'],['octo']],hard:[['octo','gull'],['clam','jelly'],['clam','octo'],['gull','gull','gull'],['crab','urchin'],['jelly','slug'],['urchin','urchin','gull'],['jelly','jelly']],elite:[['warden'],['moray','moray']],boss:['mender']},
 {n:'The Wreckyard',sub:'Everyone else who came for the gold',elder:1,easy:[['hand'],['rat','rat'],['figure'],['cannon','rat'],['port','star']],hard:[['purser','rat'],['purser','cannon'],['port','star','rat'],['hand','cannon'],['rat','rat','rat'],['ghoul','rat'],['figure','rat'],['ghoul','cannon']],elite:[['quarter'],['siren']],boss:['captain']},
 {n:'The Trench',sub:'Where the light gives up and the Duchess lies',elder:2,easy:[['angler'],['eyes','eyes'],['squid'],['worm'],['naut']],hard:[['snuff','eyes'],['naut','eyes'],['snuff','squid'],['eyes','eyes','eyes'],['angler','eyes'],['squid','worm'],['squid','eyes'],['worm','eyes']],elite:[['saint'],['mimic']],boss:['thirst']}];

// Another version of an act: its own look, creatures and boss. Which one you get is rolled at the start of the run and shown on the map.
// Some fights there also carry the place's rule (a status that is on you from the start).
const ALT=[
 {n:'The Kelp Forest',sub:'Tall, green, and very quiet',elder:0,bg:3,rule:'thick',easy:[['pike'],['otter'],['weed','gull'],['dragon','gull'],['slug']],hard:[['pike','weed'],['otter','dragon'],['weed','weed'],['pike','gull'],['dragon','dragon'],['otter','weed'],['jelly','weed'],['pike','dragon']],elite:[['stayed'],['moray','moray']],boss:['forest','stalk','stalk','stalk']},
 {n:'The Whale Graveyard',sub:'Something enormous died here, and everyone came',elder:1,bg:4,rule:'bones',easy:[['hag'],['boneworm','boneworm'],['pod'],['rat','boneworm'],['shark']],hard:[['shark','boneworm'],['hag','pod'],['pod','boneworm'],['hag','rat'],['boneworm','boneworm','boneworm'],['pod','rat'],['ghoul','boneworm'],['shark','rat']],elite:[['whaler'],['siren']],boss:['collect']}];

// Elders greet you at the top of each act and offer three gifts (the StS 2 "Ancients" slot)

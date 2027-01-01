// How each creature's body moves. ui/14a-alive.js bends the pictures, 08-motion.css has the entrances, lunges and deaths
const BODY={
 float:'stalk1 stalk3 seam jelly octo squid siren angler naut hag gloom snuff ghoul figure',
 swim:'sprat mako gull moray cutp nurse shark pike dragon ray pup gulp pale',
 sway:'stalk2 sponge weed forest stalk boneworm worm eyes stayed mender',
 crawl:'brick crab lob pod hermit slug urchin rat hand hatch mort dot grudge2',
 stand:'otter whaler purser quarter captain coat gent porter pockle drum butler maid footman ferry',
 heavy:'collect thirst saint warden mimic clam pearl',
 hang:'barrel pan port star cannon'};
const BODYOF=Object.fromEntries(Object.entries(BODY).flatMap(([b,l])=>l.split(' ').map(k=>[k,b])));

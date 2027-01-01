// How each creature's body moves. ui/14a-alive.js bends the pictures, 08-motion.css has the entrances, lunges and deaths
const BODY={
 float:'jelly octo squid siren angler naut hag gloom snuff ghoul figure',
 swim:'gull moray cutp nurse shark pike dragon ray pup gulp pale',
 sway:'weed forest stalk boneworm worm eyes stayed mender',
 crawl:'crab lob pod hermit slug urchin rat hand hatch mort dot grudge2',
 stand:'otter whaler purser quarter captain coat gent porter pockle drum butler maid footman ferry',
 heavy:'collect thirst saint warden mimic clam pearl',
 hang:'port star cannon'};
const BODYOF=Object.fromEntries(Object.entries(BODY).flatMap(([b,l])=>l.split(' ').map(k=>[k,b])));

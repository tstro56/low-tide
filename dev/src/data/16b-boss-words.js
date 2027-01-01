// What each boss's name card says. sub: under the name. say: the first line (may be a function). rage: shouted at half health
const BOSS={
 mender:{sub:'Mends nets. Fills them, too.',say:'"Hold still, pet. This won\'t take a stitch."'},
 forest:{sub:'Every stalk is a finger',say:'It leans down to see what you are.',rage:'Lights out'},
 collect:{sub:'He has room for one more',say:'"Oh, lovely," he says. "A full set."',rage:'The big ones, then'},
 captain:{sub:'Ninety years on the same watch',say:'"State your business. No? Good. I was bored."',rage:'Abandon ship!'},
 coat:{sub:'It kept your shape',say:'It salutes. You feel your own arm go up.',rage:'Unstitched'},
 thirst:{sub:'Everything down here is hers',say:()=>`"${G.relics.length} of my things," she says. "I counted."`,rage:'Thief!'}};

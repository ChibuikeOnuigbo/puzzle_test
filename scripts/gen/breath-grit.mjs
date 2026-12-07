import sharp from "sharp";
import {fileURLToPath} from "node:url";
const edge=144;
const out=Buffer.alloc(edge*edge*4);
function hash(x,y){
  let n=(Math.imul(x,1597334677)^Math.imul(y,3812015801))>>>0;
  n=Math.imul(n^(n>>>15),2246822519);return ((n^(n>>>13))>>>0)/2**32;
}
for(let y=0;y<edge;y++)for(let x=0;x<edge;x++){
  const p=4*(y*edge+x), mottled=hash(x>>3,y>>3), grain=hash(x,y);
  const c=mottled+grain*.7>1.02?208:27;
  out[p]=c;out[p+1]=c*.87;out[p+2]=c*.7;
  out[p+3]=Math.floor(7+59*grain+24*mottled);
}
const dst=fileURLToPath(new URL("../../art/breath-register/ceramic-grit.webp",import.meta.url));
await sharp(out,{raw:{width:edge,height:edge,channels:4}}).webp({quality:73,alphaQuality:88}).toFile(dst);

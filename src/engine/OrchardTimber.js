/* Texture derivative: Wood Planks by Amal Kumar, Poly Haven, CC0.
 * https://polyhaven.com/a/wood_planks — two isolated board crops sampled
 * as luminance, not a runtime image fetch. */
"use strict";
const OrchardTimber=(()=>{
 const map=[
  "nnqpsspnmmbjkhegddd55stvmkmpqnkdjjdbeeb512szske8jkmqmkmhgdda205qywjjnsvwqnnmmjdb5001wyzjgnnmpvsqmjged4005zyzvahsppsnjkhdg7404gywwnahqpmqjkjgde7127mtskkhhqmpmhgeabd7455entqnkkkkke7bdd8842157",
  "pnbnpkkmnnkmkjhb8a20demhnnnkjkmknnjjge100dmnngemmhkjegjkhbha4ddjkgdagpmnedegghbgg2ggdkdeehtqphhhjmggkeabnehgejjmknpnnjhhmneqgp8emekjhhghknjbjjjhttp5ajbgeehgnmhhedhehnqq7jjknmkhjjjjkdegehgkk",
 ].map(grid=>Array.from(grid,ch=>parseInt(ch,36)));
 const columns=Object.freeze({
  medium:Object.freeze([0,.16,.31,.33,.53,.56,.72,.85,1]),
  high:Object.freeze([0,.13,.22,.308,.32,.333,.46,.536,.55,.564,.71,.725,.739,.87,1])
 });
 const ranges=Object.freeze({medium:Object.freeze([11,columns.medium.length-1]),high:Object.freeze([18,columns.high.length-1])});
 const base=[[.58,.448,.307],[.47,.35,.244]];
 const mix=(a,b,t)=>a+(b-a)*t;
 function sample(slot,u,v){
  const grid=map[slot],x=u*20,y=v*8,j=Math.min(19,Math.floor(x)),k=Math.min(7,Math.floor(y));
  const n=mix(mix(grid[k*21+j],grid[k*21+j+1],x-j),mix(grid[k*21+j+21],grid[k*21+j+22],x-j),y-k);
  const edge=Math.min(v,1-v)*2;
  const line=(across,start,length,width,ink)=>Math.max(0,1-Math.abs(v-across)/width)*
    Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,(u-start)/length))),.76)*ink;
  // Long tapered fibers in the board's coordinates, independent of the room.
  const fibers=line(.32,.03,.72,.026,.16)+line(.55,.18,.76,.027,.13)+line(.725,.41,.55,.025,.12);
  return 1+(n-17.5)*.015-.085*(1-edge)**2-fibers;
 }
 function patch(deck,slot,level,height,emit){
  const size=ranges[level];
  if(!size||!base[slot])return false;
  const [m,n]=size,bias=base[slot];
  const grid=[];
  for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
   const t=i/m,s=columns[level][j];
   const curl=Math.sin(Math.PI*t)*(.011*Math.sin(13*t+2.4*s)+.005*Math.sin(29*t+7*s));
   const across=(s+.88*curl*Math.sin(Math.PI*s)-.5)*deck.width;
   const x=mix(deck.a.x,deck.b.x,t)+deck.v[0]*across,z=mix(deck.a.z,deck.b.z,t)+deck.v[1]*across;
   const grain=sample(slot,t,s);
   grid.push([[x,height,z],bias.map(k=>k*grain)]);
  }
  const stride=n+1;
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){
   const index=i*stride+j;
   emit([grid[index],grid[index+stride],grid[index+stride+1],grid[index+1]]);
  }
  return true;
 }
 return Object.freeze({patch,ranges});
})();
if(typeof module==="object"&&module.exports)module.exports=OrchardTimber;

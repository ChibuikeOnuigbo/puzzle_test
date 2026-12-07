/* The pocket cuts are fictional. The same rotated geometry drives clues and release. */
"use strict";
const RepairRoom=(()=>{
  const home="lovrecess";
  const links={lovrecess:["repairbench"],repairbench:[home,"repairrack","repairwall","repairscreen","repairletter"],repairrack:["repairbench"],repairwall:["repairbench","repairscreen"],repairscreen:["repairwall","repairbench"],repairletter:["repairbench",home]};
  const fresh=()=>({left:false,right:false,jaw:false,imprint:false,lip:false,fitted:false,a:0,b:0,pad:false,strikes:0,screen:false,opened:false,filed:false});
  function restore(blob){
    const s=fresh();
    if(!blob||typeof blob!=="object"||Array.isArray(blob))return s;
    for(const k of ["left","right","jaw","imprint","lip","screen","opened","filed"])s[k]=blob[k]===true;
    s.fitted=blob.fitted===true&&s.left&&s.right;
    s.pad=blob.pad===true&&s.fitted&&s.jaw;
    for(const k of ["a","b"])if(Number.isInteger(blob[k])&&blob[k]>=0&&blob[k]<4)s[k]=blob[k];
    if(Number.isInteger(blob.strikes))s.strikes=Math.min(3,Math.max(0,blob.strikes));
    s.opened=s.opened&&s.fitted&&s.pad&&s.imprint&&s.lip;
    s.filed=s.filed&&s.opened;
    return s;
  }
  const faces=[[25,25,68,68],[32,32,79,79]];
  const turn=(n)=>((n%4)+4)%4;
  // Ports are measured clockwise along each perimeter, not screen left-to-right.
  const port=(piece,side,angle)=>faces[piece][turn(side-angle)];
  function edition(seed){
    const k=String(seed??"").split("").reduce((n,x)=>((n*33)^x.charCodeAt(0))>>>0,17);
    const a=(k>>>1)%4, b=(k>>>5)%4;
    return {outerA:port(0,3,a),outerB:port(1,1,b),crownA:port(0,0,a),crownB:port(1,0,b)};
  }
  function checks(s,seed){
    const e=edition(seed);
    return {imprint:port(0,3,s.a)===e.outerA&&port(1,1,s.b)===e.outerB,
      crown:port(0,0,s.a)===e.crownA&&port(1,0,s.b)===e.crownB};
  }
  function linked(from,to,s){
    if(from===home&&to==="repairletter")return s.filed;
    if(!links[from]?.includes(to))return false;
    return to!=="repairletter"||s.opened;
  }
  function act(s,place,action,seed){
    if(place==="repairrack"&&["left","right","jaw"].includes(action)&&!s[action]){
      s[action]=true;return "taken";
    }
    if(place==="repairwall"&&["imprint","lip"].includes(action)){
      s[action]=true;return "seen";
    }
    if(place==="repairscreen"&&action==="cover"&&s.strikes){
      s.strikes=0;s.screen=true;return "passed";
    }
    if(place==="repairletter"&&action==="file"&&s.opened&&!s.filed){
      s.filed=true;return "filed";
    }
    if(place!=="repairbench"||s.opened)return "ignored";
    if(action==="fit"&&!s.fitted&&s.left&&s.right){
      s.fitted=true;return "fitted";
    }
    if(!s.fitted)return "unready";
    if(action==="pad"&&s.jaw&&!s.pad){s.pad=true;return "lined";}
    if(action==="a"||action==="b"){s[action]=turn(s[action]+1);return "turned";}
    if(action!=="press")return "ignored";
    if(s.strikes>=3)return "listening";
    if(!s.imprint||!s.lip)return "unready";
    const match=checks(s,seed);
    if(!match.imprint||!match.crown||!s.pad){
      s.strikes++;s.screen=false;return "noise";
    }
    s.opened=true;return "opened";
  }
  return {home,links,fresh,restore,port,edition,checks,linked,act};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=RepairRoom;

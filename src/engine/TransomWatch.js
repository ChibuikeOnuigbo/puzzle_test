"use strict";
const TransomWatch=(()=>{
const sites=["center","hood-room","screen-room","annex","sill","letter"];
const edges=new Map([["center",["hood-room","screen-room","annex"]],["hood-room",["center","annex"]],
 ["screen-room",["center","annex","sill"]],["annex",["center","hood-room","screen-room","letter"]],
 ["sill",["screen-room","letter"]],["letter",["annex","sill"]]]);
const masks=[{a:[2.21,.35],b:[2.21,1.45]},{a:[2.21,-.55],b:[2.21,.55]},{a:[2.21,-1.45],b:[2.21,-.35]}];
const lamp=[-1.1,1.28,0],targetPlane=5.52;
const tracks=[2.3,0,-2.3];
const xy=(p,q)=>[p[0]-q[0],p[1]-q[1]];
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
function intersects(from,to,obstacle){
 const r=xy(to,from), s=xy(obstacle.b,obstacle.a), delta=xy(obstacle.a,from), det=cross(r,s);
 if(Math.abs(det)<1e-8)return false;
 const t=cross(delta,s)/det,u=cross(delta,r)/det;
 return t>=0&&t<=1&&u>=0&&u<=1;
}
function profile(seed){
 const n=Math.abs(Math.trunc(Number(seed)))||0, target=tracks[n%3], decoy=tracks[(n+1+Math.floor(n/3)%2)%3];
 return {target,decoy};
}
function authentic(s,n){
 const d=profile(n),chosen=tracks[s.hood];
 const clear=r=>!intersects([lamp[0],lamp[2]],[targetPlane,r],masks[s.screen]);
 return chosen===d.target&&clear(d.target)&&!clear(d.decoy);
}
const fresh=()=>({room:"center",cord:false,hoodStock:false,joined:false,shadeSeen:false,profileSeen:false,hood:0,
 screen:0,notice:0,covered:false,opened:false,proof:false,letter:false});
function linked(s,r){
 if(!sites.includes(r)||!edges.get(s.room)?.includes(r))return false;
 if(s.joined&&s.screen===1&&(r==="center"&&s.room==="screen-room"||s.room==="center"&&r==="screen-room"))return false;
 if(r==="sill"||s.room==="sill")return s.opened;
 if(r==="letter"||s.room==="letter")return s.proof;
 return true;
}
function action(s,id,v,n){
 if(id==="move"){
  if(!linked(s,v))return "closed";
  s.room=v;s.covered=false;return "arrived";
 }
 if(id==="cord"&&s.room==="annex"){s.cord=true;return "taken";}
 if(id==="hood"&&s.room==="hood-room"){s.hoodStock=true;return "taken";}
 if(id==="shade"&&s.room==="annex"){s.shadeSeen=true;return "read";}
 if(id==="profile"&&s.room==="hood-room"){s.profileSeen=true;return "read";}
 if(id==="join"&&s.room==="screen-room"&&s.cord&&s.hoodStock){s.joined=true;return "joined";}
 if(id==="cover"&&["annex","hood-room"].includes(s.room)){s.covered=true;s.notice=0;return "covered";}
 if(id==="aim"&&s.room==="screen-room"&&s.joined&&Number.isInteger(v)&&v>=0&&v<3){s.hood=v;return "aimed";}
 if(id==="screen"&&s.room==="screen-room"&&s.joined&&Number.isInteger(v)&&v>=0&&v<3){s.screen=v;return "placed";}
 if(id==="inspect"&&s.room==="screen-room"){
   if(s.opened)return "ignored";
   if(!s.joined||!s.profileSeen||!s.shadeSeen)return "unready";
   if(s.notice>=3)return "covered-first";
   if(!authentic(s,n)){s.notice++;return "wrong-shadow";}
   s.opened=true;return "open";
 }
 if(id==="proof"&&s.room==="sill"&&s.opened){s.proof=true;return "filed";}
 if(id==="letter"&&s.room==="letter"&&s.proof){s.letter=true;return "kept";}
 return "ignored";
}
return {intersects,authentic,profile,masks,lamp,targetPlane,tracks,fresh,linked,action};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=TransomWatch;

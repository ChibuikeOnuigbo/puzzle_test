/* One trolley lamp, two solid iron forms, one receiving wall. */
"use strict";
const BacklitAlibi=(()=>{
 const room="backlitalibi",home="reelbay",key="backlit-alibi",wall=2.72;
 const detents=Object.freeze([-1,0,1]);
 const shape=(xs)=>Object.freeze(xs.map(p=>Object.freeze(p)));
 const forms=Object.freeze([
   shape([[-.18,-.20],[.14,-.20],[.14,.18],[-.01,.29],[-.18,.08]]),
   shape([[-.21,-.20],[.21,-.20],[.16,.10],[0,.26],[-.16,.10]])
 ]);
 const basis=Object.freeze([[-.65,1.56,-.31],[.94,1.51,.72]].map(o=>Object.freeze(o)));
 const stock=Object.freeze([.33,.37]);
 const roomBounds=Object.freeze({x0:-3.56,x1:3.56,z0:-3.25,z1:wall});
 const lamp=s=>[s.lamp*.32,1.93,-2.64];
 const body=(i,s)=>{const k=basis[i];return [k[0]+stock[i]*(i===0?s.a:s.b),k[1],k[2]];};
 const iron=(i,s)=>{const [x,y,z]=body(i,s);return forms[i].map(([u,v])=>[x+u,y+v,z]);};
 function ray(from,through,to=wall){
   if(!Array.isArray(from)||!Array.isArray(through)||from.length!==3||through.length!==3||
       ![...from,...through,to].every(Number.isFinite)||through[2]-from[2]<.001||to<=through[2])return null;
   const t=(to-from[2])/(through[2]-from[2]);
   return [from[0]+t*(through[0]-from[0]),from[1]+t*(through[1]-from[1]),to];
 }
 const cast=(i,s)=>iron(i,s).map(p=>ray(lamp(s),p));
 const edition=seed=>{
   const n=(Number(seed)>>>0)%8;
   return Object.freeze({lamp:n&1?1:-1,a:n&2?1:-1,b:n&4?1:-1});
 };
 const marks=e=>[cast(0,e),cast(1,e)];
 function mismatch(s,e){
   const target=marks(e);
   return [0,1].map(i=>Math.max(...cast(i,s).map((p,j)=>Math.hypot(p[0]-target[i][j][0],p[1]-target[i][j][1]))));
 }
 const aligned=(s,e)=>mismatch(s,e).every(v=>v<.042);
 function restore(raw,e){
   const v=k=>detents.includes(raw?.[k])?raw[k]:0;
   const s={lamp:v("lamp"),a:v("a"),b:v("b"),armed:raw?.armed===true,printed:false,filed:false};
   s.printed=s.armed&&raw?.printed===true&&aligned(s,e);
   s.filed=s.printed&&raw?.filed===true;
   return s;
 }
 const session=(seed,raw)=>{const e=edition(seed);return {s:restore(raw,e),e};};
 function act(g,id){
   const {e,s}=g;
   if(s.filed)return "";
   if(id==="take"&&s.printed){s.filed=true;return "filed";}
   if(s.printed)return "";
   if(id==="lamp"||id==="a"||id==="b"){s[id]=s[id]===1?-1:s[id]+1;return "moved";}
   if(id==="arm"&&!s.armed){s.armed=true;return "lamp";}
   if(id!=="expose")return "";
   if(!s.armed)return "dark";
   if(!aligned(s,e))return "blur";
   s.printed=true;return "print";
 }
 const linked=(a,b,enabled)=>a===room&&b===home||a===home&&b===room&&enabled===true;
 return {room,home,key,wall,detents,forms,roomBounds,lamp,body,iron,ray,cast,marks,edition,mismatch,aligned,session,restore,act,linked};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=BacklitAlibi;

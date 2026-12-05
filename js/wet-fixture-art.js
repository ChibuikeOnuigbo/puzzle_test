/* Materials, water and contact shadows for the authored 1280×720 room projection. */
"use strict";
const WetFixtureArt=(()=>{
 const lens=Object.freeze({height:1.58,x:644,horizon:402,focal:700,near:.25});
 const stage=n=>+n.toFixed(2);
 function floorPoint(x,y,c=lens){
   if(![x,y].every(Number.isFinite)||y<=c.horizon)throw RangeError("Floor contact must be below the horizon");
   const z=c.height*c.focal/(y-c.horizon);
   return {x:(x-c.x)*z/c.focal,y:0,z};
 }
 function onStage(p,cam=lens){
   if(![p.x,p.y,p.z].every(Number.isFinite)||p.z<cam.near)throw RangeError("Point is behind the camera");
   return [stage(cam.x+cam.focal*p.x/p.z),stage(cam.horizon+cam.focal*(cam.height-p.y)/p.z)];
 }
 function floorShadow(p,light){
   if(p.y<0||light.y<=p.y+.04)throw RangeError("Light is not above the casting point");
   const s=light.y/(light.y-p.y);
   return {x:light.x+s*(p.x-light.x),y:0,z:light.z+s*(p.z-light.z)};
 }
 const animated=()=>!Settings.get("reducedMotion")&&!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
 const quality=()=>Settings.get("quality")||"high";
 function bathroomWall(){
   const q=quality();if(q==="low")return "";
   const src="art/wet-fixtures/bath-glazed-"+q+".webp";
   const w=433,h=346;
   return '<g data-wet-material="bath-glaze" data-tier="'+q+'" pointer-events="none"><defs>'+
     '<pattern id="bath-glaze-actual" x="0" y="298" width="'+w+'" height="'+h+'" patternUnits="userSpaceOnUse">'+
     '<image width="'+w+'" height="'+h+'" href="'+src+'" preserveAspectRatio="none"/></pattern>'+
     '<linearGradient id="bath-glaze-light" x1="0%" y1="0%" x2="100%" y2="38%"><stop stop-color="#11181e" stop-opacity=".35"/>'+
     '<stop offset=".58" stop-color="#131c25" stop-opacity=".15"/><stop offset="1" stop-color="#32332d" stop-opacity=".32"/></linearGradient></defs>'+
     '<path d="M0 300h1280v256H0Z" fill="url(#bath-glaze-actual)" opacity="'+(q==="high"?".73":".56")+'"/>'+
     '<path d="M0 300h1280v256H0Z" fill="url(#bath-glaze-light)"/>'+
     '<path d="M2 302h1276" stroke="#323b3b" stroke-width="2" opacity=".46"/>'+
     (q==="high"?'<path d="M793 340l19 22-8 12 8 10m-533 56 9 17-6 12 14 8" stroke="#1f2b2b" fill="none" stroke-width="1.6" opacity=".62"/>':"")+'</g>';
 }
 function bathroomFloor(){
   const q=quality();if(q==="low")return "";
   return '<g data-wet-material="bath-floor" data-tier="'+q+'" pointer-events="none">'+
     '<image x="0" y="560" width="1280" height="160" href="art/wet-fixtures/bath-floor-'+q+'.webp" preserveAspectRatio="none" opacity="'+(q==="high"?".88":".74")+'"/>'+
     '<path d="M0 561h1280" stroke="#526060" stroke-width="1.5" opacity=".37"/></g>';
 }
 function bathtubShadow(){
   const q=quality();
   const feet=[[454,618],[563,619],[762,619],[873,618]];
   const contacts=feet.map(([x,y])=>'<ellipse cx="'+x+'" cy="'+y+'" rx="15" ry="4" fill="#0a1014" opacity=".76"/>').join("");
   const at=(x,y,h)=>({...floorPoint(x,y),y:h});
   const light=at(1009,573,2.65);
   const body=[at(446,604,.58),at(869,604,.58),at(868,612,.37),at(449,614,.37)];
   const far=body.map(p=>onStage(floorShadow(p,light)));
   const ground=[[449,614],[868,613],[878,618],[452,621]];
   const contour=[ground[0],ground[1],far[1],far[2],far[3],far[0],ground[3]];
   return '<g data-wet-tub-shadow="" pointer-events="none">'+
     (q==="high"?'<defs><filter id="bath-contact-soft" x="-.25" width="1.5" y="-.8" height="2.6"><feGaussianBlur stdDeviation="3 2"/></filter></defs>':"")+
     '<polygon points="'+contour.map(p=>p.join(",")).join(" ")+'" fill="#0c1319" opacity="'+(q==="low"?".5":".45")+'"'+
     (q==="high"?' filter="url(#bath-contact-soft)"':"")+'/>'+contacts+'</g>';
 }
 function bathtubWater(){
   const q=quality(),moving=q==="high"&&animated();
   const fill="M424 458q236-22 472 0q-20 26-236 26q-216 0-236-26Z";
   return '<g data-wet-water="warm-tub" data-tier="'+q+'" data-moving="'+moving+'" pointer-events="none"><defs>'+
     '<clipPath id="warm-tub-surface"><path d="'+fill+'"/></clipPath>'+
     '<linearGradient id="warm-tub-depth" x1="0%" y1="0%" x2="12%" y2="100%"><stop stop-color="#111a23"/>'+
     '<stop offset=".56" stop-color="#253c46"/><stop offset="1" stop-color="#4c6470"/></linearGradient>'+
     '<linearGradient id="warm-tub-sheen" x1="0%" y1="0%" x2="100%" y2="0%"><stop stop-color="#c4d2d6" stop-opacity="0"/>'+
     '<stop offset=".38" stop-color="#b7cbd1" stop-opacity=".49"/><stop offset=".76" stop-color="#88b0c0" stop-opacity=".18"/><stop offset="1" stop-color="#c4d2d6" stop-opacity="0"/></linearGradient></defs>'+
     '<path d="'+fill+'" fill="'+(q==="low"?"#233640":"url(#warm-tub-depth)")+'"/>'+
     '<g clip-path="url(#warm-tub-surface)"><path d="M430 466q170-20 319-4t143 0" stroke="#142a35" opacity=".5" fill="none" stroke-width="3"/>'+
     (q==="low"?'<path d="M586 468h92m31 4h42" stroke="#8eabb4" stroke-width="1.2" opacity=".52"/>':
       '<g stroke="url(#warm-tub-sheen)" fill="none" stroke-linecap="round">'+
       Array.from({length:q==="high"?10:5},(_,i)=>{
         const x=469+i*17,y=463+i*1.84;
         return '<path d="M'+x+' '+y+'q29-2 50 0t61 0m24 0q29-3 72 .4t62 0" stroke-width="'+(i%4===0?1.7:.9)+'" opacity="'+(.54+(i%3)*.16)+'"/>';
       }).join("")+(moving?'<animateTransform attributeName="transform" type="translate" values="-5 0;4 1.8;-5 0" dur="4.6s" repeatCount="indefinite"/>':"")+'</g>')+
     '<path d="M445 458q215-16 428 0" stroke="#9aa9ac" opacity=".40" stroke-width="1.15" fill="none"/></g></g>';
 }
 function sinkPool(running){
   if(!running)return "";
   const q=quality(),moving=q==="high"&&animated(), bounds="M585 435h107l11 7-10 6H575l5-6Z";
   return '<g data-wet-water="kitchen-basin" data-tier="'+q+'" data-moving="'+moving+'" pointer-events="none"><defs>'+
     '<clipPath id="sink-live-water"><path d="'+bounds+'"/></clipPath>'+
     '<linearGradient id="sink-live-sheen" x1="0%" y1="0%" x2="100%" y2="45%"><stop stop-color="#374852"/><stop offset=".58" stop-color="#7da7b1"/><stop offset="1" stop-color="#415b66"/></linearGradient></defs>'+
     '<g clip-path="url(#sink-live-water)"><path d="M578 443q81-5 124 0l-9 5H575Z" fill="'+(q==="low"?"#688590":"url(#sink-live-sheen)")+'" opacity=".48"/>'+
     '<path d="M583 445q28-1 53-.6m31 .4 17-.78m-77 3h33" stroke="#c4e2dc" stroke-opacity=".42" fill="none" stroke-width="1"/>'+
     (q!=="low"?'<ellipse cx="646" cy="445" rx="12" ry="2.05" fill="none" stroke="#c2e1df" stroke-width="1.1" opacity=".58">'+
       (moving?'<animate attributeName="rx" values="3;12;23" dur=".71s" repeatCount="indefinite"/><animate attributeName="opacity" values=".76;.53;0" dur=".71s" repeatCount="indefinite"/>':"")+'</ellipse>':"")+'</g></g>';
 }
 function washbasin(){
   return '<g data-wet-water="still-washbasin" aria-hidden="true"><ellipse cx="262" cy="465" rx="30" ry="5.35" fill="#2e4b56"/>'+
     (quality()!=="low"?'<path d="M235 465q17 3 36 0m2 1 10-1" stroke="#879da2" opacity=".48" stroke-width="1" fill="none"/>':"")+'</g>';
 }
 return {floorPoint,onStage,floorShadow,bathroomWall,bathroomFloor,bathtubShadow,bathtubWater,sinkPool,washbasin};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=WetFixtureArt;

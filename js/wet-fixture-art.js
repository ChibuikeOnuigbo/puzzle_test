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
 function bathroomPlaster(){
   const q=quality();if(q==="low")return "";
   const wet="M0 21H1280V294q-140-13-280 1-144 10-279-4-105-9-191 1-103 11-228 5L0 291Z";
   return `<g data-wet-material="bath-plaster" data-tier="${q}" pointer-events="none">
     <defs>
       <clipPath id="bath-plaster-band"><path d="${wet}"/></clipPath>
       <linearGradient id="bath-plaster-fall" x2="0%" y2="100%"><stop stop-color="#080e11" stop-opacity=".38"/><stop offset=".56" stop-color="#0b1114" stop-opacity=".12"/><stop offset="1" stop-color="#273238" stop-opacity=".24"/></linearGradient>
     </defs>
     <path d="${wet}" fill="#485158" opacity=".25"/>
     <image x="0" y="0" width="1280" height="307" href="art/wet-room-patina/plaster-${q}.webp" clip-path="url(#bath-plaster-band)" preserveAspectRatio="none" opacity="${q==="high"?.42:.30}" style="mix-blend-mode:soft-light"/>
     <path d="${wet}" fill="url(#bath-plaster-fall)"/>
     <path d="M778 248q26 11 45 25l19 24m-18-21 14 0m59 19 14-10 21-2m183-9 31 5 13 11" fill="none" stroke="#5e696a" stroke-width="1.15" opacity=".68"/>
   </g>`;
 }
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
 // Shared projected floor positions keep the toes and contact shadows in
 // agreement. The rear pair is higher on screen because it is farther away.
 const bathFeet=Object.freeze([
   {x:563,y:612,scale:.92,side:"rear",flip:false},
   {x:762,y:612,scale:.96,side:"rear",flip:true},
   {x:485,y:618,scale:1,side:"front",flip:false},
   {x:835,y:618,scale:1,side:"front",flip:true}
 ]);
 function bathtubShadow(){
   const q=quality();
   const contacts=bathFeet.map(({x,y,scale,side})=>`<ellipse data-enamel-contact="${side}" cx="${x}" cy="${y}" rx="${15*scale}" ry="${4*scale}" fill="#0a1014" opacity=".76"/>`).join("");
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
 function enamelTub(){
   const q=quality(), high=q==="high", color=q!=="low",body="M421 452q-14 40 3 91 18 48 100 63h270q82-15 100-63 17-51 3-91Z";
   const rim="M403 447q55-15 257-18 180 1 257 18 10 2 10 10t-10 10q-257 28-514 0-10-2-10-10t10-10Z";
   const clay=color?"url(#bath-enamel-profile)":"#59666b";
   const claw=({x,y,scale,flip,side})=>`<g transform="translate(${x} ${y-27*scale}) scale(${flip?-scale:scale} ${scale})" data-enamel-foot="${side}">
     <path d="M-12-2h24v13l-5 5-1 5-5 6h-13l-5-7 4-6Z" fill="${color?"url(#bath-claw-metal)":"#6b5b41"}" stroke="#35322a" stroke-width="1.3"/>
     <path d="M-10 1q8 2 17 0M-6 20q4 2 2 5m4-6q3 3 2 6m3-8q4 2 2 5" stroke="#ac9873" opacity=".71" stroke-width="1.35" fill="none"/>
   </g>`;
   // The two farside legs sit behind the shell. The visible feet touch the
   // same floor as their existing mathematically projected shadows.
   return `<g data-enamel-tub="${q}" pointer-events="none">
    ${color?`<defs><clipPath id="bath-enamel-body"><path d="${body}"/></clipPath>
    <linearGradient id="bath-enamel-profile" x1="13%" y1="0%" x2="67%" y2="96%">
      <stop stop-color="#a9b4b4"/><stop offset=".14" stop-color="#819292"/><stop offset=".34" stop-color="#78898a"/><stop offset=".63" stop-color="#516268"/><stop offset="1" stop-color="#2f424c"/>
    </linearGradient><linearGradient id="bath-claw-metal" x2="82%" y2="100%">
      <stop stop-color="#c2a480"/><stop offset=".43" stop-color="#836e51"/><stop offset="1" stop-color="#473e30"/>
    </linearGradient><linearGradient id="bath-apron-reflection" x2="100%" y2="22%">
      <stop stop-color="#adb9b3" stop-opacity=".2"/><stop offset=".24" stop-color="#bec8ba" stop-opacity=".6"/><stop offset=".65" stop-color="#9caca4" stop-opacity=".24"/><stop offset="1" stop-color="#87999c" stop-opacity="0"/>
    </linearGradient></defs>`:""}
    ${bathFeet.filter(foot=>foot.side==="rear").map(claw).join("")}
    <path data-enamel-shell="" d="${body}" fill="${clay}" stroke="#273237" stroke-width="2.4"/>
    ${color?`<g clip-path="url(#bath-enamel-body)">
      <path d="M432 493q119 43 315 27 105-8 144-30-35 46-174 49-158 8-268-27Z" fill="url(#bath-apron-reflection)" opacity=".53"/>
      <path d="M435 538q36 58 164 67m216-9q39-9 67-33" fill="none" stroke="#263b42" stroke-width="3.5" opacity=".48"/>
      ${high?'<path d="M449 523l7 26m28-6 8 18m294-42 1 18m20-21 2 10m50-22-3 16m-323 61 6 1m148 6 10 1" fill="none" stroke="#bbc8bf" stroke-width="1.14" opacity=".28"/><path d="M476 557l9 3m266 29h9m32-5 6-1" fill="none" stroke="#392e2a" stroke-width="1.8" opacity=".52"/>':""}
    </g>`:""}
    <path d="${rim}" fill="${color?"#889998":"#79898a"}" stroke="#424f52" stroke-width="2"/>
    <path d="M404 448q256-36 513 0M403 465q243 24 511 1" fill="none" stroke="#ccd1c8" stroke-width="${high?2.5:1.35}" opacity=".58"/>
    ${bathtubWater()}
    <g data-enamel-near-lip="">
      <path d="M423 459q24 20 237 20 213 0 237-20-18 27-237 27-219 0-237-27Z"
        fill="${color?"#859691":"#758783"}" stroke="#536565" stroke-width="1"/>
      <path d="M431 465q57 15 229 15 172 0 229-15" fill="none"
        stroke="#c0c9be" stroke-width="${high?1.65:1}" opacity=".65"/>
    </g>
    ${bathFeet.filter(foot=>foot.side==="front").map(claw).join("")}
    <g data-bath-stopper="">
      <ellipse cx="886" cy="452" rx="3.2" ry="2.3" fill="#4a4540" stroke="#b2a58f" stroke-width=".8"/>
      <path d="M886 452q8 16 4 27" fill="none" stroke="#a99a83" stroke-dasharray="${high?"2 1.4":"4 1.4"}" stroke-width="2"/>
      <ellipse cx="890" cy="480" rx="5.5" ry="3.9" fill="#4a4540" stroke="#b2a58f" stroke-width="1.3"/>
    </g>
   </g>`;
 }
 // Project a brief disturbance onto the existing surface, not onto the rim.
 const touchByRoom=new WeakMap(),rippleJobs=new WeakMap();
 const clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
 function waterPoint(x,y){
   if(![x,y].every(Number.isFinite))return [660,464];
   const u=clamp(x,453,867),span=1-((u-660)/236)**2;
   return [u,clamp(y,460-11*span,456+25*span)];
 }
 function wave(age,i,y){
   const t=clamp((age-i*.07)/.71,0,1),d=Math.sin(Math.PI*t)**.78;
   const depth=.122+(clamp(y,449,481)-449)*.0018;
   const rx=5+85*t;
   return {rx,ry:rx*depth,opacity:d*(1-t*.46)*(.62-i*.11)};
 }
 function mountWater(holder,room){
   if(room!=="bathroom")return;
   const svg=holder.querySelector("svg"),target=svg?.querySelector('[data-hs="bbathwater"]');
   target?.addEventListener("pointerdown",e=>{
     if(!e.isPrimary||e.button!==0)return;
     const mat=svg.getScreenCTM();
     if(!mat)return;
     const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(mat.inverse());
     touchByRoom.set(svg,{x:p.x,y:p.y,at:performance.now()});
   },{passive:true});
 }
 function disturbTub(){
   const svg=document.querySelector("#scene-holder > svg"),pool=svg?.querySelector("[data-tub-touch-wave]");
   if(!pool)return false;
   const touch=touchByRoom.get(svg);touchByRoom.delete(svg);
   if(!animated())return true;
   const [x,y]=touch&&performance.now()-touch.at<1000?waterPoint(touch.x,touch.y):waterPoint();
   if(rippleJobs.has(pool))cancelAnimationFrame(rippleJobs.get(pool));
   const rings=[...pool.querySelectorAll("ellipse")],started=performance.now();
   pool.dataset.tubRipple="active";pool.dataset.rippleOrigin=x.toFixed(1)+","+y.toFixed(1);
   const frame=now=>{
     if(!pool.isConnected){rippleJobs.delete(pool);return;}
     const age=(now-started)/1000;
     rings.forEach((ring,i)=>{
       const v=wave(age,i,y);
       for(const [k,val] of Object.entries({cx:x,cy:y,...v}))ring.setAttribute(k,+val.toFixed(3));
     });
     if(age<.71+rings.length*.07){rippleJobs.set(pool,requestAnimationFrame(frame));return;}
     pool.dataset.tubRipple="rest";rippleJobs.delete(pool);
   };
   rippleJobs.set(pool,requestAnimationFrame(frame));
   return true;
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
     '<path d="M445 458q215-16 428 0" stroke="#9aa9ac" opacity=".40" stroke-width="1.15" fill="none"/>'+
     '<g data-tub-touch-wave data-tub-ripple="rest" aria-hidden="true" fill="none">'+
       Array.from({length:q==="high"?3:q==="medium"?2:1},(_,i)=>'<ellipse cx="660" cy="464" rx="5" ry="1" opacity="0" stroke="'+(i%2?"#729eaf":"#b6cfd0")+
       '" stroke-width="'+(i%2?".95":"1.35")+'"/>').join("")+'</g></g></g>';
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
 return {floorPoint,onStage,floorShadow,bathroomPlaster,bathroomWall,bathroomFloor,bathtubShadow,bathtubWater,enamelTub,sinkPool,washbasin,mountWater,disturbTub,waterPoint,wave};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=WetFixtureArt;

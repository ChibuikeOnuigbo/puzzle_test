/* Original weathered Hound art; stitches and accents are not baked into the pose. */
"use strict";
const HoundArt=(G=>{
 const visible=new WeakMap(),drops=new WeakSet();
 const core="M-77-81q18-19 45-18l23 2 19-5q23-13 47-9l19 18-2 37-19 15-27-2-14-18q-20 11-41 8l-29 6-22-12Z";
 const lining="M-67-90q22-15 43-10l19 6 31-12 25-4 17 12-5 42-17 8-16-14-18 1-13-13-16 5-13-13-20 8Z";
 const paint=(q="high")=>`
  <linearGradient id="cork-coat" x1="28%" y1="0" x2="55%" y2="100%"><stop stop-color="#a0927a"/><stop offset=".33" stop-color="#6c6052"/><stop offset=".71" stop-color="#4a3c36"/><stop offset="1" stop-color="#2a2729"/></linearGradient>
  <linearGradient id="cork-patch" x2="14%" y2="100%"><stop stop-color="#8d725e"/><stop offset=".37" stop-color="#614940"/><stop offset="1" stop-color="#403235"/></linearGradient>
  <linearGradient id="cork-palm" x2="20%" y2="100%"><stop stop-color="#746155"/><stop offset=".63" stop-color="#5a463e"/><stop offset="1" stop-color="#382e2e"/></linearGradient>
  <linearGradient id="cork-hound-jaw" x2="65%" y2="95%"><stop stop-color="#80736a"/><stop offset=".44" stop-color="#624d42"/><stop offset="1" stop-color="#392e2f"/></linearGradient>
  <clipPath id="cork-coat-clip"><path d="${core}"/></clipPath>
  ${q==="low"?"":`<pattern id="cork-hide-texture" width="133" height="56" patternUnits="userSpaceOnUse"><image href="art/nell-lift/frame-${q}.webp" width="133" height="56" preserveAspectRatio="none"/></pattern>`}`;
 const tr=p=>`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${p.dir*p.scale} ${p.scale})`;
 const path=(d,f,s="none",sw=1,o=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${sw}" opacity="${o}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const ellipse=(x,y,a,b,f,o=1)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" opacity="${o}"/>`;
 function limb(p) {
    const {name,x,y,side,bob,footX:F,footY:Y,kneeX:K,kneeY:B}=p,
       toe=side?7:10,shade=side?"#423735":"url(#cork-palm)";
    return `<g data-cork-paw="${name}" data-cork-foot-y="${Y.toFixed(2)}">
     ${path(`M${x-7} ${y-bob}Q${K-12} ${B-15} ${K-7} ${B}L${F-8} ${Y-6}Q${F+3} ${Y-9} ${F+toe} ${Y-2}L${F+toe-2} ${Y}H${F-9}L${F-15} ${Y-5} ${K-15} ${B+7}Q${x-14} ${y+8} ${x-7} ${y-bob}Z`,shade,"#2d2428",2.5)}
     ${path(`M${x-6} ${y+5-bob}q${K-x} 24 -2 25l${F-x-7} ${Y-B-11}`,"none",side?"#6b5649":"#9f7c63",1.65,side?.39:.59)}
     ${path(`M${F+3} ${Y-1}l3-3m-10 3 3-3`,"none","#9c8468",1,.72)}
    </g>`;
 }
 function head(kind,q,g){
    const tight=kind==="grate",jaw=tight?4.9:kind==="passed"?-.9:0,
         drop=q!=="low"?`<g data-cork-seep transform="translate(115 -85)">
           ${path("M-4-4q3 3 7 1l-2 8 2 5-5 1-2-4 1-5Z","#653634","#3a2426",1.2)}
           ${path("M0 2l-1 5 1 2","none","#b46b5a",.95,.71)}
           <circle data-cork-drop cx="0" cy="15" r="1.85" fill="#6d3533" opacity="${q==="high"?.88:.68}"/>
          </g>`:"";
    return `<g data-cork-head transform="rotate(${g.tilt} 52 -90)">
      ${path("M51-95l14-32q15-14 32-4 13 8 19 24l27 15-2 9-11 7-29-7-16 6-23-3Z","url(#cork-hound-jaw)","#2b2527",3.8)}
      ${path("M75-132q10-8 23-1l7 20-11 24-7-7-1-7-6 2-6-16Z","url(#cork-patch)","#3a3031",2.5)}
      ${path("M78-128q13-5 19 8l-3 9m-9 8 3-10","none","#ab8669",1.45,.55)}
      ${path("M101-111q13-3 18 10l-14 1Z","#3a2e2b")}${ellipse(110,-105,2.9,1.9,"#d2ad78",.94)}
      ${path("M133-92l11-1 2 4-4 5-8-3Z","#27252a","#5f5047",1.05)}
      <g data-cork-jaw transform="rotate(${jaw+g.jaw} 102 -91)">${path("M102-89q19 6 39 2l-4 8-10 3-23-4Z","#453436","#2f2729",1.45)}
      ${tight?path("M109-83q9 3 17 1","none","#b18e75",1.4,.68):""}${drop}</g>
      ${path("M105-94l9 1m5 4 8 2m-18 2 21 1","none","#b19077",1.07,.6)}
     </g>`;
 }
 function surface(p,patch,q,g){
   const grit=q==="low"?"":Array.from({length:q==="high"?48:19},(_,i)=>{
      const x=-76+i*31%150,y=-112+i*13%63;
      return path(`M${x} ${y}l${i%5+3} ${i%7-3}`,"none",i%3?"#2e282b":"#c8a678",i%3?.85:1.45,.53);
   }).join("");
   const seam=q==="low"?"":[-59,-48,-37,-25,-14,-3].map((x,i)=>
      path(`M${x} ${-72+i*.96}l-2 8 4 2`,"none","#c49b72",1.35,.87)).join("");
   return `<g data-cork-shoulder transform="translate(0 ${-g.bob})">
    ${path(`M-70-82q-26-1-34 19t-17 ${14+g.tilt}`,"none","#56453f",6)}
    ${path(core,"url(#cork-coat)","#2b2428",4.2)}
    ${q==="low"?"":`<g data-cork-material clip-path="url(#cork-coat-clip)">
        <path d="${core}" fill="url(#cork-hide-texture)" opacity=".36" style="mix-blend-mode:soft-light"/>
        ${grit}</g>`}
    ${path(lining,patch?"url(#cork-patch)":"#4e4039","#3b3030",2.3)}
    ${path("M-67-91q22-15 45-6l18 6 24-11 34-6","none",patch?"#ae8669":"#8a765e",2.1,.7)}
    ${path("M-61-69q36-7 50 6","none","#2f2729",2.1)}${seam}
    ${patch?path("M26-87l23-7 5 25-22 7Z","#806144","#4c3729",1.65)+path("M27-86l21-6 4 22-18 6-6-22","none","#b79a6c",1.1,.68):""}
    ${path("M52-108l10-6 18 29-12 12Z","#4a3734","#2a2427",2.1)}
    ${ellipse(69,-92,6,5,"#ac8552")}${ellipse(69,-92,3.5,2.9,"#342b2b")}
    ${head(p.label,q,g)}
   </g>`;
 }
 function shape(p,patch,q,g){
   const shadows=g.feet.map(x=>'<g data-cork-paw-shadow="'+x.name+'">'+ellipse(x.footX,1.0,x.side?9:13,2.2,"#1b1820",Math.max(.13,.77+x.footY*.057))+'</g>').join("");
   return ellipse(0,1.5,99,10,"#1b1720",.57)+shadows+
      g.feet.filter(p=>p.side).map(limb).join("")+surface(p,patch,q,g)+
      g.feet.filter(p=>!p.side).map(limb).join("");
 }
 function figure(p,variant,q){
   if(!p)return "";
   return `<g transform="${tr(p)}" data-cork-hound="${p.label}" data-hound-coat="${variant?"patched":"soot"}">
     ${shape(p,variant,q,G.feet())}
     ${q==="low"?"":'<g data-cork-world-drips="" aria-hidden="true" pointer-events="none"></g>'}</g>`;
 }
 function settle(root,from,to,active){
   if(!root||!from||!to||from===to||!active())return;
   const dist=G.distance(from,to),duration=Math.max(420,Math.min(725,dist*11.5));
   if(!dist)return;
   let last=performance.now(),elapsed=0;
   const tick=now=>{
     if(!root.isConnected)return;
     if(!active()){last=now;setTimeout(()=>requestAnimationFrame(tick),100);return;}
     elapsed+=Math.min(56,now-last);last=now;
     const t=Math.min(1,elapsed/duration),pose=G.mix(from,to,t),g=G.feet(t*dist,t<1);
     visible.set(root,pose);
     root.setAttribute("transform",tr(pose));root.dataset.corkTravel=(t*dist).toFixed(2);
     const tail=root.querySelector("[data-cork-shoulder]");
     tail?.setAttribute("transform",`translate(0 ${-g.bob})`);
     root.querySelector("[data-cork-head]")?.setAttribute("transform",`rotate(${g.tilt} 52 -90)`);
     const jaw=pose.label==="grate"?4.9:pose.label==="passed"?-.9:0;
     root.querySelector("[data-cork-jaw]")?.setAttribute("transform",`rotate(${jaw+g.jaw} 102 -91)`);
     for(const foot of g.feet){
       const node=root.querySelector(`[data-cork-paw="${foot.name}"]`);
       if(node)node.outerHTML=limb(foot);
       const shadow=root.querySelector(`[data-cork-paw-shadow="${foot.name}"] ellipse`);
       shadow?.setAttribute("cx",foot.footX);shadow?.setAttribute("opacity",Math.max(.13,.77+foot.footY*.057));
     }
     if(t<1)requestAnimationFrame(tick);
   };
   root.setAttribute("transform",tr(G.mix(from,to,0)));
   requestAnimationFrame(tick);
 }
 function wet(root,pose,active){
   const layer=root?.querySelector("[data-cork-world-drips]"),nozzle=root?.querySelector("[data-cork-drop]");
   if(!layer||!nozzle||!pose||drops.has(root))return;
   drops.add(root);
   const svg=root.ownerSVGElement,ns="http://www.w3.org/2000/svg",bits=[],paint=[];
   for(let i=0;i<2;i++){
     const node=document.createElementNS(ns,"ellipse");
     node.setAttribute("fill",i?"#6f3432":"#733330");node.setAttribute("stroke","#442628");
     node.setAttribute("stroke-width",".68");node.setAttribute("visibility","hidden");layer.append(node);paint.push(node);
   }
   let tickAt=0,clock=0,next=510,serial=0;
   const frame=now=>{
     if(!root.isConnected)return;
     const dt=tickAt?Math.max(0,Math.min(60,now-tickAt)):0;tickAt=now;
     if(!active()){requestAnimationFrame(frame);return;}
     clock+=dt;
     const here=visible.get(root)||pose,stage=svg?.getCTM(),parent=root.getCTM()?.inverse();
     if(!stage||!parent){requestAnimationFrame(frame);return;}
     if(clock>=next){
       const m=nozzle.getCTM(),spot=m&&new DOMPoint(0,15).matrixTransform(stage.inverse().multiply(m));
       const fall=spot&&G.releaseDrop(spot.x,spot.y,here.y-1.5,here.scale,here.dir,serial++);
       if(fall)bits.push({at:clock,fall});
       next=clock+1540;
     }
     const toLocal=parent.multiply(stage);
     for(let i=0;i<paint.length;i++){
       const node=paint[i],entry=bits[i],r=entry?G.dropPose(entry.fall,clock-entry.at):null;
       if(!r){node.setAttribute("visibility","hidden");delete node.dataset.corkDripPhase;continue;}
       const point=new DOMPoint(r.x,r.y).matrixTransform(toLocal);
       node.dataset.corkDripPhase=r.phase;
       node.dataset.corkDripX=r.x.toFixed(3);node.dataset.corkDripY=r.y.toFixed(3);
       node.setAttribute("cx",point.x.toFixed(3));node.setAttribute("cy",point.y.toFixed(3));
       node.setAttribute("rx",(r.r/here.scale).toFixed(3));node.setAttribute("ry",(r.r*r.sy/here.scale).toFixed(3));
       node.setAttribute("opacity",r.alpha.toFixed(3));node.setAttribute("visibility","visible");
     }
     while(bits.length&&!G.dropPose(bits[0].fall,clock-bits[0].at))bits.shift();
     requestAnimationFrame(frame);
   };
   requestAnimationFrame(frame);
 }
 return {paint,figure,settle,wet,current:root=>root&&visible.get(root)};
})(HoundGait);

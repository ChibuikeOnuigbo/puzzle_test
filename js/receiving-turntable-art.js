/* Fixed-camera projection of the same receiving cradle and pit as the
 * walkable space. Pure paint functions; controls remain outside the artwork. */
"use strict";
const ReceivingTurntableArt=((T,S)=>{
 const P=(d,fill,stroke="none",w=1,extra="")=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${extra}/>`;
 const E=(x,y,rx,ry,fill,stroke="none",w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
 const iso=(x,z,y=0)=>[640+x*(171-z*8.9),448-47.4*z-y*(168-z*5.1)];
 const to=(a,x,z,y)=>iso(...S.rotate(a,x,z),y);
 const path=pts=>pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(2)+" "+p[1].toFixed(2)).join("")+"Z";
 const layouts=Object.freeze({fork:"M-13-8h9v5h8v-5h9v16h-26Z",flat:"M-14 1l4-8h20l4 8v7h-28Z",round:"M-13 7a13 13 0 1 1 26 0Z"});
 const svgDefs=q=>`<defs>
   <linearGradient id="rt-wall" x2=".07" y2="1"><stop stop-color="#4e463f"/><stop offset=".54" stop-color="#58493d"/><stop offset="1" stop-color="#302e2e"/></linearGradient>
   <linearGradient id="rt-timber" x2=".1" y2="1"><stop stop-color="#9f8057"/><stop offset=".27" stop-color="#654c36"/><stop offset=".74" stop-color="#735139"/><stop offset="1" stop-color="#3b2c26"/></linearGradient>
   <radialGradient id="rt-floor"><stop stop-color="#625749"/><stop offset=".68" stop-color="#3f3b36"/><stop offset="1" stop-color="#262629"/></radialGradient>
   <radialGradient id="rt-pit"><stop stop-color="#181417"/><stop offset=".86" stop-color="#211e1d"/><stop offset="1" stop-color="#3e3832"/></radialGradient>
   <linearGradient id="rt-brass" x2=".31" y2="1"><stop stop-color="#ae9261"/><stop offset=".53" stop-color="#685641"/><stop offset="1" stop-color="#453830"/></linearGradient>
   ${q==="low"?"":`<pattern id="rt-plaster" width="1090" height="506" x="95" y="66" patternUnits="userSpaceOnUse"><image href="art/service-interiors/plaster-${q}.webp" width="1090" height="506" preserveAspectRatio="none"/></pattern>`}
 </defs>`;
 const ringPath=(r,y=0)=>path(Array.from({length:64},(_,i)=>{
   const a=2*Math.PI*i/64;return iso(r*Math.cos(a),r*Math.sin(a),y);
 }));
 const plate=(a,c)=>`<g transform="translate(${a.join(" ")})">${P(layouts[c],"#302924","#92795c",2.5,'data-rt-jaw="'+c+'"')}</g>`;
 function socketArt(e,q){
   return e.sockets.map((s,i)=>{
     const A=s.angle,p=to(A,0,S.lim+.19,.02),deck=path([to(A,-.63,S.lim+.075,0),to(A,.63,S.lim+.075,0),to(A,.64,S.lim+.31,0),to(A,-.64,S.lim+.31,0)]);
     const tracks=s.footprint==="split-wear"?[-.19,.125]:[-.12,.065];
     const wear=tracks.map((u,j)=>{
       const from=to(A,u,S.lim+.005,.033),end=to(A,u+(j===0?-.025:.036),S.lim+.246,.041);
       return P(`M${from}L${end}`,"none",j?"#776558":"#a0856b",q==="low"?2.9:3.4);
     });
     return `<g data-rt-socket="${i}" data-rt-wear="${s.footprint}">${P(deck,"#635344","#262323",3.5)}${wear.join("")}${plate(p,s.rim)}</g>`;
   }).join("");
 }
 function deck(a,q,latched){
   const h=.034,b=(lo,hi,y)=>[to(a,lo,S.hub-.20,y),to(a,hi,S.hub-.20,y),to(a,hi,S.lim,y),to(a,lo,S.lim,y)];
   const shell=P(path(b(-S.halfDeck,S.halfDeck,h)),"url(#rt-timber)","#282523",6);
   const boards=Array.from({length:7},(_,i)=>{
     const d=S.hub-.20+i*(S.lim-S.hub+.20)/7;
     return P(`M${to(a,-S.halfDeck+.025,d,h+.004)}L${to(a,S.halfDeck-.026,d,h+.004)}`,"none",i%2?"#302722":"#46372c",2.15);
   }).join("");
   const edges=[-.40,.40].map(x=>P(`M${to(a,x,.64,h+.014)}L${to(a,x,S.lim-.018,h+.013)}`,"none","#938372",q==="low"?3.1:4.2)).join("");
   const latch=to(a,0,S.lim-.104,h+.044);
   return `<g data-rt-deck="" data-rt-pose="${a}">${shell}${boards}${edges}
      ${E(...latch,11,5,latched?"#a59066":"#332d27","#5a4537",2)}</g>`;
 }
 const hardware=Object.freeze({minus:[263,572],plus:[345,572],clamp:[448,611],tray:[535,668,801],witness:[808,210],native:[1060,612],mouth:[642,547]});
 function record(e,q){
   const [x,y]=hardware.witness;
   return `<g id="rt-witness" data-rt-wear="split-wear" transform="translate(${x} ${y})">
    ${P("M-132-66H129V57H-132Z","url(#rt-timber)","#292422",5)}
    ${P("M-118-54h233v99h-233Z","#ab9575","#413d36",2.8)}
    ${P("M-99-37h109v61H-99Z","#695947","#8e795b",1.8)}
    ${P("M-84 15l6-38m41 39 10-36","none","#c0ab8e",5.8)}
    ${P("M-86 16l6-38m41 39 10-36","none","#51443a",1.3)}
    ${plate([61,-5],e.trueRim)}
    ${P("M-105 34h133m23 0h40","none","#79674f",1.45)}
    ${[-122,119].map(u=>E(u,-58,3.2,2.8,"#b29462","#515044",1)).join("")}
   </g>`;
 }
 function galleryProps(e,s,q){
   const trays=hardware.tray.map((x,i)=>`<g id="v_rt-shoe-${i}" transform="translate(${x} 627)">
    ${P("M-48-13h98l14 40H-59Z","url(#rt-timber)","#3e332a",2.9)}
    ${P("M-40-8h80l6 20H-43Z",s.spare===T.rims[i]?"#493929":"#695b46","#8c714e",1.4)}
    ${s.spare===T.rims[i]?"":plate([0,3],T.rims[i])}
   </g>`).join("");
   const [x,y]=hardware.clamp;
   const lever=P(`M${x-55} ${y+19}l12-32h76l19 34Z`,"url(#rt-brass)","#302a24",3.7)
     +P(s.docked?`M${x-18} ${y-8}l39 15 8-10-43-18Z`:`M${x-15} ${y-8}l31-28 10 6-35 34Z`,"#916c50","#3b3025",3)
     +(s.spare?plate([x-54,y],s.spare):"");
   const crank=(p,flip)=>`<g id="v_rt-${flip?"minus":"plus"}" transform="translate(${p.join(" ")})">${P("M-31 23l8-18h41l14 19Z","url(#rt-timber)","#393129",2.6)}${P(flip?"M-9 8l-22-21 4-9 29 22Z":"M6 7l23-21-3-8-29 21Z","url(#rt-brass)","#534335",3)}${E(0,8,12,6,"#574331","#2b2623",1.8)}</g>`;
   const sockets=P("M202 572l32-24h129l29 24-17 37H220Z","url(#rt-timber)","#342820",4)+P("M225 605h22v39h-24Zm122 0h22v38h-17Z","#564032","#2d2724",3);
   const trayBench=P("M495 611h340l25 26H475Z","url(#rt-timber)","#3b2d23",4)+P("M481 637h371v19H481Z","url(#rt-timber)","#322620",3)+
      P("M496 654h22l-4 33h-18Zm313 0h23v33h-21Z","#5b4432","#302721",3);
   return sockets+trayBench+crank(hardware.minus,true)+crank(hardware.plus,false)+`<g id="v_rt-catch">${lever}</g>`+trays
      +`<g id="v_rt-lane" transform="translate(${hardware.mouth.join(" ")})" data-rt-walk-edge="">
        ${P("M-61-10h123l-4 20H-58Z","#4c4439","#7a6a53",2.4)}
        ${P("M-46-6h92m-89 11h86","none","#322924",1.5)}
        ${[-45,-18,18,45].map(x=>E(x,1,2.5,2.05,"#9d8769","#422f26",.8)).join("")}</g>`
      +`<g id="v_rt-native" transform="translate(${hardware.native.join(" ")})">${P("M-43 20l12-42h62l15 42Z","#41382e","#6d5b4a",2.1)}${P("M-17 10l11-6H9l-12 6Zm9-9L2-5h15l-11 6Z","#c9ab79")}</g>`;
 }
 function scene(e,s,q="high",{door="",hot=""}={}){
   const rim=T.radius+.105,scope=q==="low"?0:q==="medium"?1:2;
   const centre=iso(0,0),a=T.pose(s);
   const plinth=P("M90 72H1190V471H90Z","url(#rt-wall)")+
      (scope?P("M90 72H1190V471H90Z","url(#rt-plaster)","none",1,'opacity=".49" style="mix-blend-mode:soft-light"'):"")+
      P("M90 421h1100l90 299H0Z","url(#rt-floor)")+
      P("M90 145h1100m-1085 56h1067m-1083 169h1100","none","#342d29",scope?4:2);
   const stones=Array.from({length:scope===2?46:scope?24:12},(_,i)=>{
     const z=-3.68+i*17%97*.068,x=-2.74+i*27%127*.045,l=.14+i%4*.07;
     if(Math.hypot(x,z)<rim+.025)return "";
     return P(path([iso(x,z),iso(x+l,z),iso(x+l,z+.17),iso(x,z+.17)]),i%4?"#48433a":"#5c5143","#36322d",.8,'opacity=".62"');
   }).join("");
   const ring=P(ringPath(rim),"url(#rt-pit)","#776958",5)+P(ringPath(rim-.12),"none","#4a4139",3.2);
   const hub=P(ringPath(S.hub+.025,.021),"#45403a","#85745a",4)+E(...centre,23,8,"#3f3630","#9d8566",2.7);
   const beams=P("M89 110h1101v13H89Zm17 19h1067v6H106Z","#47382d","#3b3029",1.8)+P("M390 73v90m314-90v48","none","#896e51",3.2);
   const lamp=(x,y)=>P(`M${x} 83V${y-22}m-19 12 7-12h24l9 12 8 16h-58Z`,"url(#rt-brass)","#312721",3.1)+E(x,y+6,29,5.4,"#bb8953","#483629",1.35)+E(x,y+6,14,3.8,"#e6bd83");
   const tongue=P(path([iso(S.throat.x0,S.throat.z0),iso(S.throat.x1,S.throat.z0),iso(S.throat.x1,S.throat.z1),iso(S.throat.x0,S.throat.z1)]),
      s.docked?"url(#rt-timber)":"#1b181a","#544d41",3.3);

   return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-door-wall="90,72,1190,525">${svgDefs(q)}
      <g id="layer-back">${plinth}${beams}${lamp(526,169)}${stones}${ring}${socketArt(e,q)}${tongue}${hub}${deck(a,q,s.docked)}${door}${record(e,q)}</g>
      <g id="layer-front">${galleryProps(e,s,q)}</g><g id="hotspots">${hot}</g></svg>`;
 }
 function alcove(s,q,{door="",hot=""}={}){
  const grain=q==="low"?"":P("M143 74h989v453H143Z","url(#rt-plaster)","none",1,'opacity=".61" style="mix-blend-mode:soft-light"');
  return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-door-wall="143,74,1132,527">${svgDefs(q)}
   <g id="layer-back">
    ${P("M0 0H1280V720H0Z","#2c2929")}${P("M143 74h989v453H143Z","url(#rt-wall)")}${grain}
    ${P("M143 527h989l148 193H0Z","url(#rt-floor)")}
    ${P("M143 515h989m-744 12-74 193m358-193 12 193m222-193 110 193M98 586h1101M53 646h1177","none","#272523",4)}
    ${P("M443 122v318m313-318v318m-313-122h313","none","#4c3f37",14)}
    ${P("M443 123v315m311-315v316","none","#9b7956",2,'opacity=".44"')}
    ${P("M812 35v78m-17 0h34l15 27h-64Z","#766245","#392b25",4)}${E(812,139,27,5,"#d5a76c")}
    ${door}</g>
   <g id="layer-front">
    ${E(670,625,389,37,"#252123")}
    ${P("M450 445h467l60 77H393Z","url(#rt-timber)","#352a24",5)}
    ${P("M398 521h575v29H398Z","#624a35","#372d25",4)}
    ${P("M423 550h39l-20 86h-29Zm486 0h38l8 89h-30Z","url(#rt-timber)","#332820",4)}
    ${P("M585 518l42-62 179 5 63 63Z","#48413b","#312925",4)}
    ${P("M641 486h119l36-16m-155 16-19 16m18-20h112","none","#9b7b56",2.6)}
    ${s.proof?"":`<g id="v_rt-note">${P("M665 477l76-6 35 30-102 7Z","#c3ab82","#775c40",2.3)}${P("M675 484l52-4m-48 8 61-5m-53 10 43-4","none","#715945",1.6)}${E(754,495,7.1,4.5,"#7e3e32")}</g>`}
   <g id="v_rt-native" transform="translate(1060 612)">${P("M-43 20l12-42h62l15 42Z","#41382e","#6d5b4a",2.1)}${P("M-17 10l11-6H9l-12 6Zm9-9L2-5h15l-11 6Z","#c9ab79")}</g>
   </g><g id="hotspots">${hot}</g></svg>`;
 }
 return Object.freeze({iso,to,scene,deck,alcove,hardware});
})(typeof module==="object"&&module.exports?require("../src/engine/ReceivingTurntable"):ReceivingTurntable,
   typeof module==="object"&&module.exports?require("../src/engine/ReceivingTurntableSpace"):ReceivingTurntableSpace);
if(typeof module==="object"&&module.exports)module.exports=ReceivingTurntableArt;

"use strict";
const ThirdFootfallArt=(F=>{
 const R=(x,y,w,h,f,s="none",v=1,m="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${v}" ${m}/>`;
 const P=(d,f,s="none",v=1,m="")=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${v}" stroke-linecap="round" stroke-linejoin="round" ${m}/>`;
 const E=(x,y,a,b,f,m="")=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${m}/>`;
 const G=(id,a,m="")=>`<g id="v-tf-${id}" ${m}>${a}</g>`;
 const bronze="url(#tf-bronze)",iron="url(#tf-iron)",wood="url(#tf-wood)";
 const wall=[72,57,1208,526],back=[116,185,160,341],far=[978,190,173,336],entryFrame=[986,194,160,341];
 const anchor=(x,y)=>E(x,y,4,4,"#342f28")+P(`M${x-2} ${y+1}l4-2`,"none","#b4a386",.9);
 function door(id,[x,y,w,h],to,passive,open=true){
   const cut="tf-cut-"+id;
   return G(id,`<clipPath id="${cut}">${R(x+10,y+10,w-20,h-10,"white")}</clipPath>`+
     R(x,y,w,h,"#6b6253","#292722",5)+R(x+8,y+8,w-16,h-8,"#222623","#8d7e63",2)+
     (open&&!passive?DoorwayView.slot(to,{x:x+10,y:y+10,width:w-20,height:h-10},{cut}):"")+
     (open?"":R(x+13,y+13,w-26,h-13,iron,"#282722",3)+
       Array.from({length:9},(_,i)=>P(`M${x+14} ${y+35+i*33}h${w-28}`,"none","#443e34",2)).join("")+
       P(`M${x+16} ${y+h-10}h${w-32}`,"none","#786649",4))+
     P(`M${x-3} ${y+h}h${w+6}`,"none","#8b7960",2)+anchor(x+6,y+20)+anchor(x+w-6,y+20),`data-wall-frame="${[x,y,w,h]}"`);
 }
 const entry=hs=>({art:door("entry",entryFrame,F.room,false),hot:hs("tf-entry",...entryFrame,"Visit the wash arcade","v-tf-entry")});
 function shell(p,q){
   return R(0,0,1280,720,"#2b2b29")+R(72,57,1136,469,"#4e4d42","#2a2b28",2)+
     P("M72 526h1136l72 194H0Z","#453b32","#312c2a",3)+
     (q==="low"?"":P("M72 57h1136v469H72ZM72 526h1136l72 194H0Z","url(#tf-grain)","none",1,'opacity=".6" style="mix-blend-mode:soft-light"'))+
     Array.from({length:9},(_,i)=>{
       const y=125+i*44;
       return P(`M76 ${y}h1128`,"none","#33332e",1.45)+
         Array.from({length:5},(_,j)=>P(`M${223+j*196+(i%2)*41} ${y}v44`,"none","#39372d",2)).join("");
     }).join("")+
     P("M74 524h1132M43 572h1191M24 634h1232M308 526 232 720m237-194-46 194m252-194 18 194m152-194 62 194","none","#302b26",2.2)+
     FixtureLight.hang("tf-main",p?738:552,130,{wide:.98,roof:58,enamel:"#534c41",spill:[p?738:552,355,237]});
 }
 function sole(x,y,shape,left,pigment,cut,scale){
   const foot=shape==="missing"?"M-7-13q0-7 9-6l1 6h5l3 6-2 9-3 6v14H-5l-2-12 2-8Z":
     "M-8-13q0-8 9-7t10 12l-2 10-3 8v12H-5l-2-12 2-8Z";
   const defect=shape==="cracked"?P("M-5-12l8 3-7 3 9 5","none",cut,2.2):
     shape==="scalloped"?P("M-6-11q8 13 11-5","none",cut,2.7):P("M-2-8h8","none",cut,2);
   return `<g transform="translate(${x} ${y}) scale(${left?-scale:scale} ${scale})">${P(foot,pigment,cut,1)}${defect}${P("M-4 10h10m-9 4h8","none",cut,.8)}</g>`;
 }
 function sequence(track,trackStyle,x,y,w,h){
   const {start,gap,shape}=track,wide=gap==="wide",spacing=wide?[12,43,81]:[12,57,81],pigment=trackStyle==="wet"?"#8a4c39":trackStyle==="lit"?"#a89874":trackStyle==="paper"?"#523b2d":"#493d32";
   const cut=trackStyle==="wet"?"#51342d":trackStyle==="lit"?"#4d4c3c":trackStyle==="paper"?"#d2ad78":"#514338";
   return [0,1,2].map((i)=>{
     const left=(start==="L")!==Boolean(i%2),X=x+(left?-.15:.15)*w,Y=y+h*(1-spacing[i]/100);
     return sole(X,Y,shape,left,pigment,cut,trackStyle==="paper"?.54:.73+(2-i)*.05);
   }).join("");
 }
 function table(t,q){
   const recovered=t.s.rubbing,printed=t.s.printed;
   const local=(t.s.angle-t.e.turn)*90;
   const drift=P("M345 403h496l50 79H305Z",wood,"#2d251e",4)+
     (q==="low"?"":P("M345 405h495l49 75H307Z","url(#tf-grain)","none",1,'opacity=".35" style="mix-blend-mode:soft-light"'))+
     R(305,482,587,23,wood,"#45382c",3)+
     P("M324 505h26l-6 62h-26Zm519 0h26l6 62h-26Z",iron,"#2f2b26",3)+
     P("M345 547h505","none","#4b4439",5)+
     P("M354 420h480m-491 22h510m-519 22h536","none","#563e2b",1.75)+
     anchor(337,493)+anchor(861,493);
   const controls=G("rub",P("M377 420l101-3 24 31-108 4Z",iron,"#3b382d",3)+
     P("M390 429l84-3m-77 10 83-4m-77 10 79-4","none","#8b7d5e",1.25)+
     (recovered?"":P("M398 419q22-11 80-10l14 33-89 2Z","#a79675","#5c4e3f",1.7)))+
     G("turn",E(795,433,47,23,bronze)+E(795,433,35,17,iron)+P("M774 433h35m-12-7 12 7-12 7","none","#c5aa79",2.4))+
     G("press",R(665,201,52,52,iron,"#4b3f30",2)+P("M690 247V218m0 6h31","none","#b59b72",6)+anchor(708,243));
   return drift+controls+
     R(542,216,104,174,iron,"#302c26",3)+P("M533 392h123l28 25H513Z",iron,"#3b3128",2)+
     R(525,259,152,143,bronze,"#40352a",3)+R(535,268,132,120,iron,"#494031",2)+
     (recovered?`<g transform="translate(601 328) rotate(${local})">`+
       P("M-55-51h95l14 13v89H-55Z",printed?"#cfaf7c":"#948260","#5c4d38",2.2)+
       P("M-43-43h27m-28 9h14","none","#66543b",1.7)+E(-45,42,4,4,"#5c4e39")+"</g>":"")+
     P("M536 281v-12h12m104 112v9h-12","none","#e5c28a",2.2)+P("M642 272h12l9 9","none","#c8a876",2)+E(556,370,4,4,"#b49a6f")+
     (printed?sequence(t.e.trueTrack,"paper",601,284,72,92):"");
 }
 function tracks(t){
   const style=t.s.washes?(t.s.lamp?"lit":"dim"):"wet";
   return t.e.paths.map((row,i)=>{
     const x=418+i*199;
     return G(F.steps[i],P(`M${x-65} 554h130l19 136h-168Z`,
       "#3b3731","#544b3e",1.35)+
       P(`M${x-63} 565h126m-134 42h142m-149 43h154`,"none","#524737",1.35)+
       sequence(row,style,x,561,118,116));
   }).join("");
 }
 function grime(t,q){
   const count=q==="low"?12:q==="medium"?31:58;
   let spill=E(891,626,55,15,"#2d2725",'opacity=".4"');
   for(let i=0;i<count;i++){
     const x=282+(i*97%637),y=523+(i*71%150);
     if(x>347&&x<889&&y>554)continue;
     const r=1.2+(i%6)*.7;
     spill+=E(x,y,r,r*.45,t.s.washes?"#666153":i%3?"#79503c":"#4e342a",`opacity="${i%3?.55:.72}"`);
   }
   return spill+P("M858 665q46-9 94-14m-104 17 113-15","none",t.s.washes?"#6d6654":"#815844",1.4,'opacity=".52"');
 }
 const lamp=t=>G("lamp",R(906,272,43,75,iron,"#272925",3)+
   P("M932 296h-17l-21 19-13 13","none","#2d2c24",9)+P("M932 296h-17l-21 19-13 13","none","#7e7458",3)+
   P("M882 321l20 12-13 21-23-6Z",iron,"#302e25",2)+
   E(877,344,11,5,t.s.lamp?"#e0d3a9":"#695c48",'transform="rotate(-30 877 344)"')+anchor(916,282)+anchor(940,334));
 function ward(t,q){
   const hook=(x,y)=>P(`M${x} ${y}v19q0 10 7 10t8-7`,"none","#342f27",5)+
     P(`M${x-1} ${y-3}v22q0 7 6 7t7-6`,"none","#ac8b62",1.65)+anchor(x,y-5);
   const silhouettes=[rep("M524 324q12-24 31-27l63 16 18 60-14 41h-79l-5-36-14 11-12-16Z"),
     rep("M657 338l11-9 24 3 8 24-1 65-34 12-10-21Z"),rep("M784 334q14-26 38-22l53 19 15 62-13 68-22 1-10-38-26 31-27-2-6-60Z")];
   function rep(d){return P(d,"#48483d","#34352e",2.2)+
     (q==="low"?"":P(d,"url(#tf-grain)","none",1,'opacity=".32" style="mix-blend-mode:soft-light"'));}
   return P("M496 201h461v309H496Z",iron,"#302b26",6)+P("M510 216h431v279H510Z","none","#85765d",1.5)+
     P("M530 484v-235m123 0v235m125 0v-235m133 0v235M512 309h426m-426 124h426","none","#766b56",3)+
     P("M505 282h437v20H505Z",wood,"#322e25",2)+
     [559,689,817,912].map(x=>hook(x,294)).join("")+silhouettes.join("")+
     P("M552 327q28 41 66 33m-75 27 15-26m108 26 24-4m111-11 14 46m11-73 37 14","none","#82775b",2,'opacity=".7"')+
     P("M903 322q6-24 15-9m-16 8 26 25-5 16-21-7Z","#a89269","#574a37",1.5)+
     P("M911 335l11 14m-11 2 9 4","none","#735c44",1)+
     E(815,631,105,10,"#352e29",'opacity=".45"')+
     P("M778 612l35-8 5-15 23 2 3 20 22 20-3 9h-81l-13-8Z","#614538","#3b312a",2)+
     P("M798 624l49-2m-7-13 6 9m-39 15 40 2","none","#806350",1.7)+
     P("M549 538h355l44 46H502Z",wood,"#3d3028",4)+R(512,588,421,16,wood,"#3b3027",2)+
     P("M525 603h20v45h-28Zm376 0h20l8 45h-28Z",iron,"#312a23",2)+
     G("read",P("M625 552l94-10 49 22-96 17Z","#ab9674","#5b4630",2)+
      P("M642 554l56-7m-45 13 68-10m-52 16 61-9","none","#6b5037",1.8))+
     (t.s.spoken?P("M811 321q7-17 27-17h49v9h-51q-10 1-11 8","none","#a79c7e",3):"");
 }
 function scene(t,hs,q,proof=false,passive=false){
   const defs=`<defs>
    <linearGradient id="tf-iron" x2="22%" y2="100%"><stop stop-color="#71715e"/><stop offset="1" stop-color="#414037"/></linearGradient>
    <linearGradient id="tf-bronze" x2="28%" y2="100%"><stop stop-color="#aa946b"/><stop offset="1" stop-color="#6a593e"/></linearGradient>
    <linearGradient id="tf-wood" x2="8%" y2="100%"><stop stop-color="#8a6949"/><stop offset="1" stop-color="#513a2e"/></linearGradient>
    <radialGradient id="tf-lampwash"><stop stop-color="#d7cfaf" stop-opacity=".48"/><stop offset="1" stop-color="#7d8b75" stop-opacity="0"/></radialGradient>
    ${q==="low"?"":`<pattern id="tf-grain" width="410" height="267" patternUnits="userSpaceOnUse"><image href="art/service-interiors/wet-stone-${q}.webp" width="410" height="267" preserveAspectRatio="none"/></pattern>`}
    </defs>`;
   const h=(id,x,y,w,d,l)=>hs("tf-"+id,x,y,w,d,l,"v-tf-"+id);
   let hot=h("return",...back,proof?"Walk back to the wash arcade":"Return to the workers’ shelter");
   if(proof&&!t.s.spoken)hot+=h("read",612,530,169,56,"Read the scrap beneath the peg rail");
   if(!proof){
     hot+=h("lamp",864,255,95,112,"Angle the wall lamp across the tiles");
     if(!t.s.rubbing)hot+=h("rub",363,397,148,62,"Lift a rubbing from the drain plate");
     if(t.s.rubbing&&!t.s.printed)hot+=h("turn",740,396,106,69,"Rotate the rubbing on its registration plate");
     hot+=h("press",651,192,81,74,t.s.printed?"Read the mounted rubbing":"Set the rubbing against both press studs");
     if(t.s.crossed)hot+=h("in",...far,"Walk beneath the raised wash shutter");
     for(const [i,id]of F.steps.entries())hot+=h(id,342+i*199,561,155,128,`Follow the ${["left","middle","right"][i]} trail`);
   }
   const extra=proof?ward(t,q):grime(t,q)+table(t,q)+door("in",far,F.ward,passive,t.s.crossed)+
      (t.s.lamp?E(693,610,458,126,"url(#tf-lampwash)",'pointer-events="none" style="mix-blend-mode:screen"'):"")+tracks(t)+lamp(t);
   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-third-footfall="${proof?"ward":"arcade"}" data-door-wall="${wall}">${defs}
     <g id="layer-back">${shell(proof,q)+door("return",back,proof?F.room:F.home,passive)}</g>
     <g id="layer-mid"><g id="tf-props">${extra}</g></g><g id="layer-front"></g><g id="hotspots">${passive?"":hot}</g></svg>`;
 }
 return {scene,entry};
})(ThirdFootfall);

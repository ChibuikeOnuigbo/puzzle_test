"use strict";
const QuietCircuitArt=(Q=>{
 const R=(x,y,w,h,f,s="none",v=1,a="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${v}" ${a}/>`;
 const P=(d,f,s="none",v=1,a="")=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${v}" stroke-linecap="round" stroke-linejoin="round" ${a}/>`;
 const E=(x,y,a,b,f,m="")=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${m}/>`;
 const G=(id,v,a="")=>`<g id="v-qc-${id}" ${a}>${v}</g>`;
 const metal="url(#qc-metal)",brass="url(#qc-brass)",wood="url(#qc-wood)",dark="#322f27",wall=[74,58,1206,533];
 const left=[115,181,158,352],right=[975,182,178,351];
 const markShape={fork:"M-17-10h34v7H2v6h15v7h-34Z",flat:"M-17-9h34V9h-34Z",bevel:"M-17-10H9l8 9v11h-34Z"};
 const mark=(id,x,y,size=1,colour="#c0a478",ink="#514535")=>`<g transform="translate(${x} ${y}) scale(${size})" data-qc-mark="${id}">${P(markShape[id],colour,ink,1.3)}</g>`;
 const bolt=(x,y)=>E(x,y,3.3,3.2,"#32332a")+P(`M${x-2} ${y+1}l4-2`,"none","#ab9870",.75);
 function aperture(id,[x,y,w,h],dest,passive,open=true){
  const clip="qc-view-"+id;
  return G(id,`<clipPath id="${clip}">${R(x+11,y+11,w-22,h-11,"white")}</clipPath>`+
   R(x,y,w,h,"#645c4f","#292822",6)+R(x+8,y+8,w-16,h-8,"#1d2320","#8a7e64",2)+
   (open&&!passive?DoorwayView.slot(dest,{x:x+11,y:y+11,width:w-22,height:h-11},{cut:clip}):"")+
   (open?"":R(x+11,y+11,w-22,h-11,metal,"#3a382d",2)+Array.from({length:9},(_,i)=>P(`M${x+15} ${y+33+i*33}h${w-30}`,"none","#494237",1.8)).join("")+
     P(`M${x+20} ${y+h-21}h${w-40}`,"none","#a2875f",4))+
   P(`M${x-3} ${y+h}h${w+6}`,"none","#998867",2)+bolt(x+6,y+18)+bolt(x+w-6,y+18),
   `data-wall-frame="${[x,y,w,h]}"`);
 }
 // Separate narrow floor opening between the spare CRT and the street sluice.
 function hatch(){
  return G("entry",P("M571 601h89l19 70H550Z","#171b18","#73664d",3)+
   P("M575 604h80l15 62H557Z","#292925","#4b4939",2)+
   P("M574 615h82m-87 12h89m-92 11h95m-99 12h103m-108 12h112","none","#918366",2.5)+
   P("M551 671h129m-117-5 14-62m75 0 13 63","none","#aa9170",1.25)+
   R(589,658,43,12,"#433b2e","#88704f",1.5)+P("M599 663h22","none","#c6a67c",1.2));
 }
 const marksBase=(t,z)=>{
   const x=384+z*110;
   return G("pin"+z,R(x-44,390,88,50,metal,"#423b30",2.1)+bolt(x-37,398)+bolt(x+37,432)+
     R(x-32,402,64,23,"#33392e","#73654a",1)+mark(t.e.slots[z],x,414,.84,t.s.pin===z?"#d7b77e":"#9b8a63")+
     (t.s.pin===z?P(`M${x-31} 449h62l-8 20h-45Z`,brass,dark,2):""));
 };
 function shell(room,q){
  const lux=room===Q.press?803:room===Q.bend?596:693;
  return R(0,0,1280,720,"#292a28")+R(74,58,1132,475,"#494b42","#292b26",3)+
   P("M74 533h1132l74 187H0Z","#3f3a32","#282a26",2.5)+
   (q==="low"?"":P("M74 58h1132v475H74ZM74 533h1132l74 187H0Z","url(#qc-stone)","none",1,'opacity=".57" style="mix-blend-mode:soft-light"'))+
   Array.from({length:9},(_,i)=>{
     const y=125+43*i;
     return P(`M76 ${y}h1128`,"none","#373730",1.6)+
       Array.from({length:5},(_,j)=>P(`M${190+j*201+(i%2)*47} ${y}v43`,"none","#3c3b32",1.4)).join("");
   }).join("")+
   P("M74 533h1132M51 578h1181M27 647h1225M305 533l-97 187m301-187-12 187m230-187 20 187m227-187 71 187","none","#2f2d26",2.3)+
   FixtureLight.hang("qc-practical",lux,144,{wide:.99,roof:58,enamel:room===Q.press?"#566357":"#5f5545",spill:[lux,420,274]});
 }
 function desk(){
  return E(625,616,249,22,"#211f1b",'opacity=".57"')+
   P("M405 422h416l50 78H367Z",wood,"#342c23",4)+P("M376 503h483v26H376Z",wood,"#332c24",4)+
   P("M391 530h32l-10 87h-26Zm423 0h23l19 87h-30Z",metal,"#262922",3)+
   P("M418 572h411","none","#4d4737",6)+P("M409 443h419m-438 21h453m-461 24h476","none","#654634",1.45)+bolt(411,514)+bolt(831,514);
 }
 function approach(t,q){
  const outlines=[525,637,749].map((x,i)=>
   `<g data-qc-route-seat="${i}">${P(`M${x-39} 341h78v53h-78Z`,"#908367","#5d5436",1.4)}${mark(t.e.slots[i],x,367,.72,"#716549","#504731")}</g>`).join("");
  const diagram=G("plan",P("M428 304h430l35 113-484 15Z","#a89a77","#473c2a",2.3)+P("M428 304h43l-18 24Z","#7f6f54","#5e503a",1.8)+
   P("M441 361h57l30-27H834l27 26m-398 42 48-10h311l27 15","none","#625b46",2)+outlines);
  const base=desk()+diagram+
   G("blind",P("M803 224h98v175h-98Z",metal,"#302e25",4)+
     R(813,238,78,134,"#413b2e","#7c6d50",2)+P("M815 369h73m-70-28h69m-63-94v90m50-90v90","none","#a08d69",1.6)+bolt(813,382)+bolt(891,383));
  if(t.at!=="blind")return base;
  const wheel=E(796,324,121,103,metal)+E(797,321,103,89,"#2c2a25")+
    E(797,321,85,73,"#48463a")+P("M714 322h165m-82-71v140m-60-21 117-101m-117-1 117 102","none","#8d7f62",4)+
    E(797,321,33,28,brass)+E(797,321,11,11,"#36302b")+mark(t.e.mark,799,394,1.32);
  return G("wheel",P("M437 224h530v219H437Z",wood,dark,4)+R(711,217,171,216,"#454335","#62553d",2)+wheel+
    P("M676 305h40m165 0h29m-212 87h200","none","#907650",4)+bolt(707,236)+bolt(893,236))+
    G("near",P("M392 550h170l21 26H367Z",brass,dark,2)+P("M415 564h96m-88-7-8 7 8 7","none","#cfb083",2.2));
 }
 function curtains(t,q){
  const shown=t.at==="cover";
  const cloth=shown?"M310 246H451l-24 164 18 113-126 11Z":"M310 246h166l-11 277-155 10Z";
  return G(shown?"return-cover":"cover",P("M301 235h186",metal,"#98775a",7)+
   [322,352,385,421,457].map(x=>E(x,242,5,5,"#847057")).join("")+
   P(cloth,"url(#qc-cloth)","#332f26",2)+
   (q==="low"?"":P(cloth,"url(#qc-linen)","none",1,'opacity=".58" style="mix-blend-mode:soft-light"'))+
   P("M322 258q26 72 11 183m31-184q-16 142 1 259m31-263q-23 143 1 263m27-246q-17 158 13 250","none","#a39271",2.3,'opacity=".6"')+
   P("M315 530l152-8","none","#5f4e40",2.8));
 }
 function rails(t,q){
   const base=E(664,594,319,39,"#26231d",'opacity=".48"')+
     P("M527 534h487l102 104H436Z",metal,"#312b22",4)+
     P("M548 543h455m-518 52h569m-596 23h623","none","#777052",3)+
     P("M549 525l-92 118m468-118 62 115m-221-117 17 120","none","#423b2e",8)+
     P("M546 531l-88 111m466-107 59 105m-220-113 16 115","none","#a49974",2.5)+
     P("M765 524l207 2m-204 5 204 2","none",t.s.balanced?"#c5ad7c":"#625441",3.2);
   const rack=R(318,368,353,125,wood,dark,4)+P("M318 484h353v19H318Z",brass,dark,2)+[0,1,2].map(i=>marksBase(t,i)).join("")+
     G("balance",R(699,339,63,133,metal,dark,3)+P("M728 373v56m0-39 21-12","none","#9e875e",7)+bolt(716,352)+bolt(746,454));
   const lure=G("distract",P("M855 354h65l9 125h-83Z",metal,dark,3)+
     P("M859 411h54m-29-38v61","none","#483f31",3)+E(883,t.lure?424:400,13,10,brass)+bolt(864,372)+bolt(910,465));
   const checkpoint=G("file",P("M783 251h135v83H783Z",wood,dark,3)+R(795,263,109,57,"#4e5645","#8e7b53",2)+
      P("M805 283h80m-75 15h87","none",t.s.recorded?"#b7b58a":"#776548",2)+bolt(792,256));
   return base+(t.at==="relay"?rack:curtains(t,q))+lure+(t.s.tag&&t.at==="relay"?checkpoint:"");
 }
 function found(t,q){
  const plaque=t.s.tag?"":G("tag",P("M583 450l83-9 32 29-82 15Z",brass,"#514238",2.5)+
    E(675,459,7,4,"#594c38")+
    `<text x="632" y="467" fill="#4a382b" text-anchor="middle" font-family="Georgia" font-size="11">${t.e.name}</text>`);
  return desk()+plaque+G("bay",P("M875 280h243v253H875Z",metal,dark,4)+
   P("M888 298h219v223H888Z","#2c3029","#7b6a50",2)+
   [914,949,984,1019,1054,1089].map(x=>P(`M${x} 300v219`,"none","#625545",5)).join("")+
   P("M893 342h213m-215 112h216","none","#908164",2.4))+
   (q==="low"?"":P("M423 484q135-24 255-6t179 7","none","#867052",1.5,'opacity=".7"'));
 }
 function actor(t,room,q){
   if(t.s.recorded||Q.positions[t.watch]!==room)return "";
   const same=Q.visible(t),sc=same?1:.61,x=same?1040:956,y=same?506:434;
   const legs=P("M-35-90l-34 59-24 42 24 8 36-31 19-58m48-19 43 60 34 31-16 12-47-23-33-50","#282923","#514237",5);
   const cage=P("M-62-168q64-31 114-1l17 83q-53 36-104 20Z","url(#qc-metal)","#272721",5)+
      P("M-54-155q52-24 103-2l5 68q-51 21-100 2Z","#64685a","#372e28",2)+
      P("M-42-136q42-23 88-3m-82 22q39-20 77-6m-73 22q38-18 71-6","none","#aa9573",2.5)+
      P("M-47-155l-49 57-13 47 11 12 23-36 44-38m71-35 45 41 18 39-17 15-17-43-38-37","#37392f","#564534",4)+
      E(1,-177,43,26,"#82765e")+P("M-29-187q24-17 56-3l11 26-15 14-42-2Z","#928169","#41392e",4)+
      E(-13,-172,6,3,t.aim?"#d5b36e":"#492c26")+E(14,-170,5,3,t.aim?"#d5b36e":"#492c26")+
      P("M-17-159q16-6 35 2","none","#2e2722",3.4)+P("M12-153q4 25-6 32m17-32 q6 22 2 37","none","#934e39",1.45);
   return G("aim",`<g transform="translate(${x} ${y}) scale(${sc})">${E(0,17,97,19,"#22221d",'opacity=".67"')}${legs+cage}
    ${q==="low"?"":P("M9-124l-1 16m-65 80-16 14m126-113-17-11","none","#a97959",1.2)}</g>`);
 }
 function scene(t,hs,q,room,passive=false){
   const defs=`<defs>
    <linearGradient id="qc-metal" x2="20%" y2="100%"><stop stop-color="#707264"/><stop offset=".57" stop-color="#4b4b3d"/><stop offset="1" stop-color="#3c3b31"/></linearGradient>
    <linearGradient id="qc-brass" x2="45%" y2="100%"><stop stop-color="#ad956d"/><stop offset="1" stop-color="#68543d"/></linearGradient>
    <linearGradient id="qc-wood" x2="22%" y2="100%"><stop stop-color="#8a6948"/><stop offset="1" stop-color="#4d3b2c"/></linearGradient>
    <linearGradient id="qc-lampbeam" x1="0" y1="100%" x2="60%" y2="10%"><stop stop-color="#e7ca88" stop-opacity=".13"/><stop offset=".72" stop-color="#eed596" stop-opacity=".13"/><stop offset="1" stop-color="#edc989" stop-opacity=".05"/></linearGradient>
    <linearGradient id="qc-cloth"><stop stop-color="#504036"/><stop offset=".5" stop-color="#7c6f52"/><stop offset="1" stop-color="#483c32"/></linearGradient>
    ${q==="low"?"":`<pattern id="qc-stone" width="381" height="251" patternUnits="userSpaceOnUse"><image href="art/service-interiors/wet-stone-${q}.webp" width="381" height="251" preserveAspectRatio="none"/></pattern>
      <pattern id="qc-linen" width="171" height="119" patternUnits="userSpaceOnUse"><image href="art/bath-furnishings/linen-${q}.webp" width="171" height="119"/></pattern>`}
    </defs>`;
   const h=(id,x,y,w,d,l)=>hs("qc-"+id,x,y,w,d,l,"v-qc-"+id);
   let background=shell(room,q),work="",hot="";
   if(room===Q.throat){
    background+=aperture("out",left,Q.home,passive)+aperture("bend",right,Q.bend,passive);
    work=approach(t,q);
    hot=h("out",...left,"Return to the office recorder")+h("bend",...right,"Take the service bend");
    if(t.at==="blind")hot+=h("wheel",697,216,241,230,"Look at the stained axle")+
     h("near",365,535,219,67,"Step back to the plan");
    else hot+=h("blind",786,204,131,203,"Step around the shield to the axle")+
      h("plan",402,287,482,143,"Examine the rail plan");
   }else if(room===Q.bend){
    background+=aperture("back",left,Q.throat,passive)+aperture("press",right,Q.press,passive,t.s.balanced);
    work=rails(t,q);
    hot=h("back",...left,"Return through the service throat");
    if(t.at==="cover")hot+=h("return-cover",299,239,173,302,"Leave the curtain");
    else{
     if(t.at==="bend")hot+=h("relay",506,533,317,84,"Follow the rail to the brake bench");
     if(t.at==="relay"&&!t.s.balanced){
      for(const [i,m]of t.e.slots.entries())hot+=h("pin"+i,333+i*110,379,101,75,"Place the counterweight in the "+m+" seat");
      hot+=h("balance",686,327,89,155,"Try the weighted rail lever");
     }
     hot+=h("distract",833,340,104,156,"Send the decoy bell down the pipe");
     if(t.at==="bend")hot+=h("cover",295,241,182,300,"Hide behind the maintenance curtain");
     if(t.at==="relay")hot+=h("leave-relay",284,500,87,96,"Return round the bend");
     if(t.s.tag&&!t.s.recorded&&t.at==="relay")hot+=h("file",773,242,154,101,"Seat the brass witness tag on the warded filing plate");
     if(t.s.balanced&&t.at==="relay")hot+=h("press",...right,"Cross to the press table");
    }
   }else{
    background+=aperture("back-relay",left,Q.bend,passive);work=found(t,q);
    hot=h("back-relay",...left,"Retreat to the brake bench");
    if(!t.s.tag)hot+=h("tag",570,429,155,63,"Recover the original brass witness tag");
   }
   if(!passive){
     work+=G("world",P("M145 581h102l12 10-11 24H134Z",metal,dark,2)+
       P("M162 599h62m-8-7 8 7-8 7","none","#c4ad81",2.6));
     hot+=h("world",124,565,146,60,"Walk this passage in first person");
   }
   const out=actor(t,room,q);
   if(Q.visible(t))hot+=h("aim",948,299,188,224,t.aim?"Lower the lamp":"Hold the safety lamp on the keeper");
   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-quiet-circuit="${room}" data-door-wall="${wall}">${defs}
    <g id="layer-back">${background}</g><g id="layer-mid"><g id="qc-props">${work}</g><g id="qc-keeper">${passive?"":out}</g></g>
    <g id="layer-front">${t.aim&&!passive?P("M823 720l135-420 179 37-291 383Z","url(#qc-lampbeam)","none",1,'pointer-events="none" style="mix-blend-mode:screen"'):""}</g><g id="hotspots">${passive?"":hot}</g></svg>`;
 }
 return {scene,hatch};
})(QuietCircuit);

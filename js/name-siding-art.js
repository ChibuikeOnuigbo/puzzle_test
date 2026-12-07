/* Hand-built fixtures for the disused carrier works. */
"use strict";
const NameSidingArt=((M)=>{
 const P=(d,f,s="none",w=1,o=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" opacity="${o}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const R=(x,y,w,h,f,s="none",sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
 const E=(x,y,a,b,f)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
 const txt=(x,y,t,s=13,c="#ddc59b")=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${s}" font-family="Georgia,serif">${t}</text>`;
 const hole={x:143,y:207,width:155,height:287},next={x:980,y:195,width:163,height:299};
 const names=["Wall","Window","Aisle"];
 const sigils={
  latch:"M9 23h19v14H9Zm6 0v-6q4-9 10-1v7m-5 5v5",
  lamp:"M10 23h19l-4-9H15Zm9 1v12m-6 2h12",
  reed:"M18 39V12m0 13 10-9m-10 15-9-7m9 12 10-6",
  eye:"M7 26q13-17 28 0-15 16-28 0Zm14-4a4 4 0 1 0 0 8 4 4 0 1 0 0-8",
  cup:"M11 20h16v8q-2 10-8 11-7-2-8-11Zm16 1h4q7 6-4 10m-16 8h17",
  hook:"M21 13v14q1 10 8 9 6-2 4-8M21 23l-9 0v5"
 };
 const mark=(key,x=0,y=0,scale=1,c="#d5bc8c")=>`<g transform="translate(${x} ${y}) scale(${scale})" data-name-sigil="${key}">${P(sigils[key],"none",c,2.6)}</g>`;
 const sketched=key=>`<svg viewBox="4 7 36 38" aria-hidden="true" focusable="false">${mark(key)}</svg>`;
 const defs=q=>`<defs>
  <linearGradient id="names-wall" x2="5%" y2="100%"><stop stop-color="#534e46"/><stop offset=".67" stop-color="#383e37"/><stop offset="1" stop-color="#252a26"/></linearGradient>
  <linearGradient id="names-floor" x2="8%" y2="100%"><stop stop-color="#534638"/><stop offset="1" stop-color="#25221e"/></linearGradient>
  <linearGradient id="names-iron" x2="64%" y2="100%"><stop stop-color="#a49c75"/><stop offset=".27" stop-color="#5a665a"/><stop offset=".63" stop-color="#343833"/><stop offset="1" stop-color="#262621"/></linearGradient>
  <linearGradient id="names-paper" x2="12%" y2="100%"><stop stop-color="#d1b58a"/><stop offset=".67" stop-color="#a98c63"/><stop offset="1" stop-color="#7b614a"/></linearGradient>
  <radialGradient id="names-cut" cx=".55" cy=".57" r=".7"><stop offset=".45" stop-opacity="0"/><stop offset="1" stop-color="#070a0b" stop-opacity=".49"/></radialGradient>
  ${q==="low"?"":`<pattern id="names-stone" width="513" height="284" patternUnits="userSpaceOnUse"><image href="art/service-interiors/plaster-${q}.webp" width="513" height="284"/></pattern>
    <pattern id="names-oak" width="395" height="135" patternUnits="userSpaceOnUse"><image href="art/service-interiors/wood-${q}.webp" width="395" height="135"/></pattern>`}
 </defs>`;
 const world=(room,q)=>`
   ${R(0,0,1280,720,"#292724")}
   ${P("M0 0h1280L1190 94H90Z","#343530")}
   ${R(90,94,1100,400,"url(#names-wall)")}
   ${q==="low"?"":`<rect x="90" y="94" width="1100" height="400" fill="url(#names-stone)" opacity=".53" style="mix-blend-mode:soft-light"/>`}
   ${P("M90 492h1100L1280 720H0Z","url(#names-floor)","#242622",3)}
   ${P("M92 484h1096M99 135h1084M51 592h1175m-1197 49h1223M138 718l190-223m63 223 92-223m114 223 15-223m246 223-76-223m286 223-132-223","none","#31302a",4)}
   ${P("M116 481V112h31v369m983 0V112h32v369","none","#343730",5,.76)}
   ${FixtureLight.hang("names-"+room,629,152,{wide:.89,roof:86,enamel:"#777a5d",spill:[632,441,251]})}`;
 const opening=(id,b,to)=>`<g data-wall-frame="${b.x-11},${b.y-11},${b.width+22},${b.height+11}">
     ${RoomArt.door(id,b,{ajar:true,receiving:to,color:"#4e5b50"})}</g>`;
 const measure=[455,644,830];
 const paper=(x,y,w,h,stamp=0)=>P(`M${x} ${y}l${w-10} -2 10 13v${h-17}l-8 6-${w-2} -2Z`,"url(#names-paper)","#624d3e",2.4)+
    P(`M${x+10} ${y+10}h${w-28}m-${w-28} ${h-21}h${w-17}`,"none",stamp?"#9e5c49":"#887451",1.15);
 function hall(t,q,mount){
   let a=FurnitureArt.table("siding-breaks",{x:364,y:430,w:559,depth:44,splay:15,floor:589,style:"workshop",material:"oak"})+
     R(363,176,560,210,"#292c26","#6f654d",7)+R(378,191,528,184,"#464739","#7d7461",2);
   for(let i=0;i<3;i++){
      const x=measure[i],label=names[i],who=t.e.stools[i];
      a+=P(`M${x-47} 421h91l10 27h-110Z`,"#5b4c36","#302820",3);
      mount("seat"+i,x-75,202,150,162,label+" stool, "+who,`<g data-siding-stool="${label}" data-siding-person="${who}">${paper(x-59,225,119,122,i===2?1:0)}
       ${txt(x,253,label.toUpperCase(),13,"#76543b")}${P(`M${x-40} 264h80`,"none","#7e6c50",1.24)}
       ${txt(x,309,who,35,"#514036")}${E(x-45,233,2.8,2.3,"#745b44")}${E(x+43,234,2.8,2.3,"#745b44")}</g>`);
   }
   a+=P("M378 609q51-25 174-19l35 12 99-7 76 20-95 13-33-8-93 11-118-6Z","#272221","none",1,.76);
   return a;
 }
 function depot(t,q,mount){
   let a=P("M341 208h582v179H341Z","#242822","#897e66",4)+
    P("M350 218h564v158H350Z","#4a4a3b","#655a47",2)+
    FurnitureArt.table("name-station",{x:345,y:441,w:594,depth:55,splay:18,floor:615,style:"workshop",material:"oak"});
   a+=P("M396 432h453l28 38H375Z","url(#names-iron)","#292d26",5)+P("M401 446h446m-430 13h420","none","#9c8760",2);
   if(q!=="low")a+=P("M384 483h487v13H384Z","url(#names-oak)","none",1,.5);
   for(let i=0;i<6;i++){
     const x=395+i*94,{person,glyph}=t.e.cues[i],recorded=!!(t.s.brass&(1<<i));
     mount("shoe"+i,x-38,233,79,125,`Brass shoe: ${glyph}, ${person}`,`<g data-siding-brass="${i}" data-siding-glyph="${glyph}" data-siding-person="${person}">
       ${P(`M${x-34} 253q0-17 34-18 32 1 34 17v81q-33 12-68-2Z`,recorded?"#98875e":"#726447","#2d2921",2.8)}
       ${P(`M${x-28} 252q24-21 52-5m-53 80 55 0`,"none","#c7ae7f",1.25,.75)}
       ${mark(glyph,x-21,252,1.02,"#e4cf9d")}${txt(x,321,person,15,"#221e19")}
       ${E(x-25,260,2,2.4,"#51422e")}${E(x+25,259,2,2.4,"#51422e")}</g>`);
   }
   mount("bench",366,409,512,91,"Work the brass siding table",`<g data-name-panel-image>${P("M499 429h261l31 48H466Z","#343c35","#97815e",3)}
    ${P("M498 452h103l27-13h121m-259 27h128l17-9h131m-120 0 31 12h79","none","#b0a180",3)}
    ${E(522,445,12,5,"#a38b5e")}${E(705,469,8,3,"#936d45")}</g>`);
   return a;
 }
 function office(t,q,mount){
   let a=FurnitureArt.table("siding-receipt",{x:387,y:437,w:536,depth:43,splay:18,floor:592,style:"workshop",material:"oak"})+
     R(472,189,367,196,"#383b32","#6f654d",7)+R(488,205,334,163,"#222a27","#4a5347",2)+
     `${P("M508 286h125l33-26h112m-113 0 23 21h91m-149 5 49 39h99","none","#947c57",3.1)}
       ${[0,1,2].map((i)=>E(763,261+i*30,11,4,"#b69a64")).join("")}
       ${P("M436 417h351l51 58H412Z","url(#names-iron)","#332e26",4)}`;
   mount("send",507,408,227,105,t.s.filed?"Read the separated names":"Set the original carrier in the press",
    `<g data-name-outbox="${t.s.filed?"filed":t.s.carried?"ready":"empty"}">
     ${P("M544 425h138l15 39H529Z","#655d4a","#2c2b23",3)}
     ${[0,1,2].map(i=>P(`M${555+i*41} 447h23`,"none","#a89063",3)).join("")}
     ${t.s.carried?paper(545,435,132,40,1):""}
     ${t.s.filed?txt(610,457,"THREE NAMES",14,"#62452f"):""}</g>`);
   return a;
 }
 function scene(room,t,hs,q,preview=false){
    let props="",spots="";
    const mount=(id,x,y,w,h,label,art)=>{
       props+=`<g id="v-ns-${id}">${art}</g>`;
       if(!preview)spots+=hs("ns-"+id,x,y,w,h,label,"v-ns-"+id);
    };
    const back=room==="namegallery"?"nightroster":room==="namedepot"?"namegallery":"namedepot";
    const toward=room==="namegallery"?"namedepot":room==="namedepot"?"nameoffice":"";
    const draw=room==="namegallery"?hall:room==="namedepot"?depot:office,make=draw(t,q,mount);
    if(room==="namegallery"){
      mount("guide",463,470,334,65,"Read the route from the three stools to the press",`<g data-name-guide="Wall,Aisle,Window">
        ${paper(474,476,310,46)}
        ${txt(624,504,"WALL  →  AISLE  →  WINDOW",16,"#513e2f")}</g>`);
    }
    if(!preview)mount("world",1003,558,172,99,"Walk the Carrier Works in first person",`<g data-name-native-stair>
      ${P("M1050 558h93l32 61h-153Z","url(#names-iron)","#2d3029",3)}${P("M1051 573h97m-109 13h117m-126 14h136","none","#988766",2.3)}
      ${P("M1025 617h148v8h-148Z","#332b25")}</g>`);
    if(!preview&&room==="nameoffice"){
      props+=SecondShadowRoom.homeArt();spots+=SecondShadowRoom.homeSpot(hs);
    }
    const doors=preview?"":opening("ns-back",hole,back)+(toward?opening("ns-next",next,toward):"");
    const handles=preview?"":RoomArt.doorHit(hs,"ns-back",hole,back==="nightroster"?"Return to the Night Roster":"Go back")+
       (toward?RoomArt.doorHit(hs,"ns-next",next,toward==="nameoffice"?"Walk through to the press":"Walk through to the siding table"):"");
    return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-name-room="${room}" data-door-wall="90,94,1190,494">${defs(q)}
     <g id="layer-back">${world(room,q)}</g>
     <g id="layer-mid"><g id="names-props">${make+props}</g>${doors}</g>
     <g id="layer-front"><rect width="1280" height="720" fill="url(#names-cut)" pointer-events="none"/></g>
     <g id="hotspots">${spots+handles}</g></svg>`;
 }
 return {scene,sketched};
})(NameSiding);

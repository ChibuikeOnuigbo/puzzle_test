/* Fitted scene and actual cast patterns. The marks read as scars in the
 * metal, not buttons or a separate answer entry panel. */
"use strict";
const UnfiredPlateArt=(M=>{
 const bounds=[75,81,1210,531],copper="#b18d64", shadow="#29231f";
 const R=(x,y,w,h,f,s="none",a=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${a}"/>`;
 const P=(d,f="none",s="none",w=1,o=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" opacity="${o}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const E=(x,y,rx,ry,f,o=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" opacity="${o}"/>`;
 const mark=(kind,x,y,s=1,c=copper)=>{
   const d=["M0-8a8 8 0 1 0 .01 0Z","M-7 -8v9q0 7 7 7t7-7v-9m-14 3h14","M-8 -5h16v10h-16Zm4 5h8","M-7 -7H7V7H-7Z"][kind];
   return `<g transform="translate(${x} ${y}) scale(${s})">${P(d,"none","#302621",4.5)}${P(d,"none",c,2.45)}</g>`;
 };
 const floorEntry=hs=>{
   const x=187,y=573,w=210,h=63;
   return {art:FloorHatchArt.draw({id:"unfired-entry",x,y,w,h,label:"",kind:"stair",rail:true,tone:"iron"}),hit:hs("unfired-entry",x-13,y-10,w+26,h+20,"Descend the open scullery hatch","v_unfired-entry")};
 };
 function door(id,dest,x,y,w){
   const floor=bounds[3],h=floor-y;
   return `<g data-wall-frame="${[x-11,y-11,w+22,h+11].join(",")}">${RoomArt.threshold(id,{x,y,width:w,height:h},
     {arch:false,leaf:false,open:true,receiving:dest,stone:"#65594c"})}</g>`;
 }
 function bowl(idx,turn,x,y,scale,q,modelTilt){
   const shade=["#99815e","#8f917f","#5d6559"][idx],rim=["#b59d76","#b8ad91","#879c85"][idx];
   const offsets=M.marks.map(([a,b])=>[a*75,b*52]);
   const shape=M.marks.map((_,i)=>[i,M.foot(idx,turn,i)]);
   return `<g transform="translate(${x} ${y}) scale(${scale}) rotate(${modelTilt||0})" role="img" data-unfired-profile="${idx}"
    aria-label="${M.plateNames[idx]} trivet, ${shape.map(([i,k])=>M.axis[i]+": "+M.legNames[k]).join("; ")}">
    ${E(1,40,109,50,"#201c1b",.62)}
    ${E(0,10,102,67,"#39302a")}${E(0,0,99,67,shade)}${E(0,-.6,89,60,rim,.88)}
    ${E(0,-.8,81,54,"url(#up-plate)")}${E(0,4,68,43,shade,.38)}
    ${P("M-91 -13q14-37 85-47 59-2 89 28m-151 67q42 33 125-5","none","#c9ad8a",1.7,.68)}
    ${q==="low"?"":`<g opacity=".38">${Array.from({length:q==="high"?23:10},(_,i)=>{
      const u=i*27%117-58,v=i*41%69-34;
      return Math.hypot(u/80,v/56)>.93?"":P(`M${u} ${v}l${i%5+3} ${i%5-2}`,"none",i%2?"#4a4539":"#d5bf92",.82);
    }).join("")}</g>`}
    ${P("M-58 42q7-11 19-11l10-16 6 2 7-15-4-4 9-8","none","#654b41",2.2,.7)}
    ${shape.map(([i,k])=>`<g data-unfired-foot="${i},${k}">${mark(k,...offsets[i],.95,"#dbc196")}</g>`).join("")}
    ${E(0,0,17,10,"#77664d",.89)}${P("M-6 4 0-8l6 12","none","#c6a877",2.1)}
   </g>`;
 }
 function pattern(e){
   return `<g data-unfired-rubbing role="img" aria-label="${e.pattern.map(([i,k])=>M.axis[i]+" bears a "+M.legNames[k]+" print").join(" and ")}">
     ${P("M398 179l397-4 37 244-452 13Z","#463932",shadow,7)}
     ${P("M427 198l346-6 28 203-389 12Z","url(#up-paper)","#835e4f",3)}
     ${E(601,303,129,85,"#a48a69",.86)}
     ${E(601,303,112,72,"#795f50",.63)}
     ${P("M596 235l6-16 7 16Z","#694936","none")}
     ${P("M464 269l39 12m171 80 48-12m-233 22 15-10m240-112-23 7","none","#775439",2.6,.61)}
     ${e.pattern.map(([i,k])=>`<g data-unfired-mark="${i},${k}">${mark(k,601+M.marks[i][0]*104,304+M.marks[i][1]*66,1.21,"#e2c08e")}</g>`).join("")}
     ${P("M435 209l20 2m295 0 15-2m-318 180 36 3","none","#ddd2b4",1.3,.66)}
   </g>`;
 }
 function lever(x,y,tilt=0){
   return `<g transform="translate(${x} ${y}) rotate(${tilt})">
     ${R(-36,-23,75,53,"url(#up-iron)","#302620",3)}
     ${P("M-25 18l29-38 26-11","none","#33261f",13)}
     ${P("M-25 16l29-36 25-10","none","#946d4e",5.2)}
     ${E(30,-31,12.7,8,"#827159",.93)}
     ${E(-29,22,3.2,2.5,"#c09465")}${E(31,22,3,2.5,"#9e7656")}
   </g>`;
 }
 function debris(q,moved) {
   const x=moved?324:329,y=moved?581:550;
   return `<g transform="translate(${x} ${y})" data-unfired-debris>
    ${E(24,12,74,17,"#251f1a",.62)+E(-10,14,46,12,"#817463",.25)}
    ${Array.from({length:q==="high"?21:q==="medium"?12:6},(_,i)=>{
      const px=(i*27)%119-23,py=(i*29)%23-4,k=3+(i*11)%9,shadow="#51473d";
      return P(`M${px} ${py}l${k} -${k*.48} ${k*.7} ${k*.57} -${k*.9} ${k*.5} -${k*.8} -${k*.08}z`,
        ["#756b58","#9f8c72","#6c6051","#887562"][i%4],shadow,.65)+P(`M${px} ${py}l${k} -${k*.48}`,"none","#b6a087",.53,.68);
    }).join("")}</g>`;
 }
 function linen(q,open,oiled=false) {
   const x=oiled?1060:1136,y=oiled?548:559,dy=open?-13:0;
   const ink=oiled?"#534138":"#726d58",dark=oiled?"#211d1e":"#423b30",glint=oiled?"#876559":"#ac987b";
   return `<g transform="translate(${x} ${y})" data-unfired-linen>
    ${E(2,15,63,15,"#211c1a",.74)}
    ${oiled?E(-8,12,39,11,"#362626",.78)+P("M-39 13q6-9 24-5l8 3 7-4 25 7","none","#8e5946",1.25,.42):
      P("M-36 9q-11-16 16-18l18 6 4 10-12 9-23-2Z","#918678","#514a3e",2)+P("M-13 16l17-17 16 14-9 6Z","#aa9e87","#615548",1.4)}
    <g transform="translate(${open?22:0} ${dy}) rotate(${open?-14:3})">
      ${P("M-49 5q7-14 24-12l43-10 16 2 16 17-13 12-32-2-19 7-22-3Z",ink,dark,2)
        +P("M-36 5l30-2 24-8 16 3m-18 5 21 4M-39 10l22 3 18-6","none",glint,1.45,.72)}
      ${q==="low"?"":Array.from({length:q==="high"?20:9},(_,i)=>P(`M${(i*13)%76-39} ${(i*43)%12-4}l2.3 ${i%3-1}`,"none",glint,.69,.44)).join("")}
    </g></g>`;
 }
 function dressing(room,hs,q,moved,preview){
   const bay=room===M.bay,rack=room===M.rack;
   const [x,y]=bay?[309,523]:rack?[1083,527]:[1004,535];
   const stains=rack?P("M1100 524q25-11 54-1t42 6-28 15l-76-4Z","#2e2820","none",1,.6):
     P(bay?"M303 529l12-15 21 2 23-27 31-4":"M1053 530l-17-7-9-22 23-11 3-22","none","#2d2929",2,.72);
   const art=`<g id="v_unfired-dressing" data-unfired-dressed="${moved}">${stains}
     ${bay?debris(q,moved):linen(q,moved,!rack)}</g>`;
   if(preview||moved)return {art,hit:""};
   const name=bay?"Brush the loose plaster aside":rack?"Lift the stained dishcloth":"Lift the oily press rag";
   return {art,hit:hs("unfired-dressing",x,y,bay?134:116,72,name,"v_unfired-dressing")};
 }
 function render(room,s,e,hs,q,preview=false,dressed=false){
   const low=q==="low";let doors="",art="",hit="",front="";
   const call=(id,x,y,w,h,label,draw)=>{
     art+=`<g id="v_unfired-${id}">${draw}</g>`;
     if(!preview)hit+=hs("unfired-"+id,x,y,w,h,label,"v_unfired-"+id);
   };
   const link=(r,x,y,w,text)=>{
     if(preview)return;
     const id="unfired-to-"+r;
     doors+=door(id,r,x,y,w);hit+=RoomArt.doorHit(hs,id,{x,y,width:w,height:bounds[3]-y},text);
   };
   if(room===M.bay){
     link(M.home,121,227,151,"Return to the Transfer Landing");
     link(M.rack,846,228,143,"Enter the ceramic store");
     link(M.press,1028,231,143,"Enter the old cold range");
     art+=pattern(e);
     art+=FurnitureArt.table("up-cast-stand",{x:376,y:450,w:435,depth:34,splay:12,floor:554,style:"workshop",material:"oak"});
     art+=P("M425 451l84-19 70 3 20 22-103 5Z","#85705b","#4d3c31",2)+P("M429 453l62-12 85 6","none","#af9c77",1.2,.61);
   }else if(room===M.rack){
     link(M.bay,127,226,154,"Return to the soot rubbing");
     art+=R(334,223,766,282,"#39332c",shadow,6)+R(344,237,745,257,"url(#up-iron)","#8c745a",2);
     const tilt=e.bias===0?0:e.bias<0?-11:11;
     // The plumb line beneath an original sloped crossbar records which
     // side of the rack sunk, even if the portable plate has been taken.
     art+=`<g data-unfired-lean="${e.bias}" role="img" aria-label="The old fixed balance leans ${tilt===0?"evenly":tilt<0?"down to the left":"down to the right"}">
       ${P("M649 205h181q13 0 13 14","none","#2f261e",7)}
       <g transform="translate(743 178) rotate(${tilt})">${R(-96,-16,192,32,"url(#up-paper)","#43362c",4)}
        ${P("M-78 0H78m-37-8v15M1-9v18m-41-8v15","none","#69503c",2)}${E(1,0,8,6,"#573b34")}</g>
       ${P("M744 155v47","none","#b3a284",1.4,.85)}
     </g>`;
     for(let i=0;i<3;i++){
       const x=459+245*i;
       const tray=E(x,431,111,19,"#281f1d",.74)+P(`M${x-108} 420h216l12 18h-242Z`,"#71604c","#483b34",2);
       art+=tray;
       if(s.plate===i&&!preview){art+=E(x,343,82,52,"#5c4f43",.51);continue;}
       if(preview)art+=bowl(i,0,x,360,.86,q,0);
       else call("take-"+i,x-105,275,210,149,"Take the "+M.plateNames[i]+" trivet",bowl(i,0,x,360,.86,q,0));
     }
     art+=P("M344 467h746","none","#a28362",4,.76);
   }else{
     link(M.bay,125,228,153,"Return to the original rubbing");
     const f=M.fit(e,s),tilt=f.tilt??e.bias,bubble=Math.max(-31,Math.min(31,tilt*124));
     art+=E(682,580,360,42,"#211b1b",.74);
     art+=P("M363 255h530l61 121-38 22H332l-28-25Z","url(#up-iron)",shadow,7)
       +P("M334 382h576v133H334Z","#4b423a",shadow,6)+R(343,501,33,64,"#48412f",shadow,4)+R(867,501,31,64,"#443b32",shadow,4)
       +P("M355 401h533v78H355Z","#5b5145","#302721",3)+P("M360 404h524m-510 62h498","none","#9e8970",2,.54);
     art+=R(403,440,180,45,"#473a2e","#2c2420",4)+R(684,440,153,45,"#51403a","#2c2322",4);
     art+=P("M458 456q29 17 63 0m204-1q29 14 60 0","none","#8d734e",7);
     art+=E(621,333,142,75,"#302626")+E(621,328,127,67,"#8d7460",.49);
     if(s.plate>=0&&!preview)art+=`<g data-unfired-mounted="${s.plate},${s.turn}">${bowl(s.plate,s.turn,621,327,1.05,q,tilt*13)}</g>`;
     else art+=P("M563 350h116m-95-45h75","none","#a18a72",3,.58);
     art+=`<g data-unfired-level="${tilt}" role="img" aria-label="Balance bubble ${f.level?"centred":tilt<0?"left":tilt>0?"right":"not seated"}">
       ${R(558,229,129,32,"#332726","#151514",4)}${R(565,235,114,19,"#706347","#998b65",2)}
       ${E(621+bubble,244,10,6,"#c7bb8b",.85)}${P("M612 235v18m18-18v18","none","#af9d74",1.5,.83)}
     </g>`;
     if(!s.filed){
       if(s.plate>=0)call("turn",439,257,92,108,"Turn the trivet a quarter turn",lever(480,332,90));
       for(let i=0;i<3;i++){
         const x=487+i*133,y=608,rise=[7,16,26][i],on=s.wedge===i;
         call("wedge-"+i,x-57,y-44,115,79,`Slide the ${["shallow","middle","tall"][i]} wedge into the cradle`,
           E(x,y+11,53,13,"#211818",.61)+P(`M${x-45} ${y}h88l-13 -${rise} -63 4Z`,on?"#b19164":"#8d694e",shadow,3)+P(`M${x-36} ${y-2}h72`,"none","#c3a77c",1.6,.66));
       }
       if(!s.pressed)call("press",952,293,176,104,"Lower the chalk transfer press",lever(1037,361,0));
       else call("take-print",934,443,184,91,"Take the original chalk transfer",
         P("M946 469l132-21 29 59-145 12Z","url(#up-paper)","#60493d",3)
         +P("M961 478l85-18m-78 29 96-17m-63 21 61-10","none","#675046",2.3,.82)+E(1073,488,9.5,7,"#7e5146"));
     }
     if(s.feedback==="feet"||s.feedback==="tilt"){
       front+=P("M927 233q39-66 83-45l13 61-19 64-65-7Z","#292324","#463537",2,.81)
        +E(959,238,5,3,"#9a7c59",.63)+E(983,238,6,3,"#94684f",.63);
     }
   }
   const shift=room===M.press&&!preview&&typeof ShiftDummyRoom!=="undefined"?
     ShiftDummyRoom.entry(hs,preview):{art:"",hit:""};
   const objects=dressing(room,hs,q,dressed,preview);
   return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-unfired-room="${room}" data-door-wall="${bounds}">
    <defs>
      <linearGradient id="up-wall" x2="0%" y2="100%"><stop stop-color="#363531"/><stop offset=".37" stop-color="#504442"/><stop offset="1" stop-color="#363130"/></linearGradient>
      <linearGradient id="up-paper" x2="90%" y2="100%"><stop stop-color="#b2a17a"/><stop offset=".51" stop-color="#987d60"/><stop offset="1" stop-color="#745948"/></linearGradient>
      <linearGradient id="up-iron" x2="70%" y2="100%"><stop stop-color="#817b68"/><stop offset=".51" stop-color="#594f49"/><stop offset="1" stop-color="#3f3935"/></linearGradient>
      <linearGradient id="up-plate" x2="20%" y2="100%"><stop stop-color="#bdad86"/><stop offset=".47" stop-color="#938375"/><stop offset="1" stop-color="#74675a"/></linearGradient>
      <radialGradient id="up-warm"><stop stop-color="#c19b6e" stop-opacity=".27"/><stop offset="1" stop-color="#3b302c" stop-opacity="0"/></radialGradient>
      ${low?"":`<pattern id="up-rough" width="1000" height="512" patternUnits="userSpaceOnUse"><image href="art/service-interiors/plaster-${q}.webp" width="1000" height="512" preserveAspectRatio="none"/></pattern>`}
    </defs><g id="layer-back">
      ${R(0,0,1280,720,"#282725")}
      ${P("M0 0l75 83h1135l70-83Z","#2b2828")}
      ${R(75,82,1135,449,"url(#up-wall)")}
      ${!low?`<g opacity="${q==="high"?".68":".62"}" style="mix-blend-mode:soft-light">${R(75,82,1135,449,"url(#up-rough)")}</g>`:""}
      ${P("M0 720l97-189h1093l90 189Z","#434039")}
      ${P("M75 530h1135M69 590h1141M34 661h1214","none","#302b2a",4,.76)}
      ${[-3,-2,-1,0,1,2,3].map(i=>P(`M${640+140*i} 531l${64*i} 189`,"none","#2e2928",2.9,.7)).join("")}
      ${E(628,323,584,401,"url(#up-warm)")}
      ${P("M83 112h1106m-1101 384h1122","none","#51463d",8,.73)}
      ${FixtureLight.hang("unfired-practical",room===M.rack?742:648,148,{roof:74,wide:.76,enamel:"#545046",spill:[645,518,304]})}
    </g><g id="layer-mid">${doors}${shift.art}${objects.art}${art}</g><g id="layer-front" pointer-events="none">${front}</g><g id="hotspots">${hit}${objects.hit}${shift.hit}</g></svg>`;
 }
 return {render,floorEntry};
})(UnfiredPlate);

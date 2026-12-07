/* Width and depth share one shallow plane, including the bead and all metal lips. */
"use strict";
const LevelTableArt=(L=>{
 const frame=[91,96,1194,527],heads=["left","right"],motions=["Tilt toward the back","Tilt to the right","Tilt toward you","Tilt to the left"];
 const pos=(u,v)=>[649+((u/L.W)-.5)*(448+93*v/L.H),266+v*(31.4+(v/L.H)*2.4)];
 const cen=p=>pos(p%L.W+.5,Math.floor(p/L.W)+.5);
 const qpoly=(u,v,w,h)=>[[u,v],[u+w,v],[u+w,v+h],[u,v+h]].map(([x,y])=>pos(x,y).map(x=>x.toFixed(2)).join(",")).join(" ");
 const R=(x,y,w,h,f,s="none",sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
 const P=(d,f,s="none",sw=1,o=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${sw}" opacity="${o}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const E=(x,y,rx,ry,f,o=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" opacity="${o}"/>`;
 const shapes=["M-10 8V0L-17-8M-10 0l7-8m3 16V0l7-8m-7 8-6-8","M-13 7l1-14h8v6h8v-6h8v14Z","M-12-7v14m8-14v14m8-14v14m8-14v14"];
 const stamp=(x,y,i,type="brass",size=1)=>{
   const f=type==="wax"?"#9a6b5b":"#cfaa6b",gold=type==="wax"?"#4e322f":"#433522";
   return `<g transform="translate(${x} ${y}) scale(${size})">${E(0,2,23,13,"#241e1e",.72)}
    ${E(0,0,21,12,type==="wax"?"#563532":"#7e6344")}${P(shapes[i],"none",gold,4.7)}${P(shapes[i],"none",f,2.1)}</g>`;
 };
 const lip=(x,y,i,type="iron",zoom=1)=>{
   const C=type==="seal"?"#c7a875":"#8f8070",inner=type==="seal"?"#494138":"#181a1c";
   return `<g transform="translate(${x} ${y}) scale(${zoom})">${i===0?
       E(0,2,24,13,"#292321")+E(0,0,20,11,C)+E(0,-.1,15,7.5,inner):
       P("M-23-10h46v21h-46Z",C,"#302722",3)+P("M-16-6h32v13h-32Z",inner,"#68574b",1.4)}
       ${P(i===0?"M-14-3q13-9 28 0":"M-16-7h33","none","#d4b486",1.7,.62)}</g>`;
 };
 const screws=(coords)=>coords.map(([x,y])=>E(x,y,4.3,2.6,"#302821")+E(x,y-.5,2.9,1.45,"#a88a61")+P(`M${x-2} ${y+.2}h4`,"none","#584532",.7)).join("");
 function doorway(id,dest,x,y,w=151,floor=527){
  const dim={x,y,width:w,height:floor-y};
  return `<g data-wall-frame="${[x-12,y-12,w+24,floor-y+12].join(",")}">${RoomArt.threshold(id,dim,{arch:false,leaf:false,open:true,stone:"#6d5c4c",receiving:dest})}</g>`;
 }
 const entry=(hs,preview=false)=>{
   const id="lt-entry",dim={x:1066,y:229,width:103,height:278};
   return {art:`<g data-wall-frame="1054,217,127,290">${RoomArt.threshold(id,dim,{arch:false,leaf:false,open:true,stone:"#6d5c4e",receiving:L.vest})}</g>`,
    hit:preview?"":RoomArt.doorHit(hs,id,dim,"Enter the old leveling room")};
 };
 function bench(s,e,quality,add,passive) {
   const low=quality==="low";
   const bg=FurnitureArt.table("lt-cast-table",{x:356,y:469,w:584,depth:60,splay:19,floor:635,style:"workshop",material:"oak"});
   let art=bg+P("M410 248h478l78 221-30 58H357l-29-61Z","#2b201c","#241b1c",4)+
     P("M421 256h456l67 213H355Z","url(#lt-walnut)","#2e261f",8)+
     P("M423 254h453l60 207M365 468h568","none","#9c7754",3.4,.7)+P("M357 487h580l-12 36H369Z","#584337","#302723",3)+
     screws([[425,262],[874,262],[918,479],[380,479]]);
   art+=`<g data-level-platen role="group" aria-label="The brass floor plan and its stops">
       <polygon points="${qpoly(0,0,L.W,L.H)}" fill="url(#lt-table)" stroke="#252b29" stroke-width="4"/>
       ${low?"":`<polygon points="${qpoly(0,0,L.W,L.H)}" fill="url(#lt-steel)" opacity=".41" style="mix-blend-mode:soft-light"/>`}`;
   for(let p=0;p<L.W*L.H;p++){
    const u=p%L.W,v=Math.floor(p/L.W),[x,y]=cen(p),wall=e.blocks.includes(p);
    const mark=e.punch.indexOf(p),basin=e.basins.indexOf(p),load=p===e.start;
    let item="";
    if(wall){const near=(u+v)%2? "#514538":"#584c3f";
     item=`<polygon points="${qpoly(u+.11,v+.22,.80,.79)}" fill="#1e1f20" opacity=".75"/>
       <polygon points="${qpoly(u+.08,v-.06,.81,.82)}" fill="${near}" stroke="#302926" stroke-width="2.15"/>
       ${P(`M${x-23} ${y-16}q20-4 44 1`,"none","#977f64",1.25,.68)}${screws([[x-19,y-6],[x+17,y-8]])}`;
    }else if(mark>=0)item=stamp(x,y,mark,"brass",.87);
    else if(basin>=0)item=lip(x,y,basin,"iron",.90);
    else if(load)item=E(x,y,18,11,"#413933")+E(x,y,13,7,"#8a785c",.60)+P(`M${x-10} ${y}h20`,"none","#bfa47b",1.2);
    if(!low&&!wall&&p%5===2)item+=P(`M${x-17} ${y+7}l19 4 13-2`,"none","#918675",.77,.55);
    const tag=wall?"Solid timber":mark>=0?L.supply[mark]+" stamp":basin>=0?L.returnRims[basin]+" basin":load?"Loading cradle":"Free track";
    art+=`<g data-level-cell="${p}" data-level-block="${wall}" data-level-mark="${mark}" data-level-mouth="${basin}" role="img" aria-label="${tag}, row ${v+1}, column ${u+1}">
      <polygon points="${qpoly(u,v,1,1)}" fill="none" stroke="#514d40" stroke-width="1.17" opacity=".52"/>${item}</g>`;
   }
   if(!passive&&s.caught){
      const [x,y]=cen(e.basins[e.source]),px=695,py=574;
      if(!s.filed)add("keep",610,543,160,73,"Take the stamped record",P(`M${px-69} ${py-26}l114 7 21 32-144 5Z`,"#b69973","#5d4834",3)+stamp(px,py,s.stamp,"wax",.94));
      art+=E(x,y+2,14,8,"#2e241f",.65);
   }else if(!passive){
      const [x,y]=cen(s.at);
      art+=`<g id="lt-copper-position" data-level-ball data-level-at="${s.at}" data-level-stamp="${s.stamp}" role="img"
       aria-label="Copper float, row ${Math.floor(s.at/L.W)+1}, column ${s.at%L.W+1}${s.stamp>=0?", "+L.supply[s.stamp]+" stamp":""}" transform="translate(${x} ${y})">
        ${E(1,3,13,7,"#211c1d",.66)}<circle cx="0" cy="-6" r="11" fill="url(#lt-copper)" stroke="#382b22" stroke-width=".94"/>
        ${P("M-6-11q2-4 6-4m4 14 3-4","none","#d9b589",1.43,.75)}
        ${s.stamp<0?"":`<g transform="translate(1 -5) scale(.28)" opacity=".91">${P(shapes[s.stamp],"none","#3a2923",3.9)}</g>`}
        </g>`;
   }
   art+="</g>";
   if(!passive&&!s.caught){
      // One tilt box bolted to the table, not four floating screen buttons.
      art+=P("M967 433l-43 40v10l70-36v74l-28 10h99l-21-13v-86Z","#3a352e","#2a2526",4)+
       P("M953 295l24-24h33l26 23v24l31 5 13 18v31l-19 17-27 3v24l-21 17h-55l-26-23v-25l-25-11v-40l46-12Z","url(#lt-walnut)","#2c2522",5)+
       P("M965 290l15-13h26l24 23 5 24 31 2m-153 56 30 7 8 24 26 14h32m37-37 18-4","none","#9c815f",2,.76)+
       P("M987 438v36l40 9 1 16","none","#252d26",9)+P("M987 433v41l40 9","none","#777869",2.5)+
       screws([[975,289],[1011,282],[1066,336],[1067,370],[948,396],[1025,404],[928,348]]);
      const controls=[[988,295],[1050,345],[988,404],[921,354]];
      controls.forEach(([x,y],i)=>{
       const bezel=P(`M${x-20} ${y-18}h40v36h-40Z`,"#3b3b31","#292623",3.5)+E(x,y+5,14,8,"#1c1b1a",.68)+
         `<g data-level-handle="${i}" transform="rotate(${90*i} ${x} ${y})">${P(`M${x-9} ${y+4}l9-14 9 14Z`,"#b39664","#56422f",2)}${P(`M${x} ${y-8}l7 10`,"none","#d9bd8c",1.2)}</g>`;
       add("dir-"+i,x-27,y-23,54,46,motions[i],bezel);
      });
      add("wash",962,462,95,84,"Rinse the ball and return it to the cradle",
       P("M976 482h65v47h-65Z","#404b45","#272b28",3)+E(1008,484,27,8,"#8a9082")+E(1008,484,20,5,"#413d33")+
       P("M997 508q12 6 21 0m-19 8q11 4 18 0","none","#afaa8c",2));
   }
   return art;
 }
 function scene(r,s,e,hs,q,passive=false){
   const low=q==="low",close=r===L.bench,marks=r===L.impression;
   let art="",spots="";
   const add=(id,x,y,w,h,label,prop)=>{
     art+=`<g id="v_lt-${id}">${prop}</g>`;
     if(!passive)spots+=hs("lt-"+id,x,y,w,h,label,"v_lt-"+id);
   };
   function portal(to,x,y,w,label){
     if(passive)return;
     const id="lt-to-"+to;art+=doorway(id,to,x,y,w);
     spots+=RoomArt.doorHit(hs,id,{x,y,width:w,height:527-y},label);
   }
   if(r===L.vest){
     portal(L.home,131,241,138,"Return to the shadow plate");
     portal(L.impression,1015,221,136,"Enter the imprint room");
     portal(L.bench,819,233,146,"Enter the leveling workshop");
     art+=FurnitureArt.table("lt-tray-walnut",{x:342,y:412,w:386,depth:31,splay:17,floor:539,style:"workshop",material:"oak"})+
      P("M371 384h301l30 75H339Z","url(#lt-walnut)","#2d291f",5)+P("M380 391h284l18 55H360Z","#524138","#a0845b",1.8);
     if(!passive)art+=`<g data-level-receiving="${e.source}" role="img" aria-label="Original catch tray with a ${L.returnRims[e.source]}">
       ${lip(519,423,e.source,"seal",1.85)}${P("M513 435l10 1 3 7-9 6-12-4Z","#7d4b3e","#52332f",1.4)}</g>`;
     art+=P("M477 240h85v76h-85Z","#3a382e","#6f5a43",6)+P("M487 252h64v54h-64Z","#6f786c","#38372d",2);
   }else{
     portal(L.vest,132,228,151,"Return to the catch tray");
     if(close){
       if(s.filed&&!passive){const workshop=PinPocketRoom.entry(hs);art+=workshop.art;spots+=workshop.hit;}
       const doors=art;art="";const body=bench(s,e,q,add,passive);art=doors+body+art;
       if(!passive)add("walk",145,563,154,80,"Walk around the table in first person",
        FloorHatchArt.draw({id:"level-native-stair",x:164,y:582,w:117,h:31,kind:"grate"}));
       if(!passive&&!s.caught)spots+='<polygon data-level-gesture points="'+qpoly(0,0,L.W,L.H)+'" fill="transparent" aria-hidden="true" style="touch-action:none;cursor:grab"/>';
     }
     else{
       art+=FurnitureArt.table("lt-old-press",{x:365,y:458,w:612,depth:54,splay:25,floor:591,style:"workshop",material:"oak"})+
       P("M411 254h478v220H411Z","url(#lt-walnut)","#36281e",6)+
       P("M442 272l409 17 16 151-416 7Z","#9b7357","#4b3931",5)+P("M469 304l367-4m-366 13 212-6m-195 98 242-10","none","#684d3f",1.7,.68);
       if(!passive)art+=`<g data-level-impression="${e.ink}" role="img" aria-label="The original wax has a ${L.supply[e.ink]} imprint">
        ${E(650,371,83,40,"#563330",.66)}
        ${stamp(649,371,e.ink,"wax",2.62)}
        ${P("M576 360q29-21 48-19m62 28 24 10m-98 19 27 6","none","#ad765d",2,low?.62:.76)}
        </g>`;
     }
   }
   const grain=low?"":`<pattern id="lt-plaster" width="415" height="356" patternUnits="userSpaceOnUse"><image href="art/service-interiors/plaster-${q}.webp" width="415" height="356" preserveAspectRatio="none"/></pattern>
    <pattern id="lt-steel" width="121" height="95" patternUnits="userSpaceOnUse"><image href="art/nell-lift/iron-${q}.webp" width="121" height="95" preserveAspectRatio="none"/></pattern>`;
   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-level-room="${r}" ${close&&!passive?'style="touch-action:none"':""} data-door-wall="${frame.join(",")}">
    <defs>${grain}<linearGradient id="lt-back" x2="52%" y2="100%"><stop stop-color="#343839"/><stop offset=".55" stop-color="#5f5142"/><stop offset="1" stop-color="#282922"/></linearGradient>
     <linearGradient id="lt-walnut" x1="37%" x2="58%" y2="100%"><stop stop-color="#7f654f"/><stop offset=".65" stop-color="#544330"/><stop offset="1" stop-color="#322722"/></linearGradient>
     <linearGradient id="lt-table" x2="39%" y2="100%"><stop stop-color="#69604c"/><stop offset=".61" stop-color="#4b5048"/><stop offset="1" stop-color="#414239"/></linearGradient>
     <radialGradient id="lt-copper" cx="31%" cy="28%" r="72%"><stop stop-color="#e4bc82"/><stop offset=".36" stop-color="#95674d"/><stop offset=".82" stop-color="#624437"/><stop offset="1" stop-color="#3d3026"/></radialGradient>
     <radialGradient id="lt-cut" r="76%"><stop offset=".38" stop-color="#1c1b26" stop-opacity="0"/><stop offset="1" stop-color="#1b1825" stop-opacity=".82"/></radialGradient></defs>
    <g id="layer-back">${R(0,0,1280,720,"url(#lt-back)")}
    ${low?"":`<rect x="93" y="102" width="1098" height="425" fill="url(#lt-plaster)" opacity=".69" style="mix-blend-mode:screen"/>`}
    ${P("M0 720l91-193h1101l88 193Z","#3f3932","#282420",3)}
    ${P("M59 605h1167m-1208 75h1238m-950 40 127-194m241 194-7-194m359 194-140-194","none","#2c2a26",4)}
    ${P("M95 166h1089m-1089 9h1089","none","#8c7457",3,.6)}
    ${FixtureLight.hang("level-table-light",close?625:560,143,{roof:29,wide:.86,enamel:"#5d5c55",spill:[624,539,270]})}</g>
    <g id="layer-mid">${art}</g><g id="layer-front" pointer-events="none">${R(0,0,1280,720,"url(#lt-cut)")}</g><g id="hotspots">${spots}</g></svg>`;
 }
 return {scene,entry,cen};
})(LevelTable);

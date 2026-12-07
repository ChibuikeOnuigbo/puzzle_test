/* An authored plate and its two projection surfaces, drawn in room space. */
"use strict";
const SecondShadowArt=(M=>{
 const rect=(x,y,w,h,f,s="none",p=1.2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${f}" stroke="${s}" stroke-width="${p}"/>`;
 const line=(d,s="#baa77b",w=2,o=1)=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" opacity="${o}" stroke-linejoin="round" stroke-linecap="round"/>`;
 const face=(d,f,s="none",w=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
 const screw=(x,y)=>`<circle cx="${x}" cy="${y}" r="4" fill="#8a7d64" stroke="#332c25" stroke-width="1.5"/>`+line(`M${x-2} ${y+1}l4-2`,"#584a39",1);
 const name={nameoffice:"Return to the carrier press",shadowlanding:"Go to the square shadow",shadowoblique:"Go behind the raked glass",shadowbench:"Go to the sliding plate"};
 const lens=(x,y,r)=>`<g transform="translate(${x} ${y})"><ellipse rx="${r+3}" ry="${r*.77}" fill="#1b2521" opacity=".64"/>
   <circle r="${r}" fill="#384e45" stroke="#8e795a" stroke-width="5"/>${line(`M${-r*.7} 0q0 ${-r*.7} ${r*.8} ${-r*.74}m${r*.17} ${r*.09}l${r*.32} ${r*.32}`,"#b6bda0",2.5,.77)}</g>`;
 const hatch=()=>FloorHatchArt.draw({id:"ss-entry",x:326,y:560,w:132,h:52,kind:"grate"});
 function rack(n,a,b,w,count,flip=false,lite=false){
   const gap=w/(n.length+1),plateLow=lite?116:182, notch=flip? a+w-13:a+13,origin=flip?notch-10:notch+10;
   return `<g data-shadow-profile="${count}" data-shadow-mouth="${flip?"right":"left"}" role="img" aria-label="${count==="square"?"Square":"Raked"} shadow: ${n.join(", ")} from left to right. Notch on the ${flip?"right":"left"}.">
     ${rect(a-7,b-8,w+14,plateLow+21,"#322f26","#82765b",5)}
     ${face(`M${a} ${b}h${w}v${plateLow}h-${w}Z`,"url(#ss-scrim)","#aa9770",1.9)}
     ${line(`M${a+6} ${b+8}h${w-12}m-${w-12} 5h${w-12}`,"#e3c197",1.4,.62)}
     ${rect(a+10,b+14,w-20,plateLow-26,"url(#ss-glass-soft)").replace("<rect",'<rect opacity=".48"')}
     ${line(`M${notch} ${b+plateLow-5}l${origin-notch} 10 ${notch-origin} 10`,"#d5ad68",4)}
     ${n.map((v,i)=>{
       const x=a+(i+1)*gap,z=b+plateLow-(lite?18:29),radius=lite?5.3:10.2,step=lite?13:23,wire=Math.max(1,radius*.17);
       return `<g data-shadow-channel="${i}" data-shadow-pips="${v}">
         ${line(`M${x-radius*.9} ${z+12}h${radius*1.8}`,"#836f53",wire)}
         ${[0,1,2,3].map(j=>`<circle cx="${x}" cy="${z-j*step}" r="${radius}" fill="${j<v?"url(#ss-pip)":"none"}" stroke="${j<v?"#3f3532":"#aa9b75"}" stroke-width="${wire}" opacity="${j<v?1:.64}"/>`).join("")}
        </g>`;
     }).join("")}</g>`;
 }
 function scene(room,s,e,hs,q,preview=false){
   const low=q==="low",side=room===M.side,works=room===M.bench,doorY=219,doorFloor=507;
   let art="",spots="";
   const hit=(id,x,y,w,h,label,prop,target)=>{
     if(prop)art+=`<g id="v_ss-${id}">${prop}</g>`;
     if(!preview)spots+=hs("ss-"+id,x,y,w,h,label,target||"v_ss-"+id);
   };
   function door(to,x){
     const id="ss-go-"+to,w=142,box={x,y:doorY,width:w,height:doorFloor-doorY};
     art+=`<g data-wall-frame="${[x-12,doorY-12,w+24,doorFloor-doorY+12].join(",")}">${RoomArt.threshold(id,box,{arch:false,leaf:true,open:true,wood:"#57554b",stone:"#8a7a5e",receiving:to})}</g>`;
     if(!preview)spots+=RoomArt.doorHit(hs,id,box,name[to]);
   }
   if(!preview){
     if(room===M.front){door(M.home,123);door(M.side,1021);door(M.bench,830);}
     else door(M.front,124);
   }
   const paper=works?"#a58d61":side?"#a49369":"#896c53";
   if(!works){
     const extent=room===M.front?412:666,x=room===M.front?327:365;
     art+=`<g aria-hidden="true">${line(`M${x+32} 161v68m${extent-64} -68v68`,"#473b2d",5)}
      ${line(`M${x-21} 141h${extent+42}`,"#5c5646",8)}</g>`;
     if(!preview)art+=rack(M.viewed(e,side?1:0),x,233,extent,side?"raked":"square",side&&e.sideFlip);
     else art+=rect(x-7,225,extent+14,189,"#3f3d32","#6f644f",4)+rect(x,233,extent,174,"#5c543e","#413e32",3);
     art+=FurnitureArt.table("ss-resting",{x:side?418:332,y:456,w:side?560:398,depth:40,splay:19,floor:575,style:"workshop",material:"oak"})+
      line(side?"M405 472h510":"M337 473h436",paper,1.4,.55);
     if(side){
       if(!s.lens&&!preview)hit("take",905,455,124,105,"Pick up the loose projection lens",lens(961,492,32));
       art+=face("M706 498q72-1 132 13l-33 16-84-16Z","#392d27")+
        line("M710 500q75-1 112 11","#927f65",1.65,.67);
     }
   }else{
     const mx=422,my=300,dx=81,dy=51;
     const frames=rect(377,124,526,154,"#262923","#867456",5)+
       rect(390,136,501,129,"#393b2d","#68583d",2);
     art+=frames+FurnitureArt.table("ss-press",{x:307,y:519,w:690,depth:60,splay:23,floor:640,style:"workshop",material:"oak"});
     if(!preview){
       art+=rack(M.profiles(s.positions)[s.mode],417,146,452,s.mode?"raked":"square",false,true);
       art+=`<g data-shadow-held="${s.read}">${[0,1].map(i=>rect(913,185+i*29,24,16,(s.read&(1<<i))?"#b5834c":"#3c4439","#746b50",1.8)).join("")}</g>`;
     }
     art+=face("M396 276h489l18 228-14 38H379Z","url(#ss-iron)","#292822",5);
     art+=line("M402 291h460M389 532h497","#b09770",1.62,.84)+[ [397,290],[873,290],[894,507],[390,516]].map(([x,y])=>screw(x,y)).join("");
     if(!preview)for(let row=0;row<M.lengths.length;row++){
       const y=my+dy*row,cur=s.positions[row],len=M.lengths[row],p=mx+cur*dx;
       art+=`<g id="shadow-row-${row}" data-shadow-row="${row}" data-shadow-stop="${cur}" data-shadow-span="${len}">
       ${rect(mx-10,y-4,417,44,"#252621","#685c48",2)}
       ${Array.from({length:5},(_,j)=>rect(mx+j*dx+5,y+2,70,30,"#4e4f40","#272b24",1.2)).join("")}
       <g data-shadow-rod="${row}" style="transform:translateX(${cur*dx}px)">
          ${rect(mx+2,y+5,dx*len-7,25,"#968460","#373125",2.4)}
          ${line(`M${mx+10} ${y+11}h${dx*len-23}`,"#dbbf89",1.2)}
          ${screw(mx+14,y+19)}
       </g></g>`;
       // A wide room target; one click moves this physical bar to its next stop.
       if(!s.done)hit("row-"+row,mx-10,y-5,416,48,
          `Slide blade ${row+1}. It covers ${len} cells; current start ${cur+1}.`,null,"shadow-row-"+row);
     }
     if(!preview){
       hit("fit",298,309,79,86,s.set?"The projection lens is fitted":"Fit the loose glass lens",
         `${rect(301,318,55,57,"#4d4a3b","#2e2823",2.8)}${s.set?lens(328,347,19):rect(313,329,30,32,"#262924","#83735a",2)}`);
       hit("axis",921,302,137,76,"Swing the lamp to the other sightline",
        `${rect(929,315,117,53,"#4a4638","#7d7056",3)}${line(s.mode?"M954 351l41-24m-37 29 41-24":"M981 324v30m12-30v30","#c3a777",4)}`);
       hit("expose",910,409,149,70,"Expose the plate",
         `${rect(922,418,119,52,"#392d2c","#87634c",3)}<circle cx="981" cy="444" r="14" fill="${s.jammed?"#492d2f":"#92644a"}" stroke="#bc8c61" stroke-width="3"/>`);
       hit("dark",913,548,147,87,"Lower the cooling shade",
         `${rect(925,557,116,62,"#454031","#67583e",3.4)}${line("M942 571h76m-73 8h70m-66 8h62","#988262",2.2)}`);
       if(s.read===3&&!s.done)hit("lift",485,535,262,92,"Keep Mara’s unmasked pressure proof",
         face("M508 568l33-21 199 29-38 31-208-23Z","#ccb382","#70583e",3));
     }
   }
   if(works&&s.done&&!preview){const branch=LevelTableRoom.enter(hs);art+=branch.art;spots+=branch.hit;}
   if(!preview)hit("walk",73,565,158,75,"Walk the shadow rooms in first person",
     FloorHatchArt.draw({id:"ss-native",x:92,y:579,w:110,h:36,kind:"grate"}));
   const plaster=low?"":`<pattern id="ss-plaster" width="415" height="356" patternUnits="userSpaceOnUse"><image href="art/service-interiors/plaster-${q}.webp" width="415" height="356" preserveAspectRatio="none"/></pattern>`;
   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-shadow-room="${room}" data-shadow-mode="${s.mode}" data-shadow-jammed="${s.jammed}" data-door-wall="83,87,1205,508">
      <defs>${plaster}<linearGradient id="ss-back" x2="38%" y2="100%"><stop stop-color="${side?"#3c4a43":"#514c3f"}"/><stop offset=".64" stop-color="#433e34"/><stop offset="1" stop-color="#302b27"/></linearGradient>
      <linearGradient id="ss-scrim" x2="28%" y2="100%"><stop stop-color="#dbc397"/><stop offset=".58" stop-color="#b9a477"/><stop offset="1" stop-color="#8e795a"/></linearGradient>
      <radialGradient id="ss-glass-soft" cx=".55" cy=".29" r=".64"><stop stop-color="#f8deb0" stop-opacity=".7"/><stop offset="1" stop-color="#6e5843" stop-opacity="0"/></radialGradient>
      <radialGradient id="ss-pip" cx=".40" cy=".36"><stop stop-color="#211e22"/><stop offset=".7" stop-color="#332c2a"/><stop offset="1" stop-color="#67523d"/></radialGradient>
      <linearGradient id="ss-iron" x2="36%" y2="100%"><stop stop-color="#6b6451"/><stop offset=".58" stop-color="#514c40"/><stop offset="1" stop-color="#3c3731"/></linearGradient>
      <radialGradient id="ss-cut"><stop offset=".37" stop-color="#171923" stop-opacity="0"/><stop offset="1" stop-color="#15181a" stop-opacity=".63"/></radialGradient></defs>
      <g id="layer-back">${rect(0,0,1280,720,"url(#ss-back)")}
       ${low?"":rect(82,90,1125,417,"url(#ss-plaster)")}
       ${rect(85,98,1118,409,"#444237","none",0).replace("<rect","<rect opacity=\".36\"")}
       ${face("M0 508h1280v212H0Z","#393530")}
       ${line("M0 509h1280M0 539h1280M0 598h1280M0 669h1280M245 720l142-211m270 211-15-211m418 211L886 509","#302c26",5)}
       ${line("M85 153h1113M85 165h1113","#8e8265",2,.54)}
       ${FixtureLight.hang("spare-shadow",side?568:662,141,{roof:46,wide:.91,enamel:"#4f5247",spill:[650,531,294]})}
      </g><g id="layer-mid">${art}</g>
      <g id="layer-front" pointer-events="none"><rect width="1280" height="720" fill="url(#ss-cut)"/>
       ${s.jammed&&works&&!preview?`<path data-shadow-figure d="M1094 486l11-84-18-42 13-49 31-11 26 16 7 54-10 34 14 86Z" fill="#241b21" opacity=".74"/>`:""}
      </g><g id="hotspots">${spots}</g></svg>`;
 }
 return {scene,hatch};
})(SecondShadow);

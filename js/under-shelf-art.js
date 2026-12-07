"use strict";
const UnderShelfArt=((G,K)=>{
 const x0=640,y0=360,focal=684,eyeline=1.2,camera=6.2;
 const at=(x,y,z)=>[+(x0+x*focal/(camera-z)).toFixed(2),+(y0+(eyeline-y)*focal/(camera-z)).toFixed(2)];
 const point=(x,y,z)=>at(x,y,z).join(" ");
 const polygon=(v,fill,stroke="#302826",w=2)=>`<path d="M${v.map(q=>point(...q)).join("L")}Z" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round"/>`;
 const path=(d,stroke,w=2,fill="none",alpha=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" opacity="${alpha}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const line=(a,b,c,w=2)=>path("M"+point(...a)+"L"+point(...b),c,w);
 const rect=(x,y,w,h,c,s="none",sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${s}" stroke-width="${sw}"/>`;
 const oval=(x,y,a,b,c)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`;
 const quad=(x1,x2,z1,z2,y,fill,stroke)=>polygon([[x1,y,z1],[x2,y,z1],[x2,y,z2],[x1,y,z2]],fill,stroke);
 const entry=at(G.layout(0).archX,0,0);
 const frame=Object.freeze({x:Math.round(entry[0])-77,y:169,w:154,h:324});
 const defs=`<defs>
   <linearGradient id="us-plaster" x2="20%" y2="100%"><stop stop-color="#433c3b"/><stop offset=".52" stop-color="#454740"/><stop offset="1" stop-color="#282928"/></linearGradient>
   <linearGradient id="us-slate" x2="12%" y2="100%"><stop stop-color="#514943"/><stop offset="1" stop-color="#212221"/></linearGradient>
   <linearGradient id="us-metal" x2="14%" y2="100%"><stop stop-color="#9b8d74"/><stop offset=".16" stop-color="#5d6358"/><stop offset=".67" stop-color="#343b37"/><stop offset="1" stop-color="#302922"/></linearGradient>
   <linearGradient id="us-canvas" x2="70%" y2="95%"><stop stop-color="#97846c"/><stop offset=".26" stop-color="#6d6252"/><stop offset=".7" stop-color="#57544a"/><stop offset="1" stop-color="#332c2a"/></linearGradient>
   <linearGradient id="us-lacquer" x2="4%" y2="95%"><stop stop-color="#a2886e"/><stop offset=".25" stop-color="#786654"/><stop offset=".56" stop-color="#513e38"/><stop offset="1" stop-color="#281d1e"/></linearGradient>
   <radialGradient id="us-lamp"><stop stop-color="#d0a26c" stop-opacity=".32"/><stop offset=".55" stop-color="#a07a51" stop-opacity=".08"/><stop offset="1" stop-color="#a47a52" stop-opacity="0"/></radialGradient>
   <linearGradient id="us-drain" x1="25%" y1="2%" x2="60%" y2="99%"><stop stop-color="#141f21" stop-opacity=".62"/><stop offset=".64" stop-color="#252527" stop-opacity=".40"/><stop offset="1" stop-color="#262021" stop-opacity="0"/></linearGradient>
   <radialGradient id="us-practical"><stop stop-color="#fff2c2" stop-opacity=".36"/><stop offset="1" stop-color="#ad895e" stop-opacity="0"/></radialGradient>
   <radialGradient id="us-skin" cx=".34" cy=".24" r=".79"><stop stop-color="#a78b77"/><stop offset=".44" stop-color="#70594e"/><stop offset=".74" stop-color="#463437"/><stop offset="1" stop-color="#261b22"/></radialGradient>
   <radialGradient id="us-bead" cx=".28" cy=".22" r=".81"><stop stop-color="#b87057"/><stop offset=".32" stop-color="#934a43"/><stop offset="1" stop-color="#3b222a"/></radialGradient>
   <radialGradient id="us-contact"><stop stop-color="#131313" stop-opacity=".85"/><stop offset="1" stop-color="#0c0c0c" stop-opacity="0"/></radialGradient>
   <pattern id="us-weave" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M1 0v7M4 0v7M0 3h7M0 6h7" fill="none" stroke="#d0ad81" stroke-width=".5" opacity=".41"/></pattern>
   <clipPath id="us-return-mask">${rect(frame.x+9,frame.y+9,frame.w-18,frame.h-10,"#fff")}</clipPath>
 </defs>`;
 function ground(q){
   let a=rect(0,0,1280,720,"#242625")+path("M0 0L134 81H1148L1280 0M0 720L134 493V81H1148v412l132 227", "#383733",6,"#272821")+rect(134,81,1014,412,"url(#us-plaster)");
   if(q!=="low"){
     a+='<image x="134" y="81" width="1014" height="413" href="art/underpaint/damp-plaster.webp" preserveAspectRatio="none" opacity=".40"/>';
     a+=Array.from({length:q==="high"?28:15},(_,i)=>path(`M${155+(i*113)%969} ${121+i*67%302}h${9+i*31%45}`,"#877769",1,"none",.23)).join("");
   }
   a+=path("M134 493H1148L1280 720H0Z","#312c29",4,"url(#us-slate)");
   for(const z of [.32,.86,1.38,1.98,2.54,3.17])a+=line([-5,0,z],[5,0,z],"#292824",2.2);
   for(const x of [-4,-2.7,-1.3,0,1.3,2.7,4])a+=line([x,0,0],[x,0,3.2],"#2c2927",2.2);
   // Water arrives where the elbows meet. It runs down from the fittings,
   // rather than gluing a perfectly flat grime border across the room.
   a+=path("M165 144c29 3 12 37 36 49 22 13-10 45 4 59l-69 3 9-37 5-31z","none",1,"url(#us-drain)")+
     path("M852 119q44 13 37 54t20 64l-43 18-23-42-25-35z","none",1,"url(#us-drain)");
   a+=path("M136 137h383q20 0 20 19v8m-319-24v72l17 20v40m584-51h-32q-16 0-16-17v-33q0-17-16-17h-32",
       "#292a25",9)+
     path("M138 135h381q20 0 20 19m-319-14v71l17 21v35m584-49h-32q-13 0-13-15v-33q0-16-19-16h-32",
       "#777569",3);
   a+=path("M264 129v16m110-16v16m117-16v16m-280 41h16m0 52h16m532-57h13","#35362f",7);
   if(q!=="low")a+=path("M161 154l30-2 9 13 31 4m-55 24 15 11-6 16 20 15m627-76 22-8 13 16 23 1m21 47-14-13 4-9",
        "#7a6d5c",1.3,"none",.39);
   a+=oval(654,380,542,316,"url(#us-lamp)");
   a+=path("M654 43v60m-23 1h46l13 20-9 12h-55l-8-12z","#2d2724",4,"url(#us-metal)")+
      oval(654,139,107,40,"url(#us-practical)")+oval(654,132,25,5,"#c5a97e")+path("M630 127q20-8 47-1","#ac8a5f",1.5);
   if(q==="high"){
     a+=path("M166 596q30-9 70-5l34 6-44 15-30-3Zm239 20 62-13 43 4-54 18Zm232-4 69-7 27 8-64 18Z","none",1,"#302021",.55);
     a+=path("M194 604l20-4m13 5 23-4m192 15 19-4m224 2 23-3","#785449",1.1,"none",.44);
   }
   return a;
 }
 function barrier(d,q,passive){
   let a="";
   if(passive){
     const z=G.wallFar;
     return polygon([[G.inside.left,0,z],[G.wallRight,0,z],[G.wallRight,2.27,z],[G.inside.left,2.27,z]],"url(#us-metal)","#302823",3.4);
   }
   const wall=d.partition;
   for(const b of wall){
     const z=b.far,face=[[b.lo,b.bottom,z],[b.hi,b.bottom,z],[b.hi,2.27,z],[b.lo,2.27,z]];
     if(b.bottom===G.lintel){
       a+=polygon([[b.lo,0,z-.12],[b.hi,0,z-.12],[b.hi,G.lintel,z],[b.lo,G.lintel,z]],"#201d1d","#302824",3);
       a+=line([b.lo+.055,G.lintel,z],[b.hi-.055,G.lintel,z],"#aa8864",2.6);
     }
     a+=polygon(face,"url(#us-metal)","#302823",3.4);
     for(const y of [.57,1.16,1.75,2.13])a+=line([b.lo+.04,y,z],[b.hi-.04,y,z],y===.57?"#777160":"#3b3a31",1.5);
     if(q==="high"&&b.hi-b.lo>.18)for(let i=0;i<11;i++){
       const x=b.lo+.06+(b.hi-b.lo-.12)*((i*17)%31)/31,[sx,sy]=at(x,1.27+(i%3)*.35,z);
       a+=path(`M${sx} ${sy}q${6+i%5} ${13+i*2} ${2-i%4} ${24+i*4}`,"#282e2a",1+i%3*.3,"none",.29);
     }
     if(q!=="low")for(let x=b.lo+.12;x<b.hi-.04;x+=.31){
       const [xx,yy]=at(x,2.19,z);
       a+=oval(xx,yy,2.1,2.1,"#242523")+oval(xx-.5,yy-.6,.9,.7,"#b2916f");
     }
   }
   for(const [i,x] of G.bays.entries()){
     const live=i===d.live;
     const [xx,yy]=at(x,.22,.27);
     if(!live){
       a+=path(`M${xx-39} ${yy-18}h78l6 38h-90Z`,"#544b3e",2,"url(#us-metal)")+
        path(`M${xx-38} ${yy-15}l76 32m-76 0 76-32`,"#594d40",2);
     }
     if(!passive){
       const finish=live?.26:.79;
       a+=`<g role="img" aria-label="${["Left","Middle","Right"][i]} rail ${live?"continues through the low opening":"ends at a riveted plate"}">`+line([x-.2,0,finish],[x-.2,0,1.94],live?"#b49670":"#716253",live?3.3:2.2)+
          line([x+.2,0,finish],[x+.2,0,1.94],live?"#a58a66":"#716253",live?3.3:2.2)+
          line([x-.2,0,1.94],[x+.2,0,1.94],"#84735c",2.2);
       if(!live)a+=line([x-.19,0,.79],[x+.19,0,.79],"#8c7460",4);
       a+="</g>";
     }
     if(q==="high"&&live&&!passive)a+=path(`M${xx-37} ${yy+21}l13-4 7 1m34-3 18 5`,"#c5a482",1.1);
   }
   return a;
 }
 function cartSpot(i){
   const b=K.carton(i);
   if(!b)return [105,616,.76,.76];
   const [x,y]=at(G.rails[i],0,b.far),[edge,roof]=at(b.hi,b.top,b.far);
   return [x,y,(edge-x)/87,(y-roof)/115];
 }
 function cart(i,q,from){
   const [x,y,sx,sy]=cartSpot(i),shape=cartShape(x,y,sx,sy,q);
   if(from===null)return shape;
   const [ox,oy]=cartSpot(from);
   return `<g class="us-trolley-moving" style="--us-dx:${(ox-x).toFixed(2)}px;--us-dy:${(oy-y).toFixed(2)}px">${shape}</g>`;
 }
 function cartShape(x,y,sx,sy,q){
   let outline="M-87-75l17-34 126-6 31 27-8 62-160 6Z";
   return `<g transform="translate(${x} ${y}) scale(${sx} ${sy})" data-under-shelf-cover>`+
      oval(0,-3,107,17,"url(#us-contact)")+
      path("M-76-32h151l-2 20H-74Z","#262422",3,"url(#us-metal)")+
      oval(-67,-7,13,9,"#242323")+oval(66,-7,13,9,"#242323")+
      oval(-67,-7,4,3,"#8d7965")+oval(66,-7,4,3,"#8d7965")+
      path(outline,"#322c28",4,"url(#us-canvas)")+
      path("M-84-75l150-11m-145 54 153-7m-142-64 125-7 26 24","#b29b78",1.8)+
      (q==="low"?"":path(outline,"none",1,"url(#us-weave)",.57)+path("M-54-79l4 20-3 35m25-58-3 18 2 38m58-62 3 19-3 43m16-64 2 37 6 22","#312822",1.7,"none",.54))+
      (q==="high"?path("M-14-77q8 18 10 20l-9 28m3-10 12-20m-10-16 11 10","#4f3130",3,"none",.7):"")+
      path("M72-90q25-22 30-5m-28-10 13-3","#9c876d",3)+"</g>";
 }
 function crawler(d,q,move){
   const pose=K.listener(d),[x,y]=at(pose.x,0,pose.z),scale=focal/(camera-pose.z)/120;
   const near=K.entrance(d),[fromX,fromY]=at(near.x,0,near.z);
   const top=q==="high",detail=q!=="low",motion=move?" us-emerge":"";
   const legs=[3,2,1,0].flatMap(i=>[-1,1].map(side=>{
     const root=side*(17+i*3),y0=-18-i*8,knee=side*(50+i*6),y1=-36-i*6,heel=side*(76+i*5),floor=-i*7-2;
     const pair=side+":"+i;
     const phase=(-K.stride(side,i)*206).toFixed(1);
     const femur=`M${root} ${y0}Q${side*(35+i*5)} ${y1-13} ${knee} ${y1}`;
     const tibia=`M${knee} ${y1}q${side*13} 3 ${heel-knee} ${floor-y1}l${side*5} 1`;
     return `<g data-us-leg="${pair}" style="--us-step-delay:${phase}ms">
       <ellipse class="us-pad" data-us-step-contact="${pair}" cx="${heel+side*3}" cy="${floor+2}" rx="9" ry="2.7" fill="url(#us-contact)"/>
       ${path(femur,"#21181d",12-i*.73)}${path(femur,"url(#us-lacquer)",7.4-i*.6)}
       <g class="us-shin" style="transform-origin:${knee}px ${y1}px">
         ${path(tibia,"#291e22",8-i*.56)}${path(tibia,"#796050",4-i*.36)}
         ${detail?path(`M${knee+side*3} ${y1+3}q${side*6} 4 ${side*9} 10`,"#bd9a7d",1.05,"none",.82):""}
         ${path(`M${heel} ${floor}l${side*5} 1 ${side*3} -1m${-side*5} 1 ${side*5} 1`,"#211a1d",1.65)}
       </g>
       ${oval(knee,y1,4.1,3.25,"#46312c")}
       ${detail?oval(knee-side*.6,y1-1.2,2,.77,"#aa8a67"):""}
     </g>`;
   })).join("");
   const armor=Array.from({length:6},(_,i)=>{
     const h=-63+i*8.3,w=17+i*4;
     const outline=`M${-w} ${h+9}Q${-w*.77} ${h-6} 0 ${h-6}T${w} ${h+9}q${-w*.33} 8 ${-w*.8} 3t${-w*1.2} -3Z`;
     let etch="";
     if(detail){
       for(let j=0;j<(top?15:6);j++){
         const u=(j*17%33-16)*w/21,v=h+((j*11+i*3)%11)*.73+2;
         etch+=path(`M${u.toFixed(1)} ${v.toFixed(1)}q${1+j%3} -1 ${2+j%4} .45`,j%4?"#4b3634":"#c8a88f",top?.81:.68,"none",j%4?.78:.54);
       }
     }
     return `<g class="us-armored-section" style="--us-phase:${i*-19}ms">${path(outline,"#271d20",2.3,"url(#us-skin)")}${etch}
       ${detail?path(`M${-w+4} ${h+7}q${w} -11 ${2*w-9} 1`,"#baa087",1.15,"none",.66):""}
       ${top?path(`M${w*.43} ${h+3}l3 3-3 4 5 2`,"#412725",1.35,"none",.76):""}</g>`;
   }).join("");
   return `<g transform="translate(${x} ${y}) scale(${scale})" data-under-shelf-crawler>
    <g class="us-stance${motion}" style="--us-slide-x:${((fromX-x)/scale).toFixed(2)}px;--us-slide-y:${((fromY-y)/scale).toFixed(2)}px;" data-us-last-step="${move?'yes':'no'}">
     ${oval(0,-5,87,14,"url(#us-contact)")}${legs}<g class="us-creature-neck">${armor}
      ${path("M-28-23q6-13 30-10 23 1 27 14l-11 16-35 1z","#2a2025",2.3,"url(#us-skin)")}
      ${path("M-19-12q18-8 39-1L12 1Q-3 7-13 0Z","#312122",2,"#21191e")}
      ${path("M-20-18l-5 11 8 8 2-8m36-11 5 11-8 9-2-8","#94695a",1.4,"#694645")}
      ${oval(-10,-19,3.5,2,"#342328")}${oval(11,-18,3.6,2,"#342328")}
      ${oval(-10,-19,1.3,.81,"#c89e6f")}${oval(11,-18,1.2,.79,"#bf956d")}
      ${path("M-7-10l2 4 2-5m7 0 2 5 2-5","#a68875",1.05)}
      <g data-us-mouth-seep>${path("M1-5q-4 5-.7 9-.7 4-2.3 7 2 3 4 -.5l1-8 4-5Z","#512d2c",.9,"#733a37")}
        ${detail?path("M2-2q-1 5-.1 8l-1 5","#bc735e",.78,"none",.81):""}
        ${top?'<path class="us-mouth-bead" d="M.75 10q-2.6 4-1.8 6.4 2.7 1.8 3.4-1.6Z" fill="url(#us-bead)"/>':""}</g>
     </g></g></g>`;
 }
 function portal(passive){
   const {x,y,w,h}=frame;
   return `<g id="us-return-frame" data-wall-frame="${x},${y},${w},${h}">`+
      rect(x,y,w,h,"url(#us-metal)","#282320",5)+rect(x+9,y+9,w-18,h-10,"#242625")+
     (passive?"":DoorwayView.slot(K.returnRoom,{x:x+9,y:y+9,width:w-18,height:h-10},{cut:"us-return-mask"}))+
     path(`M${x+2} ${y+h-1}h${w-4}`,"#8f7659",4)+"</g>";
 }
 function scene(s,d,hs,q,passive=false,from=null,emerge=false){
   let art=barrier(d,q,passive)+portal(passive),hot="";
   const mount=(id,x,y,w,h,title,object)=>{
     art+=`<g id="v_us_${id}">${object}</g>`;
     if(!passive)hot+=hs("us-"+id,x,y,w,h,title,"v_us_"+id);
   };
   if(passive)return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">${defs+ground(q)}${art}</svg>`;
   const closed=s.phase==="close"||s.phase==="filed",active=s.phase==="waiting"||closed;
   if(active)art+=crawler(d,q,emerge);
   art+=cart(s.cart,q,from);
   art+=line([-2.62,.006,1.63],[1.57,.006,1.63],"#262722",9)+
        line([-2.62,.011,1.63],[1.57,.011,1.63],"#9b8771",2);
   for(const [i,x] of G.rails.entries()){
     const [px,py]=at(x,0,1.92), activeCart=i===s.cart;
     const marker=path(`M${px-45} ${py+14}l16-14h57l16 14z`,"#b1926b",2,activeCart?"#584738":"#473d33")+
       path(`M${px-23} ${py+8}h46`,"#9d805e",2);
     if(!closed)mount("cart"+i,px-73,py-24,146,76,`Roll the cloth trolley to the ${["left","middle","right"][i]} stop`,marker);
     else art+=marker;
   }
   const [lx,ly]=at(2.63,0,1.56);
   const plate=quad(2.37,2.93,1.35,1.72,active?-.024:.017,"url(#us-metal)","#907c62")+
     path(`M${lx-22} ${ly+4}h38m-32 4h31`,"#af9372",1.5)+
     (active?path(`M${lx+32} ${ly-11}l-9 4m8-15-10 5`,"#9ba89a",1.5):"");
   if(!active)mount("plate",lx-42,ly-28,88,68,"Depress the worn spring plate",plate);
   else art+=plate;
   const [tx,ty]=at(d.tray,0,K.reachZ);
   const sleeve=path(`M${tx-39} ${ty+8}l10-21h56l12 21z`,"#8f6e54",2.5,"#67523f")+
     path(`M${tx-24} ${ty-5}h51m-39 3h30`,"#a88b67",1.1);
   if(!active)art+=`<g role="img" aria-label="A folded wax sleeve in the ${d.tray<-.95?"left":d.tray>1?"right":"middle"} stone bay">${sleeve}</g>`;
   if(s.phase==="waiting")mount("approach",tx-64,ty-37,128,76,"Crouch behind the trolley and reach for the pressure sleeve",sleeve);
   else if(s.phase==="close"){
     mount("take",tx-68,ty-47,136,83,"Take Etta’s wax impression from its pressure sleeve",
        sleeve+path(`M${tx-27} ${ty-8}l47-17 15 20-52 13z`,"#513932",2,"#c19571")+
        path(`M${tx-14} ${ty-6}l29-10m-19 14 25-9`,"#735446",1.7));
     mount("retreat",922,609,118,71,"Step back out of the crawler’s sight",path("M939 650l41-7 28 7-28 8z","#7f6c59",1.5,"#4f453a"));
   }else if(s.phase==="filed")art+=sleeve;
   const minute=BorrowedMinuteRoom.entrance(hs); art+=minute.art;hot+=minute.hot;
   hot+=hs("us-out",frame.x,frame.y,frame.w,frame.h,"Return to the back of the bolt","us-return-frame");
   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-under-shelf-phase="${s.phase}" data-door-wall="134,81,1148,493">${defs}<g id="layer-back">${ground(q)}</g><g id="layer-mid">${art}</g><g id="layer-front"></g><g id="hotspots">${hot}</g></svg>`;
 }
 return {scene,at};
})(UnderShelfGeometry,UnderShelf);

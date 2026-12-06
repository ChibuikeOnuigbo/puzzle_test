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
 function crawler(d,q){
   const pose=K.listener(d),[x,y]=at(pose.x,0,pose.z),scale=focal/(camera-pose.z)/120;
   const legs=[3,2,1,0].map((i)=>[-1,1].map(sign=>{
     const u=sign*(17+i*3),v=-18-i*8,k=sign*(55+i*8),b=-26-i*7,xe=sign*(76+i*6),ye=-2-i*7;
     return path(`M${u} ${v}Q${sign*(36+i*6)} ${b-13} ${k} ${b}L${xe} ${ye}l${sign*4} 1`,"#211b1c",10-i*.7)+
       path(`M${u} ${v-2}Q${sign*(36+i*6)} ${b-13} ${k} ${b-1}L${xe} ${ye-2}`,"#796457",5-i*.5)+
       path(`M${k-sign*8} ${b-5}l${sign*8} 4m${4*sign} 4 6 7`,"#bb9a77",1.2)+
       oval(k,b,3.1,2.4,"#4d3b31")+oval(xe,ye+1,9,2.1,"url(#us-contact)");
   }).join("")).join("");
   const armor=Array.from({length:6},(_,i)=>{
     const h=-59+i*8,w=22+i*3;
     return path(`M-${w} ${h+8}q${w} -21 ${2*w} 0l-3 8q-${w} -13 -${w*2-6} 0z`,"#2c211e",2,"url(#us-lacquer)")+
       (q==="low"?"":path(`M-${w-5} ${h+7}q${w-3} -14 ${w*2-11} 0m-${w-5} -8 2 5`,"#b49a7b",1,"none",.58));
   }).join("");
   return `<g transform="translate(${x} ${y}) scale(${scale})" data-under-shelf-crawler>`+
     oval(0,-5,82,12,"url(#us-contact)")+legs+'<g class="us-creature-neck">'+armor+
     path("M-26-20q27-12 51 1l-8 10h-36z","#291c1d",2,"url(#us-lacquer)")+
     path("M-18-13l-7 7 2 5m43-12 5 9-3 2","#9b6854",2.2)+
     oval(-10,-16,2.7,1.5,"#d9ad7f")+oval(9,-16,2.7,1.5,"#d9ad7f")+
     path("M-19-12l-6 8 5 4m35-12 7 8-6 4m-23-8 3 8","#594036",2.4)+
     (q==="high"?path("M22-15l-4 5 3 6-1 8m-26-14 3 8","#9b473d",1.7):"")+"</g></g>";
 }
 function portal(passive){
   const {x,y,w,h}=frame;
   return `<g id="us-return-frame" data-wall-frame="${x},${y},${w},${h}">`+
      rect(x,y,w,h,"url(#us-metal)","#282320",5)+rect(x+9,y+9,w-18,h-10,"#242625")+
     (passive?"":DoorwayView.slot(K.returnRoom,{x:x+9,y:y+9,width:w-18,height:h-10},{cut:"us-return-mask"}))+
     path(`M${x+2} ${y+h-1}h${w-4}`,"#8f7659",4)+"</g>";
 }
 function scene(s,d,hs,q,passive=false,from=null){
   let art=barrier(d,q,passive)+portal(passive),hot="";
   const mount=(id,x,y,w,h,title,object)=>{
     art+=`<g id="v_us_${id}">${object}</g>`;
     if(!passive)hot+=hs("us-"+id,x,y,w,h,title,"v_us_"+id);
   };
   if(passive)return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">${defs+ground(q)}${art}</svg>`;
   const closed=s.phase==="close"||s.phase==="filed",active=s.phase==="waiting"||closed;
   if(active)art+=crawler(d,q);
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

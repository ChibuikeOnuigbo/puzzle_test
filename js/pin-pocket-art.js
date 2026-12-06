/* The drawn paper, hinge and registering pins are the room's actual clues. */
"use strict";
const PinPocketArt=(M=>{
 const wall=[92,85,1190,526];
 const R=(x,y,w,h,f,s="none",sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
 const P=(d,f,s="none",sw=1,o=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${sw}" opacity="${o}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const E=(x,y,rx,ry,f,o=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" opacity="${o}"/>`;
 const screw=(x,y)=>E(x,y,4.2,3.3,"#332921")+E(x,y-.6,2.78,2.2,"#ab9870")+P(`M${x-1.8} ${y}l3.8-1`,"none","#63503d",.88);
 const matrix=(bool,w)=>bool.reduce((r,n,i)=>{
    if(n)r.push("row "+(Math.floor(i/w)+1)+", column "+(i%w+1));
    return r;
 } ,[]).join("; ");
 function frame(id,dest,x,y,width,floor){
  const dim={x,y,width,height:floor-y};
  return `<g data-wall-frame="${[x-12,y-12,width+24,floor-y+12].join(",")}">${RoomArt.threshold(id,dim,{arch:false,leaf:false,open:true,stone:"#796350",receiving:dest})}</g>`;
 }
 function entry(hs){
   const id="pp-entry",x=1022,y=242,width=134,floor=527;
   return {art:frame(id,M.vest,x,y,width,floor),hit:RoomArt.doorHit(hs,id,{x,y,width,height:floor-y},"Enter the press anteroom")};
 }
 function sheet(bits,cols,rows,x,y,w,h,q,kind){
   const W=(j)=>w*(.9+.10*j/rows),point=(u,v)=>[x+(u/cols-.5)*W(v),y+h*v/rows];
   const end=[point(0,0),point(cols,0),point(cols,rows),point(0,rows)],dot=(n)=>point(n%cols+.5,Math.floor(n/cols)+.5);
   const set=kind==="pins";
   let svg=`<g data-pp-grid="${cols},${rows}" data-pp-${kind}="${bits.map(n=>n?1:0).join("")}"
       role="img" aria-label="${set?"Fixed registration pins":"Open punched holes"}: ${matrix(bits,cols)}">`;
   const edge=(i)=>[end[i][0],end[i][1]].join(" ");
   svg+=P(`M${edge(0)}L${edge(1)} ${edge(2)} ${edge(3)}Z`,set?"url(#pp-iron)":"url(#pp-sheet)",set?"#352c2a":"#504037",set?4.6:3.1);
   if(q!=="low"){
    svg+=`<polygon points="${end.map(p=>p.join(",")).join(" ")}" fill="url(#pp-paper-grain)" opacity=".33" style="mix-blend-mode:soft-light"/>`;
    svg+=P(`M${end[0][0]+12} ${y+9}q52-7 115-1m29 6h28m-136 ${h*.64} 62-5`,"none",set?"#b9977c":"#785844",1.4,.58);
   }
   const [xx,yy]=point(.12,.10);
   svg+=P(`M${xx+13} ${yy+1}h-13v14`,"none",set?"#d4a979":"#936045",2.2,.91);
   for(let r=1;r<rows;r++){
    const a=point(0,r),b=point(cols,r);
    svg+=P(`M${a.join(" ")}L${b.join(" ")}`,"none","#8f6c54",.79,set?.46:.59);
   }
   for(let c=1;c<cols;c++){
    const a=point(c,0),b=point(c,rows);
    svg+=P(`M${a.join(" ")}L${b.join(" ")}`,"none","#8f6c54",.82,set?.46:.59);
   }
   for(let i=0;i<bits.length;i++){
    if(!bits[i])continue;
    const [px,py]=dot(i),hi=cols===8?6.7:10.4;
    if(set)svg+=E(px+2,py+3,hi+3,hi*.61,"#1f1d1d",.76)+P(`M${px-hi+3} ${py+1}v-10h${(hi-3)*2}v10Z`,"#80644e","#40362f",2.05)+E(px,py-10,hi-3,hi*.48,"#ad8f64");
    else svg+=E(px,py+.5,hi+1,hi*.67,"#ac9472",.61)+E(px,py,hi,hi*.57,"#473733")+E(px-1,py+.4,hi*.69,hi*.49,"#2b2325");
   }
   return svg+"</g>";
 }
 function controls(add,s){
   const lever=(x,y,turn,accent="#ac8c66")=>`<g transform="translate(${x} ${y}) rotate(${turn})">${E(0,5,31,19,"#3a2d2b",.67)}
      ${R(-29,-15,58,38,"#51483d","#332929",3.1)}
      ${P("M0 9V-19l13-13","none","#282428",10)}
      ${P("M0 9V-19l13-13","none",accent,4.8)}
      ${E(14,-32,8,6.7,"#815947")}${screw(-22,16)}${screw(22,17)}</g>`;
   if(s.done)return;
   if(!s.held){
    add("fold-0",873,204,133,99,"Fold along the upright crease",lever(927,263,0));
    add("fold-1",876,312,131,91,"Fold along the crosswise crease",lever(930,357,92));
    if(s.axis>=0&&!s.closed)add("close",840,409,166,82,"Close the other leaf",lever(920,459,185));
    if(s.closed){
     add("rotate",853,408,148,81,"Turn the packet one quarter",E(918,458,37,29,"#211d22")+
       E(918,453,33,25,"#8f7155")+P("M901 459q1-25 26-18l6 7-7 11","none","#d8b48b",2.8));
     add("press",852,529,167,86,"Lower the press onto the registration pins",lever(932,586,262));
    }
    if(s.axis>=0)add("open",359,531,127,91,"Undo the folds",lever(422,581,0,"#a99877"));
   }
   if(s.held)add("record",598,527,170,82,"Keep the folded witness packet",
       P("M625 548l118-10 10 43-133 11Z","#a58366","#4b3740",3)+P("M633 559l91-5m-87 20 65-4","none","#dcc798",1.6)+E(710,573,10,7,"#713940"));
 }
 function scene(room,s,e,hs,q,preview=false){
    const low=q==="low";let art="",spots="";
    const add=(id,x,y,w,h,label,prop)=>{
      art+=`<g id="v_pp-${id}">${prop}</g>`;
      if(!preview)spots+=hs("pp-"+id,x,y,w,h,label,"v_pp-"+id);
    };
    function door(to,x,y,width,label){
      if(preview)return;
      const id="pp-to-"+to;
      art+=frame(id,to,x,y,width,526);
      spots+=RoomArt.doorHit(hs,id,{x,y,width,height:526-y},label);
    }
    if(room===M.vest){
       door(M.home,135,225,146,"Return to the Level Table");
       door(M.desk,805,222,147,"Enter the folding press");
       door(M.wall,1004,222,148,"Enter the pin register");
       art+=FurnitureArt.table("pp-clerks-table",{x:354,y:425,w:371,depth:39,splay:19,floor:553,style:"workshop",material:"oak"});
       art+=P("M366 441l132-17 124 2 74 24-279 14Z","#4d382f","#342a2a",2.4);
       if(!preview&&!s.source)add("take",406,341,243,116,"Pick up the perforated transfer sheet",
         sheet(e.holes,8,8,527,358,186,86,q,"packet"));
       art+=R(430,232,240,87,"#493934","#30262a",3)+P("M450 257q56-26 165-9m-171 42 169-23","none","#8a6b54",1.5,.7);
    }else if(room===M.wall){
       door(M.vest,133,224,150,"Return to the perforated sheet");
       if(!preview){const entry=CoatShadeRoom.entry(hs);art+=entry.art;spots+=entry.hit;}
       art+=FurnitureArt.table("pp-register-table",{x:408,y:436,w:458,depth:43,splay:17,floor:580,style:"workshop",material:"oak"});
       art+=P("M429 417h409l-15 32H441Z","#795c49","#473733",3)+P("M479 212h322l17 218H470Z","url(#pp-wood)","#302729",5);
       art+=preview?R(509,249,248,147,"#4c4440","#81705c",4):sheet(e.witness,4,4,640,228,269,194,q,"pins");
       art+=screw(489,223)+screw(793,226)+screw(485,413)+screw(799,416);
    }else{
       door(M.vest,133,224,150,"Return to the packet anteroom");
       art+=FurnitureArt.table("pp-press-bench",{x:383,y:468,w:600,depth:43,splay:22,floor:640,style:"workshop",material:"oak"});
       art+=P("M394 211h437l28 276H366Z","url(#pp-wood)","#2d262b",7)+
          P("M408 218h409l28 261H380Z","url(#pp-iron)","#9c7e62",3.2)+
          P("M902 228h59v181l-7 115h-55Z","#51483d","#342a2c",5);
       for(const [x,y] of [[410,223],[819,222],[395,463],[832,461],[907,235],[957,408]])art+=screw(x,y);
       if(!preview&&s.source&&!s.done){
         const cols=s.axis<0?8:4,rows=s.closed?4:8;
         const ink=s.axis<0?e.holes:s.closed?M.folded(e.holes,s.axis,s.turn):M.first(e.holes,s.axis);
         const width=s.closed?254:s.axis<0?376:241;
         art+=`<g data-pp-leaf>${sheet(ink,cols,rows,616,s.closed?241:225,width,s.closed?209:240,q,"form")}`;
         if(s.axis<0)art+=P("M615 228v239M426 348h377","none","#b2785d",1.65,.85);
         if(s.axis>=0&&!s.closed)art+=P("M508 348h213","none","#b2785d",1.9,.76);
         art+="</g>";
       }
       if(!preview&&s.source)controls(add,s);
       if(!preview&&!s.source)art+=P("M454 261h326v173H454Z","none","#a08b73",1.3,.41);
    }
    const grain=low?"":`<pattern id="pp-plaster" width="418" height="329" patternUnits="userSpaceOnUse"><image href="art/service-interiors/plaster-${q}.webp" width="418" height="329" preserveAspectRatio="none"/></pattern>
      <pattern id="pp-paper-grain" width="102" height="86" patternUnits="userSpaceOnUse"><image href="art/service-interiors/plaster-${q}.webp" width="102" height="86" preserveAspectRatio="none"/></pattern>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-pin-pocket="${room}" data-door-wall="${wall.join(",")}">
      <defs>${grain}<linearGradient id="pp-wall" x2="36%" y2="100%"><stop stop-color="#514741"/><stop offset=".49" stop-color="#524443"/><stop offset="1" stop-color="#343138"/></linearGradient>
      <linearGradient id="pp-wood" x2="45%" y2="100%"><stop stop-color="#7b644f"/><stop offset=".46" stop-color="#584331"/><stop offset="1" stop-color="#382d26"/></linearGradient>
      <linearGradient id="pp-iron" x2="40%" y2="100%"><stop stop-color="#766a5b"/><stop offset=".42" stop-color="#584c43"/><stop offset="1" stop-color="#332b30"/></linearGradient>
      <linearGradient id="pp-sheet" x1="3%" y1="9%" x2="66%" y2="94%"><stop stop-color="#bf9e73"/><stop offset=".41" stop-color="#9b7d60"/><stop offset="1" stop-color="#81664e"/></linearGradient>
      <radialGradient id="pp-cut" r="75%"><stop offset=".43" stop-color="#261c25" stop-opacity="0"/><stop offset="1" stop-color="#1e1b20" stop-opacity=".66"/></radialGradient></defs>
      <g id="layer-back">${R(0,0,1280,720,"url(#pp-wall)")}
      ${low?"":`<rect x="92" y="85" width="1098" height="441" fill="url(#pp-plaster)" opacity=".54" style="mix-blend-mode:soft-light"/>`}
      ${P("M0 720l92-194h1098l90 194Z","#382f30","#2a262b",3)}
      ${P("M65 587h1156m-1191 71h1227m-942 61 132-193m200 193 2-193m389 193-155-193","none","#25232a",4)}
      ${P("M93 152h1096M93 169h1096","none","#8e775e",3,.58)}
      ${FixtureLight.hang("pin-pocket-lamp",624,148,{roof:38,wide:.94,enamel:"#534d46",spill:[624,516,267]})}
      </g><g id="layer-mid">${art}</g><g id="layer-front" pointer-events="none">${R(0,0,1280,720,"url(#pp-cut)")}</g><g id="hotspots">${spots}</g></svg>`;
 }
 return {scene,entry};
})(PinPocket);

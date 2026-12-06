"use strict";
const BlindIntervalArt=(F=>{
  const R=(x,y,w,h,f,s="none",v=1,m="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${v}" ${m}/>`;
  const P=(d,f,s="none",v=1,m="")=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${v}" stroke-linecap="round" stroke-linejoin="round" ${m}/>`;
  const E=(x,y,a,b,f,m="")=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${m}/>`;
  const G=(id,a,m="")=>`<g id="v-bi-${id}" ${m}>${a}</g>`;
  const wall=[76,58,1204,535],back=[114,184,158,351],cross=[962,164,183,371],entryFrame=[984,194,145,324];
  const iron="url(#bi-iron)",wallCol="url(#bi-wall)",warm="url(#bi-copper)";
  const pinWidths={short:42,fork:53,long:66};
  const pinShape={short:"M0 6h6V2h30l6 4v12l-6 4H6v-4H0Z",fork:"M0 2h53v7H34v6h19v7H0Z",long:"M0 9h52l1-7h9l4 10-4 10h-9l-1-7H0Z"};
  const plate=(id,fill="#322624",line="#9b8b65",w=1.5)=>P(pinShape[id],fill,line,w);
  const bolt=(x,y)=>E(x,y,3.6,3.7,"#242624")+P(`M${x-2} ${y+1}l4-2`,"none","#c0ab86",.7);
  const dark=(x,y,w,h)=>E(x,y,w,h,"url(#bi-shadow)");
  function doorway(id,[x,y,w,h],to,passive,shutter=""){
    const cut="bi-cut-"+id;
    return G(id,`<defs><clipPath id="${cut}">${R(x+11,y+11,w-22,h-11,"white")}</clipPath></defs>`+
      R(x,y,w,h,id==="entry"?"#665e50":wallCol,"#242423",6)+R(x+8,y+8,w-16,h-8,"#1a2020","#776958",2)+
      (passive?"":DoorwayView.slot(to,{x:x+11,y:y+11,width:w-22,height:h-11},{cut}))+
      (shutter?`<g clip-path="url(#${cut})">${shutter}</g>`:"")+
      P(`M${x-3} ${y+h}h${w+6}m-${w+3} -4V${y+2}h${w}v${h-6}`,"none","#827762",2)+
      bolt(x+6,y+16)+bolt(x+w-7,y+16),`data-wall-frame="${[x,y,w,h]}"`);
  }
  function entry(h){
    return {art:doorway("entry",entryFrame,F.main,false),hot:h("bi-entry",...entryFrame,"Enter the interval chamber","v-bi-entry")};
  }
  function shell(shelter,q){
    const x=shelter?730:602;
    return R(0,0,1280,720,"#222625")+P("M76 58h1128v477H76Z",wallCol,"#232624",3)+
      P("M76 535h1128l76 185H0Z","#363532","#202220",3)+
      (q==="low"?"":P("M76 58h1128v477H76ZM76 535h1128l76 185H0Z","url(#bi-texture)","none",1,'opacity=".5" style="mix-blend-mode:soft-light"'))+
      Array.from({length:8},(_,i)=>{
        const y=148+i*45;
        return P(`M78 ${y}h1124`,"none","#272a27",1.4,'opacity=".67"')+
          Array.from({length:6},(_,j)=>P(`M${164+j*178+(i%2)*45} ${y}v44`,"none","#2b2a26",1.25,'opacity=".53"')).join("");
      }).join("")+
      P("M76 536h1128M52 591h1178M36 643h1212M283 535l-107 185m302-185-29 185m259-185 18 185m225-185 75 185","none","#242622",2.5)+
      P("M79 144h1121m-1121 6h1121","none","#282a27",4.5)+
      FixtureLight.hang("bi-lamp",x,130,{wide:1.06,roof:58,enamel:"#5b5144",spill:[x,404,302]});
  }
  function roller(cx,y,d){
    return G(d>0?"feed":"rewind",
      dark(cx+3,y+13,46,25)+E(cx,y,38,26,warm)+E(cx,y,30,19,"#3c3027")+
      P(`M${cx-13*d} ${y}h${26*d}l${-10*d}-8m${10*d} 8l${-10*d} 8`,"none","#d1aa77",3.2)+
      bolt(cx-31,y)+bolt(cx+31,y));
  }
  function press(t,q){
    const dial=F.draw(t).phase;
    const crease=P("M388 231h15m-15 8h12m334 273h10m-22-2h13", "none","#a28c66",1.6,'opacity=".4"');
    const pipe=P("M613 196v-29q0-12 13-12h299q14 0 14 14v126q0 16 13 16h11","none","#232824",12)+
      P("M613 196v-29q0-12 13-12h299q14 0 14 14v126q0 16 13 16h11","none","#797059",3.4)+
      [686,838,909].map(x=>R(x,147,9,15,iron,"#37352f",2)).join("");
    const a=pipe+dark(584,599,250,35)+
      P("M393 196h334l35 21v318l-35 24H393l-28-22V217Z",iron,"#202523",6)+
      P("M400 210h319l25 16v293l-21 20H400l-20-16V228Z","none","#91856d",1.9)+
      (q==="low"?"":P("M399 213h322l20 14v292l-19 17H401l-19-14V228Z","url(#bi-texture)","none",1,'opacity=".45" style="mix-blend-mode:soft-light"'))+
      P("M389 546h38l-10 60h-30Zm304 0h34l14 60h-32ZM427 581h275v9H427Z",iron,"#222422",3)+
      R(414,232,300,127,"#272b29","#78664c",3)+R(425,243,278,106,"#1c211f","#4e5549",2)+
      R(440,260,248,70,"#837253","#2d2c25",2)+R(443,263,242,64,"url(#bi-strip)","none",1)+
      [442,668].map(x=>P(`M${x} 253h20v83h-20Z`,iron,"#39372e",1.6)).join("")+
      Array.from({length:13},(_,i)=>R(457+17*i,268,5,4,"#35362e"))+R(459,277,209,1,"#362e25", "none", 1, 'opacity=".48"')+
      P("M453 311h218","none","#675238",2.8)+
      F.stops.map((_,i)=>{
        const x=454+i*54;
        return P(`M${x} 294v26`,"none",i===t.e.deck?"#dac29a":"#5a4935",2)+
          (i===t.e.deck?P(`M${x-8} 284l8-5 8 5`,"none","#b9ad8e",1.7):"");
      }).join("")+
      P("M447 331q114-5 233 0","none","#5c6658",1.5)+
      P("M446 295l8-10 8 10-8 5Z","#e3bf7d","#352b23",1.4,`data-bi-dial="" transform="translate(${dial*54} 0)"`)+
      roller(479,404,-1)+roller(649,404,1)+
      P("M411 453h305v67H411Z","#38382f","#8a7658",2)+
      F.pins.map(({id},i)=>{
        const x=432+i*95,picked=t.s.pin===id,held=picked&&t.s.hold;
        return G(id,R(x-10,463,82,45,"#282d28",picked?"#bda77a":"#605945",1.8)+
          `<g transform="translate(${x+(66-pinWidths[id])/2} 473)">${plate(id,held?"#211d19":picked?"#c09a65":"#726a56",held?"#554839":"#a2916f")}</g>`);
      }).join("")+
      [391,730].map(x=>bolt(x,221)+bolt(x,524)).join("")+crease;
    return a;
  }
  function crossing(t,q,passive){
    const {gate,deck}=F.draw(t),x=cross[0],y=cross[1];
    const plateY=(1-deck)*75;
    const shade=R(x+10,y+12,163,356,iron,"#2c2823",5)+
      Array.from({length:13},(_,i)=>P(`M975 ${y+28+i*25}h157`,"none","#4d3e31",2.2)).join("")+
      R(974,y+333,159,22,warm,"#6c604c",1.5)+
      (q==="low"?"":R(975,y+20,157,251,"url(#bi-texture)","none",1,'opacity=".45" style="mix-blend-mode:soft-light"'))+
      bolt(990,y+343)+bolt(1121,y+343);
    const shutter=`<g data-bi-shutter="" transform="translate(0 ${-(gate*357)})">${shade}</g>`;
    return doorway("cross",cross,F.witness,passive,shutter)+
      `<defs><clipPath id="bi-well">${P("M922 535h244l42 120H917Z","white")}</clipPath></defs>`+
      P("M922 535h244l42 120H917Z","#171c1b","#544e41",2)+
      P("M938 535h200m-222 120h283","none","#958564",4)+
      `<g clip-path="url(#bi-well)"><g data-bi-deck="" transform="translate(0 ${plateY})">`+
      P("M947 536h199l38 104H929Z",iron,"#252523",3)+
      P("M945 549h207m-210 13h214m-215 16h221m-224 16h230m-232 20h240m-243 17h251","none","#827158",2)+
      P("M947 538h199m-215 99h253","none",deck>.99?"#cdbd93":"#6e624e",2.8,'data-bi-sill=""')+'</g></g>'+
      G("brace",P("M829 347h94v151h-94Z",iron,"#222423",3)+R(840,379,74,43,"#272924","#8e7d5d",1.4)+
        `<g transform="translate(${842+(68-pinWidths[t.e.pin])/2} 389)">${plate(t.e.pin,t.s.hold?"#b29160":"#141b18","#b6a378",2.2)}</g>`+
        P("M925 386h30v36h-30","none",t.s.hold?"#bd9b5d":"#66624f",5)+
        bolt(840,359)+bolt(913,359)+bolt(840,480)+bolt(913,480)+
        (t.s.pin&&!t.s.hold?`<g data-bi-loose="" transform="translate(851 448)">${plate(t.s.pin,"#9a8058")}</g>`:""));
  }
  function refuge(t,q){
    const hand=(x,y,r,k)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})" opacity=".83">`+
      P("M-21 8 -22-16q1-8 6-3l5 15-2-29q2-9 6-2l5 24 2-35q4-7 7 0l1 34 8-26q5-5 6 3l-4 31 11-8q8-1 4 6L17 16 7 30-7 30Z","#925b43","#a76a53",1.1)+
      P("M-12 10q21-9 30 1M-5 21l15-9","none","#5a4839",1.5)+"</g>";
    return dark(690,604,390,30)+R(400,215,550,314,"#44443a","#272b29",8)+
      (q==="low"?"":R(408,223,534,302,"url(#bi-texture)","none",1,'opacity=".5" style="mix-blend-mode:soft-light"'))+
      hand(558,314,-9,1.17)+hand(633,337,22,.84)+hand(784,316,-24,1.02)+hand(862,362,15,.71)+
      P("M456 463h466l40 54H418Z",iron,"#262625",4)+P("M430 517h520v22H430Z",warm,"#302923",2.7)+
      P("M445 539h28l-11 66h-29Zm460 0h28l12 66h-26Z",iron,"#272625",3)+
      P("M465 545h456","none","#3d342a",4)+
      P("M482 485q35-29 97-18l20 25-42 14-86-3Z","#6b7260","#414539",2.2)+
      (q==="low"?"":`<pattern id="bi-linen" width="134" height="93" patternUnits="userSpaceOnUse"><image href="art/bath-furnishings/linen-${q}.webp" width="134" height="93"/></pattern>`+
        P("M482 485q35-29 97-18l20 25-42 14-86-3Z","url(#bi-linen)","none",1,'opacity=".43" style="mix-blend-mode:soft-light"'))+
      P("M824 472l53 1 23 31-60-5-22-9Z","#78705a","#3c443a",2)+
      (t.s.filed?"":G("file",P("M650 480l77-7 28 25-76 9Z","#b3a381","#594a38",2)+
        P("M673 486l47-4m-40 11 52-4m-37 10 44-6","none","#6d5944",1.4)))+
      G("sit",P("M495 486l17-8m15 12 41-9m281 1 20-1","none","#aaa081",1.4));
  }
  function scene(t,hs,q,shelter=false,passive=false,extension=null){
    const tex=q==="low"?"":`<pattern id="bi-texture" width="378" height="252" patternUnits="userSpaceOnUse"><image href="art/service-interiors/wet-stone-${q}.webp" width="378" height="252" preserveAspectRatio="none"/></pattern>`;
    const defs=`<defs>${tex}
      <linearGradient id="bi-wall" x2="20%" y2="100%"><stop stop-color="#4a4d45"/><stop offset="1" stop-color="#373c36"/></linearGradient>
      <linearGradient id="bi-iron" x2="36%" y2="100%"><stop stop-color="#747465"/><stop offset=".45" stop-color="#4b4a3e"/><stop offset=".75" stop-color="#4e483c"/><stop offset="1" stop-color="#39372f"/></linearGradient>
      <linearGradient id="bi-copper" x2="25%" y2="100%"><stop stop-color="#b99b6d"/><stop offset="1" stop-color="#62513d"/></linearGradient>
      <linearGradient id="bi-strip" x2="0" y2="100%"><stop stop-color="#65553f"/><stop offset=".23" stop-color="#baa57c"/><stop offset=".68" stop-color="#9f8a62"/><stop offset="1" stop-color="#786748"/></linearGradient>
      <radialGradient id="bi-shadow"><stop stop-color="#131815" stop-opacity=".7"/><stop offset="1" stop-color="#171917" stop-opacity="0"/></radialGradient>
      </defs>`;
    const h=(id,x,y,w,d,l)=>hs("bi-"+id,x,y,w,d,l,"v-bi-"+id);
    let hot=h("return",...back,shelter?"Return to the interval chamber":"Return to the night tally");
    if(shelter){
      if(!t.s.filed)hot+=h("file",642,464,120,47,"Read the note under the workers’ handprints");
      hot+=h("sit",475,462,135,53,"Touch the worn blanket");
    }else{
      hot+=h("rewind",429,371,98,67,"Rewind one stop")+h("feed",599,371,98,67,"Advance one stop");
      if(!t.s.hold){
        hot+=h("brace",818,340,113,157,"Try the brace in the worn socket");
        for(const [i,{id}]of F.pins.entries())hot+=h(id,420+i*95,458,85,56,`Pick up the ${id} brace`);
      }
      hot+=h("cross",...cross,"Cross to the workers’ shelter");
    }
    const walk=passive?"":G("walk",P("M148 581h100l10 11-10 24H138Z",iron,"#302d26",2)+
      P("M165 602h61m-8-7 8 7-8 7", "none","#d0b98e",2.6));
    if(extension?.hot)hot+=extension.hot;
    if(!passive)hot+=h("walk",128,565,139,57,"Walk this room in first person");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-blind-interval="${shelter?"shelter":"press"}" data-door-wall="${wall}">${defs}
      <g id="layer-back">${shell(shelter,q)+doorway("return",back,shelter?F.main:F.home,passive)+(extension?.art||"")}</g>
      <g id="layer-mid"><g id="bi-props">${(shelter?refuge(t,q):press(t,q)+crossing(t,q,passive))+walk}</g></g>
      <g id="layer-front"></g><g id="hotspots">${passive?"":hot}</g></svg>`;
  }
  return {scene,entry};
})(BlindInterval);

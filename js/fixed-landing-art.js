"use strict";
const FixedLandingArt=(F=>{
  const R=(x,y,w,h,f,s="none",v=1,m="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${v}" ${m}/>`;
  const P=(d,f,s="none",v=1,m="")=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${v}" stroke-linecap="round" stroke-linejoin="round" ${m}/>`;
  const E=(x,y,a,b,f,s="none",v=1,m="")=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${s}" stroke-width="${v}" ${m}/>`;
  const G=(id,art)=>`<g id="v-fl-${id}">${art}</g>`;
  const metal="url(#fl-iron)",bronze="url(#fl-bronze)",clay="url(#fl-stone)";
  const wall=[106,67,1179,518],exit=[143,198,160,320],next=[979,195,154,323];
  const gauges=[518,701],waterMin=408,waterSpan=192,levelY=x=>waterMin-x*waterSpan;
  const spot=(x,y)=>E(x,y,4.7,4.6,"#3b3329","#a08b66",.8)+P(`M${x-2} ${y+1}l4-2`,"none","#bca991",.7);
  function portal(label,frame,to,passive){
    const [x,y,w,h]=frame,cut="fl-cut-"+label;
    return `<g id="v-fl-${label}" data-wall-frame="${frame.join(",")}"><defs><clipPath id="${cut}">${R(x+11,y+12,w-22,h-12,"#fff")}</clipPath></defs>`+
      R(x,y,w,h,clay,"#2e2925",6)+R(x+9,y+9,w-18,h-9,"#292c2b","#685e50",2)+
      (passive?"":DoorwayView.slot(to,{x:x+11,y:y+12,width:w-22,height:h-12},{cut}))+
      P(`M${x+3} ${y+h-1}h${w-6}m-${w-10} -5v-${h-16}h${w-14}v${h-16}`,"none","#8a7964",2)+'</g>';
  }
  function materials(q){
    return q==="low"?"":`<pattern id="fl-peat" width="369" height="231" patternUnits="userSpaceOnUse"><image href="art/service-interiors/wet-stone-${q}.webp" width="369" height="231" preserveAspectRatio="none"/></pattern>
      <pattern id="fl-steel" width="338" height="296" patternUnits="userSpaceOnUse"><image href="art/fixed-landing/steel-${q}.webp" width="338" height="296" preserveAspectRatio="none"/></pattern>`;
  }
  const material=(q,d,which,a)=>q==="low"?"":P(d,`url(#fl-${which})`,"none",1,`style="mix-blend-mode:soft-light" opacity="${a}" pointer-events="none"`);
  function gaugesArt(t){
    let art="";
    for(const [i,x]of gauges.entries()){
      const y=levelY(t.e.witness[i]),lev=levelY(F.drawn(t)[i]),stripWidth=60;
      art+=R(x-49,206,98,223,bronze,"#342f26",4)+R(x-30,218,60,190,"#202929","#90856d",2)+
        `<clipPath id="fl-glass-${i}">${R(x-29,219,58,188,"white")}</clipPath>`+
        `<g clip-path="url(#fl-glass-${i})">${R(x-29,lev,58,waterMin-lev,"url(#fl-water)","none",1,`data-fl-water="${i}"`)}`+
        P(`M${x-30} ${lev}h${stripWidth}`,"none","#c2d4a5",2.3,`data-fl-meniscus="${i}"`)+
        P(`M${x-22} 219l-2 190m11-190v187m40-187 2 190`,"none","#c6cdb1",2.6,'opacity=".23"')+'</g>'+
        [0,1,2,3,4,5,6,7].map(j=>P(`M${x-42} ${238+j*21}h8m72 0h-8`,"none","#747256",1.2)).join("")+
        P(`M${x-42} ${y-6}l12 6-12 6m84-12-12 6 12 6`,"none","#e0ba85",2.6,`data-fl-scratch="${i}" data-level="${t.e.witness[i]}"`)+
        R(x-39,209,78,11,metal,"#4e4939",2)+R(x-39,407,78,15,metal,"#4e4939",2)+spot(x-39,224)+spot(x+39,226);
    }
    return art;
  }
  function wheel(id,x,y,mark,bridge){
    return G(id,E(x+4,y+6,37,27,"#202624")+E(x,y,34,25,metal,"#292820",3)+
      E(x,y,26,19,"#484639","#ac8e65",2.2)+
      P(`M${x-22} ${y}h44m-${44/2} -15v30`,"none",bridge?"#6d9781":"#b1936c",3.7,
        `transform="rotate(${mark} ${x} ${y})"`)+E(x,y,7,5,"#8c7957","#463d31",1.3));
  }
  function base(s,q,archive){
    let art=R(0,0,1280,720,"#282627")+R(wall[0],wall[1],wall[2]-wall[0],wall[3]-wall[1],clay)+
      material(q,"M106 67h1073v451H106Z","peat",".7")+
      P("M106 518h1073l101 202H0Z","#4d473f","#262825",3)+
      material(q,"M106 518h1073l101 202H0Z","peat",".68");
    for(let i=0;i<11;i++){
      const y=153+i*32;
      art+=P(`M110 ${y}h1065`,"none","#34332d",1.35,'opacity=".62"')+
        [250,410,570,730,890,1050].map(x=>P(`M${x+(i%2)*28} ${y}v30`,"none","#34342f",1.35,'opacity=".65"')).join("");
    }
    art+=P("M106 515h1073M75 580h1134M40 650h1206M444 518l-91 202m355-202 23 202m226-202 129 202","none","#34312e",2.4)+
      P("M331 245h-14v235h24m540-238h29v251h-25","none","#323330",12)+
      P("M331 245h-14v235h24m540-238h29v251h-25","none","#776b54",3);
    return art+FixtureLight.hang("fl-lamp",archive?710:610,166,{wide:.95,roof:67,enamel:"#615a47",spill:[archive?710:610,423,231]});
  }
  function scene(t,hs,q,archive=false,passive=false,entry=null){
    const defs=`<defs>
      <linearGradient id="fl-stone" x2="38%" y2="100%"><stop stop-color="#4e504b"/><stop offset="1" stop-color="#373937"/></linearGradient>
      <linearGradient id="fl-iron" x2="65%" y2="100%"><stop stop-color="#737464"/><stop offset=".47" stop-color="#514f43"/><stop offset="1" stop-color="#3e3b36"/></linearGradient>
      <linearGradient id="fl-bronze" x2="17%" y2="100%"><stop stop-color="#ae9875"/><stop offset=".45" stop-color="#837255"/><stop offset="1" stop-color="#5b4a3b"/></linearGradient>
      <linearGradient id="fl-water" x2="0" y2="100%"><stop stop-color="#6a916f"/><stop offset=".57" stop-color="#4c6a61"/><stop offset="1" stop-color="#283e3d"/></linearGradient>
      <radialGradient id="fl-shadow"><stop stop-color="#1e201e" stop-opacity=".83"/><stop offset="1" stop-color="#211f21" stop-opacity="0"/></radialGradient>
      ${materials(q)}
    </defs>`;
    const h=(id,x,y,w,d,l)=>hs("fl-"+id,x,y,w,d,l,"v_fl-"+id);
    const back=archive?portal("back",exit,F.room,passive):portal("out",exit,F.home,passive);
    let hot=archive?h("back",...exit,"Return to the pressure lantern"):h("out",...exit,"Return to the uncropped plan");
    let a="",door="";
    if(archive){
      a=E(694,616,287,29,"url(#fl-shadow)")+
        P("M486 415h371l39 83H457ZM474 504h407v22H474Z",bronze,"#332e2a",4)+
        material(q,"M486 415h371l39 83H457Z","steel",".76")+
        P("M484 525h32l-13 92h-27Zm339 0h29l13 92h-29Z",metal,"#2d2e29",4)+
        P("M505 583h330m-419 36h497","none","#423c33",5)+
        (entry?.art?"":P("M901 218h201v215H901Z",clay,"#302e29",4)+P("M922 237h159v171H922Z","#2b3a3d","#625943",2)+
        P("M922 374q61-61 91-34t69 5v63H922Z","#465851")+P("M920 383q35-17 65-9t93-20","none","#6b8780",1.5));
      if(entry?.art){a+=entry.art;hot+=entry.hot;}
      if(!t.s.filed)a+=G("record",P("M589 440l144-18 50 42-154 20Z","#c2b392","#63513e",2)+
        P("M615 446l75-10m-64 25 88-13m-79 22 84-13m-31 13 45-8","none","#785c45",2)+
        E(758,448,7,4,"#735044"))+E(574,485,25,7,"#5b473e");
      if(!passive&&!t.s.filed)hot+=h("record",581,411,211,83,"Take the tally left below the fixed landing");
    }else{
      door=t.s.open?portal("in",next,F.proof,passive):
        G("shutter",R(next[0],next[1],next[2],next[3],metal,"#332e29",5)+
          material(q,`M${next[0]} ${next[1]}h${next[2]}v${next[3]}h-${next[2]}Z`,"steel",".73")+
          [0,1,2,3,4,5,6,7,8].map(i=>P(`M984 ${224+i*32}h143`,"none","#454035",1.8)).join("")+
          P("M992 211h127v295H992Z","none","#938368",1.8));
      a=E(617,632,294,29,"url(#fl-shadow)")+
        P("M406 191h411l18 24v305H390V216Z",metal,"#2c2a26",4)+
        material(q,"M406 191h411l18 24v305H390V216Z","steel",".82")+
        P("M405 217h410v282H405Z","none","#95917a",2)+
        P("M424 517h36l-12 107h-28Zm357 0h33l15 107h-25Z",metal,"#333229",4)+
        P("M441 583h358","none","#544e41",9)+
        P("M518 205v-22h-83m264 22v-22h85m-267 236v21h-76v18m256-39v21h87v18","none","#342f26",12)+
        P("M518 205v-22h-83m264 22v-22h85m-267 236v21h-76v18m256-39v21h87v18","none","#9d8a62",3)+
        P(`M514 432v21h185v-21`,"none",t.s.bridge?"#8d9f77":"#645b49",7)+
        gaugesArt(t)+wheel("left",445,485,60*t.s.left)+wheel("right",780,485,60*t.s.right)+
        wheel("bridge",609,485,t.s.bridge?90:0,t.s.bridge)+
        G("release",R(872,393,68,107,metal,"#332e29",3)+P("M905 420v43","none","#39352f",8)+
          E(905,443,21,13,bronze,"#342d27",2)+spot(883,407)+spot(931,485))+
        G("scrape",P("M842 537l36-18 22 11 42 1 8 19-43 13-58-9Z","#7a7363","#4a4033",1.8)+
          P("M873 532l26-3 19 12-27 8-32-6Z","#69483d","none",1)+
          P("M850 547l28-5m18 8 22-8m3 7 20-6","none","#a79b84",1.1));
      if(!passive){
        if(t.s.open)hot+=h("in",...next,"Walk onto Mara’s fixed landing");
        else {
          for(const [i,id]of F.settings.entries())hot+=h(id,[409,743,571][i],451,75,67,
            `${["Left header valve","Right header valve","Bypass wheel"][i]}, ${id==="bridge"?(t.s.bridge?"open":"shut"):"notch "+(t.s[id]+1)}`);
          hot+=h("release",861,386,87,120,"Pull the landing latch");
        }
        if(!t.s.noticed)hot+=h("scrape",827,515,130,55,"Look at the torn cloth beneath the copper pipe");
      }

    }
    if(!passive){
      const x=archive?1042:1038,y=archive?(entry?.art?575:460):563;
      a+=G("world",P(`M${x-66} ${y-13}h122l12 13-12 21h-137Z`,bronze,"#342e26",2)+
        P(`M${x-37} ${y+6}h69m-8-8 8 8-8 8`,"none","#ccb58e",2.8));
      hot+=h("world",x-82,y-25,157,58,"Walk the fixed landing in first person");
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-fixed-landing="${archive?"witness":"valves"}" data-door-wall="${wall.join(",")}">${defs}
      <g id="layer-back">${base(t.s,q,archive)+back}</g>
      <g id="layer-mid"><g id="fl-props">${a}</g>${door}</g><g id="layer-front"></g><g id="hotspots">${passive?"":hot}</g></svg>`;
  }
  return {scene,gauges,levelY,waterMin};
})(FixedLanding);

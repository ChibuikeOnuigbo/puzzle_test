"use strict";
const ShutWindArt=((G,K)=>{
  const zCam=7.20,eyeY=1.47,fov=605,horizon=366,pivot=628,eyeSide=-.80;
  const path=(d,f,s="none",w=1,extra="")=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const rect=(x,y,w,h,f,s="none",t=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.8" fill="${f}" stroke="${s}" stroke-width="${t}"/>`;
  const ellipse=(x,y,rx,ry,f,s="none",t=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${t}"/>`;
  const num=n=>+n.toFixed(2);
  const p=([x,y,z])=>{const f=fov/(zCam-z);return [num(pivot+(x-eyeSide)*f+eyeSide*fov/zCam),num(horizon+(eyeY-y)*f)];};
  const pstr=xyz=>p(xyz).join(" ");
  const poly=(points,f,s,w,extra)=>path("M"+points.map(pstr).join("L")+"Z",f,s,w,extra);
  const line=(a,b,s,w,extra)=>path("M"+pstr(a)+"L"+pstr(b),"none",s,w,extra);
  const gradient=(id,colors)=>`<linearGradient id="sw-${id}" x1="15%" y1="0%" x2="25%" y2="100%">${colors.map(([offset,c])=>`<stop offset="${offset}" stop-color="${c}"/>`).join("")}</linearGradient>`;
  const paint=id=>"url(#sw-"+id+")";
  const badgePaths=["M-8-8L-2-4 0 5 3-4 8-8","M-6 0a3 3 0 1 0 6 0a3 3 0 0 0-6 0Zm9 0a3 3 0 1 0 6 0a3 3 0 0 0-6 0Z","M-8-5h14m-14 5h17m-17 5h12","M6-9a10 10 0 1 0 0 18 8 8 0 0 1 0-18Z"];
  const badge=(n,x,y,sc=1,m="")=>`<g transform="translate(${x} ${y}) scale(${sc})" ${m}>`+
    rect(-15,-13,30,26,"#504137","#a28161",1.3)+path(badgePaths[n],"none","#e0c093",1.7)+"</g>";
  const side=i=>[Math.cos(G.angles[i]),Math.sin(G.angles[i])];
  const cssMotion=q=>q!=="low"&&!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
  const defs=q=>`<defs>
    ${gradient("wall",[[0,"#373831"],[.52,"#504a3e"],[1,"#262b29"]])}
    ${gradient("floor",[[0,"#57534a"],[1,"#222525"]])}
    ${gradient("wood",[[0,"#594636"],[.52,"#3e322a"],[1,"#302b27"]])}
    ${gradient("steel",[[0,"#79715e"],[.28,"#3c4441"],[.74,"#585249"],[1,"#2a2d2b"]])}
    ${gradient("brass",[[0,"#c3ac80"],[.42,"#75614b"],[.9,"#85694b"],[1,"#3a312a"]])}
    ${gradient("wax",[[0,"#bea580"],[.63,"#968366"],[1,"#6e584b"]])}
    <radialGradient id="sw-room-glow"><stop stop-color="#dab581" stop-opacity=".29"/><stop offset=".58" stop-color="#d6a679" stop-opacity=".09"/><stop offset="1" stop-color="#d9a15f" stop-opacity="0"/></radialGradient>
    <radialGradient id="sw-dusk"><stop stop-color="#88b8cf" stop-opacity=".24"/><stop offset="1" stop-color="#415d71" stop-opacity="0"/></radialGradient>
    <radialGradient id="sw-contact"><stop stop-color="#110f10" stop-opacity=".78"/><stop offset="1" stop-color="#101110" stop-opacity="0"/></radialGradient>
    ${q==="low"?"":`<pattern id="sw-metal-grain" width="128" height="128" patternUnits="userSpaceOnUse"><image href="art/shut-wind/metal_plate_02-${q}.webp" width="128" height="128"/></pattern>`}
  </defs>`;
  const shade=(x,y,rx,ry)=>ellipse(x,y,rx,ry,paint("contact"));
  const fitted=(id,target,x,y,w,h,passive)=>`<g data-wall-frame="${[x-10,y-10,w+20,h+10]}">`+RoomArt.threshold("sw-"+id,{x,y,width:w,height:h},
      {leaf:false,arch:true,stone:"#71614e",wood:"#46392e",...(passive?{}:{receiving:target})})+"</g>";
  const portalSpot=(hs,id,x,y,w,h,label)=>hs("sw-"+id,x-5,y-5,w+10,h+8,label,"v_sw-"+id);
  function wall(room,q){
    const floor="M100 499h1080l100 194v27H0v-27Z";
    let a=rect(0,0,1280,720,"#252823")+path("M0 0l100 75v424L0 697Zm1280 0-100 75v424l100 198Z","#1f2422","#30302a",5)+
      rect(100,75,1080,424,paint("wall"));
    if(q!=="low")a+=`<image href="art/underpaint/damp-plaster.webp" x="100" y="75" width="1080" height="424" preserveAspectRatio="none" opacity=".29"/>`;
    a+=path("M102 117h1075m-1077 373h1079","none","#75695a",4,'opacity=".54"')+
      path("M111 131h955q31 2 31 31v17","none","#272925",9)+path("M115 129h950q32 1 34 31v10","none","#817467",2)+
      path("M191 123v12m153-11v12m460-11v12m214-11v12","none","#4b433a",8)+
      path("M874 129q16 13 11 52t11 76l-45-14-11-98Z","#322d28","none",1,'opacity=".34"')+
      path(floor,paint("floor"),"#312e29",4)+
      path("M96 515h1088M69 565h1142M33 630h1214M0 700h1280M334 499 220 720m306-221-24 221m282-221 72 221m162-221 188 221","none","#2d2b28",3.5);
    if(q==="high")a+=Array.from({length:28},(_,i)=>path(`M${108+i*37} ${152+i*67%311}l${6+i%9} ${-2+i%6}`,"none",i%3?"#6f675b":"#25231f",1,'opacity=".44"')).join("");
    if(room===K.wet)a+=ellipse(639,386,438,293,paint("dusk"));
    else a+=ellipse(room===K.pocket?672:636,349,502,274,paint("room-glow"));
    return a+FixtureLight.hang("sw-ceiling",633,120,{wide:.81,roof:44,enamel:room===K.wet?"#536063":"#655748"});
  }

  function markOnFloor(i,x,y,sc){
    return shade(x,y+3,34*sc,9*sc)+badge(i,x,y,sc,`data-wind-station="${i}"`);
  }
  function track(d,passive){
    const [cx,cy]=p([0,0,0]);
    let a=shade(cx,cy+11,213,53);
    a+=poly(Array.from({length:48},(_,i)=>{const v=i*Math.PI/24;return [Math.cos(v)*2.1,0,Math.sin(v)*2.1];}),"#3b3c31","#211e1b",4);
    for(const rad of [2.025,1.87]){
      const pts=Array.from({length:48},(_,i)=>{const v=i*Math.PI/24;return [Math.cos(v)*rad,.004,Math.sin(v)*rad];});
      a+=poly(pts,"none",rad>2?"#a58b65":"#615744",rad>2?3:1.7);
    }
    for(let i=0;i<4;i++){
      const [dx,dz]=side(i),[x,y]=p([dx*2.32,.014,dz*2.32]);
      a+=line([dx*1.96,.015,dz*1.96],[dx*2.48,.015,dz*2.48],"#a48d68",4);
      if(!passive)a+=markOnFloor(i,x,y,i===1?.87:.67);
      if(i===d.inlet&&!passive){
        const [a1,b1]=p([dx*2.76,.012,dz*2.76]),[a2,b2]=p([dx*3.0,.012,dz*3.0]);
        a+=path(`M${a1-15} ${b1}q${a2-a1+7} ${b2-b1+6} ${a2-a1+22} ${b2-b1-3}`,"none","#8fa29a",2,'opacity=".48"');
      }
    }
    return a;
  }

  function rotor(angle,pose,lip,q,passive=false){
    const width=G.travelRadius,h=1.86, [s,t]=[Math.cos(angle),Math.sin(angle)], bulk=.079;
    const U=(x,y,side=0)=>[s*x-t*side,y,t*x+s*side];
    const near=s>=0?bulk:-bulk, far=-near;
    // Camera sees the facing broad panel whenever the wing is not edge-on.
    const face=[U(-width,0,near),U(width,0,near),U(width,h,near),U(-width,h,near)];
    const [lowerA,lowerB,upperB,upperA]=face.map(p);
    const clip="sw-wing-clip",wd=near>0?1:-1;
    let a=poly([U(-width,h,far),U(width,h,far),U(width,h,near),U(-width,h,near)],"#806e58","#2e2521",2.6)+
      poly([U(width,0,far),U(width,0,near),U(width,h,near),U(width,h,far)],"#4c3e35","#261e1c",2);
    a+=`<defs><clipPath id="${clip}">${poly(face,"#fff")}</clipPath></defs>`+poly(face,paint("wood"),"#251e1b",4,'data-wind-wing="true"');
    if(q!=="low"){
      const vec=(u,v)=>[num(u[0]-v[0]),num(u[1]-v[1])];
      const xs=vec(upperB,upperA),ys=vec(lowerA,upperA);
      a+=`<g clip-path="url(#${clip})"><image href="art/shut-wind/pine-grain-${q}.webp" width="1" height="1" preserveAspectRatio="none"
         transform="matrix(${[...xs,...ys,...upperA].join(" ")})" opacity=".68"/>${poly(face,"#26261c","none",1,'opacity=".14"')}</g>`;
    }
    for(let i=1;i<7;i++){
      const x=-width+i*(width*2)/7;
      a+=line(U(x,.06,near),U(x,h-.045,near),"#302822",i%2?1.5:2);
      if(q==="high")a+=line(U(x+.014,.33,near),U(x+.014,h-.062,near),"#aa8461",1,'opacity=".35"');
    }
    for(const y of [.22,1.60]){
      const rib=[U(-width+.02,y,near),U(width-.02,y,near),U(width-.02,y+.09,near),U(-width+.02,y+.09,near)];
      a+=poly(rib,paint("steel"),"#332922",1.5);
      if(q!=="low")a+=poly(rib,paint("metal-grain"),"none",1,'opacity=".33"');
      for(const x of [-width+.12,-.72,.67,width-.13]){
        const [bx,by]=p(U(x,y+.045,near));a+=ellipse(bx,by,2.3,2.15,"#2e2825","#a68d69",.8);
      }
    }
    const [metalX,metalY]=p(U(width-.37,1.22,near));
    if(!passive){
      a+=`<g data-wind-mounted="nose" transform="translate(${metalX} ${metalY}) scale(${num((s<0?-1:1)*Math.max(.13,Math.abs(s)))*.9} .98)">`+
        path("M-27-16h49l9 16-9 17h-49Z",paint("brass"),"#302924",2.2)+
        path("M-14 0H12m-8-6 9 6-9 6","none","#e3c394",2.4,'data-wind-nose-mark="fixed"')+"</g>";
      const tip=lip?-1:1,u=width-.57,base=.91;
      const tabs=[U(u-.20,base-.08,near),U(u+.20,base-.08,near),U(u+.20,base+.08,near),U(u-.20,base+.08,near)];
      a+=`<g data-wind-mounted="lip" data-lip="${lip?"reverse":"forward"}">`+
        poly(tabs,paint("steel"),"#3c2d27",2)+
        line(U(u,base,near),U(u+tip*.24,base+.26,near),wd>0?"#c2a174":"#bcac80",6)+
        line(U(u+tip*.24,base+.26,near),U(u+tip*.32,base+.24,near),"#c9aa78",4)+"</g>";
    }
    return a;
  }
  function spindle(){
    const [x,y]=p([0,0,0]),[tx,ty]=p([0,2.14,0]);
    return shade(x,y+3,39,12)+path(`M${x-8} ${y}V${ty}h16v${y-ty}Z`,paint("steel"),"#282521",3)+
      path(`M${x-4} ${y-4}V${ty+2}`,"none","#8b8069",1.6)+ellipse(x,y,18,5,paint("steel"),"#211d1c",2)+ellipse(tx,ty,18,5,paint("brass"),"#332b24",2);
  }
  function lever(id,x,y){
    const tip=id==="left"?-1:1;
    return shade(x,y+11,39,10)+path(`M${x-40} ${y+2}l15-14h56l8 14v18h-79Z`,paint("steel"),"#292421",2.5)+
      path(`M${x-17} ${y+3}H${x+17}`,"none","#292623",7)+
      path(`M${x} ${y+3}q${tip*10} -14 ${tip*16} -15`,"none","#242120",13)+
      path(`M${x} ${y+3}q${tip*10} -14 ${tip*16} -15`,"none","#a58a69",7)+
      ellipse(x+tip*17,y-12,7,5,"#685139","#b89b72",1.2);
  }
  function grille(x,y,w,h,q){
    let a=rect(x-9,y-10,w+18,h+17,paint("steel"),"#252724",4)+rect(x,y,w,h,"#202523","#57594a",3);
    if(q!=="low")a+=rect(x-5,y-5,w+10,h+10,paint("metal-grain"),"none")+
      rect(x,y,w,h,"#222321","#55564c",3);
    for(let j=0;j<7;j++)a+=path(`M${x+8+j*(w-16)/6} ${y+7}v${h-14}`,"none","#737067",3.2);
    return a+path(`M${x+4} ${y+h+6}h${w-8}`,"none","#a38c6c",2);
  }
  function cloth(x,y,direc,move,q){
    const span=direc*61, drop=Math.abs(direc)<.3?53:32, delta=direc<0?-1:1;
    return path(`M${x-18} ${y}h36`,"none","#8d775e",4)+
      ellipse(x,y,4,3,"#ac8b6b","#422e25",1)+
      `<g transform="translate(${x} ${y})"><g data-wind-fringe="${direc}"${move&&cssMotion(q)?' class="sw-air-thrum"':""}>`+
      path(`M-6 1Q${span*.43-9} ${drop*.45} ${span-8} ${drop}l7 5 8-4 7 1Q${span*.5+6} ${drop*.34} 6 2Z`,paint("wax"),"#4b3833",2)+
      path(`M0 3Q${span*.44} ${drop*.43} ${span+2*delta} ${drop}m-5-3 1 6`,"none","#ded0a4",1.55)+"</g></g>";
  }
  function wetArt(d,q,passive){
    let a=shade(635,444,267,36)+Rooms.weatherWindow("wind-rain-window",453,159,371,230)+grille(558,416,151,37,q);
    if(!passive)a+=badge(d.inlet,540,433,.90,`data-wind-inlet-mark="${d.inlet}" role="img" aria-label="The rainy inlet has a ${K.names[d.inlet]} mark"`)+
      cloth(646,417,1,true,q)+path("M722 452q36-12 61-4m-241 7q-37 3-72 17","none","#7ca19d",2,'opacity=".65"');
    return a;
  }
  function dryArt(d,q,passive){
    let a=shade(635,487,242,22)+rect(433,173,401,255,paint("wood"),"#302826",4)+rect(448,185,371,234,"#51463a","#796852",2)+
      path("M464 204h339m-320-12v214m304-214v214","none","#79634f",2)+grille(592,315,122,83,q)+
      path("M539 198v69q0 17 22 17h93q14 0 14 17v16","none","#29282a",17)+
      path("M536 201v62q0 18 21 18h100q15 0 15 18v17","none","#8d8373",4)+
      path("M472 429h328l26 36H449Z",paint("wood"),"#322b26",3)+path("M459 461h351","none","#a17c57",2)+
      path("M450 466h375v12H450Z",paint("wood"),"#372920",2)+
      path("M489 477h27l-26 31h-9Zm264 0h27l-26 31h-9Z",paint("steel"),"#332924",2.5)+
      path("M485 480v25m265-25v25","none","#91816c",1.3);
    if(q!=="low")a+=path("M456 212h355v69H456Z",paint("metal-grain"),"none",1,'opacity=".17"');
    if(!passive)a+=badge(d.outlet,741,353,.98,`data-wind-outlet-mark="${d.outlet}" role="img" aria-label="The dry receiving lip has a ${K.names[d.outlet]} mark"`)+
      path("M739 373q8 13 14 27m-44-3h63","none","#ae9375",1.4)+
      path("M495 444h63l13 7h-80Z",paint("wax"),"#625241",2);
    return a;
  }
  function pocketArt(s,d,q,passive){
    const flow=passive?"still":K.intensity(s,d),ready=!passive&&s.bent;
    let a=shade(643,505,288,24)+rect(433,208,414,242,paint("steel"),"#302824",4)+grille(598,243,142,113,q)+
      path("M444 420h388l38 67H407Z",paint("wood"),"#2d251f",4)+path("M415 471h441","none","#9a7658",3)+
      path("M438 481h390v23H438Z","#402e27","#282022",4)+path("M458 503v41m351-40v40","none","#302626",16);
    if(!passive){
      const [turn,reason]=flow==="connected"?[1,"The strip bends inward"]:flow==="returning"?[-1,"The strip pushes out"]: [.20,"The strip hangs still"];
      a+=`<g role="img" aria-label="${reason}" data-wind-flow="${flow}">`+cloth(674,269,turn,flow!=="still",q)+"</g>";
      a+=rect(544,423,166,35,paint("steel"),"#3c302b",2.6);
      if(ready&&!s.filed)a+='<g id="v_sw-file">'+path("M558 435l127-15 19 26-142 12Z",paint("wax"),"#543d32",2.3)+
        path("M568 438l94-13m-89 21 104-16m-91 22 55-7","none","#624e3c",1.3)+
        ellipse(690,439,6,5,"#84534b")+"</g>";
    }
    return a;
  }
  const exits={out:[142,202,137,297],wet:[329,202,132,297],dry:[989,202,149,297],back:[143,202,155,297]};
  function scene(room,s,d,hs,q,passive=false){
    let a="",hot="";
    const door=(id,target,label)=>{
      const b=exits[id];
      a+=fitted(id,target,...b,passive);
      if(!passive)hot+=portalSpot(hs,id,...b,label);
    };
    const mark=(id,x,y,w,h,label,art)=>{
      a+=`<g id="v_sw-${id}">${art}</g>`;
      if(!passive)hot+=hs("sw-"+id,x,y,w,h,label,"v_sw-"+id);
    };
    if(room===K.hub){
      door("out",K.home,"Return to the Neighbour’s Shelter");
      door("wet",K.wet,"Walk to the rain intake");
      door("dry",K.dry,"Walk to the dry return");
      a+=track(d,passive)+`<g data-sw-rotor>${rotor(G.angles[s.pose],s.pose,s.lip,q,passive)}</g>`+spindle();
      if(!passive){
        const flow=K.intensity(s,d);
        if(flow!=="still")a+=`<g data-sw-floor-current="${flow}" opacity=".55">`+
          path(flow==="connected"?"M686 532q32 4 71-14t62-16":"M710 528q-29 11-61 6","none","#a4b7ac",1.6)+"</g>";
        if(!s.filed){
          a+=shade(567,669,174,26)+path("M395 643l32-33h269l53 30v25H395Z",paint("steel"),"#302a26",3.5)+
             path("M399 664h347v13H399Z",paint("wood"),"#28241f",3)+
             path("M433 613h260l40 23m-333 34h342","none","#a28762",1.85)+
             path("M522 593v17m114-17v17","none","#37342d",6)+
             [421,722].map(x=>ellipse(x,651,3,3,"#8b795f","#312823",1)).join("");
          mark("turn-left",386,614,119,72,"Push the left grip to turn the vane a quarter-turn",lever("left",448,646));
          mark("turn-right",503,614,119,72,"Push the right grip to turn the vane a quarter-turn",lever("right",564,646));
          mark("lip",625,606,115,80,`Reverse the pivot lip; its elbow now points ${s.lip?"counterclockwise":"clockwise"}`,
            lever(s.lip?"left":"right",680,646)+ellipse(680,665,5,3,"#a9906a"));
        }
        mark("pocket",814,527,134,90,"Take the fixed side step to the witness pocket",
           path("M823 559l34-38h86l-30 38-94 37h-5Z",paint("steel"),"#252725",2.5)+
           path("M831 559h70m-58-14h71m-61-12h75","none","#b5a184",1.7));
        mark("native",1038,623,116,58,"Walk the turning vestibule in first person",
           path("M1053 633h86v35h-86Z",paint("steel"),"#262a25",2.3)+
           path("M1084 640l13-6 13 6v15l-13 7-13-7Zm0 0 13 7 13-7m-13 7v15","none","#c2ab82",1.6));
      }
    }else{
      door("back",K.hub,"Return to the turning partition");
      if(room===K.wet)a+=wetArt(d,q,passive);
      else if(room===K.dry)a+=dryArt(d,q,passive);
      else{
        a+=pocketArt(s,d,q,passive);
        if(!passive&&s.bent&&!s.filed)hot+=hs("sw-file",526,404,196,70,"Take Mara’s folded witness strip","v_sw-file");
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-shut-wind="${room}"
      data-door-wall="100,75,1180,499"${passive?"":` data-wind-pose="${s.pose}" data-wind-lip="${Number(s.lip)}"`}>${defs(q)}
      <g id="layer-back">${wall(room,q)}</g><g id="layer-mid">${a}</g><g id="layer-front"></g><g id="hotspots">${hot}</g></svg>`;
  }
  // Regenerate each wing's screen projection instead of skewing a bitmap.
  // During the turn, fixed casework and room label never join this subtree.
  function articulate(svg,from,to,dir,lip,q){
    if(!svg||!cssMotion(q))return false;
    const group=svg.querySelector("[data-sw-rotor]");
    if(!group)return false;
    const start=performance.now(),duration=385,first=G.angles[from],sweep=(Math.PI/2)*dir;
    function apply(now){
      if(!group.isConnected)return;
      const progress=Math.min(1,(now-start)/duration),weight=progress*progress*(3-2*progress);
      // The pointer is a single physical mark on the moving segment.
      // Only the numbers stamped on the stationary floor identify stations.
      group.innerHTML=rotor(progress===1?G.angles[to]:first+sweep*weight,progress===1?to:from,lip,q);
      if(progress<1)requestAnimationFrame(apply);
    }
    apply(start);requestAnimationFrame(apply);return true;
  }
  return {scene,articulate};
})(ShutWindGeometry,ShutWind);

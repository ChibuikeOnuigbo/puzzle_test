/* First-person SVG of an actual bounded reflection, not a native viewport. */
"use strict";
const GlassSidingArt=((G,O,T)=>{
 const r=n=>+(+n).toFixed(2);
 const defs=q=>`<defs>
  <linearGradient id="gs-back" x2=".16" y2="1"><stop stop-color="#474546"/><stop offset="1" stop-color="#2e2529"/></linearGradient>
  <linearGradient id="gs-floor" x2=".06" y2="1"><stop stop-color="#484748"/><stop offset="1" stop-color="#28262a"/></linearGradient>
  <linearGradient id="gs-pane" x2=".63" y2="1"><stop stop-color="#4b656b"/><stop offset=".5" stop-color="#58666a"/><stop offset="1" stop-color="#2d4147"/></linearGradient>
  <linearGradient id="gs-wood" x2=".1" y2="1"><stop stop-color="#795b4c"/><stop offset=".7" stop-color="#4f3937"/><stop offset="1" stop-color="#332827"/></linearGradient>
  <radialGradient id="gs-lamp"><stop stop-color="#e8c094" stop-opacity=".49"/><stop offset=".55" stop-color="#d7a56f" stop-opacity=".11"/><stop offset="1" stop-color="#dd9c64" stop-opacity="0"/></radialGradient>
  <radialGradient id="gs-beam"><stop stop-color="#e6d6a7" stop-opacity=".32"/><stop offset=".35" stop-color="#cfb997" stop-opacity=".14"/><stop offset="1" stop-color="#f5d2a0" stop-opacity="0"/></radialGradient>
  <radialGradient id="gs-vignette"><stop offset=".28" stop-color="#161416" stop-opacity="0"/><stop offset="1" stop-color="#141117" stop-opacity=".61"/></radialGradient>
  ${q==="low"?"":`<pattern id="gs-wall-grain" width="382" height="191" patternUnits="userSpaceOnUse"><image href="art/service-interiors/plaster-${q}.webp" width="382" height="191"/></pattern>
  <pattern id="gs-metal-grain" width="146" height="142" patternUnits="userSpaceOnUse"><image href="art/shut-wind/metal_plate_02-${q}.webp" width="146" height="142"/></pattern>`}
 </defs>`;
 const path=(d,f,s="none",w=1,m="")=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${m}/>`;
 const ell=(x,y,a,b,f,m="")=>`<ellipse cx="${r(x)}" cy="${r(y)}" rx="${r(a)}" ry="${r(b)}" fill="${f}" ${m}/>`;
 function poly(points,fill,stroke="none",width=1,more=""){
   if(points.some(x=>!x))return "";
   return path("M"+points.map(([x,y])=>r(x)+" "+r(y)).join("L")+"Z",fill,stroke,width,more);
 }
 const spriteCache=new Map();
 function reflectedSprite(t,c,m,info,q){
   const f=info.actor;
   if(!f||f.bottom<=f.top)return "";
   // Face direction is chosen from the pane's virtual camera. The body
   // and selected gait frame remain in the original live chase state.
   const source=O.reflect(c.eye,m),a=t.actor,id=HemKeeperFrames.index(source,a),key=q+":"+id;
   if(!spriteCache.has(key))spriteCache.set(key,HemExchangeArt.mesh.sprite(id).toDataURL("image/png"));
   const w=(f.bottom-f.top)*.49;
   return `<image x="${r(f.x-w*.5)}" y="${r(f.top)}" width="${r(w)}" height="${r(f.bottom-f.top)}" preserveAspectRatio="none" href="${spriteCache.get(key)}" style="image-rendering:pixelated" data-gs-reflection data-gs-frame="${id}" opacity="${t.torch&&t.state.clean?".91":".50"}"/>`;
 }
 const loftOpening=t=>{
   const c=G.camera(t),side=t.e.side,x0=2.16*side,x1=3.40*side,z=2.057;
   const proj=(a,b)=>([[x0,a,z],[x1,a,z],[x1,b,z],[x0,b,z]].map(([x,y,z])=>O.screen(c,O.V(x,y,z))));
   const frame=proj(.010,2.25),hole=proj(.045,2.138).map((xy,i)=>xy&&[xy[0]+(i%3===0?7*side:-7*side),xy[1]]);
   return {frame,hole};
 };
 function view(t,q,passive=false){
   const c=G.camera(t),m=O.pane(t.state.tilt),p=(x,y,z)=>O.screen(c,O.V(x,y,z));
   const W=(pts,...args)=>poly(pts.map(v=>p(...v)),...args);
   const endWall=[[-4,0,2.12],[4,0,2.12],[4,2.92,2.12],[-4,2.92,2.12]];
   let a=path("M0 0h1280v720H0Z","url(#gs-back)")+
      W(endWall,"url(#gs-back)","#262529",3)+
      (q==="low"?"":W(endWall,"url(#gs-wall-grain)","none",1,'opacity=".41" style="mix-blend-mode:soft-light"'))+
      W([[-4,0,-1.0],[4,0,-1.0],[4,0,2.12],[-4,0,2.12]],"url(#gs-floor)","#312a2b",4);
   for(let x=-3.60;x<=3.50;x+=.48)a+=W([[x,0,-.90],[x+.029,0,-.90],[x+.029,0,2.10],[x,0,2.10]],"#332a2a");
   for(let z=-.85;z<2.10;z+=.37)a+=W([[-3.85,0,z],[3.85,0,z],[3.85,0,z+.025],[-3.85,0,z+.025]],"#312a2d");
   for(const y of [.21,.45,1.0,1.85,2.54])a+=W([[-3.8,y,2.10],[3.85,y,2.10],[3.85,y+.012,2.10],[-3.8,y+.012,2.10]],"#544346","none",1,'opacity=".66"');
   if(!passive&&t.state.filed&&DressingLoftRoom.available()){
     const z=loftOpening(t);
     a+=`<g id="v_dl-entry" data-dl-jamb>${poly(z.frame,"#46332e","#251c1d",8)}
       ${poly(z.hole,"#292125","#ad8c67",2)}
       ${W([[2.31*t.e.side,0,2.044],[3.24*t.e.side,0,2.044],[3.04*t.e.side,0,1.91],[2.42*t.e.side,0,1.91]],"#74594b")}
       ${W([[2.35*t.e.side,.97,2.054],[3.20*t.e.side,.97,2.054],[3.20*t.e.side,1.01,2.054],[2.35*t.e.side,1.01,2.054]],"#8c6b4c")}
     </g>`;
   }
   const right=t.e.side;
   for(const k of [-1,1]){
     const x=k*1.33,light=p(x,2.30,2.05);
     if(light){
       a+=ell(light[0],light[1]+140,182,255,"url(#gs-lamp)");
       a+=W([[x-.02,2.41,2.07],[x+.02,2.41,2.07],[x+.02,2.68,2.07],[x-.02,2.68,2.07]],"#2e2828");
       a+=W([[x-.17,2.30,2.07],[x+.17,2.30,2.07],[x+.07,2.43,2.07],[x-.07,2.43,2.07]],"#69534a","#29252a",2.4);
       a+=ell(light[0],light[1]+.4,13.2,3.5,"#dec29a");
     }
   }
   const info=O.renderInfo(c,m,t.actor.position,2.06,G.ray);
   if(info){
     const aperture=info.aperture;
     a+=`<defs><clipPath id="gs-opening">${poly(aperture,"#fff")}</clipPath></defs>`+
       poly(info.frame,"#8e6b58","#4e3730",7,'data-glass-frame')+
       poly(aperture,"url(#gs-pane)","none",0);
     a+=`<g clip-path="url(#gs-opening)" data-gs-clipped>`+
       path("M430 391q211-149 411-172m-139 237 170-161","none","#a9a397",3.2,'opacity=".26"');
     if(!passive){
       const rinfo=G.optics(t,c);
       if(rinfo.visible&&t.state.clean)a+=reflectedSprite(t,c,m,info,q);
       if(!t.state.clean)a+=path("M280 112h685v461H292l30-54-42-98Z","#655e5b","none",1,'opacity=".68" data-gs-dust');
       if(t.torch&&rinfo.lit)a+=ell(640,360,198,176,"url(#gs-beam)");
       const tip=p(m.mid.x+.37*right,2.15,m.mid.z);
       if(tip)a+=path(`M${r(tip[0])} ${r(tip[1])}l-7 8 8 4-3 11`,"none","#dbc29e",1.8);
     }
     a+="</g>"+poly(aperture,"none","#c9a083",1.1,'pointer-events="none"');
     for(const [X,Y] of info.frame)a+=ell(X,Y,3.2,3.5,"#4e3835",'stroke="#9a7463" stroke-width="1"');
   }
   // The pin sits on a real shelf at a reachable measured point, only
   // entering the view as the player sidesteps toward it.
   const pin=t.e.pin,x=pin.x,z=pin.z,y=pin.y-.025;
   const shelf=[[x-.19,y,z-.088],[x+.19,y,z-.088],[x+.19,y,z+.17],[x-.19,y,z+.17]];
   a+=W(shelf,"url(#gs-wood)","#2f272a",3)+
      W([[x-.19,y-.095,z-.088],[x+.19,y-.095,z-.088],[x+.19,y,z-.088],[x-.19,y,z-.088]],"#463332","#39292d",2);
   a+=W([[x-.13,y-.09,z+.07],[x+.13,y-.09,z+.07],[x+.15,y-.27,z+.13],[x-.18,y-.27,z+.13]],"#56423b","#33282c",2);
   if(!passive&&!t.state.filed){
     const piece=[[x-.082,pin.y,z-.022],[x+.07,pin.y,z-.014],[x+.105,pin.y,z+.027],[x-.07,pin.y,z+.029]];
     a+=W(piece,"#b3816a","#543837",1.4,'data-gs-wax id="v_gs-take"')+
        W([[x-.04,pin.y+.003,z],[x+.035,pin.y+.003,z],[x+.04,pin.y+.003,z+.01],[x-.06,pin.y+.003,z+.01]],"#e4b891");
   }
   const cut=right>0?-.14:.14;
   const block=[[cut,0,-1.68],[cut,0,.68],[cut,2.77,.68],[cut,2.77,-1.68]];
   a+=W(block,"#433a3b","#2b252c",4);
   if(q!=="low")a+=W(block,"url(#gs-wall-grain)","none",1,'opacity=".51" style="mix-blend-mode:soft-light"');
   a+=W([[-.14,0,.68],[.14,0,.68],[.14,2.77,.68],[-.14,2.77,.68]],"#6a5148","#372c31",3);
   if(!passive){
     let marks="";
     T.build(t.e,q,t.state.trace,(rgb,...points)=>{
       marks+=W(points,"rgb("+rgb.map(v=>Math.round(v*255)).join(" ")+")");
     });
     a+='<g id="v_gs-trace" data-gs-trace="'+!!t.state.trace+'">'+marks+'</g>';
   }
   const edge=p(cut,.44,.67);
   if(edge)a+=ell(edge[0],edge[1],48,21,"#231b21",'opacity=".38"');
   if(t.alert&&!passive){
     const reduced=Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches;
     const intensity=reduced?.53:.42+.20*Math.sin(t.ticks*Math.PI*1.43);
     const x=t.e.side>0?788:491;
     a+=ell(x,153,108,84,"url(#gs-lamp)",`opacity="${r(intensity)}" data-gs-warning`);
     a+=path(`M${x-17} 125q19 3 32-4m-32 11 18 5`,"none","#bd8d75",1.8,`opacity="${r(intensity)}"`);
   }
   a+=path("M0 0h1280v720H0Z","url(#gs-vignette)");
   return a;
 }
 function controls(t,hs,passive){
   let f="",hits="";
   const add=(id,x,y,w,h,label,shape,active=true)=>{
     if(!active)return;
     f+=`<g id="v_gs-${id}">${shape}</g>`;
     if(!passive)hits+=hs("gs-"+id,x,y,w,h,label,"v_gs-"+id);
   };
   const bezel=(x,y,w,h)=>path(`M${x} ${y}h${w}v${h}h-${w}Z`,"url(#gs-wood)","#2d2528",2);
   if(!passive)f+=path("M83 616h1113l37 70H58Z","#4d3a37","#37272b",3)+
     path("M61 684h1169M85 620h1111","none","#856457",1.5,'opacity=".67"');
   if(!passive&&t.state.filed&&DressingLoftRoom.available()){
     const box=loftOpening(t).hole;
     if(box.every(Boolean)){
       const xs=box.map(v=>v[0]),ys=box.map(v=>v[1]),x=Math.max(16,Math.min(...xs)),y=Math.max(62,Math.min(...ys));
       hits+=hs("dl-entry",x,y,Math.min(1260,Math.max(...xs))-x,Math.min(611,Math.max(...ys))-y,
          "Enter Nell’s dressing loft","v_dl-entry");
     }
   }
   const retrieve=G.edge(t)&&!t.state.filed;
   add("exit",71,617,115,64,"Return through the ordinary opening to the sorting niche",bezel(80,621,98,53)+
     path("M147 649h-36l13-11m-13 11 13 11","none","#d1b190",3.2));
   add("clean",215,617,110,65,"Wipe the dust from the glass",bezel(216,622,104,51)+
     path(t.state.clean?"M243 651l46-4-4 12h-43Z":"M240 650l25-11 25 8 1 13-45 3Z",t.state.clean?"#8b7f73":"#b9a390","#5d4b47",2),!t.state.clean);
   const canPivot=t.reach<.006&&t.dest===0&&!t.state.filed;
   for(const [id,x,sgn] of [["left",352,-1],["right",474,1]]){
     add(id,x,622,85,53,id==="left"?"Turn the mirror’s pivot one notch left":"Turn the mirror’s pivot one notch right",
       bezel(x,623,83,50)+path(`M${x+38} 638l${18*sgn} 11 ${-18*sgn} 11m${18*sgn} -11h${-34*sgn}`,"none","#c3a281",2.6),canPivot);
   }
   if(canPivot)f+=ell(452,649,11,11,"#413635",'stroke="#bc8a6a" stroke-width="1.5"')+
     path(`M452 649l${r((t.state.tilt-2)*3.5)} -8`,"none","#d6b58e",2.6);
   add("torch",595,617,96,64,t.torch?"Switch off the carried torch":"Switch on the carried torch",bezel(596,622,92,52)+
     path("M624 635h32l-6 15h-20Zm16 15v13m-10 0h21","none",t.torch?"#edc99a":"#8a7772",2.7));
   add("aim",723,617,95,64,t.aim?"Aim at the glass again":"Look toward the shelf",bezel(725,621,90,53)+
     path("M755 648q15-16 31 0-15 16-31 0Z","none","#c6a689",2.3)+ell(770,648,3.2,3.2,"#e4b68e"));
   add("cover",839,617,99,64,"Step back beneath cover",bezel(843,621,92,53)+
     path("M873 659v-25h21v25m-13 0v-19","none","#cfad91",2.3),t.dest!==0||t.reach>.005);
   add("forward",958,617,100,64,"Follow the exposed side rail to the wax pin",bezel(962,621,90,53)+
     path("M984 648h42l-12-12m12 12-12 12","none",t.state.clean?"#deba98":"#9c8780",2.7),t.dest!==1&&!t.state.filed);
   if(retrieve&&!passive){
     const p=O.screen(G.camera(t),t.e.pin);
     if(p&&p[0]>10&&p[0]<1270&&p[1]>56&&p[1]<665){
       hits+=hs("gs-take",Math.max(6,r(p[0]-75)),Math.max(60,r(p[1]-69)),150,123,"Take the wax witness pin from this shelf","v_gs-take");
     }
   }
   if(!passive&&!t.state.trace&&Math.abs(t.reach-t.dest)<.001){
     const c=G.camera(t),mark=T.mark(t.e),p=O.screen(c,mark);
     if(p&&p[0]>25&&p[0]<1255&&p[1]>65&&p[1]<597&&G.ray(c.eye,mark))
       hits+=hs("gs-trace",r(p[0]-26),r(p[1]-25),52,50,T.label,"v_gs-trace");
   }
   add("world",1094,617,91,64,"Walk the Glass Siding in native 3D",bezel(1095,621,88,53)+
     path("M1124 644l15-8 15 8v15l-15 8-15-8Zm0 0 15 9 15-9m-15 9v14","none","#cfad91",2.2),t.dest===0&&t.reach<.005);
   return {f,hits};
 }
 function scene(t,hs,q,passive=false){
   const c=controls(t,hs,passive);
   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-glass-siding="illustrated">${defs(q)}
    <g id="layer-back"><g id="gs-view">${view(t,q,passive)}</g></g><g id="layer-mid"></g><g id="layer-front"><g id="gs-controls">${c.f}</g></g>
    <g id="hotspots">${c.hits}</g></svg>`;
 }
 return {scene,view,controls};
})(GlassSiding,GlassOptics,GlassSidingTraces);

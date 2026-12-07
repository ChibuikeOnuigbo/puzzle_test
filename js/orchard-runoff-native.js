/* Native camera, real board footprint and the same saved board
 * positions as the illustrated route. */
"use strict";
const OrchardRunoffNative=((M,S,Env)=>{
 const quality=()=>Settings.get("quality"),quiet=matchMedia("(prefers-reduced-motion: reduce)");
 const wood=[.51,.39,.25],end=[.65,.55,.34],water=[.172,.272,.246],rock=[.31,.34,.28],iron=[.31,.28,.22],grass=[.29,.37,.27];
 const response={set:"It sits on both saddles.",split:"That saddle has split.",length:"It won’t reach both ends.",lifted:"Free at this end.",
   reeled:"The line brought the boards back.",ashore:"The line pulled you ashore.",filed:"The original flood tab.",far:"I need to reach its end."};
 function watcher(t){
   const n=Math.min(1,t.heat/3.5);
   return {room:"stream",position:{x:5.85-n*2.30,z:2.60-n*.91},facing:Math.atan2(-2.30,-.91),feet:-.031,distance:n*Math.hypot(2.30,.91)};
 }
 function geometry(t){
   const pos=[],color=[],{e,s}=t,qualityNow=quality(),high=qualityNow==="high",low=qualityNow==="low";
   const quad=(ink,...a)=>{for(const j of [0,1,2,0,2,3]){pos.push(...a[j]);color.push(...ink);}};
   function face(ink,x,y,z,sx,sz){quad(ink,[x,y,z],[x+sx,y,z],[x+sx,y,z+sz],[x,y,z+sz]);}
   function box(ink,x,y,z,w,h,depth){
     face(ink,x,y+h,z,w,depth);
     for(const [x1,z1,x2,z2] of [[x,z,x+w,z],[x+w,z,x+w,z+depth],[x+w,z+depth,x,z+depth],[x,z+depth,x,z]])
       quad(ink.map(v=>v*.77),[x1,y,z1],[x2,y,z2],[x2,y+h,z2],[x1,y+h,z1]);
   }
   const b=Env.bounds;
   quad(water,[b.x0,b.level,b.z0],[b.x1,b.level,b.z0],[b.x1,b.level,b.z1],[b.x0,b.level,b.z1]);
   // Cooler sky color reflected down the open channel between the two
   // tree lines. Layers are close to the real plane and depth-tested.
   const bands=low?3:7;
   for(let i=0;i<bands;i++){
     const a=i/bands,b=(i+1)/bands,w=Math.sin(Math.PI*(i+.5)/bands)**1.4;
     const tint=[water[0]+.019*w,water[1]+.037*w,water[2]+.031*w];
     quad(tint,[-.78,-.0384,-1.15+2.20*a],[8.14,-.0384,-.19+2.66*a],
       [8.14,-.0384,-.19+2.66*b],[-.78,-.0384,-1.15+2.20*b]);
   }
   if(low||Settings.get("reducedMotion")||quiet.matches)Env.flume(0,qualityNow,true,null,quad);
   // Root and rock shadows mark the edge of the water instead of
   // creating geometry the player could mistake for dry footing.
   for(let i=0;i<(low?6:high?21:12);i++){
     const dir=i%2?1:-1,x=-1.56+(i*113)%1021/100,z=dir*(2.91+(i*73)%89/100),w=.38+i%4*.21;
     quad([.128,.19,.168],[x,-.039,z],[x+w,-.039,z+.09],[x+w*.74,-.039,z+dir*.27],[x-.09,-.039,z+dir*.22]);
   }
   for(const i of e.nodes.keys()){
     const p=S.station(e,i);
     const sides=low?6:high?14:10;
     for(let j=0;j<sides;j++){
       const th=j*Math.PI*2/sides,a=(j+1)*Math.PI*2/sides,h=p.r;
       const x=p.x+h*Math.cos(th),z=p.z+h*Math.sin(th),u=p.x+h*Math.cos(a),v=p.z+h*Math.sin(a);
       quad(rock,[p.x,p.level,p.z],[x,p.level,z],[u,p.level,v],[u,p.level,v]);
       quad([.24,.27,.23],[x,-.04,z],[u,-.04,v],[u,p.level,v],[x,p.level,z]);
     }
   }
   for(const span of e.spans){
     const d=S.deck(e,span.id);
     for(const from of d.ends){
       const dir=from.id===d.a.id?1:-1,x=from.x+d.u[0]*.19*dir,z=from.z+d.u[1]*.19*dir;
       if(!span.bad)box(iron,x-.06,.125,z-.067,.12,.07,.135);
       else{
         box([.44,.35,.22],x-.081,.105,z-.069,.042,.045,.078);
         box([.37,.30,.19],x+.035,.101,z-.001,.045,.035,.072);
       }
     }
   }
   for(const [i,id] of s.on.entries()){
     if(id===null)continue;
     const d=S.deck(e,id),corners=d.face.map(([x,y,z])=>[x,y+.013,z]);
     quad(i?wood:end,...corners);
     for(let k=0;k<4;k++){
       const a=corners[k],b=corners[(k+1)%4];
       quad(wood.map(x=>x*.7),[a[0],a[1]-.053,a[2]],[b[0],b[1]-.053,b[2]],b,a);
     }
     if(!low)for(let j=0;j<4;j++){
       const x=d.a.x+(d.b.x-d.a.x)*(.12+j*.24),z=d.a.z+(d.b.z-d.a.z)*(.12+j*.24);
       face(end,x-.018,.138,z-.033,.036,.066);
     }
   }
   Env.forest(qualityNow,quad);
   for(const p of S.posts)box([.26,.25,.18],p.x,p.y,p.z,p.w,p.h,p.d);
   const screen=S.forkScreen(e);
   box([.26,.28,.21],screen.x,screen.y,screen.z,screen.w,screen.h,screen.d);
   for(let i=0;i<3;i++)box([.35,.34,.25],screen.x-.019,screen.y+.08,screen.z+i*.063,.032,screen.h-.13,.039);
   for(const i of e.nodes.keys()){
     const p=S.station(e,i),x=p.x-.12,z=p.z-.24;
     box(wood,x,p.level,z,.08,.76,.07);
     box(iron,x-.035,p.level+.52,z-.032,.15,.072,.13);
     if(M.hasCover(i)&&i>0){
       for(let k=0;k<(low?6:13);k++){
         const a=x+.12+k*.033,b=z-.17+k*.035,h=.72+k%7*.17;
         quad(grass,[a,.111,b],[a+.023,.111,b],[a+.065,h,b+.037],[a+.032,h,b+.016]);
       }
     }
   }
   if(!s.filed){const p=S.station(e,5);box(end,p.x-.13,p.level+.65,p.z-.15,.22,.17,.08);}
   return {pos:new Float32Array(pos),color:new Float32Array(color)};
 }
 function open(t,save=()=>{},leave=()=>{}){
   let chosen=0,notice="",lastSeen=false,reeds=false,closing=false,waterClock=0;
   const pose=i=>{
     const p=S.station(t.e,i);
     return {x:p.x,z:p.z,room:"stream",area:"stream",yaw:Math.PI*.50,pitch:-.16,eyeY:1.6,crouch:false};
   };
   const space={
     fresh:()=>pose(0),
     move({e,s},v,{turn=0,pitch=0,forward=0,strafe=0},dt) {
       v.yaw=(v.yaw+turn)%(Math.PI*2);v.pitch=Math.max(-1.47,Math.min(.9,v.pitch+pitch));
       if(forward||strafe){
         const w=S.sweep(e,s,v,forward*Math.sin(v.yaw)+strafe*Math.cos(v.yaw),forward*Math.cos(v.yaw)-strafe*Math.sin(v.yaw),dt);
         v.x=w.x;v.z=w.z;
       }
       const i=S.locate(e,v);
       if(i!==null&&s.n!==i){s.n=i;save(s);}
     },
     pick({e,s},v){
       const i=S.locate(e,v);
       if(i===null)return null;
       const here=S.station(e,i),hits=[{x:here.x-.12,z:here.z-.24,y:.72,action:i===0?"reel":"retreat"}];
       for(const span of e.spans)if(span.pair.includes(i)){
         const d=S.deck(e,span.id),k=d.a.id===i?1:-1,slot=s.on.indexOf(span.id);
         hits.push({x:here.x+d.u[0]*.22*k,z:here.z+d.u[1]*.22*k,y:.23,
           action:slot>=0?"remove":"lay",slot,edge:span.id});
       }
       if(i===5&&!s.filed)hits.push({x:here.x-.025,z:here.z-.108,y:.87,action:"keep"});
       const dx=Math.sin(v.yaw)*Math.cos(v.pitch),dz=Math.cos(v.yaw)*Math.cos(v.pitch),dy=Math.sin(v.pitch);
       return hits.map(p=>{
         const u=[p.x-v.x,p.y-v.eyeY,p.z-v.z],d=u[0]*dx+u[1]*dy+u[2]*dz;
         return {...p,d,lateral:Math.hypot(u[0]-d*dx,u[1]-d*dy,u[2]-d*dz)};
       }).filter(p=>p.d>.12&&p.d<1.95&&p.lateral<.19).sort((a,b)=>a.lateral-b.lateral).slice(0,1).map(p=>({...p,name:p.action,
         label:p.action==="lay"?"Fit the "+M.boards[chosen]+" board":p.action==="remove"?"Lift this end":p.action==="keep"?"Take the flood tab":"Use the guide line"}))[0]||null;
     }
   };
   const sceneQuality=quality(),calmWater=Settings.get("reducedMotion")||quiet.matches||sceneQuality==="low";
   const world={buildMesh:geometry,sky:[.037,.054,.066],dynamicQuads:64,
     dynamic:calmWater?null:(s,quad)=>Env.flume(waterClock,sceneQuality,false,watcher(s).position,quad),signature:t=>[...t.s.on,t.s.filed].join("|"),
     sprite:index=>OrchardWatcherArt.bitmap(index,quality()),angle:(v,actor)=>{
       const {position:p,facing,distance}=actor||watcher(t);
       return OrchardWatcherArt.frame(Math.atan2(v.x-p.x,v.z-p.z)-facing,distance,Settings.get("reducedMotion")||quiet.matches);
     },spriteSize:[.71,1.95],contactShadow:true,shadowSize:[.54,.31],contactStrength:.44,contactPlane:()=>Env.bounds.level};
   return BellView.open({
     position:()=>pose(t.s.n),state:()=>t,actor:()=>watcher(t),
     advance(v,dt){
       if(!calmWater&&Number.isFinite(dt)&&dt>0)waterClock+=Math.min(dt,.085);
       const o=watcher(t).position,here=S.locate(t.e,v);
       reeds=here!==null&&M.hasCover(here)&&here!==0;
       t.s.hidden=reeds;
       lastSeen=S.watches(v,{...o,y:1.35},[...S.posts,S.forkScreen(t.e)]);
       const result=M.tick(t,dt,lastSeen),wasClosing=closing;
       closing=result==="closing";
       if(result==="retreat"){Object.assign(v,pose(0));save(t.s);return {cue:"The line caught. I’m back ashore."};}
       if(!wasClosing&&closing)return {cue:"The reeds are moving. Light the face."};
       if(notice){const cue=notice;notice="";return {cue};}
       return {};
     },
     leave(v,_,lost){save(t.s);leave(v,lost);}
   },{space,mesh:world,title:"The Orchard Runoff",portrait:true,touchStrafe:true,adaptive:true,
     control:{label:"Select the long board",icon:"hand",pressed:false,key:"KeyC",keysHelp:" Use C or Q and R to choose a plank.",toggle(){chosen=chosen?0:1;notice=chosen?"Long board":"Short board";return !!chosen;}},
     extraControl:{label:"Flashlight",icon:"lamp",pressed:true,key:"KeyF",keysHelp:" Press F to toggle the flashlight.",
       toggle(v){v.lamp=!v.lamp;return v.lamp;}},
     shift(_p,_v,delta){chosen=delta>0?1:0;notice=chosen?"Long board":"Short board";return true;},
     use(p,v){
       if(p.action==="remove"&&!S.canLift(t.e,t.s,v,p.slot))return "I’m standing on this end. Step onto the stone.";
       const result=M.act(t,p.action,p.action==="lay"?[chosen,p.edge]:p.slot);
       if(result==="ashore")Object.assign(v,pose(0));
       if(result)save(t.s);
       return response[result]||true;
     },
     shelter:()=>reeds,trace:window.__QA__?v=>{
       const focus=space.pick(t,v);
       window.__runoffNative={x:v.x,z:v.z,eyeY:v.eyeY,yaw:v.yaw,pitch:v.pitch,slot:chosen,at:t.s.n,on:t.s.on.slice(),seen:lastSeen,lit:v.lamp,closing,filed:t.s.filed,
         waterClock, focus:focus?{action:focus.action,edge:focus.edge}:null};
     }:null});
 }
 return {open,geometry};
})(OrchardRunoff,OrchardRunoffSpace,OrchardEnvironment);

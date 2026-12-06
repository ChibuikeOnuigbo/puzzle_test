/* Native camera, real board footprint and the same saved board
 * positions as the illustrated route. */
"use strict";
const OrchardRunoffNative=((M,S)=>{
 const shapes=new Map(),quality=()=>Settings.get("quality");
 const wood=[.51,.39,.25],end=[.65,.55,.34],water=[.16,.24,.21],rock=[.31,.34,.28],iron=[.31,.28,.22],grass=[.29,.37,.27];
 const response={set:"It sits on both saddles.",split:"That saddle has split.",length:"It won’t reach both ends.",lifted:"Free at this end.",
   reeled:"The line brought the boards back.",ashore:"The line pulled you ashore.",filed:"The original flood tab.",far:"I need to reach its end."};
 function sprite(i){
   i=(i||0)&7;
   if(shapes.has(i))return shapes.get(i);
   const c=document.createElement("canvas");c.width=64;c.height=96;
   const ctx=c.getContext("2d"),shift=Math.round(Math.sin(i/4*Math.PI)*8),rear=i===4;
   const poly=(parts,ink)=>{
     ctx.fillStyle=ink;ctx.beginPath();ctx.moveTo(...parts[0]);for(const p of parts.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.fill();
   };
   poly([[9,94],[12,78],[19,57],[17+shift,41],[29+shift,22],[43+shift,30],[49,57],[57,93]],"#192621");
   poly([[18,91],[16,78],[24,55],[26+shift,41],[43+shift,38],[46,73],[50,94]],"#465649");
   poly([[23+shift,35],[20+shift,22],[21+shift,10],[30+shift,3],[39+shift,5],[44+shift,16],[42+shift,26],[36+shift,39]],rear?"#3a4b40":"#878c79");
   if(!rear){ctx.fillStyle="#33382f";ctx.fillRect(24+shift,19,6,3);ctx.fillRect(35+shift,18,4,3);
     ctx.fillRect(32+shift,23,2,4);ctx.fillRect(27+shift,31,9,2);}
   poly([[11,86],[17,49],[23,43],[19,73],[14,88]],"#44483c");
   ctx.fillStyle="#566756";ctx.fillRect(21,61,3,11);ctx.fillRect(43,56,3,8);
   shapes.set(i,c);return c;
 }
 function watcher(t){
   const n=Math.min(1,t.heat/3.5);
   return {room:"stream",position:{x:5.85-n*2.30,z:2.60-n*.91},facing:Math.PI*1.73};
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
   quad(water,[-1.9,-.04,-4.8],[9.0,-.04,-4.8],[9.0,-.04,4.8],[-1.9,-.04,4.8]);
   const currents=high?53:low?13:26;
   for(let i=0;i<currents;i++){
     const x=-1.5+(i*113)%1052/100,z=-4.1+(i*79)%832/100;
     face(i%3?[.27,.32,.27]:[.18,.29,.25],x,-.033,z,.22+i%7*.11,i%3 ? .019 : .034);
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
   const trees=high?32:low?10:19;
   for(let i=0;i<trees;i++){
     const x=-1.8+(i*173)%1120/100,z=i%2?3.32+(i%4)*.28:-3.11-(i%4)*.29;
     box([.23,.26,.21],x,-.038,z,.14+i%5*.032,1.9+i%7*.18,.13+i%6*.025);
     quad([.21,.29,.225],[x-.43,1.92,z-.28],[x+.59,1.49,z+.16],[x+.63,2.14,z+.26],[x-.38,2.63,z+.03]);
   }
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
   let chosen=0,notice="",lastSeen=false,reeds=false,closing=false;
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
   const world={buildMesh:geometry,signature:t=>[...t.s.on,t.s.filed].join("|"),sprite,angle:(v,_,actor)=>{
     const p=actor?.position??watcher(t).position;return Math.round((Math.atan2(v.x-p.x,v.z-p.z)+Math.PI)/(Math.PI/4))%8;
   },spriteSize:[.71,1.95],contactShadow:true};
   return BellView.open({
     position:()=>pose(t.s.n),state:()=>t,actor:()=>watcher(t),
     advance(v,dt){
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
         focus:focus?{action:focus.action,edge:focus.edge}:null};
     }:null});
 }
 return {open,geometry};
})(OrchardRunoff,OrchardRunoffSpace);

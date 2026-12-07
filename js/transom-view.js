/* Transom receives its own room geometry and sprite atlas through the shared
   perspective renderer. All apertures and occluders come from TransomSpatial. */
"use strict";
const TransomView=(()=>{
 const colors={slab:[.35,.27,.245],mortar:[.34,.315,.31],overhead:[.22,.18,.20],iron:[.25,.206,.20],
   paper:[.67,.53,.34],edge:[.44,.34,.25],red:[.48,.21,.23],ash:[.12,.105,.14],amber:[.82,.52,.22]};
 const atan=(dx,dz)=>Math.atan2(dx,dz);
 function open(api){
   const {S,M,s,seed}=api;
   const pose=api.position;
   function walk(st,v,k,dt){
     v.yaw=(v.yaw+(k.turn||0))%(Math.PI*2);
     v.pitch=Math.max(-.96,Math.min(.96,v.pitch+(k.pitch||0)));
     const a=k.forward||0,b=k.strafe||0;
     const speed=a>0&&k.sprint?4.25:a<0?1.82:2.65;
     v.running=a>0&&k.sprint===true;
     if(a||b){
       const watcher=api.actor().position;
       S.walk(st,v,a*Math.sin(v.yaw)+b*Math.cos(v.yaw),a*Math.cos(v.yaw)-b*Math.sin(v.yaw),dt,speed,[watcher.x,watcher.z]);
     }
     v.room=v.area;
   }
   function object(room,name,x,y,z,label,radius=.28){return {room,name,x,y,z,label,radius};}
   function objects(st){
     const r=S.rails[st.screen];
     const items=[
       object("hood-room","profile",-4.82,1.47,-.70,"Sighting glass",.42),
       object("hood-room","hood",-4.55,.74,.30,"Hinged hood"),
       object("annex","shade",.45,1.38,-4,"Cloth rubbing",.42),
       object("annex","cord",1.4,.70,-3.75,"Waxed cord"),
       object("screen-room",st.joined?"inspect":"join",5.46,1.2,1.12,st.joined?"Witness latch":"Hood workbench",.36),
       object("sill","proof",7.97,1.22,-.54,"Witness imprint",.34),
       object("letter","letter",7.88,.94,-3.65,"Folded letter",.33)
     ];
     if(st.joined){
       M.tracks.forEach((z,i)=>items.push(object("screen-room","aim-"+i,5.43,1.38,z,
         "Aim at the "+TransomArt.position[i]+" slit",.28)));
       items.push(object("rail","rail",r.a[0],1.19,(r.a[1]+r.b[1])/2,"Drag screen or use Q / R",.58));
     }
     return items;
   }
   function pick(st,v){
     let best=null;
     const dx=Math.sin(v.yaw)*Math.cos(v.pitch), dz=Math.cos(v.yaw)*Math.cos(v.pitch), dy=Math.sin(v.pitch);
     for(const item of objects(st)){
       if(item.room!=="rail"&&item.room!==v.area)continue;
       const ax=item.x-v.x,az=item.z-v.z,ay=item.y-1.57;
       const d=ax*dx+az*dz+ay*dy;
       if(d<=.02||d>2.15||best&&d>best.distance)continue;
       if(Math.hypot(ax-dx*d,az-dz*d,ay-dy*d)>item.radius)continue;
       const target=[item.x-dx*.07,item.y-dy*.07,item.z-dz*.07];
       if(!S.seeHeight(st,[v.x,1.57,v.z],target)||S.bodyOccludes(v,api.actor().position,[dx,dy,dz],d))continue;
       best={...item,distance:d};
     }
     return best;
   }
   function geometry(st){
     const xs=[...new Set(S.boxes.flatMap(b=>[b.x0,b.x1]))].sort((a,b)=>a-b);
     const zs=[...new Set([...S.boxes.flatMap(b=>[b.z0,b.z1]),...S.lintels.sides.flat()])].sort((a,b)=>a-b);
     const pos=[],color=[],height=S.ceiling;
     const p=(x,z,y=0)=>[x,y,z];
     const fill=(c,...pts)=>{for(const i of [0,1,2,0,2,3]){pos.push(...pts[i]);color.push(...c);}};
     const floor=(x,z)=>S.floor(st,x,z);
     const flat=(c,x,z,u,v,y)=>fill(c,p(x,z,y),p(u,z,y),p(u,v,y),p(x,v,y));
     function wall(x,z,u,v){
       const slit=x===u&&(x===S.lintels.x0||x===S.lintels.x1)&&S.lintels.sides.some(([lo,hi])=>z>=lo&&v<=hi);
       const shell=(lo,hi)=>fill(colors.mortar,p(x,z,lo),p(u,v,lo),p(u,v,hi),p(x,z,hi));
       if(slit){shell(0,S.lintels.low);shell(S.lintels.high,height);}else shell(0,height);
       const mx=(x+u)/2,mz=(z+v)/2,e=.016;
       const a=x===u?(floor(mx+e,mz)?e:-e):0,b=z===v?(floor(mx,mz+e)?e:-e):0;
       const inset=(c,y,h)=>fill(c,p(x+a,z+b,y),p(u+a,v+b,y),p(u+a,v+b,h),p(x+a,z+b,h));
       inset(colors.iron,.04,.26);if(!slit)inset(colors.edge,1.18,1.225);inset(colors.iron,2.67,2.84);
     }
     function solid(c,x,z,u,v,y,h){
       flat(c,x,z,u,v,h);
       for(const [a,b,d,e] of [[x,z,u,z],[u,z,u,v],[u,v,x,v],[x,v,x,z]])fill(c,p(a,b,y),p(d,e,y),p(d,e,h),p(a,b,h));
     }
     for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){
       const [x,u]=[xs[i],xs[i+1]],[z,v]=[zs[j],zs[j+1]],mx=(x+u)/2,mz=(z+v)/2;
       if(!floor(mx,mz))continue;
       flat(colors.slab,x,z,u,v,0);flat(colors.overhead,x,z,u,v,height);
       const gap=.001;
       if(!floor(x-gap,mz))wall(x,z,x,v);
       if(!floor(u+gap,mz))wall(u,z,u,v);
       if(!floor(mx,z-gap))wall(x,z,u,z);
       if(!floor(mx,v+gap))wall(x,v,u,v);
     }
     for(const [i,w] of S.partitions.entries()){
       const {x0:x,x1:u,z0:z,z1:v}=w,ink=i?[.28,.28,.24]:[.37,.299,.246];
       solid(ink,x,z,u,v,0,S.partitionHeight);
       solid(colors.iron,x-.014,z+.04,u+.014,v-.04,.016,.17);
       solid(colors.edge,x-.012,z+.04,u+.012,v-.04,2.51,2.63);
       for(let q=z+.24;q<v-.12;q+=.52){
         // Uprights and divider grooves share the cabinets' real solid position.
         solid(colors.iron,x-.009,q,u+.009,q+.032,.23,2.49);
         solid(colors.edge,x-.028,q+.075,x-.001,q+.145,1.03,1.13);
         solid(colors.edge,u+.001,q+.075,u+.028,q+.145,1.03,1.13);
       }
       const end=i?z:v,sign=i?-1:1;
       const grip=end+sign*.005;
       fill(colors.paper,p(x+.045,grip,.47),p(u-.045,grip,.47),p(u-.045,grip,.66),p(x+.045,grip,.66));
     }
     const b=S.beam(st,seed()),r=b.occluder,l=b.lamp;
     solid(colors.iron,r.a[0]-.045,r.a[1],r.a[0]+.045,r.b[1],0,S.maskHeight);
     solid(colors.red,r.a[0]-.051,r.a[1]+.055,r.a[0]+.051,r.b[1]-.055,.40,1.99);
     for(const z of [r.a[1]+.055,r.b[1]-.085])solid(colors.edge,r.a[0]-.058,z,r.a[0]+.058,z+.032,.13,2.13);
     flat(colors.ash,r.a[0]-.31,r.a[1]-.04,r.a[0]+.36,r.b[1]+.07,.014);
     solid(colors.iron,l[0]-.105,-.126,l[0]+.105,.126,.98,1.38);
     solid(st.joined?colors.amber:colors.edge,l[0]-.03,-.085,l[0]+.136,.085,1.21,1.33);
     for(const item of objects(st)){
       if(item.room==="rail"||!floor(item.x,item.z))continue;
       const x=item.x,y=item.y,z=item.z;
       const c=item.name.startsWith("aim")?((b.illuminatesSill&&b.sill[2]===z)?colors.amber:(b.castsDecoyShadow&&b.painted[2]===z)?colors.ash:colors.edge):colors.paper;
       solid(c,x-.028,z-.145,x+.013,z+.145,y-.135,y+.135);
     }
     if(st.joined){
       const cut=b.blockedChosen?b.cut:1;
       const end=[l[0]+(b.chosen[0]-l[0])*cut,b.chosen[2]*cut];
       // This physically terminates at the occluder rather than projecting through it.
       fill(colors.amber,p(l[0]+.137,l[2],l[1]-.012),p(end[0]-.047,end[1],l[1]-.023),
         p(end[0]-.047,end[1],l[1]+.023),p(l[0]+.137,l[2],l[1]+.012));
     }
     return {pos:new Float32Array(pos),color:new Float32Array(color)};
   }
   const frames=new Map();
   function sprite(id){
     if(frames.has(id))return frames.get(id);
     const direction=id%8,knee=[0,5,-5][Math.floor(id/8)];
     const c=document.createElement("canvas");c.width=44;c.height=72;
     const p=c.getContext("2d"),side=[0,3,7,3,0,-3,-7,-3][direction],head=22+side;
     const draw=(ink,poly)=>{p.fillStyle=ink;p.beginPath();poly.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();p.fill();};
     draw("#241e27",[[3+knee,71],[13,41],[11,31],[head-12,24],[head-8,11],[head+3,4],[head+11,12],[head+11,26],[37,39],[43-knee,71],[32-knee,71],[26,60],[19+knee,70]]);
     draw("#4e3e45",[[13,32],[head-10,26],[head+7,28],[36,39],[37,65],[30,64],[26,48],[17,66],[10,67]]);
     draw("#665059",[[13,39],[26,32],[31,40],[29,51],[18,62],[20,47],[15,54]]);
     draw(direction===4?"#563d3f":"#95746a",[[head-7,17],[head+1,11],[head+9,15],[head+6,24],[head-3,27]]);
     draw("#302931",[[8,66],[14,43],[16,39],[14,56],[20,51],[14,70]]);
     draw("#78616b",[[21,40],[25,36],[26,40],[23,53],[18,59]]);
     draw("#996873",[[34,42],[36,45],[41,59],[39,64],[33,56]]);
     draw("#241e26",[[head-4,25],[head+8,22],[head+4,29],[head+1,30]]);
     if(direction!==4){
       draw("#bd9682",[[head-4,17],[head,13],[head+6,15],[head+5,17],[head-1,20]]);
       draw("#4c3639",[[head-7,21],[head-3,18],[head+2,19],[head-3,23]]);
       p.fillStyle="#211b21";p.fillRect(head-2,17,3,2);if(!side)p.fillRect(head+4,17,2,2);
       p.fillStyle="#ce9c85";p.fillRect(head-1,26,4,1);
       p.fillStyle="#723f43";p.fillRect(head-2,29,2,5);p.fillRect(head,32,1,3);
     }
     p.fillStyle="#b2a287";p.fillRect(16,46,4,1);p.fillRect(24,54,4,1);
     for(let i=0;i<16;i++){
       p.fillStyle=i%3===1?"#5f4b56":"#3c343d";
       p.fillRect(15+(i*23)%15,35+i*13%26,1+i%2,1);
     }
     frames.set(id,c);return c;
   }
   const nextAngle=(v,a)=>{
     const bearing=atan(v.x-a.position.x,v.z-a.position.z);
     const facing=a.facing||Math.PI;
     return (Math.round((bearing-facing)*4/Math.PI)+16)%8+8*(a.step||0);
   };
   const mesh={buildMesh:geometry,signature:st=>[st.screen,st.hood,st.joined,st.opened,st.proof].join("/"),sprite,angle:nextAngle,spriteSize:[.44,S.watcherHeight],contactShadow:true,
     moteVolume:{boxes:S.boxes,contains:(st,x,z)=>S.floor(st,x,z)}};
   const space={fresh:()=>({}),move:walk,pick};
   const moveRail=(item,v,offset)=>{
     if(item?.name!=="rail"||!s.joined)return false;
     const a=api.actor().position;
     const stop=S.adjacentStop(s.screen,offset,v.yaw);
     if(stop===s.screen)return true;
     const result=S.slide(s,stop,[v.x,v.z],[a.x,a.z]);
     if(result==="moved")AudioM.woodCatch();
     return true;
   };
   return BellView.open({position:()=>pose,state:()=>s,actor:api.actor,
     advance(v,dt){
       const a=api.actor(),old={...a.position},result=api.tick(v,dt);
       const distance=Math.hypot(a.position.x-old.x,a.position.z-old.z);
       if(distance>.0001){
         a.facing=atan(a.position.x-old.x,a.position.z-old.z);
         const foot=Math.floor((a.walkDistance||0)/.39);
         a.walkDistance=(a.walkDistance||0)+distance;a.step=(Math.floor(a.walkDistance/.19)%2)+1;
         if(a.pace!=="frozen"&&Math.hypot(v.x-a.position.x,v.z-a.position.z)<4&&Math.floor(a.walkDistance/.39)>foot)AudioM.footsteps(1);
       }else if(!a.frozen)a.step=0;
       if(result.caught){
         const r="annex";
         Object.assign(v,{x:1.15,z:-3.05,area:r,room:r,yaw:Math.PI});
         s.covered=false;
       }
       return result;
     },
     leave:api.leave},{title:"Transom Watch",fallback:"3D is unavailable. Explore in room view.",space,mesh,portrait:true,sprint:true,
     trace(v,a,dt){if(window.__QA__!==true)return;const b=(window.__transomTrace??=[]);b.push({t:performance.now(),dt,x:v.x,z:v.z,yaw:v.yaw,area:v.area,pitch:v.pitch,lit:v.lamp,run:v.running,wx:a.position.x,wz:a.position.z,frozen:a.frozen,pace:a.pace}); if(b.length>4200)b.shift();},
     shift:moveRail,use(item,v){
       if(item.name==="rail"){
         const face=Math.sin(v.yaw)>=0?1:-1;
         return moveRail(item,v,(s.screen===2?-1:1)*face);
       }
       if(item.name.startsWith("aim-")){
         M.action(Object.assign(s,{room:v.area}),"aim",Number(item.name.at(-1)),seed());
         return true;
       }
       return false;
     }});
 }
 return {open};
})();

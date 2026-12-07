/* Real collision and crouch under the authored bed in the ward. */
"use strict";
const LongWardView=(()=>{
 const dark=[.21,.18,.22],floor=[.39,.32,.29],wall=[.35,.35,.32],oak=[.43,.30,.22],
   iron=[.24,.21,.205],warm=[.81,.58,.28],shade=[.12,.108,.13];
 function open(api){
   const {G,M,s,seed}=api;
   const prop={room:"press",name:"seat",x:.04,y:1.13,z:-1.59,label:"Set the cradle’s bearing"};
   const start={x:0,z:-1.05,area:"press",room:"press",yaw:0,pitch:-.12,duck:false,eyeY:1.57};
   const space={
     fresh:()=>start,
     move(st,v,{turn=0,pitch=0,forward=0,strafe=0},dt){
       v.yaw=(v.yaw+turn)%(Math.PI*2);v.pitch=Math.max(-.99,Math.min(.99,v.pitch+pitch));
       if(forward||strafe){
         const next=G.walk(st,v,forward*Math.sin(v.yaw)+strafe*Math.cos(v.yaw),forward*Math.cos(v.yaw)-strafe*Math.sin(v.yaw),dt);
         v.x=next.x;v.z=next.z;
       }
       v.area=v.room=v.z>2.84?"lower":"press";
     },
     pick(st,v){
       const b=G.bed(st.bed),y=v.eyeY,dir=[Math.sin(v.yaw)*Math.cos(v.pitch),Math.sin(v.pitch),Math.cos(v.yaw)*Math.cos(v.pitch)];
       const rail={room:"press",name:"rail",x:b.x,y:b.rail,z:b.z-b.l/2,label:"Drag the bed or use Q / R"};
       return [st.attached?rail:null,st.attached&&!st.crossed?prop:null].filter(Boolean).find(item=>{
         const rel=[item.x-v.x,item.y-y,item.z-v.z],d=rel.reduce((n,k,i)=>n+k*dir[i],0);
         return d>.1&&d<1.9&&Math.hypot(...rel.map((p,i)=>p-d*dir[i]))<(item.name==="rail"?.77:.26);
       })||null;
     }
   };
   let drawnTraces=0,bedFaces=0;
   const quality=Settings.get("quality");
   function geometry(st){
     const pos=[],color=[];
     function q(c,...verts){for(const j of [0,1,2,0,2,3]){pos.push(...verts[j]);color.push(...c);}}
     function box(c,x0,y0,z0,x1,y1,z1){
       for(const [x,z,u,v] of [[x0,z0,x1,z0],[x1,z0,x1,z1],[x1,z1,x0,z1],[x0,z1,x0,z0]])
         q(c,[x,y0,z],[u,y0,v],[u,y1,v],[x,y1,z]);
       q(c,[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]);
     }
     q(floor,[-2.75,0,-1.65],[2.75,0,-1.65],[2.75,0,3.65],[-2.75,0,3.65]);
     q(dark,[-2.75,2.93,-1.65],[2.75,2.93,-1.65],[2.75,2.93,3.65],[-2.75,2.93,3.65]);
     for(const [a,b] of [[[-2.75,-1.65],[2.75,-1.65]],[[-2.75,3.65],[2.75,3.65]],[[-2.75,-1.65],[-2.75,3.65]],[[2.75,3.65],[2.75,-1.65]]]){
       const v=(p,y)=>[p[0],y,p[1]];
       q(wall,v(a,0),v(b,0),v(b,2.93),v(a,2.93));
     }
     for(let z=-1.4;z<3.3;z+=.54)q(shade,[-2.74,.009,z],[2.74,.009,z],[2.74,.009,z+.029],[-2.74,.009,z+.029]);
     drawnTraces=WardFloorArt.draw(q,quality,st.crossed);
     for(const x of [-2.75,2.71])box(oak,x,.06,-1.64,x+.04,.39,3.64);
     if(!st.crossed)box(iron,-2.74,.0,2.86,2.74,2.93,2.94);
     else box(iron,-2.74,2.22,2.86,2.74,2.93,2.94);
     bedFaces=WardBedMesh.draw(q,G.bed(st.bed),quality);
     box(oak,-.33,.76,-1.64,.33,1.33,-1.55);box(st.attached?warm:iron,-.17,.997,-1.552,.13,1.15,-1.49);
     if(st.crossed){
       for(const x of [-1.42,1.39])box(oak,x,.03,2.97,x+.11,.10,3.63);
       const a=G.alcove;box(oak,a.x0,a.y0,a.z0,a.x1,a.y1,a.z1);
     }
     return {pos:new Float32Array(pos),color:new Float32Array(color)};
   }
   let actor=null,exposed=0,retreat=false;
   function moveRail(item,v,delta){
     if(item?.name!=="rail"||!s.attached)return false;
     const next=Math.min(2,Math.max(0,s.bed+Math.sign(delta)*(Math.cos(v.yaw)>=0?1:-1)));
     if(G.slide(s,next,v)==="moved")AudioM.woodCatch();
     return true;
   }
   const reduced=matchMedia("(prefers-reduced-motion: reduce)");
   const mesh={buildMesh:geometry,signature:q=>[q.bed,q.attached,q.crossed].join("/"),sprite:index=>WardGiant.sprite(index,Settings.get("quality")),
     angle:(view,s)=>WardGiant.frameIndex(view,s,Settings.get("reducedMotion")||reduced.matches),spriteSize:[.78,2.68],contactShadow:true,
     moteVolume:{boxes:[{x0:-2.75,x1:2.75,z0:-1.65,z1:3.65}],contains:(q,_x,z)=>q.crossed||z<2.81}};
   return BellView.open({position:()=>start,state:()=>s,actor:()=>actor,
     advance(v,dt){
       const scan=M.tick(s,dt);
       const pose=M.patrolPose(s.stalker.active);
       actor=s.crossed&&scan.near?{room:"lower",position:{x:pose.x,z:pose.z},facing:pose.facing,distance:pose.distance}:null;
       exposed=actor&&v.area==="lower"&&!G.shelter(s,v)?exposed+dt:0;
       if(exposed>=1.25){
         retreat=true;Object.assign(v,{x:0,z:2.61,room:"press",area:"press",duck:false,eyeY:1.57});
         return {caught:true};
       }
       return {caught:false};
     },leave(v,item,lost){api.returnTo(v,item,lost,retreat);}},{title:"The Long Ward",fallback:"3D is unavailable. Use the room view.",space,mesh,portrait:true,
     control:{label:"Crouch",icon:"duck",key:"KeyC",pressed:false,toggle(v){
        const wanted=!v.duck;
        if(G.pass(s,{...v,duck:wanted})){v.duck=wanted;v.eyeY=wanted?.52:1.57;}
        return v.duck;
     }},
     shelter:(v,st)=>G.shelter(st,v),shift:moveRail,
     trace:window.__QA__?(v)=>{window.__wardGiantPose={x:v.x,z:v.z,eye:v.eyeY,yaw:v.yaw,pitch:v.pitch,traces:drawnTraces,bedFaces,bedStop:s.bed,
       actor:actor?{...actor.position,facing:actor.facing}:null};}:null,use(item,v){
       if(item.name==="rail")return moveRail(item,v,(s.bed===2?-1:1)*(Math.cos(v.yaw)>=0?1:-1));
       return false;
     }});
 }
 return {open};
})();

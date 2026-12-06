/* Free walking in the same chase, with the same pin and physical reflector. */
"use strict";
const GlassSidingNative=((G,O,A,T)=>{
 const radius=.164,TAU=Math.PI*2,eye=1.57;
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const ready=(s,v)=>dist(s.e.hide,v)<=.34;
 const start=(s)=>({x:s.e.hide.x,z:s.e.hide.z,pitch:0,
   yaw:Math.atan2(-s.e.hide.x,1.50-s.e.hide.z),lamp:true,room:"siding"});
 const fixtureSolid=(s,x,z)=>{
   for(const f of A.fittings(s.e)){
     if(f.name==="exit")continue;
     if(Math.hypot(x-Math.min(f.x+.107,Math.max(f.x-.107,x)),z-Math.min(f.z+.108,Math.max(f.z-.108,z)))<radius)return true;
   }
   const p=s.e.pin;
   return Math.hypot(x-Math.min(p.x+.2,Math.max(p.x-.2,x)),z-Math.min(p.z+.17,Math.max(p.z-.088,z)))<radius;
 };
 function fits(s,x,z){
   if(!A.floor(s,x-radius,z)||!A.floor(s,x+radius,z)||!A.floor(s,x,z-radius)||!A.floor(s,x,z+radius))return false;
   const k=O.blocker;
   if(Math.hypot(x-Math.min(k.x[1],Math.max(k.x[0],x)),z-Math.min(k.z[1],Math.max(k.z[0],z)))<radius)return false;
   const m=O.pane(s.state.tilt),rel=O.minus(O.V(x,0,z),m.mid),u=O.dot(rel,m.along),d=O.dot(rel,m.normal);
   if(Math.hypot(Math.max(0,Math.abs(u)-m.width/2-.066),Math.max(0,Math.abs(d)-.055))<radius)return false;
   return !fixtureSolid(s,x,z);
 }
 function move(s,v,input,dt){
   if(!Number.isFinite(dt)||dt<=0)return v;
   v.yaw=(v.yaw+(input.turn||0)+TAU)%TAU;v.pitch=Math.max(-.89,Math.min(.89,v.pitch+(input.pitch||0)));
   const f=input.forward||0,d=input.strafe||0,k=Math.min(dt,.085)*1.94/Math.max(1,Math.hypot(f,d)),
     dx=k*(Math.sin(v.yaw)*f+Math.cos(v.yaw)*d),dz=k*(Math.cos(v.yaw)*f-Math.sin(v.yaw)*d);
   const n=Math.ceil(Math.hypot(dx,dz)/.033)||1;
   for(let i=0;i<n;i++){
     if(fits(s,v.x+dx/n,v.z))v.x+=dx/n;
     if(fits(s,v.x,v.z+dz/n))v.z+=dz/n;
   }
   return v;
 }
 function decide(s,v){
   const c=O.camera(O.V(v.x,eye,v.z),v.yaw,v.pitch,1.48*360);
   const cast=O.projectedSight(c,O.pane(s.state.tilt),s.actor.position,{flashlight:v.lamp&&s.state.clean,
     width:720*v.aspect,clear:G.ray});
   return cast.hold&&(Math.hypot(v.x-s.e.pin.x,v.z-s.e.pin.z,eye-s.e.pin.y)<.77)&&G.ray(c.eye,s.e.pin);
 }
 function pick(s,v){
   const c=O.camera(O.V(v.x,eye,v.z),v.yaw,v.pitch),hits=[];
   if(!s.state.filed&&decide(s,v))hits.push({name:"take",label:"Reach to the shelf for Nell’s wax pin",d:2});
   if(!s.state.trace){
     const mark=T.mark(s.e),vec=O.minus(mark,c.eye),d=O.dot(vec,c.forward);
     if(d>.03&&d<1.44&&O.norm(vec)**2-d*d<.14**2&&G.ray(c.eye,mark))
       hits.push({name:"trace",label:T.label,d});
   }
   for(const f of A.fittings(s.e)){
     if(f.name!=="exit"&&(!ready(s,v)||(s.state.clean&&f.name==="clean")))continue;
     const rel=O.minus(f,c.eye),d=O.dot(rel,c.forward),r=f.name==="exit"?.26:.118;
     if(d<.03||d>1.49||O.norm(rel)**2-d*d>=r*r||!G.ray(c.eye,f))continue;
     hits.push({...f,d});
   }
   return hits.sort((a,b)=>a.d-b.d)[0]||null;
 }
 const space={fresh:()=>({x:0,z:0,yaw:0,pitch:0,room:"siding"}),move,pick};
 function open(state,save,leave){
   let lostToKeeper=false;
   return BellView.open({
     position:()=>start(state),
     state:()=>state,actor:()=>state.actor,
     advance(v,dt){
       const was=state.alert;
       if(G.step(state,dt,v)==="caught"){lostToKeeper=true;return {caught:true};}
       if(!was&&state.alert){AudioM.woodCatch();return {cue:"The side rail creaks."};}
       return {};
     },
     leave(v,request,lost){
       if(window.__QA__)delete window.__glassNative;
       leave(request?.name==="exit"&&!lost&&(lostToKeeper===false),lostToKeeper,lost);
     }
   },{
     space,mesh:A.forEdition(state.e),portrait:true,touchStrafe:true,title:"Walk the Glass Siding",
     fallback:"3D reflection isn’t available here. The illustrated glass remains playable.",
     shelter:v=>ready(state,v),
     use(p,v){
       if(p.name==="exit")return false;
       if(p.name==="take"&&!decide(state,v))return "Keep the beam on the glass.";
       const result=G.action(state,p.name);
       if(!result)return true;
       if(["clean","turn","filed","trace"].includes(result))save(state.state,result);
       if(result==="trace"){AudioM.woodCatch();return T.note(state.state.filed);}
       if(result==="filed"){AudioM.discover();return "Nell’s wax pin is in hand.";}
       if(result==="turn"||result==="clean")AudioM.woodCatch();
       return result==="clean"?"The wiper clears the dust.":result==="turn"?"The glass turns.":"Keep the beam on the glass.";
     },
     trace:window.__QA__?(v)=>{window.__glassNative={x:v.x,z:v.z,yaw:v.yaw,pitch:v.pitch,aspect:v.aspect,
       lamp:v.lamp,clean:state.state.clean,tilt:state.state.tilt,filed:state.state.filed,frozen:state.frozen,
       keeper:{...state.actor.position},reflects:!!A.mesh.reflection(state,v,state.actor),take:decide(state,v)};}:null
   });
 }
 return {open,pick,move,fits,start};
})(GlassSiding,GlassOptics,GlassNativeArt,GlassSidingTraces);

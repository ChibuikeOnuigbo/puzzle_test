/* One optional reflected encounter; all rescue and evidence states are local. */
"use strict";
const GlassSiding=((O,AI)=>{
 const home="dressersorting",room="glasssiding",owns=id=>id===room;
 const {V,plus,minus,scale,norm,pane}=O;
 const radius=.22,eye=1.57;
 const ahead=1.12,blocked=O.blocker;
 function edition(seed){
   const n=Number(seed)>>>0,side=n%2?-1:1;
   return {side,start:side===1?0:4,
      hide:V(-2.20*side,eye,-1.80),shelf:V(-2.70*side,eye,-1.47),
      perch:V(2.20*side,1.46,-1.80),pin:V(-2.62*side,1.40,-.87)};
 }
 const fresh=e=>({tilt:e.start,clean:false,filed:false});
 function restore(raw,e){
   const s=fresh(e);
   if(Number.isInteger(raw?.tilt)&&raw.tilt>=0&&raw.tilt<O.angles.length)s.tilt=raw.tilt;
   s.clean=raw?.clean===true;s.filed=s.clean&&raw?.filed===true;
   if(raw?.trace===true)s.trace=true;
   return s;
 }
 const linked=(a,b,ready)=>a===room&&b===home||ready===true&&a===home&&b===room;
 function keeper(e){
   const a=new AI({position:e.perch,room:"siding",speed:2.18,hearingRadius:12,memorySeconds:4.2,unseenPace:{creep:.24,delay:2,ramp:1.10}});
   a.stride=0;a.facing=e.side<0?1.47:-1.47;
   return a;
 }
 const session=(e,raw)=>({state:restore(raw,e),e,actor:keeper(e),reach:0,dest:0,torch:true,aim:0,latch:0,ticks:0,alert:false,frozen:false});
 const eased=t=>t*t*(3-2*t);
 const player=t=>t.native?V(t.native.x,eye,t.native.z):plus(t.e.hide,scale(minus(t.e.shelf,t.e.hide),eased(t.reach)));
 const heading=t=>t.native?t.native.yaw:Math.atan2(-t.e.hide.x,1.50-t.e.hide.z)+t.aim*t.e.side;
 const camera=t=>O.camera(player(t),heading(t),t.native?.pitch||0,t.native?1.48*360:642);
 const ray=(a,b)=>!O.hitBox(a,b);
 const edge=t=>t.native?norm(minus(player(t),t.e.pin))<=.77:t.reach>.95;
 function bodyClear(p,t){
   return p.x>=-3.45&&p.x<=3.45&&p.z>=-2.84&&p.z<=ahead+.16&&
      !(p.x>blocked.x[0]-radius&&p.x<blocked.x[1]+radius&&p.z<blocked.z[1]+radius)&&
      (!t||t.reach>.025||p.x*t.e.side>.4);
 }
 const optics=(t,c=camera(t),body=t.actor.position)=>{
   const r=O.projectedSight(c,pane(t.state.tilt),body,{flashlight:t.torch&&t.state.clean,clear:ray,
     width:t.native?720*t.native.aspect:1280});
   return r;
 };
 function route(from,to){
   const span={x:[blocked.x[0]-radius,blocked.x[1]+radius],y:blocked.y,z:[blocked.z[0],blocked.z[1]+radius]};
   if(!O.hitBox(from,to,span))return to;
   const side=from.x>=0?1:-1;
   if(from.z<ahead-.035)return V(side*Math.max(.55,Math.abs(from.x)),from.y,ahead);
   return V(Math.sign(to.x||-side)*.64,from.y,ahead);
 }
 function action(t,id){
   if(id==="trace"&&!t.state.trace){t.state.trace=true;return "trace";}
   if(id==="torch"){t.torch=!t.torch;return "torch";}
   if(id==="aim"){t.aim=t.aim===0?.48:0;return "aim";}
   if(id==="cover"){t.dest=0;return "cover";}
   if(id==="forward"){
     if(t.dest===1||t.state.filed)return "";
     t.dest=1;return "forward";
   }
   if(id==="take"){
     if(!edge(t)||t.state.filed||!t.state.clean||!optics(t).hold||norm(minus(player(t),t.e.pin))>.77||!ray(player(t),t.e.pin))return "reach";
     t.state.filed=true;t.alert=false;t.dest=0;return "filed";
   }
   if(t.reach>.001||t.dest!==0)return "";
   if(id==="clean"&&!t.state.clean){t.state.clean=true;return "clean";}
   if(id==="left"||id==="right"){
     t.state.tilt=(t.state.tilt+O.angles.length+(id==="left"?-1:1))%O.angles.length;
     return "turn";
   }
   return "";
 }
 function step(t,seconds,native=null){
   const dt=Number.isFinite(seconds)?Math.max(0,Math.min(.12,seconds)):0;
   t.native=native;
   if(native){
     t.torch=native.lamp!==false;
     const cover=norm(minus(V(native.x,eye,native.z),t.e.hide))<=.34;
     t.reach=cover?0:1;t.dest=t.reach;
   }else if(t.reach!==t.dest)t.reach=Math.max(0,Math.min(1,t.reach+Math.sign(t.dest-t.reach)*dt/.70));
   t.ticks+=dt;
   const from=player(t),c=camera(t),a=t.actor,was=a.position;
   if(t.reach>.01&&!t.state.filed){
     t.latch+=dt;
     if(t.latch>=.20){a.hear({position:from,room:"siding",kind:"rail-creak",loudness:1.22});t.latch=0;}
   }
   if(t.reach===0&&t.dest===0){
     a.target=null;a.unseenSeconds=0;t.latch=0;
   }
   const q=a.update(dt,{camera:{position:c.eye,forward:c.forward,aspect:t.native?.aspect||16/9,fovY:t.native?2*Math.atan(1/1.48):1.03},
     flashlight:{enabled:t.torch,range:8.65,halfAngle:.38},player:{position:from,room:"siding"},
     hasLineOfSight:(x,y)=>t.reach>.01&&!t.state.filed&&ray(x,y),
     reflectsObservation:body=>optics(t,c,body).hold,
     waypoint:route,nextPosition:p=>!t.state.filed&&bodyClear(p,t)?p:false});
   const distance=norm(minus(q.position,was));
   if(distance>.001){a.stride+=distance;a.facing=Math.atan2(q.position.x-was.x,q.position.z-was.z);}
   t.alert=!!q.target&&!q.frozen&&t.reach>.012;
   t.frozen=q.frozen;
   if(!t.state.filed&&t.alert&&norm(minus(from,q.position))<.68&&ray(from,q.position)){
     t.reach=0;t.dest=0;t.aim=0;t.torch=true;t.actor=keeper(t.e);t.alert=false;t.frozen=false;t.latch=0;t.native=null;
     return "caught";
   }
   t.returning=false;
   if(t.reach===0&&t.dest===0&&!q.frozen&&norm(minus(a.position,t.e.perch))>.02){
     const waypoint=route(a.position,t.e.perch),travel=minus(waypoint,a.position),size=norm(travel);
     const next=plus(a.position,scale(travel,Math.min(1,dt*1.71/Math.max(.001,size))));
     if(bodyClear(next,null)){
       a.position=next;t.returning=true;a.stride+=norm(minus(next,q.position));a.facing=Math.atan2(travel.x,travel.z);
     }
   }
   return "";
 }
 return Object.freeze({home,room,owns,edition,fresh,restore,linked,keeper,session,player,heading,camera,edge,optics,action,step,bodyClear,ray});
})(typeof module!=="undefined"&&module.exports?require("./GlassOptics"):GlassOptics,
 typeof module!=="undefined"&&module.exports?require("./EntityAI"):EntityAI);
if(typeof module!=="undefined"&&module.exports)module.exports=GlassSiding;

/* Bounded plane-mirror optics shared by painting, torch and pursuit. */
"use strict";
const GlassOptics=(()=>{
const V=(x,y,z)=>({x,y,z}),plus=(a,b)=>V(a.x+b.x,a.y+b.y,a.z+b.z),minus=(a,b)=>V(a.x-b.x,a.y-b.y,a.z-b.z),
 scale=(p,k)=>V(p.x*k,p.y*k,p.z*k),dot=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z,norm=p=>Math.hypot(p.x,p.y,p.z);
const unit=p=>norm(p)>1e-10?scale(p,1/norm(p)):V(0,0,0);
const epsilon=1e-4;
const fitting=Object.freeze({mid:V(0,1.49,1.50),width:1.48,height:1.78});
const blocker=Object.freeze({x:[-.14,.14],y:[0,2.77],z:[-2.84,.68]});
const angles=Object.freeze([-18,-9,0,9,18].map(a=>a*Math.PI/180));
function pane(i){
 const angle=angles[i];if(!Number.isFinite(angle))return null;
 return {...fitting,normal:V(-Math.sin(angle),0,-Math.cos(angle)),along:V(Math.cos(angle),0,-Math.sin(angle))};
}
// Outer size is the solid prop. Both renderers and observation use the
// same smaller rectangle of glass visible inside its bevel.
const aperture=m=>({w:m.width*.5*.974,h:m.height*.5*.971});
function reflect(p,m){
 return minus(p,scale(m.normal,2*dot(minus(p,m.mid),m.normal)));
}
function hitBox(a,b,box=blocker){
 let lo=epsilon,hi=1-epsilon;
 for(const key of ["x","y","z"]){
   const d=b[key]-a[key],[l,r]=box[key];
   if(Math.abs(d)<epsilon){if(a[key]<l||a[key]>r)return false;continue;}
   const x=(l-a[key])/d,y=(r-a[key])/d;
   lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y));if(lo>hi)return false;
 }
 return true;
}
function path(eye,body,m,clear=(a,b)=>!hitBox(a,b)){
 if(!m||dot(minus(eye,m.mid),m.normal)<=epsilon||dot(minus(body,m.mid),m.normal)<=epsilon)return null;
 const virtual=reflect(body,m),u=minus(virtual,eye),d=dot(u,m.normal);
 if(Math.abs(d)<epsilon)return null;
 const t=dot(minus(m.mid,eye),m.normal)/d;
 if(t<=epsilon||t>=1-epsilon)return null;
 const hit=plus(eye,scale(u,t)),p=minus(hit,m.mid),local=V(dot(p,m.along),p.y,0);
 const {w,h}=aperture(m);
 if(Math.abs(local.x)>=w||Math.abs(local.y)>=h||!clear(eye,hit)||!clear(hit,body))return null;
 return {virtual,hit,local,length:norm(minus(eye,hit))+norm(minus(body,hit))};
}
function sight(eye,body,m,forward,{frustum=.65,beam=.38,range=8.65,flashlight=true,clear}={}){
 const optical=path(eye,body,m,clear);
 if(!optical)return {visible:false,lit:false,hold:false,hit:null};
 const aim=dot(unit(minus(optical.hit,eye)),unit(forward)),visible=aim>=Math.cos(frustum),
   lit=flashlight&&aim>=Math.cos(beam)&&optical.length<=range;
 return {visible,lit,hold:visible&&lit,hit:optical.hit,local:optical.local,virtual:optical.virtual,distance:optical.length};
}

// Candidate illustrated camera uses the same physical pane width and virtual
// actor as the gaze test. Clipping the sprite to the projected quadrilateral
// prevents it flashing outside the glass during a sidestep.
function camera(eye,heading,pitch=0,focal=642){
 const forward=V(Math.sin(heading)*Math.cos(pitch),Math.sin(pitch),Math.cos(heading)*Math.cos(pitch)),
 right=V(Math.cos(heading),0,-Math.sin(heading)),
 up=V(-Math.sin(heading)*Math.sin(pitch),Math.cos(pitch),-Math.cos(heading)*Math.sin(pitch));
 return {eye,forward,right,up,focal};
}
function screen(c,p){
 const a=minus(p,c.eye),d=dot(a,c.forward);
 if(d<.07)return null;
 return [640+c.focal*dot(a,c.right)/d,360-c.focal*dot(a,c.up)/d,d];
}
function coverage(c,m,outerFrame=false){
 if(!m||dot(minus(c.eye,m.mid),m.normal)<epsilon)return null;
 const {w,h}=outerFrame?{w:m.width*.5,h:m.height*.5}:aperture(m);
 const vertices=[[-w,h],[w,h],[w,-h],[-w,-h]].map(([x,y])=>screen(c,plus(m.mid,plus(scale(m.along,x),V(0,y,0)))));
 return vertices.every(Boolean)?vertices:null;
}
function renderInfo(c,m,body,height,clear){
 const full=coverage(c,m);
 if(!full)return null;
 const frame=coverage(c,m,true)??full,focus=path(c.eye,body,m,clear);
 if(!focus)return {aperture:full,frame,actor:null};
 const head=screen(c,reflect(V(body.x,height,body.z),m)),feet=screen(c,reflect(V(body.x,0,body.z),m));
 return {aperture:full,frame,actor:head&&feet?{x:head[0],top:head[1],bottom:feet[1],depth:head[2]}:null};
}

// Rectangular frustum for the eventual illustrated camera. Flashlight remains
// a genuinely circular cone (not the same as the camera's rectangular view).
function projectedSight(c,m,body,opts={}){
 const info=path(c.eye,body,m,opts.clear);
 if(!info)return {visible:false,lit:false,hold:false};
 const spot=screen(c,info.hit),wide=opts.width||1280,tall=opts.height||720;
 const visible=!!spot&&spot[0]>=640-wide/2&&spot[0]<=640+wide/2&&spot[1]>=360-tall/2&&spot[1]<=360+tall/2;
 const cone=dot(unit(minus(info.hit,c.eye)),c.forward);
 const lit=opts.flashlight!==false&&cone>=Math.cos(opts.beam??.38)&&info.length<=(opts.range??8.65);
 return {visible,lit,hold:visible&&lit,spot,info};
}
return Object.freeze({V,plus,minus,scale,dot,norm,unit,fitting,blocker,angles,pane,aperture,reflect,hitBox,path,sight,camera,screen,coverage,renderInfo,projectedSight});
})();
if(typeof module!=="undefined"&&module.exports)module.exports=GlassOptics;

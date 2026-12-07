/* The lamp, glass plane, and underlying paper are separate physical surfaces. */
"use strict";
const ReceiverImpression=(()=>{
 const key="receiver-impression",pivot=150,openAngle=1.59;
 const factor=a=>Math.cos(a)-.7*Math.sin(a),project=(y,a)=>pivot+(y-pivot)*factor(a);
 const marks=Object.freeze([
   {name:"Glass test impression",x:126,y:208,surface:"leaf",cut:"M-10 7l20-14m-20 0 20 14"},
   {name:"Triangle report",x:221,y:207,surface:"paper",cut:"M-10 6 0-8 10 6Z"},
   {name:"Square report",x:316,y:207,surface:"paper",cut:"M-8-7h16v14H-8Z"},
   {name:"Diamond report",x:411,y:207,surface:"paper",cut:"M-8 0 0-8 9 0 0 8Z"},
   {name:"Arch report",x:506,y:207,surface:"paper",cut:"M-8 7V-4q8-10 16 0V7"}
 ].map(Object.freeze));
 const restore=raw=>({raised:raw?.raised===true,raked:raw?.raked===true,mark:Number.isInteger(raw?.mark)&&marks[raw.mark]?raw.mark:null});
 const session=raw=>({s:restore(raw),motion:null});
 function act(t,id,mark){
   const s=t.s;
   if(t.motion)return "moving";
   if(id==="glass"){t.motion={from:s.raised?openAngle:0,to:s.raised?0:openAngle,time:0};return "hinge";}
   if(id==="rake"){s.raked=!s.raked;return "rake";}
   if(id==="tag"){
     if(!s.raised)return "raise";
     if(!s.raked)return "light";
     if(!Number.isInteger(mark)||!marks[mark])return "";
     s.mark=s.mark===mark?null:mark;return "tag";
   }
   if(id!=="file")return "";
   if(!s.raised)return "raise";
   if(!s.raked)return "light";
   if(s.mark===null)return "tag-first";
   return marks[s.mark].surface==="leaf"?"file":"paper";
 }
 function tick(t,dt){
   if(!t.motion||!(dt>0)||!Number.isFinite(dt))return false;
   const m=t.motion;m.time=Math.min(.38,m.time+Math.min(.09,dt));
   if(m.time<.38)return false;
   t.s.raised=m.to===openAngle;t.motion=null;return true;
 }
 function angle(t){
   if(!t.motion)return t.s.raised?openAngle:0;
   const m=t.motion,x=m.time/.38,k=x*x*(3-2*x);return m.from+k*(m.to-m.from);
 }
 return {key,pivot,openAngle,marks,factor,project,restore,session,act,tick,angle};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=ReceiverImpression;

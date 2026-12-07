/* The joint's inclined physical floor is also its world mesh. */
"use strict";
const EchoJointView=(()=>{
 function open(api){
   const {s,G,M}=api, start={x:-1.5,z:0,y:1.21,room:"landing",area:"landing",yaw:Math.PI/2,pitch:-.14,eyeY:2.78};
   const wood=[.47,.35,.24],metal=[.35,.31,.28],plaster=[.34,.33,.31],iron=[.23,.21,.22],dark=[.14,.117,.14],warm=[.66,.51,.32];
   function mesh(){
      const pos=[],col=[];
      function q(c,...pts){for(const i of [0,1,2,0,2,3]){pos.push(...pts[i]);col.push(...c);}}
      function patch(c,x,z,u,v,y){q(c,[x,y,z],[u,y,z],[u,y,v],[x,y,v]);}
      function wall(c,x,z,u,v,lo,hi){q(c,[x,lo,z],[u,lo,v],[u,hi,v],[x,hi,z]);}
      patch(wood,-2.25,-1.70,.12,1.70,1.208);
      patch(dark,-2.26,-1.70,6.5,4.2,-.35);
      patch(dark,-2.26,-2.65,6.5,4.2,4.93);
      wall(plaster,-2.26,-1.70,-2.26,1.70,1.20,4.93);
      wall(plaster,-2.24,-1.70,.12,-1.70,1.20,4.93);
      wall(plaster,.12,1.70,-2.24,1.70,1.20,4.93);
      const l=G.layout(s),v=(u,w,h)=>[l.ux*u-l.uz*w,h,l.uz*u+l.ux*w];
      const rise=u=>1.21+(l.tip.y-1.21)*Math.max(0,Math.min(1,u/l.len));
      const deck=(a,b,h,z)=>q(wood,v(a,-h,rise(a)+z),v(b,-h,rise(b)+z),v(b,h,rise(b)+z),v(a,h,rise(a)+z));
      deck(.012,l.len,.54,0);
      for(let i=1;i<=12;i++){
        const a=l.len*i/13,b=a+.025;
        q(iron,v(a,-.535,rise(a)+.008),v(b,-.535,rise(b)+.008),v(b,.535,rise(b)+.008),v(a,.535,rise(a)+.008));
      }
      for(const side of [-.53,.53]){
        q(metal,v(0,side,1.21),v(l.len,side,l.tip.y),v(l.len,side,l.tip.y-.24),v(0,side,1.21-.24));
        q(warm,v(.02,side,1.86),v(l.len,side,l.tip.y+.65),v(l.len,side,l.tip.y+.71),v(.02,side,1.92));
        for(const u of [.12,1.8,l.len-.12])
          q(metal,v(u,side,rise(u)),v(u+.065,side,rise(u)),v(u+.065,side,rise(u)+.72),v(u,side,rise(u)+.72));
      }
      if(!s.secured)wall(iron,.123,-1.69,.123,1.69,1.21,2.21);
      else{
        deck(l.len,l.len+2.19,.88,0);
        q(plaster,v(l.len+2.2,-.88,l.tip.y),v(l.len+2.2,.88,l.tip.y),v(l.len+2.2,.88,4.9),v(l.len+2.2,-.88,4.9));
      }
      return {pos:new Float32Array(pos),color:new Float32Array(col)};
   }
   const space={
      fresh:()=>start,
      move(st,v,{forward=0,strafe=0,turn=0,pitch=0},dt){
        v.yaw=(v.yaw+turn)%(Math.PI*2);v.pitch=Math.max(-.94,Math.min(.94,v.pitch+pitch));
        if(forward||strafe){
          const p=G.walk(st,v,forward*Math.sin(v.yaw)+strafe*Math.cos(v.yaw),forward*Math.cos(v.yaw)-strafe*Math.sin(v.yaw),dt);
          v.x=p.x;v.z=p.z;
        }
        const f=G.floor(st,v);v.y=f.height;v.eyeY=v.y+1.57;v.area=v.room=f.space;
      },
      pick(){return null;}
   };
   return BellView.open({position:()=>start,state:()=>s,actor:()=>null,advance:()=>({caught:false}),leave:api.leave},{
     title:"The Echo Joint",fallback:"3D is unavailable. Use the supported walkway in room view.",
     portrait:true,space,mesh:{buildMesh:mesh,signature:st=>[st.pivot,st.rise,st.secured].join("/")}
   });
 }
 return {open};
})();

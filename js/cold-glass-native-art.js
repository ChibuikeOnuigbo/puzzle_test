/* Two actual glass surfaces occlude each other if viewed from the side. */
"use strict";
const ColdGlassNativeArt=((S,M)=>{
 const enamel=[.57,.555,.476],wall=[.365,.374,.345],floor=[.279,.285,.26],metal=[.285,.254,.215],
  brass=[.68,.49,.315],wood=[.44,.313,.233],blue=[.208,.302,.352],ink=[.145,.177,.172],card=[.69,.604,.462];
 const dim=(c,k)=>c.map(x=>x*k);
 const lights=[
  DreamPracticalLight.config({x:-.46,y:2.47,z:-1.01,zone:[-1.89,1.89,-2.60,3.1],level:.84,phase:.61}),
  DreamPracticalLight.config({x:1.98,y:1.89,z:1.73,zone:[-1.89,1.89,-.30,3.1],level:.80,phase:0,axis:[-.97,-.22,.09],tint:[.48,.67,.91],steady:true}),
  DreamPracticalLight.config({x:.12,y:2.51,z:-3.96,zone:[-1.89,1.89,-5.24,-2.91],level:.87,phase:1.6})
 ];
 function build(e,s,q,phase){
  const pos=[],color=[],hi=q==="high",med=q!=="low";
  function quad(c,a,b,d,f){for(const p of [a,b,d,a,d,f]){pos.push(...p);color.push(...c);}}
  function box(c,x,y,z,X,Y,Z){
   quad(c,[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]);
   for(const [t,j,k,l] of [[x,z,X,z],[X,z,X,Z],[X,Z,x,Z],[x,Z,x,z]])quad(dim(c,.76),[t,y,j],[k,y,l],[k,Y,l],[t,Y,j]);
  }
  function gash(c,x,y,z,X,Y,Z,r=.007){
   const xx=X-x,yy=Y-y,n=Math.hypot(xx,yy)||1,v=xx*r/n,h=-yy*r/n;
   quad(c,[x+h,y+v,z],[X+h,Y+v,Z],[X-h,Y-v,Z],[x-h,y-v,z]);
  }
  for(const [id,b] of Object.entries(S.rooms)){
   const {x0,x1,z0,z1}=b;
   box(floor,x0,-.022,z0,x1,0,z1);box(dim(wall,.74),x0,2.68,z0,x1,2.72,z1);
   box(wall,x0-.025,0,z0,x0,2.68,z1);
   if(id===S.bay){
    box(wall,x1,0,z0,x1+.026,2.68,1.13);box(wall,x1,0,2.29,x1+.026,2.68,z1);
    box(wall,x1,0,1.12,x1+.026,1.16,2.30);box(wall,x1,2.30,1.11,x1+.026,2.68,2.30);
   }else box(wall,x1,0,z0,x1+.026,2.68,z1);
   for(let z=z0+.19;z<z1;z+=.48)box(dim(floor,.61),x0+.01,.002,z,x1-.015,.005,z+.017);
   for(const x of [x0+.020,x1-.073])box(wood,x,.025,z0+.018,x+.052,.18,z1-.022);
   if(med)for(let j=0;j<(hi?42:23);j++){
    const z=z0+.10+(j*71)%93/100*(z1-z0-.22),y=.24+(j*47)%57/100*2.28;
    box(dim(wall,.70+j%4*.081),x0+.002,y,z,x0+.009,y+.012,z+.06+(j%4)*.037);
   }
  }
  box(wall,-1.89,0,-5.266,1.89,2.69,-5.24);box(wall,-1.89,0,3.10,1.89,2.69,3.13);
  const d=S.door;
  box(floor,d.x0,-.022,d.z0,d.x1,0,d.z1);
  box(wall,-1.89,0,d.z0,d.x0,2.68,d.z1);box(wall,d.x1,0,d.z0,1.89,2.68,d.z1);
  box(wall,d.x0,2.24,d.z0,d.x1,2.68,d.z1);
  for(const x of [d.x0,d.x1])box(wood,x-.039,0,d.z0-.033,x+.039,2.27,d.z1+.033);
  box(wood,d.x0-.037,2.21,d.z0,d.x1+.037,2.35,d.z1);
  // The blue sea is outside the masonry, not a light-painted wall patch.
  box(blue,2.65,.66,.57,2.67,2.73,2.99);
  box([.558,.669,.72],2.632,2.08,1.48,2.651,2.20,1.60);
  box(wood,1.87,1.11,1.105,2.057,1.18,2.315);
  box(wood,1.87,2.234,1.105,2.057,2.305,2.315);
  box(metal,1.867,1.15,1.68,2.01,2.25,1.73);
  for(const l of [lights[0],lights[2]]){
   box(metal,l.x-.017,l.y,l.z-.017,l.x+.018,2.704,l.z+.015);
   box(wood,l.x-.148,l.y,l.z-.111,l.x+.146,l.y+.057,l.z+.116);
   box([.831,.65,.391],l.x-.104,l.y-.020,l.z-.086,l.x+.105,l.y+.005,l.z+.084);
  }
  // Both posts and the bowl meet the floor. The pane faces are depth tested.
  box(enamel,-.76,.78,.294,.76,.99,1.16);
  box(dim(enamel,.68),-.688,.93,.38,.689,1.00,1.078);
  for(const x of [-.674,.620])for(const u of [.37,1.011])box(metal,x,0,u,x+.066,.83,u+.073);
  box(metal,-.063,.032,.591,.063,.82,.696);
  box(metal,-.082,.026,.63,.085,.093,.93);
  box(brass,-.736,.966,.476,.734,1.057,.799);
  box(brass,-.716,1.953,.495,.715,2.015,.760);
  for(const x of [-.715,.667])box(brass,x,1.04,.481,x+.049,1.960,.770);
  for(const u of [1.208,1.55,1.83])box(dim(brass,.72),-.744,u,.49,-.70,u+.085,.755);
  box(ink,-.673,1.053,.570,.672,1.953,.674);
  const mask=M.fogMask(s);
  for(const k of [0,1]){
   const z=k===0?.548:.703;
   for(let i=0;i<8;i++){
    const x=S.stripX(i),part=mask?.[i];
    const fog=part==="wet"?[.43,.475,.451]:part==="protected"?[.241,.304,.322]:[.16,.23,.25];
    quad(fog,[x-.083,1.057,z],[x+.082,1.057,z],[x+.082,1.952,z],[x-.083,1.952,z]);
    if(part==="wet"&&med)for(let j=0;j<(hi?7:3);j++){
     const X=x-.064+(j*23+i*17)%91*.00135,Y=1.132+(j*29)%57*.012;
     const xx=X+.003*(j%2?1:-1),d=Y-.049-(j%3)*.023;
     gash([.55,.606,.573],X,Y,z+(k===0?-.002:.002),xx,d,z+(k===0?-.002:.002),.0028);
    }
    if(i===e.dry&&part==="protected"&&(s.clear&(1<<k))){
     const a=k===0?-.005:.005;
     for(let j=0;j<5;j++){
       const r=.019+j*.007,y=1.52-j*.025;
       gash(card,x-r,y,z+a,x,y+.015,z+a,.004);
       gash(card,x,y+.015,z+a,x+r,y+.005,z+a,.0037);
     }
    }
   }
  }
  if(s.piece!==null){
   const feet=M.shape(M.pieces[s.piece],s.offset,s.flip);
   for(const i of feet){
    const x=S.stripX(i);box(brass,x-.034,s.seated?1.032:1.005,s.seated?.556:.240,x+.041,s.seated?1.112:1.080,s.seated?.685:.358);
   }
  }
  for(const o of S.offset)box(dim(brass,o.n===s.offset?1:.69),o.x-.033,.995,.213,o.x+.033,1.031,.274);
  for(const o of [S.flipper,S.seat])box(brass,o.x-.064,.849,o.z-.049,o.x+.055,.928,o.z+.053);
  if(!s.cloth||s.clear===3)box(s.filed?metal:card,.796,.992,.236,.947,1.053,.394);
  box(dim(enamel,.78),-1.74,.68,-.495,-1.07,.946,.356);
  for(const x of [-1.68,-1.22])box(metal,x,.002,-.40,x+.095,.719,-.302);
  for(const p of S.feeds){
   box(brass,p.x-.043,.925,p.z-.028,p.x+.043,1.131,p.z+.043);
   box(dim(brass,.74),p.x-.073,1.093,p.z-.042,p.x+.073,1.135,p.z+.052);
   if(s.wet===p.n){
    const bright=.83+(Math.sin(phase*3.2)+1)*.085;
    box(dim([.37,.49,.51],bright),p.x-.052,.948,p.z+.051,p.x+.052,.957,p.z+.29);
   }
  }
  const b=S.shelf;
  box(wood,b.x0,.858,b.z0,b.x1,.966,b.z1);
  for(const x of [b.x0+.07,b.x1-.14])for(const z of [b.z0+.065,b.z1-.103])box(metal,x,0,z,x+.093,.86,z+.078);
  for(const p of S.pieces){
   box(dim(brass,.85),p.x-.17,1.032,p.z-.06,p.x+.17,1.099,p.z+.058);
   M.pieces[p.n].forEach(i=>{const x=p.x-.128+i*.059;box(brass,x-.015,.972,p.z-.025,x+.017,1.044,p.z+.02);});
  }
  box(wood,-1.276,1.32,-5.186,.94,1.96,-5.061);
  box(brass,-1.211,1.38,-5.058,.874,1.896,-5.042);
  for(let i=0;i<8;i++){
   const x=-1.082+i*.273;box(e.guide.includes(i)?ink:metal,x-.048,1.59,-5.039,x+.046,1.668,-5.026);
  }
  for(const [i,x] of [1.03,1.50].entries()){
    box(wood,x-.162,1.35,-5.187,x+.155,1.957,-5.071);
    box(i===e.feed?blue:wood,x-.135,1.377,-5.071,x+.125,1.928,-5.048);
    for(let j=0;j<5;j++)box(i===e.feed?rLight:metal,x-.021+j*.008,1.41+j*.054,-5.046,x-.013+j*.008,1.48+j*.047,-5.040);
  }
  return {pos:new Float32Array(pos),color:new Float32Array(color)};
 }
 const rLight=[.51,.64,.661];
 return Object.freeze({build,lights});
})(ColdGlassSpace,ColdGlass);

/* The visible plate is built from the same stop and footprint coordinates
   that the first-person picker reads. Tier changes don't alter a solid. */
"use strict";
const SecondShadowWalkArt=((M,S)=>{
 const stone=[.418,.41,.336],oak=[.46,.362,.252],iron=[.274,.309,.266],foot=[.35,.327,.251],brass=[.64,.512,.323],
  black=[.118,.124,.109],frost=[.77,.68,.48],ink=[.142,.114,.13],burn=[.55,.20,.135];
 const sun=[.92,.69,.39],shade=(c,v)=>c.map(n=>n*v);
 const practicals=[
  DreamPracticalLight.config({x:.54,z:-.27,y:2.43,zone:[-2.90,2.91,-2.18,2.37],tint:[.95,.77,.50],level:.78,phase:1.27,steady:true}),
  DreamPracticalLight.config({x:-5.35,z:.47,y:2.44,zone:[-7.13,-3.69,-1.50,2.23],tint:[.78,.94,.68],level:.71,phase:.61,steady:true}),
  DreamPracticalLight.config({x:6.17,z:.05,y:2.43,zone:[3.70,7.69,-1.48,2.34],tint:[1,.67,.46],level:.79,phase:.84,steady:true})
 ];
 const density=(q,n)=>q==="low"?0:q==="medium"?Math.round(n*.37):n;
 function mesh(t,q=Settings.get("quality")){
   const {s,e}=t,pos=[],color=[];
   function quad(c,a,b,d,f){for(const v of [a,b,d,a,d,f]){pos.push(...v);color.push(...c);}}
   function box(c,x,y,z,X,Y,Z){
     for(const [u,v,p,w,light] of [[x,z,X,z,.79],[X,z,X,Z,.84],[X,Z,x,Z,.76],[x,Z,x,z,.89]])
       quad(shade(c,light),[u,y,v],[p,y,w],[p,Y,w],[u,Y,v]);
     quad(c,[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]);
     quad(shade(c,.71),[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]);
   }
   for(const p of S.floor){
     const {x0:x,x1:X,z0:z,z1:Z}=p;
     quad(p.room===S.side?shade(foot,.86):foot,[x,0,z],[X,0,z],[X,0,Z],[x,0,Z]);
     quad(shade(stone,.61),[x,S.height,z],[X,S.height,z],[X,S.height,Z],[x,S.height,Z]);
     for(let u=Math.ceil((x+.01)/.52)*.52;u<X-.016;u+=.52)
       quad(shade(foot,.67),[u,.006,z],[u+.023,.006,z],[u+.023,.006,Z],[u,.006,Z]);
     for(let v=Math.ceil((z+.01)/.52)*.52;v<Z-.018;v+=.52)
       quad(shade(foot,.72),[x,.006,v],[X,.006,v],[X,.006,v+.023],[x,.006,v+.023]);
     for(let i=0;i<density(q,38);i++){
       const u=x+.037+((i*59)%73)/73*Math.max(0,X-x-.13),v=z+.025+((i*37)%107)/107*Math.max(0,Z-z-.14);
       const U=Math.min(X-.01,u+.018+i%5*.019),V=Math.min(Z-.01,v+.017+i%3*.011);
       quad(shade(foot,i%2?1.14:.73),[u,.010,v],[U,.010,v],[U,.010,V],[u,.010,V]);
     }
   }
   for(const p of S.walls){
     const east=p.x0===p.x1,L=east?p.z1-p.z0:p.x1-p.x0;if(!L)continue;
     const toward=(east?S.at(p.x0+.009,(p.z0+p.z1)*.5):S.at((p.x0+p.x1)*.5,p.z0+.009))?1:-1;
     const face=(u,y,v,Y,n=0)=>{
       const x=p.x0+(east?toward*n:0),z=p.z0+(east?0:toward*n);
       return east?[[x,y,z+u],[x,y,z+v],[x,Y,z+v],[x,Y,z+u]]:[[x+u,y,z],[x+v,y,z],[x+v,Y,z],[x+u,Y,z]];
     };
     quad(shade(stone,east?.83:1.03),...face(0,0,L,p.h));
     for(const y of [.148,.95,1.42,1.91,2.32])quad(shade(stone,.67),...face(0,y,L,y+.013,.009));
     quad(shade(oak,.53),...face(0,0,L,.135,.015));
     quad(shade(oak,.74),...face(0,.133,L,.161,.017));
     for(let j=0;j<density(q,Math.ceil(L*15));j++){
       const x=.009+(j*37%73)/73*Math.max(0,L-.052),y=.24+(j*41%121)/121*2.48;
       quad(shade(stone,j%3?1.17:.66),...face(x,y,Math.min(L,x+.012+j%5*.015),y+.009+j%4*.017,.011));
     }
   }
   for(const o of S.boxes){
     const color=o.id==="machine"||o.id==="control-stand"?iron:o.id==="pulley"?shade(iron,.70):oak;
     box(color,o.x0,0,o.z0,o.x1,o.h,o.z1);
     box(shade(color,1.18),o.x0+.008,o.h-.045,o.z0+.006,o.x1-.008,o.h+.013,o.z1-.006);
   }
   function pane(axis,coord,center,y,width,height,mode,flip=false,mini=false){
     const plane=(color,u,v,U,V,n=0)=>{const x=coord+n;return axis==="x"?
       quad(color,[x,v,u],[x,v,U],[x,V,U],[x,V,u]):quad(color,[u,v,x],[U,v,x],[U,V,x],[u,V,x]);};
     const left=center-width/2,right=center+width/2,bottom=y-height/2,top=y+height/2,
       close=axis==="x"&&coord<0?1:-1;
     const ring=(paint,u,v,r,n)=>{
       for(let j=0;j<15;j++){
         const a=j/15*Math.PI*2,b=(j+1)/15*Math.PI*2,
           U=u+Math.cos(a)*r,V=v+Math.sin(a)*r,X=u+Math.cos(b)*r,Y=v+Math.sin(b)*r,x=coord+n;
         if(axis==="x")quad(paint,[x,v,u],[x,V,U],[x,Y,X],[x,v,u]);
         else quad(paint,[u,v,x],[U,V,x],[X,Y,x],[u,v,x]);
       }
     };
     plane(black,left-.07,bottom-.068,right+.07,top+.066,close*.003);
     plane(brass,left-.037,bottom-.034,right+.037,top+.046,close*.007);
     plane(frost,left,bottom,right,top,close*.010);
     if(!mini&&q!=="low"){
       const n=density(q,86);
       for(let j=0;j<n;j++){
         const u=left+.008+((j*71)%99)/99*(width-.10),v=bottom+.017+((j*41)%83)/83*(height-.098);
         plane(shade(frost,j%3?1.106:.86),u,v,Math.min(right-.013,u+.016+j%5*.017),Math.min(top-.013,v+.008+j%3*.008),close*.012);
       }
     }
     const a=mini?M.profiles(s.positions)[mode]:M.viewed(e,mode);
     // From a viewer looking west along +x, screen-left increases +z.
     const order=axis==="x"&&coord>0?a.slice().reverse():a;
     const slot=width/(order.length+1),r=mini?.026:.048,dy=mini?.060:.128;
     order.forEach((k,i)=>{
       const u=left+slot*(i+1);
       plane(shade(frost,.75),u-r,bottom+.039,u+r,bottom+.045,close*.013);
       for(let n=0;n<4;n++){
         const v=bottom+.08+n*dy;
         ring(k>n?ink:shade(frost,1.13),u,v,k>n?r:r*.56,close*.017);
       }
     });
     const edge=(flip!==(axis==="x"&&coord>0))?right-.078: left+.078;
     plane(shade(brass,.82),edge-.035,bottom-.035,edge+.035,bottom+.062,close*.024);
     if(mini&&s.jammed)plane(shade(black,.65),left,bottom,right,top,close*.031);
   }
   pane("z",2.303,.22,1.64,2.42,.80,0);
   pane("x",-7.045,.10,1.64,2.44,.82,1,e.sideFlip);
   pane("x",6.676,.14,1.92,2.31,.53,s.mode,false,true);
   // Grid lengths and the actual occluding blade use the same position as pick().
   for(const [row,len] of M.lengths.entries()){
     const p=S.slot(row,0);
     box(shade(iron,.65),6.657,p.y-.095,p.z-2.0,6.712,p.y+.095,p.z+.158);
     for(let col=0;col<5;col++){
       const z=p.z-col*S.step;
       box(shade(iron,col%2?.80:1.12),6.647,p.y-.066,z-.179,6.656,p.y+.069,z+.180);
     }
     const start=S.slot(row,s.positions[row]);
     box(brass,6.585,p.y-.071,start.z-.193-(len-1)*S.step,6.649,p.y+.071,start.z+.184);
     box(shade(brass,1.17),6.573,p.y+.043,start.z-.157-(len-1)*S.step,6.585,p.y+.059,start.z+.162);
   }
   const circle=(x,y,z,r,c)=>{
     for(let i=0;i<20;i++){
       const u=i*Math.PI*.1,v=u+Math.PI*.1;
       quad(c,[x,y,z],[x,y+Math.sin(u)*r,z+Math.cos(u)*r],[x,y+Math.sin(v)*r,z+Math.cos(v)*r],[x,y,z]);
     }
   };
   for(const p of S.targets(s,S.bench)){
     if(p.name.startsWith("slide-"))continue;
     if(p.name==="lift"){
       box(frost,p.x-.013,p.y-.10,p.z-.114,p.x+.024,p.y+.095,p.z+.114);
       box(burn,p.x-.017,p.y-.037,p.z-.082,p.x+.004,p.y-.018,p.z+.066);
       continue;
     }
     box(shade(oak,.64),p.x-.045,p.y-.081,p.z-.093,p.x+.045,p.y+.081,p.z+.093);
     circle(p.x-.055,p.y,p.z,.044,p.name==="expose"?burn:p.name==="fit"?(s.set?[.39,.52,.44]:black):brass);
     if(p.name==="axis")box(brass,p.x-.060,p.y+(s.mode?-.045:-.016),p.z-.019,
           p.x-.051,p.y+(s.mode?.047:.013),p.z+.018);
   }
   if(!s.lens){
     circle(-5.17,1.03,.948,.13,brass);circle(-5.161,1.03,.948,.095,[.28,.43,.37]);
     box(shade(oak,.67),-5.29,.86,.94,-5.05,.92,1.10);
   }
   for(const [i,r] of practicals.entries()){
     box(black,r.x-.028,2.45,r.z-.028,r.x+.027,S.height,r.z+.027);
     box(i===2&&s.jammed?shade(iron,.61):iron,r.x-.148,2.398,r.z-.15,r.x+.15,2.532,r.z+.15);
     box(i===2&&s.jammed?shade(sun,.31):sun,r.x-.133,2.381,r.z-.128,r.x+.131,2.416,r.z+.126);
   }
   if(s.jammed){
     // The watcher's imprint sits behind the control, not across the way out.
     const x=7.489,c=shade(ink,.61);
     quad(c,[x,.16,-.84],[x,.19,-.50],[x,1.36,-.43],[x,1.45,-.95]);
     circle(x-.006,1.48,-.69,.170,c);
   }
   return {pos:new Float32Array(pos),color:new Float32Array(color)};
 }
 const world={buildMesh:mesh,signature:t=>[t.s.positions.join(""),t.s.mode,t.s.set,t.s.lens,t.s.read,t.s.done,t.s.jammed].join("|"),
   practicals,activePracticals:t=> t.s.jammed?[practicals[0],practicals[1]]:practicals,
   wallHeight:()=>S.height,moteVolume:{boxes:[{x0:-2.8,x1:2.8,z0:-2.09,z1:2.30},{x0:3.75,x1:6.9,z0:-1.45,z1:2.21}]}};
 return {world};
})(SecondShadow,SecondShadowSpace);

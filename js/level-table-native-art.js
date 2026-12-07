/* Original procedural native material study. Unwired until interaction QA passes. */
"use strict";
const LevelTableNativeArt=((L,S)=>{
 const oak=[.409,.296,.209],iron=[.369,.391,.351],trim=[.545,.431,.304],green=[.301,.357,.312],
   brick=[.378,.404,.366],ink=[.144,.157,.147],wax=[.574,.254,.189],tray=[.485,.465,.422];
 const dim=(c,r)=>c.map(v=>v*r),tau=Math.PI*2;
 const lamps=[DreamPracticalLight.config({x:.32,y:2.61,z:.86,zone:[-3.3,3.3,-2.65,3.15],tint:[1,.76,.52],level:.89,phase:1.37,steady:true}),
  DreamPracticalLight.config({x:0,y:2.54,z:-3.00,zone:[-.73,.73,-3.67,-2.60],tint:[.69,.82,.68],level:.48,phase:.84,steady:true})];
 const disc=(quad,c,x,y,z,w,d,n=12)=>{
   for(let i=0;i<n;i++){
     const a=tau*i/n,b=tau*(i+1)/n;
     quad(c,[x,y,z],[x+Math.cos(a)*w,y,z+Math.sin(a)*d],[x+Math.cos(b)*w,y,z+Math.sin(b)*d],[x,y,z]);
   }
 };
 function mesh(t,requested){
    const q=typeof requested==="string"?requested:Settings.get("quality");
    const p=[],cl=[];
    const quad=(color,a,b,c,d)=>{for(const point of [a,b,c,a,c,d]){p.push(...point);cl.push(...color);}};
    const box=(c,x,y,z,X,Y,Z)=>{
      quad(dim(c,.81),[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]);quad(dim(c,.72),[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]);
      quad(dim(c,.67),[x,y,z],[x,y,Z],[x,Y,Z],[x,Y,z]);quad(dim(c,.88),[X,y,z],[X,y,Z],[X,Y,Z],[X,Y,z]);
      quad(c,[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]);
    };
    const flat=(c,x,z,X,Z,y)=>quad(c,[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]);
    for(const f of S.floors){
      flat(dim(oak,.84),f.x0,f.z0,f.x1,f.z1,0);flat(dim(brick,.71),f.x0,f.z0,f.x1,f.z1,S.height);
      for(let z=Math.ceil((f.z0+.01)/.34)*.34;z<f.z1-.02;z+=.34)flat(dim(oak,.58),f.x0,z,f.x1,z+.014,.006);
    }
    for(const [i,w] of S.walls.entries()){
      const onX=w.x0===w.x1,length=onX?w.z1-w.z0:w.x1-w.x0,middle=(w.z0+w.z1)*.5;
      const inSide=onX?(S.floors.some(f=>w.x0+.01>f.x0&&w.x0+.01<f.x1&&middle>=f.z0&&middle<=f.z1)?1:-1):
       (S.floors.some(f=>w.z0+.01>f.z0&&w.z0+.01<f.z1&&(w.x0+w.x1)*.5>=f.x0&&(w.x0+w.x1)*.5<=f.x1)?1:-1);
      const f=(a,h,b,H,k=0)=>onX?[[w.x0+k*inSide,h,w.z0+a],[w.x0+k*inSide,h,w.z0+b],[w.x0+k*inSide,H,w.z0+b],[w.x0+k*inSide,H,w.z0+a]]:
       [[w.x0+a,h,w.z0+k*inSide],[w.x0+b,h,w.z0+k*inSide],[w.x0+b,H,w.z0+k*inSide],[w.x0+a,H,w.z0+k*inSide]];
      quad(dim(brick,i%2?.93:1.02),...f(0,0,length,w.h));
      quad(dim(oak,.84),...f(0,0,length,.19,.008));
      for(let h=.37;h<w.h-.03;h+=.39)quad(dim(brick,.72),...f(0,h,length,h+.012,.007));
      for(let j=0;j<(q==="high"?56:q==="medium"?22:0);j++){
        const a=.02+j*71%107/107*(length-.10),b=.22+j*37%103*.024;
        quad(dim(brick,j%3?.82:1.17),...f(a,b,a+.02+j%9*.006,b+.01,.009));
      }
    }
    for(const b of S.boxes){
      if(b.id==="bench"){
       flat(dim(oak,.55),b.x0-.13,b.z0-.1,b.x1+.13,b.z1+.12,.012);
       box(dim(oak,.93),b.x0,.80,b.z0,b.x1,b.h,b.z1);
       box(trim,b.x0-.027,.92,b.z0-.018,b.x1+.027,.972,b.z1+.018);
       for(const x of [b.x0+.12,b.x1-.23])for(const z of [b.z0+.117,b.z1-.232])
          box(dim(oak,.86),x,0,z,x+.12,.801,z+.12);
       box(dim(oak,.58),b.x0+.12,.423,b.z0+.12,b.x1-.109,.493,b.z0+.26);
       continue;
      }
      box(b.id==="tray-shelf"?iron:oak,b.x0,0,b.z0,b.x1,b.h,b.z1);
      box(trim,b.x0-.018,b.h-.08,b.z0-.011,b.x1+.02,b.h+.014,b.z1+.012);
    }
    const y=S.bounds.h;
    flat(green,S.bounds.x0,S.bounds.z0,S.bounds.x1,S.bounds.z1,y);
    for(const [a,b,c,d] of [[-1.22,.50,1.22,.57],[-1.22,2.005,1.22,2.075],[-1.22,.56,-1.15,2.005],[1.15,.56,1.22,2.005]])
      box(oak,a,1.010,b,c,1.163,d);
    for(let i=0;i<=L.W;i++){const [x,,z]=S.position(i,0),[X,,Z]=S.position(i,L.H);flat(dim(green,.76),x,z,X+.008,Z,y+.001);}
    for(let j=0;j<=L.H;j++){const [x,,z]=S.position(0,j),[X,,Z]=S.position(L.W,j);flat(dim(green,.78),x,z,X,Z+.008,y+.001);}
    for(const [i,n] of t.e.blocks.entries()){
      const [x,,z]=S.cell(n);
      box(i%2?dim(oak,.86):oak,x-.123,y,z-.096,x+.123,y+.093,z+.096);
      for(const u of [-.081,.081])disc(quad,dim(trim,1.1),x+u,y+.094,z-.047,.019,.019,6);
    }
    for(const [i,n] of t.e.punch.entries()){
      const [x,,z]=S.cell(n);
      disc(quad,trim,x,y+.004,z,.098,.075,12);
      if(i===0){flat(ink,x-.059,z-.048,x-.044,z+.055,y+.006);flat(ink,x+.026,z-.048,x+.041,z+.055,y+.006);}
      else if(i===1){flat(ink,x-.058,z+.011,x+.058,z+.035,y+.006);flat(ink,x-.012,z-.035,x+.012,z+.013,y+.006);}
      else for(const u of [-.061,-.018,.027,.067])flat(ink,x+u-.006,z-.047,x+u+.006,z+.046,y+.006);
    }
    for(const [i,n] of t.e.basins.entries()){
      const [x,,z]=S.cell(n);
      if(!i){disc(quad,tray,x,y+.004,z,.107,.087,12);disc(quad,ink,x,y+.008,z,.073,.056,12);}
      else{flat(tray,x-.10,z-.075,x+.10,z+.075,y+.004);flat(ink,x-.068,z-.049,x+.068,z+.049,y+.008);}
    }
    const [mx,,mz]=S.cell(t.e.start);
    disc(quad,dim(tray,.81),mx,y+.004,mz,.069,.061,10);
    for(const control of S.targets({})){
      const {x,y,z,id}=control;
      box(dim(iron,.73),x-.139,y-.105,z-.01,x+.139,y+.077,z+.11);
      box(id==="wash"?green:trim,x-.049,y-.057,z-.045,x+.049,y+.04,z+.02);
    }
    for(const a of lamps){
       box(ink,a.x-.016,2.49,a.z-.016,a.x+.016,S.height,a.z+.016);
       box(iron,a.x-.168,2.46,a.z-.161,a.x+.168,2.53,a.z+.161);
       box(dim(trim,1.2),a.x-.135,2.436,a.z-.118,a.x+.135,2.467,a.z+.118);
    }
    return {pos:new Float32Array(p),color:new Float32Array(cl)};
 }
 function floatPosition(t){
   const {s,track,time}=t;
   if(!track||track.points.length<2||time>=track.end)return S.cell(s.at);
   const fit=Math.max(0,(time-track.start)/(track.end-track.start));
   const u=fit*(track.points.length-1),i=Math.min(track.points.length-2,Math.floor(u)),f=u-i;
   const a=S.cell(track.points[i]),b=S.cell(track.points[i+1]);
   return a.map((v,j)=>v+(b[j]-v)*f);
 }
 function dynamic(t,quad){
   if(t.s.filed)return;
   const [x,y,z]=floatPosition(t);
   if(t.s.caught&&(!t.track||t.time>=t.track.end)){
      quad(wax,[-.21,1.11,.27],[.22,1.11,.30],[.18,1.11,.51],[-.21,1.11,.48]);return;
   }
   const q=Settings.get("quality"),rows=q==="high"?6:q==="low"?4:5,cols=q==="low"?6:12,r=.057;
   const at=(u,v)=>{
    const a=u*tau/cols,h=Math.PI*v/rows;
    return [x+r*Math.sin(h)*Math.cos(a),y+r+r*Math.cos(h),z+r*Math.sin(h)*Math.sin(a)];
   };
   disc(quad,dim(ink,.91),x,y+.009,z,.069,.057,8);
   const c=t.s.stamp<0?[.643,.383,.239]:wax;
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)
     quad(dim(c,.71+(.29*Math.cos(i*tau/cols)+.17*Math.cos(j*Math.PI/rows))),at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1));
 }
 const world={buildMesh:mesh,signature:t=>[t.e.index,t.e.flip].join(":"),dynamic,dynamicQuads:100,practicals:lamps,
  wallHeight:()=>S.height,moteVolume:{boxes:[{x0:-3.2,x1:3.2,z0:-2.55,z1:3.04}]}};
 return {world,floatPosition};
})(LevelTable,LevelTableSpace);

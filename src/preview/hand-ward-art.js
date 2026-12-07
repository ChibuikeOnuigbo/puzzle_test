/* Original room and hand meshes. All collision volumes originate in HandWard. */
"use strict";
const HandWardArt=(()=>{
  function make(visit,{texture,noise,rgb,box,quad,batch,mural,floor,metal,brass,paper}){
    const W=HandWard,{left:l,right:r,near:n,far:f,ceiling:h}=W.bounds;
    const base=[],closure=[[],[]],references=[[],[]],hands=[[],[]],ribbons=[],note=[],lid=[[],[]];
    const ochre=texture(64,(x,y)=>{
      const v=noise(x,y),blade=Math.max(0,Math.sin(x*.22+y*.099)*Math.cos(y*.12))*24;
      return rgb(102+v-blade,90+v-blade,58+v-blade*.6);
    });
    const cloth=texture(32,(x,y)=>rgb(119+noise(x,y)+(x%5===0?-14:0),74+noise(x,y),55+noise(x,y)));
    const chalk=texture(16,(x,y)=>rgb(173+noise(x,y),157+noise(x,y),114+noise(x,y)));
    const amber=texture(4,(x,y)=>rgb(228+noise(x,y),160+noise(x,y),93+noise(x,y)));
    const tex={wall:mural,wood:floor,metal,brass};
    const solid=(list,w,t)=>box(list,t||tex[w.material],w.x0,w.y0,w.z0,w.x1,w.y1,w.z1);
    const floorFace=(t,x,z,X,Z,y,k=.8,repeat=3)=>quad(base,t,[x,y,z],[X,y,z],[X,y,Z],[x,y,Z],k,repeat,repeat);
    floorFace(floor,l,n,r,f,0,.77,7);floorFace(ochre,l,n,r,f,h,.51,5);
    floorFace(ochre,4.57,-2.56,8.74,-1.2,.008,.86,2);
    floorFace(ochre,4.57,1.14,8.74,2.54,.008,.87,2);
    const border=(x,z,X,Z,y0=0)=>quad(base,ochre,[x,h,z],[X,h,Z],[X,y0,Z],[x,y0,z],.71,Math.hypot(X-x,Z-z)/1.4,2);
    border(l,n,r,n);border(l,f,r,f);border(r,n,r,f);
    border(l,n,l,-.6);border(l,.6,l,f);border(l,-.6,l,.6,2.08);
    for(const z of [-.66,.66])box(base,brass,l,0,z-.05,l+.10,2.13,z+.05);
    box(base,brass,l,2.07,-.71,l+.10,2.19,.71);
    // Visibility stops against the same authored full-height planes.
    for(const [id,s] of Object.entries(W.fixtures))if(id!=="cardHousing")solid(base,s);
    for(const s of W.partitions)solid(base,s);
    W.shutters.forEach((w,i)=>solid(closure[i],w,metal));
    for(const {x,y,z} of PreviewPractical.sets.ward){
      box(base,metal,x-.19,y+.133,z-.21,x+.19,h,z+.21);
      box(base,brass,x-.24,y+.023,z-.27,x+.24,y+.133,z+.27);
      box(base,amber,x-.19,y+.003,z-.21,x+.19,y+.033,z+.21);
    }
    for(const x of [4.03,8.57])floorFace(brass,x,-2.66,x+.055,2.66,.02,.75,2);
    const palm=(list,c,axis,deg,ink,scale=1)=>{
      const [x,y,z]=c,rad=deg*Math.PI/180;
      const line=(u,v)=>[x+axis[0]*(u*Math.cos(rad)-v*Math.sin(rad))*scale,y+(u*Math.sin(rad)+v*Math.cos(rad))*scale,z+axis[1]*(u*Math.cos(rad)-v*Math.sin(rad))*scale];
      const plate=(u,v,U,V)=>quad(list,ink,line(u,V),line(U,V),line(U,v),line(u,v),1.1);
      plate(-.25,-.07,.01,.07);plate(-.01,-.105,.17,.105);
      for(let i=0;i<4;i++){
        const v=-.087+i*.054;
        plate(.17,v,.27-(i>1?i-1:0)*.025,v+.033);
      }
      plate(.035,.090,.105,.144);
    };
    const {near,far,left,right,note:mark}=W.targets;
    for(const [i,t] of [near,far].entries()){
      const sign=i===0?1:-1,z=t.z+sign*.003;
      quad(base,metal,[t.x-.39,1.84,z],[t.x+.39,1.84,z],[t.x+.39,1.07,z],[t.x-.39,1.07,z],.92);
      // The casting leaves its engraved shadow behind when lifted.
      const axis=[i===0?-1:1,0];
      palm(base,[t.x,1.46,z+sign*.011],axis,W.detent(visit.pose[i]),chalk);
      palm(references[i],[t.x,1.45,z+sign*.023],axis,W.detent(visit.pose[i]),brass,.91);
      box(base,brass,t.x-.31,1.15,t.z-.026,t.x+.31,1.20,t.z+.028);
    }
    for(const [i,t] of [left,right].entries()){
      const x=t.x+.028;
      quad(base,metal,[x,t.y+.30,t.z-.36],[x,t.y+.30,t.z+.36],[x,t.y-.29,t.z+.36],[x,t.y-.29,t.z-.36],.95);
      box(base,brass,t.x-.015,t.y-.045,t.z-.045,t.x+.057,t.y+.051,t.z+.045);
      for(const angle of [-1,0,1]){
        const layer=[];
        palm(layer,[t.x-.017,t.y,t.z],[0,1],W.detent(angle),brass,.92);
        hands[i].push(batch(layer));
      }
    }
    for(const [index,z] of [-.43,.40].entries()){
      const width=index===1?.048:.073;
      box(base,brass,12.43,1.10,z-width-.026,12.72,1.14,z+width+.026);
      // Each cloth is clipped to its own physical duct. A deep fail
      // points back across the sill; a good draft lifts it into the aisle.
      ribbons.push([-1,0,1].map(flow=>Array.from({length:4},(_,f)=>{
        const list=[],wave=Math.sin(f*Math.PI/2)*.065;
        const tipX=flow===1?12.05+wave:flow===-1?12.61-wave:12.42;
        const tipY=flow===1?1.12+wave*.5:flow===-1?.94-wave*.3:.77;
        const M=[(12.44+tipX)/2,(1.105+tipY)/2+wave*.32,(z+wave*.14)];
        quad(list,index===1?cloth:chalk,[12.44,1.10,z-width],[12.44,1.095,z+width],
          [M[0],M[1],M[2]+width*.9],[M[0],M[1],M[2]-width*.9],.95);
        quad(list,index===1?cloth:chalk,[M[0],M[1],M[2]-width*.9],[M[0],M[1],M[2]+width*.9],
          [tipX,tipY,z+width*.70],[tipX,tipY+.008,z-width*.73],1.02);
        return batch(list);
      })));
    }
    quad(note,paper,[mark.x,mark.y+.245,mark.z-.19],[mark.x,mark.y+.245,mark.z+.18],
      [mark.x,mark.y-.17,mark.z+.18],[mark.x,mark.y-.17,mark.z-.19],1.24);
    box(lid[0],metal,12.65,.78,mark.z-.24,12.69,1.26,mark.z+.24);
    box(lid[1],metal,12.65,1.25,mark.z-.24,13.05,1.30,mark.z+.24);
    box(base,brass,12.65,1.24,mark.z-.25,12.71,1.29,mark.z+.25);
    return {base:batch(base),lid:lid.map(batch),closure:closure.map(batch),references:references.map(batch),hands,ribbons,note:batch(note)};
  }
  return {make};
})();

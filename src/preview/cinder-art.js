/* Original kiln court meshes. The receiver, shutter, and screen reuse physical boxes. */
"use strict";
const CinderArt=(()=>{
  const patterns=Object.freeze([
    [[-2,0],[-1,0],[0,0],[1,0],[2,0],[0,-2],[0,-1],[0,1],[0,2]],
    [[-2,-2],[-1,-1],[0,0],[1,1],[2,2],[0,-1],[1,-2],[-1,1],[-2,2]],
    [[-2,-2],[-2,-1],[-2,0],[-2,1],[-2,2],[-1,2],[0,2],[1,2],[2,2],[2,1],[2,0],[2,-1],[2,-2]]
  ].map(a=>Object.freeze(a.map(Object.freeze))));
  function make(visit,{texture,noise,rgb,box,quad,batch,mural,floor,metal,brass,paper}){
    const R=CinderCourt,{left:l,right:r,near:n,far:f,ceiling:h}=R.bounds;
    const base=[],shut=[],sheet=[],screen=[],rays=[],head=[],wallStamp=[];
    const rust=texture(64,(x,y)=>{
      const k=noise(x,y),chip=(x*117+y*19)%37<3?24:0;
      return rgb(88+k-chip,57+k*.7-chip*.5,48+k*.6);
    });
    const ochre=texture(32,(x,y)=>rgb(141+noise(x,y),106+noise(x,y),65+noise(x,y)));
    const lustre=texture(8,(x,y)=>rgb(234+noise(x,y),173+noise(x,y),95+noise(x,y)));
    const soot=texture(32,(x,y)=>{const k=noise(x,y);return rgb(41+k*.57,34+k*.58,32+k*.62);});
    const path=(t,x,z,X,Z,y,k=.8)=>quad(base,t,[x,y,z],[X,y,z],[X,y,Z],[x,y,Z],k,Math.max(1,(X-x)*.65),Math.max(1,(Z-z)*.65));
    path(floor,l,n,r,f,0,.74);path(soot,l,n,r,f,h,.59);
    path(soot,9.85,1.45,13.05,2.55,.015,.85);
    path(ochre,4.46,-2.52,9.59,-1.92,.011,.76);
    // The floor strip survives the bends; plate and rivets identify each
    // real north threshold without floating arrows or a second instruction.
    const runner=R.entranceRun;
    for(let i=1;i<runner.length;i++){
      const [x,z]=runner[i-1],[X,Z]=runner[i],y=.012,k=.14;
      quad(base,ochre,[x,y,z-k],[X,y,Z-k],[X,y,Z+k],[x,y,z+k],.73);
    }
    for(const [a,b] of [[4.20,4.46],[9.59,9.85]]){
      path(brass,a,-2.59,b,-1.44,.013,.65);
      for(const z of [-2.55,-1.48])path(soot,a+.07,z,b-.06,z+.035,.015,.86);
      path(metal,a,1.42,b,2.59,.013,.51);
    }
    for(const [x,z,X,Z,y] of [[l,n,r,n,0],[l,f,r,f,0],[r,n,r,f,0],[l,n,l,-.81,0],[l,.52,l,f,0],[l,-.81,l,.52,2.14]]){
      quad(base,rust,[x,h,z],[X,h,Z],[X,y,Z],[x,y,z],.77,Math.hypot(X-x,Z-z)*.65,2.3);
    }
    for(const z of [-.86,.57])box(base,metal,l,0,z-.053,l+.075,2.2,z+.053);
    box(base,metal,l,2.11,-.91,l+.075,2.2,.62);
    const tex={wall:mural,wood:floor,metal};
    const volume=(list,b,t)=>box(list,t||tex[b.material],b.x0,b.y0,b.z0,b.x1,b.y1,b.z1);
    for(const b of R.partition)volume(base,b,b.z0>.75?rust:null);
    for(const p of Object.values(R.props))volume(base,p);
    volume(shut,R.grate,metal);
    // Welded lattice is on the moving gate, not left hanging in the open aisle.
    for(let i=0;i<7;i++){const z=-1.07+i*.265;box(shut,brass,13.135,.10,z,13.18,2.34,z+.037);}
    for(const y of [.16,1.14,2.34])box(shut,rust,13.12,y,-1.12,13.18,y+.076,.67);
    for(const {x,y,z} of PreviewPractical.sets.cinder){
      box(base,rust,x-.17,y+.12,z-.18,x+.17,h,z+.18);
      box(base,brass,x-.23,y+.031,z-.24,x+.23,y+.12,z+.24);
      box(base,lustre,x-.19,y,z-.20,x+.19,y+.045,z+.20);
    }
    const glyph=(list,i,x,y,z,size,t)=>{
      for(const [u,v] of patterns[i]){
        const w=size*.34,py=y+v*size,q=z+u*size;
        quad(list,t,[x,py+w,q-w],[x,py+w,q+w],[x,py-w,q+w],[x,py-w,q-w],1.2);
      }
    };
    const reference=R.targets.stamp;
    // Brassed rim stays on the solid cabinet. Lift only the paper relief.
    const x=R.props.stampFace.x0-.003;
    box(base,ochre,x,1.075,-2.488,x+.005,1.108,-2.03);
    box(base,ochre,x,1.527,-2.488,x+.005,1.558,-2.03);
    for(const z of [-2.49,-2.049])box(base,ochre,x,1.085,z,x+.005,1.547,z+.019);
    glyph(base,visit.e.glyph,x-.005,reference.y,reference.z,.070,ochre);
    box(wallStamp,paper,x-.011,1.142,-2.424,x-.004,1.508,-2.065);
    glyph(wallStamp,visit.e.glyph,x-.015,reference.y,reference.z,.070,soot);
    for(let i=0;i<3;i++){
      const at=R.rayEnds[i];
      box(base,soot,8.873,1.15,at.z-.234,8.957,1.65,at.z+.234);
      glyph(base,visit.e.set[i],8.861,at.y,at.z,.070,ochre);
      const glow=[];glyph(glow,visit.e.set[i],8.849,at.y,at.z,.070,lustre);
      head.push(batch(glow));
    }
    for(let i=0;i<3;i++){
      const pane=[];R.masks[i].forEach(b=>volume(pane,b));
      const [below,above]=R.masks[i],mid=(below.z1+above.z0)/2;
      box(pane,brass,7.37,1.19,mid-.116,7.405,1.32,mid+.116);
      for(const z of [below.z1-.045,above.z0+.018])box(pane,ochre,7.386,.79,z,7.407,1.78,z+.022);
      screen.push(batch(pane));
      const light=[];
      box(light,lustre,6.437,1.34,R.lamp.z-.083,6.51,1.48,R.lamp.z+.083);
      const slot=R.rayEnds[i].z-R.lamp.z;
      quad(light,brass,[6.405,1.45,R.lamp.z],[6.33,1.45,R.lamp.z+slot*.12],[6.33,1.52,R.lamp.z+slot*.12],[6.405,1.52,R.lamp.z],.85);
      rays.push(batch(light));
    }
    const beamTexture=texture(16,(x,y)=>{
      const fade=Math.sin(y/15*Math.PI),dust=((x*5+y*9)%23<3)?26:0;
      return rgb(213,147,77,Math.round(fade*(45+dust)));
    });
    const beams=Array.from({length:3},(_,aim)=>Array.from({length:3},(_,mask)=>{
      const line=[],{end}=R.beam(aim,mask),p=R.lamp;
      quad(line,beamTexture,[p.x,p.y+.035,p.z],[end.x,end.y+.095,end.z],
        [end.x,end.y-.095,end.z],[p.x,p.y-.035,p.z],.72,7,1);
      quad(line,beamTexture,[p.x,p.y,p.z+.034],[end.x,end.y,end.z+.087],
        [end.x,end.y,end.z-.087],[p.x,p.y,p.z-.034],.62,7,1);
      return batch(line);
    }));
    // The bench holds a low-profile press with a connected lever.
    box(base,rust,8.62,.91,-1.30,8.88,1.08,-.78);
    box(base,brass,8.64,1.08,-1.26,8.82,1.18,-1.21);
    box(base,metal,8.70,1.14,-1.22,8.75,1.18,-.87);
    const record=R.targets.record;
    quad(sheet,paper,[record.x,1.45,record.z-.21],[record.x,1.45,record.z+.21],
      [record.x,1.14,record.z+.21],[record.x,1.14,record.z-.21],1.12);
    return {base:batch(base),shut:batch(shut),sheet:batch(sheet),head,screen,rays,wallStamp:batch(wallStamp),beams};
  }
  return {make,patterns};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=CinderArt;

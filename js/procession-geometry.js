"use strict";
// Same track model for the optional GPU view and the accessible painted view.
const ProcessionGeometry=(()=>{
  const eye=[7.4,8.8,-13.0], aim=[0,0,.4];
  const sub=(a,b)=>a.map((v,i)=>v-b[i]), dot=(a,b)=>a.reduce((v,n,i)=>v+n*b[i],0);
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const normalize=a=>{const len=Math.hypot(...a);return a.map(v=>v/len);};
  const forward=normalize(sub(aim,eye)), right=normalize(cross(forward,[0,1,0])), up=cross(right,forward);
  function project(point){
    const p=sub(point,eye), z=dot(p,forward);
    return {x:640+750*dot(p,right)/z,y:334-750*dot(p,up)/z,z};
  }
  const memorial=side=>{
    const x=side==="port"?-2.5:2.5;
    return {lo:[x-.78,.04,.47],hi:[x+.78,.45,1.78]};
  };
  const lightBlock=state=>state.shifted&&["port","starboard"].includes(state.loadedSide)?memorial(state.loadedSide):null;
  function over(state){
    const p=[];
    const polygon=(material,points,tag="")=>p.push({material,points,tag});
    const deck=(material,x1,x2,y,z1,z2,tag)=>polygon(material,
      [[x1,y,z1],[x2,y,z1],[x2,y,z2],[x1,y,z2]],tag);
    const bar=(m,x1,x2,y,base,z,tag)=>polygon(m,
      [[x1,base,z],[x2,base,z],[x2,y,z],[x1,y,z]],tag);
    deck("shadow",-6,6,-1.4,-5.7,5.4);
    deck("ash",-5.8,5.8,-.05,-5.8,-2.3,"gallery");
    deck("back",-5.5,5.5,-.03,2.8,5.4,"loading");
    deck("ash",-5.8,-4.58,0,-2.3,3.2,"anchor");
    deck("ash",4.55,5.8,0,-2.3,3.2,"brake");
    bar("wall",-5.5,5.5,2.8,0,5.4,"far-wall");
    bar("ash-edge",-5.8,5.8,-.05,-.8,-5.8,"foundation");
    for(const x of [-5.8,5.8])polygon("ash-edge",[[x,-.05,-5.8],[x,-.05,-2.31],[x,-.8,-2.31],[x,-.8,-5.8]],"foundation");
    for(const x of [-5.24,4.95])bar("wall",x,x+.28,2.8,0,5.39,"wall-post");
    for(const z of [-4.8,-3.65,-2.5])deck("joint",-5.74,5.74,-.042,z,z+.018);
    for(const side of ["port","starboard"]){
      const x=side==="port"?-2.5:2.5;
      deck("socket",x-1.65,x+1.65,-.02,-2.4,-1.8,side+"-near");
      deck("socket",x-1.65,x+1.65,-.02,2.4,2.85,side+"-far");
      if(state.shifted&&!state.released&&state.loadedSide!==side)continue;
      const aligned=state.shifted&&state.loadedSide===side;
      const reach=state.tension??0, bend=aligned?0:.65+reach*.15;
      for(let i=0;i<9;i++){
        const t=i/9,t2=(i+1)/9;
        const z=-2.2+t*4.9,z2=-2.2+t2*4.9;
        const y=.025-bend*Math.sin(t*Math.PI),y2=.025-bend*Math.sin(t2*Math.PI);
        polygon(i%2===0?"oak":"slat",[[x-1.15,y,z],[x+1.15,y,z],[x+1.15,y2,z2],[x-1.15,y2,z2]],side+"-deck");
        for(const rail of [-1,1]){
          const q=x+rail*1.12;
          polygon("iron",[[q-.037,y+.06,z],[q+.037,y+.06,z],[q+.037,y2+.06,z2],[q-.037,y2+.06,z2]],side+"-rail");
        }
      }
      if(aligned){
        // The memorial remains on its loaded rail. Short skirts occlude the
        // stretcher feet in both renderers; no sprite is painted over the gap.
        const {lo:[a,,u],hi:[b,h,v]}=memorial(side);
        polygon("cast-side",[[a,.04,u],[b,.04,u],[b,h,u],[a,h,u]],side+"-memorial");
        polygon("cast-side",[[b,.04,u],[b,.04,v],[b,h,v],[b,h,u]],side+"-memorial");
        deck("cast",a,b,h,u,v,side+"-memorial");
        deck("trace",a+.08,b-.08,h+.008,u+.18,u+.26,side+"-memorial-mark");
        deck("trace",a+.08,b-.08,h+.008,v-.25,v-.15,side+"-memorial-mark");
      }
    }
    // Guard railing, but let the near plank stay completely visible.
    for(const [a,b] of [[-5.8,-4.8],[-.92,.92],[4.78,5.8]]){
      bar("iron",a,b,.78,.74,-2.22);
      bar("iron",a,a+.06,.78,0,-2.22);
      bar("iron",b-.06,b,.78,0,-2.22);
    }
    return p;
  }
  const palette={shadow:"#19171d",ash:"#48433b","ash-edge":"#392e35",joint:"#655241",back:"#62594c",wall:"#4f433f",socket:"#8d7154",oak:"#514138",slat:"#604c3e",iron:"#ad8e6e",cast:"#827868","cast-side":"#5f4c47",trace:"#bd9472"};
  function color(m){return palette[m]||palette.shadow;}
  function scene(state){
    const polys=over(state).map(f=>({...f,page:f.points.map(project)}))
      .sort((a,b)=>b.page.reduce((v,p)=>v+p.z,0)/b.page.length-a.page.reduce((v,p)=>v+p.z,0)/a.page.length);
    return polys.map(f=>'<polygon fill="'+color(f.material)+'" stroke="#2f252b" stroke-width="1.7"'+
      (f.tag?' data-procession-surface="'+f.tag+'"':'')+' points="'+f.page.map(p=>p.x.toFixed(2)+','+p.y.toFixed(2)).join(' ')+'"/>').join("");
  }
  function triangles(s){
    const coords=[], colors=[];
    for(const {points,material} of over(s)){
      const c=color(material).slice(1).match(/../g).map(n=>parseInt(n,16)/255);
      for(let i=1;i<points.length-1;i++)for(const p of [points[0],points[i],points[i+1]]){coords.push(...p);colors.push(...c);}
    }
    return {points:new Float32Array(coords),colors:new Float32Array(colors)};
  }
  return {project,scene,over,triangles,lightBlock,camera:{eye,forward,right,up}};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=ProcessionGeometry;

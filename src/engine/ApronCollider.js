/* Floor and actual collision for the apron host. Its two ordinary returns
 * and far-side staff stair aren't on any animated sweep. */
"use strict";
const ApronCollider=((R,T)=>{
const P=(x,y,z)=>({x,y,z});
const bounds=Object.freeze({x0:-3.93,x1:4.08,z0:-3.84,z1:3.41});
const solids=Object.freeze([
  [-3.86,-2.22,2.02,2.17],[-1.04,1.43,2.02,2.17],[2.53,3.97,2.02,2.17],
  [-2.14,-1.56,-3.21,-3.04],[-.43,.69,-3.21,-3.04],
  [-.77,-.39,-1.22,.54],[.46,.84,-.99,.58],
  [-2.96,-2.51,-1.11,-.15],[2.52,2.94,-.51,.62]
]);
// The same solid height informs carpentry and the carried light.
const solidHeight=i=>i>=5?1.83:2.78;
const torchBaffles=Object.freeze([5,6,8].map(i=>{
 const [x0,x1,z0,z1]=solids[i];
 return Object.freeze({x0,x1,z0,z1,h:solidHeight(i)});
}));
const exits=Object.freeze([P(-3.59,0,-2.65),P(3.72,0,-2.55)]),
   pad=Object.freeze([P(-2.45,0,1.59),P(1.19,0,1.56),P(-.98,0,-2.51)]);
function houses(t){return t.pegs.map(p=>R.rig(T.threshold["apron"+p.i],p.phase));}
const within=(p,r)=>p&&[p.x,p.y,p.z,r].every(Number.isFinite)&&r>=.083&&r<=.45&&
 p.x-r>bounds.x0&&p.x+r<bounds.x1&&p.z-r>bounds.z0&&p.z+r<bounds.z1;
function hits(a,b,r,q){
 let lo=0,hi=1;
 for(const [i,k] of ["x","z"].entries()){
  const d=b[k]-a[k],l=q[2*i]-r,u=q[2*i+1]+r;
  if(Math.abs(d)<1e-10){if(a[k]<l||a[k]>u)return false;continue;}
  const ar=(l-a[k])/d,br=(u-a[k])/d;lo=Math.max(lo,Math.min(ar,br));hi=Math.min(hi,Math.max(ar,br));if(lo>hi)return false;
 }
 return lo<=hi;
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function walks(t,a,b,r=.178,ss=houses(t)){
 if(!within(a,r)||!within(b,r)||solids.some(q=>hits(a,b,r,q)))return false;
 return !ss.some(q=>R.overlap(a,b,q,r));
}
function path(t,a,b,r=.178){
 const pane=houses(t);
 if(!walks(t,a,a,r,pane)||!walks(t,b,b,r,pane))return null;
 if(walks(t,a,b,r,pane))return [b];
 const nodes=[a,b],stride=.51;
 for(let x=bounds.x0+stride;x<bounds.x1-.22;x+=stride)for(let z=bounds.z0+stride;z<bounds.z1-.22;z+=stride){
  const q=P(x,0,z);if(walks(t,q,q,r,pane))nodes.push(q);
 }
 const ds=nodes.map(()=>Infinity),parents=nodes.map(()=>-1),done=new Set();
 ds[0]=0;
 const score=(i)=>ds[i]+dist(nodes[i],b);
 while(done.size<nodes.length){
  let j=-1;for(let i=0;i<nodes.length;i++)if(!done.has(i)&&(j<0||score(i)<score(j)))j=i;
  if(!Number.isFinite(ds[j]))break;
  if(j===1){
    const out=[];while(j>0){out.unshift(nodes[j]);j=parents[j];}
    return out;
  }
  done.add(j);const start=nodes[j];
  for(let i=1;i<nodes.length;i++){
   if(done.has(i))continue;
   const finish=nodes[i],delta=dist(start,finish);
   if(i>1&&j!==0&&delta>.90||ds[i]<=ds[j]+delta||!walks(t,start,finish,r,pane))continue;
   ds[i]=ds[j]+delta;parents[i]=j;
  }
 }
 return null;
}
return Object.freeze({bounds,solids,solidHeight,torchBaffles,exits,pad,walks,path,hits});
})(...(typeof module==="object"&&module.exports?[require("./ApronPortal"),require("./ApronTravel")]:[ApronPortal,ApronTravel]));
if(typeof module==="object"&&module.exports)module.exports=ApronCollider;

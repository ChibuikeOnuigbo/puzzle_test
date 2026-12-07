/* Borrow neighboring world faces, never a screenshot. The portal only
 * represents static structural surfaces; actors and inventory stay local. */
"use strict";
const FlyThresholdArt=(M=>{
 const p=(x,y,z)=>({x,y,z}),as=a=>p(...a),arr=a=>[a.x,a.y,a.z];
 const pack={
   dock:{anchor:p(2.90,0,-1.34),normal:p(1,0,0),w:1.018,h:2.181,depth:2.31,
    eye:p(1.37,1.57,-1.03),takes:"fly",ink:[.18,.19,.17]},
   fly:{anchor:p(-2.07,0,-3.7),normal:p(0,0,-1),w:.976,h:2.035,depth:2.31,
    eye:p(-1.78,1.57,-2.25),takes:"dock",ink:[.172,.184,.17]},
   "fly-audience":{anchor:p(1.78,0,-3.70),normal:p(0,0,-1),w:.990,h:2.083,depth:2.45,
     eye:p(1.67,1.53,-2.32),takes:"gallery-fly",stock:"fly-open",ink:[.158,.16,.138]},
   "gallery-fly":{anchor:p(-3.46,0,-3.90),normal:p(0,0,-1),w:.926,h:2.13,depth:2.45,
     eye:p(-3.28,1.53,-2.75),takes:"fly-audience",stock:"gallery",ink:[.159,.166,.149]},
   "gallery-dock":{anchor:p(3.46,0,4.13),normal:p(0,0,1),w:.926,h:2.13,depth:2.41,
     eye:p(3.34,1.56,2.80),takes:"dock-siding",stock:"gallery",ink:[.15,.172,.166]},
   "dock-siding":{anchor:p(-2.11,0,3.20),normal:p(0,0,1),stock:"dock"},
   "gallery-pit":{anchor:p(-4.0,0,-2.05),normal:p(-1,0,0),w:.994,h:2.11,depth:2.40,
    eye:p(-2.92,1.53,-1.71),takes:"pit-gallery",stock:"gallery-open",ink:[.157,.150,.135]},
   "pit-gallery":{anchor:p(-2.79,0,-3.91),normal:p(0,0,-1),w:.974,h:2.10,depth:2.40,
    eye:p(-2.68,1.48,-2.62),takes:"gallery-pit",stock:"pit",ink:[.173,.157,.134]},
   "pit-dock":{anchor:p(3.35,0,3.97),normal:p(0,0,1),w:.974,h:2.10,depth:2.40,
    eye:p(3.37,1.48,2.86),takes:"dock-siding",stock:"pit",ink:[.148,.158,.153]}
 };
 const cache=new Map(),svgCache=new WeakMap();
 const source=(door)=>M.basis(door.anchor,p(-door.normal.x,0,-door.normal.z));
 const window=door=>M.basis(door.anchor,door.normal);
 function faces(name,quality,fixed=false){
   const key=JSON.stringify([name,quality,fixed]);
   if(cache.has(key))return cache.get(key);
   const here=pack[name],there=pack[here.takes],a=window(here),dst=source(there);
   const role=there.stock||here.takes;
   const leads=role==="gallery"||role==="gallery-open"?AudienceGalleryArt.thresholdStock(quality,role==="gallery-open"):
     role==="pit"?PrompterPitArt.thresholdStock(quality):
     role==="fly"||role==="fly-open"?FlyLoftArt.thresholdStock(quality,role==="fly-open"):
     SceneryDockArt.thresholdStock(quality);
   const result=[];
   for(const [col,points,tag] of leads){
    if(tag==="cut"||tag==="top-lamp"||tag==="auditorium")continue;
    // Keep a vestibule, not the whole neighboring room. Both views start
    // with the same planes in destination coordinates and room orientation.
    let v=M.volume(a,dst,here.w,here.h,here.depth,points.map(as));
    if(v.length<3)continue;
    if(fixed){
     // The already mapped faces are in this room's basis. Use the same
     // basis as input and output when clipping to the particular overview eye.
     v=M.slice(here.eye,a,a,here.w,here.h,here.depth,v);
     if(v.length<3)continue;
    }
    const distance=v.reduce((n,o)=>n+(o.x-here.anchor.x)*here.normal.x+(o.z-here.anchor.z)*here.normal.z,0)/v.length;
    const fog=.09+distance*.157,c=col.map((g,i)=>g*.70*(1-fog)+here.ink[i]*fog);
    const rendered=fixed?v.map(p=>M.projectToJamb(here.eye,a,p)):v;
    if(rendered.some(p=>p===null))continue;
    result.push({v:rendered.map(arr),c,distance});
   }
   result.sort((a,b)=>b.distance-a.distance);
   cache.set(key,result);return result;
 }
 function endCap(name,depth=2.32){
   const d=pack[name],w=d.w+.82,y=d.h+.13,anchor=p(d.anchor.x+d.normal.x*depth,0,d.anchor.z+d.normal.z*depth);
   return M.jamb(M.basis(anchor,d.normal),w,y).map(arr);
 }
 function native(name,quality,q){
   const door=pack[name],a=window(door);
   const V=(x,y,z)=>[door.anchor.x+a.right.x*x+a.forward.x*z,y,door.anchor.z+a.right.z*x+a.forward.z*z];
   for(const side of [-1,1]){
    const near=door.w*.50*side,far=(door.w*.50+door.depth*.19)*side;
    // These slim plaster returns close the bay at the wall thickness;
    // a shallow viewing angle can no longer expose the renderer sky.
    q(door.ink.map(x=>x*.57),[V(near,-.007,.013),V(far,-.007,door.depth),V(far,door.h+.18,door.depth),V(near,door.h,.013)]);
    q(door.ink.map(x=>x*.47),[V(near,door.h,.013),V(far,door.h+.18,door.depth),V(0,door.h+.18,door.depth),V(0,door.h,.013)]);
   }
   q(door.ink.map(x=>x*.51),endCap(name));
   for(const f of faces(name,quality))for(let i=1;i+1<f.v.length;i++)q(f.c,[f.v[0],f.v[i],f.v[i+1],f.v[i+1]]);
 }
 function fixed(name,quality,project){
   const d=pack[name],key="through-view-"+name,id=name+"/"+quality;
   let memo=svgCache.get(project);
   if(!memo){memo=new Map();svgCache.set(project,memo);}
   if(memo.has(id))return memo.get(id);
   const points=v=>v.map(p=>project(p).map(v=>v.toFixed(2)).join(",")).join(" ");
   const color=c=>"rgb("+c.map(v=>Math.round(v*303)).join(" ")+")";
   const frame=points(M.jamb(window(d),d.w,d.h).map(arr));
   const markup='<defs><clipPath id="'+key+'"><polygon points="'+frame+'"/></clipPath></defs><g data-threshold-preview="'+name+'" pointer-events="none" clip-path="url(#'+key+')">'+
    '<polygon fill="'+color(d.ink.map(x=>x*.59))+'" points="'+frame+'"/>'+
    faces(name,quality,true).map(f=>'<polygon fill="'+color(f.c)+'" points="'+points(f.v)+'"/>').join("")+"</g>";
   memo.set(id,markup);return markup;
 }
 return Object.freeze({native,fixed,faces});
})(ThresholdSlice);

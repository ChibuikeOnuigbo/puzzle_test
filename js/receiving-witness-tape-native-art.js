/* The wall mouths are split at the actual jamb. Recorded CRT images are
 * depth-tested colored planes, not billboards or camera overlays. */
"use strict";
const ReceivingWitnessTapeNativeArt=((T,S)=>{
 const rules={brick:[.292,.250,.211],plaster:[.353,.313,.272],stone:[.222,.221,.207],wood:[.365,.239,.146],
  iron:[.236,.234,.217],edge:[.485,.378,.256],paper:[.718,.609,.418],warning:[.484,.227,.136]};
 const shade=(a,m)=>a.map(v=>v*m),scale=(v,m)=>v.map(n=>n*m);
 function tube(quad,v,f,q){
   const {x,y,z,w,h}=v,at=(a,b,d)=>[x+a*w,y+b*h,z-d];
   const patch=(ink,a,b,c,d,depth=.009)=>quad(ink,at(a,b,depth),at(c,b,depth),at(c,d,depth),at(a,d,depth));
   patch([.195,.265,.212],-.485,-.458,.485,.458);
   patch([.153,.225,.184],-.485,-.459,.485,-.142,.010);
   patch([.246,.312,.252],-.483,.326,.483,.449,.011);
   const bias=({rail:-.075,alcove:.027,stair:.101})[f.feed],door=bias+(f.door==="moved"?.178:-.178);
   const beam=[.247,.343,.275],line=[.351,.425,.313],dim=[.15,.213,.166];
   for(const b of [-.305,.278])patch(beam,b,-.135,b+.016,.318,.012);
   patch([.129,.175,.141],door-.07,-.154,door+.072,.159,.013);
   patch(line,door-.075,-.15,door-.063,.163,.014);patch(line,door+.058,-.15,door+.073,.163,.014);
   patch(line,door-.076,.149,door+.074,.164,.014);
   patch([.294,.348,.259],door-.065,-.149,door+.066,-.127,.015);
   patch([.525,.510,.303],door+.035,-.009,door+.051,.014,.016);
   if(f.serial)patch([.417,.303,.171],door-.046,.043,door-.026,.085+f.serial*.016,.016);
   // Needle and relay share the same physical pose representation as fixed view.
   const xN=bias+[-.034,-.023,.023,.034][f.cord];
   patch(dim,bias-.091,.212,bias+.091,.314,.012);
   patch(line,bias-.063,.256,bias+.063,.266,.013);
   patch([.600,.543,.304],bias-.006,.241,bias+.006,.283,.014);
   const needle=f.needle?bias:xN;
   patch([.73,.639,.351],needle-.004,.269,needle+.004,.311,.015);
   patch(dim,.306,.103,.429,.288,.012);
   const bolt=f.relay?.121:.235;
   patch(f.relay?[.408,.480,.321]:[.638,.481,.238],.325,bolt,.411,bolt+.024,.014);
   if(q!=="low"){
     patch([.277,.350,.269],-.334,-.347,-.018,-.34,.012);
     patch([.277,.350,.269],.061,-.298,.443,-.291,.012);
     patch([.272,.355,.286],-.448+f.cord*.013,.135,-.443+f.cord*.015,.293,.013);
     if(f.steam){patch([.284,.349,.278],.044,-.268,.079,-.256,.012);patch([.283,.343,.271],.057,-.243,.088,-.232,.012);}
   }
 }
 function sheet(s,slots,e,q,quad){
   const staff=(c,p,x0,y0,x1,y1,z)=>quad(c,[p.x+x0,p.y+y0,z],[p.x+x1,p.y+y0,z],[p.x+x1,p.y+y1,z],[p.x+x0,p.y+y1,z]);
   staff(s.plate?rules.edge:shade(rules.iron,.66),S.plate,-.056,-.041,.056,.042,S.plate.z-.038);
   if(s.plate){
     staff(shade(rules.paper,.77),S.plate,-.032,-.024,-.021,.027,S.plate.z-.041);
     staff(shade(rules.paper,.77),S.plate,.015,-.025,.024,.023,S.plate.z-.041);
   }
   if(s.filed&&!s.recovered){
     staff(rules.paper,S.take,-.064,-.046,.052,.061,S.take.z-.030);
     for(const y of [-.024,.003,.029])staff(rules.iron,S.take,-.049,y,.033,y+.003,S.take.z-.033);
   }
   for(let i=0;i<S.deck.length;i++){
     const tubeBox=S.deck[i].tube,feed=slots[i];
     tube(quad,tubeBox,T.frame(e,feed,s.local[feed]),q);
     const {x,y,z}=tubeBox,a=x+.433,b=y-.446;
     quad(s.aligned[feed]===null?[.235,.218,.171]:[.654,.513,.280],
       [a,b,z-.018],[a+.038,b,z-.018],[a+.038,b+.026,z-.018],[a,b+.026,z-.018]);
     if(s.strips[feed]!==null){
       const f=T.frame(e,feed,s.strips[feed]),u=x+.11,v=y-.424,zp=z-.025,edge=f.door==="moved"?u+.089:u+.045;
       quad(rules.paper,[u,v,zp],[u+.187,v+.006,zp],[u+.173,v-.156,zp],[u+.011,v-.165,zp]);
       quad(rules.iron,[edge,v-.045,zp-.002],[edge+.022,v-.045,zp-.002],[edge+.022,v-.111,zp-.002],[edge,v-.111,zp-.002]);
     }
   }
 }
 function signature(e,s,slots,q){return [e.falseFeed,e.culprit,e.lag.join(','),q,slots.join(','),s.local.join(','),s.aligned.join(','),s.strips.join(','),s.plate,s.filed,s.recovered].join(':');}
 function floorReel(q,moved,quad,tri){
   const {x,z}=S.debris,cy=.010;
   const paint=(c,a,y,b,d,f)=>quad(c,[x+a,y,z+b],[x+d,y,z+b],[x+d,y,z+f],[x+a,y,z+f]);
   paint([.182,.092,.078],-.157,cy,-.077,.178,.054);
   paint([.220,.110,.092],.09,cy+.002,-.024,.298,.013);
   if(moved)paint([.349,.194,.154],-.024,cy+.003,-.018,.144,.007);
   const {x:cx,z:cz}=moved?S.debrisMoved:S.debris,n=q==="high"?36:q==="medium"?20:12;
   const pos=(a,r,y)=>[cx+Math.cos(a)*r,y,cz+Math.sin(a)*r];
   for(let i=0;i<n;i++){
     const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;
     const broken=i<Math.ceil(n*.12);
     for(const y of [.021,.055]){
       const rim=broken?.156:.187,inner=y>.04&&i%Math.ceil(n/4)>2?.149:.082;
       const c=y<.04?[.223,.174,.131]:shade([.475,.405,.315],.74+(i%7)*.051);
       quad(c,pos(a,inner,y),pos(a,rim,y),pos(b,rim,y),pos(b,inner,y));
       quad(shade(c,.72),pos(a,rim,y-.009),pos(b,rim,y-.009),pos(b,rim,y),pos(a,rim,y));
     }
     quad([.237,.166,.118],pos(a,.151,.024),pos(b,.151,.024),pos(b,.151,.05),pos(a,.151,.05));
     if(!broken&&q!=="low"&&i%3===0)tri([.562,.469,.352],pos(a,.177,.057),pos(b,.174,.055),pos(b,.180,.055));
   }
   const ribbon=[[-.14,-.03],[-.27,-.11],[-.40,-.05],[-.37,.07],[-.26,.09],[-.16,.056],
                 [.154,.032],[.234,.119],[.38,.071],[.35,-.004],[.28,-.027]];
   for(let i=1;i<ribbon.length;i++){
     if(i===6)continue;
     const [u,v]=ribbon[i-1],[a,b]=ribbon[i],l=Math.hypot(u-a,v-b),dx=(v-b)*.011/l,dz=(a-u)*.011/l;
     const k=i%3===2?.034:.016;
     quad(i===8?[.295,.111,.095]:shade([.327,.262,.197],.78+i%4*.077),
       [cx+u+dx,k,cz+v+dz],[cx+a+dx,.014,cz+b+dz],[cx+a-dx,.014,cz+b-dz],[cx+u-dx,k,cz+v-dz]);
   }
 }
 function build(q,moved=false){
   const pos=[],color=[],hi=q==="high",mid=q!=="low";
   function tri(c,a,b,d){for(const v of [a,b,d]){pos.push(...v);color.push(...c);}}
   function quad(c,a,b,d,e){tri(c,a,b,d);tri(c,a,d,e);}
   function box(c,x,y,z,u,v,w){quad(c,[x,v,z],[u,v,z],[u,v,w],[x,v,w]);quad(shade(c,.58),[x,y,w],[u,y,w],[u,y,z],[x,y,z]);
     for(const [a,b,d,e] of [[x,z,u,z],[u,z,u,w],[u,w,x,w],[x,w,x,z]])quad(shade(c,a===d?.78:.89),[a,y,b],[d,y,e],[d,v,e],[a,v,b]);}
   const frame=S.jamb,base=2.75,a=S.rooms[S.corridor],b=S.rooms[S.booth];
   for(const r of [a,b]){
     box(rules.stone,r.x0,-.11,r.z0,r.x1,0,r.z1);
     box(shade(rules.plaster,.53),r.x0,base,r.z0,r.x1,base+.042,r.z1);
     for(const edge of [r.x0-.043,r.x1]){
       box(rules.brick,edge,0,r.z0,edge+.043,base,r.z1);
       box(rules.wood,edge+.006,.064,r.z0,edge+.029,.156,r.z1);
     }
     if(mid)for(let j=0;j<(hi?56:24);j++){
       const z=r.z0+.029+j*57%109/109*(r.z1-r.z0-.088),y=.132+j*71%171*.013;
       for(const [x,side] of [[r.x0+.003,1],[r.x1-.005,0]])box(shade(rules.plaster,.59+(j+side*7)%9*.061),
          x,y,z,x+.002,y+.016+j%3*.011,Math.min(r.z1-.007,z+.057+j%7*.021));
     }
   }
   box(rules.brick,a.x0,0,a.z0-.04,a.x1,base,a.z0);
   box(rules.brick,b.x0,0,b.z1,b.x1,base,b.z1+.04);
   box(rules.stone,frame.x0,-.083,frame.z0,frame.x1,0,frame.z1);
   box(rules.brick,a.x0,0,frame.z0,frame.x0,base,frame.z1);
   box(rules.brick,frame.x1,0,frame.z0,a.x1,base,frame.z1);
   box(rules.brick,frame.x0,2.30,frame.z0,frame.x1,base,frame.z1);
   for(const x of [frame.x0,frame.x1])box(rules.wood,x-.037,0,frame.z0-.051,x+.037,2.34,frame.z1+.054);
   box(rules.wood,frame.x0-.046,2.306,frame.z0-.061,frame.x1+.046,2.409,frame.z1+.061);
   box(rules.wood,-1.76,0,-3.214,-.67,2.30,-3.191);
   box(rules.edge,-1.217,1.117,-3.188,-1.112,1.178,-3.127);
   for(const f of [S.console,S.mount]){
     const y=f===S.console?1.457:1.689;
     box(rules.wood,f.x0,y-.116,f.z0,f.x1,y,f.z1);
     for(const x of [f.x0+.06,f.x1-.158])for(const z of [f.z0+.057,f.z1-.149])
       box(shade(rules.wood,.62),x,0,z,x+.091,y-.11,z+.094);
     box(shade(rules.wood,.73),f.x0+.12,.278,f.z1-.12,f.x1-.106,.363,f.z1-.068);
   }
   for(const panel of S.deck){
     const {x,y,z,w,h}=panel.tube;
     box(rules.iron,x-w*.55,y-h*.59,z,x+w*.55,y+h*.59,z+.367);
     box(shade(rules.iron,.69),x-.222,1.452,z+.032,x+.222,y-h*.54,z+.199);
     for(const p of [panel.rewind,panel.advance,panel.sync,panel.mark,panel.select]){
       const c=p.id==="sync"?rules.edge:p.id==="mark"?rules.paper:rules.iron;
       box(shade(rules.wood,.77),p.x-.085,1.455,p.z-.012,p.x+.085,p.y-.029,p.z+.131);
       box(c,p.x-.048,p.y-.039,p.z-.031,p.x+.052,p.y+.029,p.z+.055);
       box(shade(c,1.25),p.x-.008,p.y+.029,p.z-.015,p.x+.012,p.y+.032,p.z+.027);
     }
   }
   for(const p of [S.plate,S.take,S.read]){
     box(rules.iron,p.x-.102,p.y-.088,p.z-.009,p.x+.10,p.y+.078,p.z+.034);
     box(p===S.plate||p===S.read?rules.edge:shade(rules.iron,.62),p.x-.058,p.y-.041,p.z-.024,p.x+.057,p.y+.045,p.z-.008);
   }
   for(const [x,y,z] of [[.39,2.55,-1.82],[-.12,2.56,1.89]]){
     box(rules.iron,x-.013,y,z-.013,x+.013,base,z+.013);
     const n=mid?14:8;
     for(let i=0;i<n;i++){
       const A=i*2*Math.PI/n,B=(i+1)*2*Math.PI/n,at=(a,r,f)=>[x+r*Math.cos(a),y+f,z+r*Math.sin(a)];
       quad(shade(rules.iron,.76+i%5*.095),at(A,.072,.079),at(B,.072,.079),at(B,.212,0),at(A,.212,0));
       tri([.88,.664,.425],[x,y-.023,z],at(A,.174,-.009),at(B,.174,-.009));
     }
   }
   floorReel(q,moved,quad,tri);
   return {pos:new Float32Array(pos),color:new Float32Array(color)};
 }
 return Object.freeze({build,sheet,signature});
})(typeof module==="object"&&module.exports?require("../src/engine/ReceivingWitnessTape"):ReceivingWitnessTape,
   typeof module==="object"&&module.exports?require("../src/engine/ReceivingWitnessTapeSpace"):ReceivingWitnessTapeSpace);
if(typeof module==="object"&&module.exports)module.exports=ReceivingWitnessTapeNativeArt;

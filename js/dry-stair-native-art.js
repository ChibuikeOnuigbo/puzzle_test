/* Renderer coordinates match DryStairSpace. A real aperture, not a
 * dark decal; cloth, bench and plates never supply invisible collision. */
"use strict";
const DryStairNativeArt=((S,M)=>{
 const wood=[.47,.335,.24],iron=[.41,.409,.366],wall=[.379,.364,.327],shade=[.218,.219,.205];
 const gold=[.65,.511,.338],copper=[.594,.493,.409],stock=[.687,.603,.438],blue=[.251,.317,.357];
 const tint=(c,a)=>c.map(n=>n*a);
 const geomStamps={
  notch:[[-1,.7],[-1,-.6],[.2,-.6],[.2,-.16],[1,-.16],[1,.7]],
  grain:[[-1,.65],[.92,-.7],[.65,-.25],[-.7,.68],[-.65,.89],[1,.0]],
  loop:[[-1,.0],[-.74,-.69],[.10,-.82],[.89,-.46],[.91,.26],[.37,.67],[-.44,.49],[-.64,.11],[.31,-.13]],
  dent:[[-.9,-.36],[-.05,-.84],[.9,-.56],[.67,.29],[-.2,.65],[-.88,.26],[-.9,-.36]]
 };
 const lights=[
  DreamPracticalLight.config({x:.10,y:2.43,z:-.47,zone:[-1.50,1.51,-1.45,1.50],level:.68,phase:.31}),
  DreamPracticalLight.config({x:-2.32,y:2.43,z:-.65,zone:[-4.17,-1.58,-1.45,1.50],level:.81,phase:1.1}),
  DreamPracticalLight.config({x:2.91,y:1.76,z:-1.60,zone:[1.59,4.16,-1.44,1.49],level:.76,phase:0,axis:[.11,-.15,.98],tint:[.53,.68,.89],steady:true})
 ];
 function build(t,q="high"){
  const pos=[],color=[],low=q==="low",high=q==="high";
  const add=(c,...v)=>{for(const i of [0,1,2,0,2,3]){pos.push(...v[i]);color.push(...c);}};
  function box(c,x,y,z,X,Y,Z){
   add(c,[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]);
   for(const [a,b,u,v] of [[x,z,X,z],[X,z,X,Z],[X,Z,x,Z],[x,Z,x,z]])add(tint(c,.78),[a,y,b],[u,y,v],[u,Y,v],[a,Y,b]);
  }
  function panel(c,x,y,X,Y,z){add(c,[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]);}
  function mark(id,c,x,y,z,scale=.067){
   const pts=geomStamps[id]||[];
   for(let i=1;i<pts.length;i++){
     const A=pts[i-1],B=pts[i],u=x+A[0]*scale,v=y-A[1]*scale,b=x+B[0]*scale,w=y-B[1]*scale;
     const d=Math.hypot(b-u,w-v)||1,px=(v-w)/d*.006,py=(b-u)/d*.006;
     add(c,[u-px,v-py,z],[b-px,w-py,z],[b+px,w+py,z],[u+px,v+py,z]);
   }
  }
  for(const id of S.rooms){
    const {x0,x1,z0,z1}=S.floor[id];
    add([.283,.257,.226],[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]);
    box(shade,x0,2.75,z0,x1,2.79,z1);
    if(id!==S.R)box(wall,x0,0,z0-.04,x1,2.76,z0);
    else{
     box(wall,x0,0,z0-.04,1.99,2.76,z0);box(wall,3.77,0,z0-.04,x1,2.76,z0);
     box(wall,1.98,0,z0-.04,3.78,1.09,z0); box(wall,1.98,2.28,z0-.04,3.78,2.76,z0);
    }
    box(wall,x0,0,z1,x1,2.76,z1+.033);
    box(wood,x0,.04,z1-.033,x1,.22,z1);
    box(wood,x0,.04,z0,x1,.17,z0+.036);
    for(let z=z0+.16;z<z1-.03;z+=.48)box([.212,.187,.157],x0+.016,.002,z,x1-.013,.007,z+.022);
    if(high)for(let n=0;n<6;n++){
     const x=x0+.151+n*.374,z=z0+.2+(n*61)%7*.34;
     if(x+.21<x1&&z<z1-.06)box([.336,.295,.238],x,.009,z,x+.19,.012,z+.022);
    }
  }
  for(const {x0,x1,z0,z1} of S.passages){
    // Bare floor and a high jamb: no full wall inside the doorway cut.
    box([.296,.258,.22],x0,-.015,z0,x1,0,z1);
    box(wall,x0,0,-1.45,x1,2.76,z0);box(wall,x0,0,z1,x1,2.76,1.50);
    box(wood,x0-.024,2.15,z0-.038,x1+.024,2.33,z1+.038);
    box(wood,x0-.024,0,z0-.035,x1+.024,2.24,z0);
    box(wood,x0-.024,0,z1,x1+.024,2.24,z1+.036);
  }
  box(wall,-4.205,0,-1.45,-4.17,2.77,1.50);box(wall,4.17,0,-1.45,4.205,2.77,1.50);
  box([.335,.321,.276],3.36,0,.64,4.17,.09,1.5);
  box([.389,.349,.282],3.36,.09,.93,4.17,.18,1.5);
  for(const l of lights.slice(0,2)){
   box(iron,l.x-.018,l.y,l.z-.017,l.x+.018,2.76,l.z+.017);
   box([.38,.348,.30],l.x-.151,l.y,l.z-.133,l.x+.151,l.y+.055,l.z+.13);
   box([.86,.66,.38],l.x-.107,l.y-.016,l.z-.094,l.x+.107,l.y+.008,l.z+.097);
  }
  // Porter’s bench stops and two actual contact marks.
  box(wood,-3.90,.84,-1.34,-1.86,.975,-.71);
  for(const x of [-3.83,-2.03])for(const z of [-1.29,-.83])box(tint(wood,.86),x,0,z,x+.072,.84,z+.075);
  box(iron,-3.85,.975,-1.14,-1.915,1.012,-.82);
  for(const p of S.stops)box(p.n===t.s.stop?gold:iron,p.x-.028,.976,p.z-.026,p.x+.028,1.010,p.z+.024);
  for(const [x,y] of t.e.targets){
   const a=S.gaugeX(x),b=S.gaugeZ(y);
   box([.259,.20,.153],a-.044,1.012,b-.027,a+.044,1.017,b+.026);
   box([.78,.667,.48],a-.035,1.017,b-.01,a+.03,1.021,b+.007);
  }
  const h=t.s.seat?1.047:1.126,track=S.stops[t.s.stop].x;
  box(copper,track-.17,h,-1.12,track+.60,h+.097,-.940);
  for(const [x,y] of M.contacts(t.s.stop,t.s.face)){
   const a=S.gaugeX(x),b=S.gaugeZ(y);
   box(iron,a-.023,h-(t.s.seat?.038:.057),b-.023,a+.023,h+.08,b+.023);
  }
  for(const [o,c] of [[S.flip,iron],[S.seat,gold]])box(c,o.x-.066,.99,o.z-.029,o.x+.067,1.075,o.z+.028);
  if(t.s.seat||t.s.rail)box(stock,S.railProof.x-.084,1.016,S.railProof.z-.063,S.railProof.x+.075,1.032,S.railProof.z+.060);
  if(!low)box(tint(wood,.95),-3.95,0,.92,-3.67,1.65,1.42);
  // An outdoor volume remains behind the cutout. The upper and lower
  // frames, shutters and sills terminate against the wall.
  panel([.237,.32,.378],1.55,.7,4.28,2.65,-2.82);
  panel(blue,1.71,1.14,4.39,1.84,-2.68);
  for(let i=0;i<6;i++)box([.182,.218,.222],1.75+i*.425,0,-2.49,1.82+i*.425,1.43+i*.07,-2.40);
  box([.62,.68,.70],3.18,2.13,-2.73,3.35,2.29,-2.71);
  box(wood,1.98,1.06,-1.45,3.78,1.134,-1.28);
  box(wood,1.98,2.23,-1.45,3.78,2.30,-1.29);
  for(const x of [1.98,3.71])box(wood,x,1.12,-1.45,x+.065,2.24,-1.30);
  box(iron,2.01,1.32,-1.388,3.70,1.362,-1.35);
  box(iron,2.01,1.90,-1.397,3.70,1.932,-1.35);
  const far=t.peek===1,left=far?2.00:3.22;
  box(wood,left,1.13,-1.417,left+.48,2.25,-1.32);
  if(!low)for(let i=0;i<7;i++)box([.488,.405,.302],left+.024,1.18+i*.143,-1.320,left+.45,1.189+i*.143,-1.313);
  const k=S.witness,x=k.x+(far?.08:-.07);
  box(copper,x-.17,1.26,-1.35,x+.17,1.59,-1.322);
  mark(t.e.pair[t.peek],stock,x,1.425,-1.319);
  if(t.s.card!==null)mark(t.e.cards[t.s.card][t.peek],[.214,.187,.155],x+.145,1.53,-1.318,.043);
  box(wood,1.83,.79,-1.329,3.93,.91,-.833);
  for(const x0 of [1.89,3.77])box(wood,x0,0,-.92,x0+.084,.81,-.843);
  for(const v of S.cards){
   const c=v.n===t.s.card?stock:tint(stock,.72);
   box(c,v.x-.13,.91,v.z-.073,v.x+.13,.925,v.z+.015);
  }
  const ell=S.lift;box(copper,ell.x-.053,.922,ell.z-.05,ell.x+.053,1.042,ell.z+.018);
  if(t.s.fit||t.s.shutter)box(stock,3.72,.92,-1.01,3.91,.946,-.88);
  if(!low)box(iron,3.82,.18,.74,4.12,1.241,1.42);
  // A little trim joins the two vestibule lamps to their ceiling rods.
  return {pos:new Float32Array(pos),color:new Float32Array(color)};
 }
 return Object.freeze({build,lights});
})(DryStairSpace,DryStairWitnesses);

/* Conservatory ribs, a real yard and a roofed roost, with separate sky and lamp light. */
"use strict";
const FalseRookeryNativeArt=((F,S)=>{
 const steel=[.387,.405,.377],iron=[.255,.294,.277],stone=[.375,.393,.363],brick=[.441,.345,.268],
   wood=[.370,.294,.213],bark=[.307,.283,.219],brass=[.576,.473,.307],paper=[.713,.637,.46],ink=[.252,.287,.252];
 const lights=Object.freeze([
   DreamPracticalLight.config({x:-.89,y:2.55,z:.26,tint:[1,.75,.47],zone:[-3.18,3.19,-3.02,1.88],level:.72,phase:.1,steady:true}),
   DreamPracticalLight.config({x:1.88,y:3.17,z:5.8,tint:[.57,.75,1],zone:[-3.58,3.69,2.45,7.96],level:.55,phase:1.5,steady:true}),
   DreamPracticalLight.config({x:-.35,y:2.53,z:10.24,tint:[.86,1,.84],zone:[-2.69,3.13,8.49,11.89],level:.68,phase:.7,steady:true})
 ]);
 const tint=(c,g)=>c.map(x=>x*g);
 function surfaces(quad){
   const front=(c,x,y,X,Y,z)=>quad(c,[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]);
   const flat=(c,x,z,X,Z,y)=>quad(c,[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]);
   const side=(c,x,y,Y,z,Z)=>quad(c,[x,y,z],[x,y,Z],[x,Y,Z],[x,Y,z]);
   function box(c,x,y,z,X,Y,Z){
     front(tint(c,.89),x,y,X,Y,z);front(tint(c,.76),x,y,X,Y,Z);
     side(tint(c,.82),x,y,Y,z,Z);side(tint(c,.93),X,y,Y,z,Z);
     flat(tint(c,1.12),x,z,X,Z,Y);flat(tint(c,.72),x,z,X,Z,y);
   }
   const line=(c,A,B,width,depth=width)=>{
     const [x,y,z]=A,[X,Y,Z]=B;
     const h=Math.hypot(X-x,Y-y)||1,nx=(Y-y)*width/h,ny=-(X-x)*width/h;
     quad(c,[x-nx,y-ny,z],[X-nx,Y-ny,Z],[X+nx,Y+ny,Z],[x+nx,y+ny,z]);
     quad(tint(c,.85),[x,y,z-depth],[X,Y,Z-depth],[X,Y,Z+depth],[x,y,z+depth]);
   };
   const tri=(c,a,b,d)=>quad(c,a,b,d,d);
   return {front,flat,side,box,line,tri};
 }
 function glyph(kind,x,y,z,paint,c=brass){
   const {front,line}=paint;
   const n=.041;
   if(kind==="rest"){for(let i=0;i<3;i++)front(c,x+n*(i-1)-.008,y-.007,x+n*(i-1)+.008,y+.007,z);return;}
   const shape=kind==="hum"?[[-.067,0],[-.036,.018],[-.010,.012],[.02,-.012],[.041,-.017],[.066,.003]]:
     [[-.060,0],[-.015,0],[0,.043],[.011,0],[.065,0]];
   for(let i=0;i+1<shape.length;i++)line(c,[x+shape[i][0],y+shape[i][1],z],[x+shape[i+1][0],y+shape[i+1][1],z],.0051);
 }
 function decorate(t,quad){
   const p=surfaces(quad),{front,flat,side,box,line,tri}=p,q=Settings.get("quality"),lit=t.s.viewed;
   // Condensed panes span the iron ribs on both sides. The middle ridge
   // and warm practical share the same roof origin; no glass crosses the floor.
   const roofLeft=-3.19,roofRight=3.18,roofRidge=3.53,roofFoot=2.90;
   for(let i=0;i<8;i++){
    const z=-3.04+i*.61,Z=z+.6,shade=i%3===0?[.286,.367,.391]:[.237,.31,.327];
    quad(shade,[roofLeft,roofFoot,z],[0,roofRidge,z],[0,roofRidge,Z],[roofLeft,roofFoot,Z]);
    quad(tint(shade,.91),[0,roofRidge,z],[roofRight,roofFoot,z],[roofRight,roofFoot,Z],[0,roofRidge,Z]);
    line(tint(brick,.79),[roofLeft,roofFoot-.025,z],[0,roofRidge-.025,z],.031,.018);
    line(tint(brick,.79),[0,roofRidge-.025,z],[roofRight,roofFoot-.025,z],.031,.018);
    if(q!=="low")for(let j=0;j<5;j++){
     const k=.19+j*.143,X=roofLeft*(1-k),Y=roofFoot+(roofRidge-roofFoot)*k-.008;
     line(tint(shade,1.14+j*.015),[X,Y,z+.024],[X+.055,Y+.009,z+.138],.004);
    }
   }
   box(tint(brick,.80),-.036,3.488,-3.05,.036,3.548,1.80);
   // Close the gables with condensation-darkened panes. Roof and wall
   // now actually meet; there is no blue slit above an open frame.
   for(const z of [-3.064,1.787]){
     tri([.251,.337,.353],[roofLeft,roofFoot,z],[0,roofRidge,z],[roofRight,roofFoot,z]);
     line(tint(brick,1.01),[roofLeft,roofFoot+.002,z-.002],[roofRight,roofFoot+.002,z-.002],.034);
     for(let i=1;i<8;i++){
       const x=roofLeft+i*.799,lip=roofRidge-Math.abs(x)/3.20*(roofRidge-roofFoot);
       line(tint(iron,1.22),[x,roofFoot,z-.004],[x,lip,z-.004],.013);
     }
   }
   // The far opening belongs to this whole masonry shed, with a deep
   // soffit and side panels even while the interactive leaf is shut.
   const shedZ=7.856;
   box(tint(brick,.89),-.52,0,shedZ-.031,.891,2.65,shedZ+.068);
   box(tint(brick,.92),2.545,0,shedZ-.031,3.15,2.65,shedZ+.068);
   box(tint(brick,.86),-.52,2.396,shedZ-.043,3.15,2.66,shedZ+.075);
   tri([.275,.313,.284],[-.61,2.65,shedZ-.058],[1.28,3.33,shedZ-.058],[3.24,2.65,shedZ-.058]);
   line(tint(iron,1.08),[-.60,2.65,shedZ-.071],[1.28,3.33,shedZ-.071],.042);
   line(tint(iron,1.11),[1.28,3.33,shedZ-.071],[3.25,2.65,shedZ-.071],.041);
   for(let i=0;i<12;i++){
     const y=.09+i*.213;
     front(tint(brick,.71),-.514,y,.885,y+.014,shedZ-.035);
     front(tint(brick,.732),2.552,y,3.147,y+.014,shedZ-.035);
     if(q!=="low")for(const x of [-.45,.11,.62,2.82]){
       const X=x+(i%2)*.117;
       if(X<.88||X<3.12&&X>2.55)front(tint(brick,.75),X,y-.105,X+.014,y,shedZ-.036);
     }
   }
   const gardens=[-.34,.78,1.67,2.55,3.44,4.26,5.14,6.03,7.15];
   for(const [i,z]of gardens.entries()){
     const x=1.28+.09*Math.sin(i*.81),Z=z+.36;
     flat(tint(stone,.88+(i%4)*.061),x,z,2.53,Z,.012);
     flat([.481,.529,.559],x+.075,z+.032,2.479,z+.041,.013);
     if(q!=="low")for(let j=0;j<3;j++){
       const a=x+.21+j*.263+i%4*.016,T=z+.08+(j*29+i*7)%14*.008;
       flat([.411,.481,.533],a,T,a+.053+i%3*.021,T+.010,.014);
     }
   }
   for(const x of [-3.09,-.76,3.08])flat([.313,.397,.438],x,4.53,x+.43,4.85,.012);
   for(const x of [-3.50,3.61]){
    box(tint(wood,.85),x,.18,2.54,x+.068,.87,7.83);
    box(tint(wood,1.08),x,.83,2.54,x+.073,.88,7.83);
    for(let i=0;i<15;i++){
     const z=2.60+i*.35;
     box(tint(wood,1.03+(i%3)*.07),x-.033,0,z,x+.073,1.07-(i%4)*.041,z+.115);
    }
   }
   // Local shafts are grounded at the same three planted tree coordinates
   // used by the wing sprite; the feathers rest on the branch, never in air.
   for(const [i,f]of S.treeRoots.entries()){
    const {x,z,foot,perchZ}=f;
    const arms=[[[x,0,z],[x+.10,foot+.82,z+.16]],
      [[x+.036,foot-.18,z],[x-.77,foot+.36,z+.02]],[[x+.02,foot+.04,z],[x+.73,foot+.37,z+.12]],
      [[x+.10,foot+.82,z+.16],[x+.56,foot+1.21,z+.26]]];
    for(const [j,[a,b]]of arms.entries()){
     line(tint(bark,j%2?1.03:1.08),a,b,j===0?.128:.046,j===0?.119:.040);
     if(j>0)for(let n=0;n<(q==="high"?5:3);n++){
      const m=.30+n*.138,a0=a.map((v,k)=>v+(b[k]-v)*m),off=(n%2===0?-1:1);
      const head=[a0[0]+off*(.22+n*.032),a0[1]+.29+n*.034,a0[2]+.07*off];
      line(tint(bark,1.09),a0,head,.018,.012);
     }
    }
    line(tint(bark,1.30),[x-.70,foot,perchZ],[x+.35,foot,perchZ+.03],.031,.028);
    if(!t.s.opened||i!==t.e.branch){
     // Quiet perched 2D cutouts; each has claws matching the visible branch.
     const A=[x-.17,foot+.055,perchZ-.012],B=[x+.15,foot+.34,perchZ-.012],C=[x+.20,foot+.10,perchZ-.012],D=[x-.07,foot+.035,perchZ-.012];
     quad([.169,.207,.201],A,B,C,D);tri([.22,.256,.241],[x-.21,foot+.18,perchZ-.013],[x-.075,foot+.33,perchZ-.013],[x-.018,foot+.20,perchZ-.013]);
     tri([.39,.357,.264],[x-.22,foot+.19,perchZ-.014],[x-.29,foot+.175,perchZ-.014],[x-.19,foot+.151,perchZ-.014]);
     front(tint(brass,.74),x-.068,foot+.002,x-.047,foot+.059,perchZ-.015);
     front(tint(brass,.74),x+.026,foot+.001,x+.046,foot+.045,perchZ-.015);
     front([.59,.59,.47],x-.169,foot+.222,x-.156,foot+.236,perchZ-.018);
    }
   }
   for(const b of S.blocks){
    const {id,x0,x1,z0,z1,h}=b;
    if(id.startsWith("tree")||id==="bench"&&!t.s.opened)continue;
    if(id==="desk"||id==="bench"){
     box(wood,x0,h-.137,z0,x1,h,z1);
     for(const x of [x0+.078,x1-.24])box(tint(wood,.84),x,0,z0+.065,x+.16,h-.137,z1-.055);
     for(let i=0;i<5;i++)flat(tint(wood,.84),x0+.012,z0+.09+i*(z1-z0)/6,x1-.02,z0+.10+i*(z1-z0)/6,h+.006);
     flat(tint(ink,.71),x0-.12,z0-.10,x1+.13,z1+.12,.011);
    }else if(id.startsWith("perch")){
     box(wood,x0,.83,z0,x1,h,z1);box(tint(wood,.86),x0+.25,0,z0+.092,x1-.2,.83,z1-.071);
     front(ink,x0+.055,.859,x1-.053,1.011,z0-.005);
     const n=Number(id.at(-1));
     t.e.trails[n].forEach((note,j)=>glyph(note,x0+.13+j*.19,.937,z0-.009,p,lit?brass:tint(wood,.98)));
    }else if(id==="vane"){
     box(brass,x0+.095,.017,z0+.106,x0+.15,h,z0+.171);
    }else{
     box(tint(wood,1.03),x0,.025,z0,x1,h,z1);
     flat([.254,.301,.201],x0+.066,z0+.067,x1-.064,z1-.066,h+.009);
     for(let i=0;i<12;i++){
       const x=x0+.10+i*(x1-x0-.20)/12,z=z0+.16+i%4*.081;
       line([.363,.426,.247],[x,h,z],[x+(i%2?.10:-.068),h+.23+i%3*.04,z+.06],.011);
     }
    }
   }
   // These controls sit above their respective bench bodies; the cutout
   // and pulse marks are actual face geometry, not screen-space labels.
   box(iron,-1.75,1.073,.187,-1.01,1.93,.302);
   front(tint(steel,1.13),-1.69,1.22,-1.08,1.85,.182);
   front([.345,.435,.435],-1.643,1.34,-1.12,1.79,.173);
   const tab=t.s.notch?-1.56:-1.22;
   tri(brass,[tab-.056,1.776,.169],[tab+.055,1.776,.169],[tab+(.022*(t.s.notch?-1:1)),1.727,.169]);
   const vane=S.usable.find(x=>x.id==="vane"),switchZ=vane.z-.009;
   front(tint(brass,.81),vane.x-.108,vane.y-.158,vane.x+.14,vane.y+.174,switchZ);
   const tip=t.e.flip?-.23:.23;
   tri(brass,[vane.x+tip,vane.y+.14,switchZ],[vane.x+tip,vane.y-.135,switchZ],[vane.x+(tip>0?.092:-.092),vane.y-.035,switchZ]);
   if(t.s.call){
     flat(paper,-2.44,.228,-1.81,.561,1.082);
     t.e.pattern.forEach((note,i)=>glyph(note,-2.32+i*.177,1.121,.270,p,ink));
   }
   if(t.s.viewed){
     front(ink,-1.64,1.193,-1.098,1.314,.176);
     t.e.trails[t.e.branch].forEach((note,i)=>glyph(note,-1.55+i*.178,1.256,.169,p,brass));
   }
   box(brass,-.66,1.07,.16,-.47,1.128,.282);
   if(t.s.opened&&!t.s.receipt){
     flat(paper,-.98,10.29,-.435,10.54,1.095);
     for(let i=0;i<4;i++)flat(tint(ink,.87),-.918,10.345+i*.037,-.501,10.352+i*.037,1.098);
   }
   for(const [z,l,h]of [[1.807,.83,2.54],[7.846,.90,2.53]]){
     for(const x of [l-.037,h-.029])box(tint(brick,.79),x,0,z-.069,x+.067,2.61,z+.080);
     box(tint(brick,.86),l-.036,2.42,z-.08,h+.038,2.62,z+.069);
     if(z>7&&!t.s.opened){
       box(tint(wood,.72),l,.03,z-.048,h,2.43,z+.012);
       for(let i=0;i<9;i++)front(tint(brick,.92),l+.021,.18+i*.24,h-.028,.207+i*.24,z-.054);
     }
   }
   // Elevated distant moon disk and ribs are never used as collision.
   const moon=[.68,.755,.759];
   for(let i=0;i<24;i++){
     const a=i*Math.PI/12,b=(i+1)*Math.PI/12;
     tri(moon,[2.87,5.98,9.56],[2.87+Math.cos(a)*.41,5.98+Math.sin(a)*.41,9.56],[2.87+Math.cos(b)*.41,5.98+Math.sin(b)*.41,9.56]);
   }
   for(const n of [0,2])if(n===0||t.s.opened){const K=lights[n];CagedPendant.build({x:K.x,y:K.y,z:K.z,q,cool:n===2},quad);}
   if(q!=="low")for(let i=0;i<(q==="high"?175:78);i++){
     const x=-3.47+i*89%703*.01,z=2.58+i*61%523*.01;
     const c=i%5===0?[.406,.460,.443]:i%3?[.32,.36,.28]:[.272,.314,.25];
     if(S.blocks.some(b=>x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1))continue;
     flat(c,x,z,x+.014+(i%4)*.008,z+.017+i%3*.012,.016);
   }
 }
 function dynamic(t,quad){
   const q=Settings.get("quality");
   if(q==="low"||Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
   const n=q==="high"?26:12,time=t.weather||0;
   for(let i=0;i<n;i++){
     const y=2.86-((time*2.66+i*.231)%2.84),x=-3.54+i*59%710*.01,z=2.57+i*67%503*.01;
     quad([.498,.590,.615],[x,y,z],[x+.006,y,z],[x-.017,y-.128,z+.013],[x-.023,y-.128,z+.013]);
   }
 }
 const cache=new Map();
 function flightSprite(i){
   if(cache.has(i))return cache.get(i);
   const c=document.createElement("canvas");c.width=66;c.height=46;
   const p=c.getContext("2d"),f=i%5,b=Math.floor(i/5)%8,side=Math.sin(b*Math.PI/4),wing=Math.cos(f*Math.PI*2/5);
   const shape=(fill,points)=>{p.beginPath();p.moveTo(...points[0]);for(const v of points.slice(1))p.lineTo(...v);p.closePath();p.fillStyle=fill;p.fill();};
   const h=22;
   shape("#243436",[[12,h],[18,16],[25,15],[30,20],[43,21],[55,28],[50,30],[32,29],[20,33],[14,28]]);
   shape("#3d4f4e",[[25,23],[28+side*4,14],[45,9+wing*9],[52,4+wing*8],[48,15+wing*10],[55,21+wing*9],[30,28]]);
   shape("#2a383b",[[27,24],[16,14-wing*7],[9,7-wing*5],[6,11-wing*7],[12,25-wing*6],[24,28]]);
   shape("#716351",[[14,20],[6,23],[14,24]]);
   p.fillStyle="#b2b19d";p.fillRect(15,18,1,1);cache.set(i,c);return c;
 }
 const angle=(v,a)=>{
   const d=Math.atan2(v.x-a.position.x,v.z-a.position.z)-a.yaw;
   return ((Math.round(d*4/Math.PI)+8)%8)*5+Math.floor(a.phase*.86)%5;
 };
 function wallHeight(t,side,x,z){
   if(side!=="garden")return 2.9;
   return z>7.84&&x>=.8&&x<=2.60?2.70:.81;
 }
 const mesh=Object.freeze({layout:S.layout,floor:S.floor,wallHeight,ceiling:r=>r!=="garden"&&r!=="glass",
   palette:{wall:stone,ground:[.324,.343,.315],ash:[.22,.26,.258],trim:steel,copper:brass},
   noBellFixtures:true,panels:{},sky:[.081,.127,.155],practicals:lights,decorate,dynamic,dynamicQuads:32,
   sprite:flightSprite,angle,spriteSize:[.38,.43],
   signature:t=>[t.s.call,t.s.notch,t.s.viewed,t.s.opened,t.s.receipt,t.e.branch,t.e.flip,Settings.get("quality")].join("/")});
 return {mesh};
})(FalseRookery,FalseRookeryWalk);

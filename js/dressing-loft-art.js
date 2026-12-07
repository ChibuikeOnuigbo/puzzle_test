/* Shared world geometry gives the illustrated room and the first-person walk
 * the same floor plan, brass catches, counterweight, screen and paper. */
"use strict";
const DressingLoftArt=((L,F)=>{
 const shade=(a,m)=>a.map(x=>Math.min(1,x*m));
 const ink={wood:[.331,.233,.172],floor:[.222,.185,.181],plaster:[.36,.322,.30],
   steel:[.31,.284,.264],brass:[.69,.51,.274],edge:[.49,.35,.244],velvet:[.291,.129,.144],
   soot:[.158,.121,.133],paper:[.78,.686,.516],rust:[.330,.125,.108],glass:[.224,.333,.405]};
 const rgba=(a,f=1)=>"rgb("+a.map(x=>Math.round(Math.max(0,Math.min(1,x*f))*255)).join(" ")+")";
 const verts=(a,b,d,e)=>[a,b,d,e];
 const h=(quad,q,y,x0,x1,z0,z1)=>quad(q,[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]);
 const wall=(quad,q,z,x0,x1,y0,y1)=>quad(q,[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]);
 const side=(quad,q,x,z0,z1,y0,y1)=>quad(q,[x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0]);
 function block(quad,c,x0,x1,z0,z1,y0,y1){
   h(quad,shade(c,1.12),y1,x0,x1,z0,z1);
   wall(quad,shade(c,.71),z0,x0,x1,y0,y1);wall(quad,shade(c,.83),z1,x0,x1,y0,y1);
   side(quad,shade(c,.66),x0,z0,z1,y0,y1);side(quad,shade(c,.93),x1,z0,z1,y0,y1);
   h(quad,shade(c,.64),y0,x0,x1,z0,z1);
 }
 const rectBox=(q,c,b)=>block(q,c,b.x0,b.x1,b.z0,b.z1,0,b.height);
 function mark(quad,name,color,V){
   const draw=(x,y,u,v)=>quad(color,V(x,y),V(u,y),V(u,v),V(x,v));
   const edge=(a,b,width=.055)=>{
     const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),nx=dy/l*width,n=-dx/l*width;
     return quad(color,V(a[0]+nx,a[1]+n),V(b[0]+nx,b[1]+n),V(b[0]-nx,b[1]-n),V(a[0]-nx,a[1]-n));
   };
   if(name==="circle"){
     for(let i=0;i<12;i++){
       const a=i*Math.PI/6,b=(i+1)*Math.PI/6,r=.61,k=.47;
       quad(color,V(Math.cos(a)*k,Math.sin(a)*k),V(Math.cos(a)*r,Math.sin(a)*r),
         V(Math.cos(b)*r,Math.sin(b)*r),V(Math.cos(b)*k,Math.sin(b)*k));
     }
   }else if(name==="slit"){
     draw(-.42,-.075,.42,.075);
   }else{
     edge([0,-.52],[0,.06]);edge([0,.06],[-.42,.53]);edge([0,.06],[.42,.53]);
   }
 }
 function doorway(quad){
   const {x,z}=L.leave;
   const y=2.21;
   block(quad,ink.soot,x-.53,x+.53,z-.22,z-.20,0,2.28);
   for(const s of [-1,1]){
     const a=x+s*.54;
     block(quad,ink.edge,a-.067,a+.067,z-.109,z+.07,0,y);
     block(quad,ink.steel,a-.074,a+.074,z-.082,z+.089,0,.13);
   }
   block(quad,ink.wood,x-.607,x+.607,z-.11,z+.084,y,2.33);
   h(quad,ink.brass,.014,x-.48,x+.48,z,z+.065);
   h(quad,ink.soot,.012,x-.49,x+.49,z-.18,z);
 }
 function stageDoor(t,quad){
   if(!t.s.kept)return;
   const {x,z}=L.stage,height=2.27;
   wall(quad,ink.soot,z+.007,x-.55,x+.55,.008,height);
   for(const u of [-1,1]){
     block(quad,ink.edge,x+u*.579-.047,x+u*.579+.047,z-.066,z+.028,0,2.37);
     block(quad,ink.steel,x+u*.579-.032,x+u*.579+.032,z-.072,z-.030,.06,.19);
   }
   block(quad,ink.wood,x-.625,x+.625,z-.069,z+.03,height,2.37);
   h(quad,ink.brass,.018,x-.538,x+.535,z-.118,z+.024);
   quad(ink.glass,[x-.52,.023,z+.002],[x+.51,.023,z+.002],[x+.206,.54,z+.005],[x-.147,.54,z+.005]);
 }
 function staticGeometry(e,quality,quad){
   const b=L.bounds;
   h(quad,ink.floor,-.003,b.x0,b.x1,b.z0-.23,b.z1);
   if(quality!=="low"){
     for(let i=0,x=b.x0+.018;x<b.x1-.033;x+=.36,i++)for(let z=b.z0+.011,j=0;z<b.z1-.001;z+=.68,j++){
       const v=.89+(i*19+j*43)%19*.012;
       h(quad,shade(ink.floor,v),.002,x,Math.min(x+.348,b.x1),z,Math.min(z+.661,b.z1));
       if(quality==="high"&&(i+j)%3!==0){
         const zz=z+.097+(i*7+j*5)%7*.034;
         h(quad,shade(ink.floor,v+.12),.004,x+.021,Math.min(x+.28,b.x1),zz,Math.min(zz+.005,b.z1));
       }
     }
   }
   const lift=-.004;
   side(quad,ink.plaster,b.x0,b.z0,b.z1,lift,L.maxY);
   side(quad,shade(ink.plaster,.83),b.x1,b.z0,b.z1,lift,L.maxY);
   wall(quad,ink.plaster,b.z1,b.x0,b.x1,lift,L.maxY);
   h(quad,shade(ink.plaster,.54),L.maxY,b.x0,b.x1,b.z0,b.z1);
   for(const y of [.19,.91,1.60,2.36])
     wall(quad,shade(ink.plaster,.71),b.z1-.007,b.x0+.019,b.x1-.019,y,y+.012);
   if(quality!=="low")for(let j=0;j<(quality==="high"?87:41);j++){
     const x=b.x0+.06+j*37%139*.039,y=.17+(j*49%151)*.015;
     wall(quad,shade(ink.plaster,.83+j%9*.033),b.z1-.009,x,Math.min(b.x1-.006,x+.024+j%8*.013),y,y+.009);
   }
   for(const [x0,x1] of [[b.x0,L.leave.x-.53],[L.leave.x+.53,b.x1]])
     wall(quad,shade(ink.plaster,.63),b.z0,x0,x1,lift,L.maxY);
   wall(quad,shade(ink.plaster,.68),b.z0,L.leave.x-.54,L.leave.x+.54,2.27,L.maxY);
   for(const x of [b.x0+.014,b.x1-.014]){
     side(quad,ink.soot,x,b.z0+.016,b.z1-.013,.01,.14);
     if(quality!=="low")for(let j=0;j<(quality==="high"?37:20);j++){
       const z=b.z0+.05+j*31%131*.045,y=.26+j*17%23*.091;
       side(quad,shade(ink.plaster,.72+j%9*.035),x,z,z+.09+(j%6)*.024,y,y+.011);
     }
   }
   wall(quad,ink.soot,b.z1-.02,b.x0,b.x1,.02,.137);
   for(const [i,g] of L.boxes.entries()){
     rectBox(quad,[ink.wood,shade(ink.wood,.91),shade(ink.wood,.84),shade(ink.wood,.71),
       shade(ink.plaster,.77),shade(ink.plaster,.71)][i],g);
     const pad=.003, x=g.x1+pad;
     for(let j=0;j<(i===0?9:4);j++){
       const z0=g.z0+.028+(g.z1-g.z0-.057)*j/(i===0?9:4);
       side(quad,shade(ink.wood,.59),x,z0,z0+.024,.01,g.height-.016);
       if(quality!=="low"){
         side(quad,shade(ink.wood,1.14),x+.001,z0+.027,z0+.044,.011,g.height-.026);
         for(let k=0;k<3;k++){
           const y=.10+(k*13+j*7)%21*(g.height-.13)/25;
           side(quad,shade(ink.wood,1.05+k*.082),x+.002,z0+.043,Math.min(g.z1,z0+.13+k*.062),y,y+.0045);
         }
       }
     }
     if(i===0){
       for(const y of [.13,.36,2.14,2.32])side(quad,ink.edge,x+.002,g.z0+.026,g.z1-.026,y,y+.035);
       for(const s of [-1,1])wall(quad,ink.edge,s>0?g.z1+.003:g.z0-.003,g.x0+.022,g.x1-.022,.13,2.34);
     }
   }
   const r0=L.cabinet,front=r0.z0-.008;
   for(let j=0;j<3;j++){
     const bot=.15+j*.353;
     wall(quad,shade(ink.wood,.85+j*.115),front,r0.x0+.057,r0.x1-.055,bot,bot+.289);
     wall(quad,ink.edge,front-.003,r0.x0+.067,r0.x1-.065,bot+.251,bot+.272);
     block(quad,ink.brass,r0.x0+.403,r0.x0+.579,front-.034,front-.004,bot+.113,bot+.143);
   }
   doorway(quad);
   const w=L.witness,hng=L.hinge;
   block(quad,ink.soot,w.x-.17,w.x+.17,w.z-.025,w.z+.186,.018,.08);
   block(quad,ink.steel,w.x-.028,w.x+.029,w.z+.045,w.z+.088,.074,1.53);
   wall(quad,ink.edge,w.z+.01,w.x-.197,w.x+.196,1.11,1.53);
   wall(quad,ink.paper,w.z+.006,w.x-.173,w.x+.156,1.15,1.50);
   mark(quad,e.proof,ink.rust,(x,y)=>[w.x+x*.135,1.32+y*.139,w.z+.003]);
   block(quad,ink.steel,hng.x-.139,hng.x+.14,hng.z-.196,hng.z+.109,.01,.10);
   block(quad,ink.edge,hng.x-.053,hng.x+.053,hng.z-.058,hng.z+.052,.10,2.08);
   for(const p of [L.backward,L.forward]){
     block(quad,ink.wood,p.x-.049,p.x+.048,p.z-.034,p.z+.078,.008,1.105);
     block(quad,ink.brass,p.x-.037,p.x+.038,p.z-.012,p.z+.019,1.091,1.197);
     block(quad,ink.brass,p.x-.016,p.x+.085,p.z-.012,p.z+.007,1.178,1.202);
   }
   for(let i=0;i<3;i++){
     const p=F.pose(i),x=p.to.x,z=p.to.z;
     h(quad,ink.steel,.010,x-.152,x+.151,z-.151,z+.152);
     h(quad,ink.edge,.011,x-.137,x+.135,z-.131,z+.134);
     mark(quad,e.order[i],ink.brass,(u,v)=>[x+u*.159,.014,z+v*.161]);
   }
   const r=L.rail;
   wall(quad,ink.soot,r.z+.019,r.x-.175,r.x+.52,.89,1.267);
   for(const y of [.99,1.11])wall(quad,ink.edge,r.z+.011,r.x-.15,r.x+.47,y,y+.021);
   block(quad,ink.edge,r.x-.175,r.x+.52,r.z+.007,r.z+.225,1.235,1.27);
   for(const v of [[-1.43,2.55,-.93],[.58,2.57,.78],[1.98,2.57,2.40]]){
     const [x,y,z]=v;
     block(quad,ink.steel,x-.017,x+.016,z-.014,L.bounds.z1-.006,L.maxY-.061,L.maxY-.002);
     block(quad,ink.steel,x-.017,x+.016,z-.014,z+.014,y,L.maxY);
     block(quad,ink.edge,x-.169,x+.169,z-.13,z+.13,y-.124,y);
     h(quad,[.83,.583,.336],y-.132,x-.119,x+.119,z-.103,z+.102);
   }
   if(quality!=="low")for(let i=0;i<28;i++){
     const x=1.91+i*17%27*.024,z=1.66+i*13%23*.03;
     h(quad,[.276,.135+(i%4)*.009,.115],.006,x,x+.023+i%3*.008,z,z+.017+(i%3)*.007);
   }
 }
 function screen(t,q,quad){
   const a=F.at(L.angle(t)),dx=a.to.x-a.from.x,dz=a.to.z-a.from.z;
   const n=Math.hypot(dx,dz),w=.046,nx=-dz/n,nz=dx/n;
   const p=(u,y,k)=>[a.from.x+dx*u+k*nx,y,a.from.z+dz*u+k*nz];
   for(const z of [-w,w]){
     for(let j=0;j<(q==="high"?22:q==="medium"?10:3);j++){
       const N=q==="high"?22:q==="medium"?10:3,u=.041+j*.908/N,v=.041+(j+1)*.908/N;
       const k=Math.sin(j*.89)*.011;
       quad(shade(ink.velvet,.73+(j*43)%27*.02),p(u,.145,z+k),p(v,.149,z-k),p(v,1.97,z-k),p(u,1.97,z+k));
       if(q!=="low"&&j%2===1)quad(shade(ink.velvet,1.36),p(u,.16,z+k+Math.sign(z)*.001),
         p(u+.006,.17,z+k+Math.sign(z)*.001),p(u+.009,1.966,z+k+Math.sign(z)*.001),p(u+.003,1.966,z+k+Math.sign(z)*.001));
     }
     for(const [x,y,X,Y] of [[.02,.083,.063,2.042],[.945,.083,.982,2.042],[.018,.083,.983,.17],[.018,1.945,.983,2.046]]){
       quad(ink.wood,p(x,y,z*1.31),p(X,y,z*1.31),p(X,Y,z*1.31),p(x,Y,z*1.31));
       if(q!=="low")quad(ink.edge,p(x,y,z*1.34),p(X,y,z*1.34),p(X,y+.022,z*1.34),p(x,y+.022,z*1.34));
     }
   }
   for(const [u,y,v,Y] of [[.02,.085,.06,2.043],[.954,.085,.979,2.043]]){
     quad(ink.soot,p(u,y,-w*1.31),p(u,y,w*1.31),p(u,Y,w*1.31),p(u,Y,-w*1.31));
     quad(ink.soot,p(v,y,-w*1.31),p(v,y,w*1.31),p(v,Y,w*1.31),p(v,Y,-w*1.31));
   }
   quad(ink.soot,p(.02,.09,-w*1.29),p(.982,.09,-w*1.29),p(.982,.09,w*1.29),p(.02,.09,w*1.29));
   quad(ink.edge,p(.02,2.046,-w*1.29),p(.982,2.046,-w*1.29),p(.982,2.046,w*1.29),p(.02,2.046,w*1.29));
   const tX=a.to.x,tZ=a.to.z;
   block(quad,ink.steel,tX-.063,tX+.062,tZ-.066,tZ+.064,.013,.158);
 }
 function current(t,q,quad){
   screen(t,q,quad);
   if(t.s.kept){stageDoor(t,quad);return;}
   const r=L.rail,aligned=t.s.slot===t.s.e.slot&&!t.turn;
   const z=aligned?r.z-.055:r.z+.016;
   block(quad,aligned?ink.paper:shade(ink.paper,.52),r.x-.09,r.x+.145,z,z+.15,1.277,1.294);
   if(aligned&&q!=="low")for(let i=0;i<4;i++){
     const d=.019+i*.020;h(quad,i===3?ink.rust:ink.edge,1.296,r.x-.068,r.x+.104-i*.013,z+d,z+d+.005);
   }
 }
 const lights=[[-1.43,2.42,-.93],[.58,2.44,.78],[1.98,2.44,2.40]];
 function build(t,q){
   const pos=[],color=[];
   staticGeometry(t.s.e,q,(rgb,...v)=>{for(const i of [0,1,2,0,2,3]){pos.push(...v[i]);color.push(...rgb);}});
   return {pos:new Float32Array(pos),color:new Float32Array(color)};
 }
 function mesh(q){
   const b=L.bounds;
   return {layout:[{room:L.room,...b}],floor:(_s,x,z)=>x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1?L.room:null,
     noBellFixtures:true,sky:[.050,.038,.043],signature:s=>s.s.e.proof,
     buildMesh:s=>build(s,q),dynamicQuads:128,dynamicSignature:s=>[L.angle(s).toFixed(4),!!s.turn,s.s.kept,s.s.slot].join("/"),
     dynamic:(s,quad)=>current(s,q,quad),contactShadow:true,angle:HemKeeperFrames.index,
     sprite:(id)=>DressingUsherArt.render(id,q),spriteSize:[.505,2.04],
     practicals:lights.map(([x,y,z],i)=>DreamPracticalLight.config({x,y,z,
       zone:i===0?[-2.9,.02,-3.21,1.13]:i===1?[.23,2.88,-1.7,1.9]:[.30,2.88,1.27,3.24],
       axis:[.06,-1,.04],level:[.82,.67,.71][i],phase:i*.67,tint:i===2?[.95,.88,.70]:[1,.81,.62]}))
   };
 }
 const toScreen=(x,y,z)=>[641+134*x+45*z,461+10.5*x-95*y-47*z];
 const floorPoint=v=>toScreen(v.x,0,v.z);
 const fmt=n=>n.toFixed(1);
 const shape=(v,fill,more="")=>`<polygon points="${v.map(p=>p.map(fmt).join(",")).join(" ")}" fill="${fill}" ${more}/>`;
 const ellipse=(x,y,rx,ry,color,more="")=>`<ellipse cx="${fmt(x)}" cy="${fmt(y)}" rx="${fmt(rx)}" ry="${fmt(ry)}" fill="${color}" ${more}/>`;
 const caches=new Map(),sprites=new Map();
 function sheet(t,q){
   const id=[q,t.s.e.order.join(","),t.s.e.proof].join("/");
   if(caches.has(id))return caches.get(id);
   const ground=[],shell=[];
   staticGeometry(t.s.e,q,(ink,...v)=>{
     // The overview cuts front/right walls away on purpose. The native
     // build above retains them. Only actual blocking furniture is seen.
     if(v.every(p=>p[1]===L.maxY)&&v.some(p=>p[0]===L.bounds.x0)&&v.some(p=>p[0]===L.bounds.x1))return;
     if(v.every(p=>p[2]===L.bounds.z0||p[0]===L.bounds.x1))return;
     const str=shape(v.map(p=>toScreen(...p)),rgba(ink,1.27));
     const z=v.reduce((n,p)=>n+p[2],0)/4,x=v.reduce((n,p)=>n+p[0],0)/4;
     if(v.every(p=>p[1]<.025)||v.every(p=>p[2]===L.bounds.z1||p[0]===L.bounds.x0))ground.push(str);
     else shell.push([.105*x-z,str]);
   });
   const result={base:ground.join(""),shell};caches.set(id,result);
   return result;
 }
 const at2=(p,y=0)=>toScreen(p.x,y,p.z);
 function view(t,v,q,passive=false){
   const {
    base,shell
   }=sheet(t,q),rig=[];
   current(t,q,(ink,...vs)=>{
     const z=vs.reduce((n,p)=>n+p[2],0)/4,x=vs.reduce((n,p)=>n+p[0],0)/4;
     rig.push([.105*x-z,shape(vs.map(c=>toScreen(...c)),rgba(ink,1.38))]);
   });
   const screen=(passive?"":`<g data-dl-mark="${t.s.e.proof}"></g>`);
   const draws=[...shell,...rig];
   if(!passive){
     const a=t.actor,[x,y]=at2(a.position),[X,Y]=at2(a.position,2.01);
     const px=HemKeeperFrames.index({x:v.x,y:1.57,z:v.z},a);
     const spriteKey=q+":"+px;
     if(!sprites.has(spriteKey))sprites.set(spriteKey,DressingUsherArt.render(px,q).toDataURL("image/png"));
     const half=29,h=y-Y;
     if(!t.s.kept)draws.push([.105*a.position.x-a.position.z-.012,
       ellipse(x,y,35,12,"#221719",'opacity=".72"')+`<image x="${fmt(X-half)}" y="${fmt(Y)}" width="${half*2}" height="${fmt(h)}" href="${sprites.get(spriteKey)}" data-dl-keeper="${a.frozen?"still":"moving"}" preserveAspectRatio="none" style="image-rendering:pixelated"/>`]);
     const [u,w]=at2(v);
     const dir=L.direction(v),center={x:v.x+dir.x,z:v.z+dir.z};
     const [j,k]=at2(center);
     const flare=v.lamp?shape([[u,w],[u+(j-u)*1.92-(k-w)*.64,w+(k-w)*1.92+(j-u)*.21],
       [u+(j-u)*1.92+(k-w)*.64,w+(k-w)*1.92-(j-u)*.21]],"url(#dl-torch)",'opacity=".53"'):"";
     draws.push([.105*v.x-v.z+.018,flare+ellipse(u,w,13,5,"#dad9b1",'stroke="#b48350" stroke-width="1.1" data-dl-player')]);
   }
   draws.sort((a,b)=>a[0]-b[0]);
   return screen+base+draws.map(r=>r[1]).join("");
 }
 const defs=`<defs><radialGradient id="dl-spot"><stop stop-color="#786259"/><stop offset=".65" stop-color="#35272b"/><stop offset="1" stop-color="#1b191f"/></radialGradient>
  <linearGradient id="dl-torch"><stop stop-color="#f4cd8c"/><stop offset="1" stop-color="#f4cd8c" stop-opacity="0"/></linearGradient></defs>`;
 return Object.freeze({mesh,view,defs,floorPoint,at2,staticGeometry,current});
})(DressingLoft,FoldingScreen);

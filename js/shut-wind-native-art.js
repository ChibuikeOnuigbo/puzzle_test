/* Spatial decoration follows the same solids as movement and picking. */
"use strict";
const ShutWindNativeArt=(()=>{
 const S=ShutWindSpatial,G=ShutWindGeometry,K=ShutWind;
 const wood=[.63,.45,.32],iron=[.42,.46,.42],trim=[.44,.35,.29],brass=[.67,.55,.40],
  wall=[.52,.48,.41],stone=[.47,.45,.43],paper=[.81,.70,.52],cold=[.34,.47,.51];
 const tone=(c,k)=>c.map(v=>Math.min(1,k*v));
 const standard=()=>Settings.get("quality")||"high";
 const paint=(state,quad)=>{
   const q=standard(),high=q==="high",detail=q!=="low";
   const flat=(c,x,z,X,Z,y=.01)=>quad(c,[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]);
   const face=(c,x,y,X,Y,z)=>quad(c,[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]);
   const side=(c,z,y,Z,Y,x)=>quad(c,[x,y,z],[x,y,Z],[x,Y,Z],[x,Y,z]);
   const box=(name,x,y,z,X,Y,Z)=>S.box(name,x,y,z,X,Y,Z);
   const slab=(b,c)=>{
      const p=(x,y,z)=>[x?b.x1:b.x0,y?b.y1:b.y0,z?b.z1:b.z0];
      quad(tone(c,1.16),p(0,1,0),p(1,1,0),p(1,1,1),p(0,1,1));
      quad(tone(c,.81),p(0,0,0),p(1,0,0),p(1,1,0),p(0,1,0));
      quad(c,p(0,0,1),p(1,0,1),p(1,1,1),p(0,1,1));
      quad(tone(c,.81),p(0,0,0),p(0,0,1),p(0,1,1),p(0,1,0));
      quad(tone(c,.88),p(1,0,0),p(1,0,1),p(1,1,1),p(1,1,0));
   };
   const a=S.layout[0];
   const pitch=high?.56:detail?.70:1.10;
   for(let z=a.z0+.01,i=0;z<a.z1-.07;z+=pitch,i++)for(let x=a.x0+.012,j=0;x<a.x1-.07;x+=pitch,j++){
     const f=.69+(i*13+j*29)%57*.006;
     flat(tone(stone,f),x,z,Math.min(x+pitch-.019,a.x1),Math.min(z+pitch-.020,a.z1));
   }
   if(detail)for(let row=0;row<11;row++)for(let col=0;col<15;col++){
     const x=a.x0+.014+col*.585+(row%2?.19:0),y=.05+row*.245;
     if(x<a.x1-.09)face(tone(wall,.72+(row*27+col*11)%27*.016),x,y,Math.min(a.x1-.013,x+.572),y+.226,a.z0+.016);
   }
   for(const b of S.fixed)slab(b, b.name==="spindle"?iron:b.name==="stand"?trim:b.name==="post"?wood:iron);
   // Four floor plates and the bearing ring never move with the wing.
   for(let i=0;i<48;i++){
     const f=i*Math.PI/24,g=(i+1)*Math.PI/24,U=(a,r)=>[r*Math.cos(a),.017,r*Math.sin(a)];
     quad(i%6===0?brass:tone(iron,.72),U(f,1.98),U(g,1.98),U(g,2.046),U(f,2.046));
   }
   const collar=2.24,tick=tone(trim,.61);
   function disc(x,z,r){
     for(let n=0;n<9;n++){
       const a=n*2*Math.PI/9,b=(n+1)*2*Math.PI/9;
       quad(tick,[x,.026,z],[x+r*Math.cos(a),.026,z+r*Math.sin(a)],[x+r*Math.cos(b),.026,z+r*Math.sin(b)],[x,.026,z]);
     }
   }
   function line(x,z,u,v,r){
     quad(tick,[x-r,.026,z],[x+r,.026,z],[u+r,.026,v],[u-r,.026,v]);
   }
   for(let i=0;i<4;i++){
     const u=G.angles[i],x=Math.cos(u)*collar,z=Math.sin(u)*collar;
     flat(tone(brass,.75),x-.145,z-.12,x+.145,z+.12,.021);
     if(i===0){
       line(x-.091,z-.083,x-.012,z+.056,.013);
       line(x+.085,z-.083,x-.012,z+.056,.013);
     }else if(i===1){disc(x-.057,z,.029);disc(x+.057,z,.029);}
     else if(i===2){
       for(let j=-1;j<=1;j++)flat(tick,x-.083,z+j*.041,x+.088,z+j*.041+.012,.027);
     }else{
       for(let n=0;n<14;n++){
         const f=1.0+n*4.15/14,g=1.0+(n+1)*4.15/14,U=(v,r)=>[x+r*Math.cos(v),.026,z+r*Math.sin(v)];
         quad(tick,U(f,.054),U(g,.054),U(g,.088),U(f,.088));
       }
     }
   }
   const rotation=S.heading(state),c=Math.cos(rotation),s=Math.sin(rotation),r=G.travelRadius;
   const at=(x,y,z)=>[x*c-z*s,y,x*s+z*c];
   const board=(color,x,u,y,v,z)=>quad(color,at(x,y,z),at(u,y,z),at(u,v,z),at(x,v,z));
   for(const sign of [-1,1]){
     const z=sign*S.halfBlade;
     board(wood,-r,r,0,S.height,z);
     if(detail)for(let j=0;j<14;j++){
       const x=-r+j*2*r/14,wide=2*r/14;
       board(tone(wood,.80+j%4*.083),x,Math.min(r,x+wide-.015),.03,S.height-.033,z+sign*.002);
       if(high)for(let p=0;p<4;p++){
         const u=x+(p+1)*wide/6,low=.11+((p*17+j*11)%17)/14;
         board(tone(wood,p%2?1.12:.74),u,u+.005,low,Math.min(S.height-.046,low+.32+p*.10),z+sign*.004);
       }
     }
     for(const y of [.23,1.54])board(iron,-r+.024,r-.024,y,y+.112,z+sign*.007);
     // The engravings and elbow coordinates are on the wing plane.
     const tip=state.lip?-1:1,t=z+sign*.016;
     board(brass,r-.63,r-.18,1.13,1.40,t);
     board(tone(trim,.65),r-.55,r-.28,1.245,1.28,z+sign*.021);
     quad(tone(trim,.65),at(r-.35,1.197,z+sign*.021),at(r-.23,1.263,z+sign*.021),
       at(r-.35,1.33,z+sign*.021),at(r-.35,1.263,z+sign*.021));
     const m=r-.71,k=m+tip*.23;
     quad(iron,at(m-.035,.91,t),at(m+.035,.91,t),at(k+.036,1.12,t),at(k-.035,1.12,t));
     board(brass,k-.074,k+.074,1.085,1.16,t+sign*.008);
   }
   quad(tone(wood,1.43),at(-r,S.height,-S.halfBlade),at(r,S.height,-S.halfBlade),at(r,S.height,S.halfBlade),at(-r,S.height,S.halfBlade));
   for(const x of [-r,r])quad(tone(trim,.86),at(x,0,-S.halfBlade),at(x,0,S.halfBlade),at(x,S.height,S.halfBlade),at(x,S.height,-S.halfBlade));
   // Housing stays grounded. Hand contact sits just in front of each grip.
   for(let i=0;i<3;i++){
     const f=S.inputs[i],c=i===2?brass:iron;
     slab(box("grip",f.x-.105,1.09,2.85,f.x+.105,1.23,3.07),c);
     face(tone(c,1.36),f.x-.08,1.147,f.x+.08,1.18,3.073);
   }
   const atPortal=(point,y,Y,r,m)=>{
     if(point.name==="out")face(m,point.x-r,y,point.x+r,Y,a.z1-.035);
     else side(m,point.z-r,y,point.z+r,Y,point.x+(point.name==="wet"?.10:-.10));
   };
   for(const o of S.inputs.slice(3)){
     atPortal(o,0,2.22,.58,trim);
     atPortal({...o,x:o.x+(o.name==="wet"?.009:-.009)},.10,2.07,.47,tone(wood,.86));
     atPortal({...o,x:o.x+(o.name==="wet"?.014:-.014)},1.08,1.19,.21,brass);
   }
   face(iron,2.47,1.17,3.5,1.91,-3.33);
   for(let j=0;j<8;j++)face(tone(iron,.61),2.52+j*.13,1.23,2.56+j*.13,1.84,-3.32);
   const connected=state.edition&&K.intensity(state,state.edition)==="connected";
   const px=3.04,x=connected?px+.23:px-.095;
   quad(paper,[px,1.71,-3.272],[px+.035,1.72,-3.27],[x+.060,1.40,-3.06],[x,1.388,-3.06]);
   if(state.bent&&!state.filed)flat(paper,2.91,-2.94,3.19,-2.74,.961);
   // Practical geometry and light sources share fixed world coordinates.
   slab(box("bracket",-.052,2.62,.42,.052,2.90,.53),iron);
   slab(box("shade",-.33,2.57,.15,.33,2.68,.79),brass);
   flat([.93,.77,.52],-.25,.22,.25,.72,2.561);
   slab(box("shade",3.16,2.60,-2.77,3.46,2.72,-2.43),iron);
   flat([.69,.80,.75],3.20,-2.71,3.42,-2.47,2.593);
 };
 const world=Object.freeze({
    layout:S.layout,floor:S.floor,noBellFixtures:true,panels:{},decorate:paint,
    signature:s=>[s.pose,s.lip,s.bent,s.filed,Number.isFinite(s.activeAngle)?Math.round(s.activeAngle*42):null].join("/"),
    palette:{ground:[.40,.37,.34],wall:[.49,.45,.40],trim:[.34,.28,.27],ash:[.37,.36,.33],copper:[.46,.42,.35]},
    practicals:[DreamPracticalLight.config({x:0,y:2.55,z:.48,zone:[-4.27,4.27,-1.96,3.98],level:.91,phase:0}),
                 DreamPracticalLight.config({x:3.31,y:2.59,z:-2.60,zone:[1.45,4.26,-3.44,-1.92],level:.70,phase:1.1})]
 });
 return {world};
})();

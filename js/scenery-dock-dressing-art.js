/* Original shop dressing: texture, hardware and a cloth on its own bar.
 * An art study supplied color/placement ideas, not geometry or pixels. */
"use strict";
const SceneryDockDressingArt=(()=>{
 const umber=[.264,.181,.137],teal=[.207,.327,.304],dark=[.113,.124,.123],
  zinc=[.43,.407,.328],moss=[.219,.266,.177],red=[.312,.116,.093],gloss=[.48,.226,.175],
  cloth=[.408,.353,.285],chalk=[.54,.512,.414];
 const lit=(c,n)=>c.map(v=>Math.min(1,v*n));
 const v=(x,y,z)=>[x,y,z];
 const wall=(q,c,z,x,X,y,Y,tag)=>q(c,[v(x,y,z),v(X,y,z),v(X,Y,z),v(x,Y,z)],tag);
 const ground=(q,c,y,x,X,z,Z,tag)=>q(c,[v(x,y,z),v(X,y,z),v(X,y,Z),v(x,y,Z)],tag);
 const side=(q,c,x,y,Y,z,Z,tag)=>q(c,[v(x,y,z),v(x,y,Z),v(x,Y,Z),v(x,Y,z)],tag);
 function line(q,c,z,a,b,width){
   const [x,y]=a,[X,Y]=b,r=Math.hypot(y-Y,X-x),h=(Y-y)*width/r,k=(x-X)*width/r;
   q(c,[v(x-h,y-k,z),v(X-h,Y-k,z),v(X+h,Y+k,z),v(x+h,y+k,z)]);
 }
 function nail(q,z,x,y){
   q(dark,[v(x-.012,y,z),v(x,y-.014,z),v(x+.014,y,z),v(x,y+.014,z)]);
   wall(q,zinc,z-.002,x-.007,x+.006,y+.001,y+.004);
 }
 function traces(q,g,quality){
   const {x0,x1,z0,z1,height:h}=g,z=z0-.008;
   // Cabinet face is planted on its real footprint; it isn't a full room wall.
   wall(q,dark,z,x0+.021,x1-.022,.071,h-.048);
   for(const x of [x0+.055,x1-.082]){
     wall(q,lit(teal,.81),z-.002,x,x+.033,.111,h-.091);
     for(const y of [.32,1.081,1.73,2.06])nail(q,z-.004,x+.016,y);
   }
   for(const y of [.115,.242,1.34,2.106,2.207])
     wall(q,lit(teal,y>2?1.28:.94),z-.004,x0+.070,x1-.062,y,y+.036);
   wall(q,lit(umber,1.08),z-.012,x0+.103,x1-.097,1.22,2.09);
   for(const y of [1.244,1.281,1.357,1.89,1.924,1.958,2.014]){
     wall(q,lit(umber,y>1.88?.71:.87),z-.017,x0+.121,x1-.115,y,y+.005);
   }
   side(q,dark,x1+.004,.08,h-.049,z0+.024,z1-.025);
   for(let i=0;i<6;i++){
     const j=z0+.049+i*(z1-z0-.08)/6, color=lit(teal,.68+(i*11%7)*.088);
     side(q,color,x1+.012,.112,h-.072,j,j+.202);
     side(q,lit(color,1.19),x1+.014,.123,h-.075,j+.011,j+.014);
   }
   for(const zt of [z0+.117,z0+.754,z1-.117]){
     side(q,lit(umber,.92),x1+.021,.144,h-.12,zt-.029,zt+.028);
     side(q,lit(zinc,.81),x1+.023,.28,.302,zt-.01,zt+.009);
     side(q,lit(zinc,.77),x1+.023,1.93,1.95,zt-.01,zt+.009);
   }
   // A faded palm and five fingers sit in the wood, under the cloth.
   const x=x0+.264,y=1.594,zz=z-.025;
   q(red,[v(x-.050,y-.044,zz),v(x+.032,y-.037,zz),v(x+.054,y+.028,zz),v(x-.030,y+.039,zz)]);
   for(const [a,b,l] of [[-.03,.016,.103],[.002,.015,.117],[.028,.014,.113],[.045,.013,.09],[-.055,-.023,.053]]){
     line(q,red,zz-.001,[x+a,y+.028],[x+a+b*.6,y+l],.0067);
     if(quality!=="low")line(q,lit(gloss,.86),zz-.0019,[x+a-.003,y+.041],[x+a+b*.54,y+l-.012],.0016);
   }
   for(const [dx,dy,h] of [[.044,-.039,.13],[-.011,-.032,.105],[.087,.031,.19],[.009,-.158,.065]]){
     const a=x+dx,b=y+dy;
     q(lit(red,.80),[v(a-.007,b,zz),v(a+.009,b+.005,zz),v(a+.005,b-h,zz),v(a-.003,b-h+.016,zz)]);
   }
   // A shallow brass drain belongs to the cabinet, with the dry transfer
   // marks below it; the red source has no effect on the optical puzzle.
   wall(q,lit(zinc,.64),z-.036,x0+.082,x1-.074,1.175,1.241);
   wall(q,lit(zinc,1.07),z-.041,x0+.091,x1-.090,1.216,1.234);
   ground(q,lit(umber,.79),.008,x0-.025,x1+.12,z0-.27,z0+.073,"ground");
   const n=quality==="high"?33:quality==="medium"?17:5;
   for(let i=0;i<n;i++){
     const x=x0+.081+(i*49%31)*.012,y=.011,j=z0-.018-(i*17%47)*.0043,d=.006+i%4*.002;
     q(lit(red,.56+i%7*.071),[v(x-d,y,j),v(x+d*1.1,y,j),v(x+d,y,j+d*1.2),v(x-d*.82,y,j+d*.73)],"ground");
   }
   if(quality!=="low")for(let i=0;i<(quality==="high"?37:16);i++){
     const n=i*13%31,m=i*17%27,zT=z0+.039+n*.044,y=.249+m*.063;
     side(q,lit(i%3===0?moss:chalk,.81+i%4*.062),x1+.016,y,y+.025+(i%4)*.025,zT,zT+.006+i%3*.004);
   }
 }
 function bench(q,quality,g){
   const z=g.z0-.001,x=g.x0,X=g.x1;
   wall(q,dark,z,x+.070,X-.067,.063,.730);
   for(const f of [x+.024,X-.144]){
     wall(q,lit(umber,1.18),z-.001,f,f+.118,.020,.829);
     wall(q,lit(umber,1.59),z-.002,f+.012,f+.019,.035,.779);
     for(const y of [.26,.73])nail(q,z-.003,f+.072,y);
   }
   for(const y of [.103,.435,.699])wall(q,lit(umber,1.22),z-.003,x+.065,X-.060,y,y+.038);
   for(let i=0;i<(quality==="high"?27:quality==="medium"?13:4);i++){
     const y=.105+(i*47%193)*.0031,p=x+.102+(i*29%97)*.014;
     wall(q,lit(umber,i%4===0?.61:1.48),z-.005,p,Math.min(X-.084,p+.027+.092*(i%5)),y,y+.004);
   }
   for(const [dx,r,n] of [[.24,.17,.073],[.37,.15,.058],[.526,.134,.093]]){
     const k=x+dx,j=g.z0+.13,l=.865;
     q(chalk,[v(k,l,j),v(k+.15,l+.006,j-.027),v(k+.19,l+.009,j+r),v(k+.017,l,j+r+n)]);
     ground(q,lit(umber,1.21),l+.009,k+.032,k+.123,j+.032,j+.036);
   }
 }
 function trunk(q,quality,g){
   const z=g.z0-.005,x=g.x0,x1=g.x1,H=g.height;
   for(const y of [.095,.242,.397,.557,.710,.847]){
     wall(q,lit(umber,.58),z,x+.013,x1-.017,y,y+.013);
     wall(q,lit(umber,1.42),z-.002,x+.015,x1-.022,y+.019,y+.024);
   }
   for(const u of [x+.053,x1-.082]){
     wall(q,lit(teal,.70),z-.004,u,u+.031,.022,H-.006);
     for(const y of [.14,.28,.71,.84])nail(q,z-.007,u+.017,y);
   }
   q(zinc,[v(x+.302,.494,z-.009),v(x+.369,.494,z-.009),v(x+.371,.544,z-.009),v(x+.298,.544,z-.009)]);
   wall(q,dark,z-.013,x+.32,x+.349,.509,.523);
   if(quality!=="low")for(let i=0;i<13;i++){
     const k=x+.09+(i*11%37)*.014,y=.087+(i*19%33)*.024;
     wall(q,lit(umber,i%2?.68:1.53),z-.003,k,Math.min(k+.08,x1-.058),y,y+.004);
   }
 }
 function staticDressing(g,q,quality){
   traces(q,g[0],quality);bench(q,quality,g[2]);trunk(q,quality,g[1]);
 }
 function hanging(t,q){
   const x=-1.625,top=2.035,z=-.263,fold=t.s.rag,
    base=1.258+.619*fold,amplitude=.011+fold*.008;
   // Fold rises vertically onto the existing bar. Each hem segment
   // remains attached to a fixed top, including mid-motion reversals.
   for(let i=0;i<5;i++){
     const a=x+i*.084,b=a+.084;
     const hem=k=>base+(k%2?.035:0)+(k===3?.025:0);
     const offset=k=>Math.sin(k*2.34)*amplitude;
     q(lit(i===1||i===3?red:cloth,.86+i*.09),
       [v(a,hem(i),z+offset(i)),v(b,hem(i+1),z+offset(i+1)),
        v(b,top,z-.007),v(a,top,z-.007)]);
   }
   wall(q,lit(zinc,.94),z-.017,x-.014,x+.439,top-.008,top+.025);
 }
 return Object.freeze({staticDressing,hanging});
})();

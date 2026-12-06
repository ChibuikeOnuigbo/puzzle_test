/* Real room surfaces; the echo is a depth-tested stippled sprite, not a UI overlay. */
"use strict";
const BorrowedMinuteNativeArt=((B,W)=>{
 const palette={ground:[.36,.306,.271],wall:[.42,.385,.34],ash:[.22,.20,.218],trim:[.28,.255,.235],copper:[.48,.366,.26]};
 const brass=[.62,.46,.31],wood=[.40,.29,.228],steel=[.31,.318,.29],black=[.21,.20,.188],
   wax=[.79,.67,.49],mint=[.50,.65,.60],amber=[.78,.62,.39];
 const scaled=(color,k)=>color.map(v=>v*k);
 function detail(s,quad){
   const q=Settings.get("quality"),fine=q!=="low",high=q==="high",slit=W.slit;
   function box(c,x,y,z,X,Y,Z){
     const v=(i,j,k)=>[i?X:x,j?Y:y,k?Z:z];
     for(const [ink,verts] of [[1.17,[[0,1,0],[1,1,0],[1,1,1],[0,1,1]]],[.84,[[0,0,0],[1,0,0],[1,1,0],[0,1,0]]],
       [.94,[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]],[.76,[[0,0,0],[0,0,1],[0,1,1],[0,1,0]]],
       [.67,[[1,0,0],[1,0,1],[1,1,1],[1,1,0]]],[.63,[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]]])
       quad(scaled(c,ink),...verts.map(p=>v(...p)));
   }
   const tile=(c,x,z,X,Z,y=.006)=>quad(c,[x,y,z],[X,y,z],[X,y,Z],[x,y,Z]);
   for(let x=-3.39,i=0;x<3.34;x+=.62,i++)for(let z=-.86,j=0;z<4.62;z+=.51,j++){
     const m=.79+((i*11+j*23)%17)/88;
     tile(scaled(palette.ground,m),x,z,Math.min(3.40,x+.595),Math.min(4.64,z+.487));
   }
   for(const side of [-1,1]){
     const x=side*2.25;
     tile(black,x-.15,-.14,x+.15,3.28,.01);
     tile(brass,x-.025,-.11,x+.025,3.21,.013);
   }
   tile(black,-2.38,-.145,2.38,.146,.009);
   tile(brass,-2.35,-.014,2.35,.014,.017);
   for(const [i,b] of W.walls.entries()){
     if(i===0){
       // The lower case remains solid beneath a real grated sight slot.
       // Its holes belong to the geometry, not a sprite forced over iron.
       box(steel,b.x0,0,b.z0,b.x1,b.h,slit.near);
       box(steel,b.x0,0,slit.near,b.x1,slit.bottom,b.z1);
       box(steel,b.x0,slit.top,slit.near,b.x1,b.h,b.z1);
       box(steel,b.x0,slit.bottom,slit.far,b.x1,slit.top,b.z1);
       for(const z of slit.bars)box(black,-.466,slit.bottom,z,.466,slit.top,z+slit.width);
       for(const x of [-.474,.474])for(let k=0;k<5;k++){
         const z=.22+k*.36<slit.bottom?slit.far:slit.near-.006;
         quad(scaled(steel,1.10),[x,.22+k*.36,.6],[x,.22+k*.36,z],[x,.255+k*.36,z],[x,.255+k*.36,.6]);
       }
       box(brass,-.50,2.287,.55,.50,2.355,2.69);
       box(black,-.39,.77,.527,.39,1.98,.548);
       if(high)for(let j=0;j<8;j++)box(scaled(steel,.86+j%2*.22),-.35+j*.09,.84,.517,-.309+j*.09,1.93,.524);
     }else box(wood,b.x0,0,b.z0,b.x1,b.h,b.z1);
     if(i===1)box(steel,-.59,1.247,.077,.59,1.367,.158);
     if(i===2)for(const y of [.31,.79,1.023])box(steel,-3.338,y,1.026,-2.907,y+.043,1.625);
   }
   for(const f of W.fittings(s)){
     const x=f.x,z=f.z,y=f.y;
     if(["record","play","reset"].includes(f.name)){
       const c=f.name==="record"?(s.phase==="recording"?[.88,.38,.24]:[.60,.30,.25]):
           f.name==="play"?(s.phase==="playing"?mint:amber):brass;
       box(black,x-.105,y-.081,z+.002,x+.105,y+.081,z+.014);
       box(c,x-.048,y-.047,z-.024,x+.048,y+.047,z-.006);
     }
     if(f.name==="takefoil"&&!s.saved.foil){
       box(black,x-.055,y-.208,z-.129,x+.029,y+.150,z+.131);
       box(wax,x+.030,y-.162,z-.108,x+.049,y+.118,z+.100);
       if(fine)for(const j of [-.08,-.04,.02,.06])box(brass,x+.050,y+j,z-.09,x+.055,y+j+.012,z+.087);
     }
     if(f.name==="seal"){
       box(brass,x-.012,y,z-.016,x+.012,2.77,z+.016);
       box(wood,x-.106,y-.045,z-.052,x+.106,y+.045,z+.031);
       box(brass,x-.069,y+.046,z-.044,x+.069,y+.057,z+.027);
     }
   }
   for(const name of ["left","right"]){
     const p=B.node(name),echo=name===s.e.echo;
     const down=echo?s.echoDown||s.phase==="recording"&&Math.hypot(s.p.x-p.x,s.p.z-p.z)<.228:s.liveDown;
     const y=down?.020:.044,ink=down?(echo?mint:amber):brass,x=p.x,z=p.z;
     box(black,x-.36,.005,z-.36,x+.36,.080,z+.36);
     box(steel,x-.295,.019,z-.295,x+.295,y+.026,z+.295);
     for(const j of [-1,1]){
       tile(ink,x-.262,z+j*.253,x+.262,z+j*.253+.022,y+.030);
       tile(ink,x+j*.25,z-.23,x+j*.25+.022,z+.25,y+.030);
     }
     if(echo)for(let j=0;j<7;j++){const k=j*.058;
       tile(ink,x-.217+k,z+.034*Math.sin(j*Math.PI/3),x-.181+k,z+.034*Math.sin(j*Math.PI/3)+.026,y+.031);
     }else for(const j of [-.08,.08])tile(ink,x+j,z-.105,x+j+.030,z+.115,y+.031);
   }
   const closed=!s.open;
   box(brass,-.59,1.03,4.405,.59,1.063,4.478);
   box(brass,-.59,1.56,4.405,.59,1.605,4.478);
   box(brass,-.59,1.036,4.405,-.542,1.605,4.479);
   box(brass,.542,1.036,4.405,.59,1.605,4.479);
   if(closed)box(steel,-.51,1.07,4.398,.51,1.53,4.424);
   else{
     box(black,-.51,1.07,4.399,.51,1.53,4.426);
     box(steel,-.515,1.495,4.376,.515,1.53,4.420);
     if(!s.saved.filed){
       box(wax,-.20,1.111,4.371,.21,1.421,4.395);
       if(fine)for(let j=0;j<4;j++)box(brass,-.14,1.16+j*.052,4.368,.12-j*.014,1.179+j*.052,4.371);
     }
   }
   for(const x of [-1.74,1.74]){
     box(black,x-.015,2.55,1.592,x+.015,2.91,1.622);
     box(brass,x-.155,2.52,1.48,x+.155,2.615,1.745);
     box(wax,x-.086,2.485,1.555,x+.086,2.534,1.667);
   }
   for(const x of [-3.081,-2.056])box(wood,x-.058,0,-.931,x+.058,2.28,-.801);
   box(wood,-3.14,2.24,-.932,-1.99,2.37,-.78);
   tile(brass,-3.098,-.922,-2.035,-.864,.024);
   if(fine){
     for(let i=0;i<(high?54:23);i++){
       const x=-3.24+((i*71)%331)*.0185,z=.18+((i*27)%217)*.0185;
       tile(i%7===0?[.46,.34,.26]:[.29,.252,.231],x,z,x+.03+i%5*.028,z+.009+i%4*.008,.0077);
     }
   }
 }
 const frames=[];
 function sprite(i){
   if(frames[i])return frames[i];
   const c=document.createElement("canvas");c.width=56;c.height=90;
   const ctx=c.getContext("2d"),beat=i%3,shift=beat===0?0:beat===1?5:-5;
   const pol=(f,P)=>{ctx.fillStyle=f;ctx.beginPath();P.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();};
   pol("#638d86",[[16,56],[36,55],[42-shift,88],[32-shift,88],[26,70],[19+shift,87],[9+shift,87]]);
   pol("#79a29a",[[16,22],[38,22],[46,55],[40,63],[35,44],[32,64],[18,66],[12,47],[11,60],[5,58]]);
   pol("#b5c4a6",[[20,7],[30,6],[37,13],[35,22],[28,29],[20,25],[17,16]]);
   pol("#5d847e",[[15,13],[19,4],[31,3],[40,10],[38,14],[29,13]]);
   pol("#aed1b7",[[19,33],[32,31],[35,36],[21,38]]);pol("#9ebd9f",[[18,44],[34,46],[33,62],[20,64]]);
   ctx.clearRect(19,16,5,2);ctx.clearRect(29,16,5,2);
   for(let y=7;y<85;y+=3)for(let x=9+(y*7)%5;x<50;x+=5)if((x*11+y*7)%13<8)ctx.clearRect(x,y,2,1);
   frames[i]=c;return c;
 }
 const world={
   layout:W.layout,floor:W.floor,decorate:detail,palette,sky:[.049,.041,.046],noBellFixtures:true,panels:{},
   signature:s=>[s.e.echo,s.phase,s.echoDown,s.liveDown,
     s.phase==="recording"&&Math.hypot(s.p.x-B.node(s.e.echo).x,s.p.z-B.node(s.e.echo).z)<.228,
     s.saved.foil,s.open,s.saved.filed].join("/"),sprite,angle:(_v,a)=>a.stride,spriteSize:[.48,1.72],
   practicals:[-1.74,1.74].map(x=>DreamPracticalLight.config({x,y:2.54,z:1.62,zone:[Math.min(x-1.69,0),Math.max(x+1.69,0),-.43,4.56],level:.68,phase:x}))
 };
 return {world};
})(BorrowedMinute,BorrowedMinuteWalk);

/* Original theater usher pixel rig. The gameplay supplies one facing and
 * accumulated stride; nothing here advances an already frozen animation. */
"use strict";
const DressingUsherArt=(H=>{
 const clamp=x=>Math.min(255,Math.max(0,Math.round(x)));
 const paint=(c,k=1)=>"rgb("+c.map(x=>clamp(x*k)).join(" ")+")";
 const coat=[102,67,61],rust=[98,36,33],cloth=[80,57,62],metal=[155,119,82],
   cream=[195,163,117],dark=[35,25,31],leather=[76,49,38];
 const floor=108,mod=(x,n)=>((x%n)+n)%n;
 function design(n){
   const id=mod(Math.trunc(Number(n))||0,32),f=H.pose(id),s=f.side;
   const x=28+Math.round(s*6),profile=1-Math.abs(s)*.28;
   const footA=19+f.step*2,footB=36-f.step*2;
   return {id,dir:f.direction,phase:f.phase,x,profile,side:s,front:f.look>.18,face:f.look>-.04,
     footA,footB,floor,hem:f.settle};
 }
 const cache=new Map();
 function render(id,tier=Settings.get("quality")){
   const k=(tier==="high"?2:tier==="medium"?1.4:1);
   const o=design(id),key=tier+":"+o.id;
   if(cache.has(key))return cache.get(key);
   const c=document.createElement("canvas");c.width=Math.round(56*k);c.height=Math.round(112*k);
   const g=c.getContext("2d");g.scale(c.width/56,c.height/112);
   const {x,profile,side,front,face,footA:a,footB:b,hem:h}=o;
   const high=tier==="high",detail=tier!=="low";
   const F=(dx,y)=>[x+dx*profile,y];
   function poly(col,points){
     g.fillStyle=col;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();
   }
   const fill=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
   function leg(from,to,k){
     poly(paint(dark,k),[[from-5,70],[from+5,72],[to+4,floor-8],[to+7,floor-4],[to+6,floor-1],[to-6,floor-1],[to-5,floor-8]]);
     poly(paint(cloth,k*.94),[[from-3,70],[from+5,71],[to+3,floor-8],[to-4,floor-8]]);
     poly(paint(leather,k),[[to-4,floor-8],[to+3,floor-8],[to+7,floor-4],[to+5,floor-1],[to-5,floor-1]]);
     if(detail)fill(paint(metal,k*.69),to-3,floor-7,6,1);
   }
   const leftFar=side<-.26;
   leg(leftFar?21:34,leftFar?a:b,.75);leg(leftFar?34:21,leftFar?b:a,1.04);
   const shoulder=(col,b,end,rows)=>{
     const x0=x+b*profile,y=rows+d;
     poly(col,[[x0,35],[x0+b*.26,45],[end,y-8],[end+b*.17,y+2],[end-b*.02,y+5],[x0-b*.31,58]]);
   };
   const d=h;
   const armL=9+o.phase%3-(leftFar?1:0),armR=47-o.phase%3+(!leftFar?1:0);
   shoulder(paint(coat,.59),leftFar?-12:12,leftFar?armL:armR,leftFar?72:71);
   const body=[F(-12,31+h),F(-8,27+h),F(9,29+h),F(15,39),F(13,53),F(17,83+h),
     F(8,80+h),F(0,85+h),F(-10,83+h),F(-16,77+h),F(-12,53+h),F(-15,42+h)];
   poly(paint(dark,.95),body.map(([u,y])=>[u+(u>x?.6:-.6),y]));
   const grad=g.createLinearGradient(x-18,39,x+17,43);
   grad.addColorStop(0,paint(coat,.56));grad.addColorStop(.24,paint(coat,1.14));
   grad.addColorStop(.57,paint(coat,.98));grad.addColorStop(1,paint(coat,.54));
   poly(grad,body);
   poly(paint(cloth,.73),[F(-11,67),F(-8,39),F(-7,32),F(-5,76),F(-10,81)]);
   poly(paint(coat,.52),[F(7,35),F(12,45),F(12,61),F(16,81),F(8,80)]);
   if(front){
     poly(paint(dark,.98),[F(-7,31),F(5,30),F(5,46),F(-2,62),F(-6,48)]);
     poly(paint(metal,1.05),[F(-8,31),F(-3,35),F(-2,45),F(-8,38)]);
     poly(paint(leather,.95),[F(5,31),F(9,35),F(5,44),F(3,41)]);
     fill(paint(metal,1.06),x-2,44,5,4);
     poly(paint(rust,1.11),[F(3,38),F(7,44),F(11,60),F(5,58),F(2,51)]);
     if(detail)for(let y=52;y<70;y+=4)fill(paint(metal,.66),x-1,y,1.8,1);
   }else{
     poly(paint(coat,.53),[F(-.8,32),F(.8,32),F(2,71),F(1,81),F(-1,78)]);
     if(detail)for(let j=0;j<4;j++)fill(paint(cream,.74-j*.05),x-7+j*1.7,50+j*4,9-j,1.0);
   }
   if(detail){
     g.save();g.beginPath();body.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();
     for(let j=0;j<(high?208:83);j++){
       const u=x-17+j*43%34,y=35+j*53%49;
       fill(j%5?"rgba(45,26,33,.22)":"rgba(204,142,111,.21)",u,y,j%7?1:2,.86);
     }
     g.restore();
   }
   shoulder(paint(coat,1.03),leftFar?12:-12,leftFar?armR:armL,leftFar?71:72);
   const hand=(p,y,k)=>{
     poly(paint(cream,k),[[p-2,y-4],[p+3,y-3],[p+4,y+2],[p+2,y+5],[p-2,y+1]]);
     if(detail)fill(paint(rust,k*1.09),p+.4,y+1,2.5,3);
   };
   hand(armL+(leftFar?0:-1),75,.58+(leftFar?0:.21));hand(armR+1,75,.60+(leftFar?.21:0));
   poly(paint(dark,.96),[F(-11,14),F(-8,5),F(6,4),F(10,9),F(13,21),F(10,32),
     F(1,36),F(-9,32),F(-13,23)]);
   poly(paint(cloth,.83),[F(-10,13),F(-7,6),F(6,5),F(10,11),F(10,27),F(4,33),F(-7,29),F(-11,21)]);
   // A real asymmetric copper mask: never paint the front eye on a back-facing pose.
   if(face){
     const rim=[F(-7,14),F(1,11),F(8,14),F(8,21),F(4,29),F(0,30),F(-6,26),F(-9,20)];
     poly(paint(metal,.63),rim);
     poly(paint(cream,front?1.03:.76),[F(-6,14),F(1,13),F(7,15),F(7,20),F(4,27),F(0,28),F(-5,25),F(-8,20)]);
     poly(paint(metal,.83),[F(-6,15),F(-4,14),F(-3,22),F(-2,26),F(-6,24)]);
     const slit=x+Math.round(side*2.5);
     fill(paint(dark,.81),slit-4,18,front?9:5,2.0);
     if(detail)fill(paint(cream,1.24),slit+.5,18.4,1.4,1.2);
     poly(paint(dark,.79),[F(1,24),F(6,23),F(5,27),F(2,29)]);
     poly(paint(rust,.98),[F(3,27),F(6,26),F(5,33),F(2,36),F(1,31)]);
     if(high){
       fill(paint(cream,1.14),x-4,14.9,4.5,.6);
       fill(paint(rust,1.38),x+2,28.7,1.5,2.6);
       fill(paint(metal,.88),x-7,22,1.2,1.1);
     }
   }else{
     poly(paint(cloth,.64),[F(-8,21),F(-4,13),F(1,9),F(4,12),F(4,27),F(-1,32)]);
     if(detail)fill(paint(metal,.71),x-1.1,14,1.45,14);
   }
   fill(paint(metal,1.02),x-7,34,13,1.4);
   if(detail)fill(paint(cream,.83),x+1,34,3,2.2);
   cache.set(key,c);return c;
 }
 return Object.freeze({design,render});
})(typeof module==="object"&&module.exports?require("../src/engine/HemKeeperFrames"):HemKeeperFrames);
if(typeof module==="object"&&module.exports)module.exports=DressingUsherArt;

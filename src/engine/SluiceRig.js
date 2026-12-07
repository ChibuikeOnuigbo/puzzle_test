/* New perspective illustrations of the existing fictional scorpion.
 * Feet are grounded throughout the plant phase, and even the reduced
 * graphics atlas is derived from the same joint positions. */
"use strict";
const SluiceRig=(()=>{
const v=(x,y,z)=>({x,y,z}),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),
 fraction=n=>n-Math.floor(n),dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z);
const hips=[.30,.195,.08,-.068],walkScale=.70,tread=.28;
function frame(distance,turn,still=false){
 const phase=still?0:fraction(Math.max(0,distance)/.75),heading=(turn&7)*Math.PI/4;
 const Y=.42+(still?0:Math.sin(phase*Math.PI*2)*.022),brood=[];
 for(const side of [-1,1])for(let j=0;j<4;j++){
  const phase0=still?0:fraction(phase+(j%2===0?(side>0?.5:0):side>0?0:.5)),
   far=phase0>.63,g=far?(phase0-.63)/.37:phase0/.63,
   spread=1+j*.07,d=still?0:(far?g-.52:.48-g)*tread*walkScale;
  const hip=v(side*(.24+j*.021),Y-.09,hips[j]);
  const knee=v(side*(.52+j*.06),Y-.058+(far?.052*Math.sin(g*Math.PI):0),hips[j]+d*.70-.045*side);
  const knuckle=v(side*(.67*spread),.10+(far?.10*Math.sin(g*Math.PI):0),hips[j]+d-.077);
  const toe=v(side*(.73*spread),far?.125*Math.sin(g*Math.PI):0,hips[j]+d-.11);
  brood.push({hip,knee,knuckle,toe,planted:!far,side,j});
 }
 const curl=still?0:Math.sin(phase*Math.PI*2+.41)*.043;
 const tail=[v(0,Y,-.44),v(.05,Y+.13,-.61),v(.107,Y+.35,-.70),v(.124,Y+.55,-.62),
  v(.108+curl,Y+.69,-.42),v(.09+curl,Y+.65,-.21),v(.09+curl,Y+.53,-.12)];
 const claws=[-1,1].map(side=>{
  const sway=still?0:Math.sin(phase*Math.PI*2+side*1.33),bend=.047*sway, x=.51+.032*sway;
  const base=v(side*.23,Y-.06,.44),elbow=v(side*.36,Y-.22,.65),hand=v(side*x,.20+bend,.87);
  const tip1=v(side*(x+.16),.17+bend,.99),tip2=v(side*(x-.027+sway*.018),.14+bend*.84,1.112);
  const tip3=v(side*(x+.065),.19+bend*.86,1.018);
  return {base,elbow,hand,tip1,tip2,tip3,side};
 });
 return {Y,heading,tail,brood,claws,phase};
}
function sprite(distance,turn,quality="high",still=false){
 const o=frame(distance,turn,still),h=o.heading,co=Math.cos(h),si=Math.sin(h),
   Z=p=>p.z*co-p.x*si,t=p=>[60+49*(p.x*co+p.z*si),83-p.y*57+Z(p)*8.2];
 const fmt=x=>Number(x.toFixed(2)),xy=p=>t(p).map(fmt).join(" ");
 const line=(a,b,c,w)=>'<path d="M'+xy(a)+'L'+xy(b)+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>';
 const poly=(p,color)=>'<path d="M'+p.map(xy).join("L")+'Z" fill="'+color+'"/>';
 const q=(x,y,z,rx,ry,paint)=>{const [a,b]=t(v(x,y,z));return '<ellipse cx="'+fmt(a)+'" cy="'+fmt(b)+'" rx="'+rx+'" ry="'+ry+'" fill="'+paint+'"/>';};
 const ink={black:"#1b1e1b",dark:"#343225",shell:"#6a5841",skin:"#70634b",light:"#a88c64",
  bronze:"#86714e",ember:"#5b302a",trace:"#803b34",mist:"#969073",wet:"#b59464",fold:"#433529"};
 const layers=[];function add(z,s){layers.push([z,s]);}
 for(const l of o.brood){
  const gray=l.side*Math.sin(h)>.04;
  let strokes="";
  for(const [j,[a,b]] of [[l.hip,l.knee],[l.knee,l.knuckle],[l.knuckle,l.toe]].entries()){
   const w=[6.7,5.4,3.2][j];
   strokes+=line(a,b,ink.black,w+1.8)+line(a,b,gray?ink.shell:ink.dark,w);
   if(quality!=="low")strokes+=line(v(a.x,a.y+.029,a.z),v(b.x,b.y+.020,b.z),gray?ink.mist:ink.skin,w*.20);
  }
  add(Z(l.knee),strokes);
 }
 for(const a of o.claws){
  const at=v(a.hand.x,.16+(a.hand.y-.20),.88),b=v(a.side*.42,a.hand.y+.08,.77);
  let inked=line(a.base,a.elbow,ink.black,8)+line(a.base,a.elbow,ink.fold,6)+line(a.elbow,a.hand,ink.shell,8.6)+
    poly([b,a.hand,a.tip1,a.tip3,a.tip2,at],ink.black)+
    poly([b,v(a.hand.x,a.hand.y+.043,.86),a.tip1,a.tip3,a.tip2,at],ink.bronze)+
    poly([a.hand,a.tip1,a.tip3,at],ink.ember);
  if(quality!=="low")inked+=line(b,v(a.tip1.x,a.tip1.y+.02,a.tip1.z-.035),ink.wet,1.2)+line(a.tip3,a.tip2,ink.trace,1);
  add(Z(a.hand),inked);
 }
 const body=[[0,o.Y-.012,-.30,25.9,14.7],[0,o.Y+.037,-.141,28.3,17.1],[0,o.Y+.082,.04,25.3,13.4],
  [0,o.Y+.058,.236,20.5,12.0],[0,o.Y+.032,.397,16.2,10.2],[0,o.Y-.025,.535,13.5,8.2]];
 const round=.69+Math.abs(co)*.31;
 for(let j=0;j<body.length;j++){
  const [x,y,z,rx,ry]=body[j],r=fmt(rx*round);
  let plate=q(x,y-.026,z,r+1.2,ry+1.5,ink.black)+q(x,y,z,r,ry,j%2===0?ink.shell:ink.skin)+
    q(x-.035*si,y+.04,z-.042,r*.71,ry*.50,j%2?ink.bronze:ink.light);
  if(quality!=="low"){
   for(let i=0;i<5;i++)plate+=q(x+((i*7%11)-5)*.052,y+.035+(i%3)*.025,z+.08-i*.034,.98+i*.08,.67,i%2?ink.dark:ink.wet);
  }
  add(Z(v(x,y,z)),plate);
 }
 for(let j=1;j<o.tail.length;j++){
  const a=o.tail[j-1],b=o.tail[j],wide=12.4-j*1.27;
  // Ink each segment in depth order, with a ridge on the same shell.
  let streak=line(a,b,ink.black,wide+2)+line(a,b,j%2?ink.skin:ink.dark,wide);
  if(quality!=="low")streak+=line(v(a.x,a.y+.04,a.z),v(b.x,b.y+.03,b.z),ink.light,wide*.22);
  if(j===o.tail.length-1){
   const end=v(b.x-.026,b.y-.095,b.z+.077);
   streak+=poly([a,v(b.x+.045,b.y,b.z),end,b],ink.ember)+
     line(b,end,ink.trace,1.14);
  }
  add(Z(v((a.x+b.x)/2,0,(a.z+b.z)/2))+.03,streak);
 }
 if(co>.18)add(.63,q(-.11,o.Y-.011,.581,2.1,1.28,"#c9a068")+q(.11,o.Y-.011,.581,2.1,1.28,"#c9a068")+
   line(v(-.10,o.Y-.083,.582),v(.083,o.Y-.084,.612),ink.trace,2.55));
 layers.sort((a,b)=>a[0]-b[0]);
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 96">'+layers.map(([,x])=>x).join("")+'</svg>';
}
return {frame,sprite,dist};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=SluiceRig;

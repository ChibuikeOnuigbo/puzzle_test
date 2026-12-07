/* Fictional original sprite; proportions of the slow, uneven step were
 * informed by the owner's hand-authored Forge gait. */
"use strict";
const UsherPose=(()=>{
const once=(x,t)=>x+t-Math.floor(x+t),P=(x,y,z=0)=>({x,y,z}),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),turn=Math.PI*2;
const stride=.45,slow=.50;
function pose(meters,dir=0,motion=true){
 const u=Number.isFinite(meters)?Math.max(0,meters):0,a=((Math.round(dir)%8)+8)%8*Math.PI/4,front=Math.cos(a),side=Math.sin(a);
 // Control around the distance traveled rather than wall time. One
 // stiff leg deliberately contacts early and never stops late.
 const phase=motion?once(u/(1.47*slow),0):0;
 const feet=[0,1].map(j=>{
   const x=once(phase,j*.5),stiff=j===1,flight=stiff?.30:.43;
   const flightStart=1-flight;
   if(!motion)return {x:0,y:0,planted:true};
   if(x<flightStart)return {x:stride*(.48-x/flightStart),y:0,planted:true};
   const d=(x-flightStart)/flight,h=Math.sin(Math.PI*d),base=-(.52-d)*stride;
   return {x:base,y:h*(stiff?.38:1.50),planted:false};
 });
 const coat=.8*side+(motion?Math.sin(phase*turn+.31)*.58:0);
 const up=motion?Math.pow(Math.sin(phase*turn),2)*.66:0;
 return {front,side,phase,feet,up,coat,dir:a};
}
function svg(meters,dir,quality="high",motion=true){
 const x=pose(meters,dir,motion),col={coat:"#292122",indigo:"#3d3a3b",dust:"#675247",edge:"#807265",bone:"#a1927a",shade:"#60534b",
  seam:"#b3a187",red:"#78392f",blood:"#48231e",brass:"#84694e",neck:"#201d1a"};
 const X=35+x.side*7.4,Y=33-x.up,F=x.front,side=x.side;
 const pt=(a,b)=>[X+a,b].map(v=>v.toFixed(2)).join(" ");
 const p=(paint,d)=>'<path fill="'+paint+'" d="'+d+'"/>';
 const fill=(paint,q)=>'<polygon fill="'+paint+'" points="'+q.map(v=>v.map(n=>n.toFixed(2)).join(",")).join(" ")+'"/>';
 const tone=v=>v>.05;
 const near=[];
 for(const [j,t] of x.feet.entries()){
  const out=(j===0?-1:1),h=side*(j===0?3.9:1.0),w=Y+30.7,yp=91-t.y,
  dx=out*(7.0*Math.abs(F)+2.1)+side*t.x*7.9;
  near.push(fill(j===0?col.coat:col.indigo,[[X+out*5.2,w],[X+out*10.2,w+.65],[X+dx-1.2,yp-1.0],[X+dx-5.2+h*.35,yp-1.8]]));
  near.push(fill("#38272a",[[X+dx-5.0,yp-3.8],[X+dx+3,yp-3.15],[X+dx+5.6+h,yp],[X+dx-5.1,yp]]));
 }
 const long=[["M"+pt(-6.3,Y+4),"Q"+pt(-16.2,Y+4),pt(-18+side*3.0,Y+6), "Q"+pt(-15,Y+21),pt(-12.2,Y+29),
          "L"+pt(-16.1+x.coat,Y+44),pt(-11.9,Y+46),pt(-4.7,Y+44),pt(.5,Y+49),pt(6.2,Y+46),
          pt(11.4,Y+45.4),pt(14.04+x.coat,Y+47),pt(12.8,Y+21),
          "Q"+pt(14.8,Y+7),pt(7.7,Y+4), "L"+pt(-6.3,Y+4), "Z"].join(" ")];
 let out='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 96">'+near.join("")+p(col.coat,long[0]);
 out+=p(col.indigo,"M"+pt(-14.8,Y+8)+"L"+pt(-3,Y+8)+" "+pt(11,Y+18)+" "+pt(10,Y+44)+" "+pt(-11,Y+44)+"Z");
 out+=p(col.dust,"M"+pt(-13,Y+10)+"L"+pt(-6,Y+5)+" "+pt(-.6,Y+13)+" "+pt(-7.1,Y+23)+"Z");
 out+=p(col.shade,"M"+pt(9.7,Y+7)+"L"+pt(4,Y+5)+" "+pt(-1.1,Y+13)+" "+pt(7.2,Y+23)+"Z");
 const swing=(motion?Math.sin(x.phase*turn)*2:0),arms=[-1,1];
 for(const j of arms){
  const xx=(j===1?15:-16.1)+side*(j===1?5:-1),yy=Y+26+j*swing;
  out+=fill(j===1?col.coat:col.indigo,[[X+xx-3,Y+8.2],[X+xx+4,Y+7.9],[X+xx+1+j,yy+4],[X+xx-3+j,yy+7]]);
  out+=fill(col.bone,[[X+xx-2.2+j,yy+4],[X+xx+1.8+j,yy+4.3],[X+xx+1.2+j,yy+7.9],[X+xx-1.6+j,yy+9.1]]);
 }
 out+=p(col.neck,"M"+pt(-4,Y-3)+"H"+(X+4).toFixed(1)+"V"+(Y+8).toFixed(1)+"H"+(X-4).toFixed(1)+"Z");
 const hy=Y-16,dx=side*3.9,mw=11.3*(.72+.28*Math.abs(F));
 out+=fill(col.shade,[[X+dx-mw,hy+2],[X+dx-mw+2,hy-9],[X+dx+mw-3,hy-10],[X+dx+mw,hy-2],[X+dx+mw-1,hy+10],[X+dx+3,hy+17],[X+dx-4,hy+14]]);
 if(F>-.43){
  out+=fill(col.bone,[[X+dx-mw+2,hy-2],[X+dx+mw-2,hy-4],[X+dx+mw-2,hy+7],[X+dx+4,hy+14],[X+dx-4,hy+13]]);
  const ex=dx+side*2.6;
  out+=p(col.neck,"M"+pt(ex-8,hy)+"l5 -1.2 1 3.2 -6.2 .8Zm11 -4.2 5 -.8 1 3.3 -6.6 1Z");
  out+=p(col.blood,"M"+pt(ex-4,hy+7)+"l6 -1.2 3.9 1.9 -1.0 3.2 -5.4 .8z");
  out+=p(col.red,"M"+pt(ex+1,hy+9)+"l1.2 1.4 -.7 5.1 -1.1 1.4 -.4-2.4z");
  if(quality!=="low")out+='<circle cx="'+(X+ex-5.3).toFixed(1)+'" cy="'+(hy+.35).toFixed(1)+'" r=".71" fill="#c7bc98"/>';
 }
 out+=p(col.neck,"M"+pt(dx-mw-2,hy-4)+"l3 -6 16.1 -1 3.2 3.2 1.9 3.9 -19.1 2.4Z");
 if(tone(F))out+=p(col.brass,"M"+pt(dx-3.1,hy-8)+"l5.7 -1 .4 2.4 -6.3 .5Z M"+pt(-7,Y+17)+"l2.9 .3 1 4-3.8 .2Z");
 if(quality!=="low")for(let k=0;k<15;k++){
   const z=Y+12+(k*13%31),v=-9+k*63%19;
   out+=p(k%4===0?col.dust:col.edge,"M"+pt(v,z)+"l"+(1+k%3)+" 1.4 -1.3 1.7 -.8-1.1Z");
 }
 return out+"</svg>";
}
return {pose,svg,stride,slow};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=UsherPose;

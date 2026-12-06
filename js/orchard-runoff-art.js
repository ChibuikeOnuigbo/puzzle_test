/* The runoff uses shared world coordinates for the reach of every plank,
 * the length of each bare saddle, and the actual position underfoot. */
"use strict";
const OrchardRunoffArt=(M=>{
 const quiet=matchMedia("(prefers-reduced-motion: reduce)");
 const W=1280,H=720,bed="#31362e";
 const f=v=>Number(v.toFixed(2));
 const mark=([x,z])=>[f(230+x*173+z*65),f(568-x*61+z*101)];
 const P=(d,fill,s="none",w=1,o=1)=>`<path d="${d}" fill="${fill}" stroke="${s}" stroke-width="${w}" opacity="${o}" stroke-linejoin="round" stroke-linecap="round"/>`;
 const E=(x,y,rx,ry,fill,o=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${o}"/>`;
 function timber(x,y,zx,zy,wide,ink,details){
   const d=Math.hypot(zx-x,zy-y);if(d<2)return "";
   const nX=wide*(y-zy)/d,nY=wide*(zx-x)/d;
   const corners=[[x+nX,y+nY],[zx+nX,zy+nY],[zx-nX,zy-nY],[x-nX,y-nY]].map(v=>v.map(f));
   return P("M"+corners.join(" L")+"Z",ink,"#332c24",2)+
      (details?P(`M${f(x+nX*.68)} ${f(y+nY*.68)}L${f(zx+nX*.68)} ${f(zy+nY*.68)}`,"none","#af9470",1.75,.69):"");
 }
 function tree(x,base,l,s,shade,grade){
   const tight=grade==="low",bend=Math.round((x*11)%21)-8;
   const root=`M-44 6q16-17 37-22Q0-85 ${bend-8}-154t-4-125l8-11q21 73 21 132Q24-91 31-18q22 6 35 20-25-6-35 4-16-10-35 0-17-7-40 0Z`;
   const left=`M${bend-7}-169q-30-11-59-48t-20-53q12 38 26 46l9-61 8 1q-9 32-4 60 22 24 38 32Z`;
   const right=`M${bend+20}-121q20-22 40-40 13-10 28-43l7-3q-9 46-36 61-13 8-23 23Z`;
   const details=tight?"":P(`M-16-9q24-82 20-114t-5-109m10 196q7-28 5-43m-30-138 13 17m38 9 29-33`,"none","#77614c",1.3,grade==="high"?.42:.24);
   const leafy=tight?"":P("M-70-241q8-24 24-18 8-15 32-12 9 15-2 22 12 13-3 23-18-1-18-8-19 4-33-7ZM38-194q8-17 25-19 7-16 18-14 11 7 11 24-10 5-17 2 4 21-24 21-10 1-13-14Z","#2c3d35","none",1,.56);
   return `<g transform="translate(${x} ${base}) scale(${s} ${l})">${P(root,shade)+P(left,shade)+P(right,shade)+details+leafy}</g>`;
 }
 function film(q){
   const calm=q==="low"||Settings.get("reducedMotion")||quiet.matches,n=q==="high"?30:q==="medium"?18:9;
   return `<g data-runoff-water-film="${q}" clip-path="url(#runoff-water-mask)" pointer-events="none">
     ${Array.from({length:n},(_,i)=>{
       const x=(i*103)%1260,y=397+(i*173)%312,r=(y-368)*.055+8+i%6;
       return `<g opacity="${i%3?.42:.65}">${calm?"":`<animateTransform attributeName="transform" type="translate" values="-5 0;4 -2;8 0;-5 0" keyTimes="0;.31;.63;1" dur="${6.3+i%7*.36}s" begin="-${i*.79}s" repeatCount="indefinite"/>`}
       ${P(`M${x} ${y}q${r*.56} -1.8 ${r} 0m${3+i%5} .2h${r*.27}`,"none",i%3?"#73857c":"#a0aba0",i%4===0?1.4:.62,.66)}</g>`;
     }).join("")}
   </g>`;
 }
 function saddle(x,y,n,e,selected){
   const cracked=e.spans.some(p=>p.bad&&p.pair.includes(n)),water=n>0;
   const w=n===0?58:24+n,hh=water?10:17;
   return `<g transform="translate(${x} ${y})" data-runoff-saddle="${n}">
    ${E(0,13,w+14,hh+6,"#15221f",.77)+P(`M-${w} 2l${w*.64} -${hh}h${w*.83}l${w*.50} ${hh*.72} -8 15h-${w*1.5}Z`,"#5b5944","#32352b",2)}
    ${P(`M-${w*.59} -2h${w*1.18}m-${w*.83} 4h${w*.43}`,"none","#9c916d",1.4,.75)}
    ${cracked?P("M-13-9l7 5-5 6 7 8 4-5","none","#413026",2,.77):""}
    ${selected?E(0,-17,5,4,"#a8a183",.85):""}
    </g>`;
 }
 function art(t,q,spots="",far=false,props=""){
   const pts=t.e.nodes.map(mark),low=q==="low",high=q==="high";
   const moisture=Array.from({length:high?54:low?13:34},(_,i)=>{
     const x=(i*97)%1240+16,y=306+i*179%391,z=(y-300)*.65;
     return P(`M${x} ${y}h${5+i%4+z*.064}`,"none",i%3?"#6f806d":"#26362f",i%3 ? .84 : 1.74,.54);
   }).join("");
   const light=`<radialGradient id="runoff-lamp"><stop stop-color="#b6c8bf" stop-opacity=".23"/><stop offset="1" stop-color="#879a9a" stop-opacity="0"/></radialGradient>`;
   const edgeSigns=t.e.spans.map(({pair,bad,id})=>{
     const [[x,y],[a,b]]=pair.map(n=>pts[n]);
     const v=.15+(id%2)*.02;
     const a0=[x+(a-x)*v,y+(b-y)*v],a1=[a+(x-a)*v,b+(y-b)*v];
     return `<g data-runoff-span="${id}" data-worn-support="${bad?"split":"solid"}">
       ${timber(x,y,...a0,5,"#a89b74",!low)+timber(a,b,...a1,5,"#a89b74",!low)}
       ${bad?P(`M${a1[0]-3} ${a1[1]-5}l-4 6 8 3-4 5`,"none","#46352f",2.3):""}
     </g>`;
   }).join("");
   const planks=t.s.on.map((id,j)=>{
     if(id===null)return "";
     const [[x,y],[a,b]]=t.e.spans[id].pair.map(n=>pts[n]);
     return `<g data-runoff-plank="${j}">${timber(x,y+6,a,b+6,8,"#252821",false)+timber(x,y,a,b,8,j?"#8c6b4d":"#8b7b5a",!low)}</g>`;
   }).join("");
   const watcher=t.s.n===0?0:Math.min(1,t.heat/3.5),x=1040-watcher*171,y=303+watcher*112+Math.sin(watcher*2.6)*21,a=.3+watcher*.64;
   const frame=watcherFrame(watcher);
   const ghost=far?"":`<g transform="translate(${x} ${y}) scale(${.58+watcher*.33})" opacity="${a}" data-runoff-watcher>
      ${E(2,70,40,7,"#121e1c",.53)}
      <g transform="translate(-52 -75)" data-runoff-gait="${frame}">${OrchardWatcherArt.svg(frame,q)}</g>
   </g>`;
   return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" data-runoff-stage>
      <defs><clipPath id="runoff-water-mask"><path d="M0 343q440-113 682-87 345-9 598-3v467H0Z"/></clipPath><linearGradient id="runoff-water" x2="5%" y2="100%"><stop stop-color="#1b302e"/><stop offset="1" stop-color="#304740"/></linearGradient>
       <linearGradient id="runoff-air" x2="6%" y2="100%"><stop stop-color="#758877" stop-opacity="0"/><stop offset=".56" stop-color="#8a9c83" stop-opacity=".23"/><stop offset="1" stop-color="#2a4639" stop-opacity="0"/></linearGradient>${light}
        ${low?"":`<pattern id="runoff-silt" width="671" height="221" patternUnits="userSpaceOnUse"><image href="art/service-interiors/wet-stone-${q}.webp" width="671" height="221" preserveAspectRatio="none"/></pattern>`}
      </defs>
      <g id="layer-back"><path d="M0 0h1280v720H0Z" fill="#202926"/>
       ${Array.from({length:high?22:low?11:16},(_,i)=>tree((i*151)%1320-25,350+(i*47)%63,
        .79+(i%6)*.105,(.61+(i%5)*.26)*(i%4===0?-1:1),i%2?"#29382e":"#24312b",q)).join("")}
       ${P("M0 343q440-113 682-87 345-9 598-3v467H0Z","url(#runoff-water)")}
       ${!low?`<g opacity=".28" style="mix-blend-mode:soft-light">${P("M0 343q440-113 682-87 345-9 598-3v467H0Z","url(#runoff-silt)")}</g>`:""}
       ${moisture}${film(q)}
       ${P("M0 399q199-31 363 4t470-37 447 6v128H0Z","url(#runoff-air)","none",1,.64)}
       ${P("M0 520q217-98 294 22l-53 68-20 110H0Z",bed,"#242e27",4)}
       ${E(297,493,282,149,"url(#runoff-lamp)")}
      </g><g id="layer-mid">
       ${pts.map(([x,y],i)=>saddle(x,y,i,t.e,t.s.n===i)).join("")}
       ${edgeSigns}${planks}
       ${(() => {
         const [x,y]=[pts[3][0]-65,pts[3][1]-25];
         return P(`M${x} ${y}l8-79 59-18-6 78Z`,"#37392f","#211f1b",4)+
           P(`M${x+5} ${y-12}l7-54m10 49 7-55m10 51 6-55m9 50 7-57`,"none","#675746",3,.73);
       })()}
       ${ghost}
       ${P("M0 336q235-25 405 29t488 2 387-30l0 161H0Z","url(#runoff-air)")}
      </g><g id="layer-front" pointer-events="none">
       ${tree(47,755,1.55,.80,"#1d2823",q)+tree(1228,726,1.8,.94,"#202b26",q)}
       ${Array.from({length:low?15:high?49:28},(_,i)=>{
         const x=i%3===0?25+i*9:1000+(i*61)%280,y=620+i*27%100,h=15+(i*31)%62;
         return P(`M${x} ${y}q${-7-i%6} -${h*.8} ${i%5-10} -${h}m${12+i%4} ${h-6} 9 -${h*.7}`,
           "none",i%2?"#383f31":"#4e5640",i%2?2.1:1.2,.9);
       }).join("")}${props}
      </g><g id="hotspots">${spots}</g></svg>`;
 }
 function props(t,slot,watching,witness=true){
   const pick=t.s.on.map((edge,i)=>{
     const id=edge===null?"board-"+i:"remove-"+i;
     const x=186+i*217,y=633,c=i?"#9c7957":"#9a8962";
     if(edge!==null&&!t.e.spans[edge].pair.includes(t.s.n))return "";
     return `<g id="v-orchard-${id}" transform="translate(${x} ${y})">
       ${E(0,6,56,14,"#202520",.55)+
       (edge===null?P("M-43-9h81l6 21h-91Z",c,"#493c2b",2.5)+P("M-37-6h68m-67 12h54","none","#c6a97b",1.5,.81):
       P("M-42 0q26-28 60-7l16 7-7 9q-37 17-65-1 11-20 30-7","none","#b5a681",4))+
       (slot===i&&edge===null?E(0,25,10,2.1,"#a68f60",.56):"")}</g>`;
   }).join("");
   return `<g id="v-orchard-rope" transform="translate(79 624)">
     ${E(-2,8,37,19,"#20231e",.86)+P("M-27 5q23-34 67-13 1 25-38 25-40 1-30-20 26-7 42 6-7 12-25 6",
       "none","#9b9071",4.5)}</g>`+pick+
     `<g id="v-orchard-watch">${P("M1119 622q35-24 70 0-35 25-70 0Z","#282e25","#9b9572",2)}${E(1154,622,10,9,watching?"#c9b777":"#504e3e")}</g>`+
     (witness&&t.s.n===5&&!t.s.filed?`<g id="v-orchard-keep" transform="translate(1110 295)">
       ${E(0,18,30,9,"#252821",.75)+P("M-22 14v-72h43v72Z","#6b715a","#303a2e",3)+P("M-13-37h25l3 16-21 10Z","#a9a487","#483f32",1.5)}
       </g>`:"");
 }
 function watcherFrame(v){
  return OrchardWatcherArt.frame(Math.PI/4,v*Math.hypot(2.30,.91),Settings.get("reducedMotion")||quiet.matches);
 }
 return Object.freeze({mark,art,props,watcherFrame});
})(OrchardRunoff);

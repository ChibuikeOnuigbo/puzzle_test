/* An inspected impression shares the same face stamps as the live cube. */
"use strict";
const CornerDepositionArt=(M=>{
 const pattern=[
  "M55 18a32 32 0 1 0 0 65 32 32 0 1 0 0-65Zm19 18L43 65",
  "M50 81V28m0 31L22 34m28 17 24-28m-24 42 28-18",
  "M24 27l52 53m0-53L24 80m22-37 10 10",
  "M22 76V51a28 28 0 0 1 56 0v25M35 74h31",
  "M26 24v25l24 25 24-25V24M50 74V26",
  "M32 27c49-12 67 59 21 51C18 72 12 42 42 41c38-1 37 21 7 23",
 ];
 const P=(d,f,s="none",k=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${k}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const R=(x,y,w,h,f,s="none",k=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${k}"/>`;
 const E=(x,y,a,b,f)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
 const fmt=x=>Number(x.toFixed(4)),pair=p=>p.map(fmt).join(" ");
 function panel([a,b,c,d],n,fill,relief=true){
   const u=n=>fmt(n/100),ax=u(b[0]-a[0]),ay=u(b[1]-a[1]),bx=u(d[0]-a[0]),by=u(d[1]-a[1]);
   return `<g data-corner-face="${n}" role="img" aria-label="${M.names[n]}">
     ${P("M"+[a,b,c,d].map(pair).join("L")+"Z",fill,"#261e19",3.6)}
     <g transform="matrix(${ax} ${ay} ${bx} ${by} ${a[0]} ${a[1]})">
       ${P("M10 13h72l8 9v61l-9 6H11Z","none","#806449",1.3)}
       ${relief?P(pattern[n],"none","#35241e",8):""}
       ${P(pattern[n],"none",relief?"#ae9b73":"#876e53",relief?5.2:3)}
     </g>
   </g>`;
 }
 function cube([front,right,_,_l,top],x,y,size,q){
   const d=.43*size,h=.33*size,a=[x,y],b=[x+size,y],c=[x+size,y+size],e=[x,y+size],f=[x+d,y-h],g=[x+size+d,y-h],j=[x+size+d,y+size-h];
   return `<g data-corner-cube>
     ${E(x+size*.66,y+size+7,size*.77,size*.12,"#261d18")}
     ${panel([b,g,j,c],right,"#675343")}
     ${panel([f,g,b,a],top,"#927a5a")}
     ${panel([a,b,c,e],front,"#77604c")}
     ${q!=="low"?P(`M${x+4} ${y+4}l${size-12} 0m-${size-20} ${size-6}h${size-19}`,"none","#bc9a6f",1.1):""}
   </g>`;
 }
 function impression({front,top,edge},x,y){
   const w=111,h=88,raised=edge==="embossed";
   return `<g data-corner-rubbing="${edge}" transform="translate(${x} ${y})">
     ${P("M-32 29l116-36 61 44 7 109H-25Z",raised?"#c1a784":"#9d8e77","#493525",4)}
     ${panel([[2,48],[w,48],[w,h+48],[2,h+48]],front,raised?"#a28b64":"#827761",raised)}
     ${panel([[26,9],[133,9],[w,48],[2,48]],top,raised?"#b7a17c":"#94866c",raised)}
     ${raised?P("M-29 135l14-3m137-1 13-4","none","#ebc88f",1.6):""}
   </g>`;
 }
 function medium(i,x,y,active=false){
   const sheet=["#807b69","#c49f62","#b1a182"][i],outline=["M-19 10q19-8 38-2v4h-38Z","M-21 7q8 9 20 5t20-2v5h-40Z","M-22 10h25l11-8 7 12H-22Z"][i];
   return `<g data-corner-stock="${M.papers[i]}" transform="translate(${x} ${y})">
     ${E(2,8,51,14,"#2f261e")}
     ${P("M-47-17l74-6 27 28-89 20Z",sheet,"#54432f",2)+P("M-43-14l54-4m-38 27h33","none","#c7b59a",1.3)}
     ${P(outline,active?"#d6c7a4":"#795d49","#432b20",1.1)}
   </g>`;
 }
 const controls=Object.freeze([
   ["yawLeft",482,536,"Rotate stamp left","M7-7l-9 7 9 7m-9-7h15"],
   ["yawRight",577,536,"Rotate stamp right","M-7-7l9 7-9 7m9-7h-15"],
   ["rollForward",677,536,"Roll stamp forward","M-8-7q22-13 19 11m-1 2-7-2m7 2 3-7"],
   ["rollBack",772,536,"Roll stamp back","M8-7q-22-13-19 11m1 2 7-2m-7 2-3-7"]
 ].map(Object.freeze));
 const stocks=Object.freeze([442,592,742]);
 const activeInk=(i,alpha)=>i%3===0?`rgba(47,24,15,${alpha})`:`rgba(178,133,83,${alpha*.65})`;
 function wear(seed,count,w,h){
   const bits=[];
   for(let i=0;i<count;i++){
     const x=(i*179+seed*53)%w,y=(i*i*63+seed*17+i*97)%h;
     bits.push(P(`M${x} ${y}l${i%7+1} ${(i%5-2)*.39}`,"none",activeInk(i,.25+(i%5)/12),i%3===0?1.7:.8));
   }
   return bits.join("");
 }
 function pressFrame(q){
   const support="M454 493v-57q2-29 40-68l29-45 46-38v-23q0-22 28-26h64v30h-45l-38 26-23 5-29 55-21 21q-9 9-9 36v84Z";
   const feet="M432 502h382l-15 26H447Z",deck="M442 442h355l43 56H413Z";
   return E(627,606,215,24,"#211816")+P("M450 505h56l-13 113-34 5Zm294 0h64l12 115-41 6Z","url(#cp-wood)","#271d16",4)+
     P("M456 514l9 96m332-92 12 92","none","#896644",2)+P("M489 582h277v13H488Z","url(#cp-wood)","#33231c",3)+
     P(deck,"url(#cp-wood)","#30231b",5)+P("M437 470h379m-387 14h397","none","#3f2e20",1.5)+
     P(feet,"url(#cp-steel)","#2a221a",4)+R(443,511,368,48,"url(#cp-wood)","#2c2018",3)+
     P("M455 518h346m-344 31h343","none","#765a3d",1.4)+P(support,"url(#cp-steel)","#221a15",5)+
     P("M464 465q-6-41 36-79l30-58 41-38","none","#8c6c4e",1.8)+
     E(481,487,9,5,"#b09264")+E(481,486,5,3,"#4b3926")+E(776,488,9,5,"#b09264")+E(776,487,5,3,"#4b3926")+
     R(612,250,103,42,"url(#cp-steel)","#291d17",4)+P("M631 281l9 5-9 4 9 5-9 4 9 5-9 4","none","#b28b5a",2.4)+
     (q==="low"?"":`<g clip-path="url(#cp-bench-surface)" transform="translate(412 444)">${wear(11,q==="high"?157:56,421,52)}</g>`);
 }
 const pressHead=()=>`<g data-corner-platen>${R(617,285,48,24,"url(#cp-steel)","#271f19",2.7)}${P("M584 306h108l13 13H573Z","url(#cp-steel)","#2b241e",3)}${P("M587 308h99","none","#a4835a",1.3)}</g>`;
 const lever=()=>`<g data-corner-lever>${P("M634 250c2-10 14-14 26-12l129-19 7 23-134 28c-19 3-37-4-28-20Z","url(#cp-steel)","#261f1a",4)}${E(651,254,12,11,"#937755")+E(651,254,7,7,"#52412e")}<g id="v_corner-press">${P("M779 218l57-11q13-2 14 7l1 15-67 15-7-8Z","url(#cp-leather)","#291d17",4)}${P("M785 223l53-12","none","#b08b61",1.5)}${P("M788 236l47-10","none","#594334",1.1)}</g></g>`;
 function lamp(q){
   return P("M650 62v92m-15-84h31","none","#8a7051",2)+P("M645 148h16v10h-16Zm-4 11h25q6 15 24 20l4 8h-80l5-8q16-7 22-20Z","url(#cp-steel)","#3b3023",3)+
      E(653,186,38,7,"#9c7852")+E(653,187,24,4,"#e2be82")+(q==="low"?"":E(653,189,91,43,"url(#corner-lamp)"));
 }
 function scene(t,q,phase,layer={door:"",hit:"",preview:false,assetRoot:"art"}){

   let props="";
   if(phase==="proof"){
     props=t.e.impressions.map((p,i)=>impression(p,i?667:413,i?255:263)).join("")+
       P("M345 442h492l27 83H326Z","#594435","#2f261e",5);
   }else if(phase==="materials"){
     props=[0,1,2].map((i)=>medium(i,423+i*215,437,t.e.sample===i)).join("")+
       P("M422 333h469v34H422Z","#7f6c51","#362c22",4)+medium(t.e.sample,652,318,true)+
       P("M401 485h520","none","#9c8055",5);
   }else{
     props=pressFrame(q)+
       P("M506 476h226l-14 18H513Z","url(#cp-steel)","#32231b",2.5)+
       (t.s.paper?medium(M.papers.indexOf(t.s.paper),675,475):"")+
       cube(t.s.faces,545,373,118,q)+pressHead()+lever()+
       (t.s.relief?`<g id="v_corner-keep" transform="translate(782 380) scale(.45)">${impression(t.e.impressions[1],0,0)}</g>`:"");
     if(!layer.preview&&!t.s.filed){
       const hardware=controls.map(([id,x,y,_,path])=>`<g id="v_corner-${id}" transform="translate(${x} ${y})">
          ${R(-34,-18,68,36,"url(#cp-steel)","#403224",2.1)+E(-25,-11,2,2,"#98805e")+E(25,11,2,2,"#98805e")+E(0,1,17,14,"#332c24")+P(path,"none","#d2b389",2.1)}
       </g>`).join("");
       const pads=stocks.map((x,i)=>`<g id="v_corner-paper-${M.papers[i]}">${medium(i,x,634,t.s.paper===M.papers[i])}</g>`).join("");
       props+=hardware+pads;
     }
   }
   const media=q==="low"?"":`<pattern id="corner-grain" width="420" height="308" patternUnits="userSpaceOnUse"><image width="420" height="308" href="${layer.assetRoot||"art"}/service-interiors/plaster-${q}.webp" preserveAspectRatio="none"/></pattern>`;
   return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-corner-room="${phase}" data-door-wall="101,88,1178,543" aria-label="The printer’s cubical stamp">

     <defs><linearGradient id="corner-wall" x2="100%" y2="100%"><stop stop-color="#504637"/><stop offset="1" stop-color="#2d2922"/></linearGradient>
       <linearGradient id="cp-wood" x2="0%" y2="100%"><stop stop-color="#8b6845"/><stop offset=".16" stop-color="#694d35"/><stop offset=".27" stop-color="#59412e"/><stop offset=".68" stop-color="#493321"/><stop offset="1" stop-color="#38271e"/></linearGradient>
       <linearGradient id="cp-steel" x2="94%" y2="100%"><stop stop-color="#847355"/><stop offset=".27" stop-color="#584a39"/><stop offset=".53" stop-color="#423930"/><stop offset="1" stop-color="#2b261f"/></linearGradient>
       <linearGradient id="cp-leather" x2="0%" y2="100%"><stop stop-color="#895e3d"/><stop offset=".5" stop-color="#4d3224"/><stop offset="1" stop-color="#39261b"/></linearGradient>
       <clipPath id="cp-bench-surface"><path d="M32-2h352l43 56H2Z"/></clipPath>
       <radialGradient id="corner-lamp"><stop stop-color="#bd8b55" stop-opacity=".39"/><stop offset="1" stop-color="#76583e" stop-opacity="0"/></radialGradient>${media}</defs>
     <g id="layer-back">${R(0,0,1280,720,"#272420")+R(101,88,1077,466,"url(#corner-wall)")}
     ${media?`<g opacity=".61" style="mix-blend-mode:soft-light">${R(101,88,1077,466,"url(#corner-grain)")}</g>`:""}
     ${P("M101 543h1078l101 177H0Z","#3b3429")+P("M91 569h1110m-1153 72h1181","none","#2a241c",4)}
     ${E(650,340,450,308,"url(#corner-lamp)")+lamp(q)}
     </g><g id="layer-mid">${layer.door||""}${props}</g><g id="hotspots">${layer.hit||""}</g>
   </svg>`;
 }
 return {scene,controls,stocks};
})(CornerDeposition);

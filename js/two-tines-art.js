/* Standalone artwork study. The rail owns the clamp and the rollers own
 * the trace. No part's decorative trim is positioned independently. */
"use strict";
const TwoTinesArt=(M=>{
 const P=(d,f,s="none",w=1,a="")=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" ${a}/>`;
 const E=(x,y,a,b,f,s="none",w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
 const rail=Object.freeze([522,551,580,609,638,667,696,725]),finish=["#858584","#a87d51","#665146"];
 const defs=q=>`<defs>
   <linearGradient id="tine-oak" x2=".48" y2="1"><stop stop-color="#a6845b"/><stop offset=".4" stop-color="#6a4b32"/><stop offset="1" stop-color="#3a2a23"/></linearGradient>
   <linearGradient id="tine-brass" x2=".1" y2="1"><stop stop-color="#5d432c"/><stop offset=".25" stop-color="#a08357"/><stop offset=".43" stop-color="#c3a880"/><stop offset=".71" stop-color="#735134"/><stop offset="1" stop-color="#3c3026"/></linearGradient>
   <linearGradient id="tine-roll" x2="0" y2="1"><stop stop-color="#a28f75"/><stop offset=".42" stop-color="#53544d"/><stop offset=".65" stop-color="#78756a"/><stop offset="1" stop-color="#302d29"/></linearGradient>
   <radialGradient id="tine-shadow"><stop stop-color="#100e0c" stop-opacity=".78"/><stop offset="1" stop-color="#100e0c" stop-opacity="0"/></radialGradient>
   ${q==="low"?"":`<pattern id="tine-wood-material" width="289" height="148" patternUnits="userSpaceOnUse"><image href="art/service-interiors/wood-${q}.webp" width="289" height="148" preserveAspectRatio="none"/></pattern>`}
   <clipPath id="tine-case-face"><path d="M370 455h568v89H370Z"/></clipPath></defs>`;
 function built(e,s,q="high"){
   const x=rail[s.slot],material=s.material===null?"#484039":finish[s.material];
   const graph=s.checked?M.measure(e,s):null;
   let trace="";
   if(graph){
    const amp=graph.picture===0?0:graph.picture===1?4:Math.min(12,2+graph.picture*1.2);
    const y=430;
    trace=Array.from({length:61},(_,i)=>(i?"L":"M")+(826+i*.70).toFixed(2)+" "+(y+Math.sin(i*.103*graph.picture)*amp).toFixed(2)).join("");
   }
   const cut=(n,i)=>Math.sin((i+1)*n)*1.83;
   const grain=q==="low"?"":'<g clip-path="url(#tine-case-face)">'+Array.from({length:q==="high"?38:18},(_,i)=>{
     const y=453+i*99/(q==="high"?38:18),amp=2+3*Math.abs(cut(2.3,i));
     const x=370+i*173%241,len=90+i*113%487;
     const d=`M${x} ${y}c${len*.28} ${amp} ${len*.36} ${-amp} ${len*.62} ${amp*.51}s${len*.27} ${-amp*.83} ${len*.38} ${amp*.22}`;
     return P(d,"none",i%3?"#1d1512":"#d4a879",i%4?.78:1.4,`opacity=".${3+i%3}"`);
   }).join("")+'</g>';
   const worn=q==="low"?"":P("M382 454H918l-9 4H390Z","#ceb18a","none",1,'opacity=".44"')
     +P("M372 470q43-16 89 2q-54-2-89 9Zm0 59q17 0 45 8l-45 4Z","#9d754d","none",1,'opacity=".31"')
     +P("M925 461l-12 56 16-6V465Z","#352319","none",1,'opacity=".59"')
     +P("M741 451h26l14 3h-76Z","#d6b080","none",1,'opacity=".33"');
   return `${defs(q)}<g data-tine-instrument="" data-tine-paper="${graph?.picture??"blank"}">`
    +E(656,644,376,32,"url(#tine-shadow)")
    +P("M365 551h38l-11 92h-25Zm529 0h36l-2 92h-28Z","url(#tine-oak)","#332820",4)
    +P("M373 581l4 49m534-49 5 49M391 616h510l3 13H389Z","url(#tine-oak)","#423229",3.2)
    +P("M335 535h628l-28 43H350Z","url(#tine-oak)","#2a211a",4.3)
    +P("M352 565h586l-18 20H362Z","#594029","#30241c",3.5)
    +P("M370 443l66-30h405l104 40H369Z","url(#tine-oak)","#433022",5)
    +P("M367 451h574v98H367Z","url(#tine-oak)","#3a2a20",4.6)
    +(q!=="low"?P("M370 455h568v89H370Z","url(#tine-wood-material)","none",1,'opacity=".61" style="mix-blend-mode:soft-light"'):"")
    +grain+worn
    +P("M369 540H938M370 544H936","none","#3a2c24",1.4)
    +P("M383 510h36m477 4h32","none","#bc9568",1.35,'opacity=".36"')
    +[396,904].map(X=>E(X,529,6.5,5.7,"#6e5438","#352a22",1.7)+P(`M${X-3} 531l6-3`,"none","#c19863",1.25)).join("")
    +P("M409 433h337l25-20H424Z","#7f7768","#3f3229",2.6)
    +P("M424 425h322","none","#b99465",2.2)
    +rail.map((y,i)=>P(`M${y} 420v11`,"none",i===s.slot?"#d3aa72":"#433b33",i===s.slot?3:1.8)).join("")
    +P("M401 340h42v96h-42Z","url(#tine-brass)","#312821",4)
    +P("M430 351q22-7 40 3h290v11H471q-16 10-41 6Z",material,"#312c26",3.4)
    +P("M430 389q18-4 42 3h275v10H469q-21 10-39 5Z",material,"#352e24",3.2)
    +P("M468 358h285m-280 39h266","none","#262523",1.7,'opacity=".64"')
    +P("M470 355h282m-280 39h263","none",s.material===null?"#6d6457":"#c3ae91",1.7,'opacity=".68"')
    +`<g data-tine-clamp="${s.slot}" transform="translate(${x} 0)">`
    +P("M-22 428h46v10h-46Z","url(#tine-brass)","#403020",2.8)
    +P("M-11 356h23v74h-24Z","url(#tine-brass)","#433225",3)
    +P("M-5 333h10v26h-10Z","#66513b","#342921",2)
    +E(0,333,17,6,"#b6a078","#584534",2.6)
    +P("M-4 364v51","none","#c2a678",1.7)+"</g>"
    +P("M793 352h79v159h-79Z","#665447","#281e19",4)
    +P("M810 365h51v128h-51Z","#c0a782","#6a573e",2.8)
    +P("M796 365h78v18h-78Zm0 112h78v17h-78Z","url(#tine-roll)","#382d25",3)
    +[805,868].map(z=>E(z,376,5,7,"#2b2926","#927a59",1.4)+E(z,486,5,7,"#2b2926","#927a59",1.4)).join("")
    +P("M818 388v83m9-83v83m9-83v83m9-83v83m9-83v83","none","#735c44",.65,'opacity=".36"')
    +P("M813 467h46","none","#704826",1.1,'opacity=".37"')
    +(trace?P(trace,"none","#4b3b2c",1.8,'stroke-linecap="round"'):"")
    +P("M885 473h41v35h-41Z","url(#tine-brass)","#4c3a2b",2.6)
    +E(904,490,15,13,"#4a3d32","#917657",2.9)
    +P(`M904 489l${[0,8,0,-8][s.phase]} ${[-8,0,8,0][s.phase]}`,"none","#e5c49a",2)
    +"</g>";
 }
 return Object.freeze({rail,built});
})(TwoTines);

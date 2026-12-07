"use strict";
const ReceiverImpressionArt=(M=>{
 const P=(d,f,s="none",v=1,extra="")=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${v}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
 const R=(x,y,w,h,f,s="none",v=1,extra="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${v}" ${extra}/>`;
 const E=(x,y,a,b,f,s="none",v=1)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${s}" stroke-width="${v}"/>`;
 const text=(x,y,t,size,c)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" text-anchor="middle" font-family="Georgia, serif">${t}</text>`;
 const oak="url(#rip-table)",pane="url(#rip-glass)",brass="url(#rip-iron)";
 function stamp(w,i,t){
   const leaf=w.surface==="leaf",found=i===t.s.mark,light=t.s.raked,ink=leaf?(light?"#875951":"#646452"):"#535c4f";
   return `<g data-rip-mounted="${w.surface}" data-rip-stamp="${i}" transform="translate(${w.x} ${w.y})">`+
    P("M-20-15h40v29h-40Z","none",ink,1.8)+P(w.cut,"none",ink,2.5)+P("M-12 10h24","none",ink,1.3)+
    (light&&leaf?P("M-20-15h40v29","none","#bdc5a7",1,'opacity=".70"'):"")+
    (found?E(0,0,28,20,"none","#d1ae75",1.75):"")+"</g>";
 }
 function scene(t,q){
   const leaf=M.marks.find(w=>w.surface==="leaf");
   const defs=`<defs>
    <linearGradient id="rip-table" x2="24%" y2="100%"><stop stop-color="#635646"/><stop offset="1" stop-color="#41372d"/></linearGradient>
    <linearGradient id="rip-iron" x2="10%" y2="92%"><stop stop-color="#a29173"/><stop offset=".65" stop-color="#6b654e"/><stop offset="1" stop-color="#50493e"/></linearGradient>
    <linearGradient id="rip-paper" x2="38%" y2="100%"><stop stop-color="#c1b191"/><stop offset="1" stop-color="#a28f6b"/></linearGradient>
    <linearGradient id="rip-glass" x2="68%" y2="100%"><stop stop-color="#a8c7bb" stop-opacity=".49"/><stop offset=".62" stop-color="#768e82" stop-opacity=".23"/><stop offset="1" stop-color="#8faeaa" stop-opacity=".40"/></linearGradient>
    <linearGradient id="rip-lamp" x2="15%" y2="85%"><stop stop-color="#ead0a3" stop-opacity=".59"/><stop offset="1" stop-color="#b6c094" stop-opacity="0"/></linearGradient>
    ${q==="low"?"":`<pattern id="rip-grain" width="301" height="174" patternUnits="userSpaceOnUse"><image href="art/service-interiors/wood-${q}.webp" width="301" height="174" preserveAspectRatio="none"/></pattern>`}
    </defs>`;
   return `<svg viewBox="0 0 660 304" role="img" aria-label="${t.s.raised?"The paper holds four stamps. The test impression rises with the glass.":"The inspection glass holds all five marks together."}">${defs}
    ${R(0,0,660,304,"#322f27")+R(18,19,624,268,oak,"#241f1b",4)+
      (q==="low"?"":R(20,22,620,264,"url(#rip-grain)","none",1,'opacity=".52" style="mix-blend-mode:soft-light"'))+
      P("M25 35h610m-609 242h607","none","#a18862",1.2)+
      E(327,263,260,19,"#2b2721")+
      P("M91 142h469l35 111H60Z",brass,"#322b23",3)+
      P("M105 155h444l34 87H77Z","url(#rip-paper)","#897456",2)+
      P("M114 163h414m-410 9h298m-292 58 420-2","none","#846f53",1)+
      text(343,182,"VACANCY REPORTS · 14 NOV",14,"#5c4936")}
    <g data-rip-paper>${M.marks.slice(1).map((v,i)=>stamp(v,i+1,t)).join("")}</g>
    ${t.s.raked?P("M569 91l-467 49 11 108 459-129Z","url(#rip-lamp)","none",1,"data-rip-rake"):""}
    <g data-rip-glass>
      ${P("M102 150h449l35 89H68Z",pane,"#a5b6a4",2,'data-rip-leaf')+
        P("M109 158h211l-119 73H79Z","#c5d7be","none",1,'opacity=".125"')+
        P("M82 231h493m-37-73 29 73","none","#c2d2bf",1.2,'opacity=".55"')+
        stamp(leaf,0,t)+
        R(294,223,76,22,brass,"#524835",2,'rx="5" data-rip-handle')+
        R(308,229,47,7,"#363a33","#958665",1,'rx="3"')}
    </g>
    ${[123,530].map(x=>R(x-7,143,16,14,brass,"#382f25",1.4,"data-rip-fixed-hinge")+P(`M${x-3} 151l9-3`,"none","#bdab80",1.1)).join("")+
      E(565,119,37,12,"#2b2921")+P("M567 120v-27l-12-13m-10 3 13-8 10 9-16 12Z",brass,"#4a3c2c",2)+
      P("M548 90l12-7","none",t.s.raked?"#ebd2a4":"#746f58",3)+
      P("M557 121h28l8 13h-45Z",brass,"#574a38",1.4)+
      E(575,125,6,4,t.s.raked?"#d5ac6e":"#776448")+
      R(519,251,96,29,brass,"#4d4132",2,'rx="5"')+text(567,270,"FILE",14,"#342d24")}
    </svg>`;
 }
 function setup({art,controls,respond,finish}){
   const t=M.session(State.flag(M.key)),q=Settings.get("quality");
   const still=()=>Settings.get("reducedMotion")||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
   art.hidden=true;controls.innerHTML=`<div class="receiver-impression" role="group" aria-label="Hinged receiver inspection plate">
      <div data-rip-scene></div>
      <button type="button" data-glass data-rip-tool="glass"></button>
      <button type="button" data-rip-tool="rake" aria-label="Toggle raking lamp"></button>
      ${M.marks.map((m,i)=>`<button type="button" data-rip-tag="${i}" hidden></button>`).join("")}
      <button type="button" data-log-plate aria-label="File the two impressions"></button>
    </div>`;
   const board=controls.querySelector(".receiver-impression"),drawn=board.querySelector("[data-rip-scene]");
   const set=(el,x,y)=>{el.style.left=(x/6.6)+"%";el.style.top=(y/3.04)+"%";};
   const save=()=>State.setFlag(M.key,t.s);
   let raf=0,last=0;
   function view(){
     const a=M.angle(t),f=M.factor(a),glass=drawn.querySelector("[data-rip-glass]"),handle=board.querySelector("[data-glass]");
     glass.setAttribute("transform",`matrix(1 0 0 ${f.toFixed(5)} 0 ${(M.pivot*(1-f)).toFixed(5)})`);
     set(handle,331,M.project(234,a));
     board.dataset.ripAngle=a.toFixed(5);board.dataset.ripMark=t.s.mark??"";
     board.dataset.ripBusy=String(!!t.motion);
     handle.setAttribute("aria-label",t.s.raised?"Lower the inspection glass":"Lift the inspection glass");
     handle.setAttribute("aria-pressed",String(t.s.raised));
     board.querySelector('[data-rip-tool="rake"]').setAttribute("aria-pressed",String(t.s.raked));
     for(const [i,m]of M.marks.entries()){
       const b=board.querySelector(`[data-rip-tag="${i}"]`);
       b.hidden=!t.s.raised||!!t.motion;
       set(b,m.x,m.surface==="leaf"?M.project(m.y,a):m.y);
       b.setAttribute("aria-label",`Mark ${m.name.toLowerCase()}`);
       b.setAttribute("aria-pressed",String(t.s.mark===i));
     }
   }
   function redraw(){drawn.innerHTML=scene(t,q);view();}
   function tick(now){
     raf=0;if(!board.isConnected||!t.motion)return;
     if(!document.hidden&&M.tick(t,last?(now-last)/1000:0)){save();redraw();return;}
     last=document.hidden?0:now;view();raf=requestAnimationFrame(tick);
   }
   const notes={raise:"Lift the glass to separate the marks.",light:"Turn on the lamp beside the glass.",paper:"That mark stays on the paper.","tag-first":"Mark the impression you want to set aside."};
   board.addEventListener("click",e=>{
     const b=e.target.closest("button");if(!b||!board.contains(b))return;
     const action=b.dataset.ripTool||(b.hasAttribute("data-rip-tag")?"tag":"file");
     const result=M.act(t,action,Number(b.dataset.ripTag));
     if(result==="hinge"){
       AudioM.woodCatch();last=0;view();
       if(still()){while(t.motion)M.tick(t,.09);save();redraw();}
       else if(!raf)raf=requestAnimationFrame(tick);
     }else if(result==="file"){AudioM.woodCatch();finish();}
     else if(result==="tag"||result==="rake"){AudioM.woodCatch();save();redraw();}
     else if(notes[result])respond(notes[result],true);
   });
   set(board.querySelector('[data-rip-tool="rake"]'),573,107);set(board.querySelector("[data-log-plate]"),567,265);
   redraw();
 }
 return {setup};
})(ReceiverImpression);

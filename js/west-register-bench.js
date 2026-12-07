"use strict";
const WestRegisterArt=(F=>{
  const ids="ABCDE";
  const R=(x,y,w,h,f,s="none",sw=1,m="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${sw}" ${m}/>`;
  const P=(d,f,s="none",sw=1,m="")=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${m}/>`;
  const E=(x,y,a,b,f)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
  const text=(x,y,t,size,c,m="")=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" text-anchor="middle" font-family="Georgia, serif" ${m}>${t}</text>`;
  function art(list,s,q){
    let cards="";
    for(const [i,v]of list.entries()){
      const x=58+i*112,y=47;
      cards+=R(x-4,y+7,114,118,"#2a2820","#8f7e58",1.1)+
        P(`M${x+1} ${y+15}h104m-104 99h104`,"none","#6d634b",1.4);
      if(s.test!==v.strip)cards+=E(x+51,y+104,48,12,"#211e1c")+
        P(`M${x+7} ${y+7}h88l6 8v86l-45 5-49-5Z`,"url(#wb-paper)","#786241",1.6)+
        P(`M${x+13} ${y+37}h79m-79 31h79m-72 24h57`,"none","#8f7955",1)+
        text(x+54,y+30,v.strip,21,"#392c25")+text(x+54,y+60,v.reading,29,"#3d3529")+
        text(x+54,y+86,(v.rate>0?"+":"−")+Math.abs(v.rate),24,"#735344");
      else cards+=P(`M${x+29} ${y+52}h46v29h-46Z`,"none","#8d8060",1.6,'stroke-dasharray="4 2"')+
        text(x+52,y+74,v.strip,18,"#9b8969");
    }
    const receipt=list.find(v=>v.strip===s.test);
    const binder=P("M72 185h269l-9 94H63Z","url(#wb-hide)","#221f1b",3)+
      P("M79 193h245v77H72Zm-2 58h247","none","#a68b61",1.3)+
      P("M80 266h247M66 277h264","none","#393125",1.3)+
      text(193,210,"FIELD SLEEVE",19,"#d0ba90")+
      P("M162 256h70l6 23h-81Z","url(#wb-iron)","#56412c",2)+
      text(197,273,"BIND",15,"#302a1e");
    const drawer=P("M362 188h118v86H362Z","url(#wb-iron)","#332a24",3)+
      R(368,199,106,57,"#302c25","#a28b61",1.2)+
      text(421,269,"TEST",14,"#d2b991")+
      (receipt?P("M373 211l92-12 5 45-91 10Z","url(#wb-paper)","#826e48",1.4)+
        text(421,232,receipt.strip+" · "+receipt.reading,23,"#49342a",'transform="rotate(-7 421 232)"'):
        E(421,225,19,6,"#1c211e"));
    const dial=E(566,231,65,49,"#222621")+E(566,225,58,44,"url(#wb-iron)")+
      E(566,225,46,35,"#443b2c")+P("M525 228h82","none","#aa946e",1.2)+
      P("M558 184l8 12 8-12Z","#be9d65")+
      text(566,242,`8:${s.dial}`,31,"#e9d6a6");
    return `<svg viewBox="0 0 660 298" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
     <defs><linearGradient id="wb-paper" x2="19%" y2="100%"><stop stop-color="#d2bd92"/><stop offset="1" stop-color="#a68d68"/></linearGradient>
     <linearGradient id="wb-iron" x2="25%" y2="100%"><stop stop-color="#a19575"/><stop offset="1" stop-color="#655742"/></linearGradient>
     <linearGradient id="wb-hide" x2="3%" y2="100%"><stop stop-color="#776955"/><stop offset="1" stop-color="#4e4135"/></linearGradient>
     <linearGradient id="wb-oak" x2="7%" y2="100%"><stop stop-color="#6e5740"/><stop offset="1" stop-color="#41362b"/></linearGradient></defs>
     ${R(0,0,660,298,"#302720")+R(18,16,624,273,"url(#wb-oak)","#211f19",4)+
       (q==="low"?"":`<image href="art/service-interiors/wood-${q}.webp" x="20" y="19" width="620" height="268" preserveAspectRatio="none" opacity=".48" style="mix-blend-mode:soft-light"/>`)+
       P("M23 25h613m-610 151h604m-607 105h614","none","#907754",1.3)+cards+binder+drawer+dial+
       Array.from({length:receipt?4:0},(_,i)=>P(`M${100+i*54} 221h43l6 27h-43Z`,"url(#wb-paper)","#776346",1.4)).join("")}
     </svg>`;
  }
  function setup({art:old,controls,respond,finish}){
    const list=F.strips(State.get().counts.code),s=F.restore(State.flag(F.key));
    old.hidden=true;
    controls.innerHTML=`<div class="west-sleeve" role="group" aria-label="West Register binding press">
      <div class="west-sleeve-art" aria-hidden="true"></div>
      ${Array.from(ids,(id,i)=>`<button type="button" class="west-sleeve-hit" style="--west-index:${i}" data-west-tab="${id}"></button>`).join("")}
      <button type="button" class="west-sleeve-dial" data-west-dial></button>
      <button type="button" class="west-sleeve-press" data-log-register aria-label="Bind the sleeve"></button>
    </div>`;
    const board=controls.querySelector(".west-sleeve"),image=board.querySelector(".west-sleeve-art");
    const dial=board.querySelector("[data-west-dial]"),bind=board.querySelector("[data-log-register]");
    function draw(){
      image.innerHTML=art(list,s,Settings.get("quality"));
      for(const v of list){
        const el=board.querySelector(`[data-west-tab="${v.strip}"]`),moved=s.test===v.strip;
        el.setAttribute("aria-pressed",String(moved));
        el.setAttribute("aria-label",`Strip ${v.strip}, ${v.reading} PM, clock ${Math.abs(v.rate)} minute${Math.abs(v.rate)===1?"":"s"} ${v.rate>0?"fast":"slow"}. ${moved?"Lift from test tray":"Move to test tray"}.`);
      }
      dial.setAttribute("aria-label",`Advance the time wheel, currently 8:${s.dial} PM`);
      const description=s.test?`Bind the sleeve with strip ${s.test} in the test tray, wheel at 8:${s.dial}.`:"Bind the sleeve, test tray empty.";
      bind.setAttribute("aria-label",description);
      board.dataset.westSelection=s.test??"";
      board.dataset.westMinute=String(s.dial);
    }
    board.addEventListener("click",e=>{
      const target=e.target.closest("button");
      if(!target||!board.contains(target))return;
      if(target.hasAttribute("data-log-register")){
        const result=F.check(s,list,State.flag("vacancyRegister"));
        if(result==="file") {AudioM.woodCatch();finish();return;}
        respond({wall:"Check the register on the wall first.",empty:"The test tray is empty.",late:"That strip was made before the cutoff.",time:"The wheel still disagrees with the corrected time."}[result],true);
        return;
      }
      if(!F.act(s,target.dataset.westTab||"dial"))return;
      State.setFlag(F.key,s);AudioM.woodCatch();draw();
    });
    draw();
  }
  return {setup};
})(WestRegisterBench);

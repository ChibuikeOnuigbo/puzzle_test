/* The receipt is an optional story route for new Full Survey games. Old cable-linked saves keep their original release. */
const WashReceipt=(()=>{
  const pantry="stockpantry", wash="stockwash", kitchen="kitchen", rooms=[pantry,wash];
  const here=()=>State.get().room, inRoom=id=>here()===id;
  const get=key=>State.flag("wash-receipt-"+key);
  const set=(key,value=true)=>State.setFlag("wash-receipt-"+key,value);
  const owns=id=>rooms.includes(id);
  const required=()=>State.flag("washReceiptRequired")===true&&State.flag("fullSurvey")===true;
  const enabled=()=>required()||(State.flag("washReceiptOptional")===true&&State.flag("fullSurvey")===true);
  const available=()=>enabled()&&!State.flag("falseKitchen");
  const pending=()=>available()&&!get("filed")&&(!required()||!State.flag("lockboxOpen"));
  const active=()=>available()&&owns(here());
  const canVisit=()=>available()&&(pending()||get("filed")===true);
  const linked=(a,b)=>available()&&((a===pantry&&b===kitchen)||(a===kitchen&&b===pantry&&canVisit())||
    (a===pantry&&b===wash)||(a===wash&&b===pantry));
  const travel=to=>{if(linked(here(),to))Rooms.goto(to);};
  const redraw=()=>{Rooms.render();Game.refreshHUD();};
  const labels=["Red ring","Amber fork","Blue crescent","Green square"];
  const colors=["#b35b5e","#c08846","#587d9b","#618875"];
  const corners=["Top left","Top right","Bottom right","Bottom left"];
  const shapes=["M9 0a9 9 0 1 1-18 0 9 9 0 1 1 18 0","M0 11V-1m0 0-9-8m9 8 9-8","M6-11Q-17 0 6 11-4 1 6-11Z","M-8-8H8V8H-8Z"];
  const glyph=(i,x,y)=>`<path d="${shapes[i]}" transform="translate(${x} ${y})" fill="none" stroke="${colors[i]}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  const ring=[0,1,2,3], flip=[1,0,3,2], wrapping=n=>((n%4)+4)%4;
  function edition(value=State.get().counts.code){
    const n=Math.max(0,Math.trunc(Number(value))||0);
    const pool=ring.slice(), sheet=[];
    let p=n%24;
    for(let size=4;size>0;size--){sheet.push(pool.splice(p%size,1)[0]);p=Math.floor(p/size);}
    return {sheet,notch:Math.floor(n/24)%4,dock:Math.floor(n/7)%4, reverse:Math.floor(n/13)%2===1};
  }
  function display(edition,back,rotate) {
    const face=back?flip:ring, place=new Array(4);
    face.forEach((src,dst)=>{place[wrapping(dst+rotate)]=back?edition.sheet[src]:wrapping(edition.sheet[src]+1);});
    return {place,clip:wrapping(face.indexOf(edition.notch)+rotate)};
  }
  function directionOrder(ed,place) {
    return ring.map(i=>place[wrapping(ed.dock+(ed.reverse?-i:i))]);
  }
  function correct(ed,back,rotate,pick) {
    const plate=display(ed,back,rotate);
    return back&&plate.clip===ed.dock&&directionOrder(ed,plate.place).every((seal,i)=>seal===pick[i]);
  }
  const story="Mara’s slip records four deliveries. The house stamped a fifth into the enamel sink. The original receipt has no fifth delivery.";
  const hints=[
    "Find the copper clip in the Cold Pantry and the wet carbon in the Washhouse.",
    "The carrier reads the pressed back, not the ink face. Match its clipped corner to the cradle's catch.",
    "Start at the catch and follow the drain arrow around the mounted receipt. Enter the four seals in that order.",
    "If the copied bell rings, close the pantry muffler. Tools and evidence stay with you.",
  ];
  function objective(){
    if(!pending()||(!owns(here())&&!(required()&&inRoom(kitchen))))return null;
    if(get("jam"))return "Close the muffler in the Cold Pantry";
    return "Recover Mara’s original stock receipt";
  }
  const journal=()=>get("filed")?'<section class="investigation-journal"><h3>The Washhouse Receipt</h3><p>'+story+(required()?" The receipt also released the Study key.":"")+'</p></section>':"";
  function panel(title,bodyHTML,buttons=[]){
    Dialogue.clear();
    const guide=Game.puzzleGuide({title:"The Washhouse Receipt",hints});
    return Popups.open({title,bodyHTML,className:"work-panel",...guide,buttons:[...guide.buttons,...buttons]});
  }
  function lockbox(){
    if(!required()||State.flag("lockboxOpen"))return false;
    if(!available()) Dialogue.say("The copied kitchen has no receipt cable. The original box is fed from the Cold Pantry.");
    else panel("THE STEEL LOCKBOX","<p>A cable runs from the release to the Cold Pantry. The direct dial has been blanked off.</p>");
    return true;
  }
  function take(key,at){
    if(!active()||!pending()||!inRoom(at)||get(key))return;
    set(key);AudioM.pickup();redraw();
    Dialogue.say(key==="clip"?"Copper clip. One corner has been cut away.":"The carbon is damp. The ink on the front hasn’t pressed through.");
  }
  function readCradle(){
    if(!active()||!inRoom(wash))return;
    set("cradle");
    const ed=edition();
    panel("THE DRAIN CRADLE",`<div class="work-illustration wash-cradle-art">${WashStockFixtures.cradle(ed.dock,ed.reverse,"Catch: "+corners[ed.dock])}</div>
       <details><summary>Read the fixture</summary><p>Catch: ${corners[ed.dock]}. Seat the clipped corner there, then follow the drain ${ed.reverse?"counterclockwise":"clockwise"}.</p></details>`);
  }
  function readInstruction(){
    if(!active()||!inRoom(pantry))return;
    set("rule");
    panel("THE STOCK LEDGER","<p>Mara kept the pressed back. A copy has ink but never leaves a ridge. The cut corner tells you which way it sits in the cradle.</p>");
  }
  function muffler(){
    if(!active()||!inRoom(pantry)||!get("jam"))return;
    panel("THE PANTRY MUFFLER","<p>The duplicate bell is striking the far wall. Close its felt cover before seating the receipt again.</p>",
      [{label:"Close the muffler",cls:"primary",onClick(){
        if(!inRoom(pantry)||!get("jam"))return;
        set("jam",false);AudioM.woodCatch();redraw();
      }}]);
  }
  function tray(){
    if(!active()||!inRoom(wash)||!pending()||get("jam"))return;
    if(!get("clip")||!get("paper"))return Dialogue.say("The carrier needs its copper clip and the wet carbon.");
    if(!get("fit"))return panel("THE WET RECEIPT","<p>The clip keeps the carbon square while you turn it.</p>",
      [{label:"Clip the wet carbon into its carrier",cls:"primary",onClick(){
        if(inRoom(wash)&&pending()){set("fit");AudioM.woodCatch();redraw();}
      }}]);
    if(!get("rule")||!get("cradle"))return Dialogue.say("Compare the stock ledger and the drain cradle.");
    const ed=edition(), old=get("view"), state=old&&Number.isInteger(old.rotate)?{back:!!old.back,rotate:wrapping(old.rotate)}:{back:false,rotate:0};
    let pick=[];
    const content=document.createElement("div");content.className="wash-board";
    content.innerHTML=`<p class="puzzle-glance">Use the catch and drain to orient the receipt.</p><div data-stock-art class="work-illustration"></div>
      <div class="work-options"><button type="button" class="btn small" data-stock-flip aria-pressed="false">Turn over</button>
        <button type="button" class="btn small" data-stock-rotate>Turn a quarter</button></div>
      <details><summary>Read the mounted receipt</summary><p data-stock-read></p></details>
      <div class="work-options wash-seals" role="group" aria-label="Choose seals in feed order">${labels.map((name,i)=>`<button type="button" class="btn small" data-stock-seal="${i}" aria-label="${name}" title="${name}"><svg viewBox="-14 -14 28 28" aria-hidden="true">${glyph(i,0,0)}</svg></button>`).join("")}
        <button type="button" class="btn small" data-stock-undo>Undo</button></div>
      <div data-stock-stamps class="puzzle-stamp-rail" aria-hidden="true"></div>
      <output data-stock-pick class="puzzle-voice" aria-live="polite" aria-label="Seal order"></output>
      <button type="button" class="btn small primary" data-stock-test>Feed the original</button><p role="status"></p>`;
    const art=content.querySelector("[data-stock-art]"), status=content.querySelector("[role=status]");
    const paint=()=>{
      const plate=display(ed,state.back,state.rotate);
      art.innerHTML=WashStockFixtures.inspection(plate,state.back,ed.dock,
        `${state.back?"Pressed back":"Ink face"}. Clip ${corners[plate.clip]}.`);
      content.querySelector("[data-stock-read]").textContent=`${state.back?"Pressed back":"Ink face"}; clip ${corners[plate.clip]}. ${plate.place.map((seal,i)=>corners[i]+": "+labels[seal]).join("; ")}.`;
      content.querySelector("[data-stock-flip]").setAttribute("aria-pressed",String(state.back));
      content.querySelector("[data-stock-pick]").textContent=pick.map(i=>labels[i]).join(" → ");
      content.querySelector("[data-stock-stamps]").innerHTML=Array.from({length:4},(_,i)=>`<span class="puzzle-stamp-cell">${pick[i]===undefined?"":`<svg viewBox="-14 -14 28 28">${glyph(pick[i],0,0)}</svg>`}</span>`).join("");
      content.querySelector("[data-stock-undo]").disabled=pick.length===0;
    };
    paint();
    const handle=Popups.open({title:"THE WASHHOUSE CARRIER",bodyEl:content,className:"work-panel quiet-puzzle",...Game.puzzleGuide({title:"The Washhouse Receipt",hints})});
    content.addEventListener("click",e=>{
      const b=e.target.closest("button");
      if(!b||!pending()||!inRoom(wash)||get("jam"))return;
      if("stockFlip" in b.dataset||"stockRotate" in b.dataset){
        if("stockFlip" in b.dataset)state.back=!state.back;
        else state.rotate=wrapping(state.rotate+1);
        pick=[];set("view",state);paint();status.textContent="";return;
      }
      if("stockUndo" in b.dataset){pick.pop();paint();status.textContent="";return;}
      if("stockSeal" in b.dataset){
        const n=Number(b.dataset.stockSeal);
        if(!pick.includes(n)&&pick.length<4)pick.push(n);
        paint();status.textContent="";return;
      }
      if(!("stockTest" in b.dataset))return;
      if(pick.length!==4){status.textContent="Choose all four seals.";return;}
      Popups.close(handle);
      if(!correct(ed,state.back,state.rotate,pick)){
        set("jam");AudioM.dread();redraw();Dialogue.say("The second bell answers. Close the pantry muffler, then try again.");return;
      }
      set("filed");
      if(required()){
        State.setFlag("lockboxOpen");
        State.setCheckpoint("The Washhouse Receipt cleared the original stock record. The Study key is in the open Kitchen box.");
      }
      AudioM.discover();redraw();
      Dialogue.say(required()?"The cable lifts. The Study key is back in the Kitchen box.":"Four deliveries on Mara’s slip. The house invented the fifth.");
    });
  }
  // This hand valve runs for one press; room removal cancels the visual
  // without leaving a running property, loop, or puzzle flag behind.
  function rinse(){
    if(!active()||!inRoom(wash)||Rooms.transitioning()||Popups.count())return;
    const bench=document.querySelector("#scene-holder > svg #layer-mid > [data-service-washbench]");
    if(!bench||bench.hasAttribute("data-wash-running"))return;
    bench.setAttribute("data-wash-running","");
    AudioM.tapSqueak();
    const motion=Settings.get("quality")!=="low"&&!Settings.get("reducedMotion")&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    bench.toggleAttribute("data-wash-static",!motion);
    if(motion)for(const event of bench.querySelectorAll("[data-wash-ballistic]"))event.beginElement?.();
    window.setTimeout(()=>{if(bench.isConnected&&bench.hasAttribute("data-wash-running"))AudioM.dripPlink();},
      Math.round(WashRinseFlow.arrival*1000));
    if(!get("rinse-seen")){
      set("rinse-seen");
      RoomFeedback.show("The water runs rusty, then clear.");
    }
    window.setTimeout(()=>{bench.removeAttribute("data-wash-running");bench.removeAttribute("data-wash-static");},WashRinseFlow.totalMs);
  }
  const pantryActions={"stock-kitchen":()=>travel(kitchen),"stock-wash":()=>travel(wash),
    "stock-clip":()=>take("clip",pantry),"stock-ledger":readInstruction,"stock-muffler":muffler};
  const washActions={"stock-pantry":()=>travel(pantry),"stock-paper":()=>take("paper",wash),
    "stock-cradle":readCradle,"stock-carrier":tray,"stock-rinse":rinse,"stock-rag":()=>ServiceTraces.finish("wash")};
  return {enabled,required,pending,available,canVisit,owns,active,linked,objective,journal,hints,get,edition,display,correct,glyph,
    enter:()=>{if(inRoom(kitchen)&&canVisit())travel(pantry);},lockbox,pantryActions,washActions};
})();

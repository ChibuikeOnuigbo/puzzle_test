/* Fresh Full Survey: the Study key stays in the Kitchen box; its source puzzle uses a real transfer receipt. */
const WashReceipt=(()=>{
  const pantry="stockpantry", wash="stockwash", kitchen="kitchen", rooms=[pantry,wash];
  const here=()=>State.get().room, inRoom=id=>here()===id;
  const get=key=>State.flag("wash-receipt-"+key);
  const set=(key,value=true)=>State.setFlag("wash-receipt-"+key,value);
  const owns=id=>rooms.includes(id);
  const enabled=()=>State.flag("washReceiptRequired")===true&&State.flag("fullSurvey")===true;
  const available=()=>enabled()&&!State.flag("falseKitchen");
  const pending=()=>available()&&!State.flag("lockboxOpen");
  const active=()=>available()&&owns(here());
  const linked=(a,b)=>available()&&((a===pantry&&b===kitchen)||(a===kitchen&&b===pantry&&pending())||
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
  const story="Mara's slip records four deliveries. The inspection copy printed a fifth onto the sink instead of the receipt. The key slid back into the box with the original stock record.";
  const hints=[
    "Find the copper clip in the Cold Pantry and the wet carbon in the Washhouse.",
    "The carrier reads the pressed back, not the ink face. Match its clipped corner to the cradle's catch.",
    "Start at the catch and follow the drain arrow around the mounted receipt. Enter the four seals in that order.",
    "If the copied bell rings, close the pantry muffler. Tools and evidence stay with you.",
  ];
  function objective(){
    if(!pending()||(!owns(here())&&!inRoom(kitchen)))return null;
    if(get("jam"))return "Close the muffler in the Cold Pantry";
    return "Recover Mara’s stock receipt behind the Kitchen box";
  }
  const journal=()=>get("filed")?'<section class="investigation-journal"><h3>The Washhouse Receipt</h3><p>'+story+'</p></section>':"";
  function panel(title,bodyHTML,buttons=[]){
    Dialogue.clear();
    const guide=Game.puzzleGuide({title:"The Washhouse Receipt",hints});
    return Popups.open({title,bodyHTML,className:"work-panel",...guide,buttons:[...guide.buttons,...buttons]});
  }
  function lockbox(){
    if(!enabled()||State.flag("lockboxOpen"))return false;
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
    const ed=edition(), pos=[[60,37],[184,37],[184,110],[60,110]], [x,y]=pos[ed.dock];
    panel("THE DRAIN CRADLE",`<p>Seat the clipped corner at the catch. Start there and follow the drain arrow: ${ed.reverse?"counterclockwise":"clockwise"}.</p>
      <div class="work-illustration"><svg role="img" aria-label="Catch: ${corners[ed.dock]}" viewBox="0 0 244 145" data-stock-cradle="${ed.dock}" data-stock-reverse="${Number(ed.reverse)}">
       <path d="M14 13h216v119H14Z" fill="#ad9675" stroke="#625445" stroke-width="6"/>
       ${pos.map(([a,b])=>`<rect x="${a-10}" y="${b-10}" width="20" height="20" fill="#625447"/>`).join("")}
       <path d="M${x-9} ${y-8}l18 17h-18Z" fill="#dbc093"/>
       <path d="${ed.reverse?"M149 74a27 27 0 1 0-9 19m3-14-3 15 15-2":"M95 74a27 27 0 1 1 9 19m-3-14 3 15-15-2"}" stroke="#4d3b33" stroke-width="4" fill="none"/></svg></div>
       <details><summary>Read the fixture</summary><p>Catch: ${corners[ed.dock]}.</p></details>`);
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
    content.innerHTML=`<div data-stock-art class="work-illustration"></div>
      <div class="work-options"><button type="button" class="btn small" data-stock-flip aria-pressed="false">Turn over</button>
        <button type="button" class="btn small" data-stock-rotate>Turn a quarter</button></div>
      <details><summary>Read the mounted receipt</summary><p data-stock-read></p></details>
      <div class="work-options wash-seals" role="group" aria-label="Choose seals in feed order">${labels.map((name,i)=>`<button type="button" class="btn small" data-stock-seal="${i}" aria-label="${name}"><svg viewBox="-14 -14 28 28" aria-hidden="true">${glyph(i,0,0)}</svg><span>${name}</span></button>`).join("")}
        <button type="button" class="btn small" data-stock-undo>Undo</button></div>
      <output data-stock-pick aria-live="polite" aria-label="Seal order"></output>
      <button type="button" class="btn small primary" data-stock-test>Feed the original</button><p role="status"></p>`;
    const art=content.querySelector("[data-stock-art]"), status=content.querySelector("[role=status]");
    const paint=()=>{
      const plate=display(ed,state.back,state.rotate), pos=[[64,37],[179,37],[179,107],[64,107]],[x,y]=pos[plate.clip];
      art.innerHTML=`<svg role="img" aria-label="${state.back?"Pressed back":"Ink face"}. Clip ${corners[plate.clip]}." viewBox="0 0 244 144" data-stock-clip="${plate.clip}" data-stock-mounted="${plate.place.join("")}" data-stock-back="${Number(state.back)}">
        <path d="M10 9h224v126H10Z" fill="#aa906f" stroke="#695744" stroke-width="5"/>
        ${pos.map(([a,b],i)=>`<rect x="${a-23}" y="${b-19}" width="46" height="38" rx="2" fill="${state.back?"#393339":"#533f42"}"/>${glyph(plate.place[i],a,b)}`).join("")}
        <path d="M${x-23} ${y-19}l17 0-17 14Z" fill="#ddbd82"/><path d="M${pos[ed.dock][0]-28} ${pos[ed.dock][1]-23}h12v5h-12Z" fill="#252229"/></svg>`;
      content.querySelector("[data-stock-read]").textContent=`${state.back?"Pressed back":"Ink face"}; clip ${corners[plate.clip]}. ${plate.place.map((seal,i)=>corners[i]+": "+labels[seal]).join("; ")}.`;
      content.querySelector("[data-stock-flip]").setAttribute("aria-pressed",String(state.back));
      content.querySelector("[data-stock-pick]").textContent=pick.map(i=>labels[i]).join(" → ");
      content.querySelector("[data-stock-undo]").disabled=pick.length===0;
    };
    paint();
    const handle=Popups.open({title:"THE WASHHOUSE CARRIER",bodyEl:content,className:"work-panel",...Game.puzzleGuide({title:"The Washhouse Receipt",hints})});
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
      set("filed");State.setFlag("lockboxOpen");
      State.setCheckpoint("The Washhouse Receipt cleared the original stock record. The Study key is in the open Kitchen box.");
      AudioM.discover();redraw();Dialogue.say("The cable lifts. The Study key is back in the Kitchen box.");
    });
  }
  const pantryActions={"stock-kitchen":()=>travel(kitchen),"stock-wash":()=>travel(wash),
    "stock-clip":()=>take("clip",pantry),"stock-ledger":readInstruction,"stock-muffler":muffler};
  const washActions={"stock-pantry":()=>travel(pantry),"stock-paper":()=>take("paper",wash),
    "stock-cradle":readCradle,"stock-carrier":tray};
  return {enabled,pending,available,owns,active,linked,objective,journal,hints,get,edition,display,correct,glyph,
    enter:()=>{if(inRoom(kitchen)&&pending())travel(pantry);},lockbox,pantryActions,washActions};
})();

/* The Offset Print: a workshop whose markings change with where you stand. */
"use strict";
const OffsetRoom=(()=>{
 const M=OffsetPrint, here=()=>State.get().room, read=()=>M.state(State.flag(M.key));
 const edition=()=>M.edition(State.get().counts.code);
 const available=()=>State.flag("fullSurvey")===true&&FoldStair.done()&&!State.flag("finalOpen");
 const awake=()=>available()||M.owns(here());
 const linked=(a,b)=>M.linked(a,b,awake(),read());
 const listed=()=>awake()?[M.bay,...(read().filed?[M.view]:[])]:[];
 const can=()=>!Rooms.transitioning()&&!Popups.count();
 const enter=r=>{if(can()&&linked(here(),r)) Rooms.goto(r);};
 const say=s=>RoomFeedback.show(s);
 let moveLever=false;
 function action(what){
   if(!can()||!awake())return;
   const old=read(), {next,result}=M.step(old,edition(),here(),what);
   if(result==="ignored")return;
   if(result==="empty"){AudioM.woodCatch();say("The platen is empty. Seat a carrier first.");return;}
   const focus=document.activeElement?.dataset?.hs;
   Dialogue.clear();RoomFeedback.clear();
   State.setFlag(M.key,next);
   moveLever=what==="print";
   Rooms.render();Game.refreshHUD();AudioM.woodCatch();
   if(focus)(document.querySelector('#scene-holder [data-hs="'+focus+'"]')||
     document.querySelector('#scene-holder [data-hs="offset-view"], #scene-holder [data-hs="offset-back"]'))?.focus({preventScroll:true});
   if(result==="false")say("Two stair edges on the same strip. The carrier springs loose.");
   if(result==="real"){AudioM.discover();say("One frame. One flight of steps. Someone is coming down.");}
   if(result==="record"&&!old.met)Dialogue.say("The training film left out the stairs. This is how Mara carried the original past the office door.");
 }
 const objective=()=>M.owns(here())&&!read().met?(read().filed?"Look through the recovered observation window":"Match the glass’s line from both sides"):null;
 const hints=[
   "The hairline suspended above the carrier bank is the witness. Its vertical edge aligns with two carriers from where you stand.",
   "Walk to the other footplate. The painted carrier that followed the line from the first side no longer fits. Remember the emblem that works from both sides.",
   "Seat that carrier and close the platen. The printing bay and booth always stay reachable."
 ];
 const journal=()=>read().met?`<section class="investigation-journal"><h3>The Offset Print</h3>
   <p>The original showed a usable stair behind the vault. The training copy printed a flat wall over Mara's exit.</p></section>`:"";
 const shaped=(i)=>[
   '<circle r="9" fill="none" stroke="currentColor" stroke-width="2.8"/>',
   '<path d="M-8-8v16m16-16v16m-16-8h6m4 0h6" fill="none" stroke="currentColor" stroke-width="2.8"/>',
   '<path d="M-9 6 0-9 9 6Z" fill="none" stroke="currentColor" stroke-width="2.8"/>',
 ][i];
 const box=(x,y,w=133,h=290)=>({x,y,width:w,height:h});
 const entryBox=box(1054,132,150,258);
 const entryArt=()=>available()?`<g>
   <path d="M979 408h235v20H979Z" fill="#4a3b36" stroke="#342a29" stroke-width="5"/>
   <path d="M1008 425v63h11v-59m162-5v102h11V420" fill="#513c34" stroke="#332a27" stroke-width="4"/>
   <path d="M1013 479l31-56m142 77-44-74" fill="none" stroke="#674b40" stroke-width="7"/>
   <path d="M929 379h273l38 23-70 17H968Z" fill="#816a59" stroke="#342a29" stroke-width="6"/>
   <path d="M977 397h227m-208 11h171" stroke="#b49376" stroke-width="2" opacity=".46"/>
   </g>`+RoomArt.threshold("offset-entry",entryBox,{arch:false,leaf:false,stone:"#6b6862",receiving:M.bay}):"";
 const entryMark=()=>available()?["offset-entry",entryBox.x-4,entryBox.y-4,entryBox.width+8,entryBox.height+8,"Enter the offset printing workshop","v_offset-entry"]:null;
 const door=(id,b,label)=>RoomArt.door(id,b,{label,color:"#514744"});
 const hitDoor=(hs,id,b,label)=>RoomArt.doorHit(hs,id,b,label);
 function base(name,body,hotspots){
   const quality=Settings.get("quality");
   return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720"><title>${name}</title><defs>
     <linearGradient id="op-wall" x2="0%" y2="100%"><stop stop-color="#1e2627"/><stop offset=".67" stop-color="#4c4a43"/><stop offset="1" stop-color="#252928"/></linearGradient>
     <linearGradient id="op-floor" x2="0%" y2="100%"><stop stop-color="#42423b"/><stop offset="1" stop-color="#202623"/></linearGradient>
     <linearGradient id="op-metal" x2="0%" y2="100%"><stop stop-color="#938474"/><stop offset=".23" stop-color="#57594e"/><stop offset="1" stop-color="#343a32"/></linearGradient>
     <linearGradient id="op-glass" x2="100%" y2="83%"><stop stop-color="#3d7275" stop-opacity=".22"/><stop offset=".35" stop-color="#9ec7b8" stop-opacity=".24"/><stop offset="1" stop-color="#334c4d" stop-opacity=".11"/></linearGradient>
     <radialGradient id="op-edge" r=".74"><stop offset=".45" stop-color="#091112" stop-opacity="0"/><stop offset="1" stop-color="#091112" stop-opacity=".78"/></radialGradient>
     <clipPath id="op-window-cut"><path d="M450 166h436v254H450Z"/></clipPath>
     <clipPath id="op-floor-cut"><path d="M105 441h1070l105 279H0Z"/></clipPath>
   </defs><g id="layer-back"><rect width="1280" height="720" fill="#262c2c"/>
     <path d="M105 68h1070v376H105Z" fill="url(#op-wall)"/><path d="M105 441h1070l105 279H0Z" fill="url(#op-floor)"/>
     ${quality==="low"?"":`<image href="assets/textures/basement-security/masonry.webp" x="105" y="69" width="1070" height="371" preserveAspectRatio="none" opacity=".23"/>
       <image href="assets/textures/basement-security/concrete.webp" x="0" y="441" width="1280" height="279" preserveAspectRatio="none" clip-path="url(#op-floor-cut)" opacity=".22"/>`}
     <path d="M106 431h1066v12H106Z" fill="#535245" stroke="#282d2b" stroke-width="4"/>
     <path fill="none" stroke="#262a25" stroke-width="3" d="M89 487h1101M62 554h1161M32 631h1211M274 443 191 720m289-277-39 277m344-277 34 277m178-277 95 277"/>
     ${FixtureLight.hang("offset-red-lamp",662,173,{wide:.89,roof:63,enamel:"#6a5750"})}
   </g><g id="layer-mid">${body}</g><g id="layer-front"><rect width="1280" height="720" fill="url(#op-edge)" pointer-events="none"/></g>
   <g id="hotspots">${hotspots}</g></svg>`;
 }
 function bay(hs){
   const s=read(),e=edition(),sx=p=>M.screen(s.side,p).toFixed(2),wx=sx(e.witness);
   const leverMotion=moveLever&&here()===M.bay&&!Settings.get("reducedMotion");
   if(here()===M.bay)moveLever=false;
   const exit=box(125,151), arch=box(1023,168,129,273);
   const channels=e.places.map((p,i)=>({i,x:Number(sx(p)),y:289+i*58,z:p.z})).sort((a,b)=>b.z-a.z);
   const rails=channels.map(({i,x,y,z})=>{
     const seat=s.seat===i, floor=447+77/z;
     return `<g id="v_offset-pin-${i}" data-offset-pin="${i}" data-offset-x="${x}" data-offset-seated="${seat}">
      <ellipse cx="${x}" cy="${floor}" rx="25" ry="8" fill="#252724" opacity=".75"/>
      <path d="M${x-7} ${floor}V${y+15}h14V${floor}Z" fill="url(#op-metal)" stroke="#333732" stroke-width="2"/>
      <path d="M${x-14} ${floor}h28l10 9h-48Z" fill="#625d50" stroke="#2b312c" stroke-width="2.5"/>
      <path d="M${x-31} ${y-12}h62v25H${x-31}Z" fill="${seat?"#9b835f":"#676258"}" stroke="#282e29" stroke-width="3"/>
      <path d="M${x-27} ${y-9}h54M${x-27} ${y+10}h54" stroke="#b3a38a" opacity=".56" stroke-width="1.6"/>
      <path d="M${x-3} ${y-13}v-13h6v13" fill="#d0b998" stroke="#625948" stroke-width="1.6"/>
      <g style="color:#dbc4a0" transform="translate(${x} ${y})">${shaped(i)}</g>
     </g>`;
   }).join("");
   const notes=`<g id="v_offset-read"><path d="M951 258h62v80h-62Z" fill="#817663" stroke="#292c27" stroke-width="3"/>
     <path d="M963 273h36m-36 9h30m-30 10h35m-35 9h23" stroke="#4d4135" stroke-width="2"/>
     <path d="M963 319h34" stroke="#ba9878" stroke-width="2"/></g>`;
   return base("The Offset Print",`
     ${door("offset-out",exit,"FOLD STAIR")}
     ${s.filed?RoomArt.threshold("offset-view",arch,{arch:false,leaf:false,stone:"#716e5d",receiving:M.view}):
       `<g><path d="M1023 168h129v273h-129Z" fill="#414743" stroke="#292d2a" stroke-width="8"/><path d="M1033 183h108v241h-108Z" fill="#333d39" stroke="#68675c" stroke-width="4"/>
        <path d="M1034 212h107m-107 186h107" stroke="#4d5851" stroke-width="4"/>
        <rect x="1048" y="252" width="80" height="46" rx="5" fill="url(#op-glass)" stroke="#635f51" stroke-width="3"/>
        <path d="M1047 346h81m-61-10v20" stroke="#676454" stroke-width="4"/></g>`}
     <ellipse cx="625" cy="527" rx="319" ry="20" fill="#191e19" opacity=".54"/>
     <path d="M312 487l41-76h521l57 76h-39l-13 37h-19l6-39H376l-2 45h-19l-11-43Z"
       fill="#333e36" stroke="#262a23" stroke-width="7"/>
     <path d="M339 461l26-42h501l29 42" stroke="#777567" fill="none" stroke-width="2.6" opacity=".5"/>
     <path d="M371 483h507v13H371Z" fill="#4e5347" stroke="#272e27" stroke-width="3"/>
     ${[388,861].map(x=>`<circle cx="${x}" cy="489" r="3" fill="#9e947c" stroke="#434135"/>`).join("")}
     <g id="v_offset-rule" data-offset-side="${s.side}" data-offset-witness-x="${wx}">
       <path d="M358 228h541l-23 212H374Z" fill="url(#op-glass)" stroke="#778580" stroke-width="5"/>
       <path d="M370 243h518m-512 5h19m448 174h22" stroke="#a1b8a9" stroke-width="1.8" opacity=".53"/>
       <path d="M${wx} 242V435" stroke="#dcc199" stroke-width="2.2" stroke-dasharray="7 4"/>
       <path d="M${Number(wx)-14} 251h28l-14 10Z" fill="#bc916c" stroke="#4a372c" stroke-width="2"/>
     </g>
     ${rails}${notes}
     <g id="v_offset-print" data-offset-filed="${s.filed}">
       <path d="M579 531h120l32 49H550Z" fill="url(#op-metal)" stroke="#282f29" stroke-width="4"/>
       <path d="M558 582h165v10H558Z" fill="#3d4035" stroke="#282f29" stroke-width="4"/>
       <path d="M616 550h47" stroke="#2c332b" stroke-width="7"/>
       <g data-offset-lever>
         <path d="M641 553V526l42-20" stroke="#242c25" stroke-width="13" stroke-linecap="round"/>
         <path d="M640 550V524l41-20" stroke="url(#op-metal)" stroke-width="8" stroke-linecap="round"/>
         <rect x="661" y="501" width="36" height="12" rx="3" fill="#89705a" stroke="#413f34" stroke-width="2"/>
         ${leverMotion?'<animateTransform attributeName="transform" type="rotate" values="0 641 550;32 641 550;0 641 550" keyTimes="0;.43;1" calcMode="spline" keySplines=".35 0 .65 1;.35 0 .65 1" dur=".47s" fill="freeze"/>':""}
       </g>
     </g>
     ${[0,1].map((i)=>{const x=i?957:322;return `<g id="v_offset-${i?"right":"left"}" data-offset-footplate="${s.side===i?"current":"open"}" transform="translate(${x} 626)">
       <path d="M-55 8-41-15h82l14 23-14 8h-82Z" fill="${s.side===i?"#655a49":"#4c5146"}" stroke="#292f28" stroke-width="4"/>
       <path d="M-34 1h68M-27-6h54" stroke="#99917b" stroke-width="1.8"/>
       <path d="M${i?-15:15} 2h${i?26:-26}m${i?-6:6}-5l${i?6:-6} 5 ${i?-6:6} 5" fill="none" stroke="#a59172" stroke-width="2"/>
     </g>`;}).join("")}
   `,hitDoor(hs,"offset-out",exit,"Return to the Folded Stair")+
     (s.filed?hitDoor(hs,"offset-view",arch,"Walk through the revealed observation passage"):"")+
     hs("offset-read",945,250,70,90,"Describe the hairline and carrier positions from here","v_offset-read")+
     (s.filed?"":channels.map(({i,x,y})=>hs("offset-pin-"+i,x-38,y-24,76,49,"Seat the "+M.shapes[i]+" carrier","v_offset-pin-"+i)).join("")+
       hs("offset-print",548,496,175,101,"Close the platen and expose the seated carrier","v_offset-print"))+
     (s.side===1?hs("offset-left",266,601,115,47,"Move to the left footplate","v_offset-left"):
       hs("offset-right",901,601,115,47,"Move to the right footplate","v_offset-right")));
 }
 function view(hs){
   const s=read(),exit=box(129,151);
   return base("The Recalled Stair",`
     ${door("offset-back",exit,"PRINT ROOM")}
     <g id="v_offset-window" data-offset-recorded="${s.met}">
       <path d="M429 144h479v296H429Z" fill="#393931" stroke="#776859" stroke-width="9"/>
       <path d="M450 166h436v254H450Z" fill="#28363a" stroke="#282d2b" stroke-width="5"/>
       <path d="M509 415h362l-166-224H573Z" fill="#56635f" opacity=".8"/>
       ${Array.from({length:9},(_,i)=>{const j=i/8,z=j*j,y=204+z*211,l=565-z*58,w=132+z*230;return `<path d="M${l} ${y}h${w}l8 8H${l-4}Z" fill="#302f2a" stroke="#788170" stroke-width="2" opacity=".84"/>`;}).join("")}
       <path d="M469 400l98-208h133l166 211" fill="none" stroke="#aea48a" stroke-width="3.5" opacity=".8"/>
       <g clip-path="url(#op-window-cut)"><g transform="translate(0 0)">
         <ellipse cx="653" cy="350" rx="22" ry="6" fill="#2a312b" opacity=".6"/>
         <path d="M643 312l-3 31 8 1 6-20 4 21 10-2-2-30Z" fill="#29302d" stroke="#666c59" stroke-width="2"/>
         <path d="M667 269q-13-19-26-2l2 23-9 8-1 38 14 2v-29l15-14 11 21 19-2-3-13-12-13-3-16Z" fill="#242b28" stroke="#9d9d7f" stroke-width="2.1" opacity=".75"/>
         <path d="M656 293l28 19 14-9-9 16-19 2" stroke="#b3a285" stroke-width="3" fill="none"/>
         ${!s.met&&!Settings.get("reducedMotion")?'<animateTransform attributeName="transform" type="translate" values="-14 -15;-10 -12;-6 -9;-3 -5;0 0" dur="1.05s" fill="freeze"/>':""}
       </g></g>
       <path d="M450 247h436m-221-80v254" stroke="#292d29" stroke-width="7"/>
       <path d="M450 244h436m-226-77v254" stroke="#95a797" stroke-width="2.5" opacity=".38"/>
       <path d="M421 427h496l17 24H405Z" fill="#776657" stroke="#303731" stroke-width="5"/>
     </g>`,
     hitDoor(hs,"offset-back",exit,"Return to the print workshop")+
     (!s.met?hs("offset-record",422,144,494,307,"Watch the true exposure in the observation window","v_offset-window"):""));
 }
 function describe(){
   if(!can()||here()!==M.bay)return;
   const s=read(), e=edition(), names=e.matches[s.side].map(i=>M.shapes[i]).join(" and ");
   Puzzles.paperPopup("THE WITNESS HAIRLINE",`<p>From the ${s.side?"right":"left"} footplate, the hairline above the glass crosses the pointers marked ${names}.</p>
      <p>The other footplate gives a second sightline. The emblems are attached to the same carriers.</p>`);
 }
 const actions={"offset-entry":()=>enter(M.bay),"offset-out":()=>enter(M.home),"offset-view":()=>enter(M.view),
   "offset-back":()=>enter(M.bay),"offset-left":()=>action("left"),"offset-right":()=>action("right"),
   "offset-print":()=>action("print"),"offset-record":()=>action("record"),"offset-read":describe};
 for(let i=0;i<3;i++)actions["offset-pin-"+i]=()=>action(i);
 return {owns:M.owns,available,linked,listed,objective,hints,journal,entryArt,entryMark,bay,view,actions};
})();

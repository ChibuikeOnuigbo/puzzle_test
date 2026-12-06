/* The restored envelope proves a transfer, never blocks an ordinary exit. */
"use strict";
const CreasedAddressRoom=((M,A)=>{
 const home="tinesledger",press="creasedpress",stock="creasedstock",areas=[press,stock];
 const live=()=>State.get().room,owns=id=>areas.includes(id);
 const enabled=()=>State.flag("fullSurvey")===true&&Boolean(TwoTinesRoom.receipt());
 const linked=(a,b)=>enabled()&&a!==b&&[[home,press],[press,stock]].some(p=>p.includes(a)&&p.includes(b));
 const data=()=>{const e=M.edition(State.get().counts.code);return {e,s:M.restore(e,State.flag(M.key))};};
 const good=()=>enabled()&&!Rooms.transitioning()&&!Popups.count();
 const pending=()=>enabled()&&State.flag("creasedAddressRequired")===true&&!data().s.filed;
 const lead="They folded the address back before stamping it. Mara’s line was marked as a return from the loading bay, not a delivery from the street.";
 const receipt=()=>enabled()&&data().s.filed?"<p>"+lead+"</p>":"";
 const journal=()=>receipt()?'<section class="investigation-journal"><h3>The Creased Address</h3>'+receipt()+"</section>":"";
 const objective=()=>enabled()&&owns(live())&&!data().s.filed?"Recover the original folded address":null;
 const hints=["The bite in the brass matches one piece of stock on the shelf.",
   "The loose backing can be turned over. Set the grooves and fold the long edge first. The side edge sits on top.",
   "When the three paper holes meet the steel pins, lower the press and take the address."];
 const note={stock:"The cutter left this edge.",turned:"The old carbon was on the back.",
   witness:"The shelf will tell me which paper this tool used.",empty:"There’s no paper in the holder.",
   open:"The lip catches an open crease.",longfirst:"The side flap catches. The long edge goes first.",sidefirst:"The side flap is still over it.",catch:"The paper still covers a pin.",
   pressed:"All three sit flush. The return address has come through.",filed:"They filed her at the loading bay."};
 function go(to){
  if(!good()||!linked(live(),to))return;
  if(to===stock){const {e,s}=data();if(!s.noticed){M.act(e,s,"observe");State.setFlag(M.key,s);}}
  Rooms.goto(to);
 }
 const angles=n=>[(n&1)?Math.PI:0,(n&2)?Math.PI:0];
 function animate(before,s){
  if(Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  const node=document.querySelector("#scene-holder>svg>#layer-front [data-ca-fold-layer]");
  if(!node)return;
  const start=performance.now(),a=angles(before),b=angles(s.folds);
  const draw=t=>{
   if(!node.isConnected||live()!==press)return;
   const f=Math.min(1,(t-start)/435),p=.5-.5*Math.cos(f*Math.PI);
   node.innerHTML=A.laminate(s,a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p);
   if(f<1)requestAnimationFrame(draw);
  };
  node.innerHTML=A.laminate(s,...a);
  requestAnimationFrame(draw);
 }
 const dress=(id,flags=State.get().flags)=>HouseCleanup.clean(id,flags)?"clean":HouseCleanup.disturbed(id,flags)?"loose":"tray";
 function tip(id){
  const flags=State.get().flags,was=HouseCleanup.clean(id,flags);
  if(HouseCleanup.disturbed(id,flags))return "I’ve scattered enough paper.";
  const next=HouseCleanup.disturb(id,flags);
  if(!next)return "";
  State.setFlag(HouseCleanup.key,next);
  return was?"Someone already swept this.":"That sounded louder than paper.";
 }
 function examineReject(){
  if(!good()||live()!==press)return;
  AudioM.woodCatch();RoomFeedback.show("The top sheets are dry. Whatever spilled came up through the floor.");
 }
 function scatter(){
  const id=live();
  if(!good()||!owns(id))return;
  const message=tip(id);
  if(!message)return;
  AudioM.woodCatch();Rooms.render();Game.refreshHUD();RoomFeedback.show(message);
  if(!Settings.get("reducedMotion")&&!matchMedia("(prefers-reduced-motion:reduce)").matches){
   document.querySelector("#scene-holder>svg>#layer-front [data-ca-trimmings]")?.animate(
    [{transform:"translate(5px,-9px)",opacity:.64},{transform:"translate(0,0)",opacity:1}],{duration:310,easing:"ease-out"});
  }
 }
 function cleanupAcross(from,to){
  State.logTime();
  const {playMs,flags}=State.get(),st={room:from,playMs,flags:{...flags}};
  if(HouseCleanup.travel(st,to))State.setFlag(HouseCleanup.key,st.flags[HouseCleanup.key]);
 }
 function use(id,n,animateFold=true){
  if(!good()||live()!==(id==="stock"?stock:press))return;
  const {e,s}=data(),before=s.folds;
  if(s.filed)return;
  const arg=id==="x"||id==="y"?(s[id]+1)%3:n;
  const r=M.act(e,s,id,arg);
  if(["stock","turned","rail","folded","pressed","lifted","filed"].includes(r)){
   State.setFlag(M.key,s);
   if(r==="filed"){State.setCheckpoint(lead);State.logEvent("survey","Recovered Mara’s original creased address");AudioM.discover();}
   else if(r==="stock")AudioM.pickup();else AudioM.woodCatch();
   Rooms.render();Game.refreshHUD();
   if(r==="folded"&&animateFold)animate(before,s);
  }else if(r==="catch")AudioM.woodCatch();
  if(note[r])RoomFeedback.show(note[r]);
 }
 function mount(holder,id){
  delete holder.dataset.caPaperTouch;
  if(id!==press||!enabled())return;
  const svg=holder.querySelector(":scope>svg"),field=svg?.querySelector("#layer-front [data-ca-drag-field]");
  const paper=svg?.querySelector("#layer-front [data-ca-fold-layer]");
  if(!field||!paper)return;
  holder.dataset.caPaperTouch="active";field.style.touchAction="none";
  let active=null;
  const at=(ev,matrix)=>{const q=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(matrix);return A.unxy(q.x,q.y);};
  function down(ev){
   if(!good()||!ev.isPrimary||ev.button!==0)return;
   const part=field.getScreenCTM?.();if(!part)return;
   const m=part.inverse(),p=at(ev,m),{s}=data(),x=M.rails[s.x],y=M.rails[s.y];
   if(p[0]<-.2||p[1]<-.2||p[0]>M.side+.2||p[1]>M.side+.2)return;
   const options=[];
   if(!(s.folds&2)){
    const changed=!!(s.folds&1);
    if(changed?p[0]<=x-.25&&p[0]>=2*x-M.side-.04:p[0]>=x+.25)
     options.push({idx:0,sign:changed?1:-1,span:M.side-x});
   }
   if(s.folds&1){
    const changed=!!(s.folds&2);
    if(changed?p[1]<=y-.25&&p[1]>=2*y-M.side-.04:p[1]>=y+.25)
     options.push({idx:1,sign:changed?1:-1,span:M.side-y});
   }
   if(!options.length)return;
   active={id:ev.pointerId,p,m,s,options,picked:null,amount:0};
   field.setPointerCapture?.(ev.pointerId);ev.preventDefault();
  }
  function move(ev){
   if(active?.id!==ev.pointerId)return;
   const a=active,d=at(ev,a.m).map((n,i)=>n-a.p[i]);
   if(!a.picked){
    a.picked=a.options.find(o=>d[o.idx]*o.sign>.40&&Math.abs(d[o.idx])>=Math.abs(d[1-o.idx])*.83);
    if(!a.picked)return;
   }
   const p=a.picked;
   a.amount=Math.max(0,Math.min(1,d[p.idx]*p.sign/(p.span*.85)));
   if(Settings.get("reducedMotion")||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
   const q=angles(a.s.folds),next=a.s.folds&(1<<p.idx)?0:Math.PI;
   q[p.idx]+=a.amount*(next-q[p.idx]);
   paper.innerHTML=A.laminate(a.s,...q);
  }
  function end(ev,commit){
   if(active?.id!==ev.pointerId)return;
   const a=active;active=null;
   paper.innerHTML=A.laminate(a.s,...angles(a.s.folds));
   if(commit&&a.picked&&a.amount>=.62&&good()&&live()===press){
    const {s}=data();
    if(s.folds===a.s.folds&&s.stock===a.s.stock&&s.x===a.s.x&&s.y===a.s.y&&s.reverse===a.s.reverse)
     requestAnimationFrame(()=>{if(svg.isConnected)use(a.picked.idx===0?"foldX":"foldY",null,false);});
   }
  }
  field.addEventListener("pointerdown",down);
  field.addEventListener("pointermove",move);
  field.addEventListener("pointerup",e=>end(e,true));
  field.addEventListener("pointercancel",e=>end(e,false));
  field.addEventListener("lostpointercapture",e=>end(e,false));
 }
 function walk(){
  const id=live();if(!good()||!owns(id))return;
  const {e,s}=data();
  const ok=CreasedAddressNative.open(id,e,s,{dress:()=>({[press]:dress(press),[stock]:dress(stock)}),scatter:tip,travel:cleanupAcross,save(next,r){State.setFlag(M.key,next);
    if(r==="filed"){State.setCheckpoint(lead);State.logEvent("survey","Recovered Mara’s original creased address");}},
    leave(room,lost){
      if(lost)RoomFeedback.show("The press still works in this view.");
      if(room!==id)requestAnimationFrame(()=>go(room));else{Rooms.render();Game.refreshHUD();}
    }});
  if(!ok)RoomFeedback.show("The press still works in this view.");
 }
 const wide={x:1019,y:177,width:154,height:349},west={x:115,y:177,width:154,height:349};
 function entry(hs,preview=false){
  if(!enabled())return {art:"",hit:""};
  const {x,y,width,height}=wide;
  return {art:RoomArt.threshold("crease-ledger-mouth",wide,{open:true,leaf:false,arch:false,stone:"#715e4d",receiving:press}),
    hit:preview?"":hs("crease-entry",x,y,width,height,"Enter the envelope press","v_crease-ledger-mouth")};
 }
 function scene(id,preview=false){
  return (hs=()=>{})=>{
   const {e,s}=data(),atStock=id===stock;
   let hot="";
   const h=(key,x,y,w,h,label,target=null)=>{if(!preview)hot+=hs("crease-"+key,x,y,w,h,label,target);};
   const d=(box,key,receiving,caption)=>{
    const {x,y,width,height}=box;
    h(key,x,y,width,height,caption,"v_crease-"+key);
    return RoomArt.threshold("crease-"+key,box,{open:true,leaf:false,arch:false,stone:"#69594b",receiving});
   };
   const door=atStock?d(west,"to-press",press,"Return to the envelope press"):d(west,"back",home,"Return to the calibration shelf");
   h("native",atStock?1012:111,587,126,67,atStock?"Walk around the envelope stock":"Walk around the envelope press");
   const other=atStock?ReceivingTurntableRoom.entry(hs,preview):null;
   if(other)hot+=other.hit;
   const side=atStock?other.art:d(wide,"to-stock",stock,"Enter the envelope stock room");
   h("scatter",atStock?926:981,626,95,61,"Tip the offcuts tray","v_ca-trimmings");
   if(!atStock)h("reject",260,590,139,95,"Examine the spoiled bundles","v_ca-rejections");
   const dressing=dress(id);
   if(atStock){
    if(!s.pressed&&!s.filed)A.pos.paperShelf.forEach((x,i)=>h("stock-"+i,x-59,416,118,62,"Take the stock with a "+M.stocks[i].edge));
   }else if(!s.filed){
    if(!s.pressed){
     const at=(key,[x,y],w,h0,msg)=>h(key,x-w/2,y-h0/2,w,h0,msg);
     at("turn",A.pos.turn,48,54,"Turn the sheet over");
     at("x",A.xy(M.rails[s.x],-.99),50,48,"Slide the far crease to its next groove");
     at("y",A.xy(13.25,M.rails[s.y]),50,55,"Slide the side crease to its next groove");
     at("foldX",A.xy(M.rails[s.x],12.86),58,48,"Fold the long edge");
     at("foldY",A.xy(-.80,M.rails[s.y]),52,49,"Fold the side edge");
     h("press",854,480,113,103,"Lower the press onto the three pins");
    }else{
     h("lift",856,487,110,95,"Lift the press");
     h("take",439,592,129,53,"Lift the marked address");
    }
   }
   return A.scene(atStock?"stock":"press",e,s,{door,side,hot,q:Settings.get("quality"),dress:dressing});
  };
 }
 const actions={"crease-native":walk,"crease-reject":examineReject,"crease-scatter":scatter,"crease-entry":()=>go(press),"crease-back":()=>go(home),"crease-to-stock":()=>go(stock),"crease-to-press":()=>go(press),
   ...Object.fromEntries(["x","y","turn","foldX","foldY","press","lift","take"].map(k=>["crease-"+k,()=>use(k)])),
   ...Object.fromEntries(M.stocks.map((_,i)=>["crease-stock-"+i,()=>use("stock",i)]))};
 return Object.freeze({press,stock,owns,linked,listed:()=>enabled()?areas:[],entry,scene,mount,actions,pending,receipt,journal,objective,hints});
})(CreasedAddress,CreasedAddressArt);

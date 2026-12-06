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
 function use(id,n){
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
   if(r==="folded")animate(before,s);
  }else if(r==="catch")AudioM.woodCatch();
  if(note[r])RoomFeedback.show(note[r]);
 }
 function walk(){
  const id=live();if(!good()||!owns(id))return;
  const {e,s}=data();
  const ok=CreasedAddressNative.open(id,e,s,{save(next,r){State.setFlag(M.key,next);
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
   const side=atStock?"":d(wide,"to-stock",stock,"Enter the envelope stock room");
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
   return A.scene(atStock?"stock":"press",e,s,{door,side,hot,q:Settings.get("quality")});
  };
 }
 const actions={"crease-native":walk,"crease-entry":()=>go(press),"crease-back":()=>go(home),"crease-to-stock":()=>go(stock),"crease-to-press":()=>go(press),
   ...Object.fromEntries(["x","y","turn","foldX","foldY","press","lift","take"].map(k=>["crease-"+k,()=>use(k)])),
   ...Object.fromEntries(M.stocks.map((_,i)=>["crease-stock-"+i,()=>use("stock",i)]))};
 return Object.freeze({press,stock,owns,linked,listed:()=>enabled()?areas:[],entry,scene,actions,pending,receipt,journal,objective,hints});
})(CreasedAddress,CreasedAddressArt);

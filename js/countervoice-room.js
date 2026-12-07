/* Fixed room view and native first person share the receipt and actual
 * obstruction model. Accessible turns advance the same pursuer. */
"use strict";
const CountervoiceRoom=((W,A,N)=>{
 const id=W.room,home="tinesbay",owns=room=>room===id;
 const enabled=()=>State.flag("fullSurvey")===true&&Boolean(TwoTinesRoom.receipt());
 const linked=(a,b)=>enabled()&&(a===home&&b===id||a===id&&b===home);
 const lead="The tag shows someone was still in the glasshouse after Mara stopped the register.";
 let context=null,session=null,place=null,watching=false;
 function data(){
  if(context!==State.get().flags||!session){context=State.get().flags;session=W.session(State.get().counts.code,State.flag(W.key));place=W.start();watching=false;}
  return session;
 }
 const good=(room=State.get().room)=>owns(room)&&enabled()&&!Rooms.transitioning()&&!Popups.count();
 function save(s){State.setFlag(W.key,s);}
 function go(room){if(linked(State.get().room,room)&&!Rooms.transitioning()&&!Popups.count())Rooms.goto(room);}
 const cleared=()=>enabled()&&data().s.filed;
 const receipt=()=>cleared()?"<p>"+lead+"</p>":"";
 const journal=()=>receipt()?'<section class="investigation-journal"><h3>The Countervoice</h3>'+receipt()+'</section>':"";
 const hints=["Close each sound shutter in turn. The live plate leaves a fine stripe of condensation.",
  "The boots stop in the light. The frosted divider blocks both of you, and the cupboard has room to duck behind.",
  "Take the tag near the window and bring it back to the stamp beside the entrance."];
 const objective=()=>enabled()&&owns(State.get().room)&&!cleared()?"Bring back the last glasshouse tag":null;
 function report(s,before){
  save(s);if(s.filed&&!before){State.setCheckpoint(lead);State.logEvent("survey","Filed the glasshouse attendance tag");AudioM.discover();}
 }
 const exitBox={x:106,y:194,width:156,height:335};
 const arrivalBox={x:113,y:197,width:164,height:334};
 const portal=(hs)=>{
  if(!enabled())return {art:"",hit:""};
  const {x,y,width,height}=arrivalBox;
  const art=RoomArt.threshold("tines-to-countervoice",arrivalBox,{open:true,leaf:false,arch:false,stone:"#5d5850",receiving:id});
  return {art,hit:hs("countervoice-entry",x,y,width,height,"Enter the glasshouse behind the bench","v_tines-to-countervoice")};
 };
 function native(){
  if(!good())return;
  const t=data(),before=t.s.filed;
  if(!N.open(t,{save,leave(lost){report(t.s,before);place=W.start();watching=false;
    if(lost)RoomFeedback.show("I can still see the stepping stones from here.");
    Rooms.render();Game.refreshHUD();}}))RoomFeedback.show("I can use the stepping stones from here.");
 }
 const steps=Object.freeze([
   W.start(),{x:-.64,z:-2.68},{x:1.34,z:-1.77},{x:-1.42,z:-.91},{x:1.32,z:-.61},
   {x:-1.12,z:.94},{x:1.46,z:1.31},{x:-.62,z:2.02},{x:.29,z:2.02},
   {x:.33,z:3.18},{x:-.48,z:3.13},{x:-2.09,z:-3.14}
 ]);
 function point(x,z,y=0){const d=(4.32-z)/7.96;return [640+x*(91+d*64),252+d*420-y*92];}
 function aim(v,p){
  v.yaw=Math.atan2(p.x-v.x,p.z-v.z);
  v.pitch=Math.atan2(p.y-v.eyeY,Math.hypot(p.x-v.x,p.z-v.z));
 }
 function uses(t){return [...W.shutters,W.puddle,...(t.s.heard&&!t.s.filed?[t.s.tag?W.tray:W.tag,W.baffle]:[])];}
 function canUse(t,o){
  const v={...place};aim(v,o);return W.pick(t,v)===o;
 }
 function safeTick(t,dt){
  let last=null;
  for(let i=0;i<Math.round(dt*60);i++){last=W.tick(t,place,1/60);if(last==="retreat")break;}
  if(last==="retreat")RoomFeedback.show(t.s.tag?"Back at the cupboard. I still have the tag.":"It drove me back to the cupboard.");
  return last;
 }
 function use(key,n){
  if(!good())return;
  const t=data(),before=t.s.filed;
  if(key==="move"){
   const target=steps[n];if(!target||!W.clearPath(place,target,W.radius))return;
   const a={...place};if(!watching)aim(place,{...target,y:place.eyeY});
   t.crouch=n===steps.length-1;place.eyeY=t.crouch?1.08:1.59;
   const k=Math.max(1,Math.ceil(Math.hypot(a.x-target.x,a.z-target.z)/.076));
   for(let j=1;j<=k;j++){
    const v=j/k;place.x=a.x+(target.x-a.x)*v;place.z=a.z+(target.z-a.z)*v;
    const actor=watching?W.actor(t):null;
    if(actor)aim(place,{...actor.position,y:1.16});
    if(safeTick(t,.040)==="retreat"){watching=false;break;}
   }
  }else if(key==="watch"){
   const a=W.actor(t);if(!a)return;watching=!watching;aim(place,{...a.position,y:1.16});safeTick(t,.16);
  }else{
   const o=uses(t).find(p=>p.id===key);
   if(!o||!canUse(t,o))return;
   watching=false;aim(place,o);const r=W.act(t,key);
   if(N.notices[r])RoomFeedback.show(N.notices[r]);
   if(r==="lure"||r==="breath")AudioM.distantKnock();else AudioM.woodCatch();
   safeTick(t,.28);
  }
  report(t.s,before);Rooms.render();Game.refreshHUD();
 }
 const art=(hs,preview=false)=>{
  const t=data(),q=Settings.get("quality"),actor=preview?null:W.actor(t);
  const [px,py]=point(place.x,place.z);
  const put=(id,x,y,w,h)=>hs("countervoice-"+id,x-w/2,y-h/2,w,h,N.label[id]||"Walk to the clear stone");
  const fixtureSpots=uses(t).filter(p=>canUse(t,p)).map(p=>({p,screen:point(p.x,p.z,p.y)}));
  const controls=preview?"":fixtureSpots.map(({p,screen:[x,y]})=>put(p.id,x,y,p.id==="mess"?83:54,p.id==="mess"?33:54)).join("");
  const hit=preview?"":steps.map((s,i)=>{
   const reachable=W.clearPath(place,s,W.radius)&&Math.hypot(s.x-place.x,s.z-place.z)>.18;
   if(!reachable)return "";
   const [x,y]=point(s.x,s.z);
   // Never put an invisible walk button over a usable lever, tag or tray.
   // A small, offset step still gives the same direct physical movement.
   const overlaps=fixtureSpots.some(({screen:[u,v]})=>Math.abs(u-x)<57&&Math.abs(v-y)<46);
   return put("step-"+i,x,y+(overlaps?34:0),overlaps?35:54,overlaps?24:35);
  }).join("")+hs("countervoice-walk",1097,600,129,67,"Walk in first person");
  const hatch=RoomArt.threshold("countervoice-return",exitBox,{open:true,leaf:false,arch:false,stone:"#505547",receiving:home});
  const bench=(o,color,i)=>{
   const P=(x,z,y)=>point(x,z,y);
   const re=(points,fill,stroke="#332b24",w=2)=>`<path d="M${points.map(p=>p.map(n=>n.toFixed(1)).join(" ")).join("L")}Z" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
   const {x0,x1,z0,z1,h}=o;
   const a=P(x0,z0,h),b=P(x1,z0,h),c=P(x1,z1,h),d=P(x0,z1,h),j=P(x0,z0,0),k=P(x1,z0,0);
   const shadow=point((x0+x1)/2,(z0+z1)/2);
   const shade=`<ellipse cx="${shadow[0]}" cy="${shadow[1]+5}" rx="${Math.abs(b[0]-a[0])*.56}" ry="${i===2?11:18}" fill="#181a15" opacity=".58"/>`;
   const grain=q==="low"?"":Array.from({length:q==="high"?23:11},(_,m)=>{
    const alpha=.17+(m%4)*.05,t=(m+.65)/(q==="high"?24:12);
    const x=a[0]+(b[0]-a[0])*(.07+(m%5)*.041),y=a[1]+18+(j[1]-a[1]-26)*t;
    return `<path d="M${x} ${y}q${8+m%7} -2 ${24+m%15} 0" fill="none" stroke="${m%3?"#b99567":"#27261c"}" stroke-width=".9" opacity="${alpha}"/>`;
   }).join("");
   if(i===2){
    const cx=a[0],w=b[0]-cx,y=a[1],end=j[1];
    return shade+re([a,b,k,j],"url(#counter-screen)","#313f36",5)+
     [0,.333,.667,1].map(m=>`<path d="M${cx+w*m} ${y}V${end}" stroke="#586251" stroke-width="${m===0||m===1?6:3.5}"/>`).join("")+
     `<path d="M${cx} ${y+(end-y)*.48}H${cx+w}" stroke="#485646" stroke-width="4"/>`+grain;
   }
   if(i===0){
    const cx=a[0],w=b[0]-cx,y=a[1],end=j[1],kh=end-y;
    return shade+re([a,b,k,j],"url(#counter-wood)","#2d2820",4)+re([a,b,c,d],"#705c44","#3b3426",2)
     +[.08,.50].map(z=>`<rect x="${cx+w*z}" y="${y+kh*.10}" width="${w*.37}" height="${kh*.81}" rx="1" fill="#463c2f" stroke="#887253" stroke-width="2"/><path d="M${cx+w*(z+.24)} ${y+kh*.49}h11" stroke="#b5905b" stroke-width="3"/>`).join("")+grain;
   }
   const depth=Math.min(.24,h*.23),underA=P(x0,z0,h-depth),underB=P(x1,z0,h-depth);
   const legs=[z1,z0].flatMap((z,l)=>[x0+.10,x1-.145].map(x=>{
      const w=.064,hi=P(x,z,h-.045),R=P(x+w,z,h-.047),K=P(x+w+.014,z,0),J=P(x-.014,z,0);
      return re([hi,R,K,J],l?"url(#counter-wood)":"#443a2b","#32291f",2);
   })).join("");
   let surface=re([a,b,c,d],color,"#302a21",3)+re([a,b,underB,underA],"url(#counter-wood)","#382e21",2.3);
   if(q!=="low"){
    for(let m=1;m<6;m++){
     const z=z0+(z1-z0)*m/6,u=P(x0+.02,z,h+.001),v=P(x1-.02,z,h+.001);
     surface+=`<path d="M${u}L${v}" stroke="#483b2b" opacity=".60" stroke-width="1"/>`;
    }
   }
   if(i===1||i===4){
    const add=i===1?[.19,.46,.71]:[.27,.59,.79];
    surface+=add.map((m,n)=>{
     const x=x0+(x1-x0)*m,z=z0+(z1-z0)*(.43+n*.10),u=P(x,z,h),size=i===1?16:11;
     return `<ellipse cx="${u[0]}" cy="${u[1]}" rx="${1.21*size}" ry="4.1" fill="#292a23"/>
      <path d="M${u[0]-size} ${u[1]-18}q${size} -4 ${size*2} 0l-${size*.36} 17q-${size*.57} 4 -${size*1.29} 1Z" fill="url(#counter-clay)" stroke="#3a3226" stroke-width="1.2"/>
      <ellipse cx="${u[0]}" cy="${u[1]-18}" rx="${size}" ry="4.2" fill="#302d24" stroke="#9e7b58" stroke-width="1.4"/>
      <path d="M${u[0]} ${u[1]-17}q3-20 ${n%2?13:-9} -27m${n%2?-11:7} 8q14 5 18 -7" stroke="#6c8461" stroke-width="2.3" fill="none"/>`;
    }).join("");
   }else{
    const u=P(.96,z0+(z1-z0)*.57,h+.001),v=P(2.14,z0+(z1-z0)*.57,h+.001);
    surface+=`<ellipse cx="${(u[0]+v[0])/2}" cy="${(u[1]+v[1])/2}" rx="${(v[0]-u[0])/2}" ry="9" fill="#383b35" stroke="#746b52" stroke-width="3"/>`;
   }
   return shade+legs+surface+grain;
  };
  const fixture=uses(t).map(p=>{
    const [x,y]=point(p.x,p.z,p.y);
    if(p.id==="mess")return `<path d="M${x-29} ${y+15}q37-14 58 2l25 12-61 9-29-9Z" fill="#542923" opacity=".78"/><path d="M${x-29} ${y}q21-16 45-7l18 ${t.s.rags?-15:22}-51 7Z" fill="#76684c" stroke="#45392c" stroke-width="2"/>`;
    if(p.id.startsWith("screen")){
     const n=p.id.endsWith("A")?0:1;
     return `<g transform="translate(${x} ${y})" data-counter-shutter="${n}"><path d="M-30-30h60v60h-60Z" fill="#584e39" stroke="#252f28" stroke-width="5"/>
      ${[-20,-10,0,10,20].map(x=>`<path d="M${x} -22v44" stroke="${t.s.shutter===n?"#38352d":"#958973"}" stroke-width="4"/>`).join("")}
      ${n===t.e.sound?'<path d="M-22-16q18 7 41-4" fill="none" stroke="#bed4c8" stroke-width="2"/>':""}<circle cx="11" cy="2" r="4" fill="#b18a53"/></g>`;
    }
    return `<g transform="translate(${x} ${y})"><path d="M-14-10h29v20h-29Z" fill="${p.id==="tag"?"#a48b5b":"#625845"}" stroke="#343124" stroke-width="2"/><path d="M-8-3H7m-15 5h7" stroke="#392823" stroke-width="1.5"/></g>`;
   }).join("");
  let character="",watchHit="";
  if(actor){
   const [x,y]=point(actor.position.x,actor.position.z);
   const yaw=Math.atan2(place.x-actor.position.x,place.z-actor.position.z)-actor.yaw;
   character=`<ellipse cx="${x}" cy="${y}" rx="28" ry="7" fill="#251d1a" opacity=".72"/><g transform="translate(${x-43} ${y-127}) scale(.81)">${A.vector(A.frame(yaw,actor.phase,Settings.get("reducedMotion")),q)}</g>`;
   if(!preview&&W.sight({x:place.x,y:place.eyeY,z:place.z},{...actor.position,y:1.16}))watchHit=hs("countervoice-watch",x-38,y-127,76,117,watching?"Look away from the caretaker":"Keep the caretaker in view");
  }
  const objects=[W.cupboard,W.tankBench,W.ironScreen,W.basin,W.nurseryBench]
   .map((p,i)=>({z:p.z0,draw:bench(p,["#645137","#786449","#525f57","#696656","#735939"][i],i)}));
  if(actor)objects.push({z:actor.position.z,draw:character});
  const ordered=objects.sort((a,b)=>b.z-a.z).map(o=>o.draw).join("");
  return `<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
   <defs><clipPath id="counter-floor-boundary"><path d="M194 263h891l195 457H0Z"/></clipPath><linearGradient id="counter-wall" x2="0" y2="1"><stop stop-color="#1d2624"/><stop offset="1" stop-color="#444235"/></linearGradient>
   <radialGradient id="counter-pool" cx=".59" cy=".56" r=".64"><stop stop-color="#b2a181" stop-opacity=".24"/><stop offset=".95" stop-color="#202822" stop-opacity=".68"/></radialGradient>
   <linearGradient id="counter-wood" x2=".22" y2="1"><stop stop-color="#7b6040"/><stop offset=".26" stop-color="#5a4531"/><stop offset=".55" stop-color="#6b5035"/><stop offset="1" stop-color="#3a3225"/></linearGradient>
   <linearGradient id="counter-clay" x2="1" y2=".36"><stop stop-color="#6d4d3c"/><stop offset=".41" stop-color="#967558"/><stop offset="1" stop-color="#4d3f33"/></linearGradient>
   <linearGradient id="counter-screen" x2=".74" y2="1"><stop stop-color="#879393"/><stop offset=".51" stop-color="#485e5e"/><stop offset="1" stop-color="#3b4943"/></linearGradient>
   <linearGradient id="counter-glass" x2="0" y2="1"><stop stop-color="#182d3d"/><stop offset="1" stop-color="#4e6561"/></linearGradient></defs>
    <g id="layer-back"><path d="M0 0H1280V720H0Z" fill="#1b201e"/><path d="M95 100h1090v437H95Z" fill="url(#counter-wall)"/>
    <path d="M289 143h650v157H289Z" fill="url(#counter-glass)" stroke="#3d473a" stroke-width="9"/>
    ${Array.from({length:8},(_,i)=>`<path d="M${302+i*83} 144v157" stroke="#3f4840" stroke-width="6"/>`).join("")}
    <path d="M289 228H938" stroke="#424c41" stroke-width="7"/>
    <path d="M194 263h891l195 457H0Z" fill="#45463b"/>
    ${q==="low"?"":`<image clip-path="url(#counter-floor-boundary)" opacity=".39" href="art/service-interiors/wet-stone-${q}.webp" x="120" y="320" width="1040" height="398" style="mix-blend-mode:soft-light" preserveAspectRatio="none"/>`}
    <path d="M216 294h838m-885 72h933m-1008 102h1098M455 263l-117 457m244-457-35 457m190-457 107 457m61-457 209 457" stroke="#262c25" stroke-width="2" fill="none"/>
    <path d="M0 0H1280V720H0Z" fill="url(#counter-pool)"/>${hatch}</g>
    <g id="layer-front"><g id="counter-work">${ordered}
    ${preview?"":fixture}<g data-counter-position="${px},${py}">${preview?"":`<ellipse cx="${px}" cy="${py}" rx="12" ry="5" fill="#b9a37e" opacity=".74"/>`}</g></g>
    </g><g id="hotspots">${hit}${watchHit}${controls}${preview?"":hs("countervoice-back",exitBox.x,exitBox.y,exitBox.width,exitBox.height,"Return to the resonance bench")}</g></svg>`;
 };
 const actions={"countervoice-entry":()=>go(id),"countervoice-back":()=>go(home),"countervoice-walk":native,"countervoice-watch":()=>use("watch"),
  ...Object.fromEntries(steps.map((_,i)=>["countervoice-step-"+i,()=>use("move",i)])),
  ...Object.fromEntries(Object.keys(N.label).map(k=>["countervoice-"+k,()=>use(k)]))};
 return Object.freeze({id,owns,linked,listed:()=>enabled()?[id]:[],portal,actions,scene:hs=>art(hs),preview:()=>art(()=>"",true),journal,receipt,objective,hints});
})(Countervoice,CountervoiceActor,CountervoiceNative);

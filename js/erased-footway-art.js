"use strict";
const ErasedFootwayArt=(F=>{
  const R=(x,y,w,h,f,s="none",sw=1,m="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${sw}" ${m}/>`;
  const P=(d,f,s="none",sw=1,m="")=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${m}/>`;
  const E=(x,y,a,b,f,s="none",w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
  const T=(n,art)=>`<g id="v-ef-${n}">${art}</g>`;
  const entrance=[138,199,139,311],arch=[404,158,430,352],opening=[510,164,213,346],yardDoor=[505,165,214,345],c=[483,617,751],slotY=[301,319,290],px=105;
  const shade="url(#ef-wood)",light="url(#ef-blu)",bolt=(x,y)=>E(x,y,4.1,4,"#393029","#9d8261",.7)+P(`M${x-2} ${y+1}l4-2`,"none","#aaa081",1);
  const cut=(id,x,y,w,h)=>`<clipPath id="${id}">${R(x,y,w,h,"white")}</clipPath>`;
  const wallleft=91,walltop=71,wallright=1189,floor=510;
  const defs=q=>`<defs>
    <linearGradient id="ef-wall" x2="25%" y2="100%"><stop stop-color="#504846"/><stop offset="1" stop-color="#282828"/></linearGradient>
    <linearGradient id="ef-ground" x2="0" y2="100%"><stop stop-color="#464238"/><stop offset="1" stop-color="#282622"/></linearGradient>
    <linearGradient id="ef-wood" x2="26%" y2="100%"><stop stop-color="#886c4e"/><stop offset=".28" stop-color="#68523d"/><stop offset=".8" stop-color="#493e32"/><stop offset="1" stop-color="#342d28"/></linearGradient>
    <linearGradient id="ef-blu" x2="20%" y2="100%"><stop stop-color="#566a73"/><stop offset="1" stop-color="#283435"/></linearGradient>
    <linearGradient id="ef-iron" x2="5%" y2="100%"><stop stop-color="#8a7860"/><stop offset="1" stop-color="#46443a"/></linearGradient>
    ${q==="low"?"":`<filter id="ef-yard-edge" x="-10%" y="-15%" width="120%" height="130%"><feGaussianBlur stdDeviation="${q==="high"?3.8:2.2}"/></filter>`}
    <linearGradient id="ef-yard-spill" x2="13%" y2="100%"><stop stop-color="#9ab7ce" stop-opacity=".23"/><stop offset=".56" stop-color="#829aaf" stop-opacity=".12"/><stop offset="1" stop-color="#60788d" stop-opacity="0"/></linearGradient>
    <radialGradient id="ef-contact"><stop stop-color="#0b1011" stop-opacity=".84"/><stop offset="1" stop-color="#151918" stop-opacity="0"/></radialGradient>
    ${q==="low"?"":`<pattern id="ef-grain" width="308" height="308" patternUnits="userSpaceOnUse"><image href="art/erased-footway/planks-${q}.webp" width="308" height="308" preserveAspectRatio="none"/></pattern><pattern id="ef-stone" width="367" height="256" patternUnits="userSpaceOnUse"><image href="art/service-interiors/wet-stone-${q}.webp" width="367" height="256" preserveAspectRatio="none"/></pattern>`}
    </defs>`;
  const matte=(q,d,material,alpha)=>q==="low"?"":P(d,`url(#ef-${material})`,"none",1,`opacity="${alpha}" style="mix-blend-mode:soft-light" pointer-events="none"`);
  function shell(q,step){
    let art=R(0,0,1280,720,"#252628")+R(wallleft,walltop,1098,439,"url(#ef-wall)")+
      matte(q,"M91 71h1098v439H91Z","stone",".66")+
      P("M91 510h1098l91 210H0Z","url(#ef-ground)","#292726",4)+
      matte(q,"M91 510h1098l91 210H0Z","stone",".54");
    for(let i=0;i<7;i++){
      const x=wallleft+142*i;
      art+=P(`M${x} 505l${(i-3)*24} 215`,"none","#332c26",2);
    }
    art+=P("M91 510h1098M62 574h1156M28 651h1220","none","#312b27",2.6);
    for(let j=0;j<18;j++){
      const y=113+j*21,x=95+j%2*38;
      art+=P(`M${x} ${y}H1184`,"none",j%3?"#4e4439":"#584d40",1.1,"opacity=\".69\"");
      for(let i=1;i<7;i++)art+=P(`M${x+i*159} ${y}v${20-j%3}`,"none","#302d28",1.4);
    }
    art+=P("M1099 508q-17-29 20-39t31-39m-20 30q34 8 46-21m-139 71q18-20 39-27t13-21m-741 44q-31-35-54-36","none","#38392c",2.4);
    return art+FixtureLight.hang(step?"ef-back-lamp":"ef-lamp",617,136,{wide:1.14,roof:71,enamel:step?"#454d4c":"#695f48",spill:[617,414,238]});
  }
  function portal(id,d,target,passive){
    const [x,y,w,h]=d,cutId="ef-door-"+id;
    return `<g id="v-ef-${id}" data-wall-frame="${d.join(",")}"><defs>${cut(cutId,x+10,y+11,w-20,h-13)}</defs>`+
      R(x,y,w,h,shade,"#292521",5)+R(x+9,y+9,w-18,h-9,"#313030","#705f4e",2)+
      (passive?"":DoorwayView.slot(target,{x:x+10,y:y+11,width:w-20,height:h-13},{cut:cutId}))+
      P(`M${x-3} 507h${w+6}l3 6H${x-6}Z`,"#7e6a52","#372e26",1.5)+'</g>';
  }
  function rings(t){
    if(!t.pulse)return "";
    const {i,rings,time,static:still}=t.pulse,x=c[i],y=slotY[i];
    let art=R(x-44,y+17,88,14,"#272d2b","#534c3e",1);
    for(let r=0;r<rings;r++){
      const d=time-(r*.29+.11);
      if(still||d>=0)art+=E(x+(r?8:-8),y+24,3.8,3.8,"none","#b9d3c4",1.8);
      if(!still&&d>0&&d<.45)art+=E(x,y,12+d*55,7+d*35,"none",`rgba(192,220,206,${((.45-d)/.45).toFixed(3)})`,2);
    }
    return art;
  }
  function slitArt(t,i){
    const x=c[i],y=slotY[i],p=t.e.panels[i],half=F.slit*px,aperture=half*.54,clip="ef-slit-"+i,[lo,hi]=F.interval(p,t.s.side);
    return `<g data-ef-slit="${i}" data-ef-clear="${F.clear(p,t.s.side)}"><defs>${cut(clip,x-aperture,y-10,2*aperture,20)}</defs>`+
      P(`M${x-half-4} ${y-15}h${2*half+8}l-2 29h-${2*half+4}Z`,"#282724","#9c8063",1.6)+
      R(x-aperture,y-10,2*aperture,20,"#1f2324")+
      `<g clip-path="url(#${clip})">`+
      R(x+lo*px,y-17,(hi-lo)*px,35,p.ring===2?light:"#54574b")+
      P(`M${x+lo*px+7} ${y+11}q8-5 12-13m7 7 6-6m20 10 6-4`,"none",p.ring===2?"#354e56":"#40483e",1.8)+
      R(x+lo*px,y-13,4,26,"#2a3030")+R(x+hi*px-5,y-13,5,26,"#2a3030")+
      (p.ring===2?`<g data-ef-chain="${i}" data-pivot="${x+(lo+hi)*px/2},${y-12}">`+
        P(`M${x+(lo+hi)*px/2} ${y-12}q-5 11 3 24`,"none","#b0ac91",2.1)+
        E(x+(lo+hi)*px/2,y-5,3,4,"none","#7b8275",1.1)+E(x+(lo+hi)*px/2+1,y+2,3,4,"none","#7b8275",1.1)+"</g>":"")+'</g></g>';
  }
  function board(t,q){
    const [x,y,w,h]=arch;
    const uprights=P("M397 153h444l-17 19H414Z",shade,"#302720",4)+
      P("M397 155h30v355h-32Zm416 0h29l2 355h-30Z",shade,"#322922",4)+
      matte(q,"M399 155h441v18H425v336h-26Zm414 17h28v337h-28Z","grain",".85")+
      P("M404 165h423m-423 5v333m426-332v329","none","#b49167",1.45)+
      [[409,173],[826,174],[406,457],[826,457]].map(([a,b])=>bolt(a,b)).join("");
    let a=R(x+20,y+13,w-39,h-16,"#272825");
    for(let i=0;i<3;i++){
      const k=x+22+i*130,b=176+(i%2)*4,outline=`M${k} ${b}h128v326l-73-2-55 2Z`;
      a+=P(outline,shade,"#292520",3)+matte(q,outline,"grain",".9")+
        P(`M${k+6} ${b+6}l-1 313M${k+117} ${b+3}v315M${k+13} ${b+37}q-7 21-2 38m10 116q-11 22-8 71m84-236v29m6 99q-7 56-1 102`,"none","#937354",1.2)+
        P(`M${k+3} 231l123-4v15l-123 4Zm0 199 123 4v15l-123-4Z`,"url(#ef-iron)","#4c3c2f",2)+
        [[k+11,238],[k+116,235],[k+11,438],[k+116,443]].map(([a,b])=>bolt(a,b)).join("")+
        T("knock"+i,slitArt(t,i))+
        T("pull"+i,E(c[i],367,20,13,"#292722","#796447",2)+E(c[i],369,11,10,"none","#a48a62",3)+
        P(`M${c[i]} 357v-9`,"none","#827156",3));
    }
    return uprights+a;
  }
  function plaque(){
    return P("M897 208h185v84H897Z",shade,"#302d28",3)+
      P("M909 276h145m-134-29h129","none","#a69273",1.7)+
      E(924,247,6,6,"#d4b78c")+E(1044,247,6,6,"#d4b78c")+
      P("M964 234h38v28h-38Zm9 9 2-4m16 3 4-4","none","#d6bc96",2)+
      E(975,276,5,5,"none","#b6c6b5",1.7)+E(989,276,5,5,"none","#b6c6b5",1.7)+bolt(903,215)+bolt(1075,284);
  }
  function scene(t,h,q,step=false,passive=false){
    const hs=(id,x,y,w,z,a)=>h("ef-"+id,x,y,w,z,a,"v-ef-"+id);
    let front="",hot="",spill="";
    const ordinary=step?portal("back",entrance,F.room,passive)+portal("to-chalk",yardDoor,F.chalk,passive):portal("out",entrance,F.home,passive);
    if(step){
      const wet=E(878,551,115,24,"url(#ef-contact)")+
        P("M810 480h138l19 14H795Z",shade,"#332921",3)+
        matte(q,"M810 480h138l19 14H795Z","grain",".73")+
        P("M795 494h172v26H795Zm16 26h23l-5 25h-17Zm108 0h20l7 25h-18Z",shade,"#392d25",2)+
        P("M820 489h123m-132 18h141","none","#a28868",1.2);
      spill=P("M519 489h192l172 169-365 29-86-64Z","url(#ef-yard-spill)","none",1,
        `opacity="${q==="high"?".98":q==="medium"?".78":".48"}" data-ef-yard-spill ${q==="low"?"":'filter="url(#ef-yard-edge)"'}`);
      front=wet+
        T("file",t.s.filed?"":
          P("M836 477l64-13 36 18-68 12Z","#b3a183","#4e4237",2)+
          P("M853 477l38-8m-24 15 39-9m-28 12 36-6","none","#75604e",1.5))+
        P("M990 421q58-19 88-38t17-40m-34 52q35 9 54-9m-79 42q13 12 29 10","none","#635845",3.2);
      if(!passive)hot=hs("back",...entrance,"Step back inside the passage")+
        (t.s.open?hs("to-chalk",...yardDoor,"Step directly onto the near bank of the Chalk Yard"):"")+
        (t.s.filed?"":hs("file",824,454,121,54,"Take the chalk-rubbed tally from the bench"));
    }else{
      front=plaque()+
        board(t,q)+(t.s.open?portal("in",opening,F.yard,passive):"")+'<g data-ef-rings>'+rings(t)+'</g>';
      if(!passive){
        hot=hs("out",...entrance,"Return to the Survey Underprint");
        if(t.s.open)hot+=hs("in",...opening,"Step through the boarded passage");
        else{
          for(let i=0;i<3;i++){
            hot+=hs("knock"+i,c[i]-49,slotY[i]-22,98,44,`Tap the ${["left","middle","right"][i]} slit; ${F.clear(t.e.panels[i],t.s.side)?"a gap is visible behind the boards":"the far boards overlap"}`)+
              hs("pull"+i,c[i]-30,343,60,50,`Pull the ${["left","middle","right"][i]} retaining ring`);
          }
          for(const [i,n,x] of [[0,"left",482],[1,"right",745]]){
            front+=T(n,E(x,588,53,16,"url(#ef-contact)")+
              P(`M${x-28} 578h56l10 22h-76Z`,i===t.s.side?"#7c6c4e":"#4d4a3c","#343128",2)+
              P(`M${x+(i?-12:12)} 587h${i?24:-24}m${i?-8:8}-5 ${i?8:-8} 5 ${i?-8:8} 5`,"none","#c9b590",1.8));
            hot+=hs(n,x-39,563,78,46,`Stand at the ${n} chalk mark${i===t.s.side?", currently here":""}`);
          }
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-erased-footway="${step?"step":"boards"}" data-door-wall="${wallleft},${walltop},${wallright},${floor}">${defs(q)}
      <g id="layer-back">${shell(q,step)}</g><g id="layer-mid">${spill+ordinary}<g id="ef-props">${front}</g></g>
      <g id="layer-front"></g><g id="hotspots">${hot}</g></svg>`;
  }
  function bank(h,q){
    // These rails, lips and descendable treads belong to the near bank, in front
    // of its drainage trench. A weak view through the hatch sits behind all of them.
    const id="ef-bank-cut",x=1042,y=555,w=146,height=91;
    const shape="M1067 567h92l47 84h-181Z";
    const art=`<g id="v-ef-to-step" data-ef-near-bank><defs><clipPath id="${id}"><path d="${shape}"/></clipPath></defs>`+
      E(1113,657,104,15,"#222722")+P("M1063 555h100l56 107H1013Z","#584c3d","#222724",4)+
      P(shape,"#202623","#76674d",2.3)+
      DoorwayView.slot(F.yard,{x,y,width:w,height},{cut:id,stageX:1113})+
      P("M1071 571h84l40 73h-163Z","#2b302c","none",1,'opacity=".48"')+
      [0,1,2,3].map(i=>{
        const j=i*19,l=1068-i*9,r=1159+i*10;
        return P(`M${l} ${577+j}h${r-l}l8 8h-${r-l+16}Z`,i%2?"#67594a":"#756552","#3b3730",1.4);
      }).join("")+
      P("M1031 648l38-84m124 84-39-84m-125 62 34-78m135 78-34-78","none","#8d8064",3.4)+
      P("M1028 645v-18m168 18v-18m-133-63v-14m101 14v-14","none","#3c352a",5)+
      (q==="low"?"":P("M1044 638h149m-142-18h122m-116-16h103","none","#a5916d",1.2,'opacity=".54"'))+
      P("M1013 662h206","none","#958061",2.1)+'</g>';
    return {art,hot:h("ef-to-step",1007,545,219,126,"Descend the near-bank steps to the sheltered footway","v-ef-to-step")};
  }
  return {scene,rings,bank};
})(ErasedFootway);

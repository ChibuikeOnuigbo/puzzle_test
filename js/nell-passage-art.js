/* Original 2.5D art. Contact marks and occupied floor do not vary with quality. */
"use strict";
const NellArt=(()=>{
  const joinery={arch:false,leaf:false,stone:"#716655"};
  const sill=500;
  const boxes={
    nellstair:{blindlanding:[74,209,143],nellwork:[312,210,127],nellwest:[506,218,137],nelleast:[766,218,137],nellcover:[1057,209,145]},
    nellwork:{nellstair:[75,194,161]},nellcover:{nellstair:[1030,207,151]},
    nellwest:{nellstair:[1030,207,151]},nelleast:{nellstair:[74,209,146]}
  };
  const sizes={1:"short",2:"medium",4:"long"};
  const describe=lengths=>lengths.map(v=>sizes[v]).join(", ");
  function cuts(x,y,seq,paper="",scale=1){
    return '<g data-nell-cuts="'+seq.join(",")+'" transform="translate('+x+' '+y+') scale('+scale+')">'+(paper?
      '<path d="M-17-22H155l9 19-4 51H-17Z" fill="#b4a47a" opacity=".83" stroke="#433b33" stroke-width="3"/><path d="'+(paper==="release"?"M150-14h-30v7h23v40":"M-12-14h27v7h-20v40")+'" fill="none" stroke="#77513b" stroke-width="3" stroke-dasharray="4 2"/>':
      '<path d="M-19-18H157v63H-19Z" fill="#5e5445" stroke="#342e29" stroke-width="4"/>')+
      seq.map((n,i)=>'<path d="M'+(22+i*49)+' 27v-'+(n*7+4)+'" stroke="'+(paper?"#38302b":"#a2987f")+'" stroke-width="7" stroke-linecap="square"/>').join("")+'</g>';
  }
  // Draw the witness cuts on the floor plane, not on an upright clue card.
  function floorCuts(x,y,seq,high){
    return '<g data-nell-cuts="'+seq.join(",")+'" transform="translate('+x+' '+y+')">'+
      '<path d="M0 0h146l19 46H-25Z" fill="#524a3d" stroke="#352e29" stroke-width="3"/>'+
      '<path d="M-24 46h188m-163-46-27 46m171-45 20 45" stroke="#7e6d54" opacity=".55" fill="none" stroke-width="1.6"/>'+
      seq.map((n,i)=>{
        const u=14+i*48, length=n*6+5, dx=(i-1)*n*1.6;
        return '<path d="M'+u+' 37l'+dx+' -'+length+'" stroke="#211e1c" stroke-width="4.6" stroke-linecap="round"/>'+
          '<path d="M'+(u+2)+' 37l'+dx+' -'+length+'" stroke="#b1a182" stroke-width="1.7" opacity=".82"/>'+
          (high?'<path d="M'+(u-3)+' 38l-7 2m5-6l-5 1" stroke="#ad9271" stroke-width="1" opacity=".6"/>':"");
      }).join("")+'</g>';
  }
  function screen(x,y,scale,wheeled=false){
    return '<g data-nell-screen="'+(wheeled?"across":"parked")+'" transform="translate('+x+' '+y+') scale('+scale+')"><ellipse cx="110" cy="6" rx="132" ry="18" fill="#221d21" opacity=".62"/>'+
      '<path d="M-5-195h220l9 178-224 4Z" fill="#4c5b55" stroke="#242825" stroke-width="8"/><path d="M0-193q32 23 54-1 33 21 50 0 39 22 57-1 35 24 55-2M27-178v144m28-144 2 147m48-148-4 142m62-144 6 149m28-154 5 151" fill="none" stroke="#849085" stroke-width="5" opacity=".58"/>'+
      '<path d="M-5-210V-9m220-203 9 204M-13-207h232M-7-10h30m182 1h36" stroke="#a59a82" stroke-width="7" stroke-linecap="round"/><circle cy="0" r="8" fill="#352d2c"/><circle cx="227" cy="0" r="8" fill="#352d2c"/>'+
      '<path d="M68-79l24-5 11 35-18 9" fill="none" stroke="#b6a891" opacity=".66" stroke-width="2"/></g>';
  }
  function resident(x,y,copy=false,stage=0){
    const q=Settings.get("quality"),fine=q==="high",detail=q!=="low",id=copy?"np-recorded":"np-live";
    const tilt=copy?(stage%2?-3.8:2.4)+stage*.73:-3.7,spread=copy?Math.min(17,stage*5):0;
    const tail=copy?154+stage*1.8:164;
    const shell="M-24-114q11-12 24-12 13 2 24 12l6 40 9 24-17 10-10-4-15 4-31-7 6-19Z";
    const coat=copy?["#332c2e","#50433e","#2b2527"]:["#434844","#718078","#333f3b"];
    const head=copy?["#715f56","#4f3e3c","#36292e"]:["#a38b74","#847061","#5c4d42"];
    const finish=(c,a)=>`<stop offset="${a}" stop-color="${c}"/>`;
    const grain=Array.from({length:fine?44:17},(_,i)=>{
       const gx=-31+(i*37)%62,gy=-117+i*23%73;
       return `<path d="M${gx} ${gy}l${i%4-2} ${2+i%5}" fill="none" stroke="${i%5?"#1d2021":"#cab694"}" stroke-width="${.52+i%4*.13}" opacity="${i%5?.39:.46}"/>`;
    }).join("");
    const grease=copy?`<g data-nell-residue>
      <path d="M14-103q8 8 7 16l6 10-4 8-15-1 2-10 5-7 1-11Z" fill="#482729"/>
      <path d="M17-96q4 4 3 8l5 10-6 5-8-1 5-6 2-6Z" fill="#733e35" opacity=".78"/>
      <path d="M0-58q18-6 23 3l5 5-8 6-12-3-7 4-12-7Z" fill="#573234" opacity=".84"/>
      ${fine?'<path d="M18-92l3 8m-3 11 4-2M10-50l8 1" stroke="#a26553" stroke-width="1.17" fill="none" opacity=".77"/>':""}</g>`:"";
    return `<g data-nell-resident="${copy?"copy":"witness"}" data-nell-copy-pose="${copy?stage:"witness"}" transform="translate(${x} ${y}) scale(${copy?.94+stage*.12:1})">
      <defs>
        <linearGradient id="${id}-coat" x2="38%" y2="100%">${finish(coat[1],0)+finish(coat[0],.49)+finish(coat[2],1)}</linearGradient>
        <linearGradient id="${id}-head" x2="38%" y2="91%">${finish(head[0],0)+finish(head[1],.53)+finish(head[2],1)}</linearGradient>
        <clipPath id="${id}-silhouette"><path d="${shell}"/></clipPath>
      </defs>
      <ellipse cx="-3" cy="1" rx="41" ry="8.4" fill="#231d20" opacity=".74" data-nell-floor-contact/>
      <ellipse cx="-19" cy="1.2" rx="15" ry="3.3" fill="#221e1f" opacity=".76"/>
      <ellipse cx="18" cy=".6" rx="15" ry="3.4" fill="#221e1f" opacity=".78"/>
      <path d="M-18-53l-7 40-1 6-12 4 2 4h27l6-53Zm24 3 7 38-5 10h26l3-3-13-7-3-39Z" fill="#302a29" stroke="#242124" stroke-width="2.8"/>
      <path d="M-29-6q9 2 17-2l3 7h-25m49-4q9 2 17-2" stroke="#70645a" stroke-width="1.05" fill="none" opacity=".74"/>
      <path d="${shell}" fill="url(#${id}-coat)" stroke="#282326" stroke-width="3.2"/>
      ${detail?`<g clip-path="url(#${id}-silhouette)" data-nell-woven-detail>${grain}</g>`:""}
      <path d="M-22-109l13 17-9 18m38-37-10 21 11 17m-34-31q4 20 12 26v28" fill="none" stroke="${copy?"#927a6a":"#c5b49a"}" stroke-width="1.4" opacity=".69"/>
      <path d="M-18-72l-6 16 13-5m9-4-3 12m9-16 4 18m-29 3 11-6 5 6 8-4 14 6" stroke="#2a2529" stroke-width="2.2" fill="none"/>
      ${grease}
      <g transform="translate(-23 -111)" data-nell-wrist="left"><path d="M0 0q-5 13 ${-7-spread} 22l${2-spread*.14} 18 11 1 4-16 5-22Z" fill="url(#${id}-coat)" stroke="#2d2728" stroke-width="2.3"/><path d="M${-5-spread} 33l6 2 1 9-3 5-3-2-1-9Z" fill="${head[1]}" stroke="#402f2a" stroke-width="1.05"/></g>
      <g transform="translate(23 -109)" data-nell-wrist="right"><path d="M0 0q13 7 ${9+spread} 27l-6 14-9-3 5-15-5-20Z" fill="url(#${id}-coat)" stroke="#2d2728" stroke-width="2.4"/>
      <path d="M${3+spread} 34l6 4-1 7-4 6-2-3 1-6-3 2Z" fill="${head[1]}" stroke="#402f2a" stroke-width="1.05"/></g>
      <path d="M-8-132h17l3 17-10 7-12-7Z" fill="${head[2]}" stroke="#42332f" stroke-width="2"/>
      <g data-nell-head-borne transform="rotate(${tilt} 1 -129)">
       <path d="M-17-${tail-9}l5-7 10-4 11 2 11 8 1 17-5 14-12 9-13-3-10-11-3-17Z" fill="url(#${id}-head)" stroke="#302828" stroke-width="3.1"/>
       <path d="M-17-149q-4-12 9-16 13-8 29 10l-1 11-6-12-10 2-11-2-7 14Z" fill="${copy?"#272426":"#453a31"}"/>
       <path d="M-12-143q4-3 7-.6m11 0q3-2 7 1m-10 2 2 6-4 1" fill="none" stroke="#352a28" stroke-width="1.37"/>
       ${copy?`<path d="M14-154l-3 7 3 4-5 8 7 4-4 5" stroke="#473032" stroke-width="2.3" fill="none"/>
         <g data-nell-jaw-seep><path d="M0-131q4-2 10-2l2 2-3 6 1 4-5 4-3-3 1-7Z" fill="#713b34" stroke="#412628" stroke-width="1.1"/>
         ${detail?'<path d="M6-131l1 3-1 7" fill="none" stroke="#aa6758" stroke-width=".9" opacity=".76"/>':""}</g>`:
       '<path d="M-4-132l5-1 4 1" stroke="#756052" fill="none" stroke-width="1.1"/>'}
      </g>
      <path d="M-18-109l11 8 7-5 7 14 11-16" stroke="${copy?"#ae8768":"#c09c7a"}" stroke-width="1.25" fill="none"/>
      ${[0,1,2].map(i=>`<circle cx="${4-i*.77}" cy="${-87+i*9}" r="1.75" fill="#80684b"/>`).join("")}
    </g>`;
  }
  function radiator(x,y,high,scale=1){
    return '<g data-nell-landmark="cracked-radiator" transform="translate('+x+' '+y+') scale('+scale+')"><ellipse cx="78" cy="111" rx="100" ry="13" fill="#2e292a" opacity=".55"/>'+
      '<path d="M15 84v22m126-23v23M14 82H-9v23m145-74h28v55" stroke="#545549" stroke-width="9" fill="none"/>'+
      Array.from({length:9},(_,i)=>'<rect x="'+(i*16)+'" y="0" width="19" height="97" rx="8" fill="'+(i%2?"#6b6959":"#777365")+'" stroke="#3f3e39" stroke-width="3"/>'+(high?'<path d="M'+(i*16+5)+' 11v64" stroke="#8c8270" stroke-width="2" opacity=".48"/>':"")).join("")+
      '<path d="M38 13l12 24-6 17 9 19-3 14m-4-48 10 7M154 29h20" stroke="#b9a17a" stroke-width="3" fill="none"/><circle cx="174" cy="29" r="6" fill="#82674b"/></g>';
  }
  // Return views use the same dimensions and repeat the actual lamp,
  // bench/rail and radiator landmarks of the destination. No child SVG
  // or foreground prop escapes the casing's inset aperture.
  function workshopSight(to,b,q){
    const w=b.width,h=b.height,t=w/2,n=Math.max(12,w*.12),
      rear=w*.30,v=h*.62,x=t-rear/2;
    const isWork=to==="nellwork",rich=q!=="low";
    return '<g data-nell-destination="'+to+'" pointer-events="none">'+
      '<path d="M'+n+' '+n+'h'+(w-n*2)+'v'+(h-n)+'H'+n+'Z" fill="#262b28"/>'+
      '<path d="M'+n+' '+n+'L'+x+' '+(h*.24)+'h'+rear+'L'+(w-n)+' '+n+'Z" fill="#171d1d"/>'+
      '<path d="M'+n+' '+n+'L'+x+' '+(h*.24)+'v'+(v-h*.24)+'L'+n+' '+h+'Z" fill="#30332c"/>'+
      '<path d="M'+(w-n)+' '+n+'L'+(x+rear)+' '+(h*.24)+'V'+v+'L'+(w-n)+' '+h+'Z" fill="#202824"/>'+
      '<path d="M'+x+' '+(h*.24)+'h'+rear+'V'+v+'H'+x+'Z" fill="'+(isWork?"#48483a":"#37443c")+'"/>'+
      '<path d="M'+n+' '+h+'L'+x+' '+v+'h'+rear+'L'+(w-n)+' '+h+'Z" fill="#494032"/>'+
      [0,.25,.54,.83].map(e=>{const a=x+(n-x)*e,y=v+(h-v)*e;return '<path d="M'+a+' '+y+'H'+(w-a)+'" stroke="#222321" opacity=".72" stroke-width="1.15"/>';}).join("")+
      '<path d="M'+t+' '+(h*.14)+'v'+(h*.16)+'m-'+(w*.082)+' 3.5h'+(w*.164)+'" fill="none" stroke="#c6a975" stroke-width="2"/>'+
      '<ellipse cx="'+t+'" cy="'+(h*.32)+'" rx="'+(w*.087)+'" ry="2.7" fill="#edc587" opacity=".62"/>'+
      (isWork?'<path d="M'+(t-w*.19)+' '+(h*.573)+'h'+(w*.38)+'l3 6h-'+(w*.43)+'Z" fill="#755f45"/><path d="M'+(t-w*.16)+' '+(h*.601)+'v'+(h*.10)+'m'+(w*.32)+' -'+(h*.10)+'v'+(h*.10)+'" stroke="#514137" stroke-width="3"/>':
       '<path d="M'+(t-w*.14)+' '+(v-.14*h)+'h'+(w*.28)+'v'+(h*.141)+'h-'+(w*.28)+'Z" fill="#625947"/><path d="M'+(t-w*.104)+' '+(v-h*.12)+'v'+(h*.10)+'m4-'+(h*.10)+'v'+(h*.10)+'m4-'+(h*.10)+'v'+(h*.10)+'" stroke="#383833" stroke-width="1.4"/>')+
      (rich?'<path d="M'+n+' '+h+'L'+x+' '+v+'m'+rear+' 0 '+(w-n-x-rear)+' '+(h-v)+'" stroke="#8f7c60" opacity=".35" stroke-width="1.6"/>':"")+
      '</g>';
  }
  function workbenchWall(q){
    const high=q==="high",rich=q!=="low";
    const floor='M0 503h1280v217H0Z',back='M0 91h1280v409H0Z';
    return '<g data-nell-workshop-finish="'+q+'" pointer-events="none"><defs>'+
      '<linearGradient id="np-work-damp" x2="0" y2="100%"><stop stop-color="#332f2a"/><stop offset=".38" stop-color="#464237"/><stop offset=".82" stop-color="#343e38"/><stop offset="1" stop-color="#232d2a"/></linearGradient>'+
      '<radialGradient id="np-work-bounce" cx="51%" cy="22%" r="61%"><stop stop-color="#c38f58" stop-opacity=".32"/><stop offset="1" stop-color="#5b6d6e" stop-opacity="0"/></radialGradient>'+
      '<linearGradient id="np-skirting" x2="0" y2="100%"><stop stop-color="#605747"/><stop offset=".28" stop-color="#39382e"/><stop offset="1" stop-color="#232622"/></linearGradient>'+
      '<radialGradient id="np-work-corners"><stop offset=".28" stop-color="#171a19" stop-opacity="0"/><stop offset="1" stop-color="#0e1416" stop-opacity=".55"/></radialGradient>'+
      '<clipPath id="np-work-wall-mask"><path d="'+back+'"/></clipPath><clipPath id="np-work-floor-mask"><path d="'+floor+'"/></clipPath></defs>'+
      '<path d="'+back+'" fill="url(#np-work-damp)"/>'+
      (rich?'<g clip-path="url(#np-work-wall-mask)"><path d="'+back+'" fill="url(#np-grain)" opacity="'+(high?.35:.24)+'" style="mix-blend-mode:soft-light"/></g>':"")+
      '<path d="'+floor+'" fill="#3b342a"/>'+
      (rich?'<g clip-path="url(#np-work-floor-mask)">'+[0,1,2,3].map((i)=>{
       const bd=[503,572,641,700,720],w=bd[i+1]-bd[i],tile=192+i*55;
       return '<svg x="0" y="'+bd[i]+'" width="1280" height="'+w+'" overflow="hidden">'+
        Array.from({length:Math.ceil(1330/tile)},(_,j)=>'<image href="art/service-interiors/wet-stone-'+q+'.webp" transform="'+(j%2?'translate('+(2*j*tile+tile)+' 0) scale(-1 1)':'')+'" x="'+(j*tile)+'" y="'+(-3-i%2*10)+'" width="'+(tile+1)+'" height="'+(w+16)+'" preserveAspectRatio="none" opacity="'+(high?.32:.24)+'"/>').join("")+'</svg>';
      }).join("")+'</g>':"")+
      '<path d="M0 472h1280v29H0Z" fill="url(#np-skirting)"/>'+
      '<path d="M0 475h1280m0 17H0" fill="none" stroke="#92816a" opacity=".42" stroke-width="2"/>'+
      '<path d="M0 504h1280" stroke="#222722" opacity=".66" stroke-width="2"/>'+
      '<path fill="none" d="M0 573h1280M0 641h1280M0 700h1280M139 720l241-220m79 220 75-220m263 220-80-220m413 220-266-220" stroke="#1f221e" opacity=".53" stroke-width="3"/>'+
      '<path d="'+back+'" fill="url(#np-work-bounce)"/>'+
      '<path d="M0 0h1280v720H0Z" fill="url(#np-work-corners)"/>'+
      (high?Array.from({length:24},(_,i)=>{
       const x=14+(i*97%1217),y=202+(i*31%238);
       return '<path d="M'+x+' '+y+'q8 -2 13 0l3 '+(11+i%13)+'-9 8-4 -7Z" fill="'+(i%3?"#29312b":"#8c795e")+'" opacity=".17"/>';}).join(""):"")+
      '<path d="M345 530q106-13 198-1l-41 17-164 12-33-12Z" fill="#4d2925" opacity=".46"/>'+
      (rich?'<path d="M349 539q63-12 113-6l-26 8-98 8-16-3Z" fill="#63382e" opacity=".59"/><path d="M377 537l19-3m18-1 11-1m16 4 14-3" stroke="#936052" stroke-width="1.2" opacity=".56"/>':"")+
      '</g>';
  }
  function benchCloth(on,q,tray){
    const fine=q==="high",base='M409 425Q419 420 425 418q12 2 16 1l4 7 15 4-4 9-14 3-9-4-18 3-9-6Z',
      up='M410 428l9-11 12-29 12 7 1 10 8 10-8 4 1 10-7 6-12-2-10 3Z',d=on?up:base,c=on?"#8c7160":"#8c8171";
    return '<g id="np-work-cloth" data-nell-bench-rag data-nell-cloth-raised="'+on+'">'+
      '<defs><clipPath id="np-rag-shape"><path d="'+d+'"/></clipPath><linearGradient id="np-rag-col" x2="66%" y2="100%"><stop stop-color="'+c+'"/><stop offset=".52" stop-color="#776656"/><stop offset=".83" stop-color="#62534a"/><stop offset="1" stop-color="#3d3230"/></linearGradient></defs>'+
      '<ellipse cx="428" cy="443" rx="38" ry="5" opacity=".54" fill="#201c1b"/>'+tray+
      (on?'<g data-nell-tray-print><path d="M418 429q11-7 23-2l5 7-9 6-18-2-5-5Z" fill="#533330"/><path d="M420 432l10-4 9 4-7 4-12-1 4-3" fill="none" stroke="#a26b51" stroke-width="1.1" opacity=".81"/><path d="M437 432l7-4" stroke="#c49d6d" stroke-width=".85"/></g>':"")+
      '<g data-nell-rag-fold><path d="'+d+'" fill="url(#np-rag-col)" stroke="#40342e" stroke-width="1.25"/>'+
      (fine?'<g clip-path="url(#np-rag-shape)"><path d="M411 417q21 26 45 10m-50 0q19 -13 46 -16m-37 -11 29 28m-35 -22 36 35" fill="none" stroke="#c7ae91" opacity=".38" stroke-width=".6"/></g>':"")+
      '<path data-nell-rag-tip d="'+(on?"M430 392q0 15-6 28l-9 12m26-33-2 11 4 6":"M413 432q10-5 25-5 8 4 17 5m-30 4 12-1")+'" fill="none" stroke="#bb9b7c" opacity=".56" stroke-width="1.19"/></g></g>';
  }
  function scene(hs,r,s,e,live){
    let mid="",spots="";
    const add=(id,x,y,w,h,label,art)=>{
      mid+='<g id="v_np-'+id+'">'+art+'</g>';
      spots+=hs("np-"+id,x,y,w,h,label,"v_np-"+id);
    };
    // Text alternative for these visible, non-interactive clues.
    const clue=(kind,label,art)=>'<g data-nell-clue="'+kind+'" aria-hidden="true" data-reading="'+label+'">'+art+'</g>';
    const quality=Settings.get("quality"),high=quality==="high";
    const density=high?51:quality==="medium"?21:0;
    const liftCloth=State.flag(HouseCleanup.liftRag.ajar)===true;
    const walk=r==="nellstair",table=r==="nellwork",look=walk&&s.down,hide=r==="nellcover";
    const bay=r==="nellwest"||r==="nelleast";
    for(const [to,[x,y,w]] of Object.entries(boxes[r])){
      if(look&&to!=="blindlanding"&&to!=="nellcover")continue;
      const b={x,y,width:w,height:sill-y};
      const id="np-go-"+to;
      if(live(r,to)){
        const trim=Math.min(11,w*.081)+2;
        const portal=r==="nellwork"||to==="nellwork"?
          workshopSight(to,b,quality):null;
        mid+='<g data-wall-frame="'+[x-trim,y-trim,w+trim*2,sill-y+trim].join(",")+'">'+
          RoomArt.threshold(id,b,portal?{...joinery,apertureDetail:portal}:joinery)+'</g>';
        const detail=to==="nellcover"?'<path d="M28 16h96v175l-41-9-31 7-24-5Z" fill="#414a43"/><path d="M51 20v164m20-164q11 80 6 163m21-161 6 165" fill="none" stroke="#697063" stroke-width="4" opacity=".57"/>':
          to==="blindlanding"?'<path d="M16 244h112m-111-15h114m-111-14h110" stroke="#8a7161" stroke-width="4" opacity=".49"/>':"";
        if(detail)mid+='<g transform="translate('+x+' '+y+')" clip-path="url(#v-'+id+'-joinery-opening)">'+detail+'</g>';
        if(walk&&(to===e.real||to===e.copy)){
          mid+='<path data-nell-sill-shadow d="M'+(x+4)+' 497h'+(w-8)+'l22 24h-'+(w+13)+'Z" fill="#211c21" opacity=".75"/>'+
            '<path data-nell-thread d="M'+(x+34)+' 249q-9 18 8 37" stroke="#a79171" stroke-width="2.5" fill="none"/>';
        }
        spots+=RoomArt.doorHit(hs,id,b,"Go to "+ROOM_CONFIG[to].name);
      }else if(walk&&s.missing===to){
        mid+='<g data-nell-void="'+to+'"><path d="M'+x+' 499V227h'+w+'v272" fill="#3c3c37" stroke="#77695b" stroke-width="3"/><path d="M'+x+' 419h'+w+'m-'+w+' 36h'+w+'" stroke="#71685e" stroke-width="3"/><path data-nell-still-thread d="M'+(x+34)+' 249v37" stroke="#a79171" stroke-width="2.5"/></g>';
      }
    }
    if(walk){
      mid+=radiator(664,424,high,.52);
      if(!look&&s.alarm&&!s.missing){
        const [x,,w]=boxes[r][e.copy];
        mid+=resident(x+w/2+(1-s.shade.x)*10,498,true,s.shade.pose);
      }
      if(!look){
        add("board",603,525,172,91,"Face the floor controls",'<path d="M605 583l35-40h106l31 40-7 12H613Z" fill="#252326" opacity=".64"/><path d="M611 576l32-36h100l30 36-8 8H617Z" fill="#615340" stroke="#8c7a5f" stroke-width="3"/><path d="M642 568h98m-79-13h61" stroke="#39352d" stroke-width="4"/><circle cx="633" cy="568" r="3" fill="#ab9a79"/><circle cx="754" cy="567" r="3" fill="#ab9a79"/>');
        if(s.missing)add("restore",931,362,87,132,"Pull the reopening lever",'<path d="M945 426h56v58h-56Z" fill="#534945" stroke="#2b2927" stroke-width="5"/><path d="M970 452l26-43" stroke="#bb9972" stroke-width="8" stroke-linecap="round"/>');
      }else{
        mid+=FurnitureArt.table("nell-floor",{x:400,y:355,w:557,depth:45,splay:16,floor:544,style:"workshop",material:"oak"});
        add("board",592,195,170,103,"Look up at the two bays",'<path d="M603 241h150l-24 30H628Z" fill="#6d6253" stroke="#a08a6e" stroke-width="3"/><path d="M672 258l8-13 8 13" stroke="#c0aa86" stroke-width="4" fill="none"/>');
        ["nellwest","nelleast"].forEach((b,i)=>{
          const x=515+i*214;
          add("select-"+b,x-61,393,138,104,"Set hook for "+ROOM_CONFIG[b].name,
            '<path d="M'+(x-58)+' 396h122l7 72H'+(x-67)+'Z" fill="'+(s.selected===b?"#897456":"#5f594e")+'" stroke="#382e2d" stroke-width="5"/>'+
            cuts(x-45,402,b===e.real?e.trace:e.wrong,"",.66));
        });
        if(s.mounted)add("fold",601,529,173,112,"Lower the fold catch"+(s.alarm?", "+s.alarm+" of 3 warnings":""),
          '<path d="M631 594l110-2-12-48h-85Z" fill="#756047" stroke="#362b28" stroke-width="5"/><path d="M666 574h37l5-16h-49Z" fill="#b49164"/>'+
          [0,1,2].map(i=>'<circle cx="'+(656+i*27)+'" cy="613" r="5" fill="'+(s.alarm>i?"#cb7e69":"#5e5852")+'"/>').join(""));
      }
    }else if(table){
      mid+=FurnitureArt.table("nell-bench",{x:363,y:401,w:591,depth:55,splay:26,floor:563,style:"workshop",material:"oak"});
      mid+='<g data-nell-bench-hardware pointer-events="none">'+
        '<path d="M858 425q31-9 64-4l-8 22-58 3-14-7Z" fill="#3e2b20" opacity=".64"/>'+
        '<path d="M858 421l55-5 9 6-9 16-62 5-11-6 6-10Z" fill="#615245" stroke="#2d2722" stroke-width="2"/>'+
        '<path d="M850 434l61-7 4 4-4 4-57 6Z" fill="#2e2b26"/>'+
        '<path d="M872 425l-8 10m26-11-14 11m32-13-14 10" stroke="#9a8564" stroke-width="2"/>'+
        '<path d="M862 433l7-5 4 1m14 2 6-3 6 1m-51 12 35-4" stroke="#b39268" stroke-width="1" fill="none"/>'+
        '<path d="M384 529l16-4 11 3-7 11-26 8-10-2Z" fill="#372c28" opacity=".84"/>'+
        '<path d="M381 528l16-4 8 1-4 5-17 8-10 0Z" fill="#756655" stroke="#3a3028" stroke-width="1.3"/>'+
        (quality==="low"?'':'<path d="M846 436q23-4 37-4m18-11 11-1m-528 116 12-6" fill="none" stroke="#bba079" stroke-width="1.1" opacity=".67"/>')+'</g>';
      const tray=quality==="low"?
        '<path d="M393 434l8-24h49l13 24-8 10h-57Z" fill="#514039" stroke="#2c2822" stroke-width="2.5"/>'+
        '<path d="M397 433h63l-5 9h-54Z" fill="#6c4f3d"/>'+
        '<path d="M406 424v-8l4-3v-3h5v3l3 3v8Zm12 2v-5l4-3h3l3 3v5Z" fill="#917747"/>'+
        '<path d="M425 427q8-11 19-11l1 5-15 7Z" fill="none" stroke="#322923" stroke-width="2.5"/>'+
        '<path d="M441 429q6-5 12-2l6 14-12 4-6-9Z" fill="#827360"/>'+
        '<path d="M449 434l4 1-3 2Z" fill="#6f3938"/>':
        '<image data-nell-tray-material href="art/nell-work/strap-tray-'+quality+'.webp" x="389" y="406" width="79" height="41" preserveAspectRatio="none"/>';
      add("rag",389,390,80,61,liftCloth?"Lay the old cloth back on the tray":"Lift the corner of the stained cloth",
        benchCloth(liftCloth,quality,tray));
      if(!s.film)add("film",471,385,135,68,"Take the lift film",'<path d="M476 414l105-20 17 29-108 21Z" fill="#bdab80" stroke="#554535" stroke-width="4"/><path d="M488 419l88-17" stroke="#dcc494" stroke-width="3"/>');
      if(s.film&&s.frame&&!s.mounted)add("mount",584,360,240,100,"Clip the lift film into the frame",'<path d="M608 370h192l-11 63H594Z" fill="#6d634f" stroke="#b59c74" stroke-width="6"/><path d="M610 416h177" stroke="#d2b588" stroke-width="5"/>');
      if(s.mounted){
        const current=s.reverse?e.rear:e.trace;
        // Two feet sit on the oak plane. The film turns within this holder;
        // its shaft and handle stay connected to the stand on both faces.
        const detailed=quality!=="low";
        mid+='<g data-nell-film-stand data-nell-film-face="'+(s.reverse?"release":"contact")+'">'+
          '<defs><linearGradient id="np-iron" x2="14%" y2="100%"><stop stop-color="#817961"/><stop offset=".21" stop-color="#62584a"/><stop offset=".56" stop-color="#343a31"/><stop offset="1" stop-color="#272723"/></linearGradient>'+
          '<linearGradient id="np-stand-edge" x2="20%" y2="100%"><stop stop-color="#b2a179"/><stop offset=".19" stop-color="#846d49"/><stop offset=".89" stop-color="#503a2b"/><stop offset="1" stop-color="#3d3328"/></linearGradient>'+
          '<clipPath id="np-plate-finish"><path d="M599 291h195v83H599Z"/></clipPath>'+
          (detailed?'<pattern id="np-bench-metal" width="37" height="80" patternUnits="userSpaceOnUse"><image href="art/nell-lift/iron-'+quality+'.webp" width="37" height="80"/></pattern>'+
            '<pattern id="np-frame-grain" width="196" height="15" patternUnits="userSpaceOnUse"><image href="art/nell-lift/frame-'+quality+'.webp" width="196" height="22"/></pattern>':"")+'</defs>'+
          '<ellipse cx="695" cy="420" rx="126" ry="11" fill="#191614" opacity=".64"/>'+
          '<path data-nell-foot="left" d="M590 410h52l7 5v10h-58l-5-5Z" fill="#3c382e" stroke="#28231f" stroke-width="2.2"/>'+
          '<path data-nell-foot="right" d="M766 410h60l7 5v10h-65l-5-5Z" fill="#3c382e" stroke="#28231f" stroke-width="2.2"/>'+
          '<path d="M593 413h45m132 0h51" stroke="#9d835a" stroke-width="1.7" opacity=".65"/>'+
          '<path d="M600 413l19-73 15 3-14 66Zm218 0-28-76-18 4 25 68Z" fill="url(#np-iron)" stroke="#28241f" stroke-width="3"/>'+
          (detailed?'<path d="M603 409l17-67 14 1-14 66Zm212 0-25-70-16 3 25 67Z" fill="url(#np-bench-metal)" opacity=".62" style="mix-blend-mode:soft-light"/>':"")+
          '<path d="M605 409l18-63m152 1 26 62" stroke="#a18a66" fill="none" stroke-width="2" opacity=".67"/>'+
          '<path d="M587 338h28m164 0h25" stroke="#2d2720" stroke-width="10" stroke-linecap="round"/>'+
          '<path d="M586 335h28m165 0h24" stroke="#b0905e" stroke-width="4" stroke-linecap="round"/>'+
          [[596,416],[638,416],[770,416],[823,416]].map(([x,y])=>'<ellipse data-nell-foot-bolt cx="'+x+'" cy="'+y+'" rx="3.6" ry="1.95" fill="#aaa07f" stroke="#26241d" stroke-width=".75"/><path d="M'+(x-2)+' '+y+'h4" stroke="#4a4030" stroke-width=".72"/>').join("")+
          '<g data-nell-turn-leaf><path d="M595 294l7-7h190l8 9v81H595Z" fill="#3a3127" stroke="#1f1d19" stroke-width="4"/>'+
          '<path d="M599 291h195v83H599Z" fill="url(#np-stand-edge)" stroke="#221c18" stroke-width="2.8"/>'+
          (detailed?'<path d="M599 291h195v83H599Z" fill="url(#np-frame-grain)" clip-path="url(#np-plate-finish)" opacity=".60" style="mix-blend-mode:soft-light"/>':"")+
          '<path d="M606 299h180v67H606Z" fill="#3c372d" stroke="#251f1d" stroke-width="2"/><path d="M604 296h185v71H604Z" fill="none" stroke="#9e855d" stroke-width="1.3"/>'+
          '<g data-nell-leaf-hinges><path d="M600 306h12v12h-12Zm0 40h12v12h-12Z" fill="#aa8e54" stroke="#6d5237" stroke-width="1"/><path d="M605 307v10m0 30v10" stroke="#594936" stroke-width="2"/></g>'+
          [605,788].map(x=>[300,363].map(y=>'<circle cx="'+x+'" cy="'+y+'" r="3.1" stroke="#302d23" stroke-width="1.2" fill="#b6a485"/><path d="M'+(x-2)+' '+(y+1)+'l4 -2" stroke="#614d36" stroke-width="1.1"/>').join("")).join("")+
          (high?'<path d="M610 369h171m-171-75 42 1m77 .5 33 1m-153 66 14 3" stroke="#b29a69" fill="none" opacity=".43" stroke-width="1.3"/>':"")+
          clue("lift","Mounted lift: "+describe(current)+(s.reverse?". Release face.":". Contact face."),cuts(626,319,current,s.reverse?"release":"contact"))+'</g></g>';
        add("turn",773,315,92,107,"Turn the mounted lift over",
          '<path d="M800 338h13l10 28h17" fill="none" stroke="#33271e" stroke-width="10" stroke-linejoin="round"/>'+
          '<path d="M800 337h13l10 28h17" fill="none" stroke="#a78557" stroke-width="4" stroke-linejoin="round"/>'+
          '<circle cx="806" cy="338" r="9.1" fill="#6b5b43" stroke="#30281f" stroke-width="3"/>'+
          '<circle cx="806" cy="338" r="6" fill="#ad8f64" stroke="#cfaf7b" stroke-width="1.2"/>'+
          '<path d="M831 373l10-16 10 4-10 18Z" fill="#644b38" stroke="#2a211b" stroke-width="2"/>'+
          '<path d="M834 372l8-13 4 1m-9 15-2-1" stroke="#b08d61" opacity=".71" fill="none" stroke-width="1.3"/>');
      }
      if(quality!=="low")mid+='<g data-nell-apron-scars pointer-events="none"><path d="M418 459l22 2 10-3m119 1 56-1m117 0 9 2 11-2m85 1 35-1" stroke="#221e18" stroke-width="1.2" opacity=".65"/><path d="M504 458l11-1m213 2 28-2m114 1 15-1" stroke="#b78c63" stroke-width="1" opacity=".57"/></g>';
      if(quality!=="low")mid+='<g data-nell-bench-wear pointer-events="none"><path d="M374 425l40-2m425 6h44m-453 11 14-2m264 13 59-1m90-36 43 3" stroke="#4a3729" stroke-width="1.6" opacity=".78"/><path d="M372 440l63-3m300 8h52m103-26 34-1" stroke="#b3986d" opacity=".52" stroke-width="1.5"/><ellipse cx="408" cy="434" rx="14" ry="5" fill="none" stroke="#756043" opacity=".7" stroke-width="1.4"/></g>';
      if(s.nell===3&&!s.filed)add("file",397,474,172,71,"Keep the returned coat hem",'<path d="M416 489l128-7-1 34-122 13Z" fill="#8d7160" stroke="#4f3a34" stroke-width="4"/><path d="M427 510l105-11" stroke="#d4b198" stroke-width="4" stroke-dasharray="4 7"/>');
    }else if(hide){
      mid+=screen(452,506,1.4);
      if(!s.frame)add("frame",305,367,131,108,"Take the hinged wooden lift frame",'<path d="M321 395l79-14 19 63-82 18Z" fill="none" stroke="#b4956e" stroke-width="9"/><path d="M330 406l72-15m-66 43 76-12" stroke="#715540" stroke-width="3"/>');
      if(s.alarm)add("cover",470,337,304,171,"Hide fully behind the curtain",'<path d="M462 361q135 41 310-7v131l-21 17H478Z" fill="#3e4a45" stroke="#65776b" stroke-width="4"/>');
    }else if(bay){
      const original=r===e.real, lengths=original?e.trace:e.wrong;
      const boardX=original?448:641;
      mid+=clue("sill","Floor cuts: "+describe(lengths),floorCuts(boardX,513,lengths,high));
      if(!original){const x=715-s.shade.x*113;
        add("copy",x-54,312,111,166,"Look at the empty coat",resident(x,501,true,s.shade.pose));
      }
      if(original&&s.nell<3){
        if(s.nell===0)add("speak",593,316,129,148,"Talk to Nell",resident(649,502));
        else if(s.nell===1){mid+=resident(372,498);add("screen",678,233,197,226,"Wheel the privacy screen across the track",screen(681,489,.91));}
        else {add("escort",692,300,170,144,"Lead Nell behind the privacy screen",resident(767,501));mid+=screen(660,493,.89,true);}
      }
      if(original&&s.nell===3)mid+=screen(658,493,.89,true);
    }
    const grain=Array.from({length:table?Math.round(density*.41):density},(_,i)=>'<path d="M'+(55+i*163%1170)+' '+(116+i*59%548)+'l'+(4+i%21)+' '+(i%5-1)+'"/>').join("");
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-nell-room="'+r+'" data-door-wall="0,0,1280,500" data-nell-view="'+(look?"floor":"front")+'"><defs>'+
     '<linearGradient id="np-wall" x2="0" y2="1"><stop stop-color="#333632"/><stop offset="1" stop-color="#555951"/></linearGradient><linearGradient id="np-floor" x2="0" y2="1"><stop stop-color="#53514a"/><stop offset="1" stop-color="#373435"/></linearGradient>'+
     (density?'<pattern id="np-grain" width="341" height="341" patternUnits="userSpaceOnUse"><image href="art/blind-landing/plaster.webp" width="341" height="341"/></pattern>':"")+'</defs>'+
     '<g id="layer-back"><rect width="1280" height="720" fill="url(#np-wall)"/><path d="M0 498h1280v222H0Z" fill="url(#np-floor)"/>'+
     (density?'<path d="M0 82h1280v416H0Z" fill="url(#np-grain)" style="mix-blend-mode:multiply" opacity=".29"/>':"")+
     '<path d="M0 174h1280M0 489h1280M0 510h1280M0 579h1280M0 644h1280M160 720l271-212m43 212 103-212m230 212-86-212m384 212-232-212" fill="none" stroke="#393735" stroke-width="5"/>'+
     (table?workbenchWall(quality):"")+
     '<path d="M312 169h668v6H312Zm-38 7 6 23-6 12 4 30m787-61-14 23v36" fill="none" stroke="#8c806b" stroke-width="3" opacity=".48"/><g stroke="#b2a084" opacity=".19">'+grain+'</g>'+
     FixtureLight.hang("np-practical",635,151,{roof:67,wide:.85,enamel:"#5a6356",spill:[635,503,249]})+
     '</g><g id="layer-mid">'+mid+'</g><g id="layer-front"></g><g id="hotspots">'+spots+'</g></svg>';
  }
  return {describe,scene,joinery};
})();

"use strict";
const ButtonLedgerArt=(()=>{
 const tagName=["Ring","Arch","Notch"],tagColor=["#b8a677","#a9bbaf","#d19a71"];
 const coatTone=["#60615e","#776652","#54484d"], hemTone=["#3c4241","#53463b","#392f39"];
 const drape=[
   "M-54 49l-60 23-30 148 45 10 40-80-7 151q65 27 134 0l-8-153 37 81 47-13-28-145-66-22L1 70Z",
   "M-53 49l-60 24-29 144 45 14 42-85-9 145q64 11 133-3l-10-142 41 80 44-18-30-139-61-20L1 67Z",
   "M-56 47l-59 20-29 146 45 17 41-81-8 152q58 30 134-5l-9-148 39 78 45-14-29-144-61-21L1 70Z"
 ];
 const marks=["M0 -14a14 14 0 1 1 0 28a14 14 0 1 1 0 -28Z","M-14 14V-2A14 14 0 0 1 14-2V14Z","M-14-13h28v17l-14-9-14 9Z"];
 const tag=(i,x,y,f=1)=>'<path data-button-tag="'+i+'" d="'+marks[i]+'" transform="translate('+x+' '+y+') scale('+f+')" fill="none" stroke="'+tagColor[i]+'" stroke-width="4"/>';
 const safeId=s=>s.replace(/[^a-z0-9-]/g,"");
 function door(x,y,w,h,kind){
   return '<g data-wall-frame="'+[x,y,w,h].join(",")+'" transform="translate('+x+' '+y+') scale('+w/145+' '+h/220+')"><path d="M0 220V28L20 0h105l20 28v192Z" fill="#242426" stroke="#5c5950" stroke-width="9"/>'+
    '<path d="M11 213V32L28 12h88l18 20v181Z" fill="#292f31" stroke="#474d49" stroke-width="4"/>'+
    '<path d="M17 207l32-61h48l32 61Z" fill="'+(kind==="hook"?"#514a3f":"#425151")+'" opacity=".72"/>'+
    '<path d="M34 187h82m-71-19h61m-49-17h39" stroke="#656259" stroke-width="3" opacity=".68"/>'+
    '<path d="M20 207V35l16-17h73m14 17v172" fill="none" stroke="#51514c" stroke-width="4"/>'+
    '<path d="M15 214h115" stroke="#77746b" stroke-width="7"/></g>';
 }
 const brassButton=(x,y,r=10)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#b49d72" stroke="#665738" stroke-width="3"/><path d="M'+(x-3)+' '+y+'h6" stroke="#564c39" stroke-width="3"/>';
 function floorButton(x,y,r,quality){
   // Orthographic placement on a shallow floor, not a sheared copy of
   // the wall-facing coat buttons. The rest surface owns all local axes.
   const ry=r*(.42+Math.min(.12,Math.max(0,(y-610)*.004)));
   const ellipse=(cy,rx,h,fill,extra="")=>`<ellipse cx="${x}" cy="${cy}" rx="${rx}" ry="${h}" fill="${fill}" ${extra}/>`;
   const holes=[-.23,.23].map(a=>`<ellipse cx="${x+r*a}" cy="${y-.3}" rx="${r*.09}" ry="${ry*.19}" fill="#2f261d"/>`).join("");
   return `<g data-button-floor aria-hidden="true" pointer-events="none">
      ${ellipse(y+ry*.73,r*1.27,ry*.86,"#211e1b",'opacity=".66"')}
      ${ellipse(y+2,r,ry,"#4c3d2b")}
      ${ellipse(y,r,ry,"#796543",'stroke="#43372a" stroke-width=".9" data-button-floor-surface')}
      ${quality==="low"?"":ellipse(y-.35,r*.79,ry*.75,"#8e774c")+ `<path d="M${x-r*.74} ${y-ry*.34}Q${x} ${y-ry*1.23} ${x+r*.73} ${y-ry*.35}" fill="none" stroke="#ad9267" stroke-width=".7" opacity=".64"/>`}
      ${holes}
    </g>`;
 }
 function coat(i,x,count,quality,passive){
   const fine=quality==="low"?"":'<path d="M-90 117l32 40m141-42-24 46m-104-57-9 189m100-192 6 187m-83-27h66" fill="none" stroke="#a2a196" opacity=".23" stroke-width="3"/>';
   let buttons="";
   for(let b=0;b<count;b++)buttons+=brassButton(0,124+b*42,12);
   const clue=tagName[i]+" coat, "+count+" sewn "+(count===1?"button":"buttons");
   return '<g data-button-coat="'+i+'"'+(passive?"":' role="img" aria-label="'+clue+'"')+' transform="translate('+x+' 162) scale(.9 1)">'+
    (passive?"":'<title>'+clue+'</title>')+'<path d="M0 1q-18 3-14 21 16 15-10 32m48 0L0 31l-24 23" fill="none" stroke="#b4a286" stroke-width="7"/>'+
    '<path d="'+drape[i]+'" fill="url(#button-coat-'+i+')" stroke="'+hemTone[i]+'" stroke-width="9"/>'+
    (quality==="low"?"":'<path d="'+drape[i]+'" fill="url(#button-weave)" opacity=".43" style="mix-blend-mode:multiply"/>')+
    '<path d="M-54 55l26 78L1 76l27 57 22-77m-53 35v201" fill="none" stroke="'+hemTone[i]+'" stroke-width="7"/>'+
    '<path d="M-55 252h35m48 0h31m-101 38q39 17 82 0" fill="none" stroke="'+hemTone[i]+'" stroke-width="5"/>'+fine+(passive?"":buttons+
    '<path d="M-41 23l-29 16" stroke="#a18b68" stroke-width="4"/><path d="M-91 31h47v54h-47Z" fill="#343736" stroke="#85735b" stroke-width="3"/>'+tag(i,-67,58,.90))+'</g>';
 }
 function sleeve(e,x,y,w,h,frame=false){
   const label="Sleeve cutouts left to right: "+e.order.map(id=>tagName[id]).join(", ");
   return '<g data-button-sleeve-art="'+(frame?"seated":"loose")+'" role="img" aria-label="'+label+'"><title>'+label+'</title><path d="M'+x+' '+(y+15)+'l17-15h'+(w-17)+'v'+h+'h-'+w+'Z" fill="'+(frame?"#917c60":"#b09b78")+'" stroke="#604f43" stroke-width="5"/>'+
    e.order.map((tagId,i)=>tag(tagId,x+(i+.5)*w/3,y+h/2,frame?1.15:.82)).join("")+'</g>';
 }
 function scene(room,s,e,hs,quality,passive=false){
   let a="",spots="";
   const hit=(name,x,y,w,h,label,v="")=>{const id="v_button-"+safeId(name);if(v)a+='<g id="'+id+'">'+v+'</g>';spots+=hs("button-"+name,x,y,w,h,label,v?id:"");};
   if(room==="buttonhooks"){
     hit("home",65,231,155,292,"Return to the washed record shed",door(72,236,146,286,"hook"));
     hit("desk",1074,225,156,298,"Walk into the porter’s register room",door(1079,232,146,291,"desk"));
     a+='<path d="M229 159h822" stroke="#2b2827" stroke-width="19"/><path d="M235 156h810" stroke="#8f7960" stroke-width="6"/>';
     [372,643,915].forEach((x,i)=>{a+=coat(i,x,e.buttons[i],quality,passive);});
     a+='<path d="M244 513h784l56 48-64 15H242l-43-17Z" fill="#615346" stroke="#302c2a" stroke-width="7"/><path d="M267 568v64m766-66v64" stroke="#322d2a" stroke-width="20"/>';
     if(!passive)a+=floorButton(490,623,11,quality)+floorButton(522,631,10,quality);
     if(!passive&&!s.sleeve)hit("lift",707,510,255,68,"Take the cut rain sleeve from the bench",sleeve(e,725,519,225,43));
   }else{
     a+=HemExchangeRoom.homeArt();spots+=HemExchangeRoom.homeSpot(hs);
     hit("hooks",66,232,169,290,"Return to the coat hooks",door(77,239,149,281,"hook"));
     a+='<path d="M307 294h639l120 215H245Z" fill="#695748" stroke="#322c28" stroke-width="10"/>'+
        '<path d="M247 512h819v51H247Z" fill="#493b33" stroke="#292521" stroke-width="9"/><path d="M291 561v90m732-90v90" stroke="#302823" stroke-width="31"/>'+
        '<path d="M356 333h591l48 140H309Z" fill="#373733" stroke="#9c7e5d" stroke-width="7"/>';
     if(!s.placed){
       const slot='<path d="M438 334h385l31 52H406Z" fill="#26292a" stroke="#746252" stroke-width="7"/>';
       if(s.sleeve)hit("seat",398,324,460,74,"Fit the cut sleeve in the metal slot",slot);
       else a+=slot;
     }else{
       a+=sleeve(e,433,333,392,45,true);
       for(let i=0;i<3;i++){
         const x=498+i*130,v=s.dials[i];
         const pins=Array.from({length:4},(_,b)=>'<circle cx="'+(x-36+b*24)+'" cy="434" r="8" fill="'+(b<v?"#baaa81":"#282925")+'" stroke="#665940" stroke-width="3"/>').join("");
         const d='<rect x="'+(x-52)+'" y="399" width="104" height="64" rx="3" fill="#524c3c" stroke="#8c7856" stroke-width="5"/>'+pins;
         if(!s.filed)hit("set-"+i,x-52,397,104,67,tagName[e.order[i]]+" dial, "+v+" set. Turn one notch",d);
         else a+=d;
       }
       if(!s.filed)hit("pull",974,372,99,108,"Pull the register lever",
         '<path d="M985 442l43-50 18 12-40 52Z" fill="#b99265" stroke="#564536" stroke-width="6"/><ellipse cx="1039" cy="399" rx="14" ry="11" fill="#b9a17a"/>');
       else a+='<path d="M535 472h203l54 51-228 3Z" fill="#c2b08d" stroke="#796853" stroke-width="5"/><path d="M574 494h120m-110 11h106" stroke="#735c50" stroke-width="4"/>';
     }
   }
   const detail=quality==="low"?"":'<path d="M0 189q174 41 225-18m780 68q96-36 275 12M31 477q82-6 127-37m992-124 88-44" stroke="#6e7770" opacity=".34" stroke-width="6" fill="none"/>';
   const textures=coatTone.map((c,i)=>'<linearGradient id="button-coat-'+i+'" x2="1" y2=".7"><stop stop-color="'+hemTone[i]+'"/><stop offset=".43" stop-color="'+c+'"/><stop offset=".67" stop-color="'+c+'"/><stop offset="1" stop-color="'+hemTone[i]+'"/></linearGradient>').join("")+
     (quality==="low"?"":'<pattern id="button-weave" patternUnits="userSpaceOnUse" width="86" height="86"><image href="art/button-ledger/cloth-weave.webp" width="86" height="86"/></pattern><pattern id="button-plaster" patternUnits="userSpaceOnUse" width="392" height="246"><image href="art/mile-of-rain/cobble.webp" width="392" height="246"/></pattern>');
   const plaster=quality==="low"?"":'<path d="M0 24h1280v499H0Z" fill="url(#button-plaster)" opacity=".15" style="mix-blend-mode:soft-light"/>';
   const scene='<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-button-room="'+room+'" data-button-filed="'+Number(s.filed)+'" data-door-wall="0,24,1280,523">'+
    '<defs>'+textures+'<linearGradient id="button-wall" x2="0" y2="1"><stop stop-color="#303838"/><stop offset=".55" stop-color="#565750"/><stop offset="1" stop-color="#383a38"/></linearGradient><radialGradient id="button-light"><stop stop-color="#e1ad61" stop-opacity=".27"/><stop offset="1" stop-color="#9e6749" stop-opacity="0"/></radialGradient></defs>'+
    '<path d="M0 0h1280v720H0Z" fill="#282a2d"/><path d="M0 24h1280v519H0Z" fill="url(#button-wall)"/>'+plaster+'<path d="M0 523h1280v197H0Z" fill="#45413c"/><path d="M0 526h1280m-1280 12h1280M394 537l-169 183m540-183 95 183M0 617h1280" stroke="#303031" stroke-width="7"/>'+
    '<ellipse cx="628" cy="317" rx="530" ry="290" fill="url(#button-light)"/><path d="M634 0v70m-33 26 16-27h35l16 27Z" fill="#827255" stroke="#4c433a" stroke-width="6"/>'+detail+'<g id="layer-mid">'+a+'</g><g id="layer-front"></g><g id="hotspots">'+spots+'</g></svg>';
   return scene;
 }
 return {door,scene};
})();

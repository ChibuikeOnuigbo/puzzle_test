/* Authored room art. Door cords and thresholds are separate physical tells. */
"use strict";
const BellArt=(()=>{
 const cuts={
  keyhole:'M-11 7v-11a11 11 0 1 1 22 0v11l10 13h-42Z',
  step:'M-22 16h17V1h12v-16h15v36h-44Z',
  rake:'M-21-10h42v9h-5v22h-8V-1H4v22h-8V-1h-4v22h-8V-1h-5Z'
 };
 function cut(type,x,y,scale=1){
   return '<path d="'+cuts[type]+'" transform="translate('+x+' '+y+') scale('+scale+')" fill="#261d24" stroke="#b49370" stroke-width="2"/>';
 }
 const imp='<g data-bell-actor visibility="hidden" pointer-events="none"><ellipse cx="0" cy="0" rx="100" ry="16" fill="#1a141b"/>'+
   '<path d="M-54-50l-21 45 23 7 27-40m48-3 28 39 25-2-19-48" fill="#3a292a" stroke="#22191f" stroke-width="8"/>'+
   '<path d="M-49-138l-35 42-15 57 21 13 32-58 32-26m57-26 32 37 19 47-14 15-29-45-25-19" fill="url(#bell-linen)" stroke="#291e27" stroke-width="8"/>'+
   '<path d="M-58-135l27-29h54l30 41 10 72-36 21-75-12-16-71Z" fill="url(#bell-linen)" stroke="#2d2028" stroke-width="8"/>'+
   '<path d="M-30-164l-18-43 23 10 22-20 15 5 25-11-3 36-20 36h-31Z" fill="#493638" stroke="#302128" stroke-width="8"/>'+
   '<path d="M-25-184l20-19 25 11-6 39-30 1Z" fill="url(#bell-wax)" stroke="#5b4541" stroke-width="5"/>'+
   '<path d="M-20-182l12-3 8 6m5 0 9-1m-26 19 16 4" fill="none" stroke="#372a2b" stroke-width="4"/>'+
   '<path d="M-56-55l40-62 85 17-15 69-77 7Z" fill="#635040" stroke="#34292d" stroke-width="7"/>'+
   '<path d="M-31-82l86 12m-71-25 62 9" stroke="#a18567" stroke-width="4"/></g>';
 function scene(room,s,e,hs,enabled,next={}){
  let art=next.art||"",hit=next.spot||"";
  const tap=(id,x,y,w,h,label,g)=>{art+='<g id="v-bell-'+id+'">'+g+'</g>';if(enabled)hit+=hs("bell-"+id,x,y,w,h,label,"v-bell-"+id);};
  const tag=(x,y,p)=>'<path data-bell-cord="'+(p?"drawn":"slack")+'" d="M'+x+' '+y+'l9 18-2 '+(p?43:2)+'" fill="none" stroke="#9d7b59" stroke-width="4"/>';
  function arch(id,x,y,w,h,label,exists=true){
    const body='<path d="M'+x+' '+(y+h)+'V'+(y+31)+'l30-31h'+(w-63)+'l33 31v'+(h-31)+'Z" fill="'+(exists?"#242126":"#18151d")+'" stroke="#735951" stroke-width="8"/>'+
      (exists?'<path data-bell-shadow="true" d="M'+(x+14)+' '+(y+h-1)+'l37-40h'+(w-103)+'l44 40Z" fill="#5f4c41"/><path d="M'+(x+34)+' '+(y+h-20)+'h'+(w-68)+'" stroke="#856957" stroke-width="4"/>':'')+tag(x+w-39,y+42,exists);
    if(exists)tap(id,x,y,w,h,label,body);
    else art+='<g data-bell-missing="'+id+'">'+body+'</g>';
  }
  function board(x,y,w,h){return '<path d="M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z" fill="url(#bell-boards)" stroke="#3b2a2e" stroke-width="8"/><path d="M'+(x+12)+' '+(y+12)+'h'+(w-24)+'m-'+(w-24)+' '+(h-24)+'h'+(w-24)+'" stroke="#98755c" opacity=".6" stroke-width="3"/>';}
  const cloth='<path d="M344 312h579l-60 240H410Z" fill="url(#bell-linen)" stroke="#392732" stroke-width="9"/><path d="M393 334l48 182m54-182 17 210m62-213 14 207m70-215-21 221m134-224-43 214m109-205-58 188" stroke="#966b5c" fill="none" opacity=".43" stroke-width="8"/>';
  const ring=(r,x,y)=>'<g data-bell-ring="'+r+'" data-occupied="false"><path d="M'+x+' '+(y-43)+'v43" stroke="#9e785b" stroke-width="5"/><circle cx="'+x+'" cy="'+(y+18)+'" r="17" fill="none" stroke="#b0946c" stroke-width="5"/><path d="M'+(x-25)+' '+(y+17)+'h50" stroke="#cb9a6a" stroke-width="2" opacity="0"/></g>';
  if(room==="tower"){
    if(s.seen){
      arch("dry-archive",223,212,241,253,"Enter the dry archive",s.deleted!=="dry-archive");
      arch("wash-archive",811,212,241,253,"Enter the wet archive",s.deleted!=="wash-archive");
      art+=ring("dry-archive",405,256)+ring("wash-archive",981,256)+imp;
      for(const [id,x,part] of [["left",510,e.rotates],["right",672,e.broken]]){
        const fragments={keyhole:["a round arch with a flared heel","a matching curved lip"],step:["a low square tread","a taller square step"],rake:["two hanging grooves","one groove and a flat crossbar"]};
        const caption=(part?"A bent track":"A straight track")+". Wax fragment: "+fragments[e.material][id==="left"?0:1]+".";
        const mark=part?"M15 57l28-29 27 29m-34 1v22":"M17 32h51v28H18m12 0v19";
        tap(id,x,245,142,163,"Examine the "+id+" half. "+caption,board(x+10,254,116,145)+
          '<svg x="'+(x+14)+'" y="264" width="46" height="44" viewBox="'+(id==="left"?"-23 -23":"0 -23")+' 23 46" overflow="hidden" aria-hidden="true">'+cut(e.material,0,0,.95)+'</svg>'+
          '<path d="'+mark+'" transform="translate('+x+' 280)" stroke="#bd9b76" stroke-width="6" fill="none"/>'+
          '<path d="M'+(x+26)+' 374l33 7 12-16 18 5" stroke="#674841" stroke-width="6" fill="none"/>');
      }
      tap("look",512,457,258,180,"Look down behind the spindle baffle",board(528,475,228,129)+'<ellipse cx="640" cy="538" rx="51" ry="31" fill="#413035" stroke="#a78762" stroke-width="7"/>');
    }else{
      art+=board(340,228,603,280);
      const x=[454,818];
      for(const [i,r] of ["dry-archive","wash-archive"].entries()){
        tap("swap-"+r,x[i]-94,385,180,130,"Pull the "+(i?"wet":"dry")+" archive’s exchange handle",
          '<path d="M'+(x[i]-52)+' 461h112l-10-68H'+(x[i]-44)+'Z" fill="url(#bell-wax)" stroke="#382c32" stroke-width="9"/><path d="M'+(x[i]-35)+' 438l64-27" stroke="#ac8869" stroke-width="8"/>');
      }
      if(s.imprint)art+=cut(s.imprint,635,328,1.25);
      for(let n=0;n<Math.min(3,s.lostStrike);n++){
        const x=596+n*34;art+='<path data-bell-shear="'+(n+1)+'" d="M'+x+' 404l13-30 6 17" fill="none" stroke="#b47567" stroke-width="7"/>';
      }
      tap("look",552,515,175,140,"Face both archive doors again",board(560,535,155,99)+'<path d="M594 590l44-28 46 28" fill="none" stroke="#b38f6c" stroke-width="7"/>');
    }
    arch("stairs",24,345,160,208,"Return by the protected bell stair");
    arch("bench",1083,345,164,208,"Duck into the workbench alcove");
  }else if(room==="stairs"){
    arch("home",80,289,221,263,"Back to the memorial casting");
    tap("walk-view",466,439,201,150,"Walk through the tower in 3D",
      board(486,464,160,103)+'<path d="M520 510l32-25 44 19-25 36-45-1Zm32-25v35l19 20m-19-20 44-16" fill="none" stroke="#bb9c78" stroke-width="5"/>');
    arch("tower",711,182,264,329,"Enter the bell tower");
    art+='<path d="M445 303h129l24 43-112 42-72-44Z" fill="url(#bell-boards)" stroke="#42343a" stroke-width="7"/><path d="M449 342h126" stroke="#8e7259" stroke-width="5"/>';
  }else if(room==="bench"){
    arch("tower",31,327,174,228,"Return to the tower");
    art+=cloth+ring("dry-archive",327,200)+ring("wash-archive",951,200);
    tap("cover",432,439,322,123,"Shelter behind the table’s heavy curtain",
      '<path d="M457 482l28-26h235l18 26v61H457Z" fill="'+(s.covered?"#2a242a":"#443333")+'" stroke="#856457" stroke-width="7"/>');
    if(!s.chain)tap("chain",236,372,166,148,"Take the old chain",board(250,394,135,106)+'<path d="M265 429q22-53 43-8t40-3l16 49" stroke="#c09e75" stroke-width="7" fill="none"/>');
    if(!s.wax)tap("wax",831,318,168,141,"Pick up the blank wax",board(852,339,129,97)+'<path d="M892 359l48-8 23 23-34 46-49-19Z" fill="url(#bell-wax)"/>');
    if(!s.spool)tap("splice",780,492,184,126,"Fasten the chain around the wax spool",board(796,511,148,77)+'<ellipse cx="875" cy="544" rx="45" ry="16" fill="url(#bell-wax)"/>');
    for(const [i,r] of ["dry-archive","wash-archive"].entries()){
      const x=i?1036:239;
      tap("lure-"+r,x,160,174,141,"Knock into the "+(i?"wet":"dry")+" archive’s open pipe",
        board(x+9,177,149,107)+'<ellipse cx="'+(x+85)+'" cy="230" rx="44" ry="31" fill="#30252a" stroke="#9e7a60" stroke-width="7"/>');
    }
    if(s.spool){
      for(const [i,r] of ["keyhole","step","rake"].entries()){
        const x=426+i*142;
        tap("press-"+r,x,580,138,104,"Press the "+r+" outline into the wax",board(x+7,590,119,82)+cut(r,x+64,624,.84));
      }
      tap("restore",1008,479,186,150,"Release the brace and return the absent archive",board(1027,500,147,105)+
        '<path d="M1058 558l88-39m-21-9 22 10-8 29" fill="none" stroke="#a87560" stroke-width="9"/>');
    }
  }else{
    arch("tower",57,294,226,260,"Back to the bell tower");
    art+=imp;
    const storage='<path d="M488 385l61-100h245l67 114v84H488Z" fill="url(#bell-boards)" stroke="#32232d" stroke-width="10"/>';
    if(room===e.proofRoom&&!s.proof)tap("proof",458,270,411,240,"Preserve the unbroken storage slip",storage+
      '<path d="M579 358l125-19 65 47-159 28Z" fill="#b09275" stroke="#5e463e" stroke-width="6"/><path d="M616 373l73-14m-60 35 103-17" stroke="#72564a" stroke-width="4"/>');
    else art+=storage;
    tap("lamp",911,510,195,165,"Raise or lower the flashlight",board(928,531,170,122)+'<path d="M985 587l33-28 39 29-22 39h-36Z" fill="'+(s.lamp===false?"#503e39":"#bc9769")+'" stroke="#4b3737" stroke-width="7"/>');
  }
  const grain=Array.from({length:97},(_,i)=>'<path d="m'+(20+i*157%1240)+' '+(17+i*81%671)+' '+(i%12+2)+' '+(i%7-3)+'"/>').join("");
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-bell-room="'+room+'" data-bell-view="'+(s.seen?"door":"baffle")+'" data-bell-shape="'+e.material+'" data-bell-custody="'+e.proofRoom+'">'+
    '<defs><pattern id="bell-plaster" width="256" height="256" patternUnits="userSpaceOnUse"><image href="art/blind-landing/plaster.webp" width="256" height="256"/></pattern>'+
    '<linearGradient id="bell-boards" x2="0" y2="1"><stop stop-color="#7c624e"/><stop offset=".48" stop-color="#54403b"/><stop offset="1" stop-color="#3f3036"/></linearGradient>'+
    '<linearGradient id="bell-wax" x2=".2" y2="1"><stop stop-color="#ae8c6b"/><stop offset="1" stop-color="#654a43"/></linearGradient>'+
    '<linearGradient id="bell-linen"><stop stop-color="#30242e"/><stop offset=".36" stop-color="#76554b"/><stop offset=".63" stop-color="#462f37"/><stop offset="1" stop-color="#6a4c45"/></linearGradient>'+
    '<radialGradient id="bell-glow" cx=".52" cy=".43"><stop stop-color="#c49063" stop-opacity=".31"/><stop offset="1" stop-color="#251c28" stop-opacity="0"/></radialGradient>'+
    '<style>[data-bell-ring][data-occupied="true"]{transform:translate(8px,-4px)}[data-bell-ring][data-occupied="true"] path{opacity:1;stroke:#d6aa72}</style></defs>'+
    '<g id="layer-back"><path d="M0 0h1280v720H0Z" fill="#2e2630"/><path d="M128 100h1028v405H128Z" fill="#56433f"/>'+
    '<path d="M128 100h1028v405H128Z" fill="url(#bell-plaster)" opacity=".57" style="mix-blend-mode:soft-light"/>'+
    '<path d="M0 720l128-215h1028l124 215Z" fill="#3e3036"/><path d="M35 640h1210m-1117-67h1031m-924 147 139-215m264 0v215m264-215 145 215" stroke="#2f242e" stroke-width="7"/>'+
    '<path d="M0 0h1280v720H0Z" fill="url(#bell-glow)"/><g stroke="#c3a184" opacity=".23">'+grain+'</g></g>'+
    '<g id="layer-mid">'+art+'</g><g id="layer-front"></g><g id="hotspots">'+hit+'</g></svg>';
 }
 return {scene,cut};
})();

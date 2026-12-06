/* The sighting bench draws the exact rays read by the physical simulation. */
"use strict";
const TransomArt=(()=>{
 const position=["left","middle","right"];
 const notch=(x,y,i,h=14)=>{
   const d=["M-14 0l28-14v28Z","M-12-12h24v24h-24Z","M14 0l-28-14v28Z"][i];
   return '<path d="'+d+'" transform="translate('+x+' '+y+') scale('+h/14+')" fill="#d5b88a" stroke="#514536" stroke-width="2"/>';
 };
 const door=(x,y,w,h)=>'<path d="M'+x+' '+(y+h)+'V'+(y+31)+'l27-31h'+(w-54)+'l27 31v'+(h-31)+'Z" fill="url(#transom-metal)" stroke="#4e4540" stroke-width="7"/>'+
   '<path d="M'+(x+14)+' '+(y+h)+'V'+(y+36)+'l22-21h'+(w-72)+'l22 21v'+(h-36)+'Z" fill="#181b21"/>'+
   '<path d="M'+(x+12)+' '+(y+h)+'h'+(w-24)+'" stroke="#a18668" stroke-width="8"/>';
 const plate=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="8" fill="url(#transom-metal)" stroke="#51473a" stroke-width="5"/>';
 const homeDecor=()=>door(1015,238,170,263);
 function scene(room,s,b,hs,opts={}){
   let art="",spots="",back="";
   const tap=(id,x,y,w,h,label,body)=>{
      art+='<g id="v-transom-'+id+'">'+body+'</g>';
      if(opts.enabled)spots+=hs("transom-"+id,x,y,w,h,label,"v-transom-"+id);
   };
   const route=(r,x,y,w,h,label)=>tap("to-"+r,x,y,w,h,label,door(x,y,w,h));
   const hoods='<path d="M0 67q45-66 105 0l-18 40H18Z"';
   const hood=hoods+' fill="url(#transom-metal)" stroke="#4b3c32" stroke-width="5"/>'+
        '<path d="M12 66q45-52 80 0m-59 4h43" fill="none" stroke="#d3ad7c" stroke-width="4"/>';
   const cord='<ellipse cx="52" cy="56" rx="39" ry="19" fill="none" stroke="#bc8761" stroke-width="10"/>'+
      '<path d="M15 61q24 33 67 13t21 30" fill="none" stroke="#d7a577" stroke-width="6"/>';
   if(room==="center"){
      route("home",88,286,183,215,"Return to the rain record");
      route("hood-room",321,262,173,215,"Enter the glass cabinet");
      route("annex",770,251,142,228,"Enter the draped workroom");
      if(opts.link("screen-room"))route("screen-room",1009,270,163,245,"Cross to the sighting bench");
      else art+=plate(1015,272,153,245);
   }else if(room==="hood-room"||room==="annex"){
      const first=room==="hood-room",idx=b.tracks.indexOf(first?b.sill[2]:b.painted[2]);
      route("center",81,276,181,236,"Return to the lantern crossing");
      if(first)route("annex",1003,279,174,230,"Take the passage to the drapes");
      else {
        route("hood-room",298,278,154,230,"Enter the glass cabinet");
        route("screen-room",1009,278,173,230,"Approach the sighting bench from behind");
        if(opts.link("letter"))route("letter",865,284,110,215,"Enter the letter recess");
      }
      const rack='<path d="M488 502h330l25 24H470Z" fill="#4e392c"/>';
      const fixture=plate(524,198,264,181)+'<path d="M548 340v-113h217v113Z" fill="'+(first?'#414b46':'#594940')+'"/>'+
        (first&&typeof WindowFinish!=="undefined"?'<g opacity=".42">'+WindowFinish.pane("transom-witness",549,229,215,109)+'</g>':"")+
        position.map((_,i)=>'<path d="M'+(567+i*79)+' 238v87" stroke="#29282a" stroke-width="20"/>'+notch(567+i*79,325,i,12)).join("")+
        '<path data-transom-trace="'+idx+'" d="M'+(567+idx*79)+' 234v73" stroke="'+(first?'#ecd39e':'#a38360')+'" stroke-width="'+(first?8:16)+'"/>'+
        '<path d="M548 245l109-18m-109 39 160-39" stroke="#c9bd9b" opacity=".2" stroke-width="3"/>';
      tap(first?"profile":"shade",516,193,279,191,first?"Read the surviving slit in the transom glass":"Read the rubbed-out figure on the screen rubbing",fixture);
      art+=rack;
      if(first?!s.hoodStock:!s.cord)tap(first?"hood":"cord",559,390,170,118,first?"Take the hinged lantern hood":"Take the waxed drawcord",'<g transform="translate(571 386)">'+(first?hood:cord)+'</g>');
      tap("cover",492,537,240,110,"Take cover below the worktop",
        '<path d="M502 548l207-7 23 33-18 78H497Z" fill="'+(s.covered?'#272729':'#554437')+'"/><path d="M513 575l203-5m-199 33 192-4m-193 26 186-3" stroke="#2d292b" stroke-width="8"/>');
   }else if(room==="screen-room"){
      if(opts.link("center"))route("center",79,291,160,211,"Cross to the lantern");
      else art+=plate(79,291,160,211);
      route("annex",264,275,151,229,"Retreat behind the drapes");
      if(opts.link("sill"))route("sill",1012,248,175,250,"Pass behind the raised transom catch");
      else art+=door(1012,248,175,250)+'<path d="M1028 319h143m-143 45h143m-143 44h143m-143 45h143" stroke="#56504a" stroke-width="11"/>';
      const top=([x,,z])=>[544+(x-b.lamp[0])*52,344-z*45];
      const a=top(b.lamp),zz=top(b.chosen),p=top(b.painted),q=top(b.sill);
      const board='<path d="M512 206h429l31 268-502 1Z" fill="url(#transom-metal)" stroke="#5b4b3b" stroke-width="7"/>'+
        '<path d="M543 220h368l19 238H507Z" fill="#282722" stroke="#8a775f" stroke-width="6"/>'+
        b.tracks.map((z,i)=>{const [x,y]=top([b.sill[0],0,z]);return '<path d="M'+a.join(' ')+'L'+x+' '+y+'" stroke="#655648" stroke-width="3"/>'+notch(x+3,y,i,11);}).join("")+
        (s.joined?'<path d="M'+a.join(' ')+'L'+p.join(' ')+'" stroke="#876b59" stroke-dasharray="5 8" stroke-width="6"/>'+
         '<path d="M'+a.join(' ')+'L'+(b.blockedChosen?[a[0]+(zz[0]-a[0])*b.cut,a[1]+(zz[1]-a[1])*b.cut]:zz).join(' ')+'" stroke="#f5cc81" stroke-width="7"/>'+
         '<circle cx="'+a[0]+'" cy="'+a[1]+'" r="11" fill="#ffdf9e"/>'+
         (b.illuminatesSill?'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="22" fill="#ffe4a8" opacity=".38"/>':''):"")+
        '<path d="M'+top([b.occluder.a[0],0,b.occluder.a[1]]).join(' ')+'L'+top([b.occluder.b[0],0,b.occluder.b[1]]).join(' ')+'" stroke="#16191d" stroke-width="19"/>'+
        '<path d="M'+top([b.occluder.a[0],0,b.occluder.a[1]]).join(' ')+'L'+top([b.occluder.b[0],0,b.occluder.b[1]]).join(' ')+'" stroke="#9d8062" stroke-width="5"/>'+
        '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="15" fill="'+(b.castsDecoyShadow?'#171a21':'#956450')+'"/>';
      art+=board;
      if(!s.joined&&s.cord&&s.hoodStock)tap("join",520,494,226,94,"Tie the waxed cord onto the lantern hood",
       plate(532,497,206,86)+'<g transform="translate(563 495) scale(.63)">'+hood+'</g><g transform="translate(648 495) scale(.65)">'+cord+'</g>');
      if(s.joined){
        for(let i=0;i<3;i++){
          const x=450+i*100;
          tap("aim-"+i,x,488,87,72,"Set the lantern hood toward the "+position[i]+" slit",plate(x,490,87,68)+notch(x+43,524,i,12)+(i===s.hood?'<path d="M'+(x+21)+' 546h45" stroke="#ffdc9b" stroke-width="5"/>':""));
          tap("screen-"+i,x,567,87,70,"Slide the screen along the "+position[i]+" rail",plate(x,569,87,66)+notch(x+43,599,i,11)+(i===s.screen?'<path d="M'+(x+21)+' 620h45" stroke="#be9472" stroke-width="5"/>':""));
        }
        if(!s.opened)tap("inspect",798,504,158,105,"Pull the witness latch",plate(800,512,147,92)+
            '<path d="M830 550h85l-13 20h-59Z" fill="#b49b72"/><circle cx="870" cy="552" r="28" fill="none" stroke="#43352c" stroke-width="9"/>'+
            Array.from({length:s.notice},(_,i)=>'<path d="M'+(820+i*25)+' 590l12-14" stroke="#bc6655" stroke-width="5"/>').join(""));
      }
   }else if(room==="sill"||room==="letter"){
      if(room==="sill"){
        route("screen-room",96,285,172,215,"Return to the sighting bench");
        if(opts.link("letter"))route("letter",1011,285,165,218,"Step into the letter recess");
        art+=TetherRoom.homeArt()+StilledReelRoom.art();spots+=TetherRoom.homeSpot(hs)+StilledReelRoom.spot(hs);
      }else {
        route("annex",97,285,173,217,"Return behind the drapes");
        route("sill",1011,285,165,218,"Return to the true sill");
      }
      const id=room==="sill"?"proof":"letter",body=plate(467,240,333,241)+
         '<path d="M512 293l247-22 12 150-231 27Z" fill="#aa9471"/><path d="M539 333l182-15m-178 45 154-11m-140 43 139-16" stroke="#76604f" stroke-width="6"/>';
      if(!s[id])tap(id,459,226,352,267,id==="proof"?"Keep the witness imprint below the sill":"Keep Nell’s folded letter",body);
      else art+=body;
   }
   if(!opts.passive&&["center","screen-room","annex","hood-room"].includes(room)){
      tap("world",1117,590,101,69,"Walk in first person",
        '<path d="M1152 609l12 8 17-2 8 12-8 13-35-2-8-9Z" fill="#b59b78" stroke="#4d4036" stroke-width="5"/>');
   }
   const roomPatina={
     "hood-room":'<path d="M467 170v307m376-307v307M465 179h378" stroke="#70685a" stroke-width="6"/><path d="M511 174v80m293-80v100" stroke="#9b9174" opacity=".48" stroke-width="3"/>',
     annex:'<path d="M479 153h328l19 256-33 35-28-15-28 26-34-24-38 19-32-20-40 34-51-34-52 18Z" fill="#533d43"/><path d="M509 165l16 269m56-269-7 270m87-273 12 264m67-269 13 273" stroke="#372b32" opacity=".75" stroke-width="12"/>',
     "screen-room":'<path d="M438 295l37-106h440l61 104M429 480l45-16m478 8 22 27" stroke="#252328" stroke-width="10" fill="none"/><path d="M933 190v268M483 194v262" stroke="#765d4e" stroke-width="7"/>',
     sill:'<path d="M432 212h424M435 185h416M446 169v318m402-318v319" stroke="#544b45" stroke-width="9"/><path d="M481 193h306" stroke="#a48e69" opacity=".49" stroke-width="4"/>',
     letter:'<path d="M439 227h391M437 480h391M492 188v299m304-299v299" fill="none" stroke="#563c32" stroke-width="15"/>'
   };
   back='<ellipse data-transom-lamp-pool cx="641" cy="394" rx="340" ry="241" fill="url(#transom-spill)"/>'+
       (roomPatina[room]||'');
   return '<svg viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg" data-transom-room="'+room+'" data-transom-shadow="'+Number(b.castsDecoyShadow)+'" data-transom-lit="'+Number(b.illuminatesSill)+'">'+
   '<defs><linearGradient id="transom-metal" x2=".1" y2="1"><stop stop-color="#9b8162"/><stop offset=".28" stop-color="#63574a"/><stop offset="1" stop-color="#393537"/></linearGradient>'+
   '<radialGradient id="transom-spill"><stop stop-color="#b18a55" stop-opacity=".39"/><stop offset="1" stop-color="#c89256" stop-opacity="0"/></radialGradient>'+
   '<pattern id="transom-wear" width="320" height="320" patternUnits="userSpaceOnUse"><image href="art/mile-of-rain/cobble.webp" width="320" height="320"/></pattern></defs>'+
   '<g id="layer-back"><path d="M0 0h1280v720H0Z" fill="#25252a"/><path d="M118 151h1038v355H118ZM80 575l149-91h825l165 91 61 145H0Z" fill="#4a4140"/>'+
   '<path d="M118 151h1038v355H118ZM80 575l149-91h825l165 91 61 145H0Z" fill="url(#transom-wear)" opacity=".23"/>'+
   '<path d="M0 135l118 15h1038l124-15M119 444h1036M56 589h1173M31 644h1229M199 720l170-209m719 209L927 511" fill="none" stroke="#2c282b" stroke-width="10"/>'+back+'</g>'+
    '<g id="layer-mid">'+art+'</g><g id="layer-front">'+(opts.passive?"":'<g data-transom-actor visibility="hidden"><ellipse cx="0" cy="0" rx="68" ry="14" fill="#151316" opacity=".75"/>'+
   '<path d="M-48-5l16-83 6-55 24-61 25 49 17 79 23 71-37 5-15-78-26 79Z" fill="#29232b"/><path d="M-23-147l9-30 22-9 17 36-18 21Z" fill="#946f5b"/>'+
   '<path d="M-15-154h9m7 0h9" stroke="#221d24" stroke-width="6"/><path d="M-29-119l-34 71m95-76 31 76" stroke="#3b2d35" stroke-width="13"/></g>')+'</g><g id="hotspots">'+spots+'</g></svg>';
 }
 return {scene,homeDecor,position};
})();

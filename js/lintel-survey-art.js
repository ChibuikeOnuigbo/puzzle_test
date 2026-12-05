/* Optical, non-color-dependent clue art for the Lintel Survey optical room. */
"use strict";
const LintelSurveyArt=(rules)=>{
  const offsets=[28,84,140,196];
  function gauge(seed,setting,haveWear=false,haveCap=false){
    if(!Number.isInteger(setting)||setting<0||setting>3)return "";
    const d=rules.edition(seed), landed=(d.slit+setting)%4;
    const name=[haveWear?"The worn indentation is at stop "+(d.wear+1)+".":"No indentation recorded.",haveCap?"The beam is at stop "+(landed+1)+".":"No beam fitted."].join(" ");
    return '<svg viewBox="0 0 256 128" role="img" aria-label="'+name+'"><title>'+name+'</title>'+
      '<path d="M10 8h236v112H10Z" fill="#514942" stroke="#2d2931" stroke-width="6"/>'+
      '<path d="M18 68h220v28H18Z" fill="#322a2e" stroke="#8e745c" stroke-width="2"/>'+
      offsets.map(x=>'<path d="M'+x+' 70v23" stroke="#785e51" stroke-width="2"/>').join("")+
      (haveWear?'<path data-wear-notch="'+d.wear+'" d="M'+offsets[d.wear]+' 94l8-9 8 9-8 9Z" fill="#aa8d69" stroke="#c9ad88" stroke-width="2"/>':'')+
      (haveCap?'<path data-beam-notch="'+landed+'" d="M'+(offsets[landed]+8)+' 19v67" stroke="#e5c099" stroke-width="6"/><circle cx="'+(offsets[landed]+8)+'" cy="33" r="8" fill="none" stroke="#d6aa7b" stroke-width="3"/>':'')+
      '<path d="M13 107h230" stroke="#a08165" stroke-width="3" opacity=".45"/>'+
      '</svg>';
  }
  function screen(inCover){
    return '<g data-lintel-cover="'+(inCover?"inside":"outside")+'" role="img" aria-label="'+
      (inCover?"Inside the torn curtain; solid folds hide this alcove":"Heavy curtain between the alcove and the aisle")+'">'+
      '<path d="M136 180h243v304H136Z" fill="#2e2730" stroke="#694d44" stroke-width="11"/>'+
      '<path d="M148 187l42 13-9 262-35-5m69-260 26 8-13 256-29-6m69-256 36 5-17 262-34-6m80-259 30 9-16 239-25 10" fill="#58413d"/>'+
      '<path d="M138 183h239M141 475h232" stroke="#926e55" stroke-width="5"/>'+
      '</g>';
  }
  const figure='<g data-lintel-actor visibility="hidden" pointer-events="none">'+
    '<ellipse cx="-5" cy="3" rx="84" ry="18" fill="#100b10" opacity=".72"/>'+
    '<g data-lintel-limbs><image href="art/lintel-survey/attendant.webp" x="-63" y="-406" width="126" height="410" style="image-rendering:pixelated"/></g></g>';
  function scene(room,s,seed,hs,next={}){
    let art=next.art||"",hits=next.spots||"";
    const tap=(id,x,y,w,h,label,body)=>{
      art+='<g id="v-lintel-'+id+'">'+body+'</g>';
      hits+=hs("lintel-"+id,x,y,w,h,label,"v-lintel-"+id);
    };
    const d=(id,x,y,w,h,label,variant="")=>tap(id,x,y,w,h,label,
      '<path d="M'+x+' '+(y+h)+'v-'+(h-39)+'l32-39h'+(w-67)+'l35 39v'+(h-39)+'Z" fill="#201a20" stroke="#80665a" stroke-width="8"/>'+
      '<path d="M'+(x+8)+' '+(y+h-1)+'l28-34h'+(w-71)+'l28 34" fill="#665042" stroke="#2e2228" stroke-width="6"/>'+variant);
    const handle='<path d="M1040 445h88v22h-88Z" fill="#a88660" stroke="#322727" stroke-width="5"/><path d="M1060 457h39l28 17" fill="none" stroke="#d4b085" stroke-width="6"/>';
    if(room==="threshold"){
      d("home",75,257,212,304,"Back to the Blind Landing");
      d("bay",559,174,306,357,"Enter the illuminated gauge bay",
        '<path d="M604 391l106-134 100 134-25 103H626Z" fill="#4d3936" opacity=".65"/>');
      art+='<path d="M357 353h109l30 27-81 38-61-24Z" fill="#574740" stroke="#2e262a" stroke-width="6"/><path d="M385 375l38-19 21 17-33 24" fill="none" stroke="#9a826c" stroke-width="4"/>';
    }else if(room==="bay"&&s.inspect){
      tap("inspect",82,352,186,175,"Step back from the gauge",'<path d="M91 411l67-43h74v107h-82Z" fill="#58483d" stroke="#30252a" stroke-width="8"/><path d="M161 397l-48 32 56 12" fill="none" stroke="#bd9a79" stroke-width="8"/>');
      art+='<svg x="368" y="145" width="514" height="254" aria-hidden="false">'+gauge(seed,s.setting??0,s.wear,s.fitted&&s.mark)+'</svg>';
      if(!s.fitted)tap("fit",435,433,384,134,"Assemble the cap and split collar",'<path d="M448 475l69-39h246l43 38-45 67H500Z" fill="#7f5942" stroke="#3b2a2c" stroke-width="9"/><ellipse cx="623" cy="482" rx="51" ry="22" fill="#271e24" stroke="#ad805d" stroke-width="8"/>');
      if(s.fitted)for(let i=0;i<4;i++){
        const x=338+i*152;
        tap("turn-"+i,x,425,138,96,"Rotate to stop "+(i+1),
          '<path d="M'+x+' 428h132l-9 82H'+(x+9)+'Z" fill="'+((s.setting??0)===i?"#92714f":"#54413b")+'" stroke="#35292d" stroke-width="6"/>'+
          '<path d="M'+(x+30)+' 489l72-'+(17+15*i)+'" stroke="#c2a583" stroke-width="8"/>');
      }
      if(s.fitted&&s.mark&&s.wear&&!s.open)tap("seal",1008,396,165,148,"Lower the shutter into the worn track",handle);
      if(s.misses)art+='<path data-lintel-strikes="'+s.misses+'" d="'+Array.from({length:s.misses},(_,i)=>'M'+(1032+i*23)+' 537l10-34').join('')+'" stroke="#ab685a" stroke-width="7"/>';
    }else if(room==="bay"){
      if(s.watch){
        if(s.open)d("hall",650,203,164,251,"Cross the empty aisle");
        else art+='<path d="M669 459V224l25-51h107l29 51v235Z" fill="#241e22" stroke="#70584c" stroke-width="8"/>';
        art+='<path d="M835 279h145v143H835Z" fill="#3a3235" stroke="#746054" stroke-width="6"/><g data-lintel-grille data-position="shut"><path d="M852 293v111m27-111v111m27-111v111m27-111v111m27-111v111" stroke="#a48a70" stroke-width="8"/></g>'+
          (s.lit?'<path d="M643 596l28-376h143l95 376Z" fill="url(#lintel-beam)" opacity=".38"/>':'')+figure;
      }else{
        art+='<path d="M565 466V244l94-62h115l77 62v222" fill="#473932" stroke="#72574c" stroke-width="9"/><path d="M601 447h203M633 413h143m-117-31h97" stroke="#2d2027" stroke-width="11"/>';
      }
      d("threshold",15,341,171,231,"Retreat to the protected threshold");
      d("recess",207,210,198,227,"Slip into the curtained alcove",
        '<path d="M222 233h166l-22 165-53-51-68 53Z" fill="url(#lintel-fabric)" stroke="#886757" stroke-width="4"/><path d="M238 241l15 132 3-129 28-6 18 105 11-105 23 109 17-110 18 7-16 131" fill="none" stroke="#b1836d" stroke-width="3" opacity=".42"/>');
      if(!s.cap)tap("cap",463,491,161,122,"Take the ridged brass cap",'<ellipse cx="543" cy="562" rx="66" ry="16" fill="#20171e" opacity=".62"/><path d="M495 541l15-18 62-13 16 21-5 27-74 14Z" fill="url(#lintel-brass)" stroke="#33262a" stroke-width="6"/><ellipse cx="578" cy="531" rx="10" ry="17" fill="#362529" stroke="#b08a63" stroke-width="4"/><path d="M525 522v40m15-43v39m15-44v40m-44-19 67-14" stroke="#c9a377" stroke-width="2" opacity=".75"/>');
      tap("wear",827,449,169,134,"Inspect the stand’s worn indentation",'<path d="M839 510l37-42h66l45 44v50H839Z" fill="#6b5343" stroke="#31282b" stroke-width="8"/><path d="M873 492h67m-36-19 8 10 13-10" fill="none" stroke="#bc9a74" stroke-width="6"/>');
      tap("inspect",1010,434,163,140,"Look down from behind the gauge baffle",'<path d="M1022 498l43-49h87l8 48v60H1022Z" fill="#5a443b" stroke="#31272f" stroke-width="8"/><path d="M1042 503h96m-64-25h50" stroke="#ae8b71" stroke-width="5"/>');
      tap(s.watch?"away":"watch",445,194,162,139,s.watch?"Turn toward the wall":"Face the aisle with the lamp raised",
        '<path d="M465 248h101l17 41H448Z" fill="#675444" stroke="#33282a" stroke-width="7"/><path d="M463 276h107m-80-8h27" stroke="#bd9c79" stroke-width="5"/>');
      if(s.watch&&!s.open)tap(s.lit?"dark":"watch",1005,214,164,110,s.lit?"Lower the lamp":"Raise the lamp",
        '<path d="M1064 226h39v11l23 45-10 19h-66l-12-19 26-44Z" fill="'+(s.lit?"#b69162":"#5b4c46")+'" stroke="#392d2e" stroke-width="7"/><path d="M1080 247v37m-19 3h41" stroke="#cfaf83" stroke-width="4"/>');
    }else if(room==="recess"){
      d("bay",49,321,193,230,"Return to the gauge bay");
      art+=screen(s.hidden);
      tap("hide",272,360,190,207,s.hidden?"Step out from behind the curtain":"Shelter behind the opaque curtain",
        '<path d="M286 386l149-17-13 194-132-15Z" fill="'+(s.hidden?"#382b34":"#654840")+'" stroke="#393036" stroke-width="9"/><path d="M319 388l-17 152m91-153-28 154" stroke="#8a6151" stroke-width="8"/>');
      if(!s.collar)tap("collar",516,378,156,162,"Unhook the split collar",
        '<path d="M549 406l25-14 62 11 15 35-54 18-39-16-15 10-6-25Z" fill="#957053" stroke="#35282c" stroke-width="8"/><path d="M555 420l44 16 45-17" fill="none" stroke="#c2a383" stroke-width="5"/>');
      tap("mark",704,200,175,196,"Look at the off-centre pipe cut",
        '<path d="M711 341l13-104 132-15 11 115Z" fill="#51403c" stroke="#2e242a" stroke-width="8"/><path d="M742 310l'+(20+rules.edition(seed).slit*19)+'-42 14 6-22 42Z" fill="#ad8b70" stroke="#30272a" stroke-width="5"/>');
      art+='<path d="M963 311v-88l29-23h116l25 23v88Z" fill="#271e26" stroke="#71605b" stroke-width="6"/><path d="M989 286l24-55h64l25 55Z" fill="#72524b" opacity=".61"/>'+
        '<g data-lintel-grille data-position="shut"><path d="M989 217v78m22-78v78m22-78v78m22-78v78m22-78v78m22-78v78" stroke="#907761" stroke-width="7"/></g>';
      tap("lure",952,336,236,192,"Knock into the pipe from cover",
        '<path d="M968 459v-42l52-69h75l53 62v63Z" fill="#7d5c48" stroke="#3c2d32" stroke-width="8"/><ellipse cx="1053" cy="431" rx="48" ry="25" fill="#211a20" stroke="#b48e69" stroke-width="7"/>'+
        '');
    }else if(room==="hall"){
      d("bay",57,282,222,272,"Back to the gauge bay");
      if(s.open)d("plate",684,148,317,395,"Pass under the lifted lintel",
        '<path d="M722 191h241v47H722Z" fill="#7b6355" stroke="#322a2d" stroke-width="8"/>');
      art+='<path d="M381 243h171v204H381Z" fill="#251e24" stroke="#715751" stroke-width="8"/><path d="M394 252v181m30-181v181m30-181v181m30-181v181m30-181v181" stroke="#504043" stroke-width="9"/>';
    }else if(room==="plate"){
      d("hall",65,299,233,252,"Return through the fixed aisle");
      const tab='<path d="M562 387l60-170 204-27 149 91-77 143-246 36Z" fill="#3e2f32" stroke="#907062" stroke-width="9"/><path d="M655 345l46-81 93-4 77 55-30 44-147 27Z" fill="#897065" stroke="#302429" stroke-width="8"/><path d="M672 371l34-31 45-19 35-35 38 6" fill="none" stroke="#c6a581" stroke-width="6"/>';
      if(!s.proof)tap("proof",548,193,431,276,"Preserve the line scratched into the blackened plate",tab);
      else art+=tab;
    }
    const grit=Array.from({length:137},(_,i)=>'<path d="m'+(14+i*157%1250)+' '+(14+i*71%683)+' '+(i%19+1)+' '+(i%8-4)+'"/>').join("");
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-lintel="'+room+'">'+
      '<defs><linearGradient id="lintel-lime" x2="0" y2="1"><stop stop-color="#332b30"/><stop offset=".6" stop-color="#58453f"/><stop offset="1" stop-color="#32242d"/></linearGradient>'+
      '<linearGradient id="lintel-brass" x2=".17" y2="1"><stop stop-color="#bf9770"/><stop offset=".28" stop-color="#68483b"/><stop offset=".35" stop-color="#aa8260"/><stop offset=".72" stop-color="#46313a"/><stop offset="1" stop-color="#795744"/></linearGradient><linearGradient id="lintel-fabric"><stop stop-color="#32232b"/><stop offset=".23" stop-color="#6b493e"/><stop offset=".34" stop-color="#352731"/><stop offset=".58" stop-color="#785749"/><stop offset=".75" stop-color="#392a34"/><stop offset=".96" stop-color="#6b4740"/><stop offset="1" stop-color="#2b2028"/></linearGradient><linearGradient id="lintel-beam" x2="0" y2="1"><stop stop-color="#c99c70" stop-opacity=".55"/><stop offset="1" stop-color="#ffe3a6" stop-opacity="0"/></linearGradient>'+
      '<radialGradient id="lintel-pool" cx=".57" cy=".4" r=".6"><stop stop-color="#9b6f51" stop-opacity=".5"/><stop offset="1" stop-color="#211820" stop-opacity=".2"/></radialGradient>'+
      '<pattern id="lintel-damage" width="341" height="341" patternUnits="userSpaceOnUse"><image href="art/blind-landing/plaster.webp" width="341" height="341"/></pattern>'+
      '<pattern id="lintel-lath" width="32" height="12" patternUnits="userSpaceOnUse"><path d="M0 4h13m13 4h6m-26 3h17" stroke="#a88b74" opacity=".2" stroke-width="1"/></pattern>'+
      '<style>[data-lintel-grille][data-position="aside"]{transform:translate(27px,-9px);opacity:.47}[data-lintel-grille][data-position="aside"] path{stroke:#f0d09c}</style></defs>'+
      '<g id="layer-back"><path d="M0 0h1280v720H0Z" fill="#211a22"/><path d="M0 0l176 116h926L1280 0v720l-178-239H176L0 720Z" fill="#33282e"/>'+
      '<path d="M176 116h926v365H176Z" fill="url(#lintel-lime)"/><path d="M176 116h926v365H176Z" fill="url(#lintel-damage)" opacity=".51" style="mix-blend-mode:soft-light"/><path d="M176 116h926v365H176Z" fill="url(#lintel-lath)"/>'+
      '<path d="M0 720l176-239h926l178 239Z" fill="#3d3135"/><path d="M0 720l176-239h926l178 239Z" fill="url(#lintel-damage)" opacity=".29" style="mix-blend-mode:multiply"/><path d="M0 659h1280M69 592h1142m-1098-48h1064M366 481L223 720m270-239L437 720m198-239v239m145-239 53 239m84-239 137 239" stroke="#2b2229" stroke-width="5"/>'+
      '<path d="M186 181h395q39 5 56 31l16 25h173l15 11h261" fill="none" stroke="#2b222a" stroke-width="11"/><path d="M185 178h395q43 7 60 32l16 25h173l16 10h257" fill="none" stroke="#806d59" stroke-width="3"/><path d="M103 0l138 118m933-118-124 115M0 115l174 59m-174 231 175-20m928-146 177-66m-177 208 177 25" stroke="#58443e" stroke-width="11"/>'+
      '<path d="M0 0h1280v720H0Z" fill="url(#lintel-pool)"/><g stroke="#b09a81" opacity=".26">'+grit+'</g></g>'+
      '<g id="layer-mid">'+art+'</g><g id="layer-front"></g><g id="hotspots">'+hits+'</g></svg>';
  }
  return {gauge,screen,scene};
};
if(typeof module!=="undefined")module.exports=LintelSurveyArt(require("../src/engine/LintelSurvey"));

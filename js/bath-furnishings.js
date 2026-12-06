/* Fitted ceramic ware, real furniture feet, and a cloth moving around its own rail. */
"use strict";
const BathFurnishings=(()=>{
 const P=(d,f,s="none",v=1,m="")=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${v}" stroke-linejoin="round" stroke-linecap="round" ${m}/>`;
 const E=(x,y,a,b,f,s="none",v=1,m="")=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${s}" stroke-width="${v}" ${m}/>`;
 const R=(x,y,w,h,f,s="none",v=1,m="")=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${v}" ${m}/>`;
 const finish=()=>Settings.get("quality"),moving=()=>!Settings.get("reducedMotion")&&!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
 const pattern=(id,path,w,h)=>`<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"><image href="${path}" width="${w}" height="${h}" preserveAspectRatio="none"/></pattern>`;
 const wood="url(#bf-walnut)",clay="url(#bf-glaze)",dark="#3a3026";
 function washstand(){
  const q=finish();
  // Scope the props in an authored stage translation so all vessel components
  // share the tabletop origin; the seal clue keeps its established offset.
  const cabinet=P("M172 462h135l16 11-2 10H154v-10Z",wood,dark,3)+
    (q==="low"?"":P("M172 462h135l16 11H154Z","url(#bf-grain)","none",1,'opacity=".67" style="mix-blend-mode:soft-light"'))+
    P("M156 481h164v17H156Z",wood,dark,2.5)+
    P("M179 491h125m-136-14h144","none","#a08861",1.2)+
    P("M180 489h8l-5 98h-7Zm110 0h7l6 98h-8Z","#494034",dark,2)+
    P("M177 535h123l11 9H167Z",wood,dark,2)+
    P("M168 542h142v9H168Z","#514434",dark,2)+
    P("M161 493h16l-2 102-3 9h-12l3-15Zm142 0h16l-2 104 4 7h-13l-4-9Z",wood,dark,2.4,'data-washstand-legs')+
    P("M166 498l-1 93m144-93 1 93m-129-51h117","none","#937650",1.2);
  const bowl=E(263,471,60,9,"url(#bf-shadow)")+
    P("M221 462q9 19 42 19t43-19Z",clay,"#46555a",1.45)+
    E(263,461,45,13,clay,"#455159",1.75)+E(263,461,38,10,"#303f47","#a1ada8",1.6)+
    E(263,463,32,6.0,"url(#bf-pool)","none",1,'data-wet-water="still-washbasin"')+P("M228 462q24 9 71 2m-64 3q26 5 56 0","none","#acbec0",1.3,'opacity=".6"');
  const jugBody="M242 421q-9-5-12-13 17 2 28 0 10-2 17 3-5 7-5 17q3 8 10 17 8 11 3 18-4 7-19 8h-18q-16-2-18-11-2-9 6-20 5-9 8-19Z";
  const jug=E(255,468,28,5,"url(#bf-shadow)")+
    P("M269 421q21-10 30 3 5 13-2 23-5 7-17 11l-3-6q11-3 14-11 6-18-4-17-7-1-16 4Z",clay,"#536068",1.7,'data-jug-handle')+
    P("M273 422q18-7 24 2m-16 28q8-4 11-9","none","#b4bfbb",1.25)+
    P(jugBody,clay,"#485359",1.6,'data-jug-body')+
    P("M231 409q15 0 22-2 15-3 21 3-6 6-20 7-13-1-23-8Z","#445a62","#a4b4b6",1.25,'data-jug-mouth')+
    P("M239 411q10-2 22-3 6 0 8 2-10 4-21 4Z","#192b33")+
    P("M242 419q19 5 27-1m-20 49q15 3 27-2","none","#60777c",1.1)+
    (q==="low"?"":P("M246 426q-5 13-10 22-4 12 7 16m4-38q6 4 15 2","none","#e0e3ca",2,'opacity=".66" data-jug-glaze')+
      P("M237 452q13-7 42-4m-43 6q14-7 44-4","none","#557781",1.25,'opacity=".67"')+
      (q==="high"?'<g data-jug-crazing clip-path="url(#bf-jug-cut)">'+
        P("M246 433l3 4-5 6 9 5m-4-11 6-3 4 1m10 20l-4 5 4 5m-30-49l4 3m18 44-3 4 2 4","none","#635951",.75,'opacity=".63"')+'</g>':""));
  const fold=P("M194 524l11-7h46l11 9-4 9h-63Z","url(#bf-fold)","#373933",1.5)+
    P("M197 533q25 5 58 0m-53-7 51 1","none","#878879",1.1);
  return `<g data-bath-furnishing="washstand" data-tier="${q}"><defs>
    <linearGradient id="bf-walnut" x2="86%" y2="100%"><stop stop-color="#88725a"/><stop offset=".55" stop-color="#67513b"/><stop offset="1" stop-color="#46392c"/></linearGradient>
    <linearGradient id="bf-glaze" x2="95%" y2="60%"><stop stop-color="#bbc6bd"/><stop offset=".30" stop-color="#b3bfb7"/><stop offset=".58" stop-color="#809597"/><stop offset="1" stop-color="#4e6772"/></linearGradient>
    <linearGradient id="bf-fold" x2="51%" y2="100%"><stop stop-color="#808476"/><stop offset="1" stop-color="#4d5251"/></linearGradient>
    <radialGradient id="bf-pool"><stop stop-color="#66848b"/><stop offset="1" stop-color="#344c57"/></radialGradient>
    <radialGradient id="bf-shadow"><stop stop-color="#11171c" stop-opacity=".72"/><stop offset="1" stop-color="#11171c" stop-opacity="0"/></radialGradient>
    <clipPath id="bf-jug-cut">${P(jugBody,"white")}</clipPath>
    ${q==="low"?"":pattern("bf-grain","art/service-interiors/wood-"+q+".webp",310,128)}
    </defs>${E(240,599,110,19,"url(#bf-shadow)")+
      [166,314].map(x=>E(x,604,14,4,"url(#bf-shadow)","none",1,'data-washstand-contact')).join("")+cabinet+fold+bowl+jug}</g>`;
 }
 function towel(){
   const q=finish(),cloth="M973 316q23-4 35-3 23 5 35-1 16-4 26 2 2 26 3 61l10 57q-22 8-49 4-27-3-68 5l2-19 6-66Z";
   return `<g id="v_btowel" data-bath-furnishing="towel" data-tier="${q}"><defs>
     <linearGradient id="bf-rail" x2="6%" y2="100%"><stop stop-color="#a38654"/><stop offset=".34" stop-color="#6d573c"/><stop offset="1" stop-color="#4f4438"/></linearGradient>
     <linearGradient id="bf-towel" x2="79%" y2="7%"><stop stop-color="#747d7c"/><stop offset=".18" stop-color="#515e61"/><stop offset=".41" stop-color="#797f79"/><stop offset=".62" stop-color="#555e61"/><stop offset=".79" stop-color="#666c69"/><stop offset="1" stop-color="#424d54"/></linearGradient>
     <linearGradient id="bf-damp" x2="0" y2="100%"><stop stop-color="#303d45" stop-opacity="0"/><stop offset="1" stop-color="#243943" stop-opacity=".65"/></linearGradient>
     ${q==="low"?"":pattern("bf-linen","art/bath-furnishings/linen-"+q+".webp",114,120)}
     </defs>${E(946,317,9,10,"#414039","#817153",1.8)+E(1096,317,9,10,"#414039","#817153",1.8)+
      R(946,311,151,8,"url(#bf-rail)","#554a36",.8,'rx="4" data-towel-rail')+
      P("M948 313h146","none","#c1a975",1.2)+
      '<g data-towel-folds>'+P(cloth,"url(#bf-towel)","#444f51",1.6)+
      (q==="low"?"":P(cloth,"url(#bf-linen)","none",1,'opacity=".64" style="mix-blend-mode:soft-light" data-towel-weave'))+
      P("M968 392q23-5 34-1 15 3 31 1 30-5 44-4l5 44q-22 8-49 4-27-3-68 5Z","url(#bf-damp)")+
      P("M980 321q3 52-6 103m13-102q3 40-2 91m22-96q-2 53 0 98m30-95q-6 54-3 100m23-103q-2 59 6 96","none","#323f45",q==="high"?1.8:1.25,'opacity=".67"')+
      P("M968 431q38-7 68 1 24 1 43-6m-107 1q29-5 51-2m14 3q23 3 39-4","none","#a1a3a0",1.25,'opacity=".65" stroke-dasharray="2.2 2.4"')+
      (moving()?'<animateTransform data-towel-nudge attributeName="transform" type="rotate" values="0 1021 316;2.5 1021 316;-1.8 1021 316;1 1021 316;0 1021 316" keyTimes="0;.21;.46;.68;1" calcMode="linear" dur=".82s" begin="indefinite" restart="always"/>':"")+"</g>"}</g>`;
 }
 function nudge(){
   if(!moving())return false;
   const animation=document.querySelector('#scene-holder #v_btowel [data-towel-nudge]');
   if(typeof animation?.beginElement!=="function")return false;
   animation.beginElement();return true;
 }
 return {washstand,towel,nudge};
})();

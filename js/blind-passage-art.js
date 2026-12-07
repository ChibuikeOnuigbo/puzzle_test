"use strict";
const BlindPassageArt=(D=>{
 const p=(d,f="none",s="none",w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const r=(x,y,w,h,f,s="none",k=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+k+'"/>';
 const e=(x,y,a,b,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+f+'"/>';
 const g=(id,s)=>'<g id="v_'+id+'">'+s+'</g>';
 const left=[138,164,166,362],right=[975,164,166,362],plan=[988,177,157,334],clock=[975,181,166,359],ticketDoor=[763,174,160,352];
 function door(id,destination,box,preview,turned=false){
  const [x,y,w,h]=box,inner={x:x+12,y:y+11,width:w-24,height:h-14},id2="bp-door-"+id;
  const leaf=turned?p("M"+(x+9)+" "+(y+11)+"l38 18v"+(h-57)+"l-38 24Z","#51463c","#302821",3)+
    p("M"+(x+13)+" "+(y+20)+"l21 13v"+(h-65),"none","#907450",2)+
    r(x+32,y+h*.60,9,17,"#584430","#986e46",1)+p("M"+(x+34)+" "+(y+h*.60+9)+"h8","none","#c9a267",2):"";
  return g(id,'<g data-wall-frame="'+box+'"><defs><clipPath id="'+id2+'">'+r(inner.x,inner.y,inner.width,inner.height,"white")+'</clipPath></defs>'+
   r(x,y,w,h,"#655547","#302922",5)+r(inner.x,inner.y,inner.width,inner.height,"#292627","#8a7559",2)+
   (preview?"":DoorwayView.slot(destination,inner,{cut:id2}))+leaf+p("M"+(x-1)+" "+(y+h-2)+"h"+(w+2),"none","#97806a",2)+'</g>');
 }
 function stitched(s,preview){
  if(s.open)return door("bp-entry",D.room,plan,preview,true);
  const [x,y,w,h]=plan;
  return g("bp-open",r(x,y,w,h,"#4b493f","#38352d",2)+
   p("M"+(x+2)+" "+(y-2)+"h"+(w-4)+"v"+(h+2)+"H"+(x+2)+"Z","none","#8e795e",1.6)+
   p("M"+(x+103)+" "+(y+46)+"l-1 107-10 24v54l1 47","none","#9b6d60",1.6)+
   r(x+115,y+173,10,31,"#524638","#998068",1.3)+p("M"+(x+119)+" "+(y+189)+"h10","none","#b59368",2.1));
 }
 const north=(s,preview)=>s.swing?door("bp-from-clock",D.room,clock,preview):"";
 const spot=(hub,hs,s)=>hub===D.source?s.open?hs("bp-entry",...plan,"Enter the open wall passage","v_bp-entry"):
   hs("bp-open",...plan,"Pull the hidden lattice upright","v_bp-open"):hub===D.receiver&&s.swing?
   hs("bp-from-clock",...clock,"Walk through the opened maintenance return","v_bp-from-clock"):"";
 function walls(q){
  return '<defs><linearGradient id="bp-wall" x2=".18" y2="1"><stop stop-color="#514a43"/><stop offset=".68" stop-color="#4e403c"/><stop offset="1" stop-color="#322b29"/></linearGradient>'+
   '<linearGradient id="bp-wood" x2=".20" y2="1"><stop stop-color="#947555"/><stop offset=".38" stop-color="#5d4b3d"/><stop offset="1" stop-color="#382d28"/></linearGradient>'+
   '<radialGradient id="bp-light"><stop stop-color="#b68b62" stop-opacity=".4"/><stop offset="1" stop-color="#1c1b20" stop-opacity="0"/></radialGradient>'+
   '<clipPath id="bp-floor-cut">'+p("M103 526h1069l108 194H0Z","white")+'</clipPath></defs>'+
   r(0,0,1280,720,"#212328")+r(103,48,1069,478,"url(#bp-wall)")+
   (q==="low"?"":'<image href="art/north-clock/brick-'+q+'.webp" x="103" y="48" width="1069" height="478" preserveAspectRatio="none" opacity=".30"/>')+
   p("M103 48 0 0v720l103-194Zm1069 0 108-48v720l-108-194Z","#202327")+
   p("M103 526h1069l108 194H0Z","#3e3832")+
   (q==="low"?"":'<image href="art/north-clock/plank-'+q+'.webp" x="0" y="526" width="1280" height="194" preserveAspectRatio="none" clip-path="url(#bp-floor-cut)" opacity=".29"/>')+
   p("M104 526h1068M48 624h1184M322 526 229 720m408-194v194m281-194 98 194","none","#292522",3)+
   e(624,280,445,267,"url(#bp-light)")+
   p("M632 0v95m-23 2h48l20 22h-88Z","url(#bp-wood)","#42362e",4)+e(631,121,34,4,"#d5b582");
 }
 function render(q,s,hs,preview=false){
  const copper=(route)=>p(route,"none","#302723",18)+p(route,"none","#796047",12)+p(route,"none","#a08460",2);
  const compact=(art)=>'<g transform="translate(125 0) scale(.67 1)">'+art+'</g>';
  const bore=compact(r(378,151,529,293,"#413932","#776049",3)+r(391,162,505,269,"#51463b","#352c28",2)+
    p("M398 182h491m-491 228h491m-488-187h485m-485 37h485m-485 51h485m-485 39h485","none","#645342",2)+
    p("M421 164v266m442-266v266","none","#705845",6)+
    copper("M444 117v104q0 17 18 17h359q19 0 19 19v139")+
    copper("M514 138v141q0 15 18 15h213q17 0 17 18v98")+
    copper("M637 138v224q0 12 18 12h60v49")+
    p("M432 206h24m47 59h22m100 41h23m182 23h21m-103 9h25","none","#756054",18)+
    p("M432 208h24m47 59h22m100 41h23m182 23h21m-103 9h25","none","#b19369",2)+
    (q==="low"?"":p("M416 286l8 29-9 28 7 31m427-184-8 50m-301 115v25m95 10v13","none","#796352",1.2)));
  const a=bore+door("bp-back",D.source,left,preview)+door("ot-entry",ReturnTicket.room,ticketDoor,preview,true)+
    (s.swing?door("bp-clock",D.receiver,right,preview):
     g("bp-fold",r(right[0],right[1],right[2],right[3],"#635247","#372c26",5)+
      r(986,175,143,339,"#534439","#3e342b",2)+p("M988 199h138m-138 84h138m-138 89h138m-138 115h138","none","#776251",3)+
      p("M1079 273v63h30m-19-9 3 11-10 1","none","#be9b6d",6)+p("M1079 273v65h30","none","#5c4835",1.4))),
   bench=e(543,628,205,33,"#231e19")+
    p("M399 497h300l40 53H359Zm-35 53h378v31H364Zm39 31h24l-3 48h-22Zm294 0h24v48h-22Z","url(#bp-wood)","#352921",3)+
    p("M429 511h254l18 23H413Z","#4d3d34","#766054",2),
   prop=s.witness?"":g("bp-witness",p("M540 493l107-8 44 39-126 8Z","#c9af81","#694e3b",2)+
      p("M557 500l94-5m-87 15 98-6m-93 15 34-2","none","#6c5743",2)+e(652,511,5,4,"#7f453b"));
  let h="";
  if(!preview){
   const k=(id,b,name)=>hs("bp-"+id,...b,name,"v_bp-"+id);
   h=k("back",left,"Take the ordinary return to the fitting table")+
    (s.swing?k("clock",right,"Use the real maintenance exit to the recorder"):k("fold",[1017,238,97,146],"Pull the bent maintenance lever"))+
    (!s.witness&&s.swing?k("witness",[535,473,170,65],"Take the note left under the wall lining"):"")+
    hs("ot-entry",...ticketDoor,"Step into the old checking room","v_ot-entry");
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-blind-passage="" data-door-wall="103,48,1172,526"><g id="layer-back">'+
   walls(q)+'</g><g id="layer-mid">'+a+bench+prop+'</g><g id="layer-front"></g><g id="hotspots">'+h+'</g></svg>';
 }
 return Object.freeze({stitched,north,spot,render});
})(BlindPassage);

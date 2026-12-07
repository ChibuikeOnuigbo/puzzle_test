/* Weather from a real sash and a proof hanging from one fixed clip rail.
 * The layer stays behind the bench, doors and active evidence. */
"use strict";
const ShedWeather=(()=>{
 const wood="M27 409H1252V528H27Z",opening="M529 184H707V344H529Z", wet="M548 525l159-10 135 55q-19 24-46 31l-200-15-58-26Z";
 const path=(d,c,e="")=>'<path d="'+d+'" fill="'+c+'" '+e+'/>';
 const r=(x,y,w,h,c,e="")=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" '+e+'/>';
 const span=(v,a,b)=>a+(v%(b-a));
 function wall(q,s){
  const high=q==="high",detail=q!=="low",frost=Array.from({length:detail?22:8},(_,i)=>{
   const x=span(i*107+11,527,709),y=span(i*83+3,184,344),len=12+(i*11)%43;
   return 'M'+x+' '+y+'q-2 '+Math.round(len*.42)+' -4 '+len;
  }).join("");
  const nails=Array.from({length:detail?6:3},(_,i)=>{
   const y=419+i*(detail?21:42);
   return path("M31 "+y+"H1251","#151b19",'stroke="#211d19" stroke-width="2" opacity=".67"')+
    path("M29 "+(y+2)+"h1218","none",'stroke="#ab9b76" opacity=".28"')+
    (detail?Array.from({length:14},(_,j)=>{
     const x=40+92*j+i%3*12;
     return x>1248?"":'<circle cx="'+x+'" cy="'+(y+5)+'" r="'+(j%2?1.6:1.2)+'" fill="#24221b"/>';
    }).join(""):"");
  }).join("");
  const image=detail?'<image href="art/record-shed/dark-planks-'+q+'.webp" width="343" height="211" preserveAspectRatio="none"/>':"";
  let beams=path("M529 341H707l219 207-369-9Z","url(#shed-cool-wall)",'data-shed-light-column opacity=".67"')+
    path("M543 537h262l179 143H621Z","url(#shed-cool-floor)",'data-shed-light-floor opacity=".65"');
  if(high)beams+=path("M616 347h8l84 184h-18Z","#151b23",'opacity=".23"')+
     path("M643 535l58-1 78 79-74-11Z","#172129",'opacity=".19"');
  const field=path("M527 308l25-19 13-1 41 17 38-30 46 26 46-13v65H523Z","#263c43")+
     path("M521 323l20-35 10 24 15-31 15 29 11-13 16 13 19-24 12 17 16 4 25-15 11 11 15-6 9 33Z","#1e2f33");
  const shutter= '<g data-shed-cool-sash transform="translate(0 0)">'+
   path("M524 177h191v171H524Z","#261f1b",'stroke="#151919" stroke-width="5"')+
   path("M520 179h199l-8 176H525Z","none",'stroke="#88816a" stroke-width="4" opacity=".67"')+
   '<g clip-path="url(#shed-sash-clip)">'+path(opening,"url(#shed-cool-glass)")+
   '<circle cx="666" cy="213" r="'+(high?23:16)+'" fill="url(#shed-halo)"/><circle cx="666" cy="212" r="8.5" fill="#c3cbc5" opacity=".72"/>'+
   field+
   path(frost,"none",'stroke="#bac7c3" stroke-width="1.05" opacity=".41" stroke-linecap="round" data-shed-drops'+(s.rain?' class="shed-glass-slide"':""))+
   (high?path("M538 202l62 44m40 23 58 40m-162-54 51 37","none",'stroke="#a2b1ae" opacity=".18" stroke-width="2"'):"")+
   '</g>'+path("M616 186v158m-86-68h175","none",'stroke="#352f29" stroke-width="8"')+
   path("M615 189v153m-84-68h172","none",'stroke="#827f70" stroke-width="2" opacity=".74"')+
   path("M514 344h212l-8 15H522Z","#665a47",'stroke="#332e26" stroke-width="3"')+
   path("M525 348h189","none",'stroke="#b2a58d" stroke-width="1.2" opacity=".61"')+
   path("M538 358h12v11h-12Zm153 0h11v11h-11Z","#3e372d")+'</g>';
  return '<g pointer-events="none" data-record-shed-weather="'+q+'"><defs>'+
     '<clipPath id="shed-sash-clip">'+path(opening,"#fff")+'</clipPath>'+
     '<clipPath id="shed-wet-clip">'+path(wet,"#fff")+'</clipPath>'+
      (detail?'<pattern id="shed-wall-timber" patternUnits="userSpaceOnUse" width="343" height="211">'+image+'</pattern>':"")+
     '<radialGradient id="shed-halo"><stop stop-color="#c0cfca" stop-opacity=".50"/><stop offset="1" stop-color="#b7c9c7" stop-opacity="0"/></radialGradient>'+
     '<linearGradient id="shed-cool-glass" x2=".4" y2="1"><stop stop-color="#203545"/><stop offset="1" stop-color="#455960"/></linearGradient>'+
     '<linearGradient id="shed-cool-wall" x2=".24" y2="1"><stop stop-color="#a1bfd4" stop-opacity=".38"/><stop offset=".56" stop-color="#7099b8" stop-opacity=".13"/><stop offset="1" stop-color="#a0c0d0" stop-opacity="0"/></linearGradient>'+
     '<linearGradient id="shed-cool-floor" x2=".37" y2="1"><stop stop-color="#92b6ca" stop-opacity=".31"/><stop offset="1" stop-color="#79a0bc" stop-opacity="0"/></linearGradient>'+
     '<style>@keyframes shed-drop{0%{transform:translate(1px,-16px);opacity:.16}45%{opacity:.47}100%{transform:translate(-3px,33px);opacity:.04}}.shed-glass-slide{animation:shed-drop 2.2s linear infinite}</style>'+
     '</defs>'+
     path(wood,"#51483a",'opacity=".89"')+(detail?path(wood,"url(#shed-wall-timber)",'opacity="'+(high?".49":".34")+'" data-record-shed-timber'):"")+
     nails+beams+
     path(wet,"#253437",'opacity=".53" data-record-shed-damp')+
     (detail?'<g clip-path="url(#shed-wet-clip)">'+path("M571 544q64-14 169 7m-177 2q130-10 208 8m-176 4 93 10m19 1 84-4","none",'stroke="#718b8e" opacity=".25" stroke-width="1.7"')+'</g>':"")+
     shutter+'</g>';
 }
 function rack(q,{raised=false,prior=1,motion=false}={}){
  const high=q==="high",detail=q!=="low",yt=278,scale=raised?.24:1;
  const paper="M0 3l92 1 8 22-5 31 6 16-14 13-15-7-26 10-19-11-27 2-12-15 3-20Z";
  const stitch='stroke="#352a27" stroke-width="2" opacity=".68"';
  const leafAnim=motion?'<animateTransform attributeName="transform" type="scale" from="1 '+prior+'" to="1 '+scale+'" dur=".26s" calcMode="spline" keyTimes="0;1" keySplines=".18 .72 .28 1" fill="freeze"/>':"";
  const red=Array.from({length:high?16:6},(_,i)=>{
   const x=870+i*17%93,y=395+i*21%32;
   return path("M"+x+" "+y+"l"+(1+i%8)+" "+(1+i%3)+"-"+(4+i%5)+" 1Z",i%3===0?"#593733":"#3e2929",'opacity="'+(.47+(i%4)*.09)+'"');
  }).join("");
  const wash=Array.from({length:high?22:5},(_,i)=>{
   const x=(i*47)%90,y=9+(i*19)%70;
   return path("M"+x+" "+y+"l"+(2+i%14)+" 0-2 "+(3+i%9)+"Z",i%3===0?"#85766a":"#715144",'opacity="'+(.10+(i%4)*.05)+'"');
  }).join("");
  const print='M5 49l12-17 9 10 11-20 17 17 12-20 9 16L96 38m-87 16 75-4m-69 10 28 7 32-10m-17 13 17-4';
  return '<g id="v-rain-rack" data-shed-rack="'+(raised?1:0)+'" pointer-events="none"><defs>'+
     '<clipPath id="shed-rack-paper-cut">'+path(paper,"#fff")+'</clipPath>'+
     '<linearGradient id="shed-damp-paper" x2=".2" y2="1"><stop stop-color="#bcae88"/><stop offset=".56" stop-color="#95826c"/><stop offset="1" stop-color="#685248"/></linearGradient>'+
     '<linearGradient id="shed-board" x2=".1" y2="1"><stop stop-color="#776047"/><stop offset=".34" stop-color="#473b2e"/><stop offset=".92" stop-color="#242725"/></linearGradient>'+
     '</defs>'+
     path("M802 259l198 6-3 127-211 6Z","#201d1a",'opacity=".76"')+
     path("M789 253h208l-8 129-204 8Z","url(#shed-board)",'stroke="#27231f" stroke-width="4"')+
     (detail?path("M794 260h194l-7 117-190 7Z","url(#shed-wall-timber)",'opacity=".37"'):"")+
     path("M790 291h204m-207 37h204m-206 36h199","none",stitch)+
     path("M793 255h201m-204 122h188","none",'stroke="#9a8260" opacity=".63" stroke-width="2"')+
     '<g data-shed-print-backing transform="translate(846 '+yt+')">'+path("M0 4h94l3 72-91 8Z","#ad9c7d",'stroke="#675643" stroke-width="2"')+
       path(print,"none",'stroke="#414a46" opacity=".68" stroke-width="1.5"')+
       (detail?path("M11 56l12 5 17-4m-25 18h12m13-7 29-1m-60 4 14 2","none",'stroke="#8a5b4a" opacity=".47"'):"")+
     '</g>'+
     '<g transform="translate(846 '+yt+')"><g data-shed-print-leaf transform="scale(1 '+scale+')">'+leafAnim+
       path(paper,"url(#shed-damp-paper)",'stroke="#554738" stroke-width="2.5"')+
       '<g clip-path="url(#shed-rack-paper-cut)">'+wash+
       path("M3 35l19 3 11 7 31-12 32 4m-83 9 11 5m26 19 36-10","none",'stroke="#604f49" opacity=".59" stroke-width="1.6"')+
       path("M12 78q11-14 23-5t18-2l14 9 21-6-5 12-30 4-22-7Z","#653c37",'opacity=".64"')+
       '</g></g></g>'+
     path("M797 270q87 11 194 0","none",'stroke="#242825" stroke-width="6"')+
     path("M797 268q87 11 194 0","none",'stroke="#a08966" stroke-width="1.3" opacity=".64"')+
     '<g data-shed-print-fasteners>'+[[850,275],[935,276]].map(([x,y])=>r(x,y-4,7,14,"#8f7759",'rx="1" stroke="#4b3d2c" stroke-width="1"')+
     path("M"+(x+2)+" "+(y-2)+"v8","none",'stroke="#c4a982" opacity=".66"')).join("")+'</g>'+
     path("M788 382l211-3-6 10-198 8Z","#5f513c",'stroke="#2c2a23" stroke-width="2"')+
     (detail?'<g data-shed-ink-spots>'+red+'</g>':"")+
     '</g>';
 }
 return {wall,rack};
})();

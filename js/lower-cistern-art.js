/* Hand-drawn cisterns with independent wet surfaces and physical gauge stops. */
"use strict";
const LowerCisternArt=(C=>{
 const P=(d,f,s="none",w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const R=(x,y,w,h,f,s="none",sw=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'"/>';
 const E=(x,y,rx,ry,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"/>';
 const D=(x,y,r,f,s="none",w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
 const X=e=>e.mirror?[892,418]:[418,892];
 const top=259,bottom=471,height=212;
 function door(to,code,x,y,w,h,p){
   const clip="lc-"+code;
   return '<g id="'+clip+'-door" data-wall-frame="'+[x,y,w,h]+'"><defs><clipPath id="'+clip+'">'+R(x+9,y+10,w-18,h-10,"white")+'</clipPath></defs>'+
     R(x,y,w,h,code==="forward"?"#5c5f51":"url(#lc-steel)","#24262b",5)+
     R(x+9,y+10,w-18,h-10,"#20292b","#756a54",1)+
     (p?"":DoorwayView.slot(to,{x:x+9,y:y+10,width:w-18,height:h-10},{cut:clip}))+
     P("M"+(x+1)+" "+(y+h-2)+"h"+(w-2),"none","#877360",4)+'</g>';
 }
 const entry=hs=>({art:door(C.room,"forward",998,152,138,266),
   hot:hs("lc-enter",998,152,138,266,"Walk through the open cistern doorway","lc-forward-door")});
 const defs=q=>`<defs>
   <linearGradient id="lc-wall" x2="22%" y2="100%"><stop stop-color="#44474b"/><stop offset=".65" stop-color="#434747"/><stop offset="1" stop-color="#35383b"/></linearGradient>
   <linearGradient id="lc-floor" x2="22%" y2="100%"><stop stop-color="#5a5a55"/><stop offset="1" stop-color="#2c3035"/></linearGradient>
   <linearGradient id="lc-steel" x2="84%" y2="95%"><stop stop-color="#9b977e"/><stop offset=".31" stop-color="#626c67"/><stop offset=".78" stop-color="#484f51"/><stop offset="1" stop-color="#343a40"/></linearGradient>
   <linearGradient id="lc-brass" x2="26%" y2="100%"><stop stop-color="#c4a275"/><stop offset=".58" stop-color="#977459"/><stop offset="1" stop-color="#6e5148"/></linearGradient>
   <linearGradient id="lc-water" x2="20%" y2="100%"><stop stop-color="#91b7b2" stop-opacity=".83"/><stop offset=".25" stop-color="#638b8f" stop-opacity=".74"/><stop offset="1" stop-color="#345c6a" stop-opacity=".94"/></linearGradient>
   <linearGradient id="lc-glass" x2="100%" y2="12%"><stop stop-color="#c1d2c6" stop-opacity=".10"/><stop offset=".23" stop-color="#c8d9d4" stop-opacity=".4"/><stop offset=".29" stop-color="#d1e0de" stop-opacity=".21"/><stop offset=".34" stop-color="#6e979d" stop-opacity=".06"/><stop offset=".9" stop-color="#a7bfb5" stop-opacity=".13"/><stop offset="1" stop-color="#a9bebc" stop-opacity=".26"/></linearGradient>
   <radialGradient id="lc-lamp"><stop stop-color="#e2b881" stop-opacity=".34"/><stop offset=".61" stop-color="#d4945b" stop-opacity=".09"/><stop offset="1" stop-color="#b58c60" stop-opacity="0"/></radialGradient>
   <linearGradient id="lc-spill" x2="0" y2="100%"><stop stop-color="#cf9b62" stop-opacity=".18"/><stop offset=".77" stop-color="#bc8b59" stop-opacity=".03"/><stop offset="1" stop-color="#bc8b59" stop-opacity="0"/></linearGradient>
   <radialGradient id="lc-contact"><stop stop-color="#20242b" stop-opacity=".8"/><stop offset="1" stop-color="#20242b" stop-opacity="0"/></radialGradient>
   ${q==="low"?"":`<pattern id="lc-concrete" width="285" height="208" patternUnits="userSpaceOnUse"><image href="art/service-interiors/plaster-${q}.webp" width="285" height="208"/></pattern>`}
  </defs>`;
 function place(q,p){
   let s=R(0,0,1280,720,"#2d3137")+
     P("M0 0l105 68v434L0 720Zm1280 0-105 68v434l105 218Z","#31343a","#272a32",4)+
     R(105,68,1070,434,"url(#lc-wall)")+
     P("M105 502h1070l105 218H0Z","url(#lc-floor)","#33383c",4);
   if(q!=="low")s+=R(105,68,1070,434,"url(#lc-concrete)").replace("/>",' opacity=".32" style="mix-blend-mode:soft-light"/>');
   s+=P("M106 159h1068m-1068 321h1068m-1068 22h1068M74 569h1132M38 648h1204M226 502 177 720m233-218-27 218m240-218v218m229-218 30 218m225-218 48 218","none","#323338",3)+
      P("M723 23v89m-29 0h58l15 25-12 7h-64l-12-7Z","url(#lc-steel)","#292828",4)+E(723,139,27,4.4,"#e8bc8a")+
      P("M702 142h42l163 357H553Z","url(#lc-spill)")+E(723,321,289,246,"url(#lc-lamp)")+
      P("M967 84l-10 39 12 16-7 26 8 14-4 69m-16-82 12-1m-5-44-14-14M277 423l12 23-7 18 6 35m749-13 22 8 11-3 18 11","none","#2b3032",1.55)+
      P("M632 557l30-10 22 4 13-3 22 5 2 8-26 4-2 5-50 4-30-4Z","#424747")+
      P("M641 566l25-3 15 1m-24-9 28-3m19 8 13-1","none","#6c6557",1)+
      P("M986 491l21-7 13 8-6 5-14 1-14-3Zm25 0 26 4-4 3-21-2Z","#463c36")+
      door(C.home,"return",136,193,143,309,p);
   return s;
 }
 function valve(x,y,id,kind){
   const glyph=kind==="fill"?"M-8 0h16m-8-8v16":kind==="drain"?"M-8 0h16":
     kind==="left"?"M8 0h-16m0 0 7-5m-7 5 7 5":"M-8 0h16m0 0-7-5m7 5-7 5";
   return '<g id="v_lc-'+id+'" transform="translate('+x+' '+y+')">'+
     D(1,2,22,"#3e3d3a","#29272c",3)+
     '<g data-lc-valve="'+id+'">'+D(0,0,18,"url(#lc-brass)","#514441",2)+
     P("M-11-11 11 11m0-22-22 22","none","#714e47",2)+D(0,0,11,"#464a45","#b29373",1.3)+P(glyph,"none","#e7c69b",1.5)+'</g></g>';
 }
 function gauge(t,which,q,p){
   const e=t.e,small=which==="a",idx=small?0:1,x=X(e)[idx],w=small?176:229,edge=x-w/2,
     cap=e[which],level=n=>bottom-height*n/cap,marker=small?0:e.target;
   const y=level(t.state[which]),my=level(marker),clip="lc-tank-"+which;
   let a=E(x,508,w*.86,22,"url(#lc-contact)")+
     P("M"+(edge+10)+" 478h19l-11 44h-23Zm"+(w-38)+" 0h19l14 44h-22Z","url(#lc-steel)","#383534",3)+
     '<g data-lc-tank="'+which+'" role="img" aria-label="'+(small?"Narrow vessel. Capacity "+cap+", bottom must stay dry":"Wide vessel. Capacity "+cap+", brass waterline at "+marker)+'">'+
     R(edge,238,w,255,"url(#lc-steel)","#393538",4)+R(edge+9,247,w-18,235,"#303b41","#897a65",2)+
     '<defs><clipPath id="'+clip+'">'+R(edge+16,top,w-32,height,"#fff")+'</clipPath></defs>'+
     R(edge+16,top,w-32,height,"#34434b")+
     '<g clip-path="url(#'+clip+')">'+
     '<rect data-lc-water="'+which+'" x="'+(edge+16)+'" y="'+y+'" width="'+(w-32)+'" height="'+(bottom-y)+'" fill="url(#lc-water)"/>'+
     '<path data-lc-rim="'+which+'" d="M'+(edge+19)+' '+y+'h'+(w-38)+'" stroke="#b2d9cc" stroke-opacity="'+(t.state[which]===0?0:.70)+'" stroke-width="2.5" fill="none"/>'+
     R(edge+16,top,w-32,height,"url(#lc-glass)")+
     P("M"+(edge+30)+" 274v150m8-136v85","none","#aac1bc",q==="low"?1.6:2.4)+
     '</g>';
   for(let i=0;i<=cap;i++){
     const yy=level(i);
     a+=P("M"+(edge+w-9)+" "+yy+"h-"+(i%2?17:28),"none",i===marker?"#e0bb83":"#837c66",i===marker?3:1.1);
   }
   a+=P("M"+(edge+7)+" 251h"+(w-14)+"m-"+(w-14)+" 231h"+(w-14),"none","#a28f73",2)+
     P("M"+(edge-10)+" "+my+"h37l9 6-9 6h-37Z","#ba9666","#624a3e",2)+
     P("M"+(edge+2)+" "+(my+6)+"h14","none","#72594a",1.4);
   for(const x2 of [edge+5,edge+w-5])for(const y2 of [249,485])a+=D(x2,y2,2.8,"#aa8d69","#48453f",1);
   if(q!=="low")for(const [i,dy,w] of [[0,5,2],[1,2,6],[2,6,3],[3,5,6],[4,3,2],[5,6,8]])
     a+=P("M"+(edge+12+i*23)+" "+(480+dy)+"q"+w+" -2 "+(w+1)+" 0","none",i%2?"#625547":"#8b7b64",1.3);
   a+="</g>";
   if(!p)a+=valve(x,215,"fill-"+which,"fill")+valve(x,529,"drain-"+which,"drain");
   return a;
 }
 function scene(t,hs,q,passive=false){
   const e=t.e,[xa,xb]=X(e),[left,right]=xa<xb?[xa,xb]:[xb,xa],
     direction=xa<xb?["pour-ab","pour-ba"]:["pour-ba","pour-ab"];
   const nursery=SiltNurseryRoom.entrance(hs,passive);
   let pipe=P("M"+left+" 194v-16q0-13 13-13h"+(right-left-26)+"q13 0 13 13v16","none","#3d3b3b",16)+
     P("M"+left+" 196v-18q0-13 13-13h"+(right-left-26)+"q13 0 13 13v18","none","#8a8b72",7)+
     P("M"+left+" 550v30h"+(right-left)+"v-30","none","#3c3d41",14)+P("M"+left+" 550v30h"+(right-left)+"v-30","none","#6a6860",4)+
     P("M509 386h292","none","#333c3f",16)+P("M510 383h291","none","#909277",7)+
     P("M599 388h100l-9 24h-82Z","url(#lc-steel)","#393738",3);
   // The paper is on a separate upper tray, clear of both live valves and sight tubes.
   let front=R(562,248,185,96,"url(#lc-steel)","#332f31",4)+
     R(574,261,159,64,"#2b302f","#847663",2)+
     '<g id="v_lc-take" data-lc-paper>'+P("M584 275l138-4 4 38-146 2Z","#c8b297","#6d5146",2)+
     P("M591 284h110m-112 8 97-3m-97 14 54-3","none","#887458",1.5)+'</g>'+
     '<g data-lc-shutter>'+R(574,261,159,64,"url(#lc-steel)","#695a4e",2)+
     P("M585 274h138m-129 38h118","none","#9d8d70",1.8)+'</g>';
   let hot=nursery.hot;
   if(!passive){
     front+=valve(588,388,direction[0],"right")+valve(711,388,direction[1],"left");
     const nozzle=which=>'<g data-lc-stream="'+which+'" opacity="0">'+
       P("M"+X(e)[which==="a"?0:1]+" 235v32","none","#9db9b5",4)+'</g>';
     front+=nozzle("a")+nozzle("b");
     const h=(id,x,y,w,hh,label)=>hs("lc-"+id,x,y,w,hh,label,"v_lc-"+id);
     hot+=hs("lc-exit",136,193,143,309,"Return through the ordinary doorway","lc-return-door");
     if(!t.state.filed)hot+=h("take",562,251,185,96,"Take the care roster from the lifted case")+
       h("fill-a",xa-35,185,70,59,"Fill the narrow vessel")+
       h("fill-b",xb-35,185,70,59,"Fill the wide vessel")+
       h("drain-a",xa-35,504,70,60,"Drain the narrow vessel")+
       h("drain-b",xb-35,504,70,60,"Drain the wide vessel")+
       h(direction[0],550,359,75,57,xa<xb?"Pour narrow to wide":"Pour wide to narrow")+
       h(direction[1],674,359,75,57,xa<xb?"Pour wide to narrow":"Pour narrow to wide");
   }
   return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-lower-cistern="'+(passive?"preview":"room")+'" data-door-wall="105,68,1175,502">'+defs(q)+
     '<g id="layer-back">'+place(q,passive)+nursery.art+'</g><g id="layer-mid"><g id="lc-bench">'+pipe+gauge(t,"a",q,passive)+gauge(t,"b",q,passive)+front+'</g></g>'+
     '<g id="layer-front"></g><g id="hotspots">'+hot+'</g></svg>';
 }
 return {entry,scene,top,bottom,height,X};
})(LowerCistern);

/* Camera projection for the illustrated view; the shadows are never preselected images. */
"use strict";
const BacklitAlibiArt=(M=>{
 const P=(d,f,s="none",w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
 const R=(x,y,w,h,f,s="none",g=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+g+'"/>';
 const E=(x,y,rx,ry,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"/>';
 const point=([x,y,z])=>{const d=844/(z+5.62);return [640+(x-.11)*d+1.55*(d-844/(M.wall+5.62)),309+(2.05-y)*d];};
 const D=(p,q)=>p.map((v,i)=>v+q[i]);
 const outline=points=>"M"+points.map(v=>point(v).map(q=>q.toFixed(2)).join(" ")).join("L")+"Z";
 const pos=start=>'<g transform="translate('+point(start).map(v=>v.toFixed(2)).join(" ")+')">';
 const group=(id,art)=>'<g id="v_ba-'+id+'">'+art+'</g>';
 const fitted=[131,215,145,288];
 function returnArt(passive){
   const [x,y,w,h]=fitted,cut="ba-hatch";
   return '<g id="v_ba-out" data-wall-frame="'+fitted.join(",")+'"><defs><clipPath id="'+cut+'">'+R(x+10,y+10,w-20,h-10,"#fff")+'</clipPath></defs>'+
     R(x,y,w,h,"url(#ba-iron)","#282527",6)+R(x+10,y+10,w-20,h-10,"#292823","#9e8a70",2)+
     (passive?"":DoorwayView.slot(M.home,{x:x+10,y:y+10,width:w-20,height:h-10},{cut}))+
     P("M"+x+" "+(y+h-1)+"h"+w,"none","#a2886b",4)+'</g>';
 }
 const turnSign=()=>'<g id="v_ba-in">'+R(1030,104,87,39,"#554b3b","#262425",4)+
   P("M1041 112h65m-53 12h35m-8-7 8 7-8 7","none","#a2875f",2.3)+'</g>';
 const enter=hs=>hs("ba-in",1015,98,115,52,"Turn around the Relay Bay into the shadow studio","v_ba-in");
 function plate(g,i){
   const s=g.s,body=M.body(i,s),[x,y,z]=body,[cx,ground]=point([x,0,z]);
   const sil=M.iron(i,s),offset=[.014,-.014,-.06];
   const marker=outline(sil.map(v=>D(v,offset)));
   const stanchion=pos([x,y-.16,z]);
   const link=pos([x,.63,z]);
   const ring=E(1,2,14,10,"#31282a")+E(0,0,12,8,"#8f7658")+P("M-5 0h10","none","#dfb787",1.8);
   return '<g data-ba-form="'+i+'" data-ba-slot="'+(i===0?s.a:s.b)+'">'+
     P(outline([[x-.24,0,z-.22],[x+.24,0,z-.22],[x+.25,0,z+.22],[x-.25,0,z+.22]]),"#443c34","#75634e",1.55)+
     '<path d="M'+cx+' '+ground+'L'+point([x,y-.17,z]).join(" ")+'" stroke="#403a38" stroke-width="8"/>'+
     '<path d="M'+(cx-1.6)+' '+ground+'L'+point([x-.009,y-.17,z]).join(" ")+'" stroke="#846b59" stroke-width="2"/>'+
     P(outline(sil.map(v=>D(v,[0,0,.05]))),"#322d2b","#292327",3)+P(marker,"url(#ba-iron)","#332b2e",3)+
     P("M"+point(D(sil[0],[.014,.012,-.062])).join(" ")+"L"+point(D(sil[1],[-.014,.019,-.063])).join(" "),"none","#ae9872",2)+
     stanchion+E(0,0,5,5,"#a08060")+'</g>'+group(i===0?"a":"b",link+ring+'</g>')+'</g>';
 }
 function lamp(g){
   const center=M.lamp(g.s),[x,y]=point(center);
   // Head pivots along a ceiling rail; its target is always the receiving wall.
   const [,rail]=point(D(center,[0,.56,0]));
   return P("M"+(x+4)+" "+y+"V"+rail,"none","#635248",6)+R(x-13,rail-6,30,12,"#83745f","#302726",3)+
     P("M"+(x-17)+" "+(y-15)+"l33-9 12 8 1 30-20 10-27-7Z","url(#ba-iron)","#332627",4)+
     E(x+22,y+3,8.5,15,g.s.armed?"#f0bc80":"#7e6e5a");
 }
 const shapes=(e,s)=>[0,1].map(i=>{
   const target=outline(M.marks(e)[i]),tail=s.armed?outline(M.cast(i,s)):"";
   return (tail?'<path data-ba-shadow="'+i+'" d="'+tail+'" fill="#2d2427" fill-opacity=".75"/>':"")+
     '<path data-ba-registration="'+i+'" d="'+target+'" fill="none" stroke="'+(i===0?"#e4c18a":"#b6c6b2")+'" stroke-width="2" stroke-dasharray="'+(i===0?"5 4":"2 4")+'"/>';
 }).join("");
 function scene(g,hs,q,passive=false){
   const {s,e}=g,f=FixtureLight;q=q==="low"?"low":q==="medium"?"medium":"high";
   const defs=`<defs>
   <linearGradient id="ba-wall" x2="0" y2="100%"><stop stop-color="#3b3e42"/><stop offset="1" stop-color="#27292d"/></linearGradient>
   <linearGradient id="ba-iron" x2="65%" y2="95%"><stop stop-color="#9c8a71"/><stop offset=".55" stop-color="#64574d"/><stop offset="1" stop-color="#413638"/></linearGradient>
   <linearGradient id="ba-screen" x2="80%" y2="100%"><stop stop-color="#796f61"/><stop offset=".57" stop-color="#8c806a"/><stop offset="1" stop-color="#604f48"/></linearGradient>
   <linearGradient id="ba-floor" x2="0" y2="100%"><stop stop-color="#443e39"/><stop offset="1" stop-color="#282526"/></linearGradient>
   <radialGradient id="ba-contact"><stop stop-color="#231f22" stop-opacity=".83"/><stop offset="1" stop-color="#281f21" stop-opacity="0"/></radialGradient>
   <radialGradient id="ba-wash"><stop stop-color="#e5b975" stop-opacity=".51"/><stop offset=".68" stop-color="#dca563" stop-opacity=".16"/><stop offset="1" stop-color="#d4a260" stop-opacity="0"/></radialGradient>
   ${q==="low"?"":`<pattern id="ba-plaster" width="285" height="208" patternUnits="userSpaceOnUse"><image href="art/service-interiors/plaster-${q}.webp" width="285" height="208"/></pattern>`}
   </defs>`;
   const screen=outline([[-3.34,.42,M.wall],[3.34,.42,M.wall],[3.34,2.82,M.wall],[-3.34,2.82,M.wall]]);
   let background=R(0,0,1280,720,"#26282b")+P("M105 74h1070v429H105Z","url(#ba-wall)")+
      P("M105 503h1070l105 217H0Z","url(#ba-floor)","#2a292c",4);
   if(q!=="low")background+=R(105,74,1070,430,"url(#ba-plaster)").replace("/>",' opacity=".32" style="mix-blend-mode:soft-light"/>');
   background+=P("M107 503h1067M72 565h1133M38 641h1206M225 503 146 720m258-217-43 217m273-217v217m216-217 38 217m130-217 110 217","none","#28262a",3)+
     P("M107 170h1066M106 488h1067","none","#65574a",4)+returnArt(passive)+
     P(screen,"url(#ba-screen)","#31292c",12)+P(screen,"none","#887863",3)+
     (s.armed?E(641,365,347,192,"url(#ba-wash)"):"")+
     shapes(e,s)+P("M331 490h647m-595 8h38m490 0h27","none","#4d3e39",7);
   const [aRail,rail]=point([-.47,2.49,-2.64]),[bRail]=point([.49,2.49,-2.64]);
   let fixtures=P("M"+aRail+" "+(rail-6)+"H"+bRail+"l10 7-12 10H"+(aRail-3)+"Z","url(#ba-iron)","#31292a",3)+
     P("M"+(aRail+13)+" "+(rail-8)+"V74M"+(bRail-23)+" "+(rail-8)+"V74","none","#584941",5)+
     group("lamp",P("M"+(aRail+8)+" "+rail+"H"+(bRail-9),"none","#866d54",3)+lamp(g))+
     f.hang("ba-practical",1090,183,{wide:.70,roof:74,enamel:"#665242",spill:[1090,363,105]})+
     E(590,655,400,31,"url(#ba-contact)")+plate(g,1)+plate(g,0)+
     P("M310 587h616l25 43H284Z","url(#ba-iron)","#30292b",4)+
     P("M288 628h662v16H288Zm25 14h23v46h-23Zm552 0h22v46h-22Z","#473b34","#31292c",3)+
     group("arm",R(346,591,82,28,"#54443a","#32272a",2)+P("M376 605h34m-23 0v-14","none",s.armed?"#edc48e":"#9e8163",4))+
     group("expose",R(785,590,110,28,"#56483c","#30292c",2)+E(842,605,15,9,s.printed?"#e4ba81":"#987956"))+
     group("take",R(982,446,106,59,"url(#ba-iron)","#33292a",4)+E(989,454,2.3,2.3,"#2c2628")+E(1080,454,2.3,2.3,"#2c2628")+P("M990 457h87","none","#a18765",2)+
       P("M988 489h95l12 23h-112Z","#514039","#362a2b",3)+
       (s.printed&&!s.filed?P("M997 475l65-3 16 32-80 1Z","#c1a67d","#5d453e",2)+
       P("M1008 497h51m-51-10 36-3","none","#775441",1.7):""))+
     (!passive?group("world",P("M1047 617h97l19 24h-132Z","#54483e","#2f2729",3)+
       P("M1064 633h65m-53-5 10 5-10 4m29-9 11 5-11 4","none","#b49869",2)):"");
   let hot="";
   const shelf=TensionShelfRoom.fromStudio(hs);
   if(!passive){fixtures+=shelf.art;hot+=shelf.hot;}
   if(!passive){
     const h=(id,x,y,w,v,name)=>hs("ba-"+id,x,y,w,v,name,"v_ba-"+id);
     const a=(id,i)=>{const [x,y]=point([M.body(i,s)[0],.63,M.body(i,s)[2]]);return h(id,x-29,y-23,58,46,"Move the "+(i===0?"closer angular":"farther rounded")+" iron form, notch "+(s[id]+2));};
     hot+=h("out",...fitted,"Return to the Relay Bay")+h("world",1026,605,141,47,"Walk inside the shadow studio in first person");
     if(!s.printed)hot+=h("lamp",aRail-4,rail-19,bRail-aRail+24,180,"Slide the trolley lamp to the next stop, notch "+(s.lamp+2))+a("a",0)+a("b",1)+
       (!s.armed?h("arm",335,580,101,49,"Throw the mounted lamp switch"):"")+
       h("expose",773,580,134,53,"Expose the witness plate");
     if(s.printed&&!s.filed)hot+=h("take",968,449,115,79,"Take the exposed witness plate");
   }
   const check=M.mismatch(s,e).map(n=>n<.042?"on its registration":"off its registration");
   return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" data-backlit-alibi="'+(passive?"preview":"room")+'" data-door-wall="105,74,1175,503">'+defs+
     '<g id="layer-back">'+background+'</g><g id="layer-mid"><g id="ba-fixtures">'+fixtures+'</g></g><g id="layer-front">'+
     '<rect x="355" y="228" width="560" height="250" fill="none" role="img" data-ba-reading aria-label="'+(s.armed?"Near shadow "+check[0]+", far shadow "+check[1]:"The witness marks are visible, but the trolley lamp is off")+'"/></g><g id="hotspots">'+hot+'</g></svg>';
 }
 return {scene,enter,turnSign,point};
})(BacklitAlibi);
